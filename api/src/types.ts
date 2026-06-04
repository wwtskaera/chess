export type MessageType = 'Create' | 'Join' | 'Play' | 'Error' | 'Move';

export interface WsMessage {
  type: MessageType;
  time?: string;
  code?: string;
  message?: string;
  username?: string;
}

export interface AuthenticatedSocket extends WebSocket {
  uid: string;
}
