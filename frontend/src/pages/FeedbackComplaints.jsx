
import { useEffect, useMemo, useState } from 'react'
import { apiGet, apiPatch, apiDelete } from '../utils/servicesHelper'

function FeedbackComplaints() {
  const [messages, setMessages] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedMessage, setSelectedMessage] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)

  const loadMessages = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await apiGet('/contact/')
      const data = Array.isArray(response)
        ? response
        : response.results || []

      setMessages(data)
    } catch (err) {
      setError(err.message || 'Unable to load contact messages.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadMessages()
  }, [])

  const filteredMessages = useMemo(() => {
    return messages.filter((item) => {
      const searchText = search.toLowerCase()

      const matchesSearch = [
        item.full_name,
        item.email,
        item.phone,
        item.subject,
        item.message,
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(searchText))

      const matchesStatus =
        statusFilter === 'All' || item.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [messages, search, statusFilter])

  const unreadCount = messages.filter(
    (item) => item.status === 'unread'
  ).length

  const readCount = messages.filter(
    (item) => item.status === 'read'
  ).length

  const repliedCount = messages.filter(
    (item) => item.status === 'replied'
  ).length

  const updateStatus = async (message, newStatus) => {
    try {
      setSaving(true)
      setError('')
      setSuccess('')

      await apiPatch(`/contact/${message.message_id}/`, {
        status: newStatus,
      })

      setMessages((previous) =>
        previous.map((item) =>
          item.message_id === message.message_id
            ? { ...item, status: newStatus }
            : item
        )
      )

      setSelectedMessage((previous) =>
        previous?.message_id === message.message_id
          ? { ...previous, status: newStatus }
          : previous
      )

      setSuccess('Message status updated successfully.')
    } catch (err) {
      setError(err.message || 'Unable to update message status.')
    } finally {
      setSaving(false)
    }
  }

  const deleteMessage = async (message) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete the message from ${message.full_name}?`
    )

    if (!confirmed) return

    try {
      setError('')
      setSuccess('')

      await apiDelete(`/contact/${message.message_id}/`)

      setMessages((previous) =>
        previous.filter(
          (item) => item.message_id !== message.message_id
        )
      )

      if (selectedMessage?.message_id === message.message_id) {
        setSelectedMessage(null)
      }

      setSuccess('Message deleted successfully.')
    } catch (err) {
      setError(err.message || 'Unable to delete this message.')
    }
  }

  const formatDate = (date) => {
    if (!date) return 'Date unavailable'

    return new Date(date).toLocaleString('en-KE', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  }

  const formatStatus = (status) => {
    const labels = {
      unread: 'Unread',
      read: 'Read',
      replied: 'Replied',
      archived: 'Archived',
    }

    return labels[status] || status
  }

  return (
    <div className="page-container feedback-page">
      <div className="page-header">
        <div>
          <h1>Feedback & Complaints</h1>
          <p>View and manage messages submitted through the hospital website.</p>
        </div>
      </div>

      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="success-message" role="status">
          {success}
        </div>
      )}

      <div className="feedback-stats">
        <div className="feedback-stat-card">
          <div className="feedback-stat-icon">✉</div>
          <div>
            <h3>{messages.length}</h3>
            <p>Total Messages</p>
          </div>
        </div>

        <div className="feedback-stat-card">
          <div className="feedback-stat-icon">●</div>
          <div>
            <h3>{unreadCount}</h3>
            <p>Unread</p>
          </div>
        </div>

        <div className="feedback-stat-card">
          <div className="feedback-stat-icon">✓</div>
          <div>
            <h3>{readCount}</h3>
            <p>Read</p>
          </div>
        </div>

        <div className="feedback-stat-card">
          <div className="feedback-stat-icon">↩</div>
          <div>
            <h3>{repliedCount}</h3>
            <p>Replied</p>
          </div>
        </div>
      </div>

      {selectedMessage && (
        <div className="feedback-details-card">
          <div className="feedback-details-heading">
            <div>
              <h2>Message Details</h2>
              <p>Message #{selectedMessage.message_id}</p>
            </div>

            <button
              type="button"
              onClick={() => setSelectedMessage(null)}
            >
              Close
            </button>
          </div>

          <div className="feedback-detail-grid">
            <div className="feedback-detail-section">
              <strong>From</strong>
              <p>{selectedMessage.full_name}</p>
            </div>

            <div className="feedback-detail-section">
              <strong>Email</strong>
              <p>{selectedMessage.email}</p>
            </div>

            <div className="feedback-detail-section">
              <strong>Phone</strong>
              <p>{selectedMessage.phone || 'Not provided'}</p>
            </div>

            <div className="feedback-detail-section">
              <strong>Date received</strong>
              <p>{formatDate(selectedMessage.created_at)}</p>
            </div>

            <div className="feedback-detail-section">
              <strong>Subject</strong>
              <p>{selectedMessage.subject}</p>
            </div>

            <div className="feedback-detail-section">
              <strong>Current status</strong>
              <p>{formatStatus(selectedMessage.status)}</p>
            </div>
          </div>

          <div className="feedback-detail-section">
            <strong>Message</strong>
            <p className="feedback-message-content">
              {selectedMessage.message}
            </p>
          </div>

          <div className="feedback-detail-section">
            <strong>Update status</strong>

            <select
              value={selectedMessage.status || 'unread'}
              disabled={saving}
              onChange={(event) =>
                updateStatus(selectedMessage, event.target.value)
              }
            >
              <option value="unread">Unread</option>
              <option value="read">Read</option>
              <option value="replied">Replied</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>
      )}

      <div className="feedback-table-card">
        <div className="feedback-table-heading">
          <div>
            <h2>Submitted Messages</h2>
            <p>Messages received from patients and website visitors.</p>
          </div>

          <button type="button" onClick={loadMessages}>
            Refresh
          </button>
        </div>

        <div className="feedback-table-controls">
          <input
            type="search"
            placeholder="Search messages..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All statuses</option>
            <option value="unread">Unread</option>
            <option value="read">Read</option>
            <option value="replied">Replied</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        {loading ? (
          <div className="feedback-empty-state">
            Loading messages...
          </div>
        ) : filteredMessages.length === 0 ? (
          <div className="feedback-empty-state">
            <h3>No messages found</h3>
            <p>There are no messages matching your search or filter.</p>
          </div>
        ) : (
          <div className="feedback-table-wrapper">
            <table className="feedback-table">
              <thead>
                <tr>
                  <th>Sender</th>
                  <th>Subject</th>
                  <th>Date Received</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredMessages.map((message) => (
                  <tr key={message.message_id}>
                    <td>
                      <div className="feedback-reporter-cell">
                        <strong>{message.full_name}</strong>
                        <span>{message.email}</span>
                      </div>
                    </td>

                    <td>{message.subject}</td>

                    <td>{formatDate(message.created_at)}</td>

                    <td>
                      <span
                        className={`feedback-status ${message.status}`}
                      >
                        {formatStatus(message.status)}
                      </span>
                    </td>

                    <td>
                      <div className="feedback-action-buttons">
                        <button
                          type="button"
                          onClick={() => setSelectedMessage(message)}
                        >
                          View
                        </button>

                        <button
  type="button"
  className="feedback-delete-button"
  onClick={() => deleteMessage(message)}
>
  Delete
</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="feedback-table-footer">
          Showing {filteredMessages.length} of {messages.length} messages
        </div>
      </div>
    </div>
  )
}

export default FeedbackComplaints
