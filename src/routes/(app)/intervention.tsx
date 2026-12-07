import { View, Text } from "react-native"
import { useLocalSearchParams } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import Header from "@/components/Header"

export default function InterventionDetail() {
    const { id } = useLocalSearchParams<{ id: string }>()

    return (
        <View className="flex-1 bg-white dark:bg-slate-900">
            <Header title="Intervención" showBack />
            <View className="flex-1 items-center justify-center gap-3 px-6">
                <Ionicons name="construct-outline" size={72} color="#475569" />
                <Text className="text-2xl font-bold text-slate-900 dark:text-white">En construcción</Text>
                <Text className="text-center text-slate-500 dark:text-slate-400">
                    Aquí irá el detalle de la intervención #{id}.
                </Text>
            </View>
        </View>
    )
}