# Zibo Dai · 代梓搏

[Personal homepage](https://selfgala.github.io/) for research in robot learning at Zhejiang University.

## Preview and update

Open `index.html` in a browser. For local HTTP preview, run `python -m http.server 8000 --bind 127.0.0.1` in this directory and visit [localhost](http://127.0.0.1:8000/). No package installation or build step is required.

- Edit `index.html` to update the biography, news, publications, research experience and education. The short Chinese biography used by the copy button lives in `assets/home.js`.
- For a new publication, copy an `article.paper`, assign a unique `id`, and add the appropriate space-separated `data-topics` values. Keep the author order and wrap Zibo Dai’s name in `strong`. Put the figure in `images/` and use its exact filename for both the image and the full-size link.
- `assets/home.css` controls the layout and both themes. `assets/home.js` handles navigation, filtering, author lists, figure previews and clipboard actions. `assets/ocean.js` draws the background and navigation icon.
- Keep `about.html`, `about/index.html` and the legacy section IDs for existing links. GitHub Pages can serve the site directly from the repository root. The optional Jekyll settings in `_config.yml` exclude development files.

## Credits

The layout, canvas effects, pointer icons and [Mars image](https://w-r-s.github.io/images/experience/background-1440.webp) are adapted from [Rongsheng Wang’s homepage template](https://github.com/w-r-s/w-r-s.github.io). The previous [AcadHomepage](https://github.com/RayeRen/acad-homepage.github.io) license is retained in `LICENSE`.

[Outfit](https://github.com/Outfitio/Outfit-Fonts) is bundled under the [SIL Open Font License](assets/fonts/OFL.txt). The [Zhejiang University seal](https://en.wikipedia.org/wiki/File:Zhejiang_University_Logo.svg) and [Illinois Block I](https://web.brand.illinois.edu/logos/) identify the listed affiliations and belong to their respective universities.
