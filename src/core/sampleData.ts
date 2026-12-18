/**
 * The "Explore with Demo Squad" data. Pure: give it today's date and an id
 * maker and it returns a whole Dataset, so it can be tested and never
 * half-writes storage.
 */
import { addDays } from './dates'
import { DEFAULT_SETTINGS, type Dataset, type Match, type Player, type Session } from './schema'

type Roster = Pick<Player, 'first_name' | 'last_name' | 'number' | 'position' | 'dob' | 'parent_name' | 'parent_phone' | 'medical_notes'>

const ROSTER: readonly Roster[] = [
  { first_name: 'Marcus', last_name: 'Rivera', number: '1', position: 'GK', dob: '2016-03-12', parent_name: 'Carlos Rivera', parent_phone: '555-0101', medical_notes: '' },
  { first_name: 'Jayden', last_name: 'Thompson', number: '4', position: 'DEF', dob: '2015-07-22', parent_name: 'Lisa Thompson', parent_phone: '555-0102', medical_notes: '' },
  { first_name: 'Amara', last_name: 'Johnson', number: '6', position: 'DEF', dob: '2016-01-05', parent_name: 'Grace Johnson', parent_phone: '555-0103', medical_notes: 'Mild asthma - has inhaler' },
  { first_name: 'Tyler', last_name: 'Chen', number: '8', position: 'MID', dob: '2015-09-18', parent_name: 'Wei Chen', parent_phone: '555-0104', medical_notes: '' },
  { first_name: 'Sofia', last_name: 'Martinez', number: '10', position: 'MID', dob: '2016-04-30', parent_name: 'Ana Martinez', parent_phone: '555-0105', medical_notes: '' },
  { first_name: 'Noah', last_name: 'Williams', number: '7', position: 'FWD', dob: '2015-11-14', parent_name: 'James Williams', parent_phone: '555-0106', medical_notes: '' },
  { first_name: 'Layla', last_name: 'Brown', number: '9', position: 'FWD', dob: '2016-02-28', parent_name: 'Donna Brown', parent_phone: '555-0107', medical_notes: '' },
  { first_name: 'Ethan', last_name: 'Davis', number: '3', position: 'DEF', dob: '2015-08-09', parent_name: 'Paul Davis', parent_phone: '555-0108', medical_notes: '' },
  { first_name: 'Mia', last_name: 'Garcia', number: '11', position: 'FWD', dob: '2016-06-17', parent_name: 'Rosa Garcia', parent_phone: '555-0109', medical_notes: '' },
  { first_name: 'Liam', last_name: 'Wilson', number: '5', position: 'MID', dob: '2015-12-03', parent_name: 'Kate Wilson', parent_phone: '555-0110', medical_notes: '' },
  { first_name: 'Zoe', last_name: 'Anderson', number: '2', position: 'DEF', dob: '2016-05-21', parent_name: 'Beth Anderson', parent_phone: '555-0111', medical_notes: '' },
  { first_name: 'Caleb', last_name: 'Lee', number: '12', position: 'MID', dob: '2015-10-08', parent_name: 'John Lee', parent_phone: '555-0112', medical_notes: '' },
]

export function buildSampleData(today: string, newId: () => string, now: string): Dataset {
  const players: Player[] = ROSTER.map((p) => ({
    ...p,
    id: newId(),
    parent_email: '',
    status: 'active',
    created_at: now,
  }))
  const id = (i: number): string => players[i]?.id ?? ''

  const sessions: Session[] = [
    {
      id: newId(),
      date: addDays(today, -7),
      theme: '1v1 Attacking & Defending',
      location: 'Riverside Fields - Field 2',
      duration_minutes: 60,
      drills: ['wu03', 'dr01', 'de01', 'ss01', 'cd02'].map((drill_id) => ({ drill_id, source: 'library' })),
      attendance: players.map((p, i) => ({ player_id: p.id, status: i === 2 || i === 8 ? 'absent' : 'present' })),
      post_session_notes: 'Good energy today. Tyler and Sofia linking up well in midfield. Jayden needs to work on staying goal-side. End the session earlier next time - kids were tired by the SSG.',
      status: 'done',
      created_at: now,
    },
    {
      id: newId(),
      date: addDays(today, 3),
      theme: 'Passing & Possession',
      location: 'Riverside Fields - Field 2',
      duration_minutes: 60,
      drills: ['wu01', 'pa01', 'pa03', 'pa13', 'ss03', 'cd05'].map((drill_id) => ({ drill_id, source: 'library' })),
      attendance: [],
      post_session_notes: '',
      status: 'planned',
      created_at: now,
    },
  ]

  const matches: Match[] = [
    {
      id: newId(),
      date: addDays(today, -4),
      opponent: 'Eastside FC',
      home_away: 'home',
      competition: 'league',
      our_score: 3,
      their_score: 1,
      appearances: players.map((p) => ({ player_id: p.id, played: 'started' })),
      goals: [
        { player_id: id(6), minute: 12 },
        { player_id: id(5), minute: 28 },
        { player_id: id(6), minute: 44 },
      ],
      assists: [
        { player_id: id(3), minute: 12 },
        { player_id: id(4), minute: 28 },
      ],
      match_notes: 'Great team performance. Layla was excellent with 2 goals. Defended well in the second half when they pushed forward. Need to work on set pieces.',
      created_at: now,
    },
  ]

  return {
    players,
    sessions,
    matches,
    customDrills: [],
    settings: {
      ...DEFAULT_SETTINGS,
      team_name: 'Riverside FC',
      age_group: 'U10',
      state: 'CA',
      home_ground: 'Riverside Fields',
      season_start: addDays(today, -60),
      season_end: addDays(today, 60),
      coach_name: 'Coach Taylor',
    },
    onboarded: true,
  }
}
