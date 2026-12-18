import { describe, expect, it } from 'vitest'
import { attendanceReport, backupFileName, createBackup, describeDataset, parseBackup } from './backup'
import { player, session } from './fixtures'
import { EMPTY_DATASET, type Dataset } from './schema'

const data: Dataset = {
  ...EMPTY_DATASET,
  players: [player({ id: 'p1', first_name: 'Layla', last_name: 'Brown' })],
  sessions: [session({ id: 's1', date: '2026-12-01', theme: 'Finishing', attendance: [{ player_id: 'p1', status: 'late' }] })],
  settings: { ...EMPTY_DATASET.settings, team_name: 'Riverside FC' },
  onboarded: true,
}

describe('backup', () => {
  it('round-trips a dataset through a backup file', () => {
    const file = JSON.stringify(createBackup(data, '2026-12-18T10:00:00.000Z'))
    const parsed = parseBackup(file)
    expect(parsed).toEqual({ ok: true, data })
  })

  it('restores a v2.0 backup that stored values as JSON strings', () => {
    const legacy = JSON.stringify({
      version: '2.0',
      data: { charter_players: JSON.stringify([{ id: 'p1', first_name: 'Old', last_name: 'Save' }]), charter_onboarded: 'true' },
    })
    const parsed = parseBackup(legacy)
    expect(parsed.ok && parsed.data.players[0]?.first_name).toBe('Old')
  })

  it('rejects files that are not Charter backups', () => {
    expect(parseBackup('not json')).toMatchObject({ ok: false })
    expect(parseBackup('{"hello":"world"}')).toMatchObject({ ok: false })
    expect(parseBackup('{"data":{"other_app":[]}}')).toMatchObject({ ok: false })
  })

  it('describes what a restore would bring in', () => {
    expect(describeDataset(data)).toBe('1 player, 1 session, 0 matches')
  })

  it('makes a safe file name from the team', () => {
    expect(backupFileName('  Riverside FC / U10 ', '2026-12-18')).toBe('charter-backup-riverside-fc-u10-2026-12-18.json')
    expect(backupFileName('', '2026-12-18')).toBe('charter-backup-charter-2026-12-18.json')
  })

  it('writes an attendance report of completed sessions', () => {
    expect(attendanceReport(data, '12/18/2026')).toContain('2026-12-01 - Finishing\n  Layla Brown: late')
    expect(attendanceReport(EMPTY_DATASET, '12/18/2026')).toContain('No completed sessions yet.')
  })
})
