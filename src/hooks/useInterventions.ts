import { useCallback, useRef, useState } from "react"
import { getInterventions } from "@/api/interventions"
import type { Intervention } from "@/utils/interventions"

const PAGE_SIZE = 20

export function useInterventions(siteId: string | null) {
    const [items, setItems] = useState<Intervention[]>([])
    const [loading, setLoading] = useState(true)
    const [loadingMore, setLoadingMore] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [hasMore, setHasMore] = useState(true)

    const pageRef = useRef(1)
    const versionRef = useRef(0)
    const busyRef = useRef(false)
    const hasMoreRef = useRef(true)
    const seenRef = useRef(new Set<number>())

    const load = useCallback(
        async (reset: boolean, silent = false) => {
            if (reset) {
                versionRef.current++
                pageRef.current = 1
                hasMoreRef.current = true
                busyRef.current = false
                seenRef.current = new Set()
                setHasMore(true)
                if (!silent) {
                    setItems([])
                    setLoading(true)
                }
            }
            if (busyRef.current || !hasMoreRef.current) return

            busyRef.current = true
            const version = versionRef.current
            if (!reset) setLoadingMore(true)

            try {
                setError(null)
                const res = await getInterventions({
                    page: pageRef.current,
                    page_size: PAGE_SIZE,
                    site_id: siteId,
                })
                if (version !== versionRef.current) return // llegó tarde: ya cambió el filtro

                const batch: Intervention[] = res.data ?? []
                const fresh = batch.filter((i) => !seenRef.current.has(i.id))
                fresh.forEach((i) => seenRef.current.add(i.id))

                setItems((prev) => (reset ? fresh : [...prev, ...fresh]))
                pageRef.current += 1
                hasMoreRef.current = fresh.length > 0
                setHasMore(fresh.length > 0)
            } catch (e: any) {
                if (version === versionRef.current) setError(e.message)
            } finally {
                if (version === versionRef.current) {
                    busyRef.current = false
                    setLoading(false)
                    setLoadingMore(false)
                }
            }
        },
        [siteId]
    )

    const refresh = useCallback((silent = false) => load(true, silent), [load])
    const loadMore = useCallback(() => load(false), [load])

    return { items, loading, loadingMore, error, hasMore, refresh, loadMore }
}
