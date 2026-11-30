import { useLocalSearchParams, Stack } from "expo-router"
import { useEffect, useState } from "react"
import { View, Text, ActivityIndicator } from "react-native"
import { getSite } from "@/api/sites"

export default function CenterDetail() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [site, setSite] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getSite(id)
      .then((res) => setSite(res.data || res))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-white dark:bg-slate-900">
        <ActivityIndicator />
      </View>
    )
  }

  return (
    <View className="flex-1 bg-white dark:bg-slate-900 p-6">
      <Stack.Screen options={{ title: site?.name ?? "Centro" }} />
      <Text className="text-2xl font-bold text-slate-900 dark:text-white">{site?.name}</Text>
    </View>
  )
}