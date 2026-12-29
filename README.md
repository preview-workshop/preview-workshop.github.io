# PREVIEW workshop website

Source of <https://preview-workshop.github.io>, the website of **PREVIEW: Predictive Vision for a Changing Earth**, workshop at CVPR 2027, Seattle.

The site is built by GitHub Pages with Jekyll. Workshop content is in plain text files in [`_data/2027/`](_data/2027), so most updates mean editing one file.

## Update the content

On GitHub, open the file, press the pencil icon, edit and commit. **A commit on `main` publishes the site**, usually within a couple of minutes. To have a change reviewed first, choose "Create a new branch" when committing and open a pull request.

| To change | Edit |
| --- | --- |
| Event, city, contact email, image credit | `workshop.yml` |
| Important dates (homepage and call) | `dates.yml` |
| Scope, topics, submission platform, guidelines | `call.yml` |
| Speakers, biographies, talks (homepage, Speakers, Program) | `speakers.yml` |
| Schedule, day, venue, hours | `program.yml` |
| Organizing Committee | `organizers.yml` |
| Technical Program Committee | `committee.yml` |
| Homepage text | `home.yml` |
| Page titles, descriptions, header images | `pages.yml` |
| Earth in Motion | `motion.yml` |

Each file starts with a short explanation of its fields. A few rules:

- Text in `[square brackets]` is a placeholder. Replace it, brackets included.
- Keep the indentation, and use spaces, never tabs.
- Put text in double quotes if it contains `: ` or `#`, or starts with a symbol. Inside double quotes, write `\"` for a quotation mark.
- If the file has a mistake, GitHub emails the author of the commit and the previous version of the site stays online.

### Speakers

Fill in the entry in `speakers.yml`. The homepage, the Speakers page and the program update together.

The `id` appears in links such as `/speakers/#speaker-1`. If you change it, change it in `program.yml` too.

When speakers are confirmed, also update `speakers_note` in `home.yml`.

### Photographs

1. Prepare a portrait of about 800 x 1000 pixels, JPEG or WebP, under 200 KB. It is cropped to fit, so leave some space around the head.
2. Upload it to `assets/img/speakers/2027/` or `assets/img/organizers/2027/`. On GitHub: "Add file", "Upload files".
3. Write the file name in the `photo` field, for example `photo: jane-doe.jpg`.

Organizer photographs appear only on the Organization page.

### Program

Sessions appear in the order of `program.yml`. Each has a `type`: `invited`, `papers`, `posters` or `discussion`. Invited talks need only `time` and `speaker`.

Date, place and hours have a `known` part and a `missing` part in gray. Once everything is known, set `missing: ""`.

### Contact email

Set `contact_email` in `workshop.yml`. It replaces the placeholders in the footer and in the call for papers.

### Earth in Motion

Dated scenes are satellite observations. The futures are illustrations: never describe them as forecasts or model output. Origin and processing of every image are in [`CREDITS.md`](CREDITS.md).

## Preview on your computer

This is optional. It needs Ruby 3.3 (on a Mac: `brew install ruby@3.3`, then follow the PATH instructions it prints).

```sh
bundle config set --local path vendor/bundle
bundle install
bundle exec jekyll serve --livereload
```

Open <http://localhost:4000>. Pages reload when a file changes. After editing `_config.yml`, restart the command.

## Start a new edition

The root of the site always shows the edition named in `_config.yml`. This example moves from 2027 to 2028.

1. Copy `_data/2027/` to `_data/2028/` and update its content.
2. Create the folders `assets/img/speakers/2028/` and `assets/img/organizers/2028/`, and add the new photographs.
3. Archive 2027 by creating five small files. Each contains only these lines, with the layout from the table:

   ```yaml
   ---
   layout: home
   edition: "2027"
   ---
   ```

   | File | `layout` |
   | --- | --- |
   | `2027/index.html` | `home` |
   | `2027/call-for-papers/index.html` | `call` |
   | `2027/speakers/index.html` | `speakers` |
   | `2027/program/index.html` | `program` |
   | `2027/organization/index.html` | `organization` |

4. In `_config.yml`, set `edition: "2028"`. Keep the quotation marks.
5. Replace `assets/img/social-card.jpg` (1200 x 630 pixels), which names the conference and the city.
6. Add a link to `/2027/` in `_includes/header.html` or `_includes/footer.html`. No such link exists until there is an edition to link to.

Do not delete the data or photographs of past editions: the archived pages use them.

## How the site is organized

```
_config.yml      site settings and current edition
_data/2027/      content of the 2027 edition
_layouts/        one template per page, plus the common frame (default.html)
_includes/       shared parts: header, footer, portraits, satellite images, Earth in Motion
assets/css/      base (shared), home, earth-in-motion, pages (inner pages)
assets/js/       site (menu, speakers), earth-in-motion
assets/img/      headers, motion (scenes and transition maps), speakers, organizers
index.html, speakers/ ...   pages: each only names its layout
```

New header images go in `assets/img/headers/` as `<name>-<width>.webp`, in the widths listed in `pages.yml`.

## Licenses and credits

See [`CREDITS.md`](CREDITS.md).
