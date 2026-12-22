import { View, Text, Pressable } from "react-native"
import { mapMedition } from "@/api/mappings"
import { Ionicons } from "@expo/vector-icons"

type Sensor = { [key: string]: any }
type Props = {
  name: string
  sensors: number
  summary: string
  onPress: () => void
}

export const statusStyles = {
  ok: {
    card: "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700",
    value: "text-green-600 dark:text-green-400",
  },
  out_of_range: {
    card: "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800",
    value: "text-red-600 dark:text-red-400",
  },
  no_data: {
    card: "bg-red-100 dark:bg-red-900/50 border-red-300 dark:border-red-800",
    value: "text-slate-500 dark:text-slate-400",
  },
} as const

export function CenterCard({ name, sensors, summary, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center justify-between bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 active:bg-slate-50 dark:active:bg-slate-700"
    >
      <View className="flex-1 gap-1">
        <Text className="text-base font-bold text-slate-900 dark:text-white">{name}</Text>
        <Text className="text-slate-500 dark:text-slate-400">{sensors} sensores</Text>
        <Text className="text-slate-500 dark:text-slate-400">{summary}</Text>
      </View>
      <Ionicons name="chevron-forward" size={22} color="#1349c7" />
    </Pressable>
  )
}

export function SensoresCard({ sensor }: { sensor: Sensor }) {
  const s = statusStyles[sensor.status as keyof typeof statusStyles] ?? statusStyles.ok

  return (
    <View className={`p-4 rounded-xl border ${s.card}`}>
      <View className="flex-row justify-between items-start mb-3">
        <View className="flex-1 pr-3">
          <Text className="text-base font-bold text-slate-900 dark:text-white">
            {sensor.sensor_name}
          </Text>
          <Text className="text-xs text-slate-500 uppercase mt-0.5">
            {mapMedition(sensor.medition)}
          </Text>
        </View>

        <Text className={`text-xl font-bold ${s.value}`}>
          {sensor.last_reading ? sensor.last_reading.value : "--"}
          {sensor.medition === "oxygen" && (
            <Text className="text-sm font-normal text-slate-500"> mg/L</Text>
          )}
        </Text>
      </View>
      <View className="rounded-lg bg-slate-50 dark:bg-slate-900/50 p-3 gap-1.5">
        <View className="flex-row justify-between">
          <Text className="text-xs text-slate-600 dark:text-slate-400">Rango</Text>
          <Text className="text-xs font-medium text-slate-900 dark:text-slate-200">
            {sensor.oxygen_min} - {sensor.oxygen_max}
          </Text>
        </View>
        <View className="flex-row justify-between">
          <Text className="text-xs text-slate-600 dark:text-slate-400">Profundidad</Text>
          <Text className="text-xs font-medium text-slate-900 dark:text-slate-200">
            {sensor.depth} m
          </Text>
        </View>
        <View className="flex-row justify-between items-center border-t border-slate-200 dark:border-slate-700 pt-2 mt-1">
          <View className="flex-row items-center gap-1.5">
            <View className={`w-2 h-2 rounded-full ${sensor.transmitting ? "bg-green-500" : "bg-red-500"}`} />
            <Text className="text-xs text-slate-600 dark:text-slate-400">
              {sensor.transmitting ? "Transmitiendo" : "Sin señal"}
            </Text>
          </View>
          <Text className="text-xs text-slate-600 dark:text-slate-400">
            {sensor.last_reading?.at
              ? new Date(sensor.last_reading.at).toLocaleDateString()
              : "Sin registro"}
          </Text>
        </View>
      </View>
    </View>
  )
}