import { useState, useContext } from "react";
import { useAuth } from "../context/AuthContext";
import { BlogContext } from "../context/BlogContext";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import "./BloggerDashboard.css";
import { Trash2, Edit, Heart, MessageSquare } from "lucide-react";

export default function BloggerDashboard() {
  const { blogs, addBlog, updateBlog, deleteBlog } = useContext(BlogContext);
  const { logout } = useAuth();

  const [activeTab, setActiveTab] = useState("dashboard");
  const [darkMode, setDarkMode] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [type, setType] = useState("text");
  const [media, setMedia] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [tags, setTags] = useState("");
  const [isDraft, setIsDraft] = useState(false);

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (file) setMedia(URL.createObjectURL(file));
  };

  const publish = (asDraft = false) => {
    if (!title) return alert("Title is required");

    const blogData = {
      id: editingId || Date.now(),
      title,
      content,
      type,
      media,
      author: "Blogger",
      likes: 0,
      comments: [],
      tags: tags.split(",").map((t) => t.trim()),
      isDraft: asDraft,
      createdAt: new Date().toISOString(),
    };

    editingId ? updateBlog(blogData) : addBlog(blogData);

    
    setTitle("");
    setContent("");
    setMedia(null);
    setEditingId(null);
    setType("text");
    setTags("");
  };

  const editBlog = (blog) => {
    setTitle(blog.title);
    setContent(blog.content || "");
    setType(blog.type);
    setMedia(blog.media || null);
    setTags(blog.tags?.join(", ") || "");
    setEditingId(blog.id);
    setActiveTab("create");
  };

  const myBlogs = blogs.filter((b) => b.author === "Blogger");
  const draftBlogs = myBlogs.filter((b) => b.isDraft);
  const publishedBlogs = myBlogs.filter((b) => !b.isDraft);

  return (
    <>
      <Navbar onSidebarToggle={() => setMobileOpen((s) => !s)} sidebarOpen={mobileOpen} />
      <div className={`dashboard-layout ${darkMode ? "dark" : ""}`}>
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
          onLogout={logout}
        />
        <div className="blogger-container">
          {/* Dashboard Tab */}
          {activeTab === "dashboard" && (
            <div className="tab-content">
              <h2>Dashboard Overview</h2>
              <div className="dashboard-stats">
                <div className="stat-card">
                  <h3>{myBlogs.length}</h3>
                  <p>Total Blogs</p>
                </div>
                <div className="stat-card">
                  <h3>{publishedBlogs.length}</h3>
                  <p>Published</p>
                </div>
                <div className="stat-card">
                  <h3>{draftBlogs.length}</h3>
                  <p>Drafts</p>
                </div>
                <div className="stat-card">
                  <h3>{myBlogs.reduce((sum, b) => sum + (b.likes || 0), 0)}</h3>
                  <p>Total Likes</p>
                </div>
              </div>

              <h3 style={{ marginTop: "2rem" }}>Recent Blogs</h3>
              <div className="blog-grid">
                {myBlogs.slice(0, 6).map((blog) => (
                  <div key={blog.id} className="blog-card">
                    <span className="status-badge">
                      {blog.isDraft ? "Draft" : "Published"}
                    </span>
                    <h4>{blog.title}</h4>
                    {blog.tags?.length > 0 && (
                      <div className="tags">
                        {blog.tags.map((t) => (
                          <span key={t}>#{t}</span>
                        ))}
                      </div>
                    )}
                    {blog.type === "text" && <p>{blog.content?.substring(0, 100)}...</p>}
                    {blog.type === "image" && blog.media && <img src={blog.media} alt="" style={{ maxHeight: 150 }} />}
                    {blog.type === "video" && blog.media && <video src={blog.media} style={{ maxHeight: 150 }} />}
                    <div className="actions">
                      <button><Heart size={18} /> {blog.likes || 0}</button>
                      <button><MessageSquare size={18} /> {blog.comments?.length || 0}</button>
                    </div>
                    <div className="edit-delete">
                      <button className="edit-btn" onClick={() => editBlog(blog)}>
                        <Edit size={16} /> Edit
                      </button>
                      <button className="delete-btn" onClick={() => {
                        if (window.confirm("Are you sure?")) deleteBlog(blog.id);
                      }}>
                        <Trash2 size={16} /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Create Blog Tab */}
          {activeTab === "create" && (
            <div className="tab-content">
              <h2>{editingId ? "Edit Blog" : "Create Blog"}</h2>

              <div className="blog-type-selector">
                {["text", "image", "video"].map((t) => (
                  <button
                    key={t}
                    className={type === t ? "active" : ""}
                    onClick={() => setType(t)}
                  >
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>

              <div className="form-grid">
                <div className="form-left">
                  <input
                    placeholder="Blog Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                  <input
                    placeholder="Tags (comma separated)"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                  />
                  {type === "text" && (
                    <textarea
                      placeholder="Write your blog..."
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                    />
                  )}
                </div>

                <div className="form-right">
                  {["image", "video"].includes(type) && (
                    <>
                      <input type="file" accept={`${type}/*`} onChange={handleFile} />
                      {media && (
                        <div className="media-preview">
                          {type === "image" ? (
                            <img src={media} alt="preview" />
                          ) : (
                            <video src={media} controls />
                          )}
                        </div>
                      )}
                      <textarea
                        placeholder={`Enter ${type} description`}
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                      />
                    </>
                  )}
                </div>
              </div>

              <div className="publish-actions">
                <button className="draft-btn" onClick={() => publish(true)}>
                  {editingId ? "Update Draft" : "Save Draft"}
                </button>
                <button className="publish-btn" onClick={() => publish(false)}>
                  {editingId ? "Update & Publish" : "Publish"}
                </button>
              </div>
            </div>
          )}

          {/* Drafts Tab */}
          {activeTab === "draft" && (
            <div className="tab-content">
              <h2>Draft Blogs ({draftBlogs.length})</h2>
              {draftBlogs.length === 0 ? (
                <p style={{ textAlign: "center", color: "#999", marginTop: "2rem" }}>No draft blogs yet. Start creating!</p>
              ) : (
                <div className="blog-grid">
                  {draftBlogs.map((blog) => (
                    <div key={blog.id} className="blog-card">
                      <span className="status-badge draft">Draft</span>
                      <h4>{blog.title}</h4>
                      {blog.tags?.length > 0 && (
                        <div className="tags">
                          {blog.tags.map((t) => (
                            <span key={t}>#{t}</span>
                          ))}
                        </div>
                      )}
                      {blog.type === "text" && <p>{blog.content?.substring(0, 100)}...</p>}
                      {blog.type === "image" && blog.media && <img src={blog.media} alt="" style={{ maxHeight: 150 }} />}
                      {blog.type === "video" && blog.media && <video src={blog.media} style={{ maxHeight: 150 }} />}
                      <div className="edit-delete">
                        <button className="edit-btn" onClick={() => editBlog(blog)}>
                          <Edit size={16} /> Edit
                        </button>
                        <button className="delete-btn" onClick={() => {
                          if (window.confirm("Are you sure?")) deleteBlog(blog.id);
                        }}>
                          <Trash2 size={16} /> Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Published Tab */}
          {activeTab === "published" && (
            <div className="tab-content">
              <h2>Published Blogs ({publishedBlogs.length})</h2>
              {publishedBlogs.length === 0 ? (
                <p style={{ textAlign: "center", color: "#999", marginTop: "2rem" }}>No published blogs yet. Create and publish your first blog!</p>
              ) : (
                <div className="blog-grid">
                  {publishedBlogs.map((blog) => (
                    <div key={blog.id} className="blog-card">
                      <span className="status-badge published">Published</span>
                      <h4>{blog.title}</h4>
                      {blog.tags?.length > 0 && (
                        <div className="tags">
                          {blog.tags.map((t) => (
                            <span key={t}>#{t}</span>
                          ))}
                        </div>
                      )}
                      {blog.type === "text" && <p>{blog.content?.substring(0, 100)}...</p>}
                      {blog.type === "image" && blog.media && <img src={blog.media} alt="" style={{ maxHeight: 150 }} />}
                      {blog.type === "video" && blog.media && <video src={blog.media} style={{ maxHeight: 150 }} />}
                      <div className="actions">
                        <button><Heart size={18} /> {blog.likes || 0}</button>
                        <button><MessageSquare size={18} /> {blog.comments?.length || 0}</button>
                      </div>
                      <div className="edit-delete">
                        <button className="edit-btn" onClick={() => editBlog(blog)}>
                          <Edit size={16} /> Edit
                        </button>
                        <button className="delete-btn" onClick={() => {
                          if (window.confirm("Are you sure?")) deleteBlog(blog.id);
                        }}>
                          <Trash2 size={16} /> Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
