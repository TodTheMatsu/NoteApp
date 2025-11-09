import { useState } from 'react'
import { Page } from '../types'
import { FileText, Plus, Search, Trash2, ChevronRight } from 'lucide-react'

interface SidebarProps {
  pages: Page[]
  currentPageId: string | null
  onPageSelect: (pageId: string) => void
  onPageCreate: () => void
  onPageDelete: (pageId: string) => void
}

export default function Sidebar({
  pages,
  currentPageId,
  onPageSelect,
  onPageCreate,
  onPageDelete
}: SidebarProps): React.JSX.Element {
  const [searchQuery, setSearchQuery] = useState('')

  const filteredPages = pages.filter((page) =>
    page.title.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const formatDate = (timestamp: number): string => {
    const date = new Date(timestamp)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>Notion Clone</h2>
        <button className="new-page-button" onClick={onPageCreate} title="New page">
          <Plus size={20} />
        </button>
      </div>

      <div className="search-container">
        <Search size={16} />
        <input
          type="text"
          placeholder="Search pages..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />
      </div>

      <div className="pages-list">
        {filteredPages.length === 0 ? (
          <div className="empty-state">
            <FileText size={32} strokeWidth={1} />
            <p>{searchQuery ? 'No pages found' : 'No pages yet'}</p>
          </div>
        ) : (
          filteredPages.map((page) => (
            <div
              key={page.id}
              className={`page-item ${currentPageId === page.id ? 'active' : ''}`}
              onClick={() => onPageSelect(page.id)}
            >
              <div className="page-item-content">
                <ChevronRight size={16} className="page-chevron" />
                <FileText size={16} />
                <div className="page-info">
                  <span className="page-title">{page.title || 'Untitled'}</span>
                  <span className="page-date">{formatDate(page.updatedAt)}</span>
                </div>
              </div>
              <button
                className="delete-page-button"
                onClick={(e) => {
                  e.stopPropagation()
                  onPageDelete(page.id)
                }}
                title="Delete page"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
