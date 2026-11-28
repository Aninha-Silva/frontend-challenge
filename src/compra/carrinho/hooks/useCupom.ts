import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'compra:cupom'

export function useCupom() {
  const [couponCode, setCouponCodeState] = useState<string | null>(null)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      setCouponCodeState(stored)
    }
  }, [])

  const setCouponCode = useCallback((code: string | null) => {
    if (code === null) {
      localStorage.removeItem(STORAGE_KEY)
    } else {
      localStorage.setItem(STORAGE_KEY, code)
    }
    setCouponCodeState(code)
  }, [])

  return { couponCode, setCouponCode }
}
