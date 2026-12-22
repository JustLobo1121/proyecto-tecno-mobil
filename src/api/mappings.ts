interface Mapping {
    value: string
    string: string
}

const meditions: Mapping[] = [{value: "oxygen", string: "Oxígeno"}]
export const outcomes: Mapping[] = [
    {value: "reconfigured", string: "Sensor reconfigurado"},
    {value: "replaced", string: "Sensor reemplazado"},
    {value: "back_online", string: "Sensor operativo"},
    {value: "no_fault_found", string: "Sensor sin fallas"}
]
const positions = [{value: "jaula", string: "Jaula"}, {value: "ponton", string: "Pontón"}]

function map(array, value) {
    const element = array.find(e => e.value === value)
    return element ? element.string : value
}

export function mapMedition(value: any) {
    return map(meditions, value)
}

export function mapOutcome(value: any) {
    return map(outcomes, value)
}

export function mapPosition(value: any) {
    return map(positions, value)
}

// Specific to Interventions, avoids a race condition in which the array is empty
export function findSites(array, item) {
    const element = array.find((site) => site.id === item.site_id)
    return element ? element.name : ""
}