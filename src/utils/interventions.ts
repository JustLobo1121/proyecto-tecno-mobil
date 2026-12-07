export type Intervention = {
    id: number
    site_id: number
    sensor_id: number | null
    reason: string
    status: string
    opened_by: string
    created_at: string
    outcome: string | null
    outcome_notes: string | null
    closed_by: string | null
    closed_at: string | null
}

export type SortMode = "recent" | "oldest" | "urgency"

const toTime = (iso: string) => new Date(iso.slice(0, 23)).getTime()

export function timeAgo(iso: string): string {
    const created = toTime(iso)
    if (Number.isNaN(created)) return ""

    const min = Math.floor(Math.max(0, Date.now() - created) / 60000)
    if (min < 1) return "Abierta hace un momento"
    if (min < 60) return `Abierta hace ${min} min`

    const hours = Math.floor(min / 60)
    if (hours < 24) return `Abierta hace ${hours} ${hours === 1 ? "hora" : "horas"}`

    const days = Math.floor(hours / 24)
    return `Abierta hace ${days} ${days === 1 ? "día" : "días"}`
}

const rank = (status: string | null) =>
    status === "no_data" ? 0 : status === "out_of_range" ? 1 : status === null ? 2 : 3

export function sortInterventions(
    list: Intervention[],
    mode: SortMode,
    statusOf: (i: Intervention) => string | null
) {
    const copy = [...list]
    if (mode === "oldest") return copy.sort((a, b) => toTime(a.created_at) - toTime(b.created_at))
    if (mode === "urgency")
        return copy.sort(
            (a, b) => rank(statusOf(a)) - rank(statusOf(b)) || toTime(b.created_at) - toTime(a.created_at)
        )
    return copy.sort((a, b) => toTime(b.created_at) - toTime(a.created_at))
}