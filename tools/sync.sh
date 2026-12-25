# sync.sh slug... : copy finished books to the shared master
M=/mnt/project-files/knowledge-library; K=/home/user/kl
for s in "$@"; do cp $K/figs/$s.json $M/figs/ 2>/dev/null; cp $K/pdf/$s.pdf $M/pdf/; cp $K/assets/covers/$s.jpg $M/assets/covers/; done
cp $K/index.html $K/manifest.json $K/search-index.json $K/README.md $M/; for f in $K/texts/*.json; do cmp -s $f $M/texts/$(basename $f) || cp $f $M/texts/; done
(cd $K/assets/covers && cp $M/covers-original.zip /tmp/work/co.zip && zip -q -0 /tmp/work/co.zip *.jpg -u; cp /tmp/work/co.zip $M/covers-original.zip); unzip -l $M/covers-original.zip | tail -1; ls $M/pdf | wc -l
