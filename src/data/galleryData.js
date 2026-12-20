/*
 * Photo galleries.
 *
 * How to add photos:
 *   1. Put the image in public/gallery/<folder>/ (for example public/gallery/cse/hackathon.jpg).
 *      Use .jpg or .webp, about 1600px wide, under ~400 KB.
 *   2. Add an entry to the matching list below:
 *        { src: '/gallery/cse/hackathon.jpg', caption: 'CodeSprint 24H Hackathon' }
 *
 * Until a list has photos, its gallery shows a short "photos coming soon" note.
 */

// Main Pragnotsav gallery on the home page (public/gallery/fest/)
export const FEST_GALLERY = [];

// One gallery per department page (public/gallery/<dept id>/)
export const DEPT_GALLERIES = {
  cse: [],
  ece: [],
  eee: [],
  chemical: [],
  mech: [],
  it: [],
  csm: [],
  csd: [],
  civil: [],
};
