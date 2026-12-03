
import { useEffect, useState } from 'react'
import {
  apiGet,
  apiPost,
  apiPatch,
} from '../utils/servicesHelper'

const emptyContact = {
  hospital_name: '',
  tagline: '',
  description: '',
  physical_address: '',
  phone_number: '',
  alternative_phone: '',
  email: '',
  website_url: '',
  logo_url: '',
  google_maps_url: '',
}

function ContactInformation() {
  const [contact, setContact] = useState(emptyContact)
  const [savedContact, setSavedContact] = useState(emptyContact)
  const [settingId, setSettingId] = useState(null)

  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  const [savedMessage, setSavedMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  // Load hospital settings from Django
  useEffect(() => {
    async function loadContact() {
      try {
        setIsLoading(true)
        setErrorMessage('')

        const response = await apiGet('/settings/')

        const settings = Array.isArray(response)
          ? response
          : response.results || []

        if (settings.length > 0) {
          const hospital = settings[0]

          const formattedContact = {
            ...emptyContact,
            ...hospital,
          }

          setSettingId(hospital.setting_id)
          setContact(formattedContact)
          setSavedContact(formattedContact)
        } else {
          // No settings record exists yet
          setIsEditing(true)
        }
      } catch (error) {
        setErrorMessage(
          error.message || 'Unable to load hospital information.'
        )
      } finally {
        setIsLoading(false)
      }
    }

    loadContact()
  }, [])

  // Update form fields
  function handleChange(event) {
    const { name, value } = event.target

    setContact((previous) => ({
      ...previous,
      [name]: value,
    }))

    setSavedMessage('')
    setErrorMessage('')
  }

  // Save hospital information
  async function handleSubmit(event) {
    event.preventDefault()

    try {
      setIsSaving(true)
      setErrorMessage('')
      setSavedMessage('')

      const payload = {
        hospital_name: contact.hospital_name,
        tagline: contact.tagline,
        description: contact.description,
        physical_address: contact.physical_address,
        phone_number: contact.phone_number,
        alternative_phone: contact.alternative_phone,
        email: contact.email,
        website_url: contact.website_url,
        logo_url: contact.logo_url,
        google_maps_url: contact.google_maps_url,
      }

      let response

      if (settingId !== null) {
        response = await apiPatch(
          `/settings/${settingId}/`,
          payload
        )
      } else {
        response = await apiPost('/settings/', payload)
      }

      const formattedContact = {
        ...emptyContact,
        ...response,
      }

      setSettingId(response.setting_id)
      setContact(formattedContact)
      setSavedContact(formattedContact)
      setIsEditing(false)
      setSavedMessage('Hospital information saved successfully.')
    } catch (error) {
      setErrorMessage(
        error.message || 'Unable to save hospital information.'
      )
    } finally {
      setIsSaving(false)
    }
  }

  // Cancel editing
  function handleCancel() {
    setContact({ ...savedContact })
    setIsEditing(false)
    setSavedMessage('')
    setErrorMessage('')
  }

  // Start editing
  function handleEdit() {
    setContact({ ...savedContact })
    setIsEditing(true)
    setSavedMessage('')
    setErrorMessage('')
  }

  if (isLoading) {
    return (
      <div className="page-container contact-page">
        <h1>Contact Information</h1>
        <p>Loading hospital information...</p>
      </div>
    )
  }

  return (
    <div className="page-container contact-page">
      <div className="page-header">
        <div>
          <h1>Contact Information</h1>
          <p>
            Manage the contact details displayed on the
            hospital website.
          </p>
        </div>

        {!isEditing && (
          <button
            className="primary-button"
            onClick={handleEdit}
          >
            Edit Information
          </button>
        )}
      </div>

      {savedMessage && (
        <div className="success-message">
          {savedMessage}
        </div>
      )}

      {errorMessage && (
        <div className="error-message">
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Hospital details */}
        <div className="form-card contact-section">
          <div className="contact-section-heading">
            <div className="contact-section-icon">✚</div>
            <div>
              <h2>Hospital Details</h2>
              <p>
                General information about the hospital.
              </p>
            </div>
          </div>

          <div className="contact-form-grid">
            <div className="form-group">
              <label htmlFor="hospital_name">
                Hospital Name
              </label>
              <input
                id="hospital_name"
                name="hospital_name"
                value={contact.hospital_name}
                onChange={handleChange}
                disabled={!isEditing}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="tagline">Hospital Tagline</label>
              <input
                id="tagline"
                name="tagline"
                value={contact.tagline || ''}
                onChange={handleChange}
                disabled={!isEditing}
              />
            </div>

            <div className="form-group">
              <label htmlFor="physical_address">
                Physical Address
              </label>
              <input
                id="physical_address"
                name="physical_address"
                value={contact.physical_address || ''}
                onChange={handleChange}
                disabled={!isEditing}
              />
            </div>

            <div className="form-group news-content-field">
              <label htmlFor="description">
                Hospital Description
              </label>
              <textarea
                id="description"
                name="description"
                value={contact.description || ''}
                onChange={handleChange}
                disabled={!isEditing}
                rows="4"
              />
            </div>
          </div>
        </div>

        {/* Communication details */}
        <div className="form-card contact-section">
          <div className="contact-section-heading">
            <div className="contact-section-icon">☎</div>
            <div>
              <h2>Communication Details</h2>
              <p>
                Phone numbers and online contact information.
              </p>
            </div>
          </div>

          <div className="contact-form-grid">
            <div className="form-group">
              <label htmlFor="phone_number">
                Hospital Phone Number
              </label>
              <input
                id="phone_number"
                type="tel"
                name="phone_number"
                value={contact.phone_number || ''}
                onChange={handleChange}
                disabled={!isEditing}
              />
            </div>

            <div className="form-group">
              <label htmlFor="alternative_phone">
                Alternative / Emergency Contact
              </label>
              <input
                id="alternative_phone"
                type="tel"
                name="alternative_phone"
                value={contact.alternative_phone || ''}
                onChange={handleChange}
                disabled={!isEditing}
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                name="email"
                value={contact.email || ''}
                onChange={handleChange}
                disabled={!isEditing}
              />
            </div>

            <div className="form-group">
              <label htmlFor="website_url">
                Website Address
              </label>
              <input
                id="website_url"
                type="text"
                name="website_url"
                value={contact.website_url || ''}
                onChange={handleChange}
                disabled={!isEditing}
              />
            </div>
          </div>
        </div>

        {/* Website resources */}
        <div className="form-card contact-section">
          <div className="contact-section-heading">
            <div className="contact-section-icon">⌖</div>
            <div>
              <h2>Website Resources</h2>
              <p>
                Manage the hospital logo and map link.
              </p>
            </div>
          </div>

          <div className="contact-form-grid">
            <div className="form-group">
              <label htmlFor="logo_url">Hospital Logo URL</label>
              <input
                id="logo_url"
                type="url"
                name="logo_url"
                value={contact.logo_url || ''}
                onChange={handleChange}
                disabled={!isEditing}
              />
            </div>

            <div className="form-group">
              <label htmlFor="google_maps_url">
                Google Maps URL
              </label>
              <input
                id="google_maps_url"
                type="url"
                name="google_maps_url"
                value={contact.google_maps_url || ''}
                onChange={handleChange}
                disabled={!isEditing}
              />
            </div>
          </div>
        </div>

        {/* Save and cancel */}
        {isEditing && (
          <div className="form-actions contact-form-actions">
            <button
              type="submit"
              className="primary-button"
              disabled={isSaving}
            >
              {isSaving
                ? 'Saving...'
                : 'Save Changes'}
            </button>

            {settingId !== null && (
              <button
                type="button"
                className="secondary-button"
                onClick={handleCancel}
                disabled={isSaving}
              >
                Cancel
              </button>
            )}
          </div>
        )}
      </form>
    </div>
  )
}

export default ContactInformation
