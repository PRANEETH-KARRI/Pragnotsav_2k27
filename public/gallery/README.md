# Photo galleries

Drop photos into the folder for the page they belong to:

| Folder | Shows on |
|---|---|
| `fest/` | Home page "Photo Gallery" section |
| `cse/`, `ece/`, `eee/`, `chemical/`, `mech/`, `it/`, `csm/`, `csd/`, `civil/` | That department's fest page |

Then list each photo in `src/data/galleryData.js`, for example:

```js
cse: [
  { src: '/gallery/cse/hackathon.jpg', caption: 'CodeSprint 24H Hackathon' },
],
```

Tips: use `.jpg` or `.webp`, about 1600px wide, under ~400 KB each.
Until a list has photos, the page shows empty "Photo coming soon" slots.
