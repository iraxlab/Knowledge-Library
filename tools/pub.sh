# pub.sh slug... : add guides to the library, print sizes
cd /tmp/g
for s in "$@"; do rm -rf d/$s; mkdir -p d/$s; cp figs/$s-*.* d/$s/; R=; grep -q "\"slug\":\"$s\"" /home/user/kl/manifest.json && R=--replace; NODE_PATH=/tmp/work/node_modules node /home/user/tools/add-book.js /home/user/kl $s.md covers/$s.jpg d/$s $R 2>&1; done
for s in "$@"; do python3 /tmp/work/shrink.py /home/user/kl/pdf/$s.pdf; done; python3 -I /tmp/work/order.py; python3 -I /tmp/work/stage.py; for s in "$@"; do pdfinfo /home/user/kl/pdf/$s.pdf | grep Pages; done
