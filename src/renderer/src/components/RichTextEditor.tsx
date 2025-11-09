import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { useEffect, useState, useRef } from 'react'
import { Bold, Italic, Code, List, ListOrdered, Quote, Minus, ChevronDown } from 'lucide-react'

interface RichTextEditorProps {
  content: string
  onChange: (content: string) => void
  onKeyDown?: (e: React.KeyboardEvent) => void
  placeholder?: string
  className?: string
}

export default function RichTextEditor({
  content,
  onChange,
  onKeyDown,
  placeholder = '',
  className = ''
}: RichTextEditorProps): React.JSX.Element {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3]
        }
      })
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML())
    },
    editorProps: {
      attributes: {
        class: `rich-text-content ${className}`,
        'data-placeholder': placeholder
      },
      handleKeyDown: (_view, event) => {
        // Only intercept specific keys that need custom handling
        // Let Tiptap handle its own shortcuts (Ctrl+B, Ctrl+I, etc.)
        if (onKeyDown) {
          const shouldIntercept =
            (event.key === 'Backspace' && !event.ctrlKey && !event.metaKey) ||
            (event.key === 'ArrowUp' && event.ctrlKey) ||
            (event.key === 'ArrowDown' && event.ctrlKey)

          if (shouldIntercept) {
            onKeyDown(event as unknown as React.KeyboardEvent)
            // Let the parent handle these specific cases
            // Return true only if parent wants to prevent default
          }
        }
        return false // Let Tiptap handle the event
      }
    }
  })

  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content)
    }
  }, [content, editor])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent): void => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false)
      }
    }

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
    return undefined
  }, [isDropdownOpen])

  if (!editor) {
    return <div>Loading...</div>
  }

  const getTextStyleLabel = (): string => {
    if (editor.isActive('heading', { level: 1 })) return 'Heading 1'
    if (editor.isActive('heading', { level: 2 })) return 'Heading 2'
    if (editor.isActive('heading', { level: 3 })) return 'Heading 3'
    return 'Text'
  }

  return (
    <div className="rich-text-editor">
      <div className="editor-toolbar">
        <div className="text-style-dropdown" ref={dropdownRef}>
          <button
            type="button"
            className="text-style-button"
            title="Text Style"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          >
            <span>{getTextStyleLabel()}</span>
            <ChevronDown size={14} />
          </button>
          {isDropdownOpen && (
            <div className="text-style-menu">
              <button
                type="button"
                onClick={() => {
                  editor.chain().focus().setParagraph().run()
                  setIsDropdownOpen(false)
                }}
                className={!editor.isActive('heading') ? 'is-active' : ''}
              >
                <span className="style-preview style-text">Text</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  editor.chain().focus().toggleHeading({ level: 1 }).run()
                  setIsDropdownOpen(false)
                }}
                className={editor.isActive('heading', { level: 1 }) ? 'is-active' : ''}
              >
                <span className="style-preview style-h1">Heading 1</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  editor.chain().focus().toggleHeading({ level: 2 }).run()
                  setIsDropdownOpen(false)
                }}
                className={editor.isActive('heading', { level: 2 }) ? 'is-active' : ''}
              >
                <span className="style-preview style-h2">Heading 2</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  editor.chain().focus().toggleHeading({ level: 3 }).run()
                  setIsDropdownOpen(false)
                }}
                className={editor.isActive('heading', { level: 3 }) ? 'is-active' : ''}
              >
                <span className="style-preview style-h3">Heading 3</span>
              </button>
            </div>
          )}
        </div>
        <div className="toolbar-separator" />
        <button
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={editor.isActive('bold') ? 'is-active' : ''}
          type="button"
          title="Bold (Ctrl+B)"
        >
          <Bold size={16} />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={editor.isActive('italic') ? 'is-active' : ''}
          type="button"
          title="Italic (Ctrl+I)"
        >
          <Italic size={16} />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleCode().run()}
          className={editor.isActive('code') ? 'is-active' : ''}
          type="button"
          title="Code (Ctrl+E)"
        >
          <Code size={16} />
        </button>
        <div className="toolbar-separator" />
        <button
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={editor.isActive('bulletList') ? 'is-active' : ''}
          type="button"
          title="Bullet List"
        >
          <List size={16} />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={editor.isActive('orderedList') ? 'is-active' : ''}
          type="button"
          title="Numbered List"
        >
          <ListOrdered size={16} />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={editor.isActive('blockquote') ? 'is-active' : ''}
          type="button"
          title="Quote"
        >
          <Quote size={16} />
        </button>
        <div className="toolbar-separator" />
        <button
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          type="button"
          title="Horizontal Line"
        >
          <Minus size={16} />
        </button>
      </div>
      <EditorContent editor={editor} />
    </div>
  )
}
