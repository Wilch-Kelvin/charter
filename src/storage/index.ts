import { createRepository } from './repository'

/** The app's single repository, backed by the browser's localStorage. */
export const repo = createRepository({
  storage: window.localStorage,
  onWriteError: (error) => {
    // Most likely storage is full or blocked (Safari private mode).
    console.error('[Charter] Could not save to this device', error)
    window.alert('Charter could not save to this device. Export a backup from Setup, then free up browser storage.')
  },
})

export type { Repository } from './repository'
