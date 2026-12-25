# Personality

**English** · [Русский](README.ru.md) · [中文](README.zh.md)

A person's whole health history in one circle. A 3D figure, nine body systems, lab charts and a life trajectory you can play from birth.

![Start screen](docs/img/en/home.jpg)

The app is built into **one HTML file**. It opens with a double click, works offline and never contacts anything by itself. Your data stays with you.

The interface speaks English, Russian and Chinese; switch in the corner of the screen. The records stay in the language of the documents, and their translation can live in the same file, see the [data format](docs/format.md#languages).

> Every picture shows an invented person.

| Body | Trajectory |
|---|---|
| ![Body](docs/img/en/body.jpg) | ![Trajectory](docs/img/en/path.jpg) |

## See the demo

You need [Node.js](https://nodejs.org) 20 or newer.

```sh
npm install
npm run build
```

Open `dist/Personality.html`.

## Make your own with an agent

1. Download the repository and open the folder in Claude Code or another agent that can work with files.
2. Tell it something like:

   > Read AGENTS.md. My medical documents are in `<path>`. Turn them into data/person.json and build the app.

3. The agent transcribes the documents into a clear structure, checks it and builds the file. Look through the records with a dashed outline: something in them was hard to read.

Remember that a cloud agent sends what it reads to its developer's servers. Decide whether that is acceptable for medical documents.

## Make your own by hand

Write `data/person.json` following the [data format](docs/format.md), with [`examples/demo.json`](examples/demo.json) as a model, then run:

```sh
npm run validate -- data/person.json
npm run build -- data/person.json
```

## How it works

```
documents  →  data/person.json  →  validation  →  dist/Personality.html
              a clear format                      one standalone file
```

| Folder | What is inside |
|---|---|
| `docs/` | Data format and JSON schema |
| `examples/` | Demo: an invented person |
| `src/` | Interface and 3D scene |
| `tools/` | Validation and build |
| `mesh/` | The figure that grows from a baby to an adult |

## Do not publish by accident

`data/` and `dist/` are excluded from commits. The built HTML contains the entire history, so do not publish it or send it to people you do not trust. Use the demo to show the app.

## Not there yet

- There is one figure, schematic and male.
- The ring has one section, Health. It can split into several, but their screens are not written yet.

This is a personal archive, not a medical app: it makes no diagnoses and does not rate your health.

## License

Code: [MIT](LICENSE). The figure is made from [MakeHuman](https://github.com/makehumancommunity/makehuman) models (CC0), the fonts are Jura and Fira Sans Condensed (OFL), the 3D runs on [three.js](https://threejs.org) (MIT). Chinese text uses the fonts of your system.

Made together with Claude.
