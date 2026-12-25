# Knowledge Library: opening it again with Claude

This folder is the whole library: guides, diagrams, covers, search, prayers and PDFs.

## The message to paste
> This zip is my Knowledge Library, a finished website. Unzip it and read `START-HERE.md`. Then create a private artifact from it, with browser downloads turned on so that the Download PDF buttons work. Check that a book opens with its diagrams, that search works and that one PDF downloads. Then give me the link.

## For the Claude that does this
- It is a plain static website. There is nothing to build. `index.html` is the entry file and all paths are relative.
- An artifact version holds at most 512 files, and this folder has about 1,000. So covers and diagrams must go up as bundles: `tools/stage.py` makes them. Read `tools/ADDING-BOOKS.md`. The scripts use fixed paths (`/home/user/kl`, `/home/user/pub`, `/tmp/work`), so adjust them first.
- One publish call takes at most 256 files and 64 MB, and one version at most 256 MB, so use several calls.
- The PDF buttons need the browser downloads capability declared on the artifact.
- `manifest.json` lists the books. `file` says which `texts/NN.json` holds the text, keyed by `slug`. `figs` says which `figs/*.json` holds the diagrams, keyed by name.
- Shelf order: `tools/shelf-order.txt`. One author's books stand together, best-known first.
- House style: plain simple English, short steps, own words, black and white PDFs that save ink, no filler notes. Keep each guide complete.
