import React, { useState, useRef, useEffect } from 'react'
import './TerminalChat.css'

interface TerminalChatProps {
  isLoggedIn: boolean
  username: string | null
  onLogin: (username: string, password: string) => Promise<void>
  onRegister: (username: string, password: string, confirmPassword: string) => Promise<void>
  messages: Array<{ username: string; message: string; created_at: string }>
  onSendMessage: (message: string) => Promise<void>
}

const TerminalChat: React.FC<TerminalChatProps> = ({
  isLoggedIn,
  username,
  onLogin,
  onRegister,
  messages,
  onSendMessage
}) => {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState<string[]>([])
  const [showInstructions, setShowInstructions] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Focus input when component mounts or user logs in
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus()
    }
  }, [isLoggedIn])

  // Show welcome instructions when not logged in
  useEffect(() => {
    if (!isLoggedIn) {
      setOutput([
        'Welcome to Terminal Chat',
        '',
        'Available commands:',
        'register <username> <password> <confirm_password> - Create a new account',
        'login <username> <password> - Login to your account',
        '',
        'Type a command and press Enter to execute.'
      ])
      setShowInstructions(true)
    } else {
      setShowInstructions(false)
    }
  }, [isLoggedIn])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!input.trim()) return

    const command = input.trim()
    setInput('')

    if (!isLoggedIn) {
      // Handle authentication commands
      const parts = command.split(' ')
      const cmd = parts[0].toLowerCase()

      if (cmd === 'register' && parts.length >= 4) {
        const [, username, password, ...confirmParts] = parts
        const confirmPassword = confirmParts.join(' ')

        try {
          await onRegister(username, password, confirmPassword)
          setOutput(prev => [...prev, `> ${command}`, 'Registration successful! You are now logged in.'])
        } catch (error) {
          setOutput(prev => [...prev, `> ${command}`, `Error: ${error instanceof Error ? error.message : 'Registration failed'}`])
        }
      } else if (cmd === 'login' && parts.length >= 3) {
        const [, username, password] = parts

        try {
          await onLogin(username, password)
          setOutput(prev => [...prev, `> ${command}`, `Login successful! Welcome back, ${username}.`])
        } catch (error) {
          setOutput(prev => [...prev, `> ${command}`, `Error: ${error instanceof Error ? error.message : 'Login failed'}`])
        }
      } else {
        setOutput(prev => [...prev, `> ${command}`, 'Invalid command. Use "register <username> <password> <confirm_password>" or "login <username> <password>"'])
      }
    } else {
      // Handle chat messages
      if (command) {
        try {
          await onSendMessage(command)
        } catch (error) {
          setOutput(prev => [...prev, `> ${command}`, `Error: ${error instanceof Error ? error.message : 'Failed to send message'}`])
        }
      }
    }
  }

  return (
    <div className="terminal-container">
      <div className="terminal-header">
        <div className="terminal-title">Terminal Chat</div>
        <div className="terminal-controls">
          <div className="control-button minimize"></div>
          <div className="control-button maximize"></div>
          <div className="control-button close"></div>
        </div>
      </div>

      <div className="terminal-body">
        <div className="terminal-output">
          {showInstructions && output.map((line, index) => (
            <div key={index} className="output-line">{line}</div>
          ))}

          {isLoggedIn && (
            <div className="chat-container">
              <div className="chat-header">
                <div className="output-line">Welcome to Terminal Chat, {username}!</div>
                <div className="output-line">Global chat - all connected users can see your messages</div>
              </div>

              <div className="chat-messages">
                {messages.map((msg) => (
                  <div key={msg.created_at} className="chat-message">
                    <span className="message-timestamp">
                      [{new Date(msg.created_at).toLocaleTimeString()}]
                    </span>
                    <span className="message-username">{msg.username}:</span>
                    <span className="message-text">{msg.message}</span>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            </div>
          )}
        </div>

        <div className="terminal-input-area">
          <form onSubmit={handleSubmit} className="input-form">
            <span className="prompt">{isLoggedIn ? `${username}@terminal:~$` : '>'}</span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="terminal-input"
            //   disabled={!isLoggedIn && showInstructions}
              placeholder={isLoggedIn ? "Type your message..." : "Enter command..."}
            />
          </form>
        </div>
      </div>
    </div>
  )
}

export default TerminalChat
