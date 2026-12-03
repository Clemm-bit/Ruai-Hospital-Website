
import { useEffect, useState } from 'react'
import {
  apiGet,
  apiPost,
  apiPatch,
  apiDelete,
} from '../utils/servicesHelper'

const emptyForm = {
  question: '',
  answer: '',
  category: 'General',
  display_order: 1,
  status: 'published',
}

const styles = {
  page: { padding: '24px', color: '#26364a' },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '16px',
    marginBottom: '24px',
  },
  button: {
    border: 'none',
    borderRadius: '7px',
    padding: '10px 16px',
    background: '#123b5d',
    color: '#fff',
    cursor: 'pointer',
    fontWeight: 600,
  },
  card: {
    background: '#fff',
    border: '1px solid #e5eaf0',
    borderRadius: '10px',
    padding: '20px',
    marginBottom: '16px',
  },
  input: {
    width: '100%',
    padding: '11px',
    border: '1px solid #d8e0e8',
    borderRadius: '6px',
    marginTop: '6px',
    boxSizing: 'border-box',
  },
  label: {
    display: 'block',
    fontWeight: 600,
    marginTop: '14px',
  },
}

function FAQs() {
  const [faqs, setFaqs] = useState([])
  const [formData, setFormData] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  async function loadFAQs() {
    try {
      setError('')
      const data = await apiGet('/faqs/')
      setFaqs(Array.isArray(data) ? data : data.results || [])
    } catch (err) {
      setError(err.message || 'Could not load FAQs.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadFAQs()
  }, [])

  function handleChange(event) {
    const { name, value } = event.target
    setFormData(previous => ({
      ...previous,
      [name]: value,
    }))
  }

  function handleAdd() {
    setEditingId(null)
    setFormData({ ...emptyForm })
    setError('')
    setShowForm(true)
  }

  function handleEdit(faq) {
    setEditingId(faq.faq_id)
    setFormData({
      question: faq.question || '',
      answer: faq.answer || '',
      category: faq.category || 'General',
      display_order: faq.display_order ?? 1,
      status: faq.status || 'published',
    })
    setError('')
    setShowForm(true)
  }

  async function handleSubmit(event) {
    event.preventDefault()

    try {
      setSaving(true)
      setError('')

      const payload = {
        question: formData.question.trim(),
        answer: formData.answer.trim(),
        category: formData.category.trim() || 'General',
        display_order: Number(formData.display_order),
        status: formData.status,
      }

      if (editingId !== null) {
        await apiPatch(`/faqs/${editingId}/`, payload)
      } else {
        await apiPost('/faqs/', payload)
      }

      setShowForm(false)
      setEditingId(null)
      setFormData({ ...emptyForm })
      await loadFAQs()
    } catch (err) {
      setError(err.message || 'Could not save the FAQ.')
    } finally {
      setSaving(false)
    }
  }

  async function toggleStatus(faq) {
    const newStatus = faq.status === 'published' ? 'draft' : 'published'

    try {
      setError('')
      await apiPatch(`/faqs/${faq.faq_id}/`, {
        status: newStatus,
      })
      await loadFAQs()
    } catch (err) {
      setError(err.message || 'Could not update FAQ status.')
    }
  }

  async function handleDelete(faq) {
    if (!window.confirm(`Permanently delete this FAQ?\n\n${faq.question}`)) {
      return
    }

    try {
      setError('')
      await apiDelete(`/faqs/${faq.faq_id}/`)
      await loadFAQs()
    } catch (err) {
      setError(err.message || 'Could not delete the FAQ.')
    }
  }

  const filteredFAQs = faqs.filter(faq => {
    const matchesSearch =
      faq.question?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.answer?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.category?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus =
      statusFilter === 'All' || faq.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const publishedCount = faqs.filter(
    faq => faq.status === 'published'
  ).length

  const draftCount = faqs.filter(
    faq => faq.status === 'draft'
  ).length

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h2 style={{ margin: 0 }}>Frequently Asked Questions</h2>
          <p style={{ color: '#718096', marginTop: '7px' }}>
            Manage the questions and answers displayed to patients and visitors.
          </p>
        </div>

        <button style={styles.button} onClick={handleAdd}>
          + Add FAQ
        </button>
      </div>

      {error && (
        <div style={{
          ...styles.card,
          color: '#b42318',
          background: '#fff5f4',
        }}>
          {error}
        </div>
      )}

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '14px',
        marginBottom: '22px',
      }}>
        <div style={styles.card}>
          <p style={{ color: '#718096', margin: 0 }}>Total FAQs</p>
          <h2>{faqs.length}</h2>
        </div>

        <div style={styles.card}>
          <p style={{ color: '#718096', margin: 0 }}>Published</p>
          <h2 style={{ color: '#16845b' }}>{publishedCount}</h2>
        </div>

        <div style={styles.card}>
          <p style={{ color: '#718096', margin: 0 }}>Drafts</p>
          <h2 style={{ color: '#b7791f' }}>{draftCount}</h2>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} style={styles.card}>
          <h3>{editingId !== null ? 'Edit FAQ' : 'Add New FAQ'}</h3>

          <label style={styles.label}>Question</label>
          <input
            style={styles.input}
            name="question"
            value={formData.question}
            onChange={handleChange}
            maxLength={255}
            required
          />

          <label style={styles.label}>Answer</label>
          <textarea
            style={{ ...styles.input, minHeight: '120px' }}
            name="answer"
            value={formData.answer}
            onChange={handleChange}
            required
          />

          <label style={styles.label}>Category</label>
          <input
            style={styles.input}
            name="category"
            value={formData.category}
            onChange={handleChange}
            maxLength={80}
          />

          <label style={styles.label}>Display order</label>
          <input
            style={styles.input}
            type="number"
            name="display_order"
            min="1"
            value={formData.display_order}
            onChange={handleChange}
            required
          />

          <label style={styles.label}>Publication status</label>
          <select
            style={styles.input}
            name="status"
            value={formData.status}
            onChange={handleChange}
          >
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>

          <div style={{
            display: 'flex',
            gap: '10px',
            marginTop: '20px',
          }}>
            <button
              style={styles.button}
              type="submit"
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save FAQ'}
            </button>

            <button
              style={{
                ...styles.button,
                background: '#e8edf2',
                color: '#344054',
              }}
              type="button"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div style={{
        ...styles.card,
        display: 'flex',
        flexWrap: 'wrap',
        gap: '12px',
      }}>
        <input
          style={{ ...styles.input, flex: '1 1 220px', marginTop: 0 }}
          placeholder="Search questions, answers or categories..."
          value={searchTerm}
          onChange={event => setSearchTerm(event.target.value)}
        />

        <select
          style={{ ...styles.input, width: '170px', marginTop: 0 }}
          value={statusFilter}
          onChange={event => setStatusFilter(event.target.value)}
        >
          <option value="All">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {loading ? (
        <p>Loading FAQs...</p>
      ) : filteredFAQs.length === 0 ? (
        <div style={styles.card}>
          No FAQs found.
        </div>
      ) : (
        filteredFAQs.map(faq => (
          <div key={faq.faq_id} style={styles.card}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '10px',
            }}>
              <div>
                <h3 style={{ marginTop: 0 }}>{faq.question}</h3>
                <p style={{
                  color: '#667085',
                  lineHeight: 1.6,
                  whiteSpace: 'pre-wrap',
                }}>
                  {faq.answer}
                </p>
                <small style={{ color: '#718096' }}>
                  Category: {faq.category} · Display order: {faq.display_order}
                </small>
              </div>

              <span style={{
                color: faq.status === 'published' ? '#16845b' : '#b7791f',
                fontWeight: 700,
                whiteSpace: 'nowrap',
              }}>
                {faq.status === 'published' ? 'Published' : 'Draft'}
              </span>
            </div>

            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
              marginTop: '16px',
            }}>
              <button
                style={styles.button}
                onClick={() => handleEdit(faq)}
              >
                Edit
              </button>

              <button
                style={{
                  ...styles.button,
                  background: faq.status === 'published' ? '#9a6b18' : '#16845b',
                }}
                onClick={() => toggleStatus(faq)}
              >
                {faq.status === 'published' ? 'Unpublish' : 'Publish'}
              </button>

              <button
                style={{
                  ...styles.button,
                  background: '#b42318',
                }}
                onClick={() => handleDelete(faq)}
              >
                Delete
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  )
}

export default FAQs
