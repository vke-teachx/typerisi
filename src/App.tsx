import { useState, useEffect } from 'react'
import TerminalChat from './components/TerminalChat'
import { supabase } from './lib/supabase'
import { hashPassword, verifyPassword } from './lib/auth'
import type { ChatMessage } from './lib/supabase'
import './App.css'

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [username, setUsername] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [loading, setLoading] = useState(true)

  // Check for existing session on mount
  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (session) {
          setIsLoggedIn(true)
          setUsername(session.user.user_metadata.username)
        }
      } catch (error) {
        console.error('Error checking session:', error)
      } finally {
        setLoading(false)
      }
    }

    checkSession()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === 'SIGNED_IN' && session) {
          setIsLoggedIn(true)
          setUsername(session.user.user_metadata.username)
        } else if (event === 'SIGNED_OUT') {
          setIsLoggedIn(false)
          setUsername(null)
          setMessages([])
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  // Load chat messages when logged in
  useEffect(() => {
    if (isLoggedIn) {
      loadMessages()

      // Subscribe to new messages
      const subscription = supabase
        .channel('chat_messages')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'chat_messages'
          },
          (payload) => {
            setMessages(prev => [...prev, payload.new as ChatMessage])
          }
        )
        .subscribe()

      return () => {
        subscription.unsubscribe()
      }
    }
  }, [isLoggedIn])

  const loadMessages = async () => {
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .order('created_at', { ascending: true })
        .limit(100)

      if (error) throw error
      setMessages(data || [])
    } catch (error) {
      console.error('Error loading messages:', error)
    }
  }

  const handleLogin = async (username: string, password: string) => {
    try {
      // Get user from database
      const { data: users, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('username', username)
        .limit(1)

      if (userError) throw new Error('Database error occurred')

      if (!users || users.length === 0) {
        throw new Error('Invalid username or password')
      }

      const user = users[0]

      // Verify password
      const isValidPassword = await verifyPassword(password, user.password_hash)
      if (!isValidPassword) {
        throw new Error('Invalid username or password')
      }

      // Create session with user metadata
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: `${username}@terminal.chat`, // Using a dummy email
        password: password
      })

      if (signInError) {
        // If sign in fails, try to create a session by setting user metadata
        const { error: sessionError } = await supabase.auth.signInWithPassword({
          email: 'dummy@terminal.chat',
          password: 'dummy'
        })

        if (!sessionError) {
          // Update user metadata with our user info
          await supabase.auth.updateUser({
            data: {
              username: username,
              user_id: user.id
            }
          })
        }
      }

    } catch (error) {
      throw error
    }
  }

  const handleRegister = async (username: string, password: string, confirmPassword: string) => {
    try {
      // Validate passwords match
      if (password !== confirmPassword) {
        throw new Error('Passwords do not match')
      }

      // Validate password length
      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters long')
      }

      // Validate username
      if (username.length < 3) {
        throw new Error('Username must be at least 3 characters long')
      }

      // Check if username already exists
      const { data: existingUsers } = await supabase
        .from('users')
        .select('username')
        .eq('username', username)
        .limit(1)

      if (existingUsers && existingUsers.length > 0) {
        throw new Error('Username already exists')
      }

      // Hash password
      const passwordHash = await hashPassword(password)

      // Create user in database
      const { error: insertError } = await supabase
        .from('users')
        .insert({
          username,
          password_hash: passwordHash
        })

      if (insertError) {
        if (insertError.code === '23505') { // Unique constraint violation
          throw new Error('Username already exists')
        }
        throw new Error('Registration failed')
      }

      // Auto-login after successful registration
      await handleLogin(username, password)

    } catch (error) {
      throw error
    }
  }

  const handleSendMessage = async (message: string) => {
    if (!username) return

    try {
      const { error } = await supabase
        .from('chat_messages')
        .insert({
          username,
          message
        })

      if (error) throw error

      // Message will be added via real-time subscription

    } catch (error) {
      throw new Error('Failed to send message')
    }
  }


  if (loading) {
    return (
      <div style={{
        width: '100vw',
        height: '100vh',
        backgroundColor: '#000000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#00ff00',
        fontFamily: 'Courier New, monospace'
      }}>
        Loading...
      </div>
    )
  }

  return (
    <div className="app">
      <TerminalChat
        isLoggedIn={isLoggedIn}
        username={username}
        onLogin={handleLogin}
        onRegister={handleRegister}
        messages={messages}
        onSendMessage={handleSendMessage}
      />
    </div>
  )
}

export default App
