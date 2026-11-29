import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { readReportIds, saveReportId, STORAGE_KEY, useMyReportIds } from './useMyReportIds'

describe('report ID storage', () => {
  beforeEach(() => localStorage.clear())

  it('starts empty and saves newest first without duplicates', () => {
    expect(readReportIds()).toEqual([])
    saveReportId('SI-1')
    saveReportId('SI-2')
    saveReportId('SI-1')
    expect(readReportIds()).toEqual(['SI-1', 'SI-2'])
  })

  it('ignores corrupt or wrongly shaped storage', () => {
    localStorage.setItem(STORAGE_KEY, '{not json')
    expect(readReportIds()).toEqual([])
    localStorage.setItem(STORAGE_KEY, JSON.stringify(['SI-1', 5, null]))
    expect(readReportIds()).toEqual(['SI-1'])
  })

  it('the hook reads stored IDs and updates on addId', () => {
    saveReportId('SI-OLD')
    const { result } = renderHook(() => useMyReportIds())
    expect(result.current.ids).toEqual(['SI-OLD'])
    act(() => result.current.addId('SI-NEW'))
    expect(result.current.ids).toEqual(['SI-NEW', 'SI-OLD'])
  })
})
