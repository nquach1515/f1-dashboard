import { useState } from 'react'
import { getDriverStandings, getConstructorStandings } from '../api/ergast'
import { useApi } from '../hooks/useApi'
import { TEAM_COLORS, type DriverStanding, type ConstructorStanding } from '../types/f1'
import LoadingSpinner from '../components/LoadingSpinner'

function getTeamColor(constructorId: string): string {
  return TEAM_COLORS[constructorId] ?? '#888'
}

function DriverTable({ standings }: { standings: DriverStanding[] }) {
  const maxPoints = standings[0]?.points ?? 1
  return (
    <div className="space-y-2">
      {standings.map((s) => {
        const teamColor = getTeamColor(s.Constructors[0]?.constructorId ?? '')
        const barWidth = (s.points / maxPoints) * 100
        return (
          <div
            key={s.Driver.driverId}
            className="bg-f1-gray rounded-lg p-3 flex items-center gap-4 hover:bg-f1-light-gray transition-colors"
          >
            <span className="text-2xl font-bold w-10 text-right text-f1-muted">
              {s.position}
            </span>
            <div
              className="w-1 h-10 rounded-full"
              style={{ backgroundColor: teamColor }}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-2">
                <span className="font-semibold text-white">
                  {s.Driver.givenName} <span className="uppercase">{s.Driver.familyName}</span>
                </span>
                <span className="text-xs text-f1-muted">
                  {s.Constructors[0]?.name}
                </span>
              </div>
              <div className="mt-1 h-1.5 bg-f1-light-gray rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${barWidth}%`, backgroundColor: teamColor }}
                />
              </div>
            </div>
            <div className="text-right">
              <span className="text-xl font-bold text-white">{s.points}</span>
              <span className="text-xs text-f1-muted ml-1">PTS</span>
            </div>
            <div className="text-right w-16">
              <span className="text-sm text-f1-muted">{s.wins} wins</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function ConstructorTable({ standings }: { standings: ConstructorStanding[] }) {
  const maxPoints = standings[0]?.points ?? 1
  return (
    <div className="space-y-2">
      {standings.map((s) => {
        const teamColor = getTeamColor(s.Constructor.constructorId)
        const barWidth = (s.points / maxPoints) * 100
        return (
          <div
            key={s.Constructor.constructorId}
            className="bg-f1-gray rounded-lg p-3 flex items-center gap-4 hover:bg-f1-light-gray transition-colors"
          >
            <span className="text-2xl font-bold w-10 text-right text-f1-muted">
              {s.position}
            </span>
            <div
              className="w-1 h-10 rounded-full"
              style={{ backgroundColor: teamColor }}
            />
            <div className="flex-1 min-w-0">
              <span className="font-semibold text-white text-lg">{s.Constructor.name}</span>
              <div className="mt-1 h-1.5 bg-f1-light-gray rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${barWidth}%`, backgroundColor: teamColor }}
                />
              </div>
            </div>
            <div className="text-right">
              <span className="text-xl font-bold text-white">{s.points}</span>
              <span className="text-xs text-f1-muted ml-1">PTS</span>
            </div>
            <div className="text-right w-16">
              <span className="text-sm text-f1-muted">{s.wins} wins</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default function Standings() {
  const [tab, setTab] = useState<'drivers' | 'constructors'>('drivers')
  const [season, setSeason] = useState('current')

  const { data: drivers, loading: driversLoading } = useApi(
    () => getDriverStandings(season),
    [season]
  )
  const { data: constructors, loading: constructorsLoading } = useApi(
    () => getConstructorStandings(season),
    [season]
  )

  const seasons = Array.from({ length: 10 }, (_, i) => String(2025 - i))

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-white">Championship Standings</h1>
        <select
          value={season}
          onChange={(e) => setSeason(e.target.value)}
          className="bg-f1-gray border border-f1-light-gray rounded-lg px-3 py-2 text-white text-sm"
        >
          <option value="current">Current Season</option>
          {seasons.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setTab('drivers')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            tab === 'drivers' ? 'bg-f1-red text-white' : 'bg-f1-gray text-f1-muted hover:text-white'
          }`}
        >
          Drivers
        </button>
        <button
          onClick={() => setTab('constructors')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            tab === 'constructors' ? 'bg-f1-red text-white' : 'bg-f1-gray text-f1-muted hover:text-white'
          }`}
        >
          Constructors
        </button>
      </div>

      {tab === 'drivers' ? (
        driversLoading ? (
          <LoadingSpinner message="Loading driver standings..." />
        ) : (
          <DriverTable standings={drivers ?? []} />
        )
      ) : constructorsLoading ? (
        <LoadingSpinner message="Loading constructor standings..." />
      ) : (
        <ConstructorTable standings={constructors ?? []} />
      )}
    </div>
  )
}
