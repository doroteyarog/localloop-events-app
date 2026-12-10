import React from 'react';
import { Calendar, MapPin, Users, Bookmark, MessageCircle, Globe } from 'lucide-react';

export default function EventCard({ event, isSaved, onToggleSave, onOpenDetail }) {
  const spotsLeft = Math.max(event.capacity - event.attendees.length, 0);
  const fillPercent = Math.min(Math.round((event.attendees.length / event.capacity) * 100), 100);

  const formattedDate = new Date(`${event.date}T${event.time}`).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short'
  });

  return (
    <article
      className="event-card"
      onClick={() => onOpenDetail(event)}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenDetail(event);
        }
      }}
    >
      <div className={`card-banner theme-${event.bannerTheme || 'emerald'}`}>
        <div className="banner-top">
          <span className="banner-tag">{event.category}</span>
          <button
            type="button"
            className={`save-btn ${isSaved ? 'saved' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(event.id);
            }}
            aria-label={isSaved ? 'Remove bookmark' : 'Save event'}
          >
            <Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'} />
          </button>
        </div>

        <div className="banner-bottom">
          <span className="mode-badge">
            {event.mode === 'Online' ? <Globe size={12} /> : <MapPin size={12} />}
            {event.mode}
          </span>
          <span className={`seat-pill ${spotsLeft === 0 ? 'full' : ''}`}>
            {spotsLeft === 0 ? 'Sold Out' : `${spotsLeft} seats left`}
          </span>
        </div>
      </div>

      <div className="card-body">
        <div className="date-line">
          <Calendar size={13} aria-hidden="true" />
          <span>{formattedDate} &middot; {event.time}</span>
        </div>

        <h3 className="event-title">{event.title}</h3>
        <p className="event-summary">{event.summary}</p>

        <p className="event-location">
          <MapPin size={13} aria-hidden="true" />
          <span>{event.location}</span>
        </p>

        <div className="capacity-bar" title={`${fillPercent}% full`}>
          <div className="capacity-fill" style={{ width: `${fillPercent}%` }} />
        </div>

        <div className="card-foot">
          <span className="host-label">By <strong>{event.host}</strong></span>
          <div className="card-metrics">
            <span><Users size={13} /> {event.attendees.length}/{event.capacity}</span>
            <span><MessageCircle size={13} /> {event.questions.length}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
