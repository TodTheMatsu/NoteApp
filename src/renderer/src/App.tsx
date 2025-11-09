import { useState, useEffect } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { Page } from './types'
import Sidebar from './components/Sidebar'
import Editor from './components/Editor'

function App(): React.JSX.Element {
  const [pages, setPages] = useState<Page[]>([])
  const [currentPageId, setCurrentPageId] = useState<string | null>(null)

  // Load pages on mount
  useEffect(() => {
    const initPages = async (): Promise<void> => {
      const loadedPages = await window.api.getPages()
      setPages(loadedPages)
      if (loadedPages.length > 0 && !currentPageId) {
        setCurrentPageId(loadedPages[0].id)
      }
    }
    initPages()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const savePages = async (updatedPages: Page[]): Promise<void> => {
    await window.api.savePages(updatedPages)
  }

  const createNewPage = (): void => {
    const newPage: Page = {
      id: uuidv4(),
      title: 'Untitled',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      blocks: [
        {
          id: uuidv4(),
          type: 'paragraph',
          content: ''
        }
      ]
    }
    const updatedPages = [...pages, newPage]
    setPages(updatedPages)
    setCurrentPageId(newPage.id)
    savePages(updatedPages)
  }

  const updatePage = (updatedPage: Page): void => {
    const updatedPages = pages.map((p) => (p.id === updatedPage.id ? updatedPage : p))
    setPages(updatedPages)
    savePages(updatedPages)
  }

  const deletePage = (pageId: string): void => {
    const updatedPages = pages.filter((p) => p.id !== pageId)
    setPages(updatedPages)
    savePages(updatedPages)
    if (currentPageId === pageId) {
      setCurrentPageId(updatedPages.length > 0 ? updatedPages[0].id : null)
    }
  }

  const currentPage = pages.find((p) => p.id === currentPageId) || null

  return (
    <div className="app">
      <Sidebar
        pages={pages}
        currentPageId={currentPageId}
        onPageSelect={setCurrentPageId}
        onPageCreate={createNewPage}
        onPageDelete={deletePage}
      />
      <Editor page={currentPage} onPageUpdate={updatePage} />
    </div>
  )
}

export default App
