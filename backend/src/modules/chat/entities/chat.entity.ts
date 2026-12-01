// Chat message entity
export interface ChatMessage {
    id: string;
    conversation_id: string;
    sender_id: string;
    sender_role: 'client' | 'employee' | 'admin' | 'agent';
    content: string;
    is_read: boolean;
    created_at: Date;
}

// Chat conversation entity
export interface ChatConversation {
    id: string;
    client_id: string;
    assigned_to?: string; // Employee ID
    status: 'open' | 'closed' | 'pending';
    subject?: string;
    last_message_at: Date;
    created_at: Date;
    client?: {
        first_name: string;
        last_name: string;
        email: string;
    };
    assignee?: {
        first_name: string;
        last_name: string;
    };
    unread_count?: number;
}
