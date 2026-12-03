
function AdminNavbar({ pageTitle, onLogout }) {
  return (
    <header className="admin-navbar">
      <div>
        <h2>{pageTitle}</h2>
        <p>Welcome to Ruai Family Hospital Administration</p>
      </div>

      <div className="navbar-profile">
        <div className="notification-icon">♧</div>

        <div className="profile-avatar">A</div>

        <div className="profile-info">
          <strong>Administrator</strong>
          <span>System Admin</span>
        </div>

        <button className="logout-button" onClick={onLogout}>
          Logout
        </button>
      </div>
    </header>
  )
}

export default AdminNavbar
