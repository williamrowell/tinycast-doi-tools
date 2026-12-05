# DOI Tools

A Raycast-format extension for [Tinycast](https://github.com/abue-ammar/tinycast) (and Raycast), modeled on the
[DOI Tools Alfred workflow](https://github.com/hbuschme/doi-tools-alfred-workflow).

| Command | Alfred keyword | What it does |
| --- | --- | --- |
| Copy BibTeX for DOI | `doibib` | Fetches BibTeX from doi.org and copies it, one field per line |
| Copy DOI Link | `doilink` | Copies `https://doi.org/<doi>` |
| Open DOI | `doiresolve` | Opens the DOI's landing page in the browser |
| Copy Short DOI | `doishort` | Looks up the short DOI (e.g. `10/z7x`) on shortdoi.org and copies it |

The Alfred keywords are set as command aliases, so typing `doibib` finds the command.

Each command takes an optional DOI argument. If you leave it empty, the command uses a DOI from the selected
text, or else from the clipboard. It accepts bare DOIs, `doi:` prefixes, doi.org links, publisher URLs that contain
a DOI, URL-encoded DOIs, and short DOIs.

BibTeX comes from doi.org content negotiation, so it works for Crossref, DataCite and mEDRA DOIs.

## Build and install

```sh
npm install
npm run build        # ray build -e dist -o build
```

In Tinycast, open Settings → Extensions, turn on extensions, then choose Install → Add from folder and pick
`build/`. Rebuild and reinstall after changing the source.
