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

function App() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = async () => {
    if (!input.trim() || loading) return

    const userMessage: Message = { role: 'user', content: input.trim() }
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
        <h1>AI Prototype</h1>
        <p>Powered by Claude Opus 4.6</p>
      </header>

      <div className="chat-window">
        {messages.length === 0 && (
          <div className="empty-state">Napisz wiadomość, aby rozpocząć rozmowę...</div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.role}`}>
            <span className="role-label">{msg.role === 'user' ? 'Ty' : 'Claude'}</span>
            <p>{msg.content}</p>
          </div>
        ))}
        {loading && (
          <div className="message assistant">
            <span className="role-label">Claude</span>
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
        <button onClick={sendMessage} disabled={loading || !input.trim()}>
          {loading ? '...' : 'Wyślij'}
        </button>
      </div>
    </div>
  )
}

export default App
