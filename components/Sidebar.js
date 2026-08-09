import React, { useMemo, useState } from "react";

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.8-3.8" strokeLinecap="round" />
  </svg>
);

// Explorer panel: search + browsable lists of universities and state guides.
const Sidebar = ({ universities, stateGuides, onOpenUniversity, onOpenState, open, onClose }) => {
  const [tab, setTab] = useState("universities");
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();

  const filteredUnis = useMemo(() => {
    const list = q
      ? universities.filter(
          (u) =>
            u.name.toLowerCase().includes(q) ||
            (u.courses || "").toLowerCase().includes(q)
        )
      : universities;
    return [...list].sort((a, b) => a.name.localeCompare(b.name));
  }, [universities, q]);

  const filteredStates = useMemo(
    () => (q ? stateGuides.filter((s) => s.name.toLowerCase().includes(q)) : stateGuides),
    [stateGuides, q]
  );

  return (
    <aside className={`sidebar${open ? " open" : ""}`}>
      <button className="sidebar-close" onClick={onClose} aria-label="Close search">
        ✕
      </button>

      <h2 className="sidebar-title">Explore the map</h2>
      <p className="sidebar-sub">
        {universities.length} universities and {stateGuides.length} state guides across the US.
      </p>

      <div className="search-pill">
        <SearchIcon />
        <input
          type="text"
          placeholder="Search universities, courses, or states"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="seg" role="tablist">
        <button
          role="tab"
          aria-selected={tab === "universities"}
          className={tab === "universities" ? "active" : ""}
          onClick={() => setTab("universities")}
        >
          Universities
        </button>
        <button
          role="tab"
          aria-selected={tab === "states"}
          className={tab === "states" ? "active" : ""}
          onClick={() => setTab("states")}
        >
          State guides
        </button>
      </div>

      <div className="result-list">
        {tab === "universities" ? (
          filteredUnis.length ? (
            filteredUnis.map((u) => (
              <button key={u._id || u.name} className="result-row" onClick={() => onOpenUniversity(u)}>
                <span className="result-name">{u.name.replace(/\n/g, " ")}</span>
                {u.fee && (
                  <span className="result-meta">
                    <strong>{u.fee}</strong>/yr
                  </span>
                )}
              </button>
            ))
          ) : (
            <div className="result-empty">No universities match “{query}”.</div>
          )
        ) : filteredStates.length ? (
          filteredStates.map((s) => (
            <button key={s.id} className="result-row" onClick={() => onOpenState(s)}>
              <span className="result-name">{s.name}</span>
              <span className="result-meta">View guide ›</span>
            </button>
          ))
        ) : (
          <div className="result-empty">No states match “{query}”.</div>
        )}
      </div>

      <p className="sidebar-foot">Click any university or state on the map for details.</p>
    </aside>
  );
};

export default Sidebar;
