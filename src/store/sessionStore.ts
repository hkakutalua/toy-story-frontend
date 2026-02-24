import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CreditCard } from '../types'

function generateCardsFromNickname(nickname: string): CreditCard[] {
  let hash = 0
  for (let i = 0; i < nickname.length; i++) {
    hash = (hash * 31 + nickname.charCodeAt(i)) & 0xffff
  }
  const card1 = String(hash).padStart(4, '0').slice(-4)
  const card2 = String((hash * 7 + 1337) & 0xffff).padStart(4, '0').slice(-4)
  return [
    { last4: card1, label: `Visa ending in ${card1}` },
    { last4: card2, label: `Mastercard ending in ${card2}` },
  ]
}

interface SessionState {
  nickname: string | null
  creditCards: CreditCard[]
  setNickname: (nickname: string) => void
  clearSession: () => void
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      nickname: null,
      creditCards: [],
      setNickname: (nickname: string) =>
        set({ nickname, creditCards: generateCardsFromNickname(nickname) }),
      clearSession: () => set({ nickname: null, creditCards: [] }),
    }),
    {
      name: 'toy-story-session',
      storage: {
        getItem: (k: string) => sessionStorage.getItem(k),
        setItem: (k: string, v: string) => sessionStorage.setItem(k, v),
        removeItem: (k: string) => sessionStorage.removeItem(k),
      },
    }
  )
)
