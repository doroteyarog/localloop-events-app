import React from 'react';
import { Compass, Bookmark, PlusCircle, BarChart2 } from 'lucide-react';

export default function MobileTabBar({ activeTab, onTabChange, savedCount, onOpenHostModal }) {
  return (
    <nav className="mobile-tab-bar" aria-label="Mobile navigation">
      <button
        type="button"
        className={`tab-btn ${activeTab === 'explore' ? 'active' : ''}`}
        onClick={() => onTabChange('explore')}
      >
        <Compass size={20} />
        <span>Explore</span>
      </button>

      <button
        type="button"
        className={`tab-btn ${activeTab === 'saved' ? 'active' : ''}`}
        onClick={() => onTabChange('saved')}
      >
        <span className="tab-icon-wrap">
          <Bookmark size={20} />
          {savedCount > 0 && <span className="mini-badge">{savedCount}</span>}
        </span>
        <span>Saved</span>
      </button>

      <button
        type="button"
        className="tab-btn host-tab"
        onClick={onOpenHostModal}
      >
        <PlusCircle size={22} />
        <span>Host</span>
      </button>

      <button
        type="button"
        className={`tab-btn ${activeTab === 'insights' ? 'active' : ''}`}
        onClick={() => onTabChange('insights')}
      >
        <BarChart2 size={20} />
        <span>Stats</span>
      </button>
    </nav>
  );
}
