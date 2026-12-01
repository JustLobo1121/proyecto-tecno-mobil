import { useLocalSearchParams, Stack, router, useFocusEffect } from "expo-router"
import { View, Text, ActivityIndicator, FlatList, Pressable, RefreshControl } from "react-native"
import MapView, { Marker } from "react-native-maps"
import { useCallback, useEffect, useState } from "react"
import { getSite } from "@/api/sites"
import { SensoresCard } from "@/components/Cards"
import Toast from '@/components/Toast'
import { Ionicons } from "@expo/vector-icons"

export default function CenterDetail() {
  const { id, created } = useLocalSearchParams<{ id: string; created?: string }>()
  const [site, setSite] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [toastVisible, setToastVisible] = useState(false)

  const load = useCallback(async () => {
    try {
      setError(null)
      const res = await getSite(id)
      setSite(res.data || res)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [id])

  useFocusEffect(
    useCallback(() => {
      load()
    }, [load])
  )

  useEffect(() => {
    if (created) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setToastVisible(true)
      router.setParams({ created: undefined })
    }
  }, [created])

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    await load()
    setRefreshing(false)
  }, [load])

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-white dark:bg-slate-900">
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    )
  }

  if (error || !site) {
    return (
      <View className="flex-1 items-center justify-center bg-white dark:bg-slate-900 p-6 gap-4">
        <Text className="text-red-500 text-center">
          Error al cargar el centro: {error ?? "No encontrado"}
        </Text>
        <Pressable onPress={() => { setLoading(true); load() }} className="px-4 py-2 rounded-lg bg-slate-200 dark:bg-slate-700">
          <Text className="text-slate-800 dark:text-white">Reintentar</Text>
        </Pressable>
      </View>
    )
  }

  const sensors: any[] = site.sensors ?? []
  const summary = {
    ok: sensors.filter((s) => s.status === "ok").length,
    out_of_range: sensors.filter((s) => s.status === "out_of_range").length,
    no_data: sensors.filter((s) => s.status === "no_data").length,
  }

  const goToNewSensor = () =>
    router.push({ pathname: "/sites/new-sensor", params: { siteId: String(site.id) } })

  return (
    <>
      <Stack.Screen options={{ title: site.name }} />
      <FlatList
        className="flex-1 bg-white dark:bg-slate-900"
        contentContainerClassName="px-6 pb-8 gap-3"
        data={sensors}
        keyExtractor={(s) => String(s.id)}
        renderItem={({ item }) => <SensoresCard sensor={item} />}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#3b82f6"
            colors={["#3b82f6"]}
          />
        }
        ListHeaderComponent={
          <View className="gap-5 mb-2 pt-2">
            <View className="gap-2">
              <View className="flex-row items-center gap-3">
                <Text className="flex-1 text-2xl font-bold text-slate-900 dark:text-white">
                  {site.name}
                </Text>
                <View className={`px-3 py-1 rounded-full ${site.active ? "bg-green-500" : "bg-red-500"}`}>
                  <Text className="text-xs font-medium text-white">
                    {site.active ? "Operativo" : "Inactivo"}
                  </Text>
                </View>
              </View>
              <Text className="text-slate-500 dark:text-slate-400">
                Área: {site.area}{site.code ? `  ·  Código: ${site.code}` : ""}
              </Text>
            </View>
            <View className="flex-row items-center justify-between">
              <Text className="text-lg font-bold text-slate-900 dark:text-white">
                Sensores instalados ({sensors.length})
              </Text>
              <Pressable
                onPress={goToNewSensor}
                className="flex-row items-center gap-1 bg-blue-600 active:bg-blue-700 px-3 py-2 rounded-lg"
              >
                <Ionicons name="add" size={18} color="#ffffff" />
                <Text className="text-white font-semibold text-sm">Añadir</Text>
              </Pressable>
            </View>
          </View>
        }
        ListEmptyComponent={
          <Text className="text-slate-500 text-sm">
            No hay sensores registrados en este centro.
          </Text>
        }
        ListFooterComponent={
          <View className="mt-4 gap-2">
            <Text className="text-lg font-bold text-slate-900 dark:text-white">Ubicación</Text>
            <View className="h-56 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700">
              <MapView
                style={{ flex: 1 }}
                scrollEnabled={false}
                zoomEnabled={false}
                initialRegion={{
                  latitude: Number(site.latitude),
                  longitude: Number(site.longitude),
                  latitudeDelta: 0.5,
                  longitudeDelta: 0.5,
                }}
              >
                <Marker
                  coordinate={{ latitude: Number(site.latitude), longitude: Number(site.longitude) }}
                  title={site.name}
                />
              </MapView>
            </View>
          </View>
        }
      />
      <Toast
        message="Sensor creado con éxito"
        visible={toastVisible}
        onHide={() => setToastVisible(false)}
      />
    </>
  )
}