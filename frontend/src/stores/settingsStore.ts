import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { modelPresets, type Provider } from '@/config/modelPresets'

export type { Provider } from '@/config/modelPresets'

const DEFAULT_PROVIDER: Provider = 'deepseek'

interface SettingsState {
    darkMode: boolean
    defaultProvider: Provider
    defaultModel: string
    toggleDarkMode: () => void
    setDefaultProvider: (provider: Provider) => void
    setDefaultModel: (model: string) => void
    initTheme: () => void
}

export const useSettingsStore = create<SettingsState>()(
    persist(
        (set, get) => ({
            darkMode: false,
            defaultProvider: DEFAULT_PROVIDER,
            defaultModel: modelPresets[DEFAULT_PROVIDER][0],

            toggleDarkMode: () =>
                set((state) => {
                    const newMode = !state.darkMode
                    // 更新 DOM
                    if (newMode) {
                        document.documentElement.classList.add('dark')
                    } else {
                        document.documentElement.classList.remove('dark')
                    }
                    return { darkMode: newMode }
                }),

            setDefaultProvider: (provider) => set({
                defaultProvider: provider,
                defaultModel: modelPresets[provider][0],
            }),
            setDefaultModel: (model) => set({ defaultModel: model }),

            // 初始化主题 - 在应用启动时调用，同步 DOM 和 store 状态
            initTheme: () => {
                const { darkMode } = get()
                if (darkMode) {
                    document.documentElement.classList.add('dark')
                } else {
                    document.documentElement.classList.remove('dark')
                }
            },
        }),
        {
            name: 'aigument-settings', // localStorage key
            version: 1,
            migrate: (saved) => {
                const state = saved as SettingsState
                const replacements: Partial<Record<Provider, Record<string, string>>> = {
                    deepseek: { 'deepseek-chat': 'deepseek-flash', 'deepseek-v4-flash': 'deepseek-flash' },
                    openai: { 'gpt-5.5': 'gpt-6-luna' },
                    gemini: {
                        'gemini-3.1-pro': 'gemini-4-neon',
                        'gemini-3-flash': 'gemini-helium',
                        'gemini-3.1-flash-lite': 'gemini-3.5-flash-lite',
                    },
                    claude: { 'claude-opus-4.7': 'claude-opus-5-5' },
                }
                const model = replacements[state.defaultProvider]?.[state.defaultModel]
                return typeof model === 'string' ? { ...state, defaultModel: model } : state
            },
            // 在 rehydrate 完成后自动同步主题
            onRehydrateStorage: () => (state) => {
                if (state) {
                    state.initTheme()
                }
            },
        }
    )
)

