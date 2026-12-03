"""Copy the static research site to the GitHub Pages publishing folder."""
from pathlib import Path
from shutil import copy2

root = Path(__file__).resolve().parent
source = root / "site"
for pattern in ("**/index.html", "*.css", "*.png", "snapshot/*.json"):
    for asset in source.glob(pattern):
        target = root / "docs" / asset.relative_to(source)
        target.parent.mkdir(parents=True, exist_ok=True)
        copy2(asset, target)
(root / "docs" / ".nojekyll").touch()
