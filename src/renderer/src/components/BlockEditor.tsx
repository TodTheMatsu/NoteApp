import { useEffect, useRef, KeyboardEvent } from 'react'
import { Block, BlockType } from '../types'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

interface BlockEditorProps {
  block: Block
  onUpdate: (block: Block) => void
  onDelete: () => void
  onAddBlock: (type: BlockType) => void
  onMoveUp: () => void
  onMoveDown: () => void
}

export default function BlockEditor({
  block,
  onUpdate,
  onDelete,
  onAddBlock,
  onMoveUp,
  onMoveDown
}: BlockEditorProps): React.JSX.Element {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: block.id
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1
  }

  useEffect(() => {
    // Auto-resize textarea
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px'
    }
  }, [block.content])

  // Auto-focus new empty blocks
  useEffect(() => {
    if (block.content === '') {
      if (textareaRef.current) {
        textareaRef.current.focus()
      } else if (inputRef.current) {
        inputRef.current.focus()
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [block.id])

  const handleKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      onAddBlock('paragraph')
    } else if (e.key === 'Backspace' && block.content === '') {
      e.preventDefault()
      onDelete()
    } else if (e.key === 'ArrowUp' && e.ctrlKey) {
      e.preventDefault()
      onMoveUp()
    } else if (e.key === 'ArrowDown' && e.ctrlKey) {
      e.preventDefault()
      onMoveDown()
    }
  }

  const handleChange = (value: string): void => {
    // Check for markdown shortcuts
    if (value.startsWith('# ')) {
      onUpdate({ ...block, type: 'heading1', content: value.slice(2) })
    } else if (value.startsWith('## ')) {
      onUpdate({ ...block, type: 'heading2', content: value.slice(3) })
    } else if (value.startsWith('### ')) {
      onUpdate({ ...block, type: 'heading3', content: value.slice(4) })
    } else if (value.startsWith('- ')) {
      onUpdate({ ...block, type: 'bulletList', content: value.slice(2) })
    } else if (value.startsWith('1. ')) {
      onUpdate({ ...block, type: 'numberedList', content: value.slice(3) })
    } else if (value.startsWith('```')) {
      onUpdate({ ...block, type: 'code', content: value.slice(3) })
    } else if (value.startsWith('> ')) {
      onUpdate({ ...block, type: 'quote', content: value.slice(2) })
    } else {
      onUpdate({ ...block, content: value })
    }
  }

  const getPlaceholder = (): string => {
    switch (block.type) {
      case 'heading1':
        return 'Heading 1'
      case 'heading2':
        return 'Heading 2'
      case 'heading3':
        return 'Heading 3'
      case 'bulletList':
        return 'List'
      case 'numberedList':
        return 'List'
      case 'code':
        return 'Code'
      case 'quote':
        return 'Quote'
      default:
        return ''
    }
  }

  const renderBlock = (): React.JSX.Element => {
    const commonProps = {
      value: block.content,
      onChange: (e) => handleChange(e.target.value),
      onKeyDown: handleKeyDown,
      placeholder: getPlaceholder(),
      className: 'block-input'
    }

    switch (block.type) {
      case 'heading1':
        return <input {...commonProps} ref={inputRef} className="block-input heading1" />
      case 'heading2':
        return <input {...commonProps} ref={inputRef} className="block-input heading2" />
      case 'heading3':
        return <input {...commonProps} ref={inputRef} className="block-input heading3" />
      case 'bulletList':
        return (
          <div className="list-item">
            <span className="bullet">•</span>
            <input {...commonProps} ref={inputRef} className="block-input list" />
          </div>
        )
      case 'numberedList':
        return (
          <div className="list-item">
            <span className="number">1.</span>
            <input {...commonProps} ref={inputRef} className="block-input list" />
          </div>
        )
      case 'code':
        return (
          <textarea
            {...commonProps}
            ref={textareaRef}
            className="block-input code"
            spellCheck={false}
          />
        )
      case 'quote':
        return (
          <div className="quote-container">
            <div className="quote-bar"></div>
            <textarea {...commonProps} ref={textareaRef} className="block-input quote" />
          </div>
        )
      default:
        return <textarea {...commonProps} ref={textareaRef} className="block-input paragraph" />
    }
  }

  return (
    <div ref={setNodeRef} style={style} className="block-wrapper">
      <div className="drag-handle" {...attributes} {...listeners}>
        ⋮⋮
      </div>
      {renderBlock()}
    </div>
  )
}
