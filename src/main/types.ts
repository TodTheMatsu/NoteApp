export type BlockType =
  | 'heading1'
  | 'heading2'
  | 'heading3'
  | 'paragraph'
  | 'bulletList'
  | 'numberedList'
  | 'code'
  | 'quote'

export interface Block {
  id: string
  type: BlockType
  content: string
  properties?: {
    language?: string
  }
}

export interface Page {
  id: string
  title: string
  icon?: string
  createdAt: number
  updatedAt: number
  blocks: Block[]
  parentId?: string
}
