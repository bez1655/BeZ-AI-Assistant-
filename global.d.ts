import type { Store } from '@reduxjs/toolkit'

import type { RootState } from '@/store'

declare global {
  var store: Store<RootState>
}

declare module '*.mp4' {
  const source: number
  export default source
}

export {}
