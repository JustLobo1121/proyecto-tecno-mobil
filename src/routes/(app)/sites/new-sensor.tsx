import { View, Text, TextInput, Pressable, ScrollView, ActivityIndicator } from "react-native"
import { useLocalSearchParams, router } from "expo-router"
import { useState } from "react"
import { apiFetch, ApiError } from "@/api/client"

const POSITIONS = [
  { value: "jaula", label: "Jaula" },
  { value: "ponton", label: "Pontón" },
]

export const inputClass =
  "w-full bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 focus:border-blue-600"
const labelClass = "text-base font-medium text-slate-900 dark:text-slate-100"

export default function NewSensor() {
  const { siteId, siteName } = useLocalSearchParams<{ siteId: string; siteName?: string }>()
  const [name, setName] = useState("")
  const [position, setPosition] = useState("jaula")
  const [depth, setDepth] = useState("")
  const [min, setMin] = useState("")
  const [max, setMax] = useState("")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const handleSave = async () => {
    const depthNum = Number(depth)
    if (name.trim() === "") {
      setError("Completa el nombre del sensor") 
      return 
    }
    if (!depthNum) {
      setError("Completa la profundidad del sensor") 
      return
    }
    if (min === "") {
      setError("Completa el rango minimo del sensor") 
      return
    }
    if (max === "") {
      setError("Completa el rango maximo del sensor") 
      return
    }
    if (Number(min) >= Number(max)) {
      setError("El mínimo debe ser menor que el máximo")
      return
    }

    setError("")
    setSaving(true)
    try {
      await apiFetch("/sensors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          site_id: Number(siteId),
          medition: "oxygen",
          sensor_name: name.trim(),
          position,
          depth: Number(depth),
          oxygen_min: Number(min),
          oxygen_max: Number(max),
        }),
      })
      router.dismissTo({
        pathname: "/sites/[id]",
        params: { id: String(siteId), created: String(Date.now()) },
      })
    } catch (e: any) {
      if (e instanceof ApiError && e.status === 400) {
        setError(`Datos inválidos: ${e.message}`)
      } else if (e instanceof ApiError && e.status === 409) {
        setError(`Ya existe un sensor con esos datos: ${e.message}`)
      } else {
        setError(e.message)
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <ScrollView
      className="flex-1 bg-white dark:bg-slate-900"
      contentContainerClassName="px-6 pt-2 pb-8 gap-5"
      keyboardShouldPersistTaps="handled"
    >
      {siteName ? (
        <Text className="text-slate-500 dark:text-slate-400">{siteName}</Text>
      ) : null}

      <View className="gap-2">
        <Text className={labelClass}>Nombre del sensor</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Ej: Jaula 106 10m"
          placeholderTextColor="#94a3b8"
          className={inputClass}
        />
      </View>

      <View className="gap-2">
        <Text className={labelClass}>Ubicación</Text>
        <View className="flex-row gap-2">
          {POSITIONS.map((l) => {
            const active = position === l.value
            return (
              <Pressable
                key={l.value}
                onPress={() => setPosition(l.value)}
                className={`flex-1 py-3 rounded-xl items-center ${active ? "bg-blue-600" : "bg-slate-100 dark:bg-slate-800"
                  }`}
              >
                <Text className={active ? "text-white font-semibold" : "text-slate-800 dark:text-slate-200 font-medium"}>
                  {l.label}
                </Text>
              </Pressable>
            )
          })}
        </View>
      </View>

      <View className="gap-2">
        <Text className={labelClass}>Profundidad (m)</Text>
        <TextInput
          value={depth}
          onChangeText={setDepth}
          keyboardType="decimal-pad"
          placeholder="10.0"
          placeholderTextColor="#94a3b8"
          className={inputClass}
        />
      </View>

      <View className="gap-2">
        <View className="flex-row gap-4">
          <View className="flex-1 gap-2">
            <Text className={labelClass}>Oxígeno mín.</Text>
            <TextInput value={min} onChangeText={setMin} keyboardType="decimal-pad" className={inputClass} />
          </View>
          <View className="flex-1 gap-2">
            <Text className={labelClass}>Oxígeno máx.</Text>
            <TextInput value={max} onChangeText={setMax} keyboardType="decimal-pad" className={inputClass} />
          </View>
        </View>
        <Text className="text-xs text-slate-500 dark:text-slate-400">Rango de oxígeno · mg/L</Text>
      </View>

      {error !== "" && (
        <View className="bg-red-500/10 border border-red-500/40 rounded-xl px-4 py-3">
          <Text className="text-red-500 text-center">{error}</Text>
        </View>
      )}

      <View className="gap-1 mt-2">
        <Pressable
          onPress={handleSave}
          disabled={saving}
          className="w-full bg-blue-600 active:bg-blue-700 py-4 rounded-full items-center disabled:opacity-60"
        >
          {saving
            ? <ActivityIndicator color="#fff" />
            : <Text className="text-white font-semibold text-base">Guardar sensor</Text>}
        </Pressable>

        <Pressable onPress={() => router.back()} className="py-3 items-center">
          <Text className="text-slate-700 dark:text-slate-300 font-medium">Cancelar</Text>
        </Pressable>
      </View>
    </ScrollView>
  )
}