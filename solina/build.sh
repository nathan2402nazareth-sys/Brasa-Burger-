set -eu
mkdir -p public
cp app.js index.html public/
for id in morango manga cacau; do
  base64 -d "$id.jpg.b64" > "public/$id.jpg"
  for part in "$id".part*.b64; do base64 -d "$part"; done >"public/$id.bin"
done
cd public
sha256sum -c <<'SUM'
dfdb3f9b43990dd34ec5a204c65e9f3ee3ee0af18ff7d5aa0d7c748a7fb68722  cacau.jpg
1d412b9540ed91b28e102747a558b6a8021d5ea46ee2343f99970f508d256a35  manga.jpg
09aae6ae630d4a7b257ef098bb1886f097c8a55a38c28111d9b2a828e2589fb6  morango.jpg
05245eb4fdde49c46f67ae65851d983072c8996c504ca8045e597f4f65e02e7d  cacau.bin
8dbcc420450cbc5fa2063f09b23fa0b8cfc51ef8915cb97c71461d450be22336  manga.bin
55f6febcd1d3671389a32c376282dde81d55a7e55dc99bc26b02234b9cc8dd85  morango.bin
SUM
