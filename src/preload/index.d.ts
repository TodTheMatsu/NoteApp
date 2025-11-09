import { ElectronAPI } from '@electron-toolkit/preload'

type BlockType =
  | 'heading1'
  | 'heading2'
  | 'heading3'
  | 'paragraph'
  | 'bulletList'
  | 'numberedList'
  | 'code'
  | 'quote'

interface Block {
  id: string
  type: BlockType
  content: string
  properties?: {
    language?: string
  }
}

interface Page {
  id: string
  title: string
  icon?: string
  createdAt: number
  updatedAt: number
  blocks: Block[]
  parentId?: string
}

interface API {
  getPages: () => Promise<Page[]>
  savePages: (pages: Page[]) => Promise<boolean>
  getPage: (pageId: string) => Promise<Page | undefined>
  savePage: (page: Page) => Promise<boolean>
  deletePage: (pageId: string) => Promise<boolean>
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: API
  }
}
