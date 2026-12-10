import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const THEMES = ['emerald', 'terracotta', 'ocean', 'amber', 'plum', 'forest'];

export default function HostEventModal({ isOpen, onClose, onCreate }) {
  const [form, setForm] = useState({
    title: '',
    summary: '',
    category: 'Tech & Code',
    mode: 'In-Person',
    location: '',
    date: '2026-12-28',
    time: '18:00',
    host: '',
    capacity: 25,
    bannerTheme: 'emerald'
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onCreate(form);
      setForm({
        title: '',
        summary: '',
        category: 'Tech & Code',
        mode: 'In-Person',
        location: '',
        date: '2026-12-28',
        time: '18:00',
        host: '',
        capacity: 25,
        bannerTheme: 'emerald'
      });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="host-modal-heading">
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-top">
          <h2 id="host-modal-heading">Host a New Event</h2>
          <button type="button" className="circle-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="host-form">
          {error && <div className="error-alert" role="alert">{error}</div>}

          <div className="field">
            <label htmlFor="ev-title">Event Title *</label>
            <input
              id="ev-title"
              type="text"
              required
              minLength={4}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Saturday React Hackathon"
            />
          </div>

          <div className="field">
            <label htmlFor="ev-summary">Summary *</label>
            <textarea
              id="ev-summary"
              rows={3}
              required
              minLength={10}
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              placeholder="What will attendees learn or experience?"
            />
          </div>

          <div className="field-row-2">
            <div className="field">
              <label htmlFor="ev-cat">Category</label>
              <select
                id="ev-cat"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option value="Tech & Code">Tech &amp; Code</option>
                <option value="Design">Design</option>
                <option value="Photography">Photography</option>
                <option value="Creative">Creative</option>
                <option value="Wellness">Wellness</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="ev-mode">Format</label>
              <select
                id="ev-mode"
                value={form.mode}
                onChange={(e) => setForm({ ...form, mode: e.target.value })}
              >
                <option value="In-Person">In-Person</option>
                <option value="Online">Online</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label htmlFor="ev-location">Location / Meeting Link *</label>
            <input
              id="ev-location"
              type="text"
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Room name, venue address, or Zoom link"
            />
          </div>

          <div className="field-row-3">
            <div className="field">
              <label htmlFor="ev-date">Date *</label>
              <input
                id="ev-date"
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>

            <div className="field">
              <label htmlFor="ev-time">Time *</label>
              <input
                id="ev-time"
                type="time"
                required
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
              />
            </div>

            <div className="field">
              <label htmlFor="ev-cap">Capacity *</label>
              <input
                id="ev-cap"
                type="number"
                min={2}
                max={500}
                required
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: e.target.value })}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="ev-host">Host Name</label>
            <input
              id="ev-host"
              type="text"
              value={form.host}
              onChange={(e) => setForm({ ...form, host: e.target.value })}
              placeholder="Your name or club name"
            />
          </div>

          <div className="field">
            <label>Card Banner Style</label>
            <div className="theme-swatches">
              {THEMES.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`swatch theme-${t} ${form.bannerTheme === t ? 'selected' : ''}`}
                  onClick={() => setForm({ ...form, bannerTheme: t })}
                  aria-label={`Select ${t} banner`}
                />
              ))}
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-accent" disabled={saving}>
              {saving ? 'Publishing...' : 'Publish Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
