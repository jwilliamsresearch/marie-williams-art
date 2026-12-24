# Marie Williams

The portfolio of Marie Williams, contemporary landscape artist: [janemarieart.com](https://janemarieart.com).
Built with [Astro](https://astro.build). Pushing to `main` builds and publishes the site to GitHub Pages.

    npm install
    npm run dev      # local preview
    npm run check    # type-check
    npm run build    # static site in dist/

## Adding or captioning a work

1. Put the photo in `src/assets/work/` (2000 px or wider is ideal).
2. Add it to `src/data/works.ts` with a description for people who can't see it. `title`, `medium`, `size` and
   `year` are optional, and a caption appears once any of them is filled in.
3. Place it on a page with `<Piece id="..." />`.

## The opening

The home page moves in to the river painting as you scroll. `tools/align_details.py` lines up Marie's two close-up
photographs with the photo of the whole painting, so the closer you get the more real paint you see. Re-run it if any
of the three photos is replaced. Visitors who prefer reduced motion, or have no JavaScript, get the painting as a still.

Each `<Walk>` on the home page is one of these camera moves; its `path` lists where to look and when.

## Hosting

GitHub Pages, through `.github/workflows/deploy.yml`. Keep the `CNAME` file in the root: while the repository's Pages
source is "Deploy from a branch", deleting it disconnects janemarieart.com. That setting also causes a second build,
"pages build and deployment", which fails harmlessly on every push. Switching Settings > Pages > Source to
"GitHub Actions" stops it.

Images and artwork © Marie Williams.
