# xlydevs.github.io

The portfolio of [xlydevs](https://github.com/xlydevs), served by GitHub Pages at
<https://xlydevs.github.io>.

Hand-written HTML, CSS and a little JavaScript. No build step, no frameworks, no analytics, no cookies and no
external requests: fonts are self-hosted. The page works with JavaScript off.

## What is here

| File | What it is |
|---|---|
| `index.html` | Home: hero, projects, approach, stack, an interactive terminal and contact. |
| `main.js` | Hero dot field, terminal, scroll reveals and the project mock-up animations. |
| `assets/` | Favicon and self-hosted fonts (Bricolage Grotesque, JetBrains Mono; OFL licences beside them). |
| `openlive/index.html` | Short page for openlive. |
| `openlive/privacy.html` | openlive privacy policy. |
| `style.css` | The single stylesheet for every page (night-blue palette, one hue per project). |
| `google….html` | Search Console verification file. Do not rename. |

## Add a project

1. Copy an `<article class="project …">` in `index.html` and change the number, name, version, tagline, three
   features, tags and links. Give it a hue class (`.project.<name> { --hue: … }` in `style.css`) and a mock-up in `.viz`.
2. Add it to `projects` in the terminal in `main.js`, to the stack section if it adds a language, and to the
   `description` meta tag.
3. Commit and push to `master`; Pages deploys on its own.

Every public project must have a card here, and every card must point to a repo that exists.

## Preview locally

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## License

MIT. See [LICENSE](LICENSE).
