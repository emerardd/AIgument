import { useAgentDebateStore } from '@/stores/agentDebateStore'
import { useAgentDebateRun } from '@/features/debate/useAgentDebateRun'
import { useDebateFollow } from '@/features/debate/useDebateFollow'
import { exportDebateMarkdown } from '@/utils/exportUtils'
import { AgentDebateForm } from './AgentDebateForm'
import { AgentDebateTranscript, DebateRail } from './AgentDebateTranscript'
import { AgentDebateResults } from './AgentDebateResults'
import { ScoreBoard } from './ScorePanel'
import { SessionLayout, SideActions } from '@/components/session/SessionLayout'
import { ArrowDown, Download, RotateCcw, Square } from 'lucide-react'

function SidePanel({ onCancel }: { onCancel: () => void }) {
    const {
        isLoading, evaluations, verdict, models, topic, messages, totalRounds,
        showThinking, showScores, toggleShowThinking, toggleShowScores, reset,
    } = useAgentDebateStore()

    return (
        <>
            <div className="panel px-5 py-5">
                <ScoreBoard evaluations={evaluations} verdict={verdict} />
            </div>

            <div className="panel px-5 py-4 space-y-4">
                <dl className="space-y-2 t-small">
                    <div className="flex items-baseline gap-2">
                        <span className="stone stone-pro self-center" aria-hidden="true" />
                        <dt className="text-ink-3 shrink-0">正方</dt>
                        <dd className="ml-auto text-ink-2 truncate">{models?.pro}</dd>
                    </div>
                    <div className="flex items-baseline gap-2">
                        <span className="stone stone-con self-center" aria-hidden="true" />
                        <dt className="text-ink-3 shrink-0">反方</dt>
                        <dd className="ml-auto text-ink-2 truncate">{models?.con}</dd>
                    </div>
                </dl>
                <div className="flex flex-wrap gap-2">
                    <button type="button" className="chip" aria-pressed={showThinking} onClick={toggleShowThinking}>思路</button>
                    <button type="button" className="chip" aria-pressed={showScores} onClick={toggleShowScores}>评分</button>
                </div>
            </div>

            <SideActions>
                {isLoading ? (
                    <button type="button" onClick={onCancel} className="btn-ink w-full">
                        <Square className="h-3.5 w-3.5" fill="currentColor" />停止辩论
                    </button>
                ) : (
                    <button type="button" onClick={reset} className="btn-ink w-full">
                        <RotateCcw className="h-4 w-4" />换个辩题
                    </button>
                )}
                {verdict && (
                    <button
                        type="button"
                        onClick={() => exportDebateMarkdown({ topic, messages, evaluations, verdict, totalRounds })}
                        className="btn-line w-full"
                    >
                        <Download className="h-4 w-4" />导出为 Markdown
                    </button>
                )}
            </SideActions>
        </>
    )
}

function AgentDebateSession({ visible, onCancel }: { visible: boolean; onCancel: () => void }) {
    const { isLoading, error, messages, topic, totalRounds } = useAgentDebateStore()
    const { transcriptRef, endRef, following, pauseFollowing, followLatest } = useDebateFollow(visible, isLoading)

    return (
        <SessionLayout
            kicker={`${totalRounds} 轮对抗辩论`}
            topic={topic}
            rail={
                <div className="flex items-center gap-3">
                    <div className="min-w-0 flex-1"><DebateRail onJump={pauseFollowing} /></div>
                    {!following && (
                        <button type="button" className="chip shrink-0" onClick={followLatest}>
                            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />回到最新发言
                        </button>
                    )}
                </div>
            }
            side={<SidePanel onCancel={onCancel} />}
            error={error}
        >
            <div ref={transcriptRef} className="space-y-14">
                {isLoading && messages.length === 0 && <p className="text-ink-3 streaming" role="status">双方正在审题</p>}
                <AgentDebateTranscript />
                <AgentDebateResults />
                <div ref={endRef} aria-hidden="true" />
            </div>
        </SessionLayout>
    )
}

export function AgentDebateView({ visible }: { visible: boolean }) {
    const topic = useAgentDebateStore(state => state.topic)
    const isLoading = useAgentDebateStore(state => state.isLoading)
    const { start, cancel } = useAgentDebateRun()

    if (topic) return <AgentDebateSession visible={visible} onCancel={cancel} />

    return (
        <div className="panel px-5 sm:px-8 py-6 sm:py-8 max-w-[760px]">
            <AgentDebateForm isLoading={isLoading} onStart={start} onCancel={cancel} />
        </div>
    )
}
