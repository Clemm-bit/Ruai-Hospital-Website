
import { useEffect, useState } from 'react'
import { apiGet } from '../utils/servicesHelper'

function getItems(response) {
  if (Array.isArray(response)) return response
  return response?.results || []
}

function formatDate(date) {
  if (!date) return 'Date unavailable'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Date unavailable'
  }

  return parsedDate.toLocaleString('en-KE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function Dashboard() {
  const [data, setData] = useState({
    services: [],
    departments: [],
    news: [],
    feedback: [],
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = async () => {
    try {
      setLoading(true)
      setError('')

      const [
        servicesResponse,
        departmentsResponse,
        newsResponse,
        feedbackResponse,
      ] = await Promise.all([
        apiGet('/services/'),
        apiGet('/departments/'),
        apiGet('/news/'),
        apiGet('/contact/'),
      ])

      setData({
        services: getItems(servicesResponse),
        departments: getItems(departmentsResponse),
        news: getItems(newsResponse),
        feedback: getItems(feedbackResponse),
      })
    } catch (err) {
      setError(
        err.message || 'Unable to load dashboard information.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const publishedServices = data.services.filter(
    service => service.is_active === true
  ).length

  const activeDepartments = data.departments.filter(
    department => department.is_active === true
  ).length

  const publishedNews = data.news.filter(
    item => item.status === 'published'
  ).length

  const unresolvedFeedback = data.feedback.filter(
    item => item.status === 'unread' || item.status === 'read'
  ).length

  const statistics = [
    {
      title: 'Published Services',
      value: publishedServices,
      description: 'Active services on the hospital website',
      icon: 'S',
      color: 'teal',
    },
    {
      title: 'Active Departments',
      value: activeDepartments,
      description: 'Currently active hospital departments',
      icon: 'D',
      color: 'blue',
    },
    {
      title: 'Published Announcements',
      value: publishedNews,
      description: 'Announcements visible to visitors',
      icon: 'N',
      color: 'purple',
    },
    {
      title: 'Unresolved Feedback',
      value: unresolvedFeedback,
      description: 'Unread and read submissions',
      icon: 'F',
      color: 'orange',
    },
  ]

  // Show the latest actual records, not a fabricated activity log.
  const latestRecords = [
    ...data.services.map(item => ({
      title: item.service_name || 'Unnamed service',
      section: 'Services',
      date: item.updated_at || item.created_at,
      icon: 'S',
    })),
    ...data.departments.map(item => ({
      title: item.department_name || 'Unnamed department',
      section: 'Departments',
      date: item.updated_at || item.created_at,
      icon: 'D',
    })),
    ...data.news.map(item => ({
      title: item.title || 'Untitled announcement',
      section: 'News & Announcements',
      date: item.updated_at || item.published_at || item.created_at,
      icon: 'N',
    })),
    ...data.feedback.map(item => ({
      title: item.subject || 'Contact submission',
      section: `Feedback from ${item.full_name || 'Visitor'}`,
      date: item.created_at,
      icon: 'F',
    })),
  ]
    .filter(item => item.date && !Number.isNaN(new Date(item.date).getTime()))
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5)

  return (
    <div className="dashboard-page">

      <div className="dashboard-welcome">
        <div>
          <span className="dashboard-eyebrow">
            ADMINISTRATION OVERVIEW
          </span>

          <h2>Welcome back, Administrator</h2>

          <p>
            Here's an overview of the content managed on the
            Ruai Family Hospital website.
          </p>
        </div>

        <div className="dashboard-date">
          <span>PORTAL STATUS</span>
          <strong>Content management</strong>
          <small>Administration workspace</small>
        </div>
      </div>

      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <div>
            <h3>Website Content Overview</h3>
            <p>
              Live figures retrieved from the hospital database.
            </p>
          </div>

          <button
            type="button"
            onClick={loadDashboard}
            disabled={loading}
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {error && (
          <p role="alert" style={{ color: '#c0392b' }}>
            {error}
          </p>
        )}

        <div className="dashboard-stats-grid">
          {statistics.map(item => (
            <div className="dashboard-stat-card" key={item.title}>
              <div className="dashboard-stat-top">
                <span className={`dashboard-stat-icon ${item.color}`}>
                  {item.icon}
                </span>

                <span className="dashboard-stat-label">
                  LIVE DATA
                </span>
              </div>

              <h2>
                {loading ? '—' : item.value}
              </h2>

              <h4>{item.title}</h4>
              <p>{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="dashboard-lower-grid">

        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h3>Requires Attention</h3>
              <p>Feedback submissions awaiting a response.</p>
            </div>

            <span className="dashboard-heading-icon">!</span>
          </div>

          <div className="dashboard-attention-list">
            <div className="dashboard-attention-item">
              <span className="attention-icon orange">F</span>

              <div className="attention-details">
                <strong>Unresolved feedback</strong>
                <small>Unread and read submissions</small>
              </div>

              <span className="attention-count">
                {loading ? '—' : unresolvedFeedback}
              </span>
            </div>
          </div>

          <div className="dashboard-panel-note">
            Feedback marked as replied or archived is excluded
            from this count.
          </div>
        </section>

        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h3>Latest Content Records</h3>
              <p>Recently dated records from the database.</p>
            </div>

            <span className="activity-heading-icon">↻</span>
          </div>

          <div className="dashboard-activity-list">
            {loading ? (
              <p>Loading records...</p>
            ) : latestRecords.length === 0 ? (
              <p>No dated records are available.</p>
            ) : (
              latestRecords.map((record, index) => (
                <div className="dashboard-activity-item" key={`${record.section}-${index}`}>
                  <span className="activity-icon">
                    {record.icon}
                  </span>

                  <div className="activity-details">
                    <strong>{record.title}</strong>
                    <small>{record.section}</small>
                    <small>{formatDate(record.date)}</small>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <section className="dashboard-information">
        <div className="dashboard-information-icon">RFH</div>

        <div>
          <h3>Ruai Family Hospital</h3>
          <p>Caring for a Healthier Community.</p>
          <small>
            This portal helps authorised administrators maintain
            the information displayed on the hospital's public website.
          </small>
        </div>
      </section>

    </div>
  )
}

export default Dashboard
