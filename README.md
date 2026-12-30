# Marie Williams

The portfolio of Marie Williams, contemporary landscape artist: [janemarieart.com](https://janemarieart.com).
Built with [Astro](https://astro.build). Pushing to `main` builds and publishes the site to GitHub Pages.

    npm install
    npm run dev      # local preview
    npm run check    # type-check
    npm run build    # static site in dist/

## Adding or captioning a work

1. Put the photo in `src/assets/work/` (2000 px or wider is ideal).
2. Add it to `src/data/works.ts` with a description for people who can't see it. `horizon` is how far down the picture
   its horizon sits, from 0 (top) to 1 (bottom). `title`, `medium`, `size` and `year` are optional, and a caption
   appears once any of them is filled in.
3. Place it on a page with `<Piece id="..." />`. On the home page, `tall` sets its height as a percentage of the screen.

## The line

One pencil line runs through the site. Titles stand on it, and every work hangs so that its own horizon meets it.
`tools/pencil.mjs` draws the line (`src/assets/pencil.svg`).

On a wide screen with a mouse or trackpad, scrolling the home page walks sideways along the line
(`src/scripts/along.ts`). On phones and tablets, with reduced motion, or without JavaScript, the works are stacked
one above the other instead.

## Looking closer

Clicking a work opens it in the viewer. For the river painting, `tools/align_details.py` lines up Marie's two close-up
photographs with the photo of the whole painting, so the closer you get the more real paint you see. Re-run it if any
of the three photos is replaced.

## Hosting

GitHub Pages, through `.github/workflows/deploy.yml`. Keep the `CNAME` file in the root: while the repository's Pages
source is "Deploy from a branch", deleting it disconnects janemarieart.com. That setting also causes a second build,
"pages build and deployment", which fails harmlessly on every push. Switching Settings > Pages > Source to
"GitHub Actions" stops it.

Images and artwork © Marie Williams.
