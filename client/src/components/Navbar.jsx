import React from 'react';
import { Compass, Bookmark, Plus, BarChart2, Sun, Moon, Search } from 'lucide-react';

export default function Navbar({
  activeTab,
  onTabChange,
  search,
  onSearchChange,
  savedCount,
  theme,
  onToggleTheme,
  onOpenHostModal
}) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <button
          type="button"
          className="logo-btn"
          onClick={() => onTabChange('explore')}
        >
          <span className="logo-mark" aria-hidden="true">
            <Compass size={20} />
          </span>
          <span className="logo-text">LocalLoop</span>
        </button>

        <nav className="desktop-nav" aria-label="Primary navigation">
          <button
            type="button"
            className={`nav-pill ${activeTab === 'explore' ? 'active' : ''}`}
            onClick={() => onTabChange('explore')}
          >
            Explore
          </button>
          <button
            type="button"
            className={`nav-pill ${activeTab === 'saved' ? 'active' : ''}`}
            onClick={() => onTabChange('saved')}
          >
            Saved &amp; Going
            {savedCount > 0 && <span className="count-dot">{savedCount}</span>}
          </button>
          <button
            type="button"
            className={`nav-pill ${activeTab === 'insights' ? 'active' : ''}`}
            onClick={() => onTabChange('insights')}
          >
            Community Stats
          </button>
        </nav>

        <div className="nav-right">
          {activeTab === 'explore' && (
            <div className="nav-search">
              <Search size={15} className="nav-search-icon" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search meetups, locations..."
                aria-label="Search events"
              />
            </div>
          )}

          <button
            type="button"
            className="circle-btn"
            onClick={onToggleTheme}
            aria-label={`Activate ${theme === 'dark' ? 'light' : 'dark'} theme`}
            title="Switch theme"
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          <button
            type="button"
            className="host-cta desktop-only"
            onClick={onOpenHostModal}
          >
            <Plus size={16} />
            <span>Host Event</span>
          </button>
        </div>
      </div>
    </header>
  );
}
