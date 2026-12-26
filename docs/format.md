# Data format

**English** · [Русский](format.ru.md) · [中文](format.zh.md)

One JSON file describes one person. A live example: [`examples/demo.json`](../examples/demo.json) (the person is invented). A schema for editors and agents: [`personality.schema.json`](personality.schema.json).

```json
{
  "version": 1,
  "language": "en",
  "person": { "birth": "2003-02-10", "lastRecord": "2020-07-20" },
  "source": { "pages": 120, "unclear": 38 },
  "records": [
    { "type": "visit", "date": "2007-05-14", "title": "Chickenpox", "text": "Skin rash, temperature up to 37.8",
      "specialist": "Paediatrician", "systems": ["inf"], "acute": ["inf"], "source": "IMG_0142.jpg" }
  ]
}
```

`version`, `person.birth` and at least one record are required. Without `lastRecord` the date of the last record is used.

`person` can also have `sex` (`f` or `m`, male if omitted), `name`, and `kind`: `human`, `dog`, `cat`, `rabbit`, `ferret`, `rodent`, `bird` or `other`. The figure and the vaccination schedule depend on them.

## Records: `records`

| Field | Meaning |
|---|---|
| `type` | `visit`, `diagnosis`, `lab`, `imaging`, `event`, `vaccine`, `allergy`, `prescription` |
| `date` | `2007-05-14`, `2007-05` or `2007`. An incomplete date is marked uncertain by itself. A record without a date appears only in the archive |
| `title`, `text` | Heading (usually the diagnosis) and details. At least one is required |
| `systems` | Body systems the record belongs to, see below. Empty for a routine check-up |
| `spots` | Points on the body. If omitted, they are found by English, Russian or Chinese words in the text |
| `acute` | Systems in which this record is about an **acute illness**. The trajectory is counted from these |
| `recovered` | `true` if the record notes recovery |
| `newEpisode` | `true` if this is a new illness even though little time has passed since the previous record |
| `specialist` | The doctor's specialty, without a name |
| `prescriptions` | A list of strings |
| `lab` | Lab markers: `name`, `value`, `unit`, `min`, `max` (range from the same form), `norm` (range in words), `uncertain` |
| `uncertain`, `dateUncertain` | Something, or the date, was hard to read. The record gets a dashed outline |
| `source` | Where the record comes from: file name, page number. Shown on the card |
| `files` | Images of the document (jpg, png, webp, gif): a list of paths relative to the JSON file. They are built into the HTML and open at the record. Save PDF pages as images |

## Systems and points

| System | Name | Built-in points |
|---|---|---|
| `resp` | Breathing | `nose`, `throat`, `lungs` |
| `gi` | Digestion | `liver` (gallbladder), `stomach`, `gut`, `esoph` (oesophagus) |
| `inf` | Infections and vaccines | `immun` |
| `eye` | Vision | `eyeL`, `eyeR` |
| `skin` | Allergy and skin | `skin`, `allergy` |
| `bone` | Bones and ligaments | `clav` (right) and `clavL` collarbones, `nosebone`, `spine`, `wristR` and `wrist` (left), `knee` (right) and `kneeL`, `achR` and `achL` Achilles tendons |
| `uro` | Urinary and genital | `uro` |
| `blood` | Blood and heart | `hema` |
| `neuro` | Nervous system | `nerv` |
| `fem` | Women's health | `fem` |

Systems without records are hidden. You can rename a built-in system, add your own, and place your own points:

```json
"systems": [{ "id": "teeth", "name": "Teeth", "description": "Dentist" }],
"spots": [{ "id": "jaw", "system": "teeth", "name": "Jaw", "anchor": [0, 0.885, 0.03], "radius": 0.04 }]
```

`anchor` is a place on an adult figure of height 1: `x` to the viewer's right (the left side of the body), `y` up from the floor, `z` towards the viewer. The point moves by itself as the figure grows up. There can be at most 32 points, 26 of them built in.

## Everything else

- `growth`: measurements `{ "date", "weightKg", "heightCm", "uncertain" }`. The figure follows the height. Where there are no measurements the height is schematic, and the app says so.
- `milestones`: `{ "date", "title", "system", "text" }`. The main points of a life, 8 to 16 of them. Without them there are only birth and the last record.
- `charts`: charts of `lab` markers: `{ "system", "title", "unit", "note", "series": [{ "lab": "Haemoglobin (HGB)", "name": "" }] }`. `lab` needs the exact marker name; one or two series.
- `source.pages` and `source.unclear`: how many pages were transcribed and how many spots remained unclear.

## Languages

- `language`: the language of the records, `en`, `ru` or `zh`. The app opens in it when there is no translation into the browser's language.
- `translations`: an optional translation of the records themselves: a dictionary "string from the file": "translation" for each language. A string without a translation is shown as it is, and the archive search covers both the original and the translation.

```json
"language": "ru",
"translations": {
  "en": { "Ветряная оспа": "Chickenpox", "Педиатр": "Paediatrician" },
  "zh": { "Ветряная оспа": "水痘", "Педиатр": "儿科" }
}
```

To list the strings that still need a translation, ready to fill in: `npm run strings -- data/person.json en`. Built-in systems, points and record types need no translation. In `charts`, the marker name in `lab` always stays as in the original.

## How the trajectory is counted

The curve shows how many acute illnesses began in the previous 12 months. It counts records; it does not rate health.

Consecutive records with the same system in `acute` form one episode. A new episode begins if:

- more than 21 days have passed since the previous record (more than 35 if the new record is about recovery);
- the previous record had `recovered` and more than 3 days have passed since it;
- the record has `newEpisode`.

If one record belongs to episodes of two systems, the illness is counted once.
