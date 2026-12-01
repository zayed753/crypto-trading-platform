import { create } from 'zustand'
import { io, Socket } from 'socket.io-client'

export interface ChatMessage {
    id: string
    conversation_id: string
    sender_id: string
    sender_role: string
    content: string
    is_read: boolean
    created_at: string
}

export interface ChatConversation {
    id: string
    client_id: string
    assigned_to?: string
    status: 'open' | 'closed' | 'pending'
    subject?: string
    last_message_at: string
    created_at: string
    client?: {
        first_name: string
        last_name: string
        email: string
    }
    unread_count?: number
}

interface ChatState {
    socket: Socket | null
    isConnected: boolean
    activeConversation: ChatConversation | null
    conversations: ChatConversation[]
    messages: ChatMessage[]
    unreadCount: number
    isOpen: boolean
    isLoading: boolean
    typingUsers: Set<string>

    // Actions
    connect: (token: string, wsUrl: string) => void
    disconnect: () => void
    setActiveConversation: (conversation: ChatConversation | null) => void
    setConversations: (conversations: ChatConversation[]) => void
    setMessages: (messages: ChatMessage[]) => void
    addMessage: (message: ChatMessage) => void
    setUnreadCount: (count: number) => void
    toggleChat: () => void
    openChat: () => void
    closeChat: () => void
    setLoading: (loading: boolean) => void
    joinConversation: (conversationId: string) => void
    sendMessage: (content: string) => void
    setTyping: (isTyping: boolean) => void
}

export const useChatStore = create<ChatState>((set, get) => ({
    socket: null,
    isConnected: false,
    activeConversation: null,
    conversations: [],
    messages: [],
    unreadCount: 0,
    isOpen: false,
    isLoading: false,
    typingUsers: new Set(),

    connect: (token: string, wsUrl: string) => {
        const existingSocket = get().socket
        if (existingSocket?.connected) return

        const socket = io(`${wsUrl}/chat`, {
            auth: { token },
            transports: ['websocket', 'polling'],
        })

        socket.on('connect', () => {
            set({ isConnected: true })
        })

        socket.on('disconnect', () => {
            set({ isConnected: false })
        })

        socket.on('new_message', (message: ChatMessage) => {
            const { activeConversation, messages } = get()
            if (activeConversation && message.conversation_id === activeConversation.id) {
                set({ messages: [...messages, message] })
            }
        })

        socket.on('message_notification', ({ conversationId, message }: { conversationId: string; message: ChatMessage }) => {
            const currentCount = get().unreadCount
            set({ unreadCount: currentCount + 1 })
        })

        socket.on('user_typing', ({ userId, isTyping }: { userId: string; isTyping: boolean }) => {
            const typingUsers = new Set(get().typingUsers)
            if (isTyping) {
                typingUsers.add(userId)
            } else {
                typingUsers.delete(userId)
            }
            set({ typingUsers })
        })

        set({ socket })
    },

    disconnect: () => {
        const socket = get().socket
        if (socket) {
            socket.disconnect()
            set({ socket: null, isConnected: false })
        }
    },

    setActiveConversation: (conversation) => set({ activeConversation: conversation }),
    setConversations: (conversations) => set({ conversations }),
    setMessages: (messages) => set({ messages }),
    addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
    setUnreadCount: (count) => set({ unreadCount: count }),
    toggleChat: () => set((state) => ({ isOpen: !state.isOpen })),
    openChat: () => set({ isOpen: true }),
    closeChat: () => set({ isOpen: false }),
    setLoading: (loading) => set({ isLoading: loading }),

    joinConversation: (conversationId: string) => {
        const socket = get().socket
        if (socket) {
            socket.emit('join_conversation', { conversationId })
        }
    },

    sendMessage: (content: string) => {
        const { socket, activeConversation } = get()
        if (socket && activeConversation) {
            socket.emit('send_message', {
                conversationId: activeConversation.id,
                content,
            })
        }
    },

    setTyping: (isTyping: boolean) => {
        const { socket, activeConversation } = get()
        if (socket && activeConversation) {
            socket.emit('typing', {
                conversationId: activeConversation.id,
                isTyping,
            })
        }
    },
}))
