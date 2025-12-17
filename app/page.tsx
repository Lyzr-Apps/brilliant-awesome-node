'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { FiMenu, FiX, FiSend, FiCopy, FiTrash2, FiPlus, FiSearch } from 'react-icons/fi'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'

const AGENT_ID = '694299e93cc5fbe223aff3ed'
const RAG_ID = '694299dd614e37dd3ea60e19'

interface Message {
  id: string
  type: 'user' | 'agent'
  content: string
  timestamp: Date
  conversationId: string
}

interface Conversation {
  id: string
  title: string
  timestamp: Date
  preview: string
  messages: Message[]
}

const SAMPLE_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-1',
    title: 'Company Policy Questions',
    timestamp: new Date(Date.now() - 86400000),
    preview: 'Asked about remote work policies and employee benefits...',
    messages: [
      {
        id: 'msg-1',
        type: 'user',
        content: 'What are the remote work policies in the company?',
        timestamp: new Date(Date.now() - 86400000),
        conversationId: 'conv-1'
      },
      {
        id: 'msg-2',
        type: 'agent',
        content: 'Based on the company policies document, employees are allowed to work remotely up to 2 days per week with manager approval. The policy was updated in Q3 2024.',
        timestamp: new Date(Date.now() - 86380000),
        conversationId: 'conv-1'
      }
    ]
  },
  {
    id: 'conv-2',
    title: 'Product Documentation',
    timestamp: new Date(Date.now() - 172800000),
    preview: 'Explored API endpoints and integration guides...',
    messages: [
      {
        id: 'msg-3',
        type: 'user',
        content: 'How do I integrate the API with my application?',
        timestamp: new Date(Date.now() - 172800000),
        conversationId: 'conv-2'
      },
      {
        id: 'msg-4',
        type: 'agent',
        content: 'The API integration involves three main steps: authentication with API keys, endpoint configuration, and webhook setup. Detailed code examples are available in the developer guide.',
        timestamp: new Date(Date.now() - 172780000),
        conversationId: 'conv-2'
      }
    ]
  },
  {
    id: 'conv-3',
    title: 'Training Materials',
    timestamp: new Date(Date.now() - 259200000),
    preview: 'Reviewed onboarding documentation and training modules...',
    messages: [
      {
        id: 'msg-5',
        type: 'user',
        content: 'What are the required training modules for new hires?',
        timestamp: new Date(Date.now() - 259200000),
        conversationId: 'conv-3'
      },
      {
        id: 'msg-6',
        type: 'agent',
        content: 'New hires must complete: 1) Company Culture & Values (2 hours), 2) Safety & Compliance (3 hours), 3) Role-Specific Training (varies), 4) Systems & Tools (1 hour). All modules are available on the learning platform.',
        timestamp: new Date(Date.now() - 259180000),
        conversationId: 'conv-3'
      }
    ]
  }
]

const STARTER_QUESTIONS = [
  'What key information is in the documents?',
  'Can you summarize the main points?',
  'What are the important policies?',
  'Where can I find specific information?'
]

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 p-3">
      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
    </div>
  )
}

function ChatMessage({
  message,
  onCopy
}: {
  message: Message
  onCopy: (text: string) => void
}) {
  const isUser = message.type === 'user'

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className="flex flex-col max-w-[70%] gap-2">
        <div
          className={`px-4 py-2 rounded-lg break-words ${
            isUser
              ? 'bg-blue-500 text-white rounded-br-none'
              : 'bg-slate-100 text-slate-900 rounded-bl-none'
          }`}
        >
          <p className="text-sm leading-relaxed">{message.content}</p>
        </div>
        <div className="flex items-center gap-2 px-2">
          <span className={`text-xs ${isUser ? 'text-slate-500' : 'text-slate-500'}`}>
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
          {!isUser && (
            <button
              onClick={() => onCopy(message.content)}
              className="text-slate-400 hover:text-slate-600 transition-colors"
              aria-label="Copy message"
            >
              <FiCopy size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function ConversationCard({
  conversation,
  onSelect,
  onDelete
}: {
  conversation: Conversation
  onSelect: () => void
  onDelete: () => void
}) {
  const [isHovering, setIsHovering] = useState(false)

  return (
    <div
      onClick={onSelect}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      className="p-3 hover:bg-slate-100 cursor-pointer rounded-lg transition-colors border border-transparent hover:border-slate-200"
    >
      <div className="flex justify-between items-start gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-slate-900 text-sm truncate">{conversation.title}</h3>
          <p className="text-xs text-slate-500 mt-1 truncate">{conversation.preview}</p>
          <span className="text-xs text-slate-400 mt-1 block">
            {conversation.timestamp.toLocaleDateString()}
          </span>
        </div>
        {isHovering && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              onDelete()
            }}
            className="text-slate-400 hover:text-red-500 transition-colors flex-shrink-0"
            aria-label="Delete conversation"
          >
            <FiTrash2 size={16} />
          </button>
        )}
      </div>
    </div>
  )
}

