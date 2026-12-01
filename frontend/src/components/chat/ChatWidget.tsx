'use client'

import { useState, useEffect, useRef } from 'react'
import {
    MessageCircle,
    X,
    Send,
    Minimize2,
    Loader2,
    ChevronLeft
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth.store'
import { useChatStore, ChatMessage, ChatConversation } from '@/stores/chat.store'
import { chatApi, WS_URL } from '@/lib/api'

export default function ChatWidget() {
    const { user, accessToken } = useAuthStore()
    const {
        isOpen,
        isConnected,
        activeConversation,
        conversations,
        messages,
        unreadCount,
        isLoading,
        typingUsers,
        connect,
        disconnect,
        toggleChat,
        closeChat,
        setActiveConversation,
        setConversations,
        setMessages,
        setUnreadCount,
        setLoading,
        joinConversation,
        sendMessage: sendSocketMessage,
        setTyping,
    } = useChatStore()

    const [newMessage, setNewMessage] = useState('')
    const [view, setView] = useState<'list' | 'chat'>('list')
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)

    // Connect to WebSocket
    useEffect(() => {
        if (accessToken && user) {
            connect(accessToken, WS_URL)
            loadUnreadCount()
        }
        return () => disconnect()
    }, [accessToken, user])

    // Load conversations when chat opens
    useEffect(() => {
        if (isOpen && accessToken) {
            loadConversations()
        }
    }, [isOpen, accessToken])

    // Scroll to bottom when new messages arrive
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    // Focus input when entering chat view
    useEffect(() => {
        if (view === 'chat') {
            setTimeout(() => inputRef.current?.focus(), 100)
        }
    }, [view])

    const loadUnreadCount = async () => {
        if (!accessToken) return
        try {
            const { unread } = await chatApi.getUnreadCount(accessToken)
            setUnreadCount(unread)
        } catch (e) {
            console.error('Failed to load unread count:', e)
        }
    }

    const loadConversations = async () => {
        if (!accessToken) return
        setLoading(true)
        try {
            const data = await chatApi.getConversations(accessToken)
            setConversations(data)
        } catch (e) {
            console.error('Failed to load conversations:', e)
        } finally {
            setLoading(false)
        }
    }

    const loadMessages = async (conversationId: string) => {
        if (!accessToken) return
        setLoading(true)
        try {
            const data = await chatApi.getMessages(accessToken, conversationId)
            setMessages(data)
            joinConversation(conversationId)
        } catch (e) {
            console.error('Failed to load messages:', e)
        } finally {
            setLoading(false)
        }
    }

    const startNewConversation = async () => {
        if (!accessToken) return
        setLoading(true)
        try {
            const conversation = await chatApi.createConversation(accessToken, 'Support Request')
            setActiveConversation(conversation)
            setMessages([])
            joinConversation(conversation.id)
            setView('chat')
        } catch (e) {
            console.error('Failed to start conversation:', e)
        } finally {
            setLoading(false)
        }
    }

    const openConversation = async (conversation: ChatConversation) => {
        setActiveConversation(conversation)
        setView('chat')
        await loadMessages(conversation.id)
    }

    const handleSendMessage = async () => {
        if (!newMessage.trim() || !accessToken || !activeConversation) return

        const content = newMessage.trim()
        setNewMessage('')
        setTyping(false)

        try {
            // Send via API (also broadcasts via WebSocket)
            const message = await chatApi.sendMessage(accessToken, activeConversation.id, content)
            // Message will arrive via WebSocket, but add immediately for responsiveness
            setMessages([...messages, message])
        } catch (e) {
            console.error('Failed to send message:', e)
            setNewMessage(content) // Restore message on error
        }
    }

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSendMessage()
        }
    }

    const handleTyping = (value: string) => {
        setNewMessage(value)
        setTyping(value.length > 0)
    }

    const goBack = () => {
        setView('list')
        setActiveConversation(null)
        setMessages([])
    }

    const formatTime = (dateString: string) => {
        const date = new Date(dateString)
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }

    const formatDate = (dateString: string) => {
        const date = new Date(dateString)
        const now = new Date()
        const diff = now.getTime() - date.getTime()
        const days = Math.floor(diff / (1000 * 60 * 60 * 24))

        if (days === 0) return 'Today'
        if (days === 1) return 'Yesterday'
        if (days < 7) return date.toLocaleDateString([], { weekday: 'long' })
        return date.toLocaleDateString()
    }

    // Don't show for staff users (they use admin chat inbox)
    if (!user || ['super_admin', 'admin', 'employee'].includes(user.role)) {
        return null
    }

    return (
        <>
            {/* Chat Button */}
            <button
                onClick={toggleChat}
                className={`fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full shadow-lg transition-all duration-300 flex items-center justify-center ${isOpen
                    ? 'bg-dark-700 hover:bg-dark-600'
                    : 'bg-gradient-to-r from-primary-500 to-accent-500 hover:shadow-primary-500/25 hover:shadow-xl'
                    }`}
            >
                {isOpen ? (
                    <X className="w-6 h-6 text-white" />
                ) : (
                    <>
                        <MessageCircle className="w-6 h-6 text-white" />
                        {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-1 w-5 h-5 bg-danger-500 text-white text-xs rounded-full flex items-center justify-center font-medium">
                                {unreadCount > 9 ? '9+' : unreadCount}
                            </span>
                        )}
                    </>
                )}
            </button>

            {/* Chat Panel */}
            {isOpen && (
                <div className="fixed bottom-24 right-6 z-50 w-96 h-[500px] bg-dark-900 rounded-2xl shadow-2xl border border-dark-700/50 flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-primary-600 to-accent-600 p-4 flex items-center gap-3">
                        {view === 'chat' && (
                            <button onClick={goBack} className="text-white/80 hover:text-white">
                                <ChevronLeft className="w-5 h-5" />
                            </button>
                        )}
                        <div className="flex-1">
                            <h3 className="font-semibold text-white">
                                {view === 'list' ? 'Support Chat' : 'Live Chat'}
                            </h3>
                            <p className="text-xs text-white/70">
                                {isConnected ? (
                                    <span className="flex items-center gap-1">
                                        <span className="w-2 h-2 bg-success-400 rounded-full animate-pulse" />
                                        Online
                                    </span>
                                ) : (
                                    'Connecting...'
                                )}
                            </p>
                        </div>
                        <button onClick={closeChat} className="text-white/80 hover:text-white">
                            <Minimize2 className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-hidden">
                        {isLoading ? (
                            <div className="h-full flex items-center justify-center">
                                <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
                            </div>
                        ) : view === 'list' ? (
                            /* Conversations List */
                            <div className="h-full overflow-y-auto p-4 space-y-3">
                                {conversations.length === 0 ? (
                                    <div className="text-center py-8">
                                        <MessageCircle className="w-12 h-12 text-dark-500 mx-auto mb-3" />
                                        <p className="text-dark-400 mb-4">No conversations yet</p>
                                        <button
                                            onClick={startNewConversation}
                                            className="px-4 py-2 bg-primary-500 hover:bg-primary-600 rounded-lg text-white text-sm font-medium transition-colors"
                                        >
                                            Start a conversation
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        <button
                                            onClick={startNewConversation}
                                            className="w-full px-4 py-3 bg-primary-500/10 hover:bg-primary-500/20 border border-primary-500/30 rounded-xl text-primary-400 text-sm font-medium transition-colors"
                                        >
                                            + New Conversation
                                        </button>
                                        {conversations.map((conv) => (
                                            <button
                                                key={conv.id}
                                                onClick={() => openConversation(conv)}
                                                className="w-full p-3 bg-dark-800 hover:bg-dark-700 rounded-xl text-left transition-colors"
                                            >
                                                <div className="flex justify-between items-start mb-1">
                                                    <span className="font-medium text-white text-sm">
                                                        {conv.subject || 'Support Request'}
                                                    </span>
                                                    <span className={`text-xs px-2 py-0.5 rounded-full ${conv.status === 'open'
                                                        ? 'bg-success-500/20 text-success-400'
                                                        : conv.status === 'pending'
                                                            ? 'bg-warning-500/20 text-warning-400'
                                                            : 'bg-dark-600 text-dark-400'
                                                        }`}>
                                                        {conv.status}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-dark-400">
                                                    {formatDate(conv.last_message_at)}
                                                </p>
                                            </button>
                                        ))}
                                    </>
                                )}
                            </div>
                        ) : (
                            /* Messages View */
                            <div className="h-full flex flex-col">
                                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                    {messages.length === 0 ? (
                                        <div className="text-center py-8">
                                            <p className="text-dark-400 text-sm">
                                                Send a message to start the conversation
                                            </p>
                                        </div>
                                    ) : (
                                        messages.map((msg, idx) => {
                                            const isOwnMessage = msg.sender_id === user?.id
                                            return (
                                                <div
                                                    key={msg.id}
                                                    className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                                                >
                                                    <div
                                                        className={`max-w-[80%] px-4 py-2 rounded-2xl ${isOwnMessage
                                                            ? 'bg-primary-500 text-white rounded-br-md'
                                                            : 'bg-dark-700 text-white rounded-bl-md'
                                                            }`}
                                                    >
                                                        <p className="text-sm">{msg.content}</p>
                                                        <p className={`text-xs mt-1 ${isOwnMessage ? 'text-primary-200' : 'text-dark-400'}`}>
                                                            {formatTime(msg.created_at)}
                                                        </p>
                                                    </div>
                                                </div>
                                            )
                                        })
                                    )}
                                    {typingUsers.size > 0 && (
                                        <div className="flex justify-start">
                                            <div className="bg-dark-700 px-4 py-2 rounded-2xl rounded-bl-md">
                                                <div className="flex gap-1">
                                                    <span className="w-2 h-2 bg-dark-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                                    <span className="w-2 h-2 bg-dark-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                                    <span className="w-2 h-2 bg-dark-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                    <div ref={messagesEndRef} />
                                </div>

                                {/* Message Input */}
                                <div className="p-4 border-t border-dark-700/50">
                                    <div className="flex gap-2">
                                        <input
                                            ref={inputRef}
                                            type="text"
                                            value={newMessage}
                                            onChange={(e) => handleTyping(e.target.value)}
                                            onKeyDown={handleKeyPress}
                                            placeholder="Type a message..."
                                            className="flex-1 bg-dark-800 border border-dark-600 rounded-xl px-4 py-2 text-white placeholder-dark-400 focus:outline-none focus:border-primary-500 text-sm"
                                        />
                                        <button
                                            onClick={handleSendMessage}
                                            disabled={!newMessage.trim()}
                                            className="w-10 h-10 bg-primary-500 hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl flex items-center justify-center transition-colors"
                                        >
                                            <Send className="w-4 h-4 text-white" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </>
    )
}
