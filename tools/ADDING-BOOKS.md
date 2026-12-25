# Adding books (goal: 300)

Live page: https://claude.ai/artifact/FjsTHradhUSPeg9uAFbt4B (slug 775c45c4-0436-44f6-8895-6f998206a3b4)
Master copy: `/mnt/project-files/knowledge-library/`

1. Copy the master to a local folder. The shared folder re-compresses JPEGs, so unzip `covers-original.zip` over the local copy to get the original covers back.
2. Write the guide as `<slug>.md`, following an existing entry in `texts/`. House style: plain simple English, short steps, own words (no copied passages), safety notes where needed, no filler. Front matter: title, author, credit, year, rank, category, tags, summary (and `channel: @name` for a YouTube guide).
3. Diagrams are a line of their own, `![caption](name)`, with `name.png` (or svg, jpg, webp) in one folder. Names must be unique in the whole library, so start them with the slug. Black on white.
4. Run `npm i puppeteer-core`, then `node tools/add-book.js <local library> <slug.md> <cover.jpg> [diagrams folder]`. It updates the text, diagrams, list, search and README, makes the PDF, and refuses duplicates. `--replace` updates a book.
5. One version of the live page may hold at most 512 files, so new covers and diagrams go up in bundles (`covers/NN.json`, `figs/new-NN.json`). Run `python3 -I tools/stage.py`: it compares with `tools/live.json`, builds the bundles in `/home/user/pub/`, and prints the exact file list for publish_files (patch mode, one upload per batch, base_version = the live version). Do not upload the files that add-book.js prints. The scripts expect the library in `/home/user/kl` and helpers in `/tmp/work`; `pub.sh`, `try.sh`, `mark.sh` and `sync.sh` run the steps in that order (add, test copy, record what is live, copy to the master).
   publish_files refuses file names with the word "secret", and files under /tmp.
6. Copy the changed files back to the master, and add the new covers to `covers-original.zip`.