export default function HomePage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [conversations, setConversations] = useState<Conversation[]>(SAMPLE_CONVERSATIONS)
  const [searchQuery, setSearchQuery] = useState('')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = useCallback(() => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, 100)
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  const filteredConversations = conversations.filter(
    (conv) =>
      conv.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conv.preview.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleNewChat = () => {
    setCurrentConversation(null)
    setMessages([])
    setInputValue('')
    setSidebarOpen(false)
  }

  const handleSelectConversation = (conversation: Conversation) => {
    setCurrentConversation(conversation)
    setMessages(conversation.messages)
    setSidebarOpen(false)
  }

  const handleDeleteConversation = (id: string) => {
    setConversations(conversations.filter((c) => c.id !== id))
    if (currentConversation?.id === id) {
      handleNewChat()
    }
  }

  const handleCopyMessage = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(text)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return

    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      type: 'user',
      content: inputValue,
      timestamp: new Date(),
      conversationId: currentConversation?.id || `conv-${Date.now()}`
    }

    setMessages((prev) => [...prev, userMessage])
    setInputValue('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agent_id: AGENT_ID,
          rag_id: RAG_ID,
          message: inputValue,
          conversation_id: currentConversation?.id || `conv-${Date.now()}`
        })
      })

      const data = await response.json()

      if (data.success) {
        let agentResponse = data.response

        // Parse JSON if it's a string
        if (typeof agentResponse === 'string') {
          try {
            agentResponse = JSON.parse(agentResponse)
          } catch {
            // Keep as string if not JSON
          }
        }

        // Extract message content
        let messageContent = agentResponse
        if (typeof agentResponse === 'object') {
          messageContent = agentResponse.message || agentResponse.result || JSON.stringify(agentResponse)
        }

        const agentMessage: Message = {
          id: `msg-${Date.now()}`,
          type: 'agent',
          content: String(messageContent),
          timestamp: new Date(),
          conversationId: userMessage.conversationId
        }

        setMessages((prev) => [...prev, agentMessage])

        // Update or create conversation
        if (currentConversation) {
          const updated = conversations.map((c) =>
            c.id === currentConversation.id
              ? {
                  ...c,
                  messages: [...c.messages, userMessage, agentMessage],
                  timestamp: new Date()
                }
              : c
          )
          setConversations(updated)
        } else {
          const newConversation: Conversation = {
            id: userMessage.conversationId,
            title: inputValue.substring(0, 50),
            timestamp: new Date(),
            preview: inputValue.substring(0, 80) + '...',
            messages: [userMessage, agentMessage]
          }
          setConversations((prev) => [newConversation, ...prev])
          setCurrentConversation(newConversation)
        }
      }
    } catch (error) {
      console.error('Chat error:', error)
      const errorMessage: Message = {
        id: `msg-${Date.now()}`,
        type: 'agent',
        content: 'Sorry, there was an error processing your request. Please try again.',
        timestamp: new Date(),
        conversationId: userMessage.conversationId
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const showWelcome = messages.length === 0 && !currentConversation

  return (
    <div className="flex h-screen bg-white">
      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 w-64 bg-white border-r border-slate-200 z-40 transition-transform duration-300 flex flex-col ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } md:relative md:translate-x-0`}
      >
        {/* New Chat Button */}
        <div className="p-4 border-b border-slate-200">
          <Button
            onClick={handleNewChat}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white flex items-center gap-2"
          >
            <FiPlus size={18} />
            New Chat
          </Button>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-slate-200">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
            <Input
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 text-sm"
            />
          </div>
        </div>

        {/* Conversations List */}
        <ScrollArea className="flex-1">
          <div className="p-4 space-y-2">
            {filteredConversations.length > 0 ? (
              filteredConversations.map((conv) => (
                <ConversationCard
                  key={conv.id}
                  conversation={conv}
                  onSelect={() => handleSelectConversation(conv)}
                  onDelete={() => handleDeleteConversation(conv.id)}
                />
              ))
            ) : (
              <p className="text-sm text-slate-500 text-center py-8">No conversations found</p>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="border-b border-slate-200 bg-white px-4 py-3 flex items-center justify-between md:justify-center">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden text-slate-600 hover:text-slate-900"
            aria-label="Toggle sidebar"
          >
            {sidebarOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
          <h1 className="text-xl font-semibold text-slate-900">PDF Knowledge Base</h1>
          <div className="w-6" />
        </div>

        {/* Chat Messages */}
        <ScrollArea className="flex-1 p-4">
          <div className="max-w-2xl mx-auto w-full">
            {showWelcome ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-8">
                <div>
                  <h2 className="text-3xl font-bold text-slate-900 mb-2">Welcome to PDF Knowledge Base</h2>
                  <p className="text-slate-600">Ask questions about your documents and get instant answers</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-xl">
                  {STARTER_QUESTIONS.map((question, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setInputValue(question)
                      }}
                      className="p-4 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-left text-sm text-slate-700 transition-colors hover:border-blue-300"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((message) => (
                  <ChatMessage
                    key={message.id}
                    message={message}
                    onCopy={handleCopyMessage}
                  />
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-slate-100 text-slate-900 rounded-lg rounded-bl-none">
                      <TypingIndicator />
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Input Area */}
        <div className="border-t border-slate-200 bg-white p-4">
          <div className="max-w-2xl mx-auto w-full">
            <div className="flex gap-3">
              <textarea
                value={inputValue}
                onChange={(e) => {
                  if (e.target.value.length <= 500) {
                    setInputValue(e.target.value)
                  }
                }}
                onKeyPress={handleKeyPress}
                placeholder="Ask a question about your documents..."
                disabled={isLoading}
                className="flex-1 p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm"
                style={{ minHeight: '44px', maxHeight: '120px' }}
                rows={1}
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || isLoading}
                className="bg-blue-500 hover:bg-blue-600 disabled:bg-slate-300 text-white p-3 rounded-lg transition-colors flex items-center justify-center"
                aria-label="Send message"
              >
                <FiSend size={20} />
              </button>
            </div>
            <div className="flex justify-between items-center mt-2">
              <span className="text-xs text-slate-500">{inputValue.length}/500 characters</span>
              {inputValue.length > 500 && (
                <span className="text-xs text-red-500">Message exceeds 500 character limit</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
