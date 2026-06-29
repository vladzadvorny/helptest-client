import { atom } from 'jotai'

import { storage } from '../constants/storage'

const initialMe =
  typeof window !== 'undefined' && localStorage.getItem(storage.token)
    ? undefined
    : null

export const meAtom = atom(initialMe)
