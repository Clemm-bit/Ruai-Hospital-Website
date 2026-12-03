
import { useEffect, useState } from 'react'
import {
  apiGet,
  apiPost,
  apiPatch,
  apiDelete,
} from '../utils/servicesHelper'

// Manages hospital departments using the Django API
function Departments() {
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const emptyForm = {
    name: '',
    description: '',
    location: '',
    status: 'Active',
  }

  const [formData, setFormData] = useState(emptyForm)

  // Load departments from Django
  const loadDepartments = async () => {
    setLoading(true)
    setError('')

    try {
      const data = await apiGet('/departments/')

      setDepartments(
        Array.isArray(data) ? data : data.results || []
      )
    } catch (err) {
      setError(err.message || 'Unable to load departments.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDepartments()
  }, [])

  // Calculate department statistics
  const activeCount = departments.filter(
    department => department.is_active
  ).length

  const inactiveCount = departments.length - activeCount

  // Filter departments
  const filteredDepartments = departments.filter(department => {
    const name = department.department_name || ''
    const description = department.description || ''

    const matchesSearch =
      name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      description.toLowerCase().includes(searchTerm.toLowerCase())

    const status = department.is_active ? 'Active' : 'Inactive'

    const matchesStatus =
      statusFilter === 'All' || status === statusFilter

    return matchesSearch && matchesStatus
  })

  // Open a blank form
  const handleAdd = () => {
    setEditingId(null)
    setFormData(emptyForm)
    setShowForm(true)
  }

  // Load department details into the form
  const handleEdit = department => {
    setEditingId(department.department_id)

    setFormData({
      name: department.department_name || '',
      description: department.description || '',
      location: department.location || '',
      status: department.is_active ? 'Active' : 'Inactive',
    })

    setShowForm(true)
  }

  // Update form fields
  const handleChange = event => {
    const { name, value } = event.target

    setFormData(currentData => ({
      ...currentData,
      [name]: value,
    }))
  }

  // Save department to Django
  const handleSubmit = async event => {
    event.preventDefault()

    if (!formData.name.trim() || !formData.description.trim()) {
      setError('Please complete the department name and description.')
      return
    }

    const payload = {
      department_name: formData.name.trim(),
      description: formData.description.trim(),
      location: formData.location.trim(),
      is_active: formData.status === 'Active',
    }

    setSaving(true)
    setError('')

    try {
      if (editingId !== null) {
        await apiPatch(`/departments/${editingId}/`, payload)
      } else {
        await apiPost('/departments/', payload)
      }

      closeForm()
      await loadDepartments()
    } catch (err) {
      setError(err.message || 'Unable to save department.')
    } finally {
      setSaving(false)
    }
  }

  // Delete department from Django
  const handleDelete = async id => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this department?'
    )

    if (!confirmed) return

    setError('')

    try {
      await apiDelete(`/departments/${id}/`)
      await loadDepartments()
    } catch (err) {
      setError(err.message || 'Unable to delete department.')
    }
  }

  // Activate or deactivate a department
  const toggleStatus = async department => {
    const newStatus = !department.is_active

    setError('')

    try {
      await apiPatch(
        `/departments/${department.department_id}/`,
        { is_active: newStatus }
      )

      await loadDepartments()
    } catch (err) {
      setError(err.message || 'Unable to update department status.')
    }
  }

  // Close form
  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
    setFormData(emptyForm)
  }

  return (
    <div className="page-container departments-page">

      {/* Page heading */}
      <div className="page-header departments-header">
        <div>
          <h1>Departments Management</h1>
          <p>
            Manage the hospital departments displayed on the public website.
          </p>
        </div>

        <button className="primary-button" onClick={handleAdd}>
          + Add Department
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div className="departments-error-message" role="alert">
          {error}
          <button
            type="button"
            onClick={() => setError('')}
            aria-label="Dismiss error"
          >
            ×
          </button>
        </div>
      )}

      {/* Department summary cards */}
      <div className="departments-stats-grid">

        <div className="departments-stat-card">
          <div className="departments-stat-icon total-icon">▤</div>
          <div>
            <p>Total Departments</p>
            <h2>{departments.length}</h2>
          </div>
        </div>

        <div className="departments-stat-card">
          <div className="departments-stat-icon active-icon">✓</div>
          <div>
            <p>Active Departments</p>
            <h2>{activeCount}</h2>
          </div>
        </div>

        <div className="departments-stat-card">
          <div className="departments-stat-icon inactive-icon">◷</div>
          <div>
            <p>Inactive Departments</p>
            <h2>{inactiveCount}</h2>
          </div>
        </div>

      </div>

      {/* Add and edit department form */}
      {showForm && (
        <div className="departments-form-card">

          <div className="departments-form-heading">
            <div>
              <h2>
                {editingId !== null ? 'Edit Department' : 'Add New Department'}
              </h2>
              <p>Enter the department information below.</p>
            </div>

            <button
              type="button"
              className="departments-close-button"
              onClick={closeForm}
              aria-label="Close form"
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit} className="departments-form">

            <div className="departments-form-field">
              <label htmlFor="department-name">Department Name</label>
              <input
                id="department-name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Emergency Department"
                required
              />
            </div>

            <div className="departments-form-field">
              <label htmlFor="department-status">Status</label>
              <select
                id="department-status"
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div className="departments-form-field full-width">
              <label htmlFor="department-location">Location</label>
              <input
                id="department-location"
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g. Ground Floor"
              />
            </div>

            <div className="departments-form-field full-width">
              <label htmlFor="department-description">Description</label>
              <textarea
                id="department-description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe the department and its role..."
                rows="4"
                required
              />
            </div>

            <div className="departments-form-actions full-width">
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
                    : 'Add Department'}
              </button>
            </div>

          </form>
        </div>
      )}

      {/* Department listing */}
      <div className="departments-list-card">

        <div className="departments-list-heading">
          <div>
            <h2>Hospital Departments</h2>
            <p>View and manage the hospital's departments.</p>
          </div>

          <span className="departments-result-count">
            {filteredDepartments.length}{' '}
            {filteredDepartments.length === 1
              ? 'department'
              : 'departments'}
          </span>
        </div>

        {/* Search and status filters */}
        <div className="departments-toolbar">

          <div className="departments-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search departments..."
              value={searchTerm}
              onChange={event => setSearchTerm(event.target.value)}
            />
          </div>

          <select
            className="departments-status-filter"
            value={statusFilter}
            onChange={event => setStatusFilter(event.target.value)}
            aria-label="Filter departments by status"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

        </div>

        <div className="table-responsive">
          <table className="departments-table">
            <thead>
              <tr>
                <th>Department</th>
                <th>Description</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4" className="departments-empty-state">
                    Loading departments...
                  </td>
                </tr>
              ) : filteredDepartments.map(department => {
                const status = department.is_active ? 'Active' : 'Inactive'

                return (
                  <tr key={department.department_id}>

                    <td>
                      <strong className="departments-name">
                        {department.department_name}
                      </strong>
                      {department.location && (
                        <small>{department.location}</small>
                      )}
                    </td>

                    <td className="departments-description">
                      {department.description}
                    </td>

                    <td>
                      <span
                        className={`status-badge ${status.toLowerCase()}`}
                      >
                        <span className="departments-status-dot"></span>
                        {status}
                      </span>
                    </td>

                    <td>
                      <div className="departments-actions">
                        <button
                          className="departments-edit-button"
                          onClick={() => handleEdit(department)}
                        >
                          Edit
                        </button>

                        <button
                          className="departments-toggle-button"
                          onClick={() => toggleStatus(department)}
                        >
                          {department.is_active ? 'Deactivate' : 'Activate'}
                        </button>

                        <button
                          className="departments-delete-button"
                          onClick={() => handleDelete(department.department_id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>

                  </tr>
                )
              })}

              {!loading && filteredDepartments.length === 0 && (
                <tr>
                  <td colSpan="4" className="departments-empty-state">
                    <div>⌕</div>
                    <strong>No departments found</strong>
                    <p>Try changing your search or status filter.</p>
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

export default Departments
