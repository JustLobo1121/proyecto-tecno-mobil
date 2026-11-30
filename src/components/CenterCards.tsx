import { View, Text, Pressable } from "react-native"
import { Ionicons } from "@expo/vector-icons"

type Props = {
  name: string
  sensors: number
  summary: string
  onPress: () => void
}

export default function CenterCard({ name, sensors, summary, onPress }: Props) {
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
      <Ionicons name="chevron-forward" size={22} color="#0f172a" />
    </Pressable>
  )
}