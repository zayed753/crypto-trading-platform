'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    MessageCircle,
    Send,
    User,
    Clock,
    CheckCircle,
    XCircle,
    Loader2,
    Search,
    Filter,
    MoreVertical
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth.store'
import { useChatStore, ChatMessage, ChatConversation } from '@/stores/chat.store'
import { chatApi, WS_URL } from '@/lib/api'
import { io, Socket } from 'socket.io-client'

export default function AdminChatInbox() {
    const { user, accessToken } = useAuthStore()
    const [conversations, setConversations] = useState<ChatConversation[]>([])
    const [activeConversation, setActiveConversation] = useState<ChatConversation | null>(null)
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [newMessage, setNewMessage] = useState('')
    const [loading, setLoading] = useState(true)
    const [loadingMessages, setLoadingMessages] = useState(false)
    const [filter, setFilter] = useState<'all' | 'open' | 'pending' | 'closed'>('open')
    const [search, setSearch] = useState('')
    const [socket, setSocket] = useState<Socket | null>(null)
    const messagesEndRef = useRef<HTMLDivElement>(null)

    // Connect to WebSocket
    useEffect(() => {
        if (accessToken) {
            const newSocket = io(`${WS_URL}/chat`, {
                auth: { token: accessToken },
                transports: ['websocket', 'polling'],
            })

            newSocket.on('new_message', (message: ChatMessage) => {
                if (activeConversation && message.conversation_id === activeConversation.id) {
                    setMessages(prev => [...prev, message])
                }
                // Update conversation list
                loadConversations()
            })

            setSocket(newSocket)
            return () => { newSocket.disconnect() }
        }
    }, [accessToken])

    // Load conversations
    useEffect(() => {
        loadConversations()
    }, [accessToken, filter])

    // Scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const loadConversations = async () => {
        if (!accessToken) return
        setLoading(true)
        try {
            const data = await chatApi.getOpenConversations(accessToken)
            let filtered = data
            if (filter !== 'all') {
                filtered = data.filter((c: ChatConversation) => c.status === filter)
            }
            if (search) {
                filtered = filtered.filter((c: ChatConversation) =>
                    c.subject?.toLowerCase().includes(search.toLowerCase()) ||
                    c.client?.email?.toLowerCase().includes(search.toLowerCase()) ||
                    c.client?.first_name?.toLowerCase().includes(search.toLowerCase())
                )
            }
            setConversations(filtered)
        } catch (e) {
            console.error('Failed to load conversations:', e)
        } finally {
            setLoading(false)
        }
    }

    const loadMessages = async (conversationId: string) => {
        if (!accessToken) return
        setLoadingMessages(true)
        try {
            const data = await chatApi.getMessages(accessToken, conversationId)
            setMessages(data)
            socket?.emit('join_conversation', { conversationId })
        } catch (e) {
            console.error('Failed to load messages:', e)
        } finally {
            setLoadingMessages(false)
        }
    }

    const openConversation = async (conv: ChatConversation) => {
        setActiveConversation(conv)
        await loadMessages(conv.id)
    }

    const handleSendMessage = async () => {
        if (!newMessage.trim() || !accessToken || !activeConversation) return

        const content = newMessage.trim()
        setNewMessage('')

        try {
            const message = await chatApi.sendMessage(accessToken, activeConversation.id, content)
            setMessages(prev => [...prev, message])
        } catch (e) {
            console.error('Failed to send message:', e)
            setNewMessage(content)
        }
    }

    const handleAssignToMe = async () => {
        if (!accessToken || !activeConversation || !user) return
        try {
            await chatApi.assignConversation(accessToken, activeConversation.id, user.id)
            setActiveConversation({ ...activeConversation, assigned_to: user.id })
            loadConversations()
        } catch (e) {
            console.error('Failed to assign conversation:', e)
        }
    }

    const handleCloseConversation = async () => {
        if (!accessToken || !activeConversation) return
        try {
            await chatApi.closeConversation(accessToken, activeConversation.id)
            setActiveConversation(null)
            setMessages([])
            loadConversations()
        } catch (e) {
            console.error('Failed to close conversation:', e)
        }
    }

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSendMessage()
        }
    }

    const formatTime = (dateString: string) => {
        const date = new Date(dateString)
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }

    const formatDate = (dateString: string) => {
        const date = new Date(dateString)
        const now = new Date()
        const diff = now.getTime() - date.getTime()
        const minutes = Math.floor(diff / (1000 * 60))
        const hours = Math.floor(diff / (1000 * 60 * 60))
        const days = Math.floor(diff / (1000 * 60 * 60 * 24))

        if (minutes < 1) return 'Just now'
        if (minutes < 60) return `${minutes}m ago`
        if (hours < 24) return `${hours}h ago`
        if (days < 7) return `${days}d ago`
        return date.toLocaleDateString()
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'open': return 'bg-success-500/20 text-success-400'
            case 'pending': return 'bg-warning-500/20 text-warning-400'
            case 'closed': return 'bg-dark-600 text-dark-400'
            default: return 'bg-dark-600 text-dark-400'
        }
    }

    return (
        <div className="h-[calc(100vh-120px)] flex gap-4">
            {/* Conversations List */}
            <div className="w-96 bg-dark-900 rounded-2xl border border-dark-700/50 flex flex-col overflow-hidden">
                {/* Header */}
                <div className="p-4 border-b border-dark-700/50">
                    <h2 className="text-xl font-bold mb-4">Chat Inbox</h2>

                    {/* Search */}
                    <div className="relative mb-3">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search conversations..."
                            className="w-full bg-dark-800 border border-dark-600 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-primary-500"
                        />
                    </div>

                    {/* Filter */}
                    <div className="flex gap-2">
                        {(['all', 'open', 'pending', 'closed'] as const).map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filter === f
                                    ? 'bg-primary-500 text-white'
                                    : 'bg-dark-800 text-dark-400 hover:text-white'
                                    }`}
                            >
                                {f.charAt(0).toUpperCase() + f.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Conversations */}
                <div className="flex-1 overflow-y-auto">
                    {loading ? (
                        <div className="flex items-center justify-center h-32">
                            <Loader2 className="w-6 h-6 text-primary-500 animate-spin" />
                        </div>
                    ) : conversations.length === 0 ? (
                        <div className="text-center py-12 text-dark-400">
                            <MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                            <p>No conversations found</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-dark-700/50">
                            {conversations.map((conv) => (
                                <button
                                    key={conv.id}
                                    onClick={() => openConversation(conv)}
                                    className={`w-full p-4 text-left hover:bg-dark-800 transition-colors ${activeConversation?.id === conv.id ? 'bg-dark-800' : ''
                                        }`}
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="w-10 h-10 bg-primary-500/20 rounded-full flex items-center justify-center text-primary-400 font-semibold text-sm flex-shrink-0">
                                            {conv.client?.first_name?.[0] || 'C'}{conv.client?.last_name?.[0] || ''}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="font-medium text-white truncate">
                                                    {conv.client?.first_name} {conv.client?.last_name}
                                                </span>
                                                <span className="text-xs text-dark-400">
                                                    {formatDate(conv.last_message_at)}
                                                </span>
                                            </div>
                                            <p className="text-sm text-dark-400 truncate mb-1">
                                                {conv.subject || 'Support Request'}
                                            </p>
                                            <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(conv.status)}`}>
                                                {conv.status}
                                            </span>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 bg-dark-900 rounded-2xl border border-dark-700/50 flex flex-col overflow-hidden">
                {activeConversation ? (
                    <>
                        {/* Chat Header */}
                        <div className="p-4 border-b border-dark-700/50 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-primary-500/20 rounded-full flex items-center justify-center text-primary-400 font-semibold">
                                    {activeConversation.client?.first_name?.[0] || 'C'}
                                    {activeConversation.client?.last_name?.[0] || ''}
                                </div>
                                <div>
                                    <h3 className="font-semibold">
                                        {activeConversation.client?.first_name} {activeConversation.client?.last_name}
                                    </h3>
                                    <p className="text-sm text-dark-400">{activeConversation.client?.email}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                {!activeConversation.assigned_to && (
                                    <button
                                        onClick={handleAssignToMe}
                                        className="px-4 py-2 bg-primary-500 hover:bg-primary-600 rounded-lg text-sm font-medium transition-colors"
                                    >
                                        Assign to me
                                    </button>
                                )}
                                {activeConversation.status !== 'closed' && (
                                    <button
                                        onClick={handleCloseConversation}
                                        className="px-4 py-2 bg-dark-700 hover:bg-dark-600 rounded-lg text-sm font-medium transition-colors"
                                    >
                                        Close
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                            {loadingMessages ? (
                                <div className="flex items-center justify-center h-32">
                                    <Loader2 className="w-6 h-6 text-primary-500 animate-spin" />
                                </div>
                            ) : messages.length === 0 ? (
                                <div className="text-center py-12 text-dark-400">
                                    <p>No messages yet</p>
                                </div>
                            ) : (
                                messages.map((msg) => {
                                    const isOwnMessage = msg.sender_id === user?.id
                                    const isClient = msg.sender_role === 'client'
                                    return (
                                        <div
                                            key={msg.id}
                                            className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                                        >
                                            <div className={`max-w-[60%] ${isOwnMessage ? 'order-2' : 'order-1'}`}>
                                                <div
                                                    className={`px-4 py-3 rounded-2xl ${isOwnMessage
                                                        ? 'bg-primary-500 text-white rounded-br-md'
                                                        : isClient
                                                            ? 'bg-dark-700 text-white rounded-bl-md'
                                                            : 'bg-accent-500 text-white rounded-bl-md'
                                                        }`}
                                                >
                                                    {!isOwnMessage && (
                                                        <p className="text-xs font-medium mb-1 opacity-75">
                                                            {isClient ? 'Client' : 'Staff'}
                                                        </p>
                                                    )}
                                                    <p>{msg.content}</p>
                                                </div>
                                                <p className={`text-xs text-dark-400 mt-1 ${isOwnMessage ? 'text-right' : ''}`}>
                                                    {formatTime(msg.created_at)}
                                                </p>
                                            </div>
                                        </div>
                                    )
                                })
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input */}
                        {activeConversation.status !== 'closed' && (
                            <div className="p-4 border-t border-dark-700/50">
                                <div className="flex gap-3">
                                    <input
                                        type="text"
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        onKeyDown={handleKeyPress}
                                        placeholder="Type a message..."
                                        className="flex-1 bg-dark-800 border border-dark-600 rounded-xl px-4 py-3 focus:outline-none focus:border-primary-500"
                                    />
                                    <button
                                        onClick={handleSendMessage}
                                        disabled={!newMessage.trim()}
                                        className="px-6 py-3 bg-primary-500 hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl flex items-center gap-2 font-medium transition-colors"
                                    >
                                        <Send className="w-4 h-4" />
                                        Send
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="flex-1 flex items-center justify-center text-dark-400">
                        <div className="text-center">
                            <MessageCircle className="w-16 h-16 mx-auto mb-4 opacity-50" />
                            <h3 className="text-xl font-semibold mb-2">Select a conversation</h3>
                            <p>Choose a conversation from the list to start chatting</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
