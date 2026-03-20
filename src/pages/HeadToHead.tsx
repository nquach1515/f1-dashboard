import { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { getDriverList, getLapData, getSessionInfo } from '../api/openf1'
import { useApi } from '../hooks/useApi'
import LoadingSpinner from '../components/LoadingSpinner'

function StatCard({ label, val1, val2, name1, name2, color1, color2, lowerBetter = false }: {
  label: string
  val1: number | string
  val2: number | string
  name1: string
  name2: string
  color1: string
  color2: string
  lowerBetter?: boolean
}) {
  const n1 = typeof val1 === 'number' ? val1 : parseFloat(val1)
  const n2 = typeof val2 === 'number' ? val2 : parseFloat(val2)
  const winner = lowerBetter ? (n1 < n2 ? 1 : 2) : (n1 > n2 ? 1 : 2)

  return (
    <div className="bg-f1-gray rounded-lg p-4">
      <h4 className="text-xs text-f1-muted uppercase tracking-wider mb-3">{label}</h4>
      <div className="flex items-center justify-between">
        <div className={`text-left ${winner === 1 ? 'text-white' : 'text-f1-muted'}`}>
          <div className="text-xs mb-1">{name1}</div>
          <div className="text-xl font-bold" style={{ color: winner === 1 ? color1 : undefined }}>
            {typeof val1 === 'number' ? val1.toFixed(3) : val1}
          </div>
        </div>
        <div className="text-f1-muted text-xs">vs</div>
        <div className={`text-right ${winner === 2 ? 'text-white' : 'text-f1-muted'}`}>
          <div className="text-xs mb-1">{name2}</div>
          <div className="text-xl font-bold" style={{ color: winner === 2 ? color2 : undefined }}>
            {typeof val2 === 'number' ? val2.toFixed(3) : val2}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function HeadToHead() {
  const [driver1, setDriver1] = useState<number | null>(null)
  const [driver2, setDriver2] = useState<number | null>(null)

  const { data: sessions } = useApi(() => getSessionInfo('latest'), [])
  const session = sessions?.[0]
  const sessionKey = session?.session_key ?? 'latest'

  const { data: drivers, loading } = useApi(() => getDriverList(sessionKey), [sessionKey])

  const uniqueDrivers = drivers
    ? Array.from(new Map(drivers.map((d: any) => [d.driver_number, d])).values())
    : []

  const { data: laps1 } = useApi(
    () => (driver1 ? getLapData(sessionKey, driver1) : Promise.resolve([])),
    [sessionKey, driver1]
  )
  const { data: laps2 } = useApi(
    () => (driver2 ? getLapData(sessionKey, driver2) : Promise.resolve([])),
    [sessionKey, driver2]
  )

  const d1 = uniqueDrivers.find((d: any) => d.driver_number === driver1) as any
  const d2 = uniqueDrivers.find((d: any) => d.driver_number === driver2) as any

  const validLaps1 = (laps1 ?? []).filter((l: any) => l.lap_duration && l.lap_duration > 0)
  const validLaps2 = (laps2 ?? []).filter((l: any) => l.lap_duration && l.lap_duration > 0)

  const avg1 = validLaps1.length ? validLaps1.reduce((s: number, l: any) => s + l.lap_duration, 0) / validLaps1.length : 0
  const avg2 = validLaps2.length ? validLaps2.reduce((s: number, l: any) => s + l.lap_duration, 0) / validLaps2.length : 0
  const best1 = validLaps1.length ? Math.min(...validLaps1.map((l: any) => l.lap_duration)) : 0
  const best2 = validLaps2.length ? Math.min(...validLaps2.map((l: any) => l.lap_duration)) : 0
  const std1 = validLaps1.length
    ? Math.sqrt(validLaps1.reduce((s: number, l: any) => s + (l.lap_duration - avg1) ** 2, 0) / validLaps1.length)
    : 0
  const std2 = validLaps2.length
    ? Math.sqrt(validLaps2.reduce((s: number, l: any) => s + (l.lap_duration - avg2) ** 2, 0) / validLaps2.length)
    : 0

  const color1 = `#${d1?.team_colour ?? 'e10600'}`
  const color2 = `#${d2?.team_colour ?? '3671C6'}`

  const comparisonData = [
    { metric: 'Best Lap', [d1?.name_acronym ?? 'D1']: best1, [d2?.name_acronym ?? 'D2']: best2 },
    { metric: 'Avg Lap', [d1?.name_acronym ?? 'D1']: avg1, [d2?.name_acronym ?? 'D2']: avg2 },
    { metric: 'Consistency', [d1?.name_acronym ?? 'D1']: std1, [d2?.name_acronym ?? 'D2']: std2 },
  ]

  if (loading) return <LoadingSpinner message="Loading driver data..." />

  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-2">Head to Head</h1>
      {session && (
        <p className="text-f1-muted text-sm mb-6">
          {session.session_name} - {session.circuit_short_name}, {session.country_name}
        </p>
      )}

      <div className="flex gap-4 mb-6">
        <div className="flex-1">
          <label className="text-xs text-f1-muted block mb-1">Driver 1</label>
          <select
            value={driver1 ?? ''}
            onChange={(e) => setDriver1(e.target.value ? Number(e.target.value) : null)}
            className="w-full bg-f1-gray border border-f1-light-gray rounded-lg px-3 py-2 text-white text-sm"
          >
            <option value="">Select driver</option>
            {uniqueDrivers.map((d: any) => (
              <option key={d.driver_number} value={d.driver_number}>
                {d.name_acronym} - {d.full_name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-end pb-2 text-f1-muted font-bold">VS</div>
        <div className="flex-1">
          <label className="text-xs text-f1-muted block mb-1">Driver 2</label>
          <select
            value={driver2 ?? ''}
            onChange={(e) => setDriver2(e.target.value ? Number(e.target.value) : null)}
            className="w-full bg-f1-gray border border-f1-light-gray rounded-lg px-3 py-2 text-white text-sm"
          >
            <option value="">Select driver</option>
            {uniqueDrivers.map((d: any) => (
              <option key={d.driver_number} value={d.driver_number}>
                {d.name_acronym} - {d.full_name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {driver1 && driver2 && d1 && d2 && validLaps1.length > 0 && validLaps2.length > 0 ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard label="Best Lap Time" val1={best1} val2={best2} name1={d1.name_acronym} name2={d2.name_acronym} color1={color1} color2={color2} lowerBetter />
            <StatCard label="Average Lap Time" val1={avg1} val2={avg2} name1={d1.name_acronym} name2={d2.name_acronym} color1={color1} color2={color2} lowerBetter />
            <StatCard label="Consistency (Std Dev)" val1={std1} val2={std2} name1={d1.name_acronym} name2={d2.name_acronym} color1={color1} color2={color2} lowerBetter />
          </div>

          <div className="bg-f1-gray rounded-lg p-4">
            <h3 className="text-sm font-semibold text-f1-muted mb-4 uppercase">Comparison</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={comparisonData} barGap={8}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2d2d3f" />
                <XAxis dataKey="metric" stroke="#9ca3af" fontSize={12} />
                <YAxis stroke="#9ca3af" fontSize={12} />
                <Tooltip contentStyle={{ background: '#1e1e2e', border: '1px solid #2d2d3f', borderRadius: 8 }} />
                <Bar dataKey={d1.name_acronym} fill={color1} radius={[4, 4, 0, 0]} />
                <Bar dataKey={d2.name_acronym} fill={color2} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        <div className="bg-f1-gray rounded-lg p-8 text-center text-f1-muted">
          {driver1 && driver2
            ? 'Loading comparison data...'
            : 'Select two drivers to compare their performance'}
        </div>
      )}
    </div>
  )
}
