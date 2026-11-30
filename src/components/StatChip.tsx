import { View, Text } from "react-native"

const variants = {
  warning: { box: "bg-amber-50 border-amber-200", dot: "bg-amber-500", text: "text-amber-700" },
  danger:  { box: "bg-red-50 border-red-200",     dot: "bg-red-500",   text: "text-red-700" },
  success: { box: "bg-green-50 border-green-200", dot: "bg-green-500", text: "text-green-700" },
}

export default function StatChip({
  value, label, variant,
}: { value: number; label: string; variant: keyof typeof variants }) {
  const v = variants[variant]
  return (
    <View className={`flex-1 rounded-xl border px-3 py-2 ${v.box}`}>
      <View className="flex-row items-center gap-1.5">
        <View className={`w-2 h-2 rounded-full ${v.dot}`} />
        <Text className={`text-lg font-bold ${v.text}`}>{value}</Text>
      </View>
      <Text className={`text-xs font-semibold ${v.text}`}>{label}</Text>
    </View>
  )
}