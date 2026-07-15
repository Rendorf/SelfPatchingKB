#!/usr/bin/env bash
set -euo pipefail

# Self-Patching OKF package installer/remover.
#
# Usage:
#   ./selfpatch-package.sh install PACKAGE.zip /path/to/self-patching-okf
#   ./selfpatch-package.sh remove PACKAGE_ID /path/to/self-patching-okf
#   ./selfpatch-package.sh list /path/to/self-patching-okf
#
# Requires: unzip, awk, sed, grep, mktemp, cp, mv, rm

die() {
  printf 'Error: %s\n' "$*" >&2
  exit 1
}

need() {
  command -v "$1" >/dev/null 2>&1 || die "Required command not found: $1"
}

validate_okf_root() {
  local root="$1"
  [[ -d "$root/08-packages" ]] || die "Missing $root/08-packages"
  [[ -f "$root/08-packages/installed.md" ]] || die "Missing $root/08-packages/installed.md"
  [[ -f "$root/99-runtime/ENTRYPOINT.md" ]] || die "Missing $root/99-runtime/ENTRYPOINT.md"
}

manifest_value() {
  local file="$1" key="$2"
  awk -v key="$key" '
    BEGIN { in_fm=0 }
    /^---[[:space:]]*$/ {
      if (in_fm==0) { in_fm=1; next }
      if (in_fm==1) { exit }
    }
    in_fm==1 && $0 ~ "^[[:space:]]*" key "[[:space:]]*:" {
      sub("^[[:space:]]*" key "[[:space:]]*:[[:space:]]*", "", $0)
      gsub(/^"|"$/, "", $0)
      print
      exit
    }
  ' "$file"
}

folder_from_id() {
  local id="$1"
  id="${id#package.}"
  printf '%s' "$id" | sed 's/[^A-Za-z0-9._-]/-/g; s/^-*//; s/-*$//'
}

registry_install() {
  local registry="$1" package_id="$2" name="$3" version="$4" folder="$5" entry="$6"
  local row="| $package_id | $name | $version | active | [Open](installed/$folder/$entry) |"
  local tmp
  tmp="$(mktemp)"

  awk -v id="$package_id" -v row="$row" '
    BEGIN { replaced=0; inserted=0 }
    $0 == "_No specialist packages installed._" { next }
    /^\|/ {
      n=split($0, cells, "|")
      for (i=1; i<=n; i++) {
        gsub(/^[[:space:]]+|[[:space:]]+$/, "", cells[i])
        if (cells[i] == id) {
          print row
          replaced=1
          next
        }
      }
    }
    { print }
    /^\|[[:space:]]*---/ && !replaced && !inserted {
      print row
      inserted=1
    }
  ' "$registry" > "$tmp"

  mv "$tmp" "$registry"
}

registry_remove() {
  local registry="$1" package_id="$2"
  local tmp
  tmp="$(mktemp)"

  awk -v id="$package_id" '
    $0 == "_No specialist packages installed._" { next }
    /^\|/ {
      n=split($0, cells, "|")
      for (i=1; i<=n; i++) {
        gsub(/^[[:space:]]+|[[:space:]]+$/, "", cells[i])
        if (cells[i] == id) next
      }
    }
    { print }
  ' "$registry" > "$tmp"

  if ! awk '
      /^\|/ && $0 !~ /^\|[[:space:]]*Package ID/ && $0 !~ /^\|[[:space:]]*---/ {
        found=1
      }
      END { exit(found ? 0 : 1) }
    ' "$tmp"; then
    printf '\n_No specialist packages installed._\n' >> "$tmp"
  fi

  mv "$tmp" "$registry"
}

