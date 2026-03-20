import { useState } from 'react'
import { getRaceSchedule, getRaceResults, getQualifyingResults } from '../api/ergast'
import { useApi } from '../hooks/useApi'
import { TEAM_COLORS, type Race, type RaceResult, type QualifyingResult } from '../types/f1'
import LoadingSpinner from '../components/LoadingSpinner'

function RaceResultsTable({ results }: { results: RaceResult[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-f1-muted text-left border-b border-f1-light-gray">
            <th className="pb-2 w-12">Pos</th>
            <th className="pb-2">Driver</th>
            <th className="pb-2">Team</th>
            <th className="pb-2">Grid</th>
            <th className="pb-2">Time</th>
            <th className="pb-2 text-right">Points</th>
          </tr>
        </thead>
        <tbody>
          {results.map((r) => (
            <tr key={r.number} className="border-b border-f1-light-gray/50 hover:bg-f1-light-gray/30">
              <td className="py-2 font-bold text-white">{r.positionText}</td>
              <td className="py-2">
                <div className="flex items-center gap-2">
                  <div
                    className="w-1 h-5 rounded-full"
                    style={{ backgroundColor: TEAM_COLORS[r.Constructor.constructorId] ?? '#888' }}
                  />
                  <span className="text-white">
                    {r.Driver.givenName} <span className="font-semibold uppercase">{r.Driver.familyName}</span>
                  </span>
                </div>
              </td>
              <td className="py-2 text-f1-muted">{r.Constructor.name}</td>
              <td className="py-2 text-f1-muted">{r.grid}</td>
              <td className="py-2 text-f1-muted">{r.Time?.time ?? r.status}</td>
              <td className="py-2 text-right font-medium text-white">{r.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function QualifyingTable({ results }: { results: QualifyingResult[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-f1-muted text-left border-b border-f1-light-gray">
            <th className="pb-2 w-12">Pos</th>
            <th className="pb-2">Driver</th>
            <th className="pb-2">Team</th>
            <th className="pb-2">Q1</th>
            <th className="pb-2">Q2</th>
            <th className="pb-2">Q3</th>
          </tr>
        </thead>
        <tbody>
          {results.map((r) => (
            <tr key={r.number} className="border-b border-f1-light-gray/50 hover:bg-f1-light-gray/30">
              <td className="py-2 font-bold text-white">{r.position}</td>
              <td className="py-2">
                <div className="flex items-center gap-2">
                  <div
                    className="w-1 h-5 rounded-full"
                    style={{ backgroundColor: TEAM_COLORS[r.Constructor.constructorId] ?? '#888' }}
                  />
                  <span className="text-white">
                    {r.Driver.givenName} <span className="font-semibold uppercase">{r.Driver.familyName}</span>
                  </span>
                </div>
              </td>
              <td className="py-2 text-f1-muted">{r.Constructor.name}</td>
              <td className="py-2 text-f1-muted font-mono">{r.Q1 ?? '-'}</td>
              <td className="py-2 text-f1-muted font-mono">{r.Q2 ?? '-'}</td>
              <td className="py-2 text-f1-muted font-mono">{r.Q3 ?? '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function Results() {
  const [selectedRound, setSelectedRound] = useState<string | null>(null)
  const [tab, setTab] = useState<'race' | 'qualifying'>('race')

  const { data: races, loading: racesLoading } = useApi(() => getRaceSchedule('current'), [])

  const pastRaces = (races ?? []).filter((r: Race) => new Date(r.date) < new Date())

  const round = selectedRound ?? pastRaces[pastRaces.length - 1]?.round

  const { data: raceData, loading: raceLoading } = useApi(
    () => (round ? getRaceResults('current', round) : Promise.resolve(null)),
    [round]
  )

  const { data: qualiData, loading: qualiLoading } = useApi(
    () => (round ? getQualifyingResults('current', round) : Promise.resolve(null)),
    [round]
  )

  if (racesLoading) return <LoadingSpinner message="Loading results..." />

  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-6">Race Results</h1>

      <div className="flex flex-wrap gap-2 mb-6">
        {pastRaces.map((race: Race) => (
          <button
            key={race.round}
            onClick={() => setSelectedRound(race.round)}
            className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
              race.round === round
                ? 'bg-f1-red text-white'
                : 'bg-f1-gray text-f1-muted hover:text-white'
            }`}
          >
            R{race.round} {race.Circuit.Location.country}
          </button>
        ))}
      </div>

      {round && (
        <>
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setTab('race')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                tab === 'race' ? 'bg-f1-red text-white' : 'bg-f1-gray text-f1-muted hover:text-white'
              }`}
            >
              Race
            </button>
            <button
              onClick={() => setTab('qualifying')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                tab === 'qualifying' ? 'bg-f1-red text-white' : 'bg-f1-gray text-f1-muted hover:text-white'
              }`}
            >
              Qualifying
            </button>
          </div>

          <div className="bg-f1-gray rounded-lg p-4">
            {tab === 'race' ? (
              raceLoading ? (
                <LoadingSpinner message="Loading race results..." />
              ) : raceData?.Results ? (
                <>
                  <h2 className="text-lg font-semibold text-white mb-4">{raceData.raceName}</h2>
                  <RaceResultsTable results={raceData.Results} />
                </>
              ) : (
                <p className="text-f1-muted text-center py-8">No race results available yet</p>
              )
            ) : qualiLoading ? (
              <LoadingSpinner message="Loading qualifying results..." />
            ) : qualiData?.QualifyingResults ? (
              <>
                <h2 className="text-lg font-semibold text-white mb-4">{qualiData.raceName} - Qualifying</h2>
                <QualifyingTable results={qualiData.QualifyingResults} />
              </>
            ) : (
              <p className="text-f1-muted text-center py-8">No qualifying results available yet</p>
            )}
          </div>
        </>
      )}
    </div>
  )
}
