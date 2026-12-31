import { useEffect, useState } from 'react'

import { usePreference } from '@/hooks/usePreference'
import { type AppStatsSummary, loadAppStats } from '@/services/StatsService'

const EMPTY_STATS: AppStatsSummary = {
  totalChats: 0,
  totalMessages: 0,
  favoriteChats: 0,
  budget: {
    dailyLimitUsd: 1.0,
    spentTodayUsd: 0,
    remainingUsd: 1.0,
    progressRatio: 0,
    status: 'ok'
  },
  distribution: []
}

/**
 * Хук для получения актуальной статистики приложения и дневного бюджета
 */
export function useStats() {
  const [dailyLimit] = usePreference('budget.daily_limit_usd')
  const [stats, setStats] = useState<AppStatsSummary>(EMPTY_STATS)
  const [isLoading, setIsLoading] = useState(true)

  const refresh = async () => {
    setIsLoading(true)
    try {
      const next = await loadAppStats(dailyLimit)
      setStats(next)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    loadAppStats(dailyLimit)
      .then(result => {
        if (active) setStats(result)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [dailyLimit])

  return { stats, isLoading, refresh }
}
