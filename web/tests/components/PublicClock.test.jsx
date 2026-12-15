import { act, renderHook } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { usePublicClock } from '../../src/hooks/usePublicClock.js'

it('comparte el reloj y libera el temporizador al desmontar el último consumidor', () => {
  vi.useFakeTimers()
  const start = new Date('2026-12-15T12:00:00Z').getTime()
  vi.setSystemTime(start)
  const initialTimers = vi.getTimerCount()

  const first = renderHook(() => usePublicClock())
  const second = renderHook(() => usePublicClock())
  expect(first.result.current).toBe(start)
  expect(second.result.current).toBe(start)
  expect(vi.getTimerCount()).toBe(initialTimers + 1)

  act(() => vi.advanceTimersByTime(30_000))
  expect(first.result.current).toBe(start + 30_000)
  expect(second.result.current).toBe(start + 30_000)

  first.unmount()
  expect(vi.getTimerCount()).toBe(initialTimers + 1)
  second.unmount()
  expect(vi.getTimerCount()).toBe(initialTimers)
})

it('respeta un instante explícito sin iniciar un temporizador', () => {
  vi.useFakeTimers()
  const initialTimers = vi.getTimerCount()
  const { result, rerender, unmount } = renderHook(
    ({ time }) => usePublicClock(time),
    { initialProps: { time: 1234 } },
  )

  expect(result.current).toBe(1234)
  rerender({ time: 5678 })
  expect(result.current).toBe(5678)
  expect(vi.getTimerCount()).toBe(initialTimers)
  unmount()
})
