import { create } from 'zustand'
import type { ChatMessage } from '@/types'
import { createSessionState } from './sessionStore'

interface ChatState {
    messages: ChatMessage[]
    isLoading: boolean
    error: string | null
    sessionId: number | null

    addMessage: (message: ChatMessage) => void
    updateLastMessage: (content: string) => void
    setSessionId: (sessionId: number | null) => void
    setLoading: (loading: boolean) => void
    setError: (error: string | null) => void
    clear: () => void
    restoreSession: (messages: ChatMessage[], sessionId: number) => void
}

export const useChatStore = create<ChatState>((set) => ({
    ...createSessionState<ChatMessage>(),
    sessionId: null,

    addMessage: (message) => set((state) => ({
        messages: [...state.messages, message]
    })),

    updateLastMessage: (content) => set((state) => ({
        messages: state.messages.map((msg, idx) =>
            idx === state.messages.length - 1 ? { ...msg, content } : msg
        )
    })),

    setSessionId: (sessionId) => set({ sessionId }),
    setLoading: (loading) => set({ isLoading: loading }),
    setError: (error) => set({ error }),
    clear: () => set({ messages: [], isLoading: false, error: null, sessionId: null }),
    restoreSession: (messages, sessionId) => set({ messages, isLoading: false, error: null, sessionId }),
}))

