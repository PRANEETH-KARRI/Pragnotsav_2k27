import {
  Cpu,
  Zap,
  FlaskConical,
  Cog,
  Globe,
  BrainCircuit,
  BarChart3,
  Landmark,
  Terminal,
} from 'lucide-react';

const ICON_MAP = {
  cse: Terminal,
  ece: Cpu,
  eee: Zap,
  chemical: FlaskConical,
  mech: Cog,
  it: Globe,
  csm: BrainCircuit,
  csd: BarChart3,
  civil: Landmark,
};

export default function DeptEmblem({ dept }) {
  const Icon = ICON_MAP[dept.id] || Terminal;

  if (dept.logo) {
    return (
      <div
        className={`dept-emblem dept-emblem--logo dept-emblem--${dept.logoTone || 'dark'}${dept.logoWide ? ' dept-emblem--wide' : ''}`}
        style={{ '--dept-accent': dept.accent }}
        aria-hidden="true"
      >
        <div className="dept-emblem__ring">
          <img src={dept.logo} alt="" loading="lazy" decoding="async" />
        </div>
      </div>
    );
  }

  return (
    <div
      className="dept-emblem dept-emblem--vector"
      style={{ '--dept-accent': dept.accent }}
      aria-hidden="true"
    >
      <div className="dept-emblem__ring">
        <Icon size={22} strokeWidth={1.75} />
      </div>
      <span className="dept-emblem__code">{dept.deptCode}</span>
    </div>
  );
}
