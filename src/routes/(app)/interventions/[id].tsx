import { View, Text, TextInput, Pressable, Alert, ActivityIndicator } from "react-native"
import { router, useLocalSearchParams } from "expo-router"
import { statusStyles } from "@/components/Cards"
import { outcomes } from "@/api/mappings"
import { Picker } from "@react-native-picker/picker"
import { useEffect, useState } from "react"
import { closeIntervention } from "@/api/interventions"
import { Ionicons } from "@expo/vector-icons"
import { inputClass } from "../sites/new-sensor"


export default function InterventionDetail() {
    const { id, siteId, sensorId, siteName, sensorName, lastReading, oxygenMin, oxygenMax, openedBy, createdAt, status } = useLocalSearchParams<{ id: string, siteId: string, sensorId: string, siteName: string, sensorName: string, lastReading: string, oxygenMin: string, oxygenMax: string, openedBy: string, createdAt: string, status: string }>()
    const s = statusStyles[status as keyof typeof statusStyles] ?? statusStyles.ok
    const d = new Date(createdAt)
    const [outcome, setOutcome] = useState("")
    const [notes, setNotes] = useState("")
    const [closing, setClosing] = useState(false)

    const confirmCloseIntervention = () => {
        if (!outcome) {
            Alert.alert(
            "Oops!",
            `Debe seleccionar el resultado de la intervención.`,
            [
                { text: "OK", style: "default" }
            ])
            return
        }
        Alert.alert(
        "Cerrar intervención",
        `Esto cerrará la intervención asociada al centro ${siteName}.\nEsta acción NO SE PUEDE DESHACER.`,
        [
            { text: "Cancelar", style: "cancel" },
            { text: "Cerrar", style: "destructive", onPress: handleCloseIntervention }
        ])
    }

    const handleCloseIntervention = async () => {
        setClosing(true)
        try {
            const res = await closeIntervention(id, { outcome: outcome, outcome_notes: notes.trim() })
            if (res) {
                router.dismissTo({ pathname: "/interventions", params: { closedAt: res.closed_at } })
            }
        }
        catch (e) {
            Alert.alert("Oops!", "Ocurrió un problema y no se pudo cerrar la intervención. Si el problema persiste contacte al administrador.", [{text: "OK", style: "default"}])
            console.log(e)
            router.dismissTo({ pathname: "/interventions" })
        }
    }

    return (
        <View className="flex-1 bg-white dark:bg-slate-900">
            <View className="m-4">
                <Text className="text-slate-500 dark:text-slate-400">Centro</Text>
                    <Pressable onPress={() => {router.push({ pathname: "/sites/[id]", params: { id: String(siteId) } })}}>
                        <View className="flex-row items-center">
                            <Text className="text-2xl font-bold text-slate-900 dark:text-white">{siteName}</Text>
                            <Ionicons name="chevron-forward" size={16} color="#1349c7" />
                        </View>
                    </Pressable>
                <Text className="text-slate-500 dark:text-slate-400">Sensor asociado</Text>
                <Text className="text-2xl font-bold text-slate-900 dark:text-white">{sensorName || "Sin sensor asociado"}</Text>
                <Text className="text-slate-500 dark:text-slate-400">Lectura de oxígeno</Text>
                <View className="flex-row">
                    <Text className={`text-2xl font-bold ${s.value}`}>{lastReading || "---"}</Text>
                    <Text className="text-2xl font-bold text-slate-900 dark:text-white"> mg/L</Text>
                </View>
                <Text className="text-slate-500 dark:text-slate-400">Rango aceptable: {oxygenMin} mg/L-{oxygenMax} mg/L</Text>
                <Text className="text-slate-500 dark:text-slate-400">Abierta por {openedBy}, el {d.toLocaleDateString("es-CL")} a las {d.toLocaleTimeString("es-CL")}</Text>
                <View className="py-6">
                    <Text className="text-2xl font-bold text-slate-900 dark:text-white">Cerrar intervención</Text>
                    <Text className="text-xl font-bold text-slate-900 dark:text-white py-2">Resultado</Text>
                    <View className="border border-slate-300 dark:border-slate-600 rounded-xl overflow-hidden">
                        <Picker onValueChange={setOutcome}>
                            <Picker.Item label="Seleccione una razón..." value=""></Picker.Item>
                            {outcomes.map((outcome) => <Picker.Item key={outcome.value} label={outcome.string} value={outcome.value}/>)}
                        </Picker>
                    </View>
                    <Text className="text-xl font-bold text-slate-900 dark:text-white py-2">Notas</Text>
                    <TextInput
                        className={inputClass}
                        multiline
                        placeholder="Opcional"
                        placeholderTextColor="#94a3b8"
                        onChangeText={setNotes}
                    />
                </View>
                    <Pressable
                        className="w-full bg-blue-600 active:bg-blue-700 py-4 rounded-full items-center disabled:opacity-60"
                        disabled={closing}
                        onPress={confirmCloseIntervention}
                        >
                        {closing
                        ? <ActivityIndicator color="#fff" />
                        : <Text className="text-white font-semibold text-base">Cerrar intervención</Text>}
                    </Pressable>
            </View>
        </View>
    )
}