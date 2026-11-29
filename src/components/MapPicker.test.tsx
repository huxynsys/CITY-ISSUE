import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

let clickHandler: ((e: { latlng: { lat: number; lng: number } }) => void) | undefined

vi.mock('react-leaflet', () => ({
  MapContainer: ({ children }: { children: React.ReactNode }) => <div data-testid="map">{children}</div>,
  TileLayer: () => null,
  Marker: ({ position }: { position: number[] }) => <div data-testid="marker">{position.join(',')}</div>,
  useMap: () => ({ setView: vi.fn() }),
  useMapEvents: (handlers: { click: typeof clickHandler }) => {
    clickHandler = handlers.click
    return null
  },
}))

import MapPicker from './MapPicker'

describe('MapPicker', () => {
  it('shows no marker until a point is chosen', () => {
    render(<MapPicker value={null} onChange={() => {}} />)
    expect(screen.queryByTestId('marker')).not.toBeInTheDocument()
  })

  it('shows a marker at the chosen point', () => {
    render(<MapPicker value={{ latitude: 31.5, longitude: 74.3 }} onChange={() => {}} />)
    expect(screen.getByTestId('marker')).toHaveTextContent('31.5,74.3')
  })

  it('reports the clicked coordinates', () => {
    const onChange = vi.fn()
    render(<MapPicker value={null} onChange={onChange} />)
    clickHandler?.({ latlng: { lat: 31.6, lng: 74.4 } })
    expect(onChange).toHaveBeenCalledWith({ latitude: 31.6, longitude: 74.4 })
  })
})
