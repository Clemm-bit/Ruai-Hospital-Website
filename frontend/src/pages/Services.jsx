
import { useEffect, useState } from 'react'
import {
  apiGet,
  apiPost,
  apiPatch,
  apiDelete,
} from '../utils/servicesHelper'

function Services() {
  const [services, setServices] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('All')

  const emptyForm = {
    name: '',
    department: '',
    description: '',
    image_url: '',
    status: 'Published',
  }

  const [formData, setFormData] = useState(emptyForm)

  // Load services and departments from Django
  const loadData = async () => {
    setLoading(true)
    setError('')

    try {
      const [servicesData, departmentsData] = await Promise.all([
        apiGet('/services/'),
        apiGet('/departments/'),
      ])

      setServices(
        Array.isArray(servicesData)
          ? servicesData
          : servicesData.results || []
      )

      setDepartments(
        Array.isArray(departmentsData)
          ? departmentsData
          : departmentsData.results || []
      )
    } catch (err) {
      setError(err.message || 'Unable to load services.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // Summary figures
  const publishedCount = services.filter(
    service => service.is_active
  ).length

  const draftCount = services.filter(
    service => !service.is_active
  ).length

  // Filter services
  const filteredServices = services.filter(service => {
    const name = service.service_name || ''
    const description = service.description || ''

    const matchesSearch =
      name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      description.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesDepartment =
      departmentFilter === 'All' ||
      String(service.department) === departmentFilter

    return matchesSearch && matchesDepartment
  })

  // Open add form
  const openAddForm = () => {
    setEditingId(null)
    setFormData({
      ...emptyForm,
      department: departments.length
        ? String(departments[0].department_id)
        : '',
    })
    setShowForm(true)
  }

  // Open edit form
  const editService = (service) => {
    setEditingId(service.service_id)

    setFormData({
      name: service.service_name || '',
      department: service.department
        ? String(service.department)
        : '',
      description: service.description || '',
      image_url: service.image_url || '',
      status: service.is_active ? 'Published' : 'Draft',
    })

    setShowForm(true)
  }

  // Save service to Django
  const saveService = async (e) => {
    e.preventDefault()

    if (!formData.name.trim() || !formData.description.trim()) {
      setError('Please complete the service name and description.')
      return
    }

    if (!formData.department) {
      setError('Please select a department.')
      return
    }

    const payload = {
      service_name: formData.name.trim(),
      description: formData.description.trim(),
      department: Number(formData.department),
      image_url: formData.image_url.trim(),
      is_active: formData.status === 'Published',
    }

    setSaving(true)
    setError('')

    try {
      if (editingId !== null) {
        await apiPatch(`/services/${editingId}/`, payload)
      } else {
        await apiPost('/services/', payload)
      }

      setShowForm(false)
      setEditingId(null)
      setFormData(emptyForm)

      await loadData()
    } catch (err) {
      setError(err.message || 'Unable to save service.')
    } finally {
      setSaving(false)
    }
  }

  // Delete service from Django
  const deleteService = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this service?'
    )

    if (!confirmed) return

    setError('')

    try {
      await apiDelete(`/services/${id}/`)
      await loadData()
    } catch (err) {
      setError(err.message || 'Unable to delete service.')
    }
  }

  // Close form
  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
    setFormData(emptyForm)
  }

  return (
    <div className="page-container services-page">

      {/* Page heading */}
      <div className="page-header services-header">
        <div>
          <h1>Services Management</h1>
          <p>
            Manage the hospital services displayed on the public website.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={openAddForm}
          disabled={departments.length === 0}
        >
          + Add Service
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div className="services-error-message" role="alert">
          {error}
          <button onClick={() => setError('')} aria-label="Dismiss error">
            ×
          </button>
        </div>
      )}

      {/* Summary cards */}
      <div className="services-stats-grid">

        <div className="services-stat-card">
          <div className="services-stat-icon total-icon">▤</div>
          <div>
            <p>Total Services</p>
            <h2>{services.length}</h2>
          </div>
        </div>

        <div className="services-stat-card">
          <div className="services-stat-icon published-icon">✓</div>
          <div>
            <p>Published Services</p>
            <h2>{publishedCount}</h2>
          </div>
        </div>

        <div className="services-stat-card">
          <div className="services-stat-icon draft-icon">◷</div>
          <div>
            <p>Draft Services</p>
            <h2>{draftCount}</h2>
          </div>
        </div>

      </div>

      {/* Add and edit form */}
      {showForm && (
        <div className="services-form-card">

          <div className="services-form-heading">
            <div>
              <h2>
                {editingId !== null ? 'Edit Service' : 'Add New Service'}
              </h2>
              <p>Enter the details of the hospital service.</p>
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

          <form onSubmit={saveService} className="services-form">

            <div className="services-form-field">
              <label htmlFor="service-name">Service Name</label>
              <input
                id="service-name"
                type="text"
                value={formData.name}
                onChange={e =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="e.g. Dental Services"
                required
              />
            </div>

            <div className="services-form-field">
              <label htmlFor="service-department">Department</label>
              <select
                id="service-department"
                value={formData.department}
                onChange={e =>
                  setFormData({
                    ...formData,
                    department: e.target.value,
                  })
                }
                required
              >
                <option value="">Select Department</option>

                {departments.map(department => (
                  <option
                    key={department.department_id}
                    value={department.department_id}
                  >
                    {department.department_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="services-form-field full-width">
              <label htmlFor="service-description">Description</label>
              <textarea
                id="service-description"
                value={formData.description}
                onChange={e =>
                  setFormData({
                    ...formData,
                    description: e.target.value,
                  })
                }
                placeholder="Describe the service offered by the hospital..."
                rows="4"
                required
              />
            </div>

            <div className="services-form-field full-width">
              <label htmlFor="service-image">Image URL (Optional)</label>
              <input
                id="service-image"
                type="url"
                value={formData.image_url}
                onChange={e =>
                  setFormData({
                    ...formData,
                    image_url: e.target.value,
                  })
                }
                placeholder="https://example.com/service-image.jpg"
              />
            </div>

            <div className="services-form-field">
              <label htmlFor="service-status">Publication Status</label>
              <select
                id="service-status"
                value={formData.status}
                onChange={e =>
                  setFormData({
                    ...formData,
                    status: e.target.value,
                  })
                }
              >
                <option value="Draft">Draft</option>
                <option value="Published">Published</option>
              </select>

              <small>
                Published services can appear on the public website.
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
                    : 'Add Service'}
              </button>
            </div>

          </form>
        </div>
      )}

      {/* Services listing */}
      <div className="services-list-card">

        <div className="services-list-heading">
          <div>
            <h2>Hospital Services</h2>
            <p>View and manage the services available on the website.</p>
          </div>

          <span className="services-result-count">
            {filteredServices.length}{' '}
            {filteredServices.length === 1 ? 'service' : 'services'}
          </span>
        </div>

        {/* Search and department filters */}
        <div className="services-toolbar">

          <div className="services-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search services..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="services-category-filter"
            value={departmentFilter}
            onChange={e => setDepartmentFilter(e.target.value)}
            aria-label="Filter by department"
          >
            <option value="All">All Departments</option>

            {departments.map(department => (
              <option
                key={department.department_id}
                value={String(department.department_id)}
              >
                {department.department_name}
              </option>
            ))}
          </select>

        </div>

        <div className="table-responsive">
          <table className="services-table">
            <thead>
              <tr>
                <th>Service</th>
                <th>Department</th>
                <th>Description</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="services-empty-state">
                    Loading services...
                  </td>
                </tr>
              ) : filteredServices.map(service => (
                <tr key={service.service_id}>
                  <td>
                    <strong className="services-name">
                      {service.service_name}
                    </strong>
                  </td>

                  <td>
                    <span className="services-category">
                      {service.department_name || 'Not assigned'}
                    </span>
                  </td>

                  <td className="services-description">
                    {service.description}
                  </td>

                  <td>
                    <span
                      className={`status-badge ${
                        service.is_active ? 'published' : 'draft'
                      }`}
                    >
                      <span className="services-status-dot"></span>
                      {service.is_active ? 'Published' : 'Draft'}
                    </span>
                  </td>

                  <td>
                    <div className="services-actions">
                      <button
                        className="services-edit-button"
                        onClick={() => editService(service)}
                      >
                        Edit
                      </button>

                      <button
                        className="services-delete-button"
                        onClick={() => deleteService(service.service_id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {!loading && filteredServices.length === 0 && (
                <tr>
                  <td colSpan="5" className="services-empty-state">
                    <div>⌕</div>
                    <strong>No services found</strong>
                    <p>
                      {error
                        ? 'Services could not be loaded.'
                        : 'Try changing your search or department filter.'}
                    </p>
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

export default Services
