import React from 'react';
import { Globe, MapPin, ArrowUpDown } from 'lucide-react';

const CATEGORIES = ['All', 'Tech & Code', 'Design', 'Photography', 'Creative', 'Wellness'];

export default function FilterRibbon({ filters, onChange }) {
  return (
    <section className="filter-ribbon" aria-label="Event filters">
      <div className="category-scroll">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`cat-pill ${filters.category === cat ? 'active' : ''}`}
            onClick={() => onChange('category', cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="ribbon-controls">
        <div className="mode-toggle" role="group" aria-label="Filter by event format">
          {['All', 'In-Person', 'Online'].map((m) => (
            <button
              key={m}
              type="button"
              className={filters.mode === m ? 'active' : ''}
              onClick={() => onChange('mode', m)}
            >
              {m === 'Online' && <Globe size={13} />}
              {m === 'In-Person' && <MapPin size={13} />}
              <span>{m}</span>
            </button>
          ))}
        </div>

        <label className="sort-wrap">
          <ArrowUpDown size={14} aria-hidden="true" />
          <select
            value={filters.sort}
            onChange={(e) => onChange('sort', e.target.value)}
            aria-label="Sort events"
          >
            <option value="soonest">Soonest Date</option>
            <option value="popular">Most Popular</option>
            <option value="seats">Most Seats Open</option>
          </select>
        </label>
      </div>
    </section>
  );
}
