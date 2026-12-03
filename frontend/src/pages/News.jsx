
import { useEffect, useState } from 'react'
import {
  apiGet,
  apiPost,
  apiPatch,
  apiDelete,
} from '../utils/servicesHelper'

// News and announcements management page
function News() {
  const [news, setNews] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const emptyForm = {
    title: '',
    content: '',
    image_url: '',
    status: 'draft',
  }

  const [formData, setFormData] = useState(emptyForm)

  // Load announcements from Django
  async function loadNews() {
    try {
      setError('')
      const data = await apiGet('/news/')

      const items = Array.isArray(data)
        ? data
        : data.results || []

      setNews(items)
    } catch (err) {
      setError(err.message || 'Could not load announcements.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadNews()
  }, [])

  // Update form fields
  function handleChange(event) {
    const { name, value } = event.target

    setFormData(previous => ({
      ...previous,
      [name]: value,
    }))
  }

  // Open a blank form
  function handleAdd() {
    setEditingId(null)
    setFormData({ ...emptyForm })
    setError('')
    setShowForm(true)
  }

  // Load an announcement into the form
  function handleEdit(item) {
    setEditingId(item.news_id)
    setFormData({
      title: item.title || '',
      content: item.content || '',
      image_url: item.image_url || '',
      status: (item.status || 'draft').toLowerCase(),
    })
    setError('')
    setShowForm(true)
  }

  // Save a new announcement or update an existing one
  async function handleSubmit(event) {
    event.preventDefault()

    try {
      setSaving(true)
      setError('')

      const payload = {
        title: formData.title.trim(),
        content: formData.content.trim(),
        image_url: formData.image_url.trim(),
        status: formData.status,
      }

      if (editingId !== null) {
        await apiPatch(`/news/${editingId}/`, payload)
      } else {
        await apiPost('/news/', payload)
      }

      setShowForm(false)
      setEditingId(null)
      setFormData({ ...emptyForm })

      await loadNews()
    } catch (err) {
      setError(err.message || 'Could not save the announcement.')
    } finally {
      setSaving(false)
    }
  }

  // Close the form without saving
  function handleCancel() {
    setShowForm(false)
    setEditingId(null)
    setFormData({ ...emptyForm })
    setError('')
  }

  // Delete an announcement
  async function handleDelete(id) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this announcement?'
    )

    if (!confirmed) return

    try {
      setError('')
      await apiDelete(`/news/${id}/`)
      await loadNews()
    } catch (err) {
      setError(err.message || 'Could not delete the announcement.')
    }
  }

  // Format the publication or creation date
  function formatDate(value) {
    if (!value) return 'Not published'

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return value

    return date.toLocaleDateString()
  }

  // Search and filter announcements
  const filteredNews = news.filter(item => {
    const matchesSearch =
      `${item.title || ''} ${item.content || ''}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase())

    const matchesStatus =
      statusFilter === 'All' ||
      (item.status || '').toLowerCase() ===
        statusFilter.toLowerCase()

    return matchesSearch && matchesStatus
  })

  const publishedCount = news.filter(
    item => (item.status || '').toLowerCase() === 'published'
  ).length

  const draftCount = news.filter(
    item => (item.status || '').toLowerCase() === 'draft'
  ).length

  return (
    <div className="page-container news-page">
      <div className="page-header">
        <div>
          <h1>News & Announcements</h1>
          <p>
            Create and manage hospital news, updates and public announcements.
          </p>
        </div>

        <button className="primary-button" onClick={handleAdd}>
          + Add Announcement
        </button>
      </div>

      {error && (
        <div className="news-error-message" role="alert">
          {error}
        </div>
      )}

      {/* Announcement statistics */}
      <div className="stats-grid news-stats">
        <div className="stat-card">
          <div className="news-stat-icon total-icon">▤</div>
          <div>
            <h3>Total Announcements</h3>
            <h2>{news.length}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="news-stat-icon published-icon">✓</div>
          <div>
            <h3>Published</h3>
            <h2>{publishedCount}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="news-stat-icon draft-icon">✎</div>
          <div>
            <h3>Drafts</h3>
            <h2>{draftCount}</h2>
          </div>
        </div>
      </div>

      {/* Add or edit announcement form */}
      {showForm && (
        <div className="form-card news-form-card">
          <div className="news-form-heading">
            <div>
              <h2>
                {editingId !== null
                  ? 'Edit Announcement'
                  : 'New Announcement'}
              </h2>
              <p>
                Enter the announcement details. Published announcements
                are intended for the public website.
              </p>
            </div>

            <button
              type="button"
              className="secondary-button"
              onClick={handleCancel}
            >
              Close
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="news-form-grid">
              <div className="form-group">
                <label htmlFor="news-title">Announcement Title</label>
                <input
                  id="news-title"
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Enter announcement title"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="news-status">Publication Status</label>
                <select
                  id="news-status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>

              <div className="form-group news-content-field">
                <label htmlFor="news-image">Image URL (Optional)</label>
                <input
                  id="news-image"
                  type="url"
                  name="image_url"
                  value={formData.image_url}
                  onChange={handleChange}
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div className="form-group news-content-field">
                <label htmlFor="news-content">Announcement Content</label>
                <textarea
                  id="news-content"
                  name="content"
                  value={formData.content}
                  onChange={handleChange}
                  placeholder="Write the announcement..."
                  rows="5"
                  required
                />
              </div>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="primary-button"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingId !== null
                    ? 'Save Changes'
                    : 'Add Announcement'}
              </button>

              <button
                type="button"
                className="secondary-button"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Announcements table */}
      <div className="table-card news-table-card">
        <div className="news-table-heading">
          <div>
            <h2>All Announcements</h2>
            <p>View, search and manage hospital updates.</p>
          </div>

          <div className="news-table-controls">
            <input
              type="text"
              placeholder="Search announcements..."
              value={searchTerm}
              onChange={event => setSearchTerm(event.target.value)}
              aria-label="Search announcements"
            />

            <select
              value={statusFilter}
              onChange={event => setStatusFilter(event.target.value)}
              aria-label="Filter by publication status"
            >
              <option value="All">All Statuses</option>
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
            </select>
          </div>
        </div>

        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Announcement</th>
                <th>Publication Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4" className="news-empty-state">
                    Loading announcements...
                  </td>
                </tr>
              ) : filteredNews.length > 0 ? (
                filteredNews.map(item => {
                  const isPublished =
                    (item.status || '').toLowerCase() === 'published'

                  return (
                    <tr key={item.news_id}>
                      <td>
                        <div className="news-title-cell">
                          <strong>{item.title}</strong>
                          <span>{item.content}</span>
                        </div>
                      </td>

                      <td>
                        {formatDate(
                          item.published_at || item.created_at
                        )}
                      </td>

                      <td>
                        <span
                          className={`status-badge ${
                            isPublished ? 'published' : 'draft'
                          }`}
                        >
                          {isPublished ? 'Published' : 'Draft'}
                        </span>
                      </td>

                      <td>
                        <div className="news-action-buttons">
                          <button
                            className="secondary-button"
                            onClick={() => handleEdit(item)}
                          >
                            Edit
                          </button>

                          <button
                            className="secondary-button news-delete-button"
                            onClick={() => handleDelete(item.news_id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan="4" className="news-empty-state">
                    No announcements found. Try changing your search
                    or filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default News
