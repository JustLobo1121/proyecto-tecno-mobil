import { apiFetch, toQuery } from "./client"

export const getInterventions = (params: Record<string, any> = {}) =>
    apiFetch(`/interventions${toQuery({ status: "open", ...params })}`)

export const closeIntervention = (id: string | number, data: { outcome: string; outcome_notes?: string }) =>
    apiFetch(`/interventions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    })