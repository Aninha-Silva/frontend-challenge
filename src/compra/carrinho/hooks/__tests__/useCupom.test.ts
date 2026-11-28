import { renderHook, act } from '@testing-library/react'
import { useCupom } from '../useCupom'

const STORAGE_KEY = 'compra:cupom'

describe('useCupom', () => {
  it('restores coupon code from storage on mount', () => {
    localStorage.setItem(STORAGE_KEY, 'DESCONTO10')
    const { result } = renderHook(() => useCupom())
    expect(result.current.couponCode).toBe('DESCONTO10')
  })

  it('persists coupon code to storage on set', () => {
    const { result } = renderHook(() => useCupom())
    act(() => {
      result.current.setCouponCode('DESCONTO10')
    })
    expect(localStorage.getItem(STORAGE_KEY)).toBe('DESCONTO10')
    expect(result.current.couponCode).toBe('DESCONTO10')
  })

  it('setCouponCode(null) clears the coupon code', () => {
    localStorage.setItem(STORAGE_KEY, 'DESCONTO10')
    const { result } = renderHook(() => useCupom())
    act(() => {
      result.current.setCouponCode(null)
    })
    expect(result.current.couponCode).toBeNull()
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
  })

  it('returns null couponCode when storage is empty on mount', () => {
    const { result } = renderHook(() => useCupom())
    expect(result.current.couponCode).toBeNull()
  })
})
