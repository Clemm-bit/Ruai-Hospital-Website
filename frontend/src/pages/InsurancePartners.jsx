
import { useEffect, useState } from 'react'
import {
  apiGet,
  apiPost,
  apiPatch,
  apiDelete,
} from '../utils/servicesHelper'

function InsurancePartners() {
  const [partners, setPartners] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')

  const emptyForm = {
    name: '',
    logo_url: '',
    coverage_type: 'Outpatient & Inpatient',
    notes: '',
    display_order: 1,
    status: 'active',
  }

  const [formData, setFormData] = useState(emptyForm)

  const loadPartners = async () => {
    setLoading(true)
    setError('')

    try {
      const data = await apiGet('/insurance-partners/')

      setPartners(
        Array.isArray(data) ? data : data.results || []
      )
    } catch (err) {
      setError(err.message || 'Unable to load insurance partners.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPartners()
  }, [])

  const activeCount = partners.filter(
    partner => partner.status === 'active'
  ).length

  const inactiveCount = partners.filter(
    partner => partner.status === 'inactive'
  ).length

  const filteredPartners = partners.filter(partner => {
    const search = searchTerm.toLowerCase()

    return (
      (partner.name || '').toLowerCase().includes(search) ||
      (partner.coverage_type || '').toLowerCase().includes(search)
    )
  })

  const openAddForm = () => {
    setEditingId(null)
    setFormData(emptyForm)
    setShowForm(true)
    setError('')
  }

  const editPartner = partner => {
    setEditingId(partner.partner_id)

    setFormData({
      name: partner.name || '',
      logo_url: partner.logo_url || '',
      coverage_type: partner.coverage_type || '',
      notes: partner.notes || '',
      display_order: partner.display_order ?? 1,
      status: partner.status || 'active',
    })

    setShowForm(true)
    setError('')
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
    setFormData(emptyForm)
  }

  const savePartner = async event => {
    event.preventDefault()

    if (!formData.name.trim()) {
      setError('Please enter the insurance provider name.')
      return
    }

    const payload = {
      name: formData.name.trim(),
      logo_url: formData.logo_url.trim(),
      coverage_type: formData.coverage_type.trim(),
      notes: formData.notes.trim(),
      display_order: Number(formData.display_order) || 1,
      status: formData.status,
    }

    setSaving(true)
    setError('')

    try {
      if (editingId !== null) {
        await apiPatch(`/insurance-partners/${editingId}/`, payload)
      } else {
        await apiPost('/insurance-partners/', payload)
      }

      closeForm()
      await loadPartners()
    } catch (err) {
      setError(err.message || 'Unable to save insurance partner.')
    } finally {
      setSaving(false)
    }
  }

  const toggleStatus = async partner => {
    const newStatus =
      partner.status === 'active' ? 'inactive' : 'active'

    setError('')

    try {
      await apiPatch(
        `/insurance-partners/${partner.partner_id}/`,
        { status: newStatus }
      )

      await loadPartners()
    } catch (err) {
      setError(err.message || 'Unable to update provider status.')
    }
  }

  const deletePartner = async partner => {
    const confirmed = window.confirm(
      `Permanently remove ${partner.name}? This cannot be undone.`
    )

    if (!confirmed) return

    setError('')

    try {
      await apiDelete(`/insurance-partners/${partner.partner_id}/`)
      await loadPartners()
    } catch (err) {
      setError(err.message || 'Unable to delete insurance partner.')
    }
  }

  return (
    <div className="page-container services-page">

      <div className="page-header services-header">
        <div>
          <h1>Insurance Partners</h1>
          <p>
            Manage the insurance providers displayed on the public website.
          </p>
        </div>

        <button className="primary-button" onClick={openAddForm}>
          + Add Insurance Partner
        </button>
      </div>

      {error && (
        <div className="services-error-message" role="alert">
          {error}
          <button
            onClick={() => setError('')}
            aria-label="Dismiss error"
          >
            ×
          </button>
        </div>
      )}

      <div className="services-stats-grid">
        <div className="services-stat-card">
          <div className="services-stat-icon total-icon">IP</div>
          <div>
            <p>Total Partners</p>
            <h2>{partners.length}</h2>
          </div>
        </div>

        <div className="services-stat-card">
          <div className="services-stat-icon published-icon">✓</div>
          <div>
            <p>Active Partners</p>
            <h2>{activeCount}</h2>
          </div>
        </div>

        <div className="services-stat-card">
          <div className="services-stat-icon draft-icon">○</div>
          <div>
            <p>Inactive Partners</p>
            <h2>{inactiveCount}</h2>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="services-form-card">
          <div className="services-form-heading">
            <div>
              <h2>
                {editingId !== null
                  ? 'Edit Insurance Partner'
                  : 'Add Insurance Partner'}
              </h2>
              <p>Enter the provider's information below.</p>
            </div>

            <button
              type="button"
              className="services-close-button"
              onClick={closeForm}
              aria-label="Close form"
            >
              ×
            </button>
          </div>

          <form onSubmit={savePartner} className="services-form">

            <div className="services-form-field">
              <label htmlFor="partner-name">Provider Name</label>
              <input
                id="partner-name"
                value={formData.name}
                onChange={e =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="e.g. Jubilee Health Insurance"
                required
              />
            </div>

            <div className="services-form-field">
              <label htmlFor="partner-coverage">Coverage Type</label>
              <input
                id="partner-coverage"
                value={formData.coverage_type}
                onChange={e =>
                  setFormData({
                    ...formData,
                    coverage_type: e.target.value,
                  })
                }
                placeholder="Outpatient & Inpatient"
              />
            </div>

            <div className="services-form-field full-width">
              <label htmlFor="partner-logo">Logo URL / Path</label>
              <input
                id="partner-logo"
                value={formData.logo_url}
                onChange={e =>
                  setFormData({
                    ...formData,
                    logo_url: e.target.value,
                  })
                }
                placeholder="/logos/provider-logo.png"
              />
              <small>
                Enter an existing public logo path or an image URL.
              </small>
            </div>

            <div className="services-form-field full-width">
              <label htmlFor="partner-notes">Notes / Requirements</label>
              <textarea
                id="partner-notes"
                rows="3"
                value={formData.notes}
                onChange={e =>
                  setFormData({
                    ...formData,
                    notes: e.target.value,
                  })
                }
                placeholder="Membership cards, identification or pre-authorisation requirements..."
              />
            </div>

            <div className="services-form-field">
              <label htmlFor="partner-order">Display Order</label>
              <input
                id="partner-order"
                type="number"
                min="1"
                value={formData.display_order}
                onChange={e =>
                  setFormData({
                    ...formData,
                    display_order: e.target.value,
                  })
                }
              />
            </div>

            <div className="services-form-field">
              <label htmlFor="partner-status">Status</label>
              <select
                id="partner-status"
                value={formData.status}
                onChange={e =>
                  setFormData({
                    ...formData,
                    status: e.target.value,
                  })
                }
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              <small>
                Only active partners appear on the public website.
              </small>
            </div>

            <div className="services-form-actions full-width">
              <button
                type="button"
                className="secondary-button"
                onClick={closeForm}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-button"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingId !== null
                    ? 'Save Changes'
                    : 'Add Partner'}
              </button>
            </div>

          </form>
        </div>
      )}

      <div className="services-list-card">
        <div className="services-list-heading">
          <div>
            <h2>Registered Insurance Providers</h2>
            <p>Manage provider details and website visibility.</p>
          </div>

          <span className="services-result-count">
            {filteredPartners.length}{' '}
            {filteredPartners.length === 1 ? 'partner' : 'partners'}
          </span>
        </div>

        <div className="services-toolbar">
          <div className="services-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search insurance providers..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="table-responsive">
          <table className="services-table">
            <thead>
              <tr>
                <th>Provider</th>
                <th>Coverage</th>
                <th>Display Order</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="services-empty-state">
                    Loading insurance partners...
                  </td>
                </tr>
              ) : filteredPartners.map(partner => (
                <tr key={partner.partner_id}>
                  <td>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                    }}>
                      {partner.logo_url && (
                        <img
                          src={partner.logo_url}
                          alt=""
                          style={{
                            width: '48px',
                            height: '38px',
                            objectFit: 'contain',
                          }}
                          onError={e => {
                            e.currentTarget.style.display = 'none'
                          }}
                        />
                      )}
                      <strong className="services-name">
                        {partner.name}
                      </strong>
                    </div>
                  </td>

                  <td>{partner.coverage_type || 'Not specified'}</td>
                  <td>{partner.display_order}</td>

                  <td>
                    <span className={`status-badge ${
                      partner.status === 'active' ? 'published' : 'draft'
                    }`}>
                      <span className="services-status-dot"></span>
                      {partner.status === 'active' ? 'Active' : 'Inactive'}
                    </span>
                  </td>

                  <td>
                    <div className="services-actions">
                      <button
                        className="services-edit-button"
                        onClick={() => editPartner(partner)}
                      >
                        Edit
                      </button>

                      <button
                        className="services-edit-button"
                        onClick={() => toggleStatus(partner)}
                      >
                        {partner.status === 'active'
                          ? 'Deactivate'
                          : 'Activate'}
                      </button>

                      <button
                        className="services-delete-button"
                        onClick={() => deletePartner(partner)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {!loading && filteredPartners.length === 0 && (
                <tr>
                  <td colSpan="5" className="services-empty-state">
                    <strong>No insurance partners found</strong>
                    <p>Try another search or add a provider.</p>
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

export default InsurancePartners
