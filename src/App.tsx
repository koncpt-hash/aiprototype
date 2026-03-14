import { useState, useRef, useEffect } from 'react'
import Anthropic from '@anthropic-ai/sdk'
import './App.css'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

const client = new Anthropic({
  apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY,
  dangerouslyAllowBrowser: true,
})

const AI_SUGGESTIONS = [
  'Wyjaśnij moje faktury',
  'Kiedy mija termin płatności?',
  'Jak mogę zmniejszyć koszty?',
]

function SparkIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M8 0L9.5 6.5L16 8L9.5 9.5L8 16L6.5 9.5L0 8L6.5 6.5L8 0Z"
        fill="currentColor"
      />
    </svg>
  )
}

function AISugestie({ onSelect }: { onSelect: (text: string) => void }) {
  return (
    <div className="ai-sugestie">
      <div className="ai-sugestie-header">
        <SparkIcon className="ai-spark" />
        <span className="ai-sugestie-label">AI Sugestie</span>
      </div>
      <div className="ai-sugestie-chips">
        {AI_SUGGESTIONS.map((text, i) => (
          <button key={i} className="ai-chip" onClick={() => onSelect(text)}>
            {text}
          </button>
        ))}
      </div>
    </div>
  )
}

function App() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = async (text?: string) => {
    const content = (text ?? input).trim()
    if (!content || loading) return

    const userMessage: Message = { role: 'user', content }
    const updatedMessages = [...messages, userMessage]
    setMessages(updatedMessages)
    setInput('')
    setLoading(true)

    try {
      const response = await client.messages.create({
        model: 'claude-opus-4-6',
        max_tokens: 1024,
        messages: updatedMessages,
      })

      const assistantText =
        response.content[0].type === 'text' ? response.content[0].text : ''

      setMessages([...updatedMessages, { role: 'assistant', content: assistantText }])
    } catch (err) {
      setMessages([
        ...updatedMessages,
        { role: 'assistant', content: '❌ Błąd: ' + (err instanceof Error ? err.message : 'Nieznany błąd') },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-brand">
          <SparkIcon className="header-spark" />
          <h1>AI Prototype</h1>
        </div>
        <p>Powered by Claude Opus 4.6</p>
      </header>

      <div className="chat-window">
        <AISugestie onSelect={(text) => sendMessage(text)} />

        {messages.length === 0 && (
          <div className="empty-state">Napisz wiadomość lub wybierz sugestię powyżej...</div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.role}`}>
            <span className="role-label">
              {msg.role === 'user' ? (
                'Ty'
              ) : (
                <span className="claude-label">
                  <SparkIcon className="claude-spark" />
                  Claude
                </span>
              )}
            </span>
            <p>{msg.content}</p>
          </div>
        ))}

        {loading && (
          <div className="message assistant">
            <span className="role-label">
              <span className="claude-label">
                <SparkIcon className="claude-spark" />
                Claude
              </span>
            </span>
            <p className="typing">...</p>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="input-area">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Napisz wiadomość... (Enter = wyślij, Shift+Enter = nowa linia)"
          rows={3}
          disabled={loading}
        />
        <button onClick={() => sendMessage()} disabled={loading || !input.trim()}>
          {loading ? '...' : 'Wyślij'}
        </button>
      </div>
    </div>
  )
}

export default App
