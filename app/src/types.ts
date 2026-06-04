export type Side = 'White' | 'Black';
export type PlayerSide = Side | null;
export type TurnColor = 'W' | 'B';

export type MessageType = 'Create' | 'Join' | 'Play' | 'Error' | 'Move';

export interface WsMessage {
  type: MessageType;
  time?: string;
  code?: string;
  message?: string;
  username?: string;
}

export interface AlertOptions {
  timer: number;
  title: string;
}

export type Board = string[][];
