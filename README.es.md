# xlydevs.github.io

Mi portfolio, dibujado como una placa de circuito en 3D: cada proyecto es un módulo que muestra su demo real. [English](README.md)

**Web:** <https://xlydevs.github.io/es/>

## Editar

- `src/content.mjs`: todos los textos, en inglés y español.
- `src/plan.mjs`: dónde va cada módulo. `src/layout.mjs` coloca las piezas pequeñas y traza todas las pistas; la compilación falla si dos se cruzan o queda una patilla suelta.
- `src/board.js`: la placa 3D (three.js).
- `assets/site.css`: estilos. `style.css` es de las páginas propias de openlive.
- `assets/media/`: vídeos e imágenes de las demos. `index.html`, `es/index.html` y `assets/board.js` se generan.

```bash
npm install
npm run build
python3 -m http.server
```

Sin WebGL la página enseña imágenes fijas en lugar de la placa. Con el movimiento reducido activado, nada se mueve solo.

Las demos usan datos inventados. El vídeo de MittensAI es una recreación con la barra real de la app, la pantalla de Talkable es una simulación y la página nunca usa el micrófono.

Tipografía: [Saira](https://github.com/Omnibus-Type/Saira), SIL Open Font License (`assets/fonts/OFL.txt`).
