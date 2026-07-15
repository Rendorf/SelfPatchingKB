# Methodology Packages

Packages add specialist depth without changing the Self-Patching core.

## Package location

Copy installed packages into:

```text
08-packages/installed/<package-id>/
```

Register each package in [`installed.md`](installed.md).

## Install

1. Unzip the package.
2. Copy its folder into `08-packages/installed/`.
3. Open its `package.manifest.md`.
4. Add one row to `08-packages/installed.md`.
5. Restart or reload the Hermes knowledge context.
6. Ask the agent to validate the package links and explain its available workflows.

## Remove

1. Confirm that no active owner patch depends on the package.
2. If one does, complete, stop, or migrate that patch.
3. Remove the package row from `08-packages/installed.md`.
4. Delete the package folder from `08-packages/installed/`.
5. Keep historical owner records, but mark the package as removed.
6. Restart or reload the Hermes context.

Removing a package must not delete owner observations or completed reviews.

## Update

Replace the package folder only after reading its changelog. Keep owner history and record the new package version in `installed.md`.

## Package contract

See [`package-template/README.md`](package-template/README.md).
