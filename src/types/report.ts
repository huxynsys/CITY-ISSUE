import type { Category } from '../lib/constants'
import type { Status } from '../lib/status'

export interface Report {
  id: string
  report_number: string
  title: string
  description: string
  category: Category
  image_url: string
  latitude: number
  longitude: number
  status: Status
  created_at: string
  updated_at: string
}

export type NewReport = Pick<
  Report,
  'report_number' | 'title' | 'description' | 'category' | 'image_url' | 'latitude' | 'longitude'
>

export interface ReportUpdate {
  id: string
  report_id: string
  status: Status
  comment: string
  evidence_url: string | null
  created_at: string
}

export type NewReportUpdate = Pick<ReportUpdate, 'report_id' | 'status' | 'comment' | 'evidence_url'>

export interface ReportFilters {
  category?: Category
  status?: Status
}
