import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Download } from 'lucide-react';
import { useContent } from '../content/ContentContext';
import { MAP_AREAS, MAP_BLOCKS, MAP_GATES, MAP_LABELS, MAP_ROADS, MAP_WAYS } from '../data/campusMapData';
import { campusMapPicture } from '../lib/campusMapPicture';

// The part of the plan that is shown: 175 (west) to -100 (east), 142 (north) to -325 (south)
const WEST = 175;
const NORTH = 142;
const WIDE = 275;
const TALL = 467;
const X = (x) => WEST - x;
const Y = (z) => NORTH - z;
const trace = (points) => points.map(([x, z]) => `${X(x)},${Y(z)}`).join(' ');

function Label({ x, z, size, turn = 0, className, children }) {
  return (
    <text transform={`translate(${X(x)} ${Y(z)}) rotate(${turn})`} fontSize={size} className={className}>
      {children}
    </text>
  );
}

function CampusPlan({ ref, chosen, accent, onChoose }) {
  const way = MAP_WAYS[chosen]?.line;
  const end = way?.[way.length - 1];
  return (
    <svg ref={ref} className="campus-map" viewBox={`0 0 ${WIDE} ${TALL}`} role="img" aria-label="Map of the ANITS campus, north is up" style={{ '--spot': accent }}>
      <rect className="map-land" width={WIDE} height={TALL} />
      {MAP_AREAS.map(([kind, x0, x1, z0, z1]) => (
        <rect key={`${x0} ${z0}`} className={`map-${kind}`} x={X(x1)} y={Y(z1)} width={x1 - x0} height={z1 - z0} />
      ))}
      {MAP_ROADS.map(([x, z, w, d]) => (
        <rect key={`${x} ${z}`} className="map-road" x={X(x) - w / 2} y={Y(z) - d / 2} width={w} height={d} />
      ))}
      {MAP_GATES.map((points) => (
        <polygon key={points[0].join()} className="map-gate" points={trace(points)} />
      ))}
      {MAP_BLOCKS.map(({ name, block, points, at: [x, z], size, ids = [], small }) => {
        const lines = name.split(' ');
        const gap = small ? 10 : 12;
        const top = z + ((lines.length * gap) / 2 - gap / 2 + 1.5);
        return (
          <g
            key={name}
            className={`map-block${ids.includes(chosen) ? ' is-chosen' : ''}${ids.length ? ' is-open' : ''}`}
            onClick={ids.length ? () => onChoose(ids[(ids.indexOf(chosen) + 1) % ids.length]) : undefined}
          >
            <polygon points={trace(points)} />
            {lines.map((line, i) => (
              <Label key={line} x={x} z={top - i * gap + 2} size={size} className="map-name">
                {line}
              </Label>
            ))}
            <Label x={x} z={top - lines.length * gap + (small ? 2 : 0)} size={small ? 5.6 : 7} className="map-letter">
              {block}
            </Label>
          </g>
        );
      })}
      {MAP_LABELS.map(([x, z, words, size, turn]) => (
        <Label key={`${x} ${z}`} x={x} z={z} size={size} turn={turn} className="map-label">
          {words}
        </Label>
      ))}
      {way && (
        <g key={chosen} className="map-way">
          <polyline className="map-way__edge" points={trace(way)} />
          <polyline className="map-way__line" points={trace(way)} pathLength="1" />
          <circle cx={X(way[0][0])} cy={Y(way[0][1])} r="4" />
          <circle className="map-way__end" cx={X(end[0])} cy={Y(end[1])} r="5" />
        </g>
      )}
      <g className="map-north" transform="translate(20 48)">
        <path d="M0 -13 L6 5 L0 1 L-6 5 Z" />
        <text y="13" fontSize="9">N</text>
      </g>
    </svg>
  );
}

export default function CampusMapPage({ onBackHome, onOpenBranchPage }) {
  const { content } = useContent();
  const departments = content.departments.filter((dept) => MAP_WAYS[dept.id]);
  const [chosen, setChosen] = useState('cse');
  const planRef = useRef(null);
  const [saving, setSaving] = useState('');
  const dept = departments.find((item) => item.id === chosen) || departments[0];
  if (!dept) return null;
  const { block } = MAP_BLOCKS.find(({ ids }) => ids?.includes(dept.id));

  const downloadMap = async () => {
    setSaving('busy');
    try {
      const url = URL.createObjectURL(await campusMapPicture(planRef.current, departments, content.meta));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'ANITS-campus-map.png';
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
      setSaving('done');
    } catch {
      setSaving('failed');
    }
  };

  return (
    <main id="main-content" className="branch-page section" tabIndex={-1}>
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-pill">Campus map</span>
            <h1 className="section-header__title">Find your way at ANITS</h1>
            <p className="section-header__sub">
              Choose a department to see where it is and how to walk there from
              the main gate.
            </p>
          </div>
          <button type="button" className="btn btn--outline btn--sm" onClick={onBackHome}>
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Home</span>
          </button>
        </div>
        <div className="map-grid">
          <CampusPlan ref={planRef} chosen={dept.id} accent={dept.accent} onChoose={setChosen} />
          <div className="map-side">
            <div className="map-choices" role="group" aria-label="Departments">
              {departments.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="map-choice"
                  aria-pressed={item.id === dept.id}
                  style={{ '--spot': item.accent }}
                  onClick={() => setChosen(item.id)}
                >
                  {item.deptCode}
                </button>
              ))}
            </div>
            <div className="map-card" aria-live="polite" style={{ '--spot': dept.accent }}>
              <h2>{dept.deptName}</h2>
              <span className="map-card__block">
                {block} · {dept.festName}
              </span>
              <p>{MAP_WAYS[dept.id].words}</p>
              <button type="button" className="btn btn--outline btn--sm" data-flight={dept.id} onClick={() => onOpenBranchPage(dept.id)}>
                <span>Open {dept.festName}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
            <button type="button" className="btn btn--neon map-download" onClick={downloadMap} disabled={saving === 'busy'}>
              <Download size={16} aria-hidden="true" />
              <span>{saving === 'busy' ? 'Preparing the map' : 'Download offline map'}</span>
            </button>
            <p className="map-note" role="status">
              {{
                done: 'Saved as ANITS-campus-map.png. It opens without internet.',
                failed: 'The map could not be saved. Please try again, or take a screenshot of this page.',
              }[saving] || 'A picture with all the blocks and the way to each department, to use without internet.'}
            </p>
            <p className="map-note">Drawn from our 3D model of the campus, not to exact scale.</p>
          </div>
        </div>
      </div>
    </main>
  );
}
