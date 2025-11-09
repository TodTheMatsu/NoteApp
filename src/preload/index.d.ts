import { ElectronAPI } from '@electron-toolkit/preload'

interface Page {
  id: string
  title: string
  icon?: string
  createdAt: number
  updatedAt: number
  blocks: any[]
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
