import { useCallback, useEffect, useRef, useState } from 'react'

const FOLLOW_DISTANCE = 80

export function useDebateFollow(visible: boolean, running: boolean) {
    const transcriptRef = useRef<HTMLDivElement>(null)
    const endRef = useRef<HTMLDivElement>(null)
    const followingRef = useRef(true)
    const [following, setFollowing] = useState(true)
    // A finished debate opened from an existing view should keep its initial scroll position.
    const [trackGrowth] = useState(running)

    const updateFollowing = useCallback((next: boolean) => {
        followingRef.current = next
        setFollowing(next)
    }, [])

    const pauseFollowing = () => updateFollowing(false)
    const followLatest = () => {
        updateFollowing(true)
        endRef.current?.scrollIntoView({ behavior: 'instant', block: 'end' })
    }

    useEffect(() => {
        const transcript = transcriptRef.current
        const end = endRef.current
        if (!visible || !transcript || !end) return

        const distanceToEnd = () => end.getBoundingClientRect().bottom - window.innerHeight
        let previousY = window.scrollY
        const handleScroll = () => {
            const y = window.scrollY
            if (y < previousY && distanceToEnd() > FOLLOW_DISTANCE) updateFollowing(false)
            if (y > previousY && distanceToEnd() <= FOLLOW_DISTANCE) updateFollowing(true)
            previousY = y
        }

        const observer = trackGrowth ? new ResizeObserver(() => {
            if (followingRef.current && distanceToEnd() > 0) {
                end.scrollIntoView({ behavior: 'instant', block: 'end' })
                previousY = window.scrollY
            }
        }) : null
        observer?.observe(transcript)
        window.addEventListener('scroll', handleScroll, { passive: true })
        return () => {
            observer?.disconnect()
            window.removeEventListener('scroll', handleScroll)
        }
    }, [visible, trackGrowth, updateFollowing])

    return { transcriptRef, endRef, following, pauseFollowing, followLatest }
}
