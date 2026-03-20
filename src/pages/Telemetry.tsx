import { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { getDriverList, getLapData, getSessionInfo } from '../api/openf1'
import { useApi } from '../hooks/useApi'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Telemetry() {
  const [driver1, setDriver1] = useState<number | null>(null)
  const [driver2, setDriver2] = useState<number | null>(null)

  const { data: sessions } = useApi(() => getSessionInfo('latest'), [])
  const session = sessions?.[0]
  const sessionKey = session?.session_key ?? 'latest'

  const { data: drivers, loading: driversLoading } = useApi(
    () => getDriverList(sessionKey),
    [sessionKey]
  )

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

  const d1Info = uniqueDrivers.find((d: any) => d.driver_number === driver1)
  const d2Info = uniqueDrivers.find((d: any) => d.driver_number === driver2)

  const chartData = (laps1 ?? []).map((lap: any, i: number) => ({
    lap: lap.lap_number,
    [d1Info?.name_acronym ?? 'Driver 1']: lap.lap_duration,
    [d2Info?.name_acronym ?? 'Driver 2']: laps2?.[i]?.lap_duration ?? null,
  }))

  if (driversLoading) return <LoadingSpinner message="Loading telemetry data..." />

  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-2">Telemetry</h1>
      {session && (
        <p className="text-f1-muted text-sm mb-6">
          {session.session_name} - {session.circuit_short_name}, {session.country_name}
        </p>
      )}

      <div className="flex gap-4 mb-6">
        <div>
          <label className="text-xs text-f1-muted block mb-1">Driver 1</label>
          <select
            value={driver1 ?? ''}
            onChange={(e) => setDriver1(e.target.value ? Number(e.target.value) : null)}
            className="bg-f1-gray border border-f1-light-gray rounded-lg px-3 py-2 text-white text-sm"
          >
            <option value="">Select driver</option>
            {uniqueDrivers.map((d: any) => (
              <option key={d.driver_number} value={d.driver_number}>
                {d.name_acronym} - {d.full_name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs text-f1-muted block mb-1">Driver 2</label>
          <select
            value={driver2 ?? ''}
            onChange={(e) => setDriver2(e.target.value ? Number(e.target.value) : null)}
            className="bg-f1-gray border border-f1-light-gray rounded-lg px-3 py-2 text-white text-sm"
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

      {driver1 && chartData.length > 0 ? (
        <div className="space-y-6">
          <div className="bg-f1-gray rounded-lg p-4">
            <h3 className="text-sm font-semibold text-f1-muted mb-4 uppercase">Lap Times Comparison</h3>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2d2d3f" />
                <XAxis
                  dataKey="lap"
                  stroke="#9ca3af"
                  fontSize={12}
                  label={{ value: 'Lap', position: 'bottom', fill: '#9ca3af' }}
                />
                <YAxis
                  stroke="#9ca3af"
                  fontSize={12}
                  domain={['auto', 'auto']}
                  label={{ value: 'Time (s)', angle: -90, position: 'insideLeft', fill: '#9ca3af' }}
                />
                <Tooltip
                  contentStyle={{ background: '#1e1e2e', border: '1px solid #2d2d3f', borderRadius: 8 }}
                  labelStyle={{ color: '#fff' }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey={d1Info?.name_acronym ?? 'Driver 1'}
                  stroke={`#${d1Info?.team_colour ?? 'e10600'}`}
                  strokeWidth={2}
                  dot={false}
                  connectNulls
                />
                {driver2 && (
                  <Line
                    type="monotone"
                    dataKey={d2Info?.name_acronym ?? 'Driver 2'}
                    stroke={`#${d2Info?.team_colour ?? '3671C6'}`}
                    strokeWidth={2}
                    dot={false}
                    connectNulls
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        <div className="bg-f1-gray rounded-lg p-8 text-center text-f1-muted">
          Select at least one driver to view telemetry data
        </div>
      )}
    </div>
  )
}
