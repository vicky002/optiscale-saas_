"use client"

import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function useCredits() {
  const { data, error, isLoading, mutate } = useSWR("/api/organizations", fetcher)

  return {
    credits: data?.data?.credits_remaining || 0,
    limit: data?.data?.credits_monthly_limit || 0,
    isLoading,
    isError: error,
    mutate,
  }
}
