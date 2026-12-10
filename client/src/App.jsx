import React, { useState, useEffect, useCallback } from 'react';
import { eventsApi } from './services/eventsApi.js';
import Navbar from './components/Navbar.jsx';
import MobileTabBar from './components/MobileTabBar.jsx';
import FilterRibbon from './components/FilterRibbon.jsx';
import EventCard from './components/EventCard.jsx';
import EventDrawer from './components/EventDrawer.jsx';
import HostEventModal from './components/HostEventModal.jsx';
import InsightsPanel from './components/InsightsPanel.jsx';

function detectTheme() {
  const stored = localStorage.getItem('localloop-theme');
  if (stored === 'dark' || stored === 'light') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function App() {
  const [events, setEvents] = useState([]);
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeTab, setActiveTab] = useState('explore');
  const [theme, setTheme] = useState(detectTheme);
  const [savedIds, setSavedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('localloop-saved') || '[]');
    } catch {
      return [];
    }
  });

  const [filters, setFilters] = useState({
    category: 'All',
    mode: 'All',
    sort: 'soonest',
    search: ''
  });

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [hostModalOpen, setHostModalOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('localloop-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('localloop-saved', JSON.stringify(savedIds));
  }, [savedIds]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [evRes, insRes] = await Promise.all([
        eventsApi.list(filters),
        eventsApi.insights()
      ]);
      setEvents(evRes.events);
      setInsights(insRes);
    } catch {
      setError('Unable to reach the LocalLoop Express server on port 5050.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleSave = (id) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCreate = async (payload) => {
    await eventsApi.create(payload);
    await loadData();
  };

  const handleRsvp = async (id, name) => {
    const res = await eventsApi.toggleRsvp(id, name);
    setEvents((prev) => prev.map((e) => (e.id === id ? res.event : e)));
    setSelectedEvent(res.event);
    const insRes = await eventsApi.insights();
    setInsights(insRes);
    return res;
  };

  const handleAskQuestion = async (id, payload) => {
    const updated = await eventsApi.askQuestion(id, payload);
    setEvents((prev) => prev.map((e) => (e.id === id ? updated : e)));
    setSelectedEvent(updated);
    const insRes = await eventsApi.insights();
    setInsights(insRes);
  };

  const handleDelete = async (id) => {
    await eventsApi.remove(id);
    setEvents((prev) => prev.filter((e) => e.id !== id));
    setSavedIds((prev) => prev.filter((s) => s !== id));
    const insRes = await eventsApi.insights();
    setInsights(insRes);
  };

  const visibleEvents =
    activeTab === 'saved'
      ? events.filter((e) => savedIds.includes(e.id))
      : events;

  return (
    <div className="page-shell">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        search={filters.search}
        onSearchChange={(val) => setFilters((f) => ({ ...f, search: val }))}
        savedCount={savedIds.length}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onOpenHostModal={() => setHostModalOpen(true)}
      />

      <main className="page-container">
        {activeTab === 'explore' && (
          <section className="hero-strip">
            <div>
              <span className="hero-eyebrow">Community &amp; Campus Meetups</span>
              <h1>Discover workshops, clubs, and live sessions near you.</h1>
              <p>RSVP with real-time seat tracking, ask hosts questions, or publish your own session.</p>
            </div>
            {insights && (
              <div className="hero-stat-pill">
                <strong>{insights.totalEvents}</strong> events &middot; <strong>{insights.totalRSVPs}</strong> RSVPs
              </div>
            )}
          </section>
        )}

        {error && <div className="error-alert" role="alert">{error}</div>}

        {activeTab === 'explore' && (
          <FilterRibbon
            filters={filters}
            onChange={(key, val) => setFilters((f) => ({ ...f, [key]: val }))}
          />
        )}

        {activeTab === 'insights' ? (
          <InsightsPanel insights={insights} />
        ) : loading ? (
          <div className="empty-box" role="status">
            <div className="loader-ring" />
            <p>Loading events from Express API...</p>
          </div>
        ) : visibleEvents.length === 0 ? (
          <div className="empty-box">
            <h3>{activeTab === 'saved' ? 'No saved events yet' : 'No matching events found'}</h3>
            <p>
              {activeTab === 'saved'
                ? 'Tap the bookmark icon on any event card to keep it handy here.'
                : 'Try adjusting your category or format filter, or host a new event.'}
            </p>
          </div>
        ) : (
          <section className="events-grid" aria-label="Events listing">
            {visibleEvents.map((ev) => (
              <EventCard
                key={ev.id}
                event={ev}
                isSaved={savedIds.includes(ev.id)}
                onToggleSave={toggleSave}
                onOpenDetail={setSelectedEvent}
              />
            ))}
          </section>
        )}
      </main>

      <MobileTabBar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        savedCount={savedIds.length}
        onOpenHostModal={() => setHostModalOpen(true)}
      />

      <EventDrawer
        event={selectedEvent}
        isSaved={selectedEvent ? savedIds.includes(selectedEvent.id) : false}
        onToggleSave={toggleSave}
        onClose={() => setSelectedEvent(null)}
        onRsvp={handleRsvp}
        onAskQuestion={handleAskQuestion}
        onDelete={handleDelete}
      />

      <HostEventModal
        isOpen={hostModalOpen}
        onClose={() => setHostModalOpen(false)}
        onCreate={handleCreate}
      />
    </div>
  );
}
