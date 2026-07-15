#!/usr/bin/env python3
"""
Self-Patching OKF package manager.

Usage:
  python3 selfpatch_package.py install PACKAGE.zip /path/to/self-patching-okf
  python3 selfpatch_package.py remove PACKAGE_ID /path/to/self-patching-okf
  python3 selfpatch_package.py list /path/to/self-patching-okf
  python3 selfpatch_package.py inspect PACKAGE.zip

Example:
  python3 selfpatch_package.py install \
    self-patching-package-emotional-intelligence-v1.0.zip \
    /srv/hermes/memory/self-patching-okf-v3.2
"""

from __future__ import annotations

import argparse
import re
import shutil
import sys
import tempfile
import zipfile
from dataclasses import dataclass
from pathlib import Path, PurePosixPath


class PackageError(RuntimeError):
    pass


@dataclass(frozen=True)
class Manifest:
    package_id: str
    name: str
    version: str
    entrypoint: str

    @property
    def folder_name(self) -> str:
        value = self.package_id
        if value.startswith("package."):
            value = value[len("package."):]
        value = re.sub(r"[^A-Za-z0-9._-]+", "-", value).strip("-")
        if not value:
            raise PackageError("Manifest contains an invalid package ID.")
        return value


def parse_frontmatter(text: str) -> dict[str, str]:
    lines = text.splitlines()
    if not lines or lines[0].strip() != "---":
        raise PackageError("package.manifest.md must begin with YAML-style front matter.")
    data: dict[str, str] = {}
    for line in lines[1:]:
        if line.strip() == "---":
            break
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        if ":" not in line:
            continue
        key, value = line.split(":", 1)
        data[key.strip()] = value.strip().strip('"').strip("'")
    return data


def load_manifest(package_root: Path) -> Manifest:
    manifest_path = package_root / "package.manifest.md"
    if not manifest_path.is_file():
        raise PackageError(f"Missing package manifest: {manifest_path}")
    data = parse_frontmatter(manifest_path.read_text(encoding="utf-8"))
    required = ["id", "name", "version", "entrypoint"]
    missing = [key for key in required if not data.get(key)]
    if missing:
        raise PackageError(f"Manifest missing required fields: {', '.join(missing)}")
    entrypoint = data["entrypoint"]
    if not (package_root / entrypoint).is_file():
        raise PackageError(f"Manifest entrypoint does not exist: {entrypoint}")
    return Manifest(data["id"], data["name"], data["version"], entrypoint)


def validate_okf_root(okf_root: Path) -> None:
    required = [
        okf_root / "08-packages",
        okf_root / "08-packages" / "installed.md",
        okf_root / "99-runtime" / "ENTRYPOINT.md",
    ]
    missing = [str(path) for path in required if not path.exists()]
    if missing:
        raise PackageError(
            "The target does not look like Self-Patching OKF v3.2. "
            "Missing: " + ", ".join(missing)
        )


def safe_extract(zip_path: Path, destination: Path) -> None:
    with zipfile.ZipFile(zip_path) as archive:
        for info in archive.infolist():
            member = PurePosixPath(info.filename)
            if member.is_absolute() or ".." in member.parts:
                raise PackageError(f"Unsafe archive path: {info.filename}")
            # Reject symlinks stored in Unix ZIP metadata.
            mode = info.external_attr >> 16
            if (mode & 0o170000) == 0o120000:
                raise PackageError(f"Symlinks are not allowed in packages: {info.filename}")
        archive.extractall(destination)


def find_package_root(extracted: Path) -> Path:
    candidates = [
        path.parent for path in extracted.rglob("package.manifest.md")
        if path.is_file()
    ]
    if len(candidates) != 1:
        raise PackageError(
            f"Expected exactly one package.manifest.md, found {len(candidates)}."
        )
    return candidates[0]


def registry_row(manifest: Manifest) -> str:
    entry = f"installed/{manifest.folder_name}/{manifest.entrypoint}"
    return (
        f"| {manifest.package_id} | {manifest.name} | {manifest.version} "
        f"| active | [Open]({entry}) |"
    )


