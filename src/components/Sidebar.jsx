import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Home,
  LayoutDashboard,
  PlusSquare,
  FileText,
  Send,
  Moon,
  Sun,
  Menu,
  X,
  LogOut
} from "lucide-react";
import "./sidebar.css";

export default function Sidebar({
  activeTab,
  setActiveTab,
  darkMode,
  setDarkMode,
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
  menuItems,
  onLogout,
}) {
  const navigate = useNavigate();

  const defaultMenu = [
    { id: "home", label: "Home", icon: <Home size={18} />, action: () => navigate("/") },
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={18} /> },
    { id: "create", label: "Create Blog", icon: <PlusSquare size={18} /> },
    { id: "draft", label: "Drafts", icon: <FileText size={18} /> },
    { id: "published", label: "Published", icon: <Send size={18} /> }
  ];

  const items = Array.isArray(menuItems) && menuItems.length > 0 ? menuItems : defaultMenu;

  const handleMenuClick = (item) => {
    if (item.action) {
      item.action();
    } else if (typeof setActiveTab === "function") {
      setActiveTab(item.id);
    }

    if (mobileOpen && typeof setMobileOpen === "function") {
      setMobileOpen(false);
    }
  };

  return (
    <>
      <div className={`sidebar-backdrop ${mobileOpen ? "active" : ""}`} onClick={() => setMobileOpen && setMobileOpen(false)} />

      <div className={`sidebar ${collapsed ? "collapsed" : ""} ${mobileOpen ? "mobile-active" : ""}`}>
      <div className="sidebar-top">
        <h2 className="logo">Blog Sphere</h2>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {mobileOpen && (
            <button className="collapse-btn" onClick={() => setMobileOpen && setMobileOpen(false)} aria-label="Close sidebar">
              <X size={16} />
            </button>
          )}
          <button
            className="collapse-btn"
            onClick={() => setCollapsed && setCollapsed((s) => !s)}
            aria-label="Toggle sidebar"
          >
            <Menu size={16} />
          </button>
        </div>
      </div>

      <div className="menu">
        {items.map((item) => (
          <div
            key={item.id}
            className={`menu-item ${activeTab === item.id ? "active" : ""} ${item.id === "home" ? "home-item" : ""} ${item.center ? "center-item" : ""}`}
            onClick={() => handleMenuClick(item)}
          >
            <span className="icon">{item.icon}</span>
            <span className="menu-label">{item.label}</span>
          </div>
        ))}
      </div>

      <div className="sidebar-bottom">
        <button
          className="theme-toggle"
          onClick={() => setDarkMode(!darkMode)}
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          <span className="theme-label">{darkMode ? "Light Mode" : "Dark Mode"}</span>
        </button>
        {onLogout && (
          <button className="theme-toggle logout-btn" onClick={onLogout} style={{ marginTop: 8 }}>
            <LogOut size={16} />
            <span className="theme-label">Logout</span>
          </button>
        )}
      </div>
    </div>
    </>
  );
}