import { useState, useEffect, useCallback } from 'react'
import { getSessionInfo, getDriverList, getLocationData, getDriverPositions } from '../api/openf1'
import LoadingSpinner from '../components/LoadingSpinner'

interface DriverInfo {
  driver_number: number
  name_acronym: string
  team_colour: string
  team_name: string
  full_name: string
}

interface DriverLocation {
  x: number
  y: number
}

interface PositionInfo {
  driver_number: number
  position: number
}

function TrackMap({
  drivers,
  locations,
}: {
  drivers: DriverInfo[]
  locations: Record<number, DriverLocation>
}) {
  const allLocs = Object.values(locations)
  if (allLocs.length === 0) {
    return (
      <div className="bg-f1-gray rounded-lg p-8 text-center text-f1-muted">
        Waiting for location data...
      </div>
    )
  }

  const xs = allLocs.map((l) => l.x)
  const ys = allLocs.map((l) => l.y)
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)
  const padding = 40
  const width = 800
  const height = 600
  const rangeX = maxX - minX || 1
  const rangeY = maxY - minY || 1
  const scale = Math.min((width - padding * 2) / rangeX, (height - padding * 2) / rangeY)

  function toSvg(x: number, y: number) {
    return {
      x: padding + (x - minX) * scale,
      y: padding + (y - minY) * scale,
    }
  }

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full bg-f1-gray rounded-lg">
      {drivers.map((d) => {
        const loc = locations[d.driver_number]
        if (!loc) return null
        const pos = toSvg(loc.x, loc.y)
        const color = `#${d.team_colour || '888888'}`
        return (
          <g key={d.driver_number}>
            <circle cx={pos.x} cy={pos.y} r={12} fill={color} opacity={0.9} />
            <text
              x={pos.x}
              y={pos.y + 1}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={8}
              fontWeight="bold"
              fill="white"
            >
              {d.name_acronym}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

function Leaderboard({
  drivers,
  positions,
}: {
  drivers: DriverInfo[]
  positions: PositionInfo[]
}) {
  const sorted = [...positions].sort((a, b) => a.position - b.position)
  const driverMap = new Map(drivers.map((d) => [d.driver_number, d]))

  return (
    <div className="bg-f1-gray rounded-lg p-4">
      <h3 className="text-sm font-semibold text-f1-muted mb-3 uppercase tracking-wider">
        Live Positions
      </h3>
      <div className="space-y-1">
        {sorted.map((p) => {
          const d = driverMap.get(p.driver_number)
          if (!d) return null
          return (
            <div
              key={p.driver_number}
              className="flex items-center gap-2 py-1 text-sm"
            >
              <span className="w-6 text-right font-bold text-f1-muted">{p.position}</span>
              <div
                className="w-1 h-5 rounded-full"
                style={{ backgroundColor: `#${d.team_colour || '888'}` }}
              />
              <span className="font-medium text-white">{d.name_acronym}</span>
              <span className="text-xs text-f1-muted ml-auto">{d.team_name}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function Live() {
  const [session, setSession] = useState<any>(null)
  const [drivers, setDrivers] = useState<DriverInfo[]>([])
  const [locations, setLocations] = useState<Record<number, DriverLocation>>({})
  const [positions, setPositions] = useState<PositionInfo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchData = useCallback(async () => {
    try {
      const [sessions] = await Promise.all([getSessionInfo('latest')])
      const sess = sessions[0]
      if (!sess) {
        setError('No active session found')
        setLoading(false)
        return
      }
      setSession(sess)

      const [driverList, posData] = await Promise.all([
        getDriverList(sess.session_key),
        getDriverPositions(sess.session_key),
      ])

      const uniqueDrivers = new Map<number, DriverInfo>()
      driverList.forEach((d: any) => {
        uniqueDrivers.set(d.driver_number, {
          driver_number: d.driver_number,
          name_acronym: d.name_acronym,
          team_colour: d.team_colour,
          team_name: d.team_name,
          full_name: d.full_name,
        })
      })
      setDrivers(Array.from(uniqueDrivers.values()))

      const latestPos = new Map<number, number>()
      posData.forEach((p: any) => {
        latestPos.set(p.driver_number, p.position)
      })
      setPositions(
        Array.from(latestPos.entries()).map(([driver_number, position]) => ({
          driver_number,
          position,
        }))
      )

      // Fetch location data for each driver (latest only)
      const locPromises = Array.from(uniqueDrivers.keys()).map(async (driverNum) => {
        try {
          const locData = await getLocationData(sess.session_key, driverNum)
          if (locData.length > 0) {
            const latest = locData[locData.length - 1]
            return { driver_number: driverNum, x: latest.x, y: latest.y }
          }
        } catch {
          // Skip drivers with no location data
        }
        return null
      })

      const locResults = await Promise.all(locPromises)
      const newLocations: Record<number, DriverLocation> = {}
      locResults.forEach((r) => {
        if (r) newLocations[r.driver_number] = { x: r.x, y: r.y }
      })
      setLocations(newLocations)
      setLoading(false)
    } catch (err: any) {
      setError(err.message)
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 10000)
    return () => clearInterval(interval)
  }, [fetchData])

  if (loading) return <LoadingSpinner message="Connecting to live session..." />
  if (error) {
    return (
      <div className="text-center py-20">
        <h1 className="text-3xl font-bold text-white mb-4">Live Session Tracker</h1>
        <div className="bg-f1-gray rounded-lg p-8 max-w-lg mx-auto">
          <p className="text-f1-muted mb-2">No live session currently active</p>
          <p className="text-sm text-f1-muted">
            When a practice, qualifying, or race session is live, this page will show all drivers
            plotted on the circuit map in real time.
          </p>
          {session && (
            <div className="mt-4 text-sm">
              <p className="text-f1-muted">Last session: <span className="text-white">{session.session_name}</span></p>
              <p className="text-f1-muted">{session.circuit_short_name} - {session.country_name}</p>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Live Session</h1>
          {session && (
            <p className="text-f1-muted text-sm mt-1">
              {session.session_name} - {session.circuit_short_name}, {session.country_name}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-sm text-green-400">Live</span>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <TrackMap drivers={drivers} locations={locations} />
        </div>
        <div>
          <Leaderboard drivers={drivers} positions={positions} />
        </div>
      </div>
    </div>
  )
}
