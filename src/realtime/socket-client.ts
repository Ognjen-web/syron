/**
 * Socket.IO Client Configuration
 * Placeholder for real-time client connection
 */

import { io, Socket } from 'socket.io-client'
import type {
  ServerToClientEvents,
  ClientToServerEvents,
} from './socket-server'

type TypedSocket = Socket<ServerToClientEvents, ClientToServerEvents>

let socket: TypedSocket | null = null

/**
 * Get or create socket connection
 * Placeholder - not connected to a real server yet
 */
export function getSocket(): TypedSocket | null {
  // In production, connect to actual server:
  /*
  if (!socket) {
    socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || '', {
      autoConnect: false,
      transports: ['websocket', 'polling'],
    })
  }
  return socket
  */

  console.log('[Socket.IO] Client connection placeholder')
  return null
}

/**
 * Connect to socket server
 */
export function connectSocket(): void {
  const s = getSocket()
  if (s && !s.connected) {
    s.connect()
  }
}

/**
 * Disconnect from socket server
 */
export function disconnectSocket(): void {
  if (socket?.connected) {
    socket.disconnect()
  }
}

/**
 * Check if socket is connected
 */
export function isSocketConnected(): boolean {
  return socket?.connected ?? false
}

/**
 * Emit user message
 */
export function emitUserMessage(text: string, sessionId: string): void {
  const s = getSocket()
  if (s?.connected) {
    s.emit('user:message', { text, sessionId })
  }
}

/**
 * Start a session
 */
export function emitSessionStart(config: unknown): void {
  const s = getSocket()
  if (s?.connected) {
    s.emit('session:start', config)
  }
}

/**
 * End a session
 */
export function emitSessionEnd(sessionId: string): void {
  const s = getSocket()
  if (s?.connected) {
    s.emit('session:end', sessionId)
  }
}

// Export singleton
export { socket }
