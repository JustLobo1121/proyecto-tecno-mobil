import { Stack } from "expo-router"
import { AuthProvider, useAuth } from "@/context/AuthContext"
import { ThemeProvider, useTheme } from '@/context/ThemeContext'
import '../../global.css'

function RootNavigator() {
  const { session, isLoading } = useAuth()
  const { isDark } = useTheme()

  if (isLoading) return null

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!!session}>
        <Stack.Screen name="(app)" />
        <Stack.Screen
          name="sites/[id]"
          options={{
            headerShown: true,
            title: "Centro",
            headerBackTitle: "Centros",
            headerStyle: { backgroundColor: isDark ? "#0f172a" : "#ffffff" },
            headerTintColor: isDark ? "#ffffff" : "#0f172a",
            headerShadowVisible: false,
          }}
        />
      </Stack.Protected>

      <Stack.Protected guard={!session}>
        <Stack.Screen name="login" />
      </Stack.Protected>
    </Stack>
  )
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </ThemeProvider>
  );
}
