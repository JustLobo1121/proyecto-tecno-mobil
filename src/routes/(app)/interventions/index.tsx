import { FlatList, View, Text, Pressable, RefreshControl, ActivityIndicator } from "react-native"
import { useCallback, useEffect, useMemo, useState } from "react"
import { router, useFocusEffect, useLocalSearchParams } from "expo-router"
import { Picker } from "@react-native-picker/picker"
import { Ionicons } from "@expo/vector-icons"
import StatChip from "@/components/StatChip"
import { RenderSkeleton } from "@/components/RenderSkeleton"
import { InterventionCard } from "@/components/InterventionCard"
import { mapMedition } from "@/api/mappings"
import { useSitesOverview } from "@/hooks/useSitesOverview"
import { useInterventions } from "@/hooks/useInterventions"
import { sortInterventions, timeAgo, type Intervention, type SortMode } from "@/utils/interventions"
import Toast from "@/components/Toast"

const SORTS: { mode: SortMode; label: string }[] = [
    { mode: "recent", label: "Más reciente" },
    { mode: "oldest", label: "Más antigua" },
    { mode: "urgency", label: "Por urgencia" },
]

const STATUS_LABEL: Record<string, string> = {
    ok: "Operativo",
    out_of_range: "Alerta",
    no_data: "Sin señal",
}

export default function InterventionsView() {
    const [siteId, setSiteId] = useState<string | null>(null)
    const [sortMode, setSortMode] = useState<SortMode>("recent")
    const [refreshing, setRefreshing] = useState(false)
    const [toastVisible, setToastVisible] = useState(false)
    const { closedAt } = useLocalSearchParams<{ closedAt?: string }>()

    const overview = useSitesOverview()
    const { items, loading, loadingMore, error, hasMore, refresh, loadMore } = useInterventions(siteId)

    useFocusEffect(
        useCallback(() => {
            overview.reload()
            refresh(true)
        }, [refresh])
    )

    const onRefresh = async () => {
        setRefreshing(true)
        await Promise.all([overview.reload(), refresh(true)])
        setRefreshing(false)
    }

    const siteName = (id: number) => overview.sites.find((s) => s.id === String(id))?.name ?? `Centro ${id}`
    const sensorOf = (i: Intervention) => (i.sensor_id == null ? null : overview.sensorsById[String(i.sensor_id)])
    const statusOf = (i: Intervention) => {
        if (i.sensor_id == null) return null
        return sensorOf(i)?.status ?? "ok"
    }

    const data = useMemo(
        () => sortInterventions(items, sortMode, statusOf),
        [items, sortMode, overview.sensorsById]
    )

    const sensorLine = (i: Intervention) => {
        if (i.sensor_id == null) return "Sin sensor asociado"
        const s = sensorOf(i)
        if (!s) return `Sensor ${i.sensor_id}`
        const parts = [`${mapMedition(s.medition)} ${s.sensor_name}`]
        if (s.last_reading) parts.push(`${s.last_reading.value} mg/L (${s.oxygen_min}–${s.oxygen_max})`)
        parts.push(STATUS_LABEL[s.status] ?? "")
        return parts.filter(Boolean).join(" · ")
    }

    const summary = siteId
        ? `${items.length}${hasMore ? "+" : ""} abiertas en este centro`
        : `${items.length}${hasMore ? "+" : ""} intervenciones abiertas`

    useEffect(() => {
        if (closedAt) {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setToastVisible(true)
          router.setParams({ closedAt: null })
        }
      }, [closedAt])

    return (
        <>
            <FlatList
                className="flex-1 bg-white dark:bg-slate-900"
                contentContainerClassName="px-6 pb-6 gap-3"
                data={loading ? [] : data}
                keyExtractor={(i) => String(i.id)}
                onEndReached={loadMore}
                onEndReachedThreshold={0.5}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#3b82f6" colors={["#3b82f6"]} />
                }
                ListHeaderComponent={
                    <View className="gap-3 mb-1">
                        <View className="flex-row gap-2">
                            <StatChip value={overview.totals.out_of_range} label="En alerta" variant="warning" />
                            <StatChip value={overview.totals.no_data} label="Sin señal" variant="danger" />
                            <StatChip value={overview.totals.ok} label="Operativos" variant="success" />
                        </View>

                        <Text className="text-slate-500 dark:text-slate-400">{loading ? "Cargando…" : summary}</Text>

                        <View className="border border-slate-300 dark:border-slate-600 rounded-xl overflow-hidden">
                            <Picker
                                selectedValue={siteId ?? ""}
                                onValueChange={(v) => setSiteId(v === "" ? null : String(v))}
                            >
                                <Picker.Item label="Centro: Todos" value="" />
                                {overview.sites.map((s) => (
                                    <Picker.Item key={s.id} label={`Centro: ${s.name}`} value={s.id} />
                                ))}
                            </Picker>
                        </View>

                        <View className="flex-row gap-2">
                            {SORTS.map((s) => {
                                const active = s.mode === sortMode
                                return (
                                    <Pressable
                                        key={s.mode}
                                        onPress={() => setSortMode(s.mode)}
                                        className={`flex-1 items-center py-2 rounded-xl border ${
                                            active
                                                ? "border-blue-600 bg-blue-50"
                                                : "border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800"
                                        }`}
                                    >
                                        <Text className={active ? "text-blue-700 font-medium" : "text-slate-600 dark:text-slate-300"}>
                                            {s.label}
                                        </Text>
                                    </Pressable>
                                )
                            })}
                        </View>

                        {error && <Text className="text-red-600">{error}</Text>}
                    </View>
                }
                ListEmptyComponent={
                    loading ? (
                        <View className="gap-3">
                            <RenderSkeleton />
                            <RenderSkeleton />
                            <RenderSkeleton />
                        </View>
                    ) : (
                        <View className="items-center gap-2 pt-16">
                            <Ionicons name="checkmark-circle-outline" size={72} color="#475569" />
                            <Text className="text-2xl font-bold text-slate-900 dark:text-white">Todo al día</Text>
                            <Text className="text-center text-slate-500 dark:text-slate-400">
                                No hay intervenciones pendientes{siteId ? " en este centro" : ""}.
                            </Text>
                        </View>
                    )
                }
                ListFooterComponent={loadingMore ? <ActivityIndicator className="py-4" /> : undefined}
                renderItem={({ item }) => (
                    <InterventionCard
                        siteName={siteName(item.site_id)}
                        sensorLine={sensorLine(item)}
                        status={statusOf(item)}
                        reason={item.reason}
                        ago={timeAgo(item.created_at)}
                        onPress={() => {
                            router.push({
                                pathname: "/interventions/[id]",
                                params: {
                                    id: String(item.id),
                                    siteId: String(item.site_id),
                                    sensorId: String(item.sensor_id),
                                    siteName: siteName(item.site_id),
                                    sensorName: item.sensor_id ? sensorOf(item).sensor_name : null,
                                    lastReading: item.sensor_id ? String(sensorOf(item).last_reading.value): null,
                                    oxygenMin: item.sensor_id ? String(sensorOf(item).oxygen_min) : null,
                                    oxygenMax: item.sensor_id ? String(sensorOf(item).oxygen_max) : null,
                                    openedBy: item.opened_by,
                                    createdAt: item.created_at,
                                    status: item.sensor_id ? sensorOf(item).status : null,
                                }
                            })
                        }}
                    />
                )}
            />
            <Toast
                    message="Intervención cerrada con éxito"
                    visible={toastVisible}
                    onHide={() => setToastVisible(false)}
                  />
        </>
    )
}