import { getRaceSchedule } from '../api/ergast'
import { useApi } from '../hooks/useApi'
import { type Race } from '../types/f1'
import LoadingSpinner from '../components/LoadingSpinner'

function formatDate(date: string, time?: string): string {
  const d = new Date(time ? `${date}T${time}` : date)
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    ...(time ? { hour: '2-digit', minute: '2-digit' } : {}),
  })
}

function isPast(date: string): boolean {
  return new Date(date) < new Date()
}

function isNext(races: Race[]): number {
  const now = new Date()
  return races.findIndex((r) => new Date(r.date) >= now)
}

export default function Calendar() {
  const { data: races, loading } = useApi(() => getRaceSchedule('current'), [])

  if (loading) return <LoadingSpinner message="Loading race calendar..." />

  const nextIdx = isNext(races ?? [])

  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-6">Race Calendar</h1>
      <div className="space-y-3">
        {(races ?? []).map((race: Race, i: number) => {
          const past = isPast(race.date)
          const isNextRace = i === nextIdx
          return (
            <div
              key={race.round}
              className={`bg-f1-gray rounded-lg p-4 flex items-center gap-4 transition-colors ${
                isNextRace ? 'ring-2 ring-f1-red' : ''
              } ${past ? 'opacity-60' : ''}`}
            >
              <div className="text-center w-14">
                <div className="text-2xl font-bold text-white">R{race.round}</div>
                {isNextRace && (
                  <span className="text-[10px] bg-f1-red text-white px-1.5 py-0.5 rounded-full uppercase font-bold">
                    Next
                  </span>
                )}
              </div>
              <div className="w-px h-12 bg-f1-light-gray" />
              <div className="flex-1">
                <div className="font-semibold text-white text-lg">{race.raceName}</div>
                <div className="text-sm text-f1-muted">
                  {race.Circuit.circuitName} &middot; {race.Circuit.Location.locality}, {race.Circuit.Location.country}
                </div>
              </div>
              <div className="text-right">
                <div className="text-white font-medium">{formatDate(race.date, race.time)}</div>
                <div className="text-xs text-f1-muted mt-1 space-x-3">
                  {race.Sprint && <span>Sprint Weekend</span>}
                  {race.Qualifying && (
                    <span>Quali: {formatDate(race.Qualifying.date, race.Qualifying.time)}</span>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
