const BASE_URL = 'https://api.jolpi.ca/ergast/f1'

async function fetchApi<T>(endpoint: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${endpoint}`)
  if (!res.ok) throw new Error(`API error: ${res.status}`)
  return res.json()
}

export async function getDriverStandings(season: string | number = 'current') {
  const data = await fetchApi<any>(`/${season}/driverstandings/`)
  return data.MRData.StandingsTable.StandingsLists[0]?.DriverStandings ?? []
}

export async function getConstructorStandings(season: string | number = 'current') {
  const data = await fetchApi<any>(`/${season}/constructorstandings/`)
  return data.MRData.StandingsTable.StandingsLists[0]?.ConstructorStandings ?? []
}

export async function getRaceSchedule(season: string | number = 'current') {
  const data = await fetchApi<any>(`/${season}/`)
  return data.MRData.RaceTable.Races ?? []
}

export async function getRaceResults(season: string | number, round: string | number) {
  const data = await fetchApi<any>(`/${season}/${round}/results/`)
  return data.MRData.RaceTable.Races[0] ?? null
}

export async function getQualifyingResults(season: string | number, round: string | number) {
  const data = await fetchApi<any>(`/${season}/${round}/qualifying/`)
  return data.MRData.RaceTable.Races[0] ?? null
}

export async function getSeasons() {
  const data = await fetchApi<any>(`/seasons/?limit=100`)
  return data.MRData.SeasonTable.Seasons ?? []
}
