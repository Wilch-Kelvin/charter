import { useSyncExternalStore } from 'react'
import type { Dataset } from '../core/schema'
import { repo } from '../storage'

/**
 * The current saved data. Re-renders the component whenever anything is
 * saved, so screens never need their own refresh() after a write.
 */
export function useData(): Dataset {
  return useSyncExternalStore(repo.subscribe, repo.getSnapshot)
}
