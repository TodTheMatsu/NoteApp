import { useState, useEffect } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { Block, BlockType, Page } from '../types'
import BlockEditor from './BlockEditor'
import { FileText, Plus } from 'lucide-react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy
} from '@dnd-kit/sortable'

interface EditorProps {
  page: Page | null
  onPageUpdate: (page: Page) => void
}

export default function Editor({ page, onPageUpdate }: EditorProps): React.JSX.Element {
  const [blocks, setBlocks] = useState<Block[]>(page?.blocks || [])

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates
    })
  )

  // Update blocks when page changes
  useEffect(() => {
    setBlocks(page?.blocks || [])
  }, [page?.id, page?.blocks])

  const handleDragEnd = (event: DragEndEvent): void => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      const oldIndex = blocks.findIndex((block) => block.id === active.id)
      const newIndex = blocks.findIndex((block) => block.id === over.id)

      const newBlocks = arrayMove(blocks, oldIndex, newIndex)
      setBlocks(newBlocks)
      if (page) {
        onPageUpdate({ ...page, blocks: newBlocks, updatedAt: Date.now() })
      }
    }
  }

  const updateBlock = (index: number, updatedBlock: Block): void => {
    const newBlocks = [...blocks]
    newBlocks[index] = updatedBlock
    setBlocks(newBlocks)
    if (page) {
      onPageUpdate({ ...page, blocks: newBlocks, updatedAt: Date.now() })
    }
  }

  const deleteBlock = (index: number): void => {
    const newBlocks = blocks.filter((_, i) => i !== index)
    setBlocks(newBlocks)
    if (page) {
      onPageUpdate({ ...page, blocks: newBlocks, updatedAt: Date.now() })
    }
  }

  const addBlock = (index: number, type: BlockType = 'paragraph'): void => {
    const newBlock: Block = {
      id: uuidv4(),
      type,
      content: ''
    }
    const newBlocks = [...blocks.slice(0, index + 1), newBlock, ...blocks.slice(index + 1)]
    setBlocks(newBlocks)
    if (page) {
      onPageUpdate({ ...page, blocks: newBlocks, updatedAt: Date.now() })
    }
  }

  const moveBlockUp = (index: number): void => {
    if (index === 0) return
    const newBlocks = [...blocks]
    ;[newBlocks[index - 1], newBlocks[index]] = [newBlocks[index], newBlocks[index - 1]]
    setBlocks(newBlocks)
    if (page) {
      onPageUpdate({ ...page, blocks: newBlocks, updatedAt: Date.now() })
    }
  }

  const moveBlockDown = (index: number): void => {
    if (index === blocks.length - 1) return
    const newBlocks = [...blocks]
    ;[newBlocks[index], newBlocks[index + 1]] = [newBlocks[index + 1], newBlocks[index]]
    setBlocks(newBlocks)
    if (page) {
      onPageUpdate({ ...page, blocks: newBlocks, updatedAt: Date.now() })
    }
  }

  const updateTitle = (newTitle: string): void => {
    if (page) {
      onPageUpdate({ ...page, title: newTitle, updatedAt: Date.now() })
    }
  }

  if (!page) {
    return (
      <div className="editor-empty">
        <FileText size={64} strokeWidth={1} />
        <h2>No page selected</h2>
        <p>Select a page from the sidebar or create a new one</p>
      </div>
    )
  }

  return (
    <div className="editor">
      <div className="editor-header">
        <input
          type="text"
          value={page.title}
          onChange={(e) => updateTitle(e.target.value)}
          placeholder="Untitled"
          className="page-title"
        />
      </div>

      <div className="editor-content">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
            {blocks.map((block, index) => (
              <BlockEditor
                key={block.id}
                block={block}
                onUpdate={(updatedBlock) => updateBlock(index, updatedBlock)}
                onDelete={() => deleteBlock(index)}
                onAddBlock={(type) => addBlock(index, type)}
                onMoveUp={() => moveBlockUp(index)}
                onMoveDown={() => moveBlockDown(index)}
              />
            ))}
          </SortableContext>
        </DndContext>

        {blocks.length === 0 && (
          <button className="add-block-button" onClick={() => addBlock(-1)}>
            <Plus size={20} />
            <span>Add a block</span>
          </button>
        )}
      </div>
    </div>
  )
}
