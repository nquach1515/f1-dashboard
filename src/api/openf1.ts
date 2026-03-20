const BASE_URL = 'https://api.openf1.org/v1'

async function fetchApi<T>(endpoint: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${endpoint}`)
  if (!res.ok) throw new Error(`OpenF1 API error: ${res.status}`)
  return res.json()
}

export async function getSessionInfo(sessionKey: string | number = 'latest') {
  return fetchApi<any[]>(`/sessions?session_key=${sessionKey}`)
}

export async function getDriverPositions(sessionKey: string | number = 'latest') {
  return fetchApi<any[]>(`/position?session_key=${sessionKey}`)
}

export async function getLocationData(sessionKey: string | number = 'latest', driverNumber?: number) {
  let url = `/location?session_key=${sessionKey}`
  if (driverNumber) url += `&driver_number=${driverNumber}`
  return fetchApi<any[]>(url)
}

export async function getDriverList(sessionKey: string | number = 'latest') {
  return fetchApi<any[]>(`/drivers?session_key=${sessionKey}`)
}

export async function getStints(sessionKey: string | number = 'latest') {
  return fetchApi<any[]>(`/stints?session_key=${sessionKey}`)
}

export async function getCarData(sessionKey: string | number = 'latest', driverNumber: number) {
  return fetchApi<any[]>(`/car_data?session_key=${sessionKey}&driver_number=${driverNumber}`)
}

export async function getLapData(sessionKey: string | number = 'latest', driverNumber?: number) {
  let url = `/laps?session_key=${sessionKey}`
  if (driverNumber) url += `&driver_number=${driverNumber}`
  return fetchApi<any[]>(url)
}
