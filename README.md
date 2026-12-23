# Personal academic website

A free, fast academic website. **All content lives in the `content/` folder**, as simple text files.
To update the site you only ever change those files. Nothing else needs touching.

| File | What it controls |
|---|---|
| `content/profile.yml` | Name, position, photo, About text, interests, education, profile links, email |
| `content/publications.yml` | Every publication (the home page shows the ones marked `featured: true`) |
| `content/research.yml` | Research themes / projects |
| `content/grants.yml` | Grants, fellowships and awards |
| `content/experience.yml` | Positions and affiliations (the timeline) |
| `content/engagements.yml` | Talks, teaching, outreach, fieldwork, reviewing |
| `content/news.yml` | Short news items (latest three appear under the header) |
| `uploads/` | Photos, CV and paper PDFs |

Sections with no entries are hidden automatically.

---

## 1. Put the site online (one time, about 10 minutes, free)

1. Create a free account at **github.com** (or use an existing one).
2. Click **+ → New repository**.
   - Name it **`yourusername.github.io`** (with your actual username). The site will then live at `https://yourusername.github.io`.
     Any other name also works, and the site will be at `https://yourusername.github.io/that-name/`.
   - Choose **Public**, then **Create repository**.
3. On the new repository page, click **uploading an existing file**. Drag in **everything inside this folder**
   (`index.html`, `publications.html`, `assets`, `content`, `uploads`, `.pages.yml`, `.nojekyll`, `README.md`), then click **Commit changes**.
   *Tip:* if your computer hides files that start with a dot, check afterwards that `.pages.yml` appears in the file list.
   If it's missing, click **Add file → Create new file**, name it `.pages.yml`, and paste in its contents.
4. Go to **Settings → Pages**. Under *Build and deployment*, set **Source: Deploy from a branch**, **Branch: main / (root)**, then **Save**.
5. Wait 1–2 minutes and open the address shown at the top of that page. 🎉

**Giving it to her:** build it in your account, then go to **Settings → General → Transfer ownership** and transfer it to her GitHub account.
You can also keep it in yours and add her under **Settings → Collaborators** so you can both edit.

---

## 2. Editing — the easy way (forms, no code)

**Pages CMS** is a free editor that shows each content file as a form.

1. Go to **https://app.pagescms.org** and sign in with GitHub.
2. Choose the website repository.
3. The menu on the left shows *Profile & About, Publications, Research themes, Grants & awards, Positions, Talks…, News*.
   Fill in the fields, use **+ Add an entry** for new items, drag entries to reorder them, and click **Save**.
4. Images and PDFs can be uploaded straight from the photo, CV and PDF fields.

The live website updates by itself about a minute after each save.

## 3. Editing — directly on GitHub

1. Open the repository on github.com → `content` → for example `publications.yml`.
2. Click the ✏️ pencil icon, make the change, then **Commit changes**.

To **add a publication**, copy an existing block, paste it at the top of the list, and change the details:

```yaml
- title: "Title of the new paper"
  authors: "Lind M, Coauthor A, Coauthor B"
  journal: "Molecular Ecology"
  year: 2027
  details: "36(1): 1–15"
  type: "article"
  featured: false
  doi: "10.1111/mec.00000"
  pdf: ""
  code: ""
  data: ""
  abstract: ""
  press: []
```

Adding a grant, position, talk or news item works the same way in its own file.

**Formatting rules that matter in these files:**
- Every entry starts with `- ` at the left edge. The lines under it are indented by **two spaces** (spaces, not tabs).
- Keep text inside "double quotes", especially text that contains a colon `:`.
- If the site shows *"There is a formatting mistake in content/…"*, the message names the line. It's usually a missing quote or wrong indentation.

In the About text and descriptions you can write `**bold**`, `*italic*` and links as `[text](https://…)`.

### Adding a photo or CV by hand
Upload the file to the `uploads` folder (**Add file → Upload files**), then write its path in `profile.yml`,
for example `photo: "uploads/photo.jpg"` and `cv: "uploads/cv.pdf"`. Square photos of about 600×600 px work best.

### Photos and videos in the top slideshow
In Pages CMS, open *Profile & About* → **Slideshow photos** → *Add an entry*, then upload a photo, or a video in the *Video* field.
Videos should be **MP4**, short (under 30 seconds), and ideally under 15 MB. They play muted, then the slideshow moves on.
GitHub refuses files over 100 MB.

### Getting rid of the yellow sample bar
Set `show_sample_notice: false` in `profile.yml`.

---

## Optional extras

- **Own domain name** (for example `maralind.com`, roughly 100–150 NOK/year from any domain registrar):
  go to **Settings → Pages → Custom domain** and follow GitHub's instructions. Everything else stays free.
- **Preview on your own computer:** open a terminal in this folder, run `python3 -m http.server`, and visit `http://localhost:8000`.
  Double-clicking `index.html` won't work, because browsers block it from reading the content files.
- **Design changes** (colours, fonts) live in `assets/style.css`. The colours are defined in the first lines under `:root`.
- **The header picture** is a sampling chart: depth contours with sampling sites linked by "gene-flow" lines.
  It's drawn fresh from her name, so it's unique to her and never needs an image file.
