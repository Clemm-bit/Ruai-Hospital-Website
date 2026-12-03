
import { useState } from 'react'
import AdminSidebar from './AdminSidebar'
import AdminNavbar from './AdminNavbar'

function AdminLayout({
  children,
  pageTitle,
  activePage,
  onNavigate,
  onLogout
}) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className="admin-layout">

      <AdminSidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        activePage={activePage}
        onNavigate={onNavigate}
      />

      <main className={`admin-main ${collapsed ? 'expanded' : ''}`}>

        <AdminNavbar
          pageTitle={pageTitle}
          onLogout={onLogout}
        />

        <div className="admin-content">
          {children}
        </div>

      </main>

    </div>
  )
}

export default AdminLayout
