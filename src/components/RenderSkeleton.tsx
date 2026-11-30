import { View } from "react-native";

export const RenderSkeleton = () => (
    <View className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
        <View className="mb-3 h-5 w-2/3 rounded bg-slate-200 dark:bg-slate-700" />
        <View className="mb-2 h-3 w-full rounded bg-slate-200 dark:bg-slate-700" />
        <View className="h-3 w-1/2 rounded bg-slate-200 dark:bg-slate-700" />
    </View>
)