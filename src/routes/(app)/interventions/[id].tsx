import { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { closeIntervention } from "@/api/interventions";
import { timeAgo } from "@/utils/interventions";
import { outcomes } from "@/api/mappings";
import { ApiError } from "@/api/client";

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  ok: { label: "Transmitiendo", color: "text-emerald-600" },
  out_of_range: { label: "En alerta", color: "text-amber-600" },
  no_data: { label: "Sin señal", color: "text-red-600" },
};

export default function InterventionDetail() {
  const params = useLocalSearchParams<{
    id: string;
    siteId: string;
    siteName: string;
    sensorName: string;
    lastReading: string;
    oxygenMin: string;
    oxygenMax: string;
    openedBy: string;
    createdAt: string;
    status: string;
    reason: string;
    type: string;
  }>();

  const router = useRouter();
  const [showCloseForm, setShowCloseForm] = useState(false);
  const [selectedOutcome, setSelectedOutcome] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const sensorStatus = params.status
    ? STATUS_CONFIG[params.status] ?? { label: params.status, color: "text-slate-500" }
    : null;

  const handleClose = async () => {
    if (!selectedOutcome) {
      setErrorMsg("Debes seleccionar un resultado antes de confirmar.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await closeIntervention(params.id, {
        outcome: selectedOutcome,
        ...(notes.trim() ? { outcome_notes: notes.trim() } : {}),
      });
      router.dismissTo({ pathname: "/interventions", params: { closedAt: res.closed_at } })
    } catch (err: any) {
      const status = err instanceof ApiError ? err.status : undefined;
      const msg = String(err?.message || err || "");
      if (status === 400) {
        setErrorMsg(`Los datos de cierre no son válidos: ${err.message}`);
      } else if (status === 409 || msg.includes("409")) {
        setErrorMsg(`Esta intervención ya fue cerrada previamente por otro técnico. (${status})`);
      } else if (status === 401 || status === 403 || msg.includes("401") || msg.includes("403")) {
        setErrorMsg(`No tienes permisos o tu sesión expiró. Vuelve a iniciar sesión. (${status})`);
      } else {
        setErrorMsg(`Error de conexión al guardar. Revisa tu señal e inténtalo de nuevo. (${status})`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View className="flex-1 bg-white dark:bg-slate-900">
      <ScrollView className="flex-1 px-5 pt-4" contentContainerClassName="pb-10">
        
        <View className="pb-4 border-b border-slate-200 dark:border-slate-800">
          <View className="flex-row items-center justify-between">
            <Text className="text-2xl font-bold text-slate-900 dark:text-white">
              Intervención #{params.id}
            </Text>
            <View className="bg-amber-100 px-3 py-1 rounded-full">
              <Text className="text-amber-700 font-semibold text-xs">
                Abierta
              </Text>
            </View>
          </View>
          <Text className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Centro: {params.siteName || `Centro ${params.siteId}`}
            {params.createdAt ? ` · ${timeAgo(params.createdAt)}` : ""}
          </Text>
        </View>

        <View className="mt-5">
          <Text className="text-lg font-bold text-slate-900 dark:text-white mb-3">
            Detalle del reporte
          </Text>

          <View className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
            <Text className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              MOTIVO REPORTADO
            </Text>
            <Text className="text-slate-800 dark:text-slate-200 text-base leading-6 mb-4">
              {params.reason || "Sin comentarios adicionales."}
            </Text>

            <View className="pt-3 border-t border-slate-100 dark:border-slate-700 gap-2">
              <View className="flex-row justify-between">
                <Text className="text-sm text-slate-500">Reportado por</Text>
                <Text className="text-sm font-medium text-slate-900 dark:text-white">
                  {params.openedBy || "Administrador"}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-sm text-slate-500">Fecha de creación</Text>
                <Text className="text-sm font-medium text-slate-900 dark:text-white">
                  {params.createdAt ? params.createdAt.slice(0, 16).replace("T", " · ") : "—"}

                </Text>
              </View>
            </View>
          </View>
        </View>

        <View className="mt-6">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-lg font-bold text-slate-900 dark:text-white">
              Centro y sensor asociado
            </Text>
            {params.siteId && (
              <TouchableOpacity
                onPress={() => router.push({ pathname: "/sites/[id]", params: { id: params.siteId } })}
                className="bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg"
              >
                <Text className="text-blue-600 font-semibold text-xs">
                  Ver centro
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <View className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
            {params.sensorName ? (
              <>
                <View className="flex-row justify-between items-start mb-3">
                  <View>
                    <Text className="text-base font-bold text-slate-900 dark:text-white">
                      {params.sensorName}
                    </Text>
                    <Text className="text-xs font-medium text-slate-400 uppercase">
                      {params.type}
                    </Text>
                  </View>
                  {params.lastReading !== "" && (
                    <Text className={`text-base font-bold ${sensorStatus?.color}`}>
                      {params.lastReading}{" "}
                      <Text className="text-xs font-normal text-slate-500">mg/L</Text>
                    </Text>
                  )}
                </View>

                <View className="pt-3 border-t border-slate-100 dark:border-slate-700 gap-2">
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-slate-500">Centro</Text>
                    <Text className="text-sm font-medium text-slate-900 dark:text-white">
                      {params.siteName || `Centro ${params.siteId}`}
                    </Text>
                  </View>
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-slate-500">Rango esperado</Text>
                    <Text className="text-sm font-medium text-slate-900 dark:text-white">
                      {params.oxygenMin} - {params.oxygenMax} mg/L
                    </Text>
                  </View>
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-slate-500">Estado actual</Text>
                    <Text className={`text-sm font-semibold ${sensorStatus?.color}`}>
                      ● {sensorStatus?.label}
                    </Text>
                  </View>
                </View>
              </>
            ) : (
              <View className="gap-2">
                <View className="flex-row justify-between">
                  <Text className="text-sm text-slate-500">Centro</Text>
                  <Text className="text-sm font-medium text-slate-900 dark:text-white">
                    {params.siteName || `Centro ${params.siteId}`}
                  </Text>
                </View>
                <View className="flex-row justify-between">
                  <Text className="text-sm text-slate-500">Sensor</Text>
                  <Text className="text-sm text-slate-500">
                    Intervención general (sin sensor específico)
                  </Text>
                </View>
              </View>
            )}
          </View>
        </View>

        <View className="mt-7">
          {!showCloseForm ? (
            <TouchableOpacity
              onPress={() => setShowCloseForm(true)}
              className="py-3.5 px-4 rounded-xl border border-blue-600 items-center"
            >
              <Text className="text-blue-600 font-semibold text-base">
                Cerrar intervención...
              </Text>
            </TouchableOpacity>
          ) : (
            <View className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 gap-4">
              <View className="flex-row justify-between items-center border-b border-slate-100 dark:border-slate-700 pb-3">
                <Text className="text-base font-bold text-slate-900 dark:text-white">
                  Cerrar intervención
                </Text>
                <TouchableOpacity onPress={() => { setShowCloseForm(false); setErrorMsg(null); }}>
                  <Text className="text-slate-500 text-sm">Cancelar</Text>
                </TouchableOpacity>
              </View>

              <View className="gap-2">
                <Text className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Resultado de la revisión
                </Text>
                {outcomes.map((item) => {
                  const isSelected = selectedOutcome === item.value;
                  return (
                    <TouchableOpacity
                      key={item.value}
                      onPress={() => {
                        setSelectedOutcome(item.value);
                        setErrorMsg(null);
                      }}
                      className={
                        "p-3 rounded-lg border " +
                        (isSelected
                          ? "border-blue-600 bg-blue-50 dark:bg-blue-900/20"
                          : "border-slate-200 dark:border-slate-700")
                      }
                    >
                      <Text
                        className={
                          "font-medium " +
                          (isSelected
                            ? "text-blue-700 dark:text-blue-400"
                            : "text-slate-800 dark:text-slate-200")
                        }
                      >
                        {item.string}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View className="gap-1.5">
                <Text className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Notas del técnico (opcional)
                </Text>
                <TextInput
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="Ej: Se limpió el sensor y volvió a transmitir..."
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                  className="border border-slate-200 dark:border-slate-700 rounded-lg p-3 text-slate-900 dark:text-white min-h-[80px]"
                />
              </View>

              {errorMsg && (
                <View className="bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border border-red-200 dark:border-red-800">
                  <Text className="text-red-600 dark:text-red-400 text-sm">
                    {errorMsg}
                  </Text>
                </View>
              )}

              <TouchableOpacity
                onPress={handleClose}
                disabled={submitting}
                className={
                  "py-3.5 rounded-xl items-center " +
                  (submitting ? "bg-blue-400" : "bg-blue-600")
                }
              >
                {submitting ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text className="text-white font-semibold text-base">
                    Confirmar cierre
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>

      </ScrollView>
    </View>
  );
}



                
