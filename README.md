# Sayan Dhan’s academic homepage

This static site uses HTML, CSS, vanilla JavaScript, and JSON. GitHub Pages can serve it directly from a repository. The site makes no third-party requests with its supplied content and ships with a local copy of Raleway.

## Preview locally

Open a terminal in the `academic-homepage` folder and run:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Visit [the local preview](http://127.0.0.1:8000/) in a browser. On Windows, use `py` in place of `python3` if needed. Keep the terminal open while previewing and press Ctrl+C to stop the server. The source page loads JSON over HTTP. Refresh the preview after saving changes.

## Edit the profile and CV

- Edit [data/profile.json](data/profile.json) for the name, affiliation, biographical paragraphs, research questions, education, and optional sections.
- Replace [assets/images/profile.jpg](assets/images/profile.jpg) with a real photograph. A near-square image fits the same crop. Set `photo.alt` to a short description such as `Portrait of Sayan Dhan`. To use another filename, update `photo.src` in the JSON and the fallback image and social image paths in [index.html](index.html).
- Fill in `email`, `links.googleScholar`, `links.github`, `links.orcid`, and `links.linkedin` with your institutional address or public profile URLs. Blank fields stay hidden.
- Add your supervisor’s name to `supervisor.name` and, optionally, their public URL to `supervisor.url`. This adds a sentence to the About section.
- Replace [assets/documents/cv.pdf](assets/documents/cv.pdf) with your academic CV. You can keep the filename, or update `links.cv` for a different PDF. Set `links.cv` to an empty string to hide the CV link until your file is ready.
- If you change the name or research description, update the page title, description, and Open Graph fields in [index.html](index.html) so search and social previews describe the latest profile.

JSON strings use double quotes. Separate records with commas and omit the comma after the last record. Paths in the JSON are relative to the homepage, for example `./assets/documents/my-file.pdf`.

## Add a publication or edit a project

Open [data/publications.json](data/publications.json) and place each paper in the `publications` array. Use the following structure with verified details:

```json
{
  "title": "REPLACE WITH VERIFIED TITLE",
  "authors": [
    {
      "name": "Sayan Dhan",
      "equalContribution": false,
      "corresponding": false
    }
  ],
  "venue": "REPLACE WITH VERIFIED VENUE",
  "year": 2026,
  "status": "accepted",
  "selected": true,
  "links": {
    "paper": "",
    "code": "",
    "website": "",
    "supplementary": "",
    "slides": ""
  },
  "bibtex": ""
}
```

- The default list shows records marked `published` or `accepted`, newest year first. Items from the same year keep their JSON order. Mark a paper with `"selected": true` to display it in the Selected tab as well.
- Use `preprint`, `submitted`, or `in-progress` for other work. Set `includeUnpublished` to `true` only if you want those records to appear in the publication tabs. Their status remains visible.
- Sayan Dhan is bolded automatically. Add `"isSiteOwner": true` for a name variant. Equal contribution displays as ‡ and corresponding author as *. The legend appears when either marker is present.
- Add only the resource links you have. Add BibTeX as a JSON string and use `\n` where you want line breaks.
- Edit the `projects` array for AlphaRJM, ReC-SDE and HReC-SDE, and VolSDEFactor. Each project accepts `name`, `description`, and the same optional `links` object.

## Add news and optional sections

Add records to [data/news.json](data/news.json). Use `YYYY-MM` for the date. The site shows the month and year and sorts newest first. A `category` can label a record in the source, for example a paper acceptance, presentation, achievement, workshop, visit, or fellowship.

```json
{
  "date": "2026-06",
  "category": "presentation",
  "description": "REPLACE WITH VERIFIED NEWS",
  "url": "",
  "linkLabel": ""
}
```

Toggle Research Projects, Education, Teaching, Academic Activities, or Reading List with the booleans under `sections` in [data/profile.json](data/profile.json). Education uses the `education` array. Set `previous` to `true` on a degree to show it in the profile header. The `teaching` and `academicActivities` arrays each accept objects with `title`, `details`, and an optional `url`.

Add a group to [data/reading-list.json](data/reading-list.json) for each year. The years are displayed newest first and each year has its own numbered list.

```json
{
  "year": 2026,
  "items": [
    {
      "title": "REPLACE WITH BOOK OR PAPER TITLE",
      "author": "REPLACE WITH AUTHOR",
      "url": ""
    }
  ]
}
```

## Publish through GitHub Pages

1. Create a public GitHub repository. Name it `YOUR-USERNAME.github.io` for a site at your account root, or use a name such as `academic-homepage` for a site at `https://YOUR-USERNAME.github.io/academic-homepage/`.
2. Upload or commit the **contents** of this folder to the root of the `main` branch so `index.html`, `.nojekyll`, `assets/`, `css/`, `data/`, and `js/` are top-level. Include the hidden `.nojekyll` file. If your upload method skips hidden files, create an empty file called `.nojekyll` in GitHub’s file editor.
3. Open the repository’s **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**. Select **main** and **/(root)**, then save.
4. Open the published URL shown in **Settings → Pages**. Verify the About section, both publication tabs, and the CV at that public URL. Future commits to the publishing branch update the site.

[GitHub Pages publishing documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Connect a purchased domain

For an apex domain such as `sayandhan.com`:

1. In your GitHub account’s **Settings → Pages**, add and verify the domain using the TXT record GitHub supplies.
2. In your website repository’s **Settings → Pages**, set **Custom domain** to `sayandhan.com` and save. GitHub adds a `CNAME` file to the publishing branch. Keep that change when you next update the repository.
3. In the registrar or DNS provider, create these four **A** records for the root host, typically written `@`. If the provider already has records pointing the root to parking or another site, replace those conflicting web records.
   
   | Type | Host | Value |
   | --- | --- | --- |
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | CNAME | www | YOUR-USERNAME.github.io |

   The `www` record lets GitHub redirect `www.sayandhan.com` to the apex hostname. Use the GitHub Pages hostname alone as the CNAME target, with no scheme or repository path.
4. Wait for DNS to propagate and GitHub’s Pages settings to confirm the DNS check. Enable **Enforce HTTPS** when it becomes available. Open the HTTPS site and the `www` variant to confirm the certificate and redirect.
5. In [index.html](index.html), set `og:url` and the canonical URL to your live homepage, and use an absolute HTTPS URL for `og:image`. The example below assumes the apex domain is active. Use your GitHub Pages URL if publishing without a custom domain.

```html
<link rel="canonical" href="https://sayandhan.com/">
<meta property="og:url" content="https://sayandhan.com/">
<meta property="og:image" content="https://sayandhan.com/assets/images/profile.jpg">
```

[GitHub domain verification](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages) and [GitHub Pages DNS configuration](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)

## Credits

The layout takes its cues from [Naveen Raman’s homepage](https://naveenraman.com/), which credits [Martin Saveski’s academic template](https://github.com/msaveski/www_personal). Raleway is distributed under the [SIL Open Font License](assets/fonts/OFL.txt).
