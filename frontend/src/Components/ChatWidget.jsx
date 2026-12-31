import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './ChatWidget.css'
import API_BASE from '../config'

const SUGGESTIONS = ['Outils gratuits', 'Meilleurs chatbots', 'Créer des images IA']

export default function ChatWidget() {
  const [isOpen, setIsOpen]       = useState(false)
  const [messages, setMessages]   = useState([
    { from: 'bot', text: "Bonjour ! Je suis l'assistant MapAI. Dites-moi ce que vous cherchez et je trouve les meilleurs outils IA pour vous !" }
  ])
  const [inputVal, setInputVal]   = useState('')
  const [showBadge, setShowBadge] = useState(true)
  const [isTyping, setIsTyping]   = useState(false)
  const [suggestionsShown, setSuggestionsShown] = useState(true)
  const messagesEndRef            = useRef(null)
  const navigate                  = useNavigate()

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  function toggle() {
    setIsOpen(o => !o)
    setShowBadge(false)
  }

  async function send(text) {
    const msg = (text || inputVal).trim()
    if (!msg) return

    setSuggestionsShown(false)
    setMessages(prev => [...prev, { from: 'user', text: msg }])
    setInputVal('')
    setIsTyping(true)

    try {
      const res  = await fetch(`${API_BASE}/agent/ask.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: msg }),
      })

      const raw  = await res.text()
      const data = JSON.parse(raw)

      if (data.success && data.data && data.data.length > 0) {
        // Message rapide dans le chat
        setMessages(prev => [
          ...prev,
          {
            from: 'bot',
            text: `J'ai trouvé ${data.count} outil${data.count > 1 ? 's' : ''} — redirection en cours...`,
          }
        ])

        // Redirection automatique vers Explorer avec les résultats
        setTimeout(() => {
          setIsOpen(false)
          navigate('/explorer', {
            state: {
              modeAccom: true,
              resultats: data.data,
            }
          })
        }, 800)

      } else if (data.success && data.count === 0) {
        setMessages(prev => [
          ...prev,
          { from: 'bot', text: "Je n'ai trouvé aucun outil correspondant. Essayez des mots-clés différents, comme « image », « code » ou « chatbot »." }
        ])
      } else {
        setMessages(prev => [
          ...prev,
          { from: 'bot', text: data.message || "Une erreur s'est produite. Réessayez dans un instant." }
        ])
      }
    } catch {
      setMessages(prev => [
        ...prev,
        { from: 'bot', text: "Impossible de contacter le serveur. Vérifiez que WAMP/XAMPP est démarré et que le dossier Map_AI est bien dans htdocs/." }
      ])
    } finally {
      setIsTyping(false)
    }
  }

  return (
    <>
      {/* Bouton flottant */}
      <button
        onClick={toggle}
        aria-label={isOpen ? "Fermer l'assistant" : "Ouvrir l'assistant"}
        className={`chat-button ${isOpen ? 'open' : ''}`}
      >
        {isOpen ? <XIcon /> : <ChatIcon />}
      </button>

      {/* Badge notification */}
      {showBadge && !isOpen && (
        <span className="chat-badge">1</span>
      )}

      {/* Panneau de chat */}
      {isOpen && (
        <div className="chat-panel">

          {/* En-tête */}
          <div className="chat-header">
            <div className="chat-header-avatar">
              <RobotIcon />
            </div>
            <div>
              <div className="chat-header-name">Assistant MapAI</div>
              <div className="chat-header-status">
                <span className="chat-header-status-dot" />
                En ligne
              </div>
            </div>
            <button onClick={toggle} aria-label="Fermer" className="chat-header-close">
              <XIcon small />
            </button>
          </div>

          {/* Messages */}
          <div className="chat-messages">
            {messages.map((m, i) => (
              <div key={i} className={`chat-message-row ${m.from}`}>
                {m.from === 'bot' && (
                  <div className="chat-avatar-small">
                    <RobotIcon small purple />
                  </div>
                )}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxWidth: '85%' }}>
                  <div className={`chat-bubble ${m.from}`}>
                    {m.text}
                  </div>
                </div>
              </div>
            ))}

            {/* Suggestions */}
            {suggestionsShown && (
              <div className="chat-suggestions">
                {SUGGESTIONS.map(s => (
                  <button key={s} onClick={() => send(s)} className="chat-suggestion-btn">
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* Indicateur de frappe */}
            {isTyping && (
              <div className="chat-typing">
                <div className="chat-avatar-small">
                  <RobotIcon small purple />
                </div>
                <div className="chat-typing-bubble">
                  {[0, 0.15, 0.3].map((delay, i) => (
                    <span key={i} className="chat-typing-dot" style={{ animationDelay: `${delay}s` }} />
                  ))}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="chat-input-row">
            <input
              value={inputVal}
              onChange={e => setInputVal(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !isTyping && send()}
              placeholder="Posez votre question..."
              className="chat-input"
              disabled={isTyping}
            />
            <button onClick={() => send()} aria-label="Envoyer" className="chat-send-btn" disabled={isTyping}>
              <SendIcon />
            </button>
          </div>
        </div>
      )}
    </>
  )
}

function ChatIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
      stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    >
    </svg>
  )
}

function XIcon({ small }) {
  const s = small ? 14 : 20
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
    >
      <line x1="18" y1="6" x2="6" y2="18"/>
      <line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  )
}

function RobotIcon({ small, purple }) {
  const s = small ? 29 : 49
  const c = purple ? '#C00000' : '#fff'
  return (
    <svg width={s} height={s} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="50" cy="58" rx="28" ry="24" fill={c} />
      <line x1="50" y1="34" x2="50" y2="82" stroke={purple ? '#fff' : '#8B0000'} strokeWidth="2.5" />
      <circle cx="38" cy="52" r="4" fill={purple ? '#fff' : '#8B0000'} />
      <circle cx="62" cy="52" r="4" fill={purple ? '#fff' : '#8B0000'} />
      <circle cx="37" cy="65" r="4" fill={purple ? '#fff' : '#8B0000'} />
      <circle cx="63" cy="65" r="4" fill={purple ? '#fff' : '#8B0000'} />
      <circle cx="50" cy="30" r="12" fill={purple ? '#555' : '#222'} />
      <circle cx="45" cy="28" r="3" fill="white" />
      <circle cx="55" cy="28" r="3" fill="white" />
      <line x1="45" y1="19" x2="38" y2="10" stroke={purple ? '#555' : '#222'} strokeWidth="2" strokeLinecap="round" />
      <line x1="55" y1="19" x2="62" y2="10" stroke={purple ? '#555' : '#222'} strokeWidth="2" strokeLinecap="round" />
      <circle cx="38" cy="9" r="2.5" fill={purple ? '#555' : '#222'} />
      <circle cx="62" cy="9" r="2.5" fill={purple ? '#555' : '#222'} />
    </svg>
  )
}

function SendIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
    >
      <line x1="22" y1="2" x2="11" y2="13"/>
      <polygon points="22 2 15 22 11 13 2 9 22 2"/>
    </svg>
  )
}