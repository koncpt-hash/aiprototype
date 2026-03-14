import { useState } from 'react'
import Anthropic from '@anthropic-ai/sdk'
import './App.css'

const client = new Anthropic({
  apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY,
  dangerouslyAllowBrowser: true,
})

const AI_SUGGESTIONS = [
  'Wyjaśnij moje faktury',
  'Kiedy mija termin płatności?',
  'Jak zapłacić online?',
]

const INVOICE_CONTEXT = `Kontekst faktur użytkownika w Orange Portal (Wrzesień 2022):
- Faktura: FV/02122021, wystawiona: 02.12.2021, termin płatności: 02.01.2022, kwota: 105,12 zł
- Faktura za sprzęt: FV/02122021, wystawiona: 02.12.2021, termin płatności: 02.01.2022, kwota: 35,00 zł
Łącznie: 140,12 zł. Odpowiadaj krótko, po polsku, w kontekście tych faktur Orange.`

/* ─── Icons ────────────────────────────────────────────────── */
function SparkIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 0L9.5 6.5L16 8L9.5 9.5L8 16L6.5 9.5L0 8L6.5 6.5L8 0Z" fill="currentColor" />
    </svg>
  )
}

function IconBack() {
  return (
    <svg viewBox="0 0 24 24" fill="none" width="24" height="24">
      <path d="M15 18L9 12L15 6" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconSettings() {
  return (
    <svg viewBox="0 0 24 24" fill="none" width="24" height="24">
      <circle cx="12" cy="12" r="3" stroke="#000" strokeWidth="2" />
      <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" stroke="#000" strokeWidth="2" />
    </svg>
  )
}

function IconHome({ active }: { active?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" width="22" height="22">
      <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" stroke={active ? '#F16E00' : '#000'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="9 22 9 12 15 12 15 22" stroke={active ? '#F16E00' : '#000'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconHeart() {
  return (
    <svg viewBox="0 0 24 24" fill="none" width="22" height="22">
      <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconMenu() {
  return (
    <svg viewBox="0 0 24 24" fill="none" width="22" height="22">
      <line x1="3" y1="6" x2="21" y2="6" stroke="#000" strokeWidth="2" strokeLinecap="round" />
      <line x1="3" y1="12" x2="21" y2="12" stroke="#000" strokeWidth="2" strokeLinecap="round" />
      <line x1="3" y1="18" x2="21" y2="18" stroke="#000" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function IconBag() {
  return (
    <svg viewBox="0 0 24 24" fill="none" width="22" height="22">
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="3" y1="6" x2="21" y2="6" stroke="#000" strokeWidth="2" strokeLinecap="round" />
      <path d="M16 10a4 4 0 01-8 0" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconDots() {
  return (
    <svg viewBox="0 0 24 24" fill="none" width="22" height="22">
      <circle cx="5" cy="12" r="1.5" fill="#000" />
      <circle cx="12" cy="12" r="1.5" fill="#000" />
      <circle cx="19" cy="12" r="1.5" fill="#000" />
    </svg>
  )
}

/* ─── AI Sugestie ──────────────────────────────────────────── */
interface AISugestieProps {
  onSelect: (text: string) => void
  loading: boolean
}

function AISugestie({ onSelect, loading }: AISugestieProps) {
  return (
    <div className="ai-sugestie">
      <div className="ai-sugestie-header">
        <SparkIcon className="ai-spark" />
        <span className="ai-sugestie-label">AI Sugestie</span>
      </div>
      <div className="ai-sugestie-chips">
        {AI_SUGGESTIONS.map((text, i) => (
          <button
            key={i}
            className="ai-chip"
            onClick={() => onSelect(text)}
            disabled={loading}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  )
}

/* ─── AI Response ──────────────────────────────────────────── */
interface AIResponseProps {
  text: string
  loading: boolean
  onClose: () => void
}

function AIResponse({ text, loading, onClose }: AIResponseProps) {
  if (!text && !loading) return null
  return (
    <div className="ai-response">
      <div className="ai-response-header">
        <span className="ai-response-label">
          <SparkIcon className="ai-spark-sm" />
          Claude odpowiada
        </span>
        {!loading && (
          <button className="ai-response-close" onClick={onClose} aria-label="Zamknij">
            ✕
          </button>
        )}
      </div>
      {loading ? (
        <p className="ai-response-loading">...</p>
      ) : (
        <p className="ai-response-text">{text}</p>
      )}
    </div>
  )
}

/* ─── Invoice Card ─────────────────────────────────────────── */
interface InvoiceCardProps {
  title: string
  number: string
  issueDate: string
  dueDate: string
  amount: string
}

function InvoiceCard({ title, number, issueDate, dueDate, amount }: InvoiceCardProps) {
  return (
    <div className="invoice-card">
      <div className="invoice-card-header">
        <p className="invoice-title">{title}</p>
        <p className="invoice-number">{number}</p>
      </div>
      <div className="invoice-divider" />
      <div className="invoice-row">
        <span className="invoice-row-label">Data wystawienia</span>
        <span className="invoice-row-value">{issueDate}</span>
      </div>
      <div className="invoice-divider" />
      <div className="invoice-row">
        <span className="invoice-row-label">Termin płatności</span>
        <span className="invoice-row-value">{dueDate}</span>
      </div>
      <div className="invoice-divider" />
      <div className="invoice-footer">
        <span className="invoice-amount">{amount}</span>
        <button className="invoice-btn">POBIERZ FV</button>
      </div>
    </div>
  )
}

/* ─── App ──────────────────────────────────────────────────── */
export default function App() {
  const [aiText, setAiText] = useState('')
  const [loading, setLoading] = useState(false)

  const askClaude = async (question: string) => {
    setAiText('')
    setLoading(true)
    try {
      const response = await client.messages.create({
        model: 'claude-opus-4-6',
        max_tokens: 250,
        system: INVOICE_CONTEXT,
        messages: [{ role: 'user', content: question }],
      })
      const text = response.content[0].type === 'text' ? response.content[0].text : ''
      setAiText(text)
    } catch {
      setAiText('Przepraszamy, wystąpił błąd. Spróbuj ponownie.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">

      {/* Status Bar mock */}
      <div className="status-bar">
        <span className="status-time">9:41</span>
        <div className="status-icons">
          <svg viewBox="0 0 24 10" width="18" height="8" fill="#000">
            <rect x="0" y="4" width="3" height="6" rx="0.5" />
            <rect x="4.5" y="2.5" width="3" height="7.5" rx="0.5" />
            <rect x="9" y="1" width="3" height="9" rx="0.5" />
            <rect x="13.5" y="0" width="3" height="10" rx="0.5" />
            <rect x="19" y="1" width="4" height="8" rx="1" stroke="#000" strokeWidth="0.8" fill="none" />
            <rect x="23" y="3.5" width="1" height="3" rx="0.3" fill="#000" />
            <rect x="19.5" y="1.5" width="3" height="7" rx="0.5" />
          </svg>
        </div>
      </div>

      {/* Top Bar */}
      <header className="top-bar">
        <button className="nav-btn" aria-label="Wróć">
          <IconBack />
        </button>
        <h1 className="top-bar-title">Wrzesień 2022</h1>
        <button className="nav-btn" aria-label="Ustawienia">
          <IconSettings />
        </button>
      </header>

      {/* Scrollable content */}
      <main className="content">

        {/* AI Sugestie — added to the top */}
        <AISugestie onSelect={askClaude} loading={loading} />

        {/* Inline AI response */}
        <AIResponse
          text={aiText}
          loading={loading}
          onClose={() => setAiText('')}
        />

        {/* Invoice cards from Figma */}
        <InvoiceCard
          title="Faktura"
          number="FV/02122021"
          issueDate="02.12.2021"
          dueDate="02.01.2022"
          amount="105,12 zł"
        />
        <InvoiceCard
          title="Faktura za sprzęt"
          number="FV/02122021"
          issueDate="02.12.2021"
          dueDate="02.01.2022"
          amount="35,00 zł"
        />
      </main>

      {/* Bottom navigation bar */}
      <nav className="bottom-bar">
        <div className="tab active">
          <IconHome active />
          <span>Start</span>
        </div>
        <div className="tab">
          <IconHeart />
          <span>Dla Ciebie</span>
        </div>
        <div className="tab">
          <IconMenu />
          <span>Zarządzaj</span>
        </div>
        <div className="tab">
          <IconBag />
          <span>Sklep</span>
        </div>
        <div className="tab">
          <IconDots />
          <span>Więcej</span>
        </div>
      </nav>

    </div>
  )
}
