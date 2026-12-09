import { apiFetch } from './client'

export interface ChatMessage {
  id: number
  senderId: number
  body: string
  createdAt: string
}

export interface ConversationSummary {
  id: number
  role: 'BUYER' | 'SELLER'
  vehicleId: number
  vehicleTitle: string
  vehicleStatus: string
  photoUrl: string | null
  otherName: string
  lastMessage: string
  lastMessageAt: string
  unread: number
}

export interface ConversationDetail {
  id: number
  role: 'BUYER' | 'SELLER'
  vehicleId: number
  vehicleTitle: string
  vehicleStatus: string
  photoUrl: string | null
  otherId: number
  otherName: string
  messages: ChatMessage[]
  canSend: boolean
  blockedByMe: boolean
}

export function startConversation(vehicleId: number, body: string) {
  return apiFetch<{ conversationId: number }>(`/api/vehicles/${vehicleId}/messages`, {
    method: 'POST',
    body: JSON.stringify({ body }),
  })
}

export function fetchConversations() {
  return apiFetch<ConversationSummary[]>('/api/conversations')
}

export function fetchConversation(id: string) {
  return apiFetch<ConversationDetail>(`/api/conversations/${id}`)
}

export function sendMessage(id: string, body: string) {
  return apiFetch<ChatMessage>(`/api/conversations/${id}/messages`, {
    method: 'POST',
    body: JSON.stringify({ body }),
  })
}

export function markRead(id: string) {
  return apiFetch<void>(`/api/conversations/${id}/read`, { method: 'POST' })
}

export function fetchUnread() {
  return apiFetch<{ count: number }>('/api/me/unread')
}

export function blockUser(userId: number) {
  return apiFetch<void>(`/api/me/blocks/${userId}`, { method: 'PUT' })
}

export function unblockUser(userId: number) {
  return apiFetch<void>(`/api/me/blocks/${userId}`, { method: 'DELETE' })
}