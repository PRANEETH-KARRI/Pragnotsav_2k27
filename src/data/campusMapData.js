/*
 * The flat map of the college. North is up. Positions are those of the 3D campus
 * (campusScene.js): 1.4 units to a metre, +z is north, -x is east.
 */
const box = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

// name, block letter, outline, middle of the label, size of the name, the departments in it
export const MAP_BLOCKS = [
  { name: 'ADMIN', block: 'Block A', points: [[-58.5, 15.5], [58.5, 15.5], [58.5, -35.5], [36.5, -35.5], [36.5, -15], [-36.5, -15], [-36.5, -35.5], [-58.5, -35.5]], at: [0, 0.5], size: 15 },
  { name: 'ECE', block: 'Block B', points: box(8.5, 60.5, -89.5, -43.5), at: [34.5, -66.5], size: 15, ids: ['ece'] },
  { name: 'CSE', block: 'Block C', points: box(-60.5, -8.5, -89.5, -43.5), at: [-34.5, -66.5], size: 15, ids: ['cse'] },
  { name: 'CHEM', block: 'Block D', points: box(-60.5, -8.5, -148.5, -102.5), at: [-34.5, -125.5], size: 15, ids: ['chemical'] },
  { name: 'EEE', block: 'Block E', points: box(8.5, 60.5, -148.5, -102.5), at: [34.5, -125.5], size: 15, ids: ['eee'] },
  { name: 'MECH', block: 'Block F', points: [[-58.5, -162], [-36.5, -162], [-36.5, -185], [36.5, -185], [36.5, -162], [58.5, -162], [58.5, -213.5], [-58.5, -213.5]], at: [0, -199], size: 15, ids: ['mech'] },
  { name: 'IT', block: 'Block G', points: [[81.9, -165], [105.4, -165], [105.4, -236.2], [75.9, -236.2], [75.9, -223.6], [81.9, -223.6]], at: [93.6, -200], size: 12, ids: ['it'], small: true },
  { name: 'CSM CSD', block: 'Block I', points: [[107, -165], [123.2, -165], [123.2, -155.4], [133.8, -155.4], [133.8, -165], [145.6, -165], [145.6, -236.2], [122.6, -236.2], [122.6, -180.2], [107, -180.2]], at: [134.1, -206], size: 9.5, ids: ['csm', 'csd'], small: true },
  { name: 'CIVIL', block: 'Block H', points: box(84, 145.6, -286.6, -255.1), at: [115, -270.5], size: 14, ids: ['civil'] },
];

// [x, z, width, depth]
export const MAP_ROADS = [
  [0, 130, 540, 15],
  [-46.4, 61.5, 9.3, 77],
  [-59.6, 61.5, 9.3, 77],
  [2.9, 19.2, 134.2, 10], // in front of Admin
  [0, 32, 34, 18], // the bay at its entrance
  [66.8, -153.4, 7.8, 355.2], // down the side of the blocks
  [0, -100, 7, 170], // the walkway from Admin to MECH
  [33.5, -38.2, 67, 4.6], // between Admin and ECE
  [33.5, -96, 67, 6], // between ECE and EEE
  [33.5, -154.6, 67, 5.6], // between EEE and MECH
  [111, -148.6, 88, 5], // the path before Blocks G and I
  [155, -292, 5, 288],
  [104, -245.4, 68, 6], // the canteen way
  [106, -291, 78, 6], // behind Civil
  [-20, -335, 132, 10],
  [-86, -98, 8, 484],
];

// Grass, courts and small buildings: [kind, x0, x1, z0, z1]
export const MAP_AREAS = [
  ['lawn', -37, 77, 29, 97],
  ['sand', 78, 175, -144, -12],
  ['lawn', -36, 36, -43, -15],
  ['lawn', -36, 36, -185, -157.5],
  ['lawn', 107, 122.6, -238, -180.2],
  ['paved', -90, 22, 103, 121],
  ['seats', -35, -8, -165, -153], // amphitheatre
  ['paved', -35, -8, -175, -165],
  ['court', 82.1, 107.1, -144, -98],
  ['other', -13, 57, -290.1, -239], // the one block behind MECH
  ['other', -79, -67, 32, 80],
  ['other', 57.6, 67.4, 52.4, 67.8], // open stage
];

