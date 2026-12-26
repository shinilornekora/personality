# Instructions for the agent

A person gives you their medical documents (photos, PDFs, tables, discharge summaries). Your job is to turn them into `data/person.json` in the format of [docs/format.md](docs/format.md) and build an app they open on their own computer. Talk to the person in their language.

## Steps

1. Ask where the documents are. Only read the originals: do not change, rename or move them.
2. Read `docs/format.md` and the beginning of `examples/demo.json`.
3. Transcribe the documents one by one. Keep a list of the files already done: there may be hundreds. Skip identical copies.
4. Write the result to `data/person.json`. Give every record a `source` so it can be checked against the original. If the person wants to see the documents in the app, put copies of the images (PDF pages saved as images, about 1600 px on the long side) into `data/scans/` and list them in `files`. Keep the text in the language of the document and set `language`.
5. Run `npm install`, then `npm run validate -- data/person.json`. Fix every error and read the warnings.
6. Run `npm run build -- data/person.json`. The result is `dist/Personality.html`.
7. Tell the person how many pages were transcribed, what stayed unclear and which records they should check themselves.

## Never

- **Do not invent.** If it is not in the document, it is not in the file. Make no diagnoses, compute no "health index", fill no gaps with guesses.
- **Do not hide doubt.** Mark an illegible spot `uncertain` and an unclear date `dateUncertain`, and leave `[?]` in the text. If the doctor put a question mark after a diagnosis, keep it.
- **Do not copy what is not needed.** Passport, ID, insurance and social security numbers, addresses, phone numbers, doctors' surnames and relatives' names have no use in the app.
- **Do not publish.** `data/` and `dist/` are in `.gitignore`; do not commit them or work around that. Do not upload the data or the built HTML to sites, hosting or external services (text recognition and translation included) until the person clearly allows it. The built HTML contains the whole history.
- Give no medical advice from this data. It is an archive, not an examination.

## Markup tips

- Set `person.sex`, and `person.kind` if the record is about an animal: the figure and the vaccination schedule depend on them.
- Use `acute` only for acute illnesses (a cold, tonsillitis, food poisoning). Chronic diagnoses, routine check-ups and vision checks do not belong there, or the curve will lie.
- A record such as "was ill from 21 February, now healthy" also belongs to the episode: `acute` and `recovered`.
- Take a lab range from the same form. If it is not there, do not fill it in from a reference book.
- For a chart, the marker name must match letter for letter across lab tests.
- If `spots` is omitted, points are guessed from words in the title. For languages other than English, Russian and Chinese, set `spots` yourself.
- Choose milestones from the records: birth, first illness, operations, fractures, the start of chronic diagnoses, the last record.

## Translating the records

Only if the person asks. `npm run strings -- data/person.json en` prints the strings without a translation; fill them in and add them to `translations.en`. Translate the meaning exactly, keep numbers, doses, question marks and `[?]`, and do not make a diagnosis sound more certain than it is. Never replace the original text.

## If the code has to change

- `src/i18n.mjs`: interface texts. A new language is one more object with the same keys, a line in `LANGS`, and messages in `tools/messages.mjs`.
- `src/spots.mjs`: points on the body and the words that match them.
- `src/know.mjs`, `src/drugs.mjs`: medicines, lab markers and vaccination schedules. General facts only, with a source. Never derive the drug list from someone's records.
- `src/local.mjs`: optional rules for one person's own build. It stays empty in the repository.
- `src/care.js`: search, medicines, lab results, vaccines, reminders, profiles, adding records. `src/papers.js` and `src/vault.js`: the encrypted Documents section.
- `src/boot.js`, `src/crypt.js`: start-up, password-locked files, storage of added records.
- `src/main.js`: the interface. `SECTIONS` are the sections of the ring. A new section takes its own arc by itself, but its screen has to be written.
- `src/scene.js`: figure, organs, ring and helix (three.js). The figures come from `mesh/`.
- `src/normalize.mjs`: turns the public format into the internal one and counts episodes.
- `tools/`: validation and build. Run `npm test` after changes.
- Use only `examples/demo.json` for examples and screenshots.
