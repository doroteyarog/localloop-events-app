import React from 'react';
import { CalendarDays, Users, TrendingUp, MessageCircle, Flame } from 'lucide-react';

export default function InsightsPanel({ insights }) {
  if (!insights) {
    return <div className="empty-box">Loading community insights...</div>;
  }

  const categories = Object.entries(insights.byCategory || {});
  const maxVal = Math.max(...categories.map(([, c]) => c), 1);

  return (
    <section className="insights-page" aria-label="Community insights">
      <div className="insights-head">
        <h2>Community Pulse &amp; Live Metrics</h2>
        <p>Aggregated dynamically by the Express.js server (<code>GET /api/insights</code>).</p>
      </div>

      <div className="metric-grid">
        <div className="metric-card">
          <CalendarDays size={22} className="metric-icon" />
          <span className="metric-label">Upcoming Events</span>
          <strong>{insights.totalEvents}</strong>
        </div>

        <div className="metric-card">
          <Users size={22} className="metric-icon" />
          <span className="metric-label">Total RSVPs</span>
          <strong>{insights.totalRSVPs}</strong>
        </div>

        <div className="metric-card">
          <TrendingUp size={22} className="metric-icon" />
          <span className="metric-label">Avg. Fill Rate</span>
          <strong>{insights.averageFillRate}%</strong>
        </div>

        <div className="metric-card">
          <MessageCircle size={22} className="metric-icon" />
          <span className="metric-label">Q&amp;A Posts</span>
          <strong>{insights.totalQuestions}</strong>
        </div>
      </div>

      <div className="insights-split">
        <div className="insight-card">
          <h3>Events by Category</h3>
          <div className="chart-bars">
            {categories.map(([cat, count]) => (
              <div key={cat} className="chart-row">
                <div className="chart-labels">
                  <span>{cat}</span>
                  <strong>{count}</strong>
                </div>
                <div className="chart-track">
                  <div className="chart-fill" style={{ width: `${(count / maxVal) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="insight-card">
          <h3>Format Split &amp; Trending Event</h3>
          <div className="split-badges">
            <div className="split-box">
              <span>In-Person</span>
              <strong>{insights.byMode?.['In-Person'] || 0}</strong>
            </div>
            <div className="split-box">
              <span>Online</span>
              <strong>{insights.byMode?.Online || 0}</strong>
            </div>
          </div>

          {insights.mostPopular && (
            <div className="trending-box">
              <div className="trending-tag">
                <Flame size={15} /> Most Popular Meetup
              </div>
              <h4>{insights.mostPopular.title}</h4>
              <p>
                {insights.mostPopular.attendees.length} / {insights.mostPopular.capacity} seats filled &middot; {insights.mostPopular.location}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
