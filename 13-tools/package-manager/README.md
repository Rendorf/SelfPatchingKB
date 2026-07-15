# Self-Patching OKF Package Tools

Two generic package managers are included.

## Recommended: Python

The Python version validates ZIP paths, rejects symlinks, reads the package manifest, updates `08-packages/installed.md`, supports replacement backups, and can inspect packages before installation.

```bash
chmod +x selfpatch_package.py

./selfpatch_package.py inspect   self-patching-package-emotional-intelligence-v1.0.zip

./selfpatch_package.py install   self-patching-package-emotional-intelligence-v1.0.zip   /path/to/self-patching-okf-v3.1-lite
```

Replace an installed version:

```bash
./selfpatch_package.py install PACKAGE.zip /path/to/okf --force --keep-backup
```

List packages:

```bash
./selfpatch_package.py list /path/to/okf
```

Remove a package:

```bash
./selfpatch_package.py remove package.emotional-intelligence /path/to/okf
```

Preserve the removed folder:

```bash
./selfpatch_package.py remove   package.emotional-intelligence   /path/to/okf   --keep-backup
```

## Shell version

```bash
chmod +x selfpatch-package.sh

./selfpatch-package.sh install PACKAGE.zip /path/to/okf
./selfpatch-package.sh list /path/to/okf
./selfpatch-package.sh remove package.emotional-intelligence /path/to/okf
```

The shell version asks before replacing or removing a package.

## What installation changes

The installer:

1. validates the Self-Patching root;
2. securely extracts the ZIP;
3. finds and reads `package.manifest.md`;
4. copies the package to `08-packages/installed/<package-name>/`;
5. adds or updates its row in `08-packages/installed.md`.

It does not modify canonical theory or owner history.

After installation or removal, reload or restart Hermes so it rereads the knowledge directory.
