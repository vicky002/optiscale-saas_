"use client"

import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function useOrganization() {
  const { data, error, isLoading, mutate } = useSWR("/api/organizations", fetcher)

  return {
    organization: data?.data,
    isLoading,
    isError: error,
    mutate,
  }
}
