'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Send,
  Loader2,
  AlertCircle,
  RotateCcw,
  MessageSquare
} from 'lucide-react'

// ============================================================================
// TYPES
// ============================================================================

interface AgentResponse {
  status: 'success' | 'error'
  result?: {
    answer: string
    sources?: string[]
    confidence?: number
    related_topics?: string[]
  }
  message?: string
  metadata?: {
    agent_name: string
    timestamp: string
  }
}

interface ChatMessage {
  id: string
  type: 'user' | 'agent'
  content: string
  timestamp: Date
  response?: AgentResponse
  isLoading?: boolean
  error?: string
}

// ============================================================================
// CONSTANTS
// ============================================================================

const AGENT_ID = '6957a9a26363be71980ecd9b'

const SUGGESTED_TOPICS = [
  'Pricing',
  'Getting Started',
  'Account Help',
  'Features'
]

// ============================================================================
// COMPONENTS
// ============================================================================

// TypingIndicator Component
function TypingIndicator() {
  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-1">
        <div className="h-2 w-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
        <div className="h-2 w-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
        <div className="h-2 w-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
      <span className="text-xs text-gray-500">Agent is processing...</span>
    </div>
  )
}

// ChatBubble Component
function ChatBubble({ message }: { message: ChatMessage }) {
  const isUser = message.type === 'user'

  return (
    <div className={`flex gap-3 mb-4 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {!isUser && (
        <Avatar className="h-8 w-8 flex-shrink-0 mt-1">
          <AvatarFallback className="bg-blue-100">AI</AvatarFallback>
        </Avatar>
      )}

      <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className={`px-4 py-2 rounded-lg max-w-xs lg:max-w-md xl:max-w-lg break-words ${
            isUser
              ? 'bg-blue-600 text-white rounded-br-none'
              : 'bg-gray-100 text-gray-900 rounded-bl-none'
          }`}
        >
          {message.isLoading ? (
            <TypingIndicator />
          ) : message.error ? (
            <p className="text-sm text-red-600">{message.error}</p>
          ) : (
            <p className="text-sm">{message.content}</p>
          )}
        </div>

        <span className="text-xs text-gray-500 mt-1">
          {message.timestamp.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
          })}
        </span>

        {/* Agent Response Details */}
        {!isUser && message.response?.result && (
          <div className="mt-2 w-full">
            {/* Sources */}
            {message.response.result.sources && message.response.result.sources.length > 0 && (
              <div className="text-xs mt-2">
                <p className="font-semibold text-gray-700 mb-1">Sources:</p>
                <div className="flex flex-wrap gap-1">
                  {message.response.result.sources.map((source, idx) => (
                    <Badge key={idx} variant="secondary" className="text-xs">
                      {source}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Confidence Score */}
            {message.response.result.confidence !== undefined && (
              <div className="text-xs mt-2">
                <p className="text-gray-600">
                  Confidence: {(message.response.result.confidence * 100).toFixed(0)}%
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

// SuggestedTopics Component
function SuggestedTopics({
  topics,
  onTopicClick
}: {
  topics: string[]
  onTopicClick: (topic: string) => void
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {topics.map((topic) => (
        <Button
          key={topic}
          variant="outline"
          size="sm"
          onClick={() => onTopicClick(topic)}
          className="bg-white hover:bg-blue-50 border-gray-200"
        >
          {topic}
        </Button>
      ))}
    </div>
  )
}

// WelcomeSection Component
function WelcomeSection({ onTopicClick }: { onTopicClick: (topic: string) => void }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-96 px-4">
      <div className="mb-6">
        <MessageSquare className="h-12 w-12 text-blue-600 mx-auto" />
      </div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">How can I help you today?</h2>
      <p className="text-gray-500 text-center mb-6">
        Ask me anything about our services, pricing, features, or account.
      </p>
      <SuggestedTopics topics={SUGGESTED_TOPICS} onTopicClick={onTopicClick} />
    </div>
  )
}

// MessageInput Component
function MessageInput({
  onSend,
  isLoading
}: {
  onSend: (message: string) => void
  isLoading: boolean
}) {
  const [message, setMessage] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const handleSend = () => {
    if (message.trim()) {
      onSend(message)
      setMessage('')
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessage(e.target.value)
  }

  useEffect(() => {
    if (!isLoading && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isLoading])

  const charCount = message.length

  return (
    <div className="border-t border-gray-200 bg-white p-4">
      <div className="flex gap-2">
        <div className="flex-1">
          <Input
            ref={inputRef}
            value={message}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder="Type your question..."
            disabled={isLoading}
            maxLength={500}
            className="border-gray-300 focus:ring-blue-500 focus:border-blue-500"
          />
          {charCount > 180 && (
            <p className="text-xs text-orange-500 mt-1">
              {charCount}/500 characters
            </p>
          )}
        </div>
        <Button
          onClick={handleSend}
          disabled={!message.trim() || isLoading}
          className="bg-blue-600 hover:bg-blue-700 text-white"
          size="icon"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
        </Button>
      </div>
    </div>
  )
}

// ============================================================================
// MAIN PAGE COMPONENT
// ============================================================================

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Send message to agent
  const handleSendMessage = async (text: string) => {
    setError(null)

    // Add user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: text,
      timestamp: new Date()
    }

    setMessages((prev) => [...prev, userMessage])

    // Add loading message
    const loadingMessage: ChatMessage = {
      id: (Date.now() + 1).toString(),
      type: 'agent',
      content: '',
      timestamp: new Date(),
      isLoading: true
    }

    setMessages((prev) => [...prev, loadingMessage])
    setIsLoading(true)

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          agent_id: AGENT_ID
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get response from agent')
      }

      if (!data.success) {
        throw new Error(data.error || 'Agent returned an error')
      }

      const agentResponse: AgentResponse = data.response

      // Update loading message with actual response
      setMessages((prev) => {
        const updated = [...prev]
        const lastMsg = updated[updated.length - 1]
        if (lastMsg.isLoading) {
          lastMsg.isLoading = false
          lastMsg.content = agentResponse.result?.answer || agentResponse.message || 'No response received'
          lastMsg.response = agentResponse
        }
        return updated
      })
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to process message'
      setError(errorMsg)

      // Update loading message with error
      setMessages((prev) => {
        const updated = [...prev]
        const lastMsg = updated[updated.length - 1]
        if (lastMsg.isLoading) {
          lastMsg.isLoading = false
          lastMsg.error = errorMsg
          lastMsg.content = ''
        }
        return updated
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleRetry = () => {
    if (messages.length > 0) {
      const lastUserMessage = [...messages]
        .reverse()
        .find((m) => m.type === 'user')

      if (lastUserMessage) {
        // Remove last agent message (error)
        setMessages((prev) => prev.slice(0, -1))
        handleSendMessage(lastUserMessage.content)
      }
    }
  }

  const handleTopicClick = (topic: string) => {
    handleSendMessage(topic)
  }

  const showWelcome = messages.length === 0

  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Header */}
      <div className="border-b border-gray-200 bg-white px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Support Assistant</h1>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 bg-green-500 rounded-full"></div>
            <span className="text-sm text-gray-600">Online</span>
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="border-b border-gray-200 bg-red-50 px-6 py-3">
          <Alert className="border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">
              <div className="flex items-center justify-between">
                <span>{error}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRetry}
                  className="text-red-600 hover:text-red-700"
                >
                  <RotateCcw className="h-4 w-4 mr-1" />
                  Retry
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        </div>
      )}

      {/* Messages Area */}
      <ScrollArea ref={scrollRef} className="flex-1 px-6 py-4">
        {showWelcome ? (
          <WelcomeSection onTopicClick={handleTopicClick} />
        ) : (
          <div>
            {messages.map((message) => (
              <ChatBubble key={message.id} message={message} />
            ))}

            {/* Related Topics after agent response */}
            {messages.length > 1 && messages[messages.length - 1].type === 'agent' && !isLoading && (
              messages[messages.length - 1].response?.result?.related_topics &&
              messages[messages.length - 1].response?.result?.related_topics!.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-xs font-semibold text-gray-600 mb-2">Related topics:</p>
                  <SuggestedTopics
                    topics={messages[messages.length - 1].response!.result!.related_topics!}
                    onTopicClick={handleTopicClick}
                  />
                </div>
              )
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </ScrollArea>

      {/* Input Area */}
      <MessageInput onSend={handleSendMessage} isLoading={isLoading} />
    </div>
  )
}
