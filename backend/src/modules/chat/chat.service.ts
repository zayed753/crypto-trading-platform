import { Injectable, Inject, NotFoundException, ForbiddenException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../../database/database.module';
import { ChatMessage, ChatConversation } from './entities/chat.entity';
import { CreateConversationDto, SendMessageDto } from './dto/chat.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ChatService {
  constructor(
    @Inject(SUPABASE_CLIENT) private supabase: SupabaseClient,
  ) {}

  // Get or create conversation for client
  async getOrCreateConversation(clientId: string, dto?: CreateConversationDto): Promise<ChatConversation> {
    // Check for existing open conversation
    const { data: existing } = await this.supabase
      .from('chat_conversations')
      .select('*')
      .eq('client_id', clientId)
      .eq('status', 'open')
      .single();

    if (existing) return existing as ChatConversation;

    // Create new conversation
    const conversation = {
      id: uuidv4(),
      client_id: clientId,
      status: 'open',
      subject: dto?.subject || 'Support Request',
      last_message_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
    };

    const { data, error } = await this.supabase
      .from('chat_conversations')
      .insert(conversation)
      .select()
      .single();

    if (error) throw new Error(`Failed to create conversation: ${error.message}`);
    return data as ChatConversation;
  }

  // Get conversation by ID
  async getConversationById(conversationId: string): Promise<ChatConversation> {
    const { data, error } = await this.supabase
      .from('chat_conversations')
      .select('*')
      .eq('id', conversationId)
      .single();

    if (error || !data) throw new NotFoundException('Conversation not found');
    return data as ChatConversation;
  }

  // Get all conversations for a client
  async getClientConversations(clientId: string): Promise<ChatConversation[]> {
    const { data, error } = await this.supabase
      .from('chat_conversations')
      .select('*')
      .eq('client_id', clientId)
      .order('last_message_at', { ascending: false });

    if (error) throw new Error(`Failed to fetch conversations: ${error.message}`);
    return data as ChatConversation[];
  }

  // Get all open conversations (for employees/admins)
  async getOpenConversations(): Promise<ChatConversation[]> {
    const { data, error } = await this.supabase
      .from('chat_conversations')
      .select('*')
      .in('status', ['open', 'pending'])
      .order('last_message_at', { ascending: false });

    if (error) throw new Error(`Failed to fetch conversations: ${error.message}`);
    return data as ChatConversation[];
  }

  // Assign conversation to employee
  async assignConversation(conversationId: string, employeeId: string): Promise<ChatConversation> {
    const { data, error } = await this.supabase
      .from('chat_conversations')
      .update({ assigned_to: employeeId })
      .eq('id', conversationId)
      .select()
      .single();

    if (error) throw new Error(`Failed to assign conversation: ${error.message}`);
    return data as ChatConversation;
  }

  // Close conversation
  async closeConversation(conversationId: string): Promise<ChatConversation> {
    const { data, error } = await this.supabase
      .from('chat_conversations')
      .update({ status: 'closed' })
      .eq('id', conversationId)
      .select()
      .single();

    if (error) throw new Error(`Failed to close conversation: ${error.message}`);
    return data as ChatConversation;
  }

  // Send message
  async sendMessage(
    conversationId: string,
    senderId: string,
    senderRole: string,
    dto: SendMessageDto,
  ): Promise<ChatMessage> {
    const message = {
      id: uuidv4(),
      conversation_id: conversationId,
      sender_id: senderId,
      sender_role: senderRole,
      content: dto.content,
      is_read: false,
      created_at: new Date().toISOString(),
    };

    const { data, error } = await this.supabase
      .from('chat_messages')
      .insert(message)
      .select()
      .single();

    if (error) throw new Error(`Failed to send message: ${error.message}`);

    // Update conversation last_message_at
    await this.supabase
      .from('chat_conversations')
      .update({ last_message_at: new Date().toISOString() })
      .eq('id', conversationId);

    return data as ChatMessage;
  }

  // Get messages for conversation
  async getMessages(conversationId: string): Promise<ChatMessage[]> {
    const { data, error } = await this.supabase
      .from('chat_messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (error) throw new Error(`Failed to fetch messages: ${error.message}`);
    return data as ChatMessage[];
  }

  // Mark messages as read
  async markAsRead(conversationId: string, userId: string): Promise<void> {
    await this.supabase
      .from('chat_messages')
      .update({ is_read: true })
      .eq('conversation_id', conversationId)
      .neq('sender_id', userId);
  }

  // Get unread count for user
  async getUnreadCount(userId: string, isStaff: boolean): Promise<number> {
    let query = this.supabase
      .from('chat_messages')
      .select('id', { count: 'exact' })
      .eq('is_read', false)
      .neq('sender_id', userId);

    if (!isStaff) {
      // For clients, only count messages in their conversations
      const { data: convos } = await this.supabase
        .from('chat_conversations')
        .select('id')
        .eq('client_id', userId);
      
      if (convos && convos.length > 0) {
        query = query.in('conversation_id', convos.map(c => c.id));
      } else {
        return 0;
      }
    }

    const { count } = await query;
    return count || 0;
  }
}
