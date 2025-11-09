import { useState, useEffect, useRef } from 'react'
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
  const [selectedBlocks, setSelectedBlocks] = useState<Set<string>>(new Set())
  const [isSelecting, setIsSelecting] = useState(false)
  const [selectionStart, setSelectionStart] = useState({ x: 0, y: 0 })
  const [selectionEnd, setSelectionEnd] = useState({ x: 0, y: 0 })
  const [copiedBlocks, setCopiedBlocks] = useState<Block[]>([])
  const editorContentRef = useRef<HTMLDivElement>(null)

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates
    })
  )

  // Update blocks when page changes
  useEffect(() => {
    setBlocks(page?.blocks || [])
    setSelectedBlocks(new Set()) // Clear selection when page changes
  }, [page?.id, page?.blocks])

  const handleMouseDown = (e: React.MouseEvent): void => {
    // Don't start selection if clicking on inputs, textareas, or buttons
    const target = e.target as HTMLElement
    if (
      target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.tagName === 'BUTTON' ||
      target.closest('.drag-handle') ||
      target.closest('.ProseMirror') || // Don't interfere with rich text selection
      target.closest('.rich-text-editor') // Don't interfere with toolbar clicks
    ) {
      return
    }

    setIsSelecting(true)
    setSelectionStart({ x: e.clientX, y: e.clientY })
    setSelectionEnd({ x: e.clientX, y: e.clientY })
    setSelectedBlocks(new Set()) // Clear previous selection
  }

  const handleMouseMove = (e: React.MouseEvent): void => {
    if (isSelecting) {
      setSelectionEnd({ x: e.clientX, y: e.clientY })

      // Calculate which blocks are in the selection
      const rect = editorContentRef.current?.getBoundingClientRect()
      if (!rect) return

      const selectionBox = {
        left: Math.min(selectionStart.x, e.clientX),
        right: Math.max(selectionStart.x, e.clientX),
        top: Math.min(selectionStart.y, e.clientY),
        bottom: Math.max(selectionStart.y, e.clientY)
      }

      const newSelectedBlocks = new Set<string>()
      blocks.forEach((block) => {
        const blockElement = document.querySelector(`[data-block-id="${block.id}"]`)
        if (blockElement) {
          const blockRect = blockElement.getBoundingClientRect()
          // Check if block intersects with selection box
          if (
            blockRect.left < selectionBox.right &&
            blockRect.right > selectionBox.left &&
            blockRect.top < selectionBox.bottom &&
            blockRect.bottom > selectionBox.top
          ) {
            newSelectedBlocks.add(block.id)
          }
        }
      })
      setSelectedBlocks(newSelectedBlocks)
    }
  }

  const handleMouseUp = (): void => {
    setIsSelecting(false)
  }

  const handleBlockClick = (blockId: string, e: React.MouseEvent): void => {
    if (e.ctrlKey || e.metaKey) {
      // Toggle selection with Ctrl/Cmd
      const newSelection = new Set(selectedBlocks)
      if (newSelection.has(blockId)) {
        newSelection.delete(blockId)
      } else {
        newSelection.add(blockId)
      }
      setSelectedBlocks(newSelection)
    } else if (e.shiftKey) {
      // Select range with Shift
      const currentIndex = blocks.findIndex((b) => b.id === blockId)
      const selectedIndices = Array.from(selectedBlocks).map((id) =>
        blocks.findIndex((b) => b.id === id)
      )
      if (selectedIndices.length > 0) {
        const minIndex = Math.min(...selectedIndices, currentIndex)
        const maxIndex = Math.max(...selectedIndices, currentIndex)
        const rangeBlocks = blocks.slice(minIndex, maxIndex + 1).map((b) => b.id)
        setSelectedBlocks(new Set(rangeBlocks))
      }
    } else {
      // Clear selection if clicking without modifier
      setSelectedBlocks(new Set())
    }
  }

  const deleteSelectedBlocks = (): void => {
    if (selectedBlocks.size > 0) {
      const newBlocks = blocks.filter((block) => !selectedBlocks.has(block.id))
      setBlocks(newBlocks)
      if (page) {
        onPageUpdate({ ...page, blocks: newBlocks, updatedAt: Date.now() })
      }
      setSelectedBlocks(new Set())
    }
  }

  const copySelectedBlocks = (): void => {
    if (selectedBlocks.size > 0) {
      const blocksToCopy = blocks.filter((block) => selectedBlocks.has(block.id))
      setCopiedBlocks(blocksToCopy)
    }
  }

  const pasteBlocks = (): void => {
    if (copiedBlocks.length > 0) {
      // Find the last selected block index, or append to end
      const lastSelectedIndex =
        selectedBlocks.size > 0
          ? Math.max(
              ...Array.from(selectedBlocks).map((id) => blocks.findIndex((b) => b.id === id))
            )
          : blocks.length - 1

      // Create new blocks with new IDs
      const newBlocks = copiedBlocks.map((block) => ({
        ...block,
        id: uuidv4()
      }))

      const updatedBlocks = [
        ...blocks.slice(0, lastSelectedIndex + 1),
        ...newBlocks,
        ...blocks.slice(lastSelectedIndex + 1)
      ]

      setBlocks(updatedBlocks)
      if (page) {
        onPageUpdate({ ...page, blocks: updatedBlocks, updatedAt: Date.now() })
      }

      // Select the newly pasted blocks
      setSelectedBlocks(new Set(newBlocks.map((b) => b.id)))
    }
  }

  const duplicateSelectedBlocks = (): void => {
    if (selectedBlocks.size > 0) {
      const blocksToDuplicate = blocks.filter((block) => selectedBlocks.has(block.id))
      const lastSelectedIndex = Math.max(
        ...Array.from(selectedBlocks).map((id) => blocks.findIndex((b) => b.id === id))
      )

      // Create duplicates with new IDs
      const duplicatedBlocks = blocksToDuplicate.map((block) => ({
        ...block,
        id: uuidv4()
      }))

      const updatedBlocks = [
        ...blocks.slice(0, lastSelectedIndex + 1),
        ...duplicatedBlocks,
        ...blocks.slice(lastSelectedIndex + 1)
      ]

      setBlocks(updatedBlocks)
      if (page) {
        onPageUpdate({ ...page, blocks: updatedBlocks, updatedAt: Date.now() })
      }

      // Select the duplicated blocks
      setSelectedBlocks(new Set(duplicatedBlocks.map((b) => b.id)))
    }
  }

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent): void => {
      if (selectedBlocks.size > 0) {
        if (e.key === 'Delete' || e.key === 'Backspace') {
          e.preventDefault()
          deleteSelectedBlocks()
        } else if (e.key === 'Escape') {
          setSelectedBlocks(new Set())
        } else if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
          e.preventDefault()
          copySelectedBlocks()
        } else if ((e.ctrlKey || e.metaKey) && e.key === 'x') {
          e.preventDefault()
          copySelectedBlocks()
          deleteSelectedBlocks()
        } else if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
          e.preventDefault()
          duplicateSelectedBlocks()
        }
      }

      // Paste works even without selection
      if ((e.ctrlKey || e.metaKey) && e.key === 'v') {
        // Check if we're not inside a text input
        const activeElement = document.activeElement
        if (
          activeElement?.tagName !== 'INPUT' &&
          activeElement?.tagName !== 'TEXTAREA' &&
          !activeElement?.closest('.ProseMirror')
        ) {
          e.preventDefault()
          pasteBlocks()
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBlocks, blocks, page, copiedBlocks])

  // Handle mouse up globally to catch releases outside the window
  useEffect(() => {
    const handleGlobalMouseUp = (): void => {
      if (isSelecting) {
        setIsSelecting(false)
      }
    }

    document.addEventListener('mouseup', handleGlobalMouseUp)
    return () => document.removeEventListener('mouseup', handleGlobalMouseUp)
  }, [isSelecting])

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
    <div
      className="editor"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      <div className="editor-header">
        <input
          type="text"
          value={page.title}
          onChange={(e) => updateTitle(e.target.value)}
          placeholder="Untitled"
          className="page-title"
        />
      </div>

      <div className="editor-content" ref={editorContentRef}>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
            {blocks.map((block, index) => (
              <div
                key={block.id}
                data-block-id={block.id}
                className={selectedBlocks.has(block.id) ? 'block-selected' : ''}
                onClick={(e) => handleBlockClick(block.id, e)}
              >
                <BlockEditor
                  block={block}
                  onUpdate={(updatedBlock) => updateBlock(index, updatedBlock)}
                  onDelete={() => deleteBlock(index)}
                  onMoveUp={() => moveBlockUp(index)}
                  onMoveDown={() => moveBlockDown(index)}
                />
              </div>
            ))}
          </SortableContext>
        </DndContext>

        <button className="add-block-button" onClick={() => addBlock(blocks.length - 1)}>
          <Plus size={20} />
          <span>Add a block</span>
        </button>
      </div>

      {isSelecting && (
        <div
          className="selection-box"
          style={{
            left: Math.min(selectionStart.x, selectionEnd.x),
            top: Math.min(selectionStart.y, selectionEnd.y),
            width: Math.abs(selectionEnd.x - selectionStart.x),
            height: Math.abs(selectionEnd.y - selectionStart.y)
          }}
        />
      )}
    </div>
  )
}