// Main gate and back gate
export const MAP_GATES = [box(-73, -33, 97.5, 102.5), box(60, 73.6, -305.5, -302.5)];

// [x, z, words, size, turn]
export const MAP_LABELS = [
  [18, 68, 'Ground', 11],
  [40, 45, 'Open air auditorium', 7.5],
  [128, -62, 'Playground', 10],
  [94.6, -117, 'Basket', 6.8],
  [94.6, -125, 'ball', 6.8],
  [-21, 111.5, 'Main gate', 10],
  [36, -313, 'Back gate', 9],
  [115, -249, 'Canteen', 7.5],
  [-21.5, -170, 'Amphi', 6.8],
  [60, 130, 'NRI Medical College Road', 8.5],
  [-86, -150, 'NRI College Road', 7.5, -90],
  [-73, 56, 'Shops', 7.5, -90],
];

/*
 * The way from the main gate, along roads that are there, and in words. Turns are
 * those of somebody who walks it. Checked against the flights of the sparrow.
 */
const TO_SIDE_ROAD = [[-59.6, 98], [-59.6, 19.2], [66.8, 19.2]];
export const MAP_START = 'Enter by the main gate and take the double road to the Admin block. Turn right in front of it, then left into the side road.';
export const MAP_WAYS = {
  cse: {
    line: [...TO_SIDE_ROAD, [66.8, -38.2], [0, -38.2], [0, -66.5], [-8, -66.5]],
    words: `${MAP_START} Take the first left, behind Admin, to the walkway. Turn right there: CSE is on your left.`,
  },
  ece: {
    line: [...TO_SIDE_ROAD, [66.8, -38.2], [0, -38.2], [0, -66.5], [8, -66.5]],
    words: `${MAP_START} Take the first left, behind Admin, to the walkway. Turn right there: ECE is on your right.`,
  },
  chemical: {
    line: [...TO_SIDE_ROAD, [66.8, -96], [0, -96], [0, -125.5], [-8, -125.5]],
    words: `${MAP_START} Take the second left, between ECE and EEE, to the walkway. Turn right there: Chemical is on your left.`,
  },
  eee: {
    line: [...TO_SIDE_ROAD, [66.8, -96], [0, -96], [0, -125.5], [8, -125.5]],
    words: `${MAP_START} Take the second left, between ECE and EEE, to the walkway. Turn right there: EEE is on your right.`,
  },
  mech: {
    line: [...TO_SIDE_ROAD, [66.8, -154.6], [0, -154.6], [0, -184]],
    words: `${MAP_START} Take the third left, after EEE. Mechanical stands at the end of the walkway, facing the Admin block.`,
  },
  it: {
    line: [...TO_SIDE_ROAD, [66.8, -202], [81, -202]],
    words: `${MAP_START} Go straight on past EEE. IT is on your right, opposite Mechanical.`,
  },
  csm: {
    line: [...TO_SIDE_ROAD, [66.8, -148.6], [128.5, -148.6], [128.5, -155]],
    words: `${MAP_START} After the basketball court turn right and walk past Block G. CSM is in the next block, by its front entrance.`,
  },
  csd: {
    line: [...TO_SIDE_ROAD, [66.8, -245.4], [134, -245.4], [134, -237]],
    words: `${MAP_START} Go straight on past IT and turn right into the canteen way. CSD is on your right, by the back entrance of Block I.`,
  },
  civil: {
    line: [...TO_SIDE_ROAD, [66.8, -270.5], [83.5, -270.5]],
    words: `${MAP_START} Go straight on past IT and the canteen way. Civil is on your right, before the back gate.`,
  },
};
