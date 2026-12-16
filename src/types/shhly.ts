export type RoomStatus = 'active' | 'expired';

export interface RoomInfo {
  id: string;
  slug: string;
  status: RoomStatus;
  created_at: string;
  expires_at: string;
}

export interface PublicParticipant {
  public_sender_id: string;
  display_name: string;
  avatar_key: string;
}

export interface OpenRoomResponse {
  room: RoomInfo;
  member: PublicParticipant;
  participant_token: string;
  realtime_jwt: string;
  server_now: string;
}

export type MessageDeliveryStatus = 'sending' | 'sent' | 'failed';

export interface ChatMessage {
  id: string;
  client_message_id: string;
  content: string;
  created_at: string;
  sender: PublicParticipant;
  status?: MessageDeliveryStatus;
  isSystem?: boolean;
}

export interface GetMessagesResponse {
  messages: ChatMessage[];
  has_more: boolean;
  server_now: string;
}

export interface SendMessageResponse {
  message: ChatMessage;
  duplicate?: boolean;
}

export type ConnectionState = 'connected' | 'reconnecting' | 'offline' | 'failed';

export type ExpiryUrgency =
  | 'normal'
  | 'soft-amber'
  | 'amber'
  | 'strong-warning'
  | 'expired';
