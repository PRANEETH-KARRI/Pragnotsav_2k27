import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { useContent } from '../../content/ContentContext';
import DeptEmblem from '../DeptEmblem';
import TiltedCard from '../TiltedCard';

export default function DepartmentDirectory({ onOpenBranchPage }) {
  const { content } = useContent();
  const { meta, departments } = content;
  const [searchQuery, setSearchQuery] = useState('');

  const filteredDepartments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return departments;
    return departments.filter(
      (dept) =>
        dept.festName.toLowerCase().includes(query) ||
        dept.deptCode.toLowerCase().includes(query) ||
        dept.deptName.toLowerCase().includes(query) ||
        dept.events.some((ev) => ev.title.toLowerCase().includes(query))
    );
  }, [searchQuery, departments]);

  return (
    <section id="departments" className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-pill">
              {departments.length} department fests
            </span>
            <h2 className="section-header__title">
              Departmental fests
            </h2>
            <p className="section-header__sub">
              {departments.length} engineering departments bring their
              flagship technical competitions and exhibitions to{' '}
              {meta.name}. Open any fest to see its full lineup.
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="directory-controls">
          <div className="search-box">
            <Search size={16} />
            <input
              type="search"
              placeholder="Search fests"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search department fests"
            />
          </div>
          <span className="search-count">
            Showing {filteredDepartments.length} of{' '}
            {departments.length} department fests
          </span>
        </div>
        {filteredDepartments.length === 0 && (
          <p className="search-empty" role="status">
            No fest matches "{searchQuery.trim()}". Try a department such as CSE or a fest name.
          </p>
        )}

        {/* 3D Department Wing Grid — Tapping any branch opens its dedicated page */}
        <div className="dept-grid">
          {filteredDepartments.map((dept) => (
            <TiltedCard
              key={dept.id}
              className="dept-cell"
              style={{
                '--dept-accent': dept.accent,
                '--dept-ink': dept.accentInk || '#050814',
              }}
              onClick={() => onOpenBranchPage(dept.id)}
            >
              <div className="dept-cell__inner" data-flight={dept.id}>
                <div className="dept-cell__top">
                  <div>
                    <span className="dept-cell__badge">{dept.deptCode}</span>
                    <h3 className="dept-cell__fest">{dept.festName}</h3>
                    <p className="dept-cell__fullname">{dept.deptName}</p>
                  </div>
                  <DeptEmblem dept={dept} />
                </div>

                <p className="dept-cell__desc">{dept.shortDesc}</p>
                <p className="dept-cell__hod">HOD: {dept.hod.name}</p>
              </div>

              <div className="dept-cell__flagship" data-flight={dept.id}>
                <span className="dept-cell__flagship-name">
                  Flagship: {dept.events[0].title}
                </span>
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenBranchPage(dept.id);
                  }}
                >
                  <span>View Fest</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </TiltedCard>
          ))}
        </div>
      </div>
    </section>
  );
}
