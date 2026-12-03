
function AdminSidebar({
  collapsed,
  setCollapsed,
  activePage,
  onNavigate
}) {
  const menuItems = [
    { icon: '▦', label: 'Dashboard' },
    { icon: '✚', label: 'Services' },
    { icon: '◈', label: 'Departments' },
    { icon: '♙', label: 'Leadership' },
    { icon: '▤', label: 'Insurance Partners' },
    { icon: '?', label: 'FAQs' },
    { icon: '▣', label: 'News & Announcements' },
    { icon: '☎', label: 'Contact Information' },
    { icon: '✉', label: 'Feedback & Complaints' },
  ]

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-brand">
        <div className="sidebar-logo">RFH</div>

        {!collapsed && (
          <div>
            <h2>Ruai Family Hospital</h2>
            <p>Administration</p>
          </div>
        )}
      </div>

      <button
        className="sidebar-toggle"
        onClick={() => setCollapsed(!collapsed)}
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? '☰' : '‹'}
      </button>

      <p className="menu-heading">
        {!collapsed && 'CONTENT MANAGEMENT'}
      </p>

      <nav>
        {menuItems.map((item) => (
          <button
            key={item.label}
            className={`sidebar-link ${
              activePage === item.label ? 'active' : ''
            }`}
            onClick={() => onNavigate(item.label)}
            title={collapsed ? item.label : ''}
          >
            <span className="menu-icon">{item.icon}</span>
            {!collapsed && <span>{item.label}</span>}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <button
          className={`sidebar-link ${
            activePage === 'Settings' ? 'active' : ''
          }`}
          onClick={() => onNavigate('Settings')}
          title={collapsed ? 'Settings' : ''}
        >
          <span className="menu-icon">⚙</span>
          {!collapsed && <span>Settings</span>}
        </button>

        <button
          className="sidebar-link"
          onClick={() => onNavigate('Logout')}
          title={collapsed ? 'Logout' : ''}
        >
          <span className="menu-icon">⇥</span>
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  )
}

export default AdminSidebar