def read_registry(okf_root: Path) -> tuple[Path, str]:
    registry = okf_root / "08-packages" / "installed.md"
    return registry, registry.read_text(encoding="utf-8")


def update_registry_install(okf_root: Path, manifest: Manifest) -> None:
    registry, text = read_registry(okf_root)
    lines = text.splitlines()
    row = registry_row(manifest)

    # Replace an existing row for the same package ID.
    found = False
    output: list[str] = []
    for line in lines:
        if line.lstrip().startswith("|") and manifest.package_id in [
            cell.strip() for cell in line.strip().strip("|").split("|")
        ]:
            output.append(row)
            found = True
        elif line.strip() == "_No specialist packages installed._":
            continue
        else:
            output.append(line)

    if not found:
        separator_idx = next(
            (i for i, line in enumerate(output) if re.match(r"^\|\s*---", line)),
            None,
        )
        if separator_idx is None:
            raise PackageError("08-packages/installed.md has no Markdown registry table.")
        output.insert(separator_idx + 1, row)

    registry.write_text("\n".join(output).rstrip() + "\n", encoding="utf-8")


def update_registry_remove(okf_root: Path, package_id: str) -> bool:
    registry, text = read_registry(okf_root)
    lines = text.splitlines()
    removed = False
    output: list[str] = []

    for line in lines:
        cells = [cell.strip() for cell in line.strip().strip("|").split("|")]
        if line.lstrip().startswith("|") and package_id in cells:
            removed = True
            continue
        if line.strip() == "_No specialist packages installed._":
            continue
        output.append(line)

    data_rows = [
        line for line in output
        if line.lstrip().startswith("|")
        and not re.match(r"^\|\s*Package ID\s*\|", line)
        and not re.match(r"^\|\s*---", line)
    ]
    if not data_rows:
        output.append("")
        output.append("_No specialist packages installed._")

    registry.write_text("\n".join(output).rstrip() + "\n", encoding="utf-8")
    return removed


def install(zip_path: Path, okf_root: Path, force: bool, keep_backup: bool) -> None:
    validate_okf_root(okf_root)
    if not zip_path.is_file() or not zipfile.is_zipfile(zip_path):
        raise PackageError(f"Not a valid ZIP package: {zip_path}")

    with tempfile.TemporaryDirectory(prefix="selfpatch-package-") as temp:
        extracted = Path(temp)
        safe_extract(zip_path, extracted)
        package_root = find_package_root(extracted)
        manifest = load_manifest(package_root)

        destination = okf_root / "08-packages" / "installed" / manifest.folder_name
        backup = destination.with_name(destination.name + ".backup")

        if destination.exists():
            if not force:
                raise PackageError(
                    f"{manifest.package_id} is already installed at {destination}. "
                    "Use --force to replace it."
                )
            if backup.exists():
                shutil.rmtree(backup)
            if keep_backup:
                destination.rename(backup)
            else:
                shutil.rmtree(destination)

        try:
            shutil.copytree(package_root, destination)
            update_registry_install(okf_root, manifest)
        except Exception:
            if destination.exists():
                shutil.rmtree(destination)
            if backup.exists():
                backup.rename(destination)
            raise
        else:
            if backup.exists() and not keep_backup:
                shutil.rmtree(backup)

        print(f"Installed: {manifest.name} {manifest.version}")
        print(f"Package ID: {manifest.package_id}")
        print(f"Location:   {destination}")
        if backup.exists():
            print(f"Backup:     {backup}")
        print("Reload or restart Hermes so it rereads the knowledge directory.")


