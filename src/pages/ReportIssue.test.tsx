import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ReportIssue from './ReportIssue'
import { createReport, listNearbyOpenReports } from '../services/reports'
import { readReportIds } from '../hooks/useMyReportIds'

vi.mock('../services/reports', () => ({ createReport: vi.fn(), listNearbyOpenReports: vi.fn() }))
vi.mock('../components/MapPicker', () => ({
  default: ({ onChange }: { onChange: (p: { latitude: number; longitude: number }) => void }) => (
    <button type="button" onClick={() => onChange({ latitude: 31.5497, longitude: 74.3436 })}>
      mock map
    </button>
  ),
}))

const png = new File([new Uint8Array(10)], 'p.png', { type: 'image/png' })

async function fillValid(user: ReturnType<typeof userEvent.setup>) {
  await user.upload(screen.getByLabelText('Photo'), png)
  await user.selectOptions(screen.getByLabelText('Category'), 'pothole')
  await user.type(screen.getByLabelText('Title'), 'Big pothole')
  await user.type(screen.getByLabelText('Description'), 'A deep pothole on the main road.')
  await user.click(screen.getByRole('button', { name: 'mock map' }))
}

function renderForm() {
  return render(
    <MemoryRouter>
      <ReportIssue />
    </MemoryRouter>,
  )
}

describe('ReportIssue', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.mocked(createReport).mockReset()
    vi.mocked(listNearbyOpenReports).mockReset().mockResolvedValue([])
  })

  it('shows a message next to each invalid field and does not submit', async () => {
    const user = userEvent.setup()
    renderForm()
    await user.click(screen.getByRole('button', { name: 'Submit report' }))
    expect(screen.getByText('Add a photo of the problem.')).toBeInTheDocument()
    expect(screen.getByText('Choose a category.')).toBeInTheDocument()
    expect(screen.getByText(/Title must be/)).toBeInTheDocument()
    expect(screen.getByText(/Description must be/)).toBeInTheDocument()
    expect(screen.getByText(/Choose a location/)).toBeInTheDocument()
    expect(createReport).not.toHaveBeenCalled()
  })

  it('rejects a wrong file type with a clear message', async () => {
    const user = userEvent.setup({ applyAccept: false })
    renderForm()
    await user.upload(screen.getByLabelText('Photo'), new File(['x'], 'a.gif', { type: 'image/gif' }))
    await user.click(screen.getByRole('button', { name: 'Submit report' }))
    expect(screen.getByText('Photo must be a JPEG, PNG or WebP image.')).toBeInTheDocument()
  })

  it('submits valid data, shows the report ID and saves it in the browser', async () => {
    vi.mocked(createReport).mockResolvedValue({ id: 'u1', report_number: 'SI-20250105-ABCD' } as never)
    const user = userEvent.setup()
    renderForm()
    await fillValid(user)
    await user.click(screen.getByRole('button', { name: 'Submit report' }))
    expect(await screen.findByTestId('report-number')).toHaveTextContent('SI-20250105-ABCD')
    expect(createReport).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Big pothole', category: 'pothole', latitude: 31.5497, longitude: 74.3436, photo: png }),
    )
    expect(screen.getByRole('link', { name: 'Go to my dashboard' })).toHaveAttribute('href', '/dashboard')
    expect(readReportIds()).toEqual(['SI-20250105-ABCD'])
  })

  it('keeps the entered data and shows an error when saving fails', async () => {
    vi.mocked(createReport).mockRejectedValue(new Error('Photo upload failed: down'))
    const user = userEvent.setup()
    renderForm()
    await fillValid(user)
    await user.click(screen.getByRole('button', { name: 'Submit report' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Photo upload failed: down')
    expect(screen.getByLabelText('Title')).toHaveValue('Big pothole')
    expect(screen.getByLabelText('Description')).toHaveValue('A deep pothole on the main road.')
    expect(screen.getByLabelText('Latitude')).toHaveValue('31.549700')
    expect(readReportIds()).toEqual([])
    await waitFor(() => expect(screen.getByRole('button', { name: 'Submit report' })).toBeEnabled())
  })

  it('accepts typed latitude and longitude', async () => {
    vi.mocked(createReport).mockResolvedValue({ id: 'u1', report_number: 'SI-20250105-WXYZ' } as never)
    const user = userEvent.setup()
    renderForm()
    await user.upload(screen.getByLabelText('Photo'), png)
    await user.selectOptions(screen.getByLabelText('Category'), 'garbage')
    await user.type(screen.getByLabelText('Title'), 'Garbage pile')
    await user.type(screen.getByLabelText('Description'), 'Garbage not collected for a week.')
    await user.type(screen.getByLabelText('Latitude'), '31.52')
    await user.type(screen.getByLabelText('Longitude'), '74.35')
    await user.click(screen.getByRole('button', { name: 'Submit report' }))
    expect(await screen.findByTestId('report-number')).toBeInTheDocument()
    expect(createReport).toHaveBeenCalledWith(expect.objectContaining({ latitude: 31.52, longitude: 74.35 }))
  })

  it('clears the location message once a point is chosen', async () => {
    const user = userEvent.setup()
    renderForm()
    await user.click(screen.getByRole('button', { name: 'Submit report' }))
    expect(screen.getByText(/Choose a location/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'mock map' }))
    expect(screen.queryByText(/Choose a location/)).not.toBeInTheDocument()
  })

  describe('duplicate warning', () => {
    const nearbyReport = {
      id: 'n1', report_number: 'SI-20250101-NEAR', title: 'Pothole near the mosque', category: 'pothole',
      status: 'pending', distance: 42.4,
    }

    it('lists similar open reports nearby once category and location are chosen, and still submits', async () => {
      vi.mocked(listNearbyOpenReports).mockResolvedValue([nearbyReport] as never)
      vi.mocked(createReport).mockResolvedValue({ id: 'u1', report_number: 'SI-20250105-ABCD' } as never)
      const user = userEvent.setup()
      renderForm()
      await fillValid(user)
      expect(await screen.findByText('Similar open reports nearby', {}, { timeout: 2000 })).toBeInTheDocument()
      expect(screen.getByText('Pothole near the mosque')).toBeInTheDocument()
      expect(screen.getByText('about 42 m away')).toBeInTheDocument()
      expect(listNearbyOpenReports).toHaveBeenLastCalledWith({ latitude: 31.5497, longitude: 74.3436 }, 'pothole')
      await user.click(screen.getByRole('button', { name: 'Submit report' }))
      expect(await screen.findByTestId('report-number')).toHaveTextContent('SI-20250105-ABCD')
    })

    it('shows nothing when there are no nearby reports or the lookup fails', async () => {
      vi.mocked(listNearbyOpenReports).mockRejectedValue(new Error('offline'))
      const user = userEvent.setup()
      renderForm()
      await fillValid(user)
      await waitFor(() => expect(listNearbyOpenReports).toHaveBeenCalled(), { timeout: 2000 })
      expect(screen.queryByText('Similar open reports nearby')).not.toBeInTheDocument()
    })

    it('does not look up until both category and location are set', async () => {
      const user = userEvent.setup()
      renderForm()
      await user.click(screen.getByRole('button', { name: 'mock map' }))
      await new Promise((r) => setTimeout(r, 600))
      expect(listNearbyOpenReports).not.toHaveBeenCalled()
    })
  })
})
