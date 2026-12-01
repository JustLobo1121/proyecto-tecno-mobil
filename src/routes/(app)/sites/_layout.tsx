import { Stack } from "expo-router"
import Header from "@/components/Header"

export default function SitesLayout() {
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
      <Stack.Screen name="index" options={{ title: "Centros" }} />
      <Stack.Screen name="[id]" options={{ title: "Centro" }} />
      <Stack.Screen name="new-sensor" options={{ title: "Registrar sensor" }} />
    </Stack>
  )
}