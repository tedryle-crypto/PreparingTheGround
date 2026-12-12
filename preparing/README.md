# Preparing the Ground: how to update the site

This repository is the master copy of the *Preparing the Ground* website. Netlify watches it: every change saved here (a "commit") goes live within a minute or two. Nobody needs Claude or any special software, only a GitHub account with access to this repository.

## How to make a change on GitHub

1. Open the file you want to change (the table below says which).
2. Click the **pencil icon** ("Edit this file") at the top right of the file.
3. Make your change.
4. Click **Commit changes…**, write a few words about what you changed, and click **Commit changes** again.
5. Wait a minute, then reload the site. In Netlify, the project's **Deploys** tab shows each update as it publishes.

To add a new file (a replacement PDF, say): **Add file → Upload files**, drag it in, and commit. A file with the same name replaces the old one.

## Which file holds what

| What you want to change | File |
|---|---|
| Teaching interview videos | `data/interviews.json` |
| Glossary of terms | `data/glossary.json` |
| Index of masters and teachers | `data/teachers.json` |
| A topic's heading, practices, reflections, readings, mandala label | `data/topics/01.json` … `data/topics/14.json` |
| Welcome letter, Introduction, Guidance sections | `data/intro.json` |
| Self-Assessment, Ethics Agreements, Residing Together | `data/additional.json` |
| Practices from Physicians of the Heart (the compendium) | `data/physicians-of-the-heart.json` |
| The downloadable PDF | `files/preparing-the-ground.pdf` (replace it, keeping the name) |
| Logo and background patterns | `images/` |
| Page design and behaviour | `index.html`, `app.jsx` (rarely needed; ask someone comfortable with code) |

## The rules of these files (JSON)

The `.json` files are plain text with a strict layout. Keep to these rules and edits are safe:

- Every piece of text sits inside straight double quotes: `"like this"`.
- Items in a list are separated by commas; **the last item has no comma after it**.
- To use a double quote *inside* text, use curly quotes “ ” or write `\"`. Apostrophes (’ or ') are fine.
- Text can carry simple formatting: `<b>bold</b>`, `<i>italic</i>`, `<p>paragraph</p>`, `<br/>` line break, `<a href="https://…">link</a>`, and footnote numbers as `<sup>23</sup>`.
- Field names on the left (such as `"title":`) must stay exactly as they are.

If a change breaks something, the site shows a message naming the file with the problem (usually a missing comma or quote). Fix it, or undo it: open the file on GitHub, click **History**, and restore the earlier version, or in Netlify open an earlier deploy and click **Publish deploy**.

Tip: you can paste a single file into any AI assistant, ask for a change, check the result, and paste it back.

## Common tasks

### Add a teaching interview — `data/interviews.json`

Add a block like this to the list (mind the comma between blocks):

```json
{
  "title": "Zikr",
  "guides": "Murshida Example and Murshid Example",
  "youtube": "https://youtu.be/VIDEO_ID",
  "topics": [6]
}
```

- `topics`: topic numbers the interview relates to; each becomes a link. Use `[]` for none.
- Optional, to link a section instead: `"related_section": "Introduction to the Resources"` (the section's exact title) and `"related_label": "Transmission Between Mureed and Guide"` (the words shown).
- On the website, videos play right on the page. YouTube videos should be **Public** or **Unlisted**; private videos won't play.

### Add a glossary term — `data/glossary.json`

Add a block anywhere in the list; the page sorts terms alphabetically and files them under the right letter by itself.

```json
{
  "t": "Sama",
  "l": "Arabic",
  "d": "Listening; sacred music and audition as spiritual practice.",
  "tp": [6],
  "o": []
}
```

- `t` term · `l` language (`Arabic`, `Persian`, `Hindi`, `Sanskrit`, or two joined with `/`, such as `Arabic/Persian`) · `d` definition.
- `tp`: topic numbers where the term appears (each becomes a link). `o`: other places, as words, such as `["Introduction", "Mandala key"]`. Both can be `[]`.
- For a Divine Name, add `"n": 1`.
- `loc` (seen on existing entries) makes a topic link jump to the exact practice or reading. It is optional; leave it out on new entries and the link opens the topic.

### Add a person to the index — `data/teachers.json`

```json
{
  "c": "Inayati & Ruhaniat lineage",
  "t": "Murshida Example",
  "d": "Senior Ruhaniat teacher; …",
  "tp": [9],
  "o": []
}
```

`c` must be one of: `Inayati & Ruhaniat lineage`, `Classical Sufi masters & poets`, `Prophets & world teachers`, `Other teachers & mystics`.

### Edit a topic — `data/topics/NN.json`

| Field | What it controls |
|---|---|
| `mandala_label`, `mandala_subtitle` | The words on the topic's button in the mandala |
| `group` | Button colour: `f` Foundations (blue), `p` Practices (green), `r` Effort, Grace & Realization (red) |
| `short_name`, `hover_description` | Text shown when a visitor hovers over the button |
| `title` | The heading at the top of the open topic |
| `sub`, `intro`, `introfns` | Optional subheading, introductory quote, and its footnotes |
| `p` | Practices, in order |
| `r` | Reflections |
| `x` | Readings; `xtitle` and `by` are the line shown above them |

Each practice or reflection looks like:

```json
{
  "full": "<p><b>Chant Ya Hayy, Ya Haqq</b> …the whole instruction…</p>",
  "seed": "<b>Chant Ya Hayy, Ya Haqq</b>",
  "fns": [{ "n": 51, "ref": "Hayy, Haqq, Pgs. 62", "phoh": true }]
}
```

- `seed` (optional) is the short version shown before "Full instruction" is opened. Without it, the full text always shows.
- A block of just `{ "head": "If so moved or guided:" }` makes an unnumbered subheading; numbering continues after it.
- `fns` are the footnotes. Ones marked `"phoh": true` are Physicians of the Heart references: they are listed in the compendium instead of under the practice.

Each reading looks like `{ "title": "…", "href": "https://… link to the source", "text": "<p>…full passage…</p>", "excerpt": "<p>…optional short version…</p>" }`.

### Physicians of the Heart compendium — `data/physicians-of-the-heart.json`

Each entry: `m` topic number **minus one** (Topic 1 is `0`; Guidance entries use `-1` with `"g": 1`), `i` the practice's position in that topic's list counting from 0 (subheadings count), `num` the practice number shown (if different), `t` = `"r"` for a reflection, `s` a one-line summary, `refs` the references, `fn` their footnote numbers. A superscript like `<sup>51</sup>` anywhere in the text becomes a link to the compendium when its number appears in some entry's `fn`.

### Replace the PDF

Upload the new PDF as `files/preparing-the-ground.pdf` (same name) through **Add file → Upload files**.
