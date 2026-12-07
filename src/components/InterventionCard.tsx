import { View, Text, Pressable } from "react-native"
import { Ionicons } from "@expo/vector-icons"

type Props = {
    siteName: string
    sensorLine: string
    status: string | null
    reason: string
    ago: string
    onPress: () => void
}

const DOT: Record<string, string> = {
    ok: "bg-green-500",
    out_of_range: "bg-amber-400",
    no_data: "bg-red-500",
}

export function InterventionCard({ siteName, sensorLine, status, reason, ago, onPress }: Props) {
    return (
        <Pressable
            onPress={onPress}
            className="flex-row items-center justify-between bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 active:bg-slate-50 dark:active:bg-slate-700"
        >
            <View className="flex-1 gap-1 pr-2">
                <View className="flex-row items-center gap-2">
                    <View className={`w-2.5 h-2.5 rounded-full ${DOT[status ?? ""] ?? "bg-slate-400"}`} />
                    <Text className="text-base font-bold text-slate-900 dark:text-white">{siteName}</Text>
                </View>
                <Text className="text-slate-500 dark:text-slate-400">{sensorLine}</Text>
                <Text numberOfLines={2} className="text-slate-500 dark:text-slate-400">{reason}</Text>
                <Text className="text-slate-500 dark:text-slate-400">{ago}</Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color="#1349c7" />
        </Pressable>
    )
}
