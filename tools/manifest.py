"""Generate/verify content hashes of review-build files, excluding Git and evidence."""
from pathlib import Path
import hashlib, json, argparse
root = Path(__file__).resolve().parents[1]
manifest = root / 'BUILD-MANIFEST.json'
def files():
    return [p for p in sorted(root.rglob('*')) if p.is_file() and p != manifest
            and not any(part in {'.git','node_modules','output','.playwright-cli','__pycache__','.sites-runtime','.wrangler','.vinext','.next','dist','play'} for part in p.relative_to(root).parts)]
def digest(p):
    return {'path':p.relative_to(root).as_posix(), 'bytes':p.stat().st_size, 'sha256':hashlib.sha256(p.read_bytes()).hexdigest()}
if __name__ == '__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--check',action='store_true');args=parser.parse_args()
    entries=[digest(p) for p in files()]
    if args.check:
        expected=json.loads(manifest.read_text())['files']
        if entries!=expected:raise SystemExit('Manifest mismatch: regenerate after intentional changes')
        print(f'Verified {len(entries)} files')
    else:
        manifest.write_text(json.dumps({'candidate':'Last Light Story and Classic candidate','baseline_archive_sha256':'cf5ac0c3d92c036ec0921557d3334c708d3e029627772f78de1fd6158a5a6e61','files':entries},indent=2)+'\n')
        print(f'Recorded {len(entries)} files')
