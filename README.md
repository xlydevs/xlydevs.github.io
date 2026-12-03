# xlydevs.github.io

The landing page for [xlydevs](https://github.com/xlydevs)' projects, served by GitHub Pages at
<https://xlydevs.github.io>.

One static page, hand-written HTML and CSS, no build step and no JavaScript.

## What is here

| File | What it is |
|---|---|
| `index.html` | Home: the list of projects, with one line each and a link to its source. |
| `openlive/index.html` | Short page for openlive. |
| `openlive/privacy.html` | openlive privacy policy. |
| `style.css` | The single stylesheet (night-blue palette). |
| `google….html` | Search Console verification file. Do not rename. |

## Add a project

1. Add an `<li>` to the **Projects** list in `index.html`: name, one plain sentence, and a `Source` link.
2. Add the project to the `description` meta tag at the top.
3. Commit and push to `master`; Pages deploys on its own.

Every public project must have a card here, and every card must point to a repo that exists.

## Preview locally

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## License

MIT. See [LICENSE](LICENSE).