def remove(package_id: str, okf_root: Path, keep_backup: bool) -> None:
    validate_okf_root(okf_root)

    # Resolve installation folder from the installed package manifests first.
    installed_root = okf_root / "08-packages" / "installed"
    matches: list[tuple[Path, Manifest]] = []
    for manifest_path in installed_root.glob("*/package.manifest.md"):
        try:
            manifest = load_manifest(manifest_path.parent)
        except PackageError:
            continue
        if manifest.package_id == package_id:
            matches.append((manifest_path.parent, manifest))

    if len(matches) > 1:
        raise PackageError(f"Multiple installed folders claim package ID {package_id}.")
    if not matches:
        raise PackageError(f"Package is not installed: {package_id}")

    destination, manifest = matches[0]
    backup = destination.with_name(destination.name + ".removed")

    if keep_backup:
        if backup.exists():
            shutil.rmtree(backup)
        destination.rename(backup)
    else:
        shutil.rmtree(destination)

    update_registry_remove(okf_root, package_id)

    print(f"Removed:  {manifest.name} {manifest.version}")
    print(f"Package ID: {package_id}")
    if keep_backup:
        print(f"Preserved at: {backup}")
    print("Owner observations, reviews, and patch history were not deleted.")
    print("Reload or restart Hermes so it rereads the knowledge directory.")


def list_installed(okf_root: Path) -> None:
    validate_okf_root(okf_root)
    installed_root = okf_root / "08-packages" / "installed"
    packages = []
    for manifest_path in sorted(installed_root.glob("*/package.manifest.md")):
        try:
            packages.append(load_manifest(manifest_path.parent))
        except PackageError as exc:
            print(f"Warning: {exc}", file=sys.stderr)
    if not packages:
        print("No methodology packages installed.")
        return
    for item in packages:
        print(f"{item.package_id}\t{item.version}\t{item.name}")


def inspect(zip_path: Path) -> None:
    if not zip_path.is_file() or not zipfile.is_zipfile(zip_path):
        raise PackageError(f"Not a valid ZIP package: {zip_path}")
    with tempfile.TemporaryDirectory(prefix="selfpatch-inspect-") as temp:
        extracted = Path(temp)
        safe_extract(zip_path, extracted)
        package_root = find_package_root(extracted)
        manifest = load_manifest(package_root)
        files = [p for p in package_root.rglob("*") if p.is_file()]
        print(f"Package ID: {manifest.package_id}")
        print(f"Name:       {manifest.name}")
        print(f"Version:    {manifest.version}")
        print(f"Entrypoint: {manifest.entrypoint}")
        print(f"Files:      {len(files)}")


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Manage Self-Patching OKF packages.")
    sub = parser.add_subparsers(dest="command", required=True)

    p_install = sub.add_parser("install", help="Install or update a package ZIP.")
    p_install.add_argument("package_zip", type=Path)
    p_install.add_argument("okf_root", type=Path)
    p_install.add_argument("--force", action="store_true", help="Replace an installed package.")
    p_install.add_argument(
        "--keep-backup",
        action="store_true",
        help="Keep the replaced folder as <name>.backup.",
    )

    p_remove = sub.add_parser("remove", help="Remove an installed package.")
    p_remove.add_argument("package_id")
    p_remove.add_argument("okf_root", type=Path)
    p_remove.add_argument(
        "--keep-backup",
        action="store_true",
        help="Rename removed package to <name>.removed instead of deleting it.",
    )

    p_list = sub.add_parser("list", help="List installed packages.")
    p_list.add_argument("okf_root", type=Path)

    p_inspect = sub.add_parser("inspect", help="Inspect a package ZIP.")
    p_inspect.add_argument("package_zip", type=Path)

    return parser


def main() -> int:
    args = build_parser().parse_args()
    try:
        if args.command == "install":
            install(
                args.package_zip.expanduser().resolve(),
                args.okf_root.expanduser().resolve(),
                args.force,
                args.keep_backup,
            )
        elif args.command == "remove":
            remove(
                args.package_id,
                args.okf_root.expanduser().resolve(),
                args.keep_backup,
            )
        elif args.command == "list":
            list_installed(args.okf_root.expanduser().resolve())
        elif args.command == "inspect":
            inspect(args.package_zip.expanduser().resolve())
        return 0
    except (PackageError, OSError, zipfile.BadZipFile) as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
