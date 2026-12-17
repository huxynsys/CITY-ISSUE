import { getSupabase } from './supabase'
import { safeError } from '../lib/errors'
import { getCurrentUser } from './auth'
import { uploadImage } from './storage'
import { addInitialUpdate } from './updates'
import { generateReportNumber } from '../lib/reportNumber'
import { boundingBox, type Point } from '../lib/distance'
import { DUPLICATE_RADIUS_M, findNearbyOpen } from '../lib/duplicates'
import { isStatus, type Status } from '../lib/status'
import { validateImageFile, validateReportInput, type ReportInput } from '../lib/validation'
import { isCategory, type Category } from '../lib/constants'
import type { Report, ReportFilters } from '../types/report'

const UNIQUE_VIOLATION = '23505'
const MAX_NUMBER_ATTEMPTS = 3

export type CreateReportInput = ReportInput & { category: Category; photo: File }

export interface Stats {
  total: number
  pending: number
  in_progress: number
  resolved: number
}

async function countReports(status?: Status): Promise<number> {
  let query = getSupabase().from('reports').select('*', { count: 'exact', head: true })
  if (status) query = query.eq('status', status)
  const { count, error } = await query
  if (error) throw safeError(error, 'Could not load reports. Please try again.')
  return count ?? 0
}

/** Counts of all reports by status. Throws if any read fails. */
export async function getStats(): Promise<Stats> {
  const [total, pending, in_progress, resolved] = await Promise.all([
    countReports(),
    countReports('pending'),
    countReports('in_progress'),
    countReports('resolved'),
  ])
  return { total, pending, in_progress, resolved }
}

/**
 * Validates, uploads the photo, inserts the report (retrying a duplicate report number up to
 * 3 times) and writes the first history row. If only the history row fails, the saved report
 * is still returned so the citizen does not submit twice.
 */
export async function createReport(input: CreateReportInput): Promise<Report> {
  const errors = Object.values(validateReportInput(input))
  if (errors.length > 0) throw new Error(errors[0])
  const photoProblem = validateImageFile(input.photo)
  if (photoProblem) throw new Error(photoProblem)

  const image_url = await uploadImage(input.photo, 'reports')
  const supabase = getSupabase()
  const user = await getCurrentUser()

  let report: Report | null = null
  let lastError = 'Could not save the report.'
  for (let attempt = 0; attempt < MAX_NUMBER_ATTEMPTS && !report; attempt++) {
    const { data, error } = await supabase
      .from('reports')
      .insert({
        report_number: generateReportNumber(),
        title: input.title.trim(),
        description: input.description.trim(),
        category: input.category,
        image_url,
        latitude: input.latitude,
        longitude: input.longitude,
        ...(user ? { user_id: user.id } : {}),
      })
      .select()
      .single()
    if (!error) {
      report = data as Report
    } else if (error.code === UNIQUE_VIOLATION) {
      lastError = 'Could not create a unique report ID. Please try again.'
    } else {
      throw safeError(error, 'Could not save the report. Please try again.')
    }
  }
  if (!report) throw new Error(lastError)

  try {
    await addInitialUpdate(report.id)
  } catch {
    console.error('First history entry could not be saved for report', report.report_number)
  }
  return report
}

/** Reports filed by the signed-in user, newest first. */
export async function listMyReports(userId: string): Promise<Report[]> {
  const { data, error } = await getSupabase()
    .from('reports')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw safeError(error, 'Could not load reports. Please try again.')
  return (data as Report[]) ?? []
}
/** Finds a report by its public ID (CI-YYYYMMDD-XXXX). Returns null when none matches. */
export async function getReportByNumber(reportNumber: string): Promise<Report | null> {
  const { data, error } = await getSupabase()
    .from('reports')
    .select('*')
    .eq('report_number', reportNumber.trim().toUpperCase())
    .maybeSingle()
  if (error) throw safeError(error, 'Could not load reports. Please try again.')
  return (data as Report | null) ?? null
}

/** The reports with these public IDs, newest first. Empty input makes no request. */
export async function listReportsByNumbers(numbers: string[]): Promise<Report[]> {
  if (numbers.length === 0) return []
  const { data, error } = await getSupabase()
    .from('reports')
    .select('*')
    .in('report_number', numbers)
    .order('created_at', { ascending: false })
  if (error) throw safeError(error, 'Could not load reports. Please try again.')
  return (data ?? []) as Report[]
}

/** All reports, newest first. Category and status filters combine; unknown values are ignored. */
export async function listReports(filters: ReportFilters = {}): Promise<Report[]> {
  let query = getSupabase().from('reports').select('*')
  if (isCategory(filters.category)) query = query.eq('category', filters.category)
  if (isStatus(filters.status)) query = query.eq('status', filters.status)
  const { data, error } = await query.order('created_at', { ascending: false })
  if (error) throw safeError(error, 'Could not load reports. Please try again.')
  return (data ?? []) as Report[]
}

/** Open reports of a category near a point (100 m by default), nearest first. */
export async function listNearbyOpenReports(point: Point, category: Category, radius = DUPLICATE_RADIUS_M) {
  const box = boundingBox(point, radius)
  const { data, error } = await getSupabase()
    .from('reports')
    .select('*')
    .eq('category', category)
    .in('status', ['pending', 'in_progress'])
    .gte('latitude', box.minLat)
    .lte('latitude', box.maxLat)
    .gte('longitude', box.minLng)
    .lte('longitude', box.maxLng)
  if (error) throw safeError(error, 'Could not load reports. Please try again.')
  return findNearbyOpen((data ?? []) as Report[], point, category, radius)
}
