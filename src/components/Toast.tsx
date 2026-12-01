import { useEffect, useRef } from "react"
import { Animated, Text, View } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useSafeAreaInsets } from "react-native-safe-area-context"

type Props = {
  message: string
  visible: boolean
  onHide: () => void
  duration?: number
}

export default function Toast({ message, visible, onHide, duration = 3000 }: Props) {
  const insets = useSafeAreaInsets()
  // eslint-disable-next-line react-hooks/refs
  const opacity = useRef(new Animated.Value(0)).current

  useEffect(() => {
    if (!visible) return

    Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }).start()

    const timer = setTimeout(() => {
      Animated.timing(opacity, { toValue: 0, duration: 250, useNativeDriver: true }).start(onHide)
    }, duration)

    return () => clearTimeout(timer)
  }, [visible])

  if (!visible) return null

  return (
    <Animated.View
      pointerEvents="none"
      style={{ opacity, bottom: insets.bottom + 90 }}
      className="absolute left-6 right-6 z-50"
    >
      <View className="flex-row items-center gap-3 bg-slate-900 dark:bg-slate-100 px-4 py-3 rounded-xl shadow-lg">
        <Ionicons name="checkmark-circle" size={22} color="#22c55e" />
        <Text className="flex-1 text-white dark:text-slate-900 font-medium">{message}</Text>
      </View>
    </Animated.View>
  )
}