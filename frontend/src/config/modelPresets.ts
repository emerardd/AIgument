export type Provider = 'deepseek' | 'openai' | 'gemini' | 'claude' | 'mock'

export const modelPresets: Record<Provider, string[]> = {
    deepseek: ['deepseek-flash', 'deepseek-v4-pro'],
    openai: ['gpt-6-luna'],
    gemini: ['gemini-4-neon', 'gemini-helium', 'gemini-3.5-flash-lite'],
    claude: ['claude-opus-5-5'],
    mock: ['mock'],
}
