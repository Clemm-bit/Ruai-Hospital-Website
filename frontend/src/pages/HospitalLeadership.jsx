
import { useEffect, useState } from 'react'
import {
  apiGet,
  apiPost,
  apiPatch,
  apiDelete
} from '../utils/servicesHelper'

const emptyForm = {
  full_name: '',
  role_title: '',
  department: '',
  qualifications: '',
  bio: '',
  photo_url: '',
  show_on_home: true,
  display_order: 1,
  status: 'active'
}

function HospitalLeadership() {
  const [leaders, setLeaders] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  const baseUrl = '/leaders/manage/'

  async function loadLeaders() {
    setLoading(true)
    setError('')

    try {
      const data = await apiGet(baseUrl)
      setLeaders(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message || 'Could not load hospital leaders.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadLeaders()
  }, [])

  function updateField(event) {
    const { name, value, type, checked } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  function startAdd() {
    setForm(emptyForm)
    setEditingId(null)
    setShowForm(true)
    setError('')
  }

  function startEdit(leader) {
    setForm({
      full_name: leader.full_name || '',
      role_title: leader.role_title || '',
      department: leader.department || '',
      qualifications: leader.qualifications || '',
      bio: leader.bio || '',
      photo_url: leader.photo_url || '',
      show_on_home: Boolean(leader.show_on_home),
      display_order: leader.display_order ?? 1,
      status: leader.status || 'active'
    })

    setEditingId(leader.leader_id)
    setShowForm(true)
    setError('')
  }

  function cancelForm() {
    setShowForm(false)
    setEditingId(null)
    setForm(emptyForm)
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')

    const payload = {
      ...form,
      display_order: Number(form.display_order)
    }

    try {
      if (editingId) {
        await apiPatch(`${baseUrl}${editingId}/`, payload)
      } else {
        await apiPost(baseUrl, payload)
      }

      cancelForm()
      await loadLeaders()
    } catch (err) {
      setError(err.message || 'Could not save the leader.')
    } finally {
      setSaving(false)
    }
  }

  async function toggleStatus(leader) {
    const newStatus =
      leader.status === 'active' ? 'inactive' : 'active'

    if (!window.confirm(
      `${newStatus === 'active' ? 'Activate' : 'Deactivate'} ${leader.full_name}?`
    )) return

    try {
      await apiPatch(`${baseUrl}${leader.leader_id}/`, {
        status: newStatus
      })
      await loadLeaders()
    } catch (err) {
      setError(err.message || 'Could not update leader status.')
    }
  }

  async function toggleHomepage(leader) {
    try {
      await apiPatch(`${baseUrl}${leader.leader_id}/`, {
        show_on_home: !leader.show_on_home
      })
      await loadLeaders()
    } catch (err) {
      setError(err.message || 'Could not update homepage visibility.')
    }
  }

  async function deleteLeader(leader) {
    if (!window.confirm(
      `Permanently delete ${leader.full_name}? This cannot be undone.`
    )) return

    try {
      await apiDelete(`${baseUrl}${leader.leader_id}/`)
      await loadLeaders()
    } catch (err) {
      setError(err.message || 'Could not delete the leader.')
    }
  }

  const filteredLeaders = leaders.filter((leader) =>
    `${leader.full_name} ${leader.role_title} ${leader.department || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const activeCount = leaders.filter(
    (leader) => leader.status === 'active'
  ).length

  const homepageCount = leaders.filter(
    (leader) => leader.status === 'active' && leader.show_on_home
  ).length

  const fieldStyle = {
    width: '100%',
    padding: '11px 12px',
    border: '1px solid #d8e0e8',
    borderRadius: '7px',
    fontSize: '14px',
    boxSizing: 'border-box',
    marginTop: '6px'
  }

  const buttonStyle = {
    border: 'none',
    borderRadius: '7px',
    padding: '9px 13px',
    cursor: 'pointer',
    fontWeight: 600
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '15px',
        marginBottom: '22px'
      }}>
        <div>
          <h2 style={{ margin: 0, color: '#17324d' }}>
            Hospital Leadership
          </h2>
          <p style={{ color: '#718096', margin: '7px 0 0' }}>
            Manage the people and profiles displayed on the public website.
          </p>
        </div>

        <button
          onClick={startAdd}
          style={{
            ...buttonStyle,
            background: '#159b91',
            color: 'white',
            padding: '12px 18px'
          }}
        >
          + Add Leader
        </button>
      </div>

      {error && (
        <div style={{
          background: '#fff0f0',
          color: '#a83232',
          padding: '12px',
          borderRadius: '7px',
          marginBottom: '16px'
        }}>
          {error}
        </div>
      )}

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
        gap: '15px',
        marginBottom: '22px'
      }}>
        {[
          ['Total Leaders', leaders.length],
          ['Active Leaders', activeCount],
          ['Shown on Homepage', homepageCount]
        ].map(([label, value]) => (
          <div key={label} style={{
            background: 'white',
            padding: '19px',
            borderRadius: '10px',
            border: '1px solid #e5eaf0'
          }}>
            <p style={{ color: '#718096', margin: '0 0 8px', fontSize: '13px' }}>
              {label}
            </p>
            <h2 style={{ margin: 0, color: '#17324d' }}>{value}</h2>
          </div>
        ))}
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          style={{
            background: 'white',
            padding: '22px',
            borderRadius: '10px',
            border: '1px solid #e1e7ed',
            marginBottom: '22px'
          }}
        >
          <h3 style={{ marginTop: 0, color: '#17324d' }}>
            {editingId ? 'Edit Leader' : 'Add New Leader'}
          </h3>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: '16px'
          }}>
            <label>
              Full Name *
              <input
                style={fieldStyle}
                name="full_name"
                value={form.full_name}
                onChange={updateField}
                maxLength={120}
                required
              />
            </label>

            <label>
              Position / Role *
              <input
                style={fieldStyle}
                name="role_title"
                value={form.role_title}
                onChange={updateField}
                maxLength={120}
                required
              />
            </label>

            <label>
              Department
              <input
                style={fieldStyle}
                name="department"
                value={form.department}
                onChange={updateField}
                maxLength={100}
              />
            </label>

            <label>
              Qualifications
              <input
                style={fieldStyle}
                name="qualifications"
                value={form.qualifications}
                onChange={updateField}
                maxLength={255}
              />
            </label>

            <label style={{ gridColumn: '1 / -1' }}>
              Photo URL
              <input
                style={fieldStyle}
                type="url"
                name="photo_url"
                value={form.photo_url}
                onChange={updateField}
                placeholder="https://example.com/photo.jpg"
              />
            </label>

            <label style={{ gridColumn: '1 / -1' }}>
              Biography
              <textarea
                style={{ ...fieldStyle, minHeight: '100px', resize: 'vertical' }}
                name="bio"
                value={form.bio}
                onChange={updateField}
              />
            </label>

            <label>
              Display Order
              <input
                style={fieldStyle}
                type="number"
                name="display_order"
                value={form.display_order}
                onChange={updateField}
                min="0"
                required
              />
            </label>

            <label>
              Status
              <select
                style={fieldStyle}
                name="status"
                value={form.status}
                onChange={updateField}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </label>
          </div>

          <div style={{
            display: 'flex',
            gap: '22px',
            flexWrap: 'wrap',
            margin: '18px 0'
          }}>
            <label>
              <input
                type="checkbox"
                name="show_on_home"
                checked={form.show_on_home}
                onChange={updateField}
              />
              {' '}Show on homepage
            </label>
          </div>

          {form.photo_url && (
            <div style={{ marginBottom: '16px' }}>
              <p style={{ fontSize: '13px', color: '#718096' }}>
                Photo preview
              </p>
              <img
                src={form.photo_url}
                alt="Leader preview"
                style={{
                  width: '90px',
                  height: '90px',
                  borderRadius: '9px',
                  objectFit: 'cover'
                }}
                onError={(event) => {
                  event.currentTarget.style.display = 'none'
                }}
              />
            </div>
          )}

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="submit"
              disabled={saving}
              style={{
                ...buttonStyle,
                background: '#159b91',
                color: 'white'
              }}
            >
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Leader'}
            </button>

            <button
              type="button"
              onClick={cancelForm}
              style={{
                ...buttonStyle,
                background: '#e9eef3',
                color: '#34495e'
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div style={{
        background: 'white',
        padding: '18px',
        borderRadius: '10px',
        border: '1px solid #e5eaf0'
      }}>
        <input
          style={{ ...fieldStyle, maxWidth: '400px', marginTop: 0 }}
          placeholder="Search leaders by name, position or department..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        {loading ? (
          <p style={{ padding: '25px 0', color: '#718096' }}>
            Loading leadership records...
          </p>
        ) : filteredLeaders.length === 0 ? (
          <p style={{ padding: '25px 0', color: '#718096' }}>
            No leadership records found.
          </p>
        ) : (
          <div style={{ overflowX: 'auto', marginTop: '18px' }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              minWidth: '850px',
              textAlign: 'left'
            }}>
              <thead>
                <tr style={{ background: '#f4f7fa' }}>
                  {['Leader', 'Position', 'Department', 'Status', 'Homepage', 'Actions'].map((heading) => (
                    <th key={heading} style={{
                      padding: '13px 10px',
                      color: '#536579',
                      fontSize: '13px'
                    }}>
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filteredLeaders.map((leader) => (
                  <tr key={leader.leader_id} style={{
                    borderTop: '1px solid #edf0f3'
                  }}>
                    <td style={{ padding: '13px 10px' }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px'
                      }}>
                        {leader.photo_url ? (
                          <img
                            src={leader.photo_url}
                            alt=""
                            style={{
                              width: '42px',
                              height: '42px',
                              borderRadius: '50%',
                              objectFit: 'cover'
                            }}
                          />
                        ) : (
                          <div style={{
                            width: '42px',
                            height: '42px',
                            borderRadius: '50%',
                            background: '#e7f3f2',
                            display: 'grid',
                            placeItems: 'center',
                            color: '#168f87',
                            fontWeight: 700
                          }}>
                            {leader.full_name?.charAt(0)}
                          </div>
                        )}
                        <strong>{leader.full_name}</strong>
                      </div>
                    </td>

                    <td style={{ padding: '13px 10px' }}>
                      {leader.role_title}
                    </td>

                    <td style={{ padding: '13px 10px' }}>
                      {leader.department || '—'}
                    </td>

                    <td style={{ padding: '13px 10px' }}>
                      <span style={{
                        color: leader.status === 'active' ? '#16835c' : '#9b6a21',
                        fontWeight: 600
                      }}>
                        {leader.status}
                      </span>
                    </td>

                    <td style={{ padding: '13px 10px' }}>
                      {leader.show_on_home ? 'Yes' : 'No'}
                    </td>

                    <td style={{ padding: '13px 10px' }}>
                      <div style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '6px'
                      }}>
                        <button
                          onClick={() => startEdit(leader)}
                          style={{
                            ...buttonStyle,
                            background: '#e8f1fb',
                            color: '#245b91'
                          }}
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => toggleStatus(leader)}
                          style={{
                            ...buttonStyle,
                            background: '#fff3df',
                            color: '#94621c'
                          }}
                        >
                          {leader.status === 'active' ? 'Deactivate' : 'Activate'}
                        </button>

                        <button
                          onClick={() => toggleHomepage(leader)}
                          style={{
                            ...buttonStyle,
                            background: '#e5f5f2',
                            color: '#147c70'
                          }}
                        >
                          {leader.show_on_home ? 'Hide Home' : 'Show Home'}
                        </button>

                        <button
                          onClick={() => deleteLeader(leader)}
                          style={{
                            ...buttonStyle,
                            background: '#fdeaea',
                            color: '#b33939'
                          }}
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
      </div>
    </div>
  )
}

export default HospitalLeadership
