import { useCallback, useState } from "react"
import { getSites, getSite } from "@/api/sites"

export type SiteInfo = { id: string; name: string }

export function useSitesOverview() {
    const [sites, setSites] = useState<SiteInfo[]>([])
    const [sensorsById, setSensorsById] = useState<Record<string, any>>({})
    const [totals, setTotals] = useState({ ok: 0, out_of_range: 0, no_data: 0 })

    const reload = useCallback(async () => {
        try {
            const [active, inactive] = await Promise.all([
                getSites({ active: true, page_size: 20, page: 1 }),
                getSites({ active: false, page_size: 20, page: 1 }),
            ])
            const all = [...(active.data || []), ...(inactive.data || [])]

            const details = await Promise.all(
                all.map((s: any) =>
                    getSite(s.id)
                        .then((r: any) => r.data || r)
                        .catch(() => null)
                )
            )

            const map: Record<string, any> = {}
            const t = { ok: 0, out_of_range: 0, no_data: 0 }
            details.forEach((site: any) => {
                site?.sensors?.forEach((s: any) => {
                    map[String(s.id ?? s.sensor_id)] = s
                    if (s.status === "ok") t.ok++
                    else if (s.status === "out_of_range") t.out_of_range++
                    else if (s.status === "no_data") t.no_data++
                })
            })

            setSites(all.map((s: any) => ({ id: String(s.id), name: s.name })))
            setSensorsById(map)
            setTotals(t)
        } catch {
        }
    }, [])

    return { sites, sensorsById, totals, reload }
}