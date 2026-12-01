import { useState, useEffect, useRef } from 'react';
import './Home.css';
import './AboutUs.css';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/auth';

export default function AboutUs() {
  const [leaders, setLeaders] = useState([]);
  const [loadingLeaders, setLoadingLeaders] = useState(true);
  const leadersTrackRef = useRef(null);

  useEffect(() => {
    fetch(`${API_BASE_URL}/leaders/`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setLeaders(Array.isArray(data) ? data : []))
      .catch(() => setLeaders([]))
      .finally(() => setLoadingLeaders(false));
  }, []);

  const scrollLeaders = (direction) => {
    if (!leadersTrackRef.current) return;
    const scrollAmount = 280;
    leadersTrackRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  return (
    <div className="about-page">
      {/* LAYER 1: History (White Background) */}
      <section id="history" className="about-history-layer">
        <div className="layer-container">
          <div className="about-history-content">
            <h1 className="about-history-title">History</h1>
            <p>
              Ruai Family Hospital was founded over 15 years ago with a clear commitment to
              bring reliable, compassionate, and affordable healthcare closer to families in
              Ruai and the wider Eastern Nairobi corridor. What began as a dedicated community
              clinic has steadily grown into a full-service healthcare institution equipped
              with modern diagnostic laboratories, 24-hour emergency care, maternity suites,
              paediatric clinics, and well-monitored inpatient wards.
            </p>
            <p>
              Guided by clinical integrity and deep respect for every patient who walks
              through our doors, we have continuously expanded our medical teams, partnered
              with SHA and leading national insurers, and invested in patient-centered
              facilities so families can receive quality care close to home without unnecessary
              delays.
            </p>
          </div>
        </div>
      </section>

      {/* LAYER 2: Leadership (Replicating Home Page Horizontal Row from Database) */}
      <section id="leadership" className="home-layer leaders-layer">
        <div className="layer-container">
          <div className="layer-header-row">
            <div>
              <h2>Our Leadership</h2>
              <p>
                Experienced healthcare professionals guiding our clinical and operational
                excellence
              </p>
            </div>

            <div className="leaders-scroll-controls">
              <button
                type="button"
                className="scroll-arrow-btn"
                onClick={() => scrollLeaders('left')}
                aria-label="Scroll leaders left"
              >
                &#8592;
              </button>
              <button
                type="button"
                className="scroll-arrow-btn"
                onClick={() => scrollLeaders('right')}
                aria-label="Scroll leaders right"
              >
                &#8594;
              </button>
            </div>
          </div>

          {loadingLeaders ? (
            <p className="about-leaders-status">Loading leadership team...</p>
          ) : (
            <div className="leaders-horizontal-track" ref={leadersTrackRef}>
              {leaders.map((leader) => (
                <div className="leader-card" key={leader.leader_id}>
                  <div className="leader-photo-wrap">
                    <img
                      src={leader.photo_url}
                      alt={leader.full_name}
                      className="leader-photo"
                    />
                  </div>
                  <h3 className="leader-name">{leader.full_name}</h3>
                  <p className="leader-role">{leader.role_title}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* LAYER 3: Mission & Vision (Two Side-by-Side Feature Cards) */}
      <section id="mission-vision" className="about-mv-layer">
        <div className="layer-container">
          <div className="layer-header">
            <h2>Mission &amp; Vision</h2>
            <p>The principles that guide our daily care and long-term commitment to our community</p>
          </div>

          <div className="mv-cards-grid">
            {/* Mission Card */}
            <div className="mv-feature-card">
              <div className="mv-icon-badge" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  width="32"
                  height="32"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <circle cx="12" cy="12" r="6" />
                  <circle cx="12" cy="12" r="2" />
                </svg>
              </div>
              <h3>Our Mission</h3>
              <p>
                To deliver accessible, compassionate, and evidence-based medical care that
                promotes healing, dignity, and lifelong wellness for every patient and family
                we serve.
              </p>
            </div>

            {/* Vision Card */}
            <div className="mv-feature-card">
              <div className="mv-icon-badge" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  width="32"
                  height="32"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </div>
              <h3>Our Vision</h3>
              <p>
                To be the premier, most trusted healthcare partner in the region—recognized
                for clinical excellence, modern diagnostics, and unwavering service to our
                community.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}