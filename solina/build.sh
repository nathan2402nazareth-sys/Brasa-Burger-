set -euo pipefail
mkdir -p public
curl -fsSL --retry 3 https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js -o three.min.js
echo '170c6789f43217c96b3170f4b42fafe135de7f7cd48497a4218f9757ee1d49fa  three.min.js' | sha256sum -c -
cat three.min.js studio.js > public/solina-3d-v2.js
sed 's/src="app.js"/src="solina-3d-v2.js"/' index.html > public/index.html
for id in morango manga cacau; do
  base64 -d "$id.jpg.b64" > "public/$id.jpg"
done
cd public
sha256sum -c <<'SUM'
dfdb3f9b43990dd34ec5a204c65e9f3ee3ee0af18ff7d5aa0d7c748a7fb68722  cacau.jpg
1d412b9540ed91b28e102747a558b6a8021d5ea46ee2343f99970f508d256a35  manga.jpg
09aae6ae630d4a7b257ef098bb1886f097c8a55a38c28111d9b2a828e2589fb6  morango.jpg
SUM
