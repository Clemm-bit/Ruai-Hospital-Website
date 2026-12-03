
import { useState } from 'react'

const initialProfile = {
  name: 'Hospital Administrator',
  email: 'admin@ruaifamilyhospital.co.ke',
  role: 'Content Administrator',
}

const initialNotifications = {
  newFeedback: true,
  newComplaints: true,
  contentUpdates: false,
}

function Settings() {
  const [profile, setProfile] = useState({ ...initialProfile })
  const [savedProfile, setSavedProfile] = useState({ ...initialProfile })

  const [notifications, setNotifications] = useState({
    ...initialNotifications,
  })
  const [savedNotifications, setSavedNotifications] = useState({
    ...initialNotifications,
  })

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')

  function showMessage(text, type = 'success') {
    setMessage(text)
    setMessageType(type)
  }

  // Administrator profile
  function handleProfileChange(event) {
    const { name, value } = event.target

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }))

    setMessage('')
  }

  function handleProfileSubmit(event) {
    event.preventDefault()

    setSavedProfile({ ...profile })
    showMessage('Profile information saved locally.')
  }

  function handleProfileCancel() {
    setProfile({ ...savedProfile })
    setMessage('')
  }

  // Notification preferences
  function handleNotificationChange(event) {
    const { name, checked } = event.target

    setNotifications((previous) => ({
      ...previous,
      [name]: checked,
    }))

    setMessage('')
  }

  function handleNotificationSubmit() {
    setSavedNotifications({ ...notifications })
    showMessage('Notification preferences saved locally.')
  }

  function handleNotificationCancel() {
    setNotifications({ ...savedNotifications })
    setMessage('')
  }

  // Password management
  function handlePasswordChange(event) {
    const { name, value } = event.target

    setPasswords((previous) => ({
      ...previous,
      [name]: value,
    }))

    setMessage('')
  }

  function handlePasswordSubmit(event) {
    event.preventDefault()

    if (!passwords.currentPassword.trim()) {
      showMessage('Please enter your current password.', 'error')
      return
    }

    if (passwords.newPassword.length < 8) {
      showMessage(
        'Your new password must contain at least 8 characters.',
        'error'
      )
      return
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      showMessage('Your new passwords do not match.', 'error')
      return
    }

    showMessage(
      'Password details validated. Actual password changes will be enabled after backend authentication is connected.'
    )

    setPasswords({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    })
  }

  return (
    <div className="page-container settings-page">

      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <p>Manage your administrator account and preferences.</p>
        </div>
      </div>

      {message && (
        <div className={`settings-message ${messageType}`} role="status">
          {message}
        </div>
      )}

      {/* Administrator Profile */}
      <section className="settings-card">
        <div className="settings-card-header">
          <div className="settings-icon">👤</div>
          <div>
            <h2>Administrator Profile</h2>
            <p>Manage your personal account information.</p>
          </div>
        </div>

        <form onSubmit={handleProfileSubmit}>
          <div className="settings-form-grid">

            <div className="form-group">
              <label htmlFor="admin-name">Full Name</label>
              <input
                id="admin-name"
                type="text"
                name="name"
                value={profile.name}
                onChange={handleProfileChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="admin-email">Email Address</label>
              <input
                id="admin-email"
                type="email"
                name="email"
                value={profile.email}
                onChange={handleProfileChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="admin-role">Administrator Role</label>
              <input
  id="admin-role"
  type="text"
  value={profile.role}
  disabled
/>
            </div>

          </div>

          <div className="settings-actions">
            <button
              type="button"
              className="settings-secondary-button"
              onClick={handleProfileCancel}
            >
              Cancel
            </button>

            <button type="submit" className="primary-button">
              Save Profile
            </button>
          </div>
        </form>
      </section>

      {/* Notification Preferences */}
      <section className="settings-card">
        <div className="settings-card-header">
          <div className="settings-icon">🔔</div>
          <div>
            <h2>Notification Preferences</h2>
            <p>Choose which updates you would like to receive.</p>
          </div>
        </div>

        <div className="settings-notification-list">

          <label className="settings-notification-option">
            <div>
              <strong>New Feedback</strong>
              <span>
                Receive notifications when visitors submit feedback.
              </span>
            </div>

            <input
              type="checkbox"
              name="newFeedback"
              checked={notifications.newFeedback}
              onChange={handleNotificationChange}
            />
          </label>

          <label className="settings-notification-option">
            <div>
              <strong>New Complaints</strong>
              <span>
                Receive notifications when visitors submit complaints.
              </span>
            </div>

            <input
              type="checkbox"
              name="newComplaints"
              checked={notifications.newComplaints}
              onChange={handleNotificationChange}
            />
          </label>

          <label className="settings-notification-option">
            <div>
              <strong>Content Updates</strong>
              <span>
                Receive notifications about website content changes.
              </span>
            </div>

            <input
              type="checkbox"
              name="contentUpdates"
              checked={notifications.contentUpdates}
              onChange={handleNotificationChange}
            />
          </label>

        </div>

        <div className="settings-actions">
          <button
            type="button"
            className="settings-secondary-button"
            onClick={handleNotificationCancel}
          >
            Cancel
          </button>

          <button
            type="button"
            className="primary-button"
            onClick={handleNotificationSubmit}
          >
            Save Preferences
          </button>
        </div>
      </section>

      {/* Change Password */}
      <section className="settings-card">
        <div className="settings-card-header">
          <div className="settings-icon">🔒</div>
          <div>
            <h2>Change Password</h2>
            <p>
              Update your account password to keep your account secure.
            </p>
          </div>
        </div>

        <form onSubmit={handlePasswordSubmit}>
          <div className="settings-password-grid">

            <div className="form-group">
              <label htmlFor="current-password">Current Password</label>
              <input
                id="current-password"
                type="password"
                name="currentPassword"
                value={passwords.currentPassword}
                onChange={handlePasswordChange}
                autoComplete="current-password"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="new-password">New Password</label>
              <input
                id="new-password"
                type="password"
                name="newPassword"
                value={passwords.newPassword}
                onChange={handlePasswordChange}
                autoComplete="new-password"
                minLength={8}
                required
              />
              <small>Use at least 8 characters.</small>
            </div>

            <div className="form-group">
              <label htmlFor="confirm-password">
                Confirm New Password
              </label>
              <input
                id="confirm-password"
                type="password"
                name="confirmPassword"
                value={passwords.confirmPassword}
                onChange={handlePasswordChange}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>

          </div>

          <div className="settings-actions">
            <button type="submit" className="primary-button">
              Update Password
            </button>
          </div>
        </form>
      </section>

      {/* Account Information */}
      <div className="settings-footer-note">
        <strong>Account Security</strong>
        <p>
          Your account details, notification preferences and password changes
          will be connected to the hospital authentication system during
          backend integration. Changes currently operate locally and are not
          permanently stored.
        </p>
      </div>

    </div>
  )
}

export default Settings
