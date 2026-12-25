import mapStyles from '../styles/campus-map.css?inline';
import { MAP_BLOCKS, MAP_START, MAP_WAYS } from '../data/campusMapData';

/*
 * The campus map as one picture to keep on the phone: the plan, every department with its block,
 * and the way there in words. Drawn from what the map page shows, always in the light colours so
 * that it can also be printed.
 */
const WIDE = 1400;
const EDGE = 70;
const INNER = WIDE - 2 * EDGE;
const FONT = 'Arial, Helvetica, sans-serif';
const INK = '#14233f';
const SOFT = '#46536b';

function planImage(plan, width, height) {
  const copy = plan.cloneNode(true);
  copy.querySelector('.map-way')?.remove();
  copy.querySelectorAll('.is-chosen').forEach((block) => block.classList.remove('is-chosen'));
  copy.setAttribute('width', width);
  copy.setAttribute('height', height);
  const text =
    `<svg xmlns="http://www.w3.org/2000/svg" data-theme="light" width="${width}" height="${height}" style="--font-sans: ${FONT}">` +
    `<style>${mapStyles.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</style>${new XMLSerializer().serializeToString(copy)}</svg>`;
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`;
  return image.decode().then(() => image);
}

function linesOf(pen, text, width) {
  const lines = [''];
  text.split(' ').forEach((word) => {
    const longer = `${lines[lines.length - 1]} ${word}`.trim();
    if (pen.measureText(longer).width > width) lines.push(word);
    else lines[lines.length - 1] = longer;
  });
  return lines;
}

/* plan: the map's svg on the page. Gives the picture as a PNG blob */
export async function campusMapPicture(plan, departments, meta) {
  const { width, height } = plan.viewBox.baseVal;
  const planTall = Math.round((INNER * height) / width);
  const image = await planImage(plan, INNER, planTall);

  const canvas = document.createElement('canvas');
  const pen = canvas.getContext('2d');
  let y = 0;
  const steps = [];
  const write = (text, size, { bold = false, color = INK, gap = 0, indent = 0 } = {}) => {
    const font = `${bold ? '700' : '400'} ${size}px ${FONT}`;
    pen.font = font;
    linesOf(pen, text, INNER - indent).forEach((line) => {
      y += size * 1.35;
      const at = y;
      steps.push(() => {
        pen.font = font;
        pen.fillStyle = color;
        pen.fillText(line, EDGE + indent, at);
      });
    });
    y += gap;
  };

  y = 40;
  write('ANITS campus map', 62, { bold: true });
  write(`${meta.name}, ${meta.dates}`, 32, { color: SOFT, gap: 36 });
  const planTop = y;
  steps.push(() => pen.drawImage(image, EDGE, planTop, INNER, planTall));
  y += planTall + 24;
  write('Walking from the main gate', 42, { bold: true, gap: 6 });
  write(MAP_START, 28, { color: SOFT, gap: 22 });
  departments.forEach((dept) => {
    const { block } = MAP_BLOCKS.find(({ ids }) => ids?.includes(dept.id));
    const top = y;
    write(`${dept.deptCode}, ${block}: ${dept.festName}`, 32, { bold: true, indent: 34 });
    write(MAP_WAYS[dept.id].words.replace(MAP_START, '').trim(), 28, { color: SOFT, indent: 34 });
    const bottom = y;
    steps.push(() => {
      pen.fillStyle = dept.accent;
      pen.fillRect(EDGE, top + 12, 10, bottom - top - 6);
    });
    y += 26;
  });
  write('North is up. Drawn from the 3D model of the campus, not to exact scale.', 24, { color: SOFT, gap: 50 });

  canvas.width = WIDE;
  canvas.height = Math.round(y);
  pen.fillStyle = '#ffffff';
  pen.fillRect(0, 0, canvas.width, canvas.height);
  steps.forEach((draw) => draw());
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('The picture could not be made'))), 'image/png');
  });
}
