import { FlatList, View, Text, RefreshControl } from "react-native"
import { useEffect, useMemo, useState, useCallback } from "react"
import { useFocusEffect } from "expo-router"
import { getSites, getSite } from '@/api/sites'
import StatChip from '@/components/StatChip'
import CenterCard from '@/components/CenterCards'
import { RenderSkeleton } from '@/components/RenderSkeleton'

type Summary = { ok: number; out_of_range: number; no_data: number; total: number }
type Site = { id: string | number; name: string;[key: string]: any }

const buildSummary = (s?: Summary) => {
  if (!s || s.total === 0) return "Sin información de sensores"

  const parts: string[] = []
  if (s.ok > 0) parts.push(`${s.ok} ${s.ok === 1 ? "operativo" : "operativos"}`)
  if (s.out_of_range > 0) parts.push(`${s.out_of_range} con alerta`)
  if (s.no_data > 0) parts.push(`${s.no_data} sin señal`)
  return parts.join(" · ")
}

export default function SitesView() {
  const [active, setActive] = useState<Site[]>([])
  const [noActive, setNoActive] = useState<Site[]>([])
  const [sensorSummaries, setSensorSummaries] = useState<Record<string, Summary>>({})
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState(null)

  const loadData = useCallback(async () => {
    try {
      setError(null)

      const [activeSites, inactiveSites] = await Promise.all([
        getSites({ active: true, page_size: 20, page: 1 }),
        getSites({ active: false, page_size: 20, page: 1 }),
      ])

      const aSites = activeSites.data || []
      const iSites = inactiveSites.data || []
      setActive(aSites)
      setNoActive(iSites)

      const allSites = [...iSites, ...aSites]
      const results = await Promise.all(
        allSites.map(async (site) => {
          try {
            const response = await getSite(site.id)
            const siteData = response.data || response
            let ok = 0, out_of_range = 0, no_data = 0

            siteData.sensors?.forEach((sensor: { status: string }) => {
              if (sensor.status === "ok") ok++
              else if (sensor.status === "out_of_range") out_of_range++
              else if (sensor.status === "no_data") no_data++
            })

            return { id: site.id, summary: { ok, out_of_range, no_data, total: siteData.sensors?.length || 0 } }
          } catch {
            return { id: site.id, summary: { ok: 0, out_of_range: 0, no_data: 0, total: 0 } }
          }
        })
      )

      const summariesObj: Record<string, Summary> = {}
      results.forEach((res) => { summariesObj[String(res.id)] = res.summary })
      setSensorSummaries(summariesObj)
    } catch (err: any) {
      setError(err.message)
    }
  }, [])

  useEffect(() => {
    Promise.all([
      getSites({ active: true, page_size: 20, page: 1 }),
      getSites({ active: false, page_size: 20, page: 1 })
    ])
      .then(([activeSites, inactiveSites]) => {
        const aSites = activeSites.data || []
        const iSites = inactiveSites.data || []
        setActive(aSites)
        setNoActive(iSites)
        const allSites = [...iSites, ...aSites]
        Promise.all(allSites.map(async (site) => {
          try {
            const response = await getSite(site.id)
            const siteData = response.data || response
            let ok = 0, out_of_range = 0, no_data = 0

            if (siteData.sensors) {
              siteData.sensors.forEach((sensor: { status: string }) => {
                if (sensor.status === 'ok') ok++
                else if (sensor.status === 'out_of_range') out_of_range++
                else if (sensor.status === 'no_data') no_data++
              })
            }
            return { id: site.id, summary: { ok, out_of_range, no_data, total: siteData.sensors?.length || 0 } }
          } catch (error) {
            return { id: site.id, summary: { ok: 0, out_of_range: 0, no_data: 0, total: 0 } }
          }
        })).then(results => {
          const summariesObj: Record<string, Summary> = {}
          results.forEach(res => {
            summariesObj[String(res.id)] = res.summary
          })
          setSensorSummaries(summariesObj)
          setLoading(false)
        })
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }, [])

  const handleOnPress = () => { }

  const processedSites = useMemo(() => {
    const allSites = [
      ...active.map(site => ({ ...site, isSiteActive: true })),
      ...noActive.map(site => ({ ...site, isSiteActive: false }))
    ]
    return allSites
  }, [active, noActive])

  const sensorTotals = Object.values(sensorSummaries).reduce(
    (totals, summary) => ({
      ok: totals.ok + summary.ok,
      out_of_range: totals.out_of_range + summary.out_of_range,
      no_data: totals.no_data + summary.no_data
    }),
    { ok: 0, out_of_range: 0, no_data: 0 }
  )

  useEffect(() => {
    loadData().finally(() => setLoading(false))
  }, [loadData])

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    await loadData()
    setRefreshing(false)
  }, [loadData])

  return (
    <FlatList
      className="flex-1 bg-white dark:bg-slate-900"
      contentContainerClassName="px-6 pb-6 gap-3"
      data={processedSites}
      keyExtractor={(c) => String(c.id)}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor="#3b82f6"
          colors={["#3b82f6"]}
        />
      }
      ListHeaderComponent={
        <View className="gap-3 mb-1">
          <View className="flex-row gap-2">
            <StatChip value={sensorTotals.out_of_range} label="En alerta" variant="warning" />
            <StatChip value={sensorTotals.no_data} label="Sin señal" variant="danger" />
            <StatChip value={sensorTotals.ok} label="Operativos" variant="success" />
          </View>
          <Text className="text-slate-500 dark:text-slate-400">
            {processedSites.length} centros de cultivo
          </Text>
        </View>
      }
      ListEmptyComponent={loading ? <View className="gap-3">{<RenderSkeleton />}{<RenderSkeleton />}{<RenderSkeleton />}</View> : undefined}
      renderItem={({ item }) => {
        if (loading) return <RenderSkeleton />

        const summary = sensorSummaries[String(item.id)]

        return (
          <CenterCard
            name={item.name}
            sensors={summary?.total ?? 0}
            summary={buildSummary(summary)}
            onPress={handleOnPress}
          />
        )
      }}
    />
  )
}