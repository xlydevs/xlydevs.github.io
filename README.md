# xlydevs.github.io

My portfolio, drawn as one 3D circuit board: each project is a module on it, running its real demo. [Español](README.es.md)

**Live:** <https://xlydevs.github.io/>

## Edit

- `src/content.mjs`: every word on the page, in English and Spanish.
- `src/board.js`: the 3D board (three.js).
- `src/plan.mjs`: where each module sits. `src/layout.mjs` places the small parts and routes every trace; the build fails if two of them cross or a pad is left loose.
- `assets/site.css`: styles. `style.css` belongs to openlive's own pages.
- `assets/media/`: demo videos and stills. `index.html`, `es/index.html` and `assets/board.js` are generated.

```bash
npm install
npm run build
python3 -m http.server
```

Without WebGL the page shows still pictures instead of the board. With reduced motion on, nothing moves by itself.

The demos use made-up data. The MittensAI film is a recreation that uses the app's real bar, the Talkable screen is a simulation, and the page never uses the microphone.

Typeface: [Saira](https://github.com/Omnibus-Type/Saira), SIL Open Font License (`assets/fonts/OFL.txt`).
