"""Register or upgrade the local HardFault source on macOS."""
import json, os, shutil, sys, tempfile
from pathlib import Path

if sys.version_info < (3, 9):
    sys.exit("Use Python 3.9 or later.")
if sys.argv[1:] not in ([], ["--remove"]):
    sys.exit("Usage: python3 setup.py [--remove]")
remove = bool(sys.argv[1:])
root = Path(__file__).resolve().parent
home = Path.home()
index = home / ".agents/plugins/marketplace.json"
dest = home / ".codex/plugins/hardfault-local-lab"
source = root / "plugins/hardfault"
relative = "./" + str(dest.relative_to(home))
if index.is_symlink() or dest.is_symlink():
    sys.exit("Unexpected symlink. No changes made.")
initial = index.read_bytes() if index.exists() else None
default = json.loads((root / ".agents/plugins/marketplace.json").read_text())
catalog = json.loads(initial) if initial is not None else dict(default, plugins=[])
if not isinstance(catalog.get("plugins"), list) or not catalog.get("name"):
    sys.exit("Unknown marketplace format. No changes made.")
existing = [p for p in catalog["plugins"] if p.get("name") == "hardfault"]
item = default["plugins"][0]
item["source"]["path"] = relative
if existing and (len(existing) != 1 or existing[0].get("source") != item["source"]):
    sys.exit("A different HardFault entry already exists. Nothing changed.")
if remove and not existing:
    sys.exit("No local source entry found.")
if not remove and not (source / "clang/bin/clang.wasm.gz").is_file():
    sys.exit("This source checkout lacks the compiler. Download the packaged ZIP at https://learnhardfault.com/mock-interview/")
if not remove and dest.exists():
    manifest = dest / "plugin.json"
    if not existing or not manifest.is_file() or manifest.is_symlink():
        sys.exit("Unrecognized source directory. Check " + str(dest))
    old = json.loads(manifest.read_text())
    if old.get("name") != "hardfault" or old.get("version") not in ("0.1.0", "0.2.0", "0.3.0", "0.3.1"):
        sys.exit("Unrecognized or newer version. No changes made.")
if remove:
    catalog["plugins"].remove(existing[0])
elif not existing:
    catalog["plugins"].append(item)

index.parent.mkdir(parents=True, exist_ok=True)
dest.parent.mkdir(parents=True, exist_ok=True)
with tempfile.TemporaryDirectory(dir=dest.parent) as folder, tempfile.TemporaryDirectory(dir=index.parent) as tmp:
    stage = Path(folder) / "source"
    new_index = Path(tmp) / "marketplace.json"
    new_index.write_text(json.dumps(catalog, indent=2) + "\n")
    new_index.chmod(0o600)
    if not remove:
        shutil.copytree(source, stage, ignore=shutil.ignore_patterns("__pycache__", ".DS_Store"))
    if (index.read_bytes() if index.exists() else None) != initial:
        sys.exit("Marketplace changed during setup. Please try again.")
    if initial is not None:
        with tempfile.NamedTemporaryFile(dir=index.parent, prefix="before-hardfault-", suffix=".bak", delete=False) as saved:
            saved.write(initial)
            print("Catalog backup", saved.name)
    previous = None
    installed = False
    if not remove and dest.exists():
        previous = Path(tempfile.mkdtemp(dir=dest.parent, prefix="hardfault-backup-")) / dest.name
        dest.rename(previous)
        print("Previous source", previous)
    try:
        if not remove:
            stage.rename(dest)
            installed = True
        os.replace(new_index, index)
    except BaseException:
        if installed:
            dest.rename(stage)
        if previous:
            previous.rename(dest)
        raise
if remove:
    print("Removed the catalog entry. Source files remain at", dest)
else:
    print("HardFault 0.3.1 source ready in", catalog.get("interface", {}).get("displayName", catalog["name"]))
    print("Optional CLI install command", "codex plugin add hardfault@" + catalog["name"])
    print("Restart ChatGPT desktop. In Plugins, install or update HardFault. If needed, uninstall and reinstall it.")
