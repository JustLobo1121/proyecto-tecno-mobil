import { Stack } from "expo-router"
import Header from "@/components/Header"

export default function InterventionsLayout() {
  return (
    <Stack
      screenOptions={{
        header: ({ options, route, back }) => (
          <Header
            title={(options.title as string) ?? route.name}
            showBack={!!back}
          />
        ),
      }}
    >
      <Stack.Screen name="index" options={{ title: "Intervenciones" }} />
      <Stack.Screen name="[id]" options={{ title: "Intervención" }} />
    </Stack>
  )
}