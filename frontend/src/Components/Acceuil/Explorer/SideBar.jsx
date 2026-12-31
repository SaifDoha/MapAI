import { useState, useEffect } from 'react'
import { LayoutGrid, MessageCircle, Image, Video, Code2, Mic, Globe, Palette, Zap } from 'lucide-react'
import API_BASE from '../../../config'

const ICONS = {
  'Tous':           <LayoutGrid  size={18} />,
  'Chatbot':        <MessageCircle size={18} />,
  'Image':          <Image       size={18} />,
  'Vidéo':          <Video       size={18} />,
  'Code':           <Code2       size={18} />,
  'Audio':          <Mic         size={18} />,
  'Traduction':     <Globe       size={18} />,
  'Design':         <Palette     size={18} />,
  'Automatisation': <Zap         size={18} />,
}

export default function SideBar({ activeCategory, setActiveCategory }) {
  const [categories, setCategories] = useState([])
  const [totalTools, setTotalTools] = useState(0)

  useEffect(() => {
    fetch(`${API_BASE}/tools/categories_count.php`)
      .then(r => r.json())
      .then(data => {
        if (data.success) {
          setCategories(data.data)
          setTotalTools(data.total_tools)
        }
      })
      .catch(() => {})
  }, [])

  const allCategories = [
    { id: null, name: 'Tous', tool_count: totalTools },
    ...categories,
  ]

  return (
    <aside className="sidebar">
      <h3 className="sidebar-title">Catégories</h3>
      <ul className="sidebar-list">
        {allCategories.map((cat, index) => (
          <li
            key={cat.name}
            className={`sidebar-item ${activeCategory === cat.name ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat.name)}
            style={{ '--item-index': index }}
          >
            <div className="sidebar-left">
              <span className="sidebar-icon">{ICONS[cat.name] || <LayoutGrid size={18} />}</span>
              <span>{cat.name}</span>
            </div>
            <span className="sidebar-count">{cat.tool_count}</span>
          </li>
        ))}
      </ul>
    </aside>
  )
}
