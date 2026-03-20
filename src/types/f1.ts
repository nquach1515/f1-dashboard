export interface DriverStanding {
  position: number
  positionText: string
  points: number
  wins: number
  Driver: {
    driverId: string
    permanentNumber: string
    code: string
    givenName: string
    familyName: string
    nationality: string
  }
  Constructors: {
    constructorId: string
    name: string
    nationality: string
  }[]
}

export interface ConstructorStanding {
  position: number
  positionText: string
  points: number
  wins: number
  Constructor: {
    constructorId: string
    name: string
    nationality: string
  }
}

export interface Race {
  season: string
  round: string
  raceName: string
  Circuit: {
    circuitId: string
    circuitName: string
    Location: {
      lat: string
      long: string
      locality: string
      country: string
    }
  }
  date: string
  time?: string
  FirstPractice?: { date: string; time: string }
  SecondPractice?: { date: string; time: string }
  ThirdPractice?: { date: string; time: string }
  Qualifying?: { date: string; time: string }
  Sprint?: { date: string; time: string }
}

export interface RaceResult {
  number: string
  position: string
  positionText: string
  points: string
  Driver: {
    driverId: string
    code: string
    givenName: string
    familyName: string
  }
  Constructor: {
    constructorId: string
    name: string
  }
  grid: string
  laps: string
  status: string
  Time?: { millis: string; time: string }
  FastestLap?: {
    rank: string
    lap: string
    Time: { time: string }
    AverageSpeed: { units: string; speed: string }
  }
}

export interface QualifyingResult {
  number: string
  position: string
  Driver: {
    driverId: string
    code: string
    givenName: string
    familyName: string
  }
  Constructor: {
    constructorId: string
    name: string
  }
  Q1?: string
  Q2?: string
  Q3?: string
}

export const TEAM_COLORS: Record<string, string> = {
  red_bull: '#3671C6',
  ferrari: '#E8002D',
  mercedes: '#27F4D2',
  mclaren: '#FF8000',
  aston_martin: '#229971',
  alpine: '#0093CC',
  williams: '#64C4FF',
  rb: '#6692FF',
  sauber: '#52E252',
  haas: '#B6BABD',
  // Aliases
  alphatauri: '#6692FF',
  alfa: '#52E252',
}