install_package() {
  local zip="$1" root="$2"
  [[ -f "$zip" ]] || die "Package ZIP not found: $zip"
  validate_okf_root "$root"

  need unzip
  need find
  need awk
  need sed
  need mktemp

  local temp manifest package_root package_id name version entry folder destination backup
  temp="$(mktemp -d)"
  trap "rm -rf '$temp'" RETURN

  # Basic archive path safety check.
  while IFS= read -r member; do
    [[ "$member" != /* ]] || die "Unsafe absolute path in ZIP: $member"
    [[ "/$member/" != *"/../"* ]] || die "Unsafe parent path in ZIP: $member"
  done < <(unzip -Z1 "$zip")

  unzip -q "$zip" -d "$temp"

  mapfile -t manifests < <(find "$temp" -type f -name package.manifest.md)
  [[ "${#manifests[@]}" -eq 1 ]] || die "Expected one package.manifest.md; found ${#manifests[@]}"

  manifest="${manifests[0]}"
  package_root="$(dirname "$manifest")"
  package_id="$(manifest_value "$manifest" id)"
  name="$(manifest_value "$manifest" name)"
  version="$(manifest_value "$manifest" version)"
  entry="$(manifest_value "$manifest" entrypoint)"

  [[ -n "$package_id" && -n "$name" && -n "$version" && -n "$entry" ]] \
    || die "Manifest is missing id, name, version, or entrypoint"
  [[ -f "$package_root/$entry" ]] || die "Manifest entrypoint not found: $entry"

  folder="$(folder_from_id "$package_id")"
  [[ -n "$folder" ]] || die "Invalid package ID: $package_id"
  destination="$root/08-packages/installed/$folder"
  backup="$destination.backup"

  if [[ -e "$destination" ]]; then
    printf 'Package already exists: %s\n' "$destination"
    read -r -p "Replace it? [y/N] " answer
    [[ "$answer" =~ ^[Yy]$ ]] || die "Installation cancelled"
    rm -rf "$backup"
    mv "$destination" "$backup"
  fi

  if ! cp -a "$package_root" "$destination"; then
    rm -rf "$destination"
    [[ -e "$backup" ]] && mv "$backup" "$destination"
    die "Copy failed"
  fi

  registry_install "$root/08-packages/installed.md" "$package_id" "$name" "$version" "$folder" "$entry"

  printf 'Installed: %s %s\n' "$name" "$version"
  printf 'Package ID: %s\n' "$package_id"
  printf 'Location: %s\n' "$destination"
  [[ -e "$backup" ]] && printf 'Previous version backup: %s\n' "$backup"
  printf 'Reload or restart Hermes so it rereads the knowledge directory.\n'
}

remove_package() {
  local package_id="$1" root="$2"
  validate_okf_root "$root"
  need find
  need awk
  need sed

  local manifest found="" current_id destination
  while IFS= read -r manifest; do
    current_id="$(manifest_value "$manifest" id)"
    if [[ "$current_id" == "$package_id" ]]; then
      [[ -z "$found" ]] || die "Multiple installed packages claim ID: $package_id"
      found="$manifest"
    fi
  done < <(find "$root/08-packages/installed" -mindepth 2 -maxdepth 2 -type f -name package.manifest.md)

  [[ -n "$found" ]] || die "Package is not installed: $package_id"
  destination="$(dirname "$found")"

  printf 'Removing: %s\n' "$destination"
  read -r -p "Continue? [y/N] " answer
  [[ "$answer" =~ ^[Yy]$ ]] || die "Removal cancelled"

  rm -rf "$destination"
  registry_remove "$root/08-packages/installed.md" "$package_id"

  printf 'Removed package: %s\n' "$package_id"
  printf 'Owner observations, reviews, and patch history were not deleted.\n'
  printf 'Reload or restart Hermes so it rereads the knowledge directory.\n'
}

list_packages() {
  local root="$1"
  validate_okf_root "$root"
  local manifest id name version count=0
  while IFS= read -r manifest; do
    id="$(manifest_value "$manifest" id)"
    name="$(manifest_value "$manifest" name)"
    version="$(manifest_value "$manifest" version)"
    printf '%s\t%s\t%s\n' "$id" "$version" "$name"
    count=$((count + 1))
  done < <(find "$root/08-packages/installed" -mindepth 2 -maxdepth 2 -type f -name package.manifest.md | sort)
  [[ "$count" -gt 0 ]] || printf 'No methodology packages installed.\n'
}

usage() {
  cat <<'EOF'
Usage:
  selfpatch-package.sh install PACKAGE.zip /path/to/self-patching-okf
  selfpatch-package.sh remove PACKAGE_ID /path/to/self-patching-okf
  selfpatch-package.sh list /path/to/self-patching-okf
EOF
}

main() {
  [[ "$#" -ge 1 ]] || { usage; exit 1; }
  case "$1" in
    install)
      [[ "$#" -eq 3 ]] || { usage; exit 1; }
      install_package "$2" "$3"
      ;;
    remove)
      [[ "$#" -eq 3 ]] || { usage; exit 1; }
      remove_package "$2" "$3"
      ;;
    list)
      [[ "$#" -eq 2 ]] || { usage; exit 1; }
      list_packages "$2"
      ;;
    *)
      usage
      exit 1
      ;;
  esac
}

main "$@"
