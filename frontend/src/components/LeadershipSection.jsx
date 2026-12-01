import React, { useEffect, useState } from 'react';
import { UserCheck } from 'lucide-react';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/auth';

export default function LeadershipSection({ homeOnly = false, showBio = false }) {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const query = homeOnly ? '?home=true' : '';
    fetch(`${API_BASE_URL}/leaders/${query}`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setLeaders(Array.isArray(data) ? data : []))
      .catch(() => setLeaders([]))
      .finally(() => setLoading(false));
  }, [homeOnly]);

  if (loading) {
    return <p className="leaders-status">Loading hospital leadership...</p>;
  }

  if (leaders.length === 0) {
    return null;
  }

  return (
    <div className="leaders-grid">
      {leaders.map((leader) => (
        <div key={leader.leader_id} className="leader-card">
          {leader.photo_url ? (
            <img
              src={leader.photo_url}
              alt={leader.full_name}
              className="leader-photo"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          ) : (
            <div className="leader-photo-fallback">
              <UserCheck size={36} />
            </div>
          )}
          <div className="leader-info">
            <h3>{leader.full_name}</h3>
            <p className="leader-role">{leader.role_title}</p>
            {leader.qualifications && (
              <span className="leader-qual">{leader.qualifications}</span>
            )}
            {showBio && leader.bio && (
              <p className="leader-bio">{leader.bio}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}