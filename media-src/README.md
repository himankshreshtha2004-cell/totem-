# media-src (video sources, not in git)

The `.mp4` files here are kept out of git because they are large. The site does not need them to run or deploy:
the built media it plays is committed in `public/media/` (the film-*.mp4 pieces, posters/, manifest.json; every file under 23 MB).

You only need these files to rebuild the film with `npm run media`. Keep them on Drive or your computer and copy
them back here first. The edit (`src/config/timeline.json → edit.segments`) expects:

| File | What it is |
|---|---|
| `opening.mp4` | Tower → index (your shot) |
| `transition-index-to-panels.mp4` | Index → into the T → the glass panels (your shot) |
| `transition-panels-to-pedestal.mp4` | Glass panels → one screen → the pedestal room (your shot) |
| `transition-pedestal-to-white-room.mp4` | Pedestal room → green light → the white room (your shot) |
| `transition-globe-room-to-portal.mp4` | Dark globe room → corridor → the portal (your shot) |
| `master.mp4` | The original 15 s Higgsfield master |

`npm run media` writes `final-edit.mp4` here (the file to upscale); after upscaling run
`npm run media -- --final path/to/upscaled.mp4`.
