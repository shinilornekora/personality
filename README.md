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

## What it can do

| Lab results explained | Vaccines |
|---|---|
| ![Lab results](docs/img/en/labs.jpg) | ![Vaccines](docs/img/en/vax.jpg) |

- **Search** (Ctrl+K): a medicine, a lab marker, a vaccine, a diagnosis or a year, in one box.
- **Medicines**: everything prescribed, grouped by purpose, with a warning when an allergy to it is on record.
- **Lab results**: what each marker means, what is out of the range printed on the form, and how it changed.
- **Vaccines**: what is done and what to check. The schedule for people is the Russian national one; for dogs, cats, rabbits and ferrets there are general recommendations.
- **Reminders** that can be saved to a calendar as an `.ics` file.
- **Source documents**: a picture of the page opens right at the record.
- **Profiles** for children and animals: a female and a male figure, a dog, a cat, a rabbit, a ferret, a rodent and a bird. Records can be added and edited in the app; they stay in your browser.
- **Documents**: a second section for passports, diplomas, contracts and accounts. Everything in it is encrypted with your password inside the browser.
- **A password for the whole file**: open “My record” and choose “Lock the record with a password”. You get a second HTML file in which the records and the document pictures are encrypted (AES-256-GCM, the key comes from the password through PBKDF2). A forgotten password cannot be recovered.

![A record with its document](docs/img/en/record.jpg)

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
| `mesh/` | Figures of people and animals that grow up |

## Do not publish by accident

`data/` and `dist/` are excluded from commits. The built HTML contains the entire history, so do not publish it or send it to people you do not trust. Use the demo to show the app. If someone else can reach your computer, keep the password-locked copy and delete the open one.

## Not there yet

- The vaccination schedule for people covers only Russia.
- The medicine list in `src/drugs.mjs` is short and general. A medicine it does not know is still shown, under “Other”.
- Records added in the app live in one browser. Save a copy to move them.

This is a personal archive, not a medical app: it makes no diagnoses and does not rate your health.

## License

Code: [MIT](LICENSE). The figure is made from [MakeHuman](https://github.com/makehumancommunity/makehuman) models (CC0), the fonts are Jura and Fira Sans Condensed (OFL), the 3D runs on [three.js](https://threejs.org) (MIT). Chinese text uses the fonts of your system.

Made together with Claude.
