import type { ParsedCoralData, ParsedIncident, ParsedPullRequest, ParsedSentryError, ParsedStatuspageIncident } from '../types'

/**
 * Parses raw Coral SQL result rows into typed domain objects.
 *
 * The raw rows are a cross-joined result — many rows may describe the same
 * incident or PR (joined with multiple sentry errors). We deduplicate by title.
 *
 * Now parses 5 sources: LaunchDarkly, GitHub, PagerDuty, Sentry, Statuspage.io
 */
export function parseCoralRows(rows: Record<string, unknown>[]): ParsedCoralData {
  if (rows.length === 0) {
    return {
      incidents: [],
      pullRequests: [],
      sentryErrors: [],
      statuspageIncidents: [],
      flagEnabled: false,
    }
  }

  // ── PagerDuty incidents ────────────────────────────────────────────────────
  const incidents: ParsedIncident[] = rows
    .filter(r => r.incident_title !== null && r.incident_title !== undefined)
    .map(r => ({
      incidentTitle:    String(r.incident_title ?? ''),
      incidentStatus:   String(r.incident_status ?? 'triggered'),
      incidentUrgency:  String(r.incident_urgency ?? 'low'),
      incidentStartedAt: r.incident_started_at
        ? new Date(String(r.incident_started_at))
        : null,
    }))
    // Deduplicate by title
    .filter((v, i, a) => a.findIndex(t => t.incidentTitle === v.incidentTitle) === i)

  // ── GitHub pull requests ──────────────────────────────────────────────────
  const pullRequests: ParsedPullRequest[] = rows
    .filter(r => r.pr_title !== null && r.pr_title !== undefined)
    .map(r => ({
      prTitle:     String(r.pr_title ?? ''),
      prAuthor:    String(r.pr_author ?? 'unknown'),
      prMergedAt:  r.pr_merged_at ? new Date(String(r.pr_merged_at)) : null,
      prAdditions: Number(r.pr_additions ?? 0),
      prDeletions: Number(r.pr_deletions ?? 0),
    }))
    .filter((v, i, a) => a.findIndex(t => t.prTitle === v.prTitle) === i)

  // ── Sentry errors ─────────────────────────────────────────────────────────
  const sentryErrors: ParsedSentryError[] = rows
    .filter(r => r.error_title !== null && r.error_title !== undefined)
    .map(r => ({
      errorTitle:     String(r.error_title ?? ''),
      errorLevel:     (String(r.error_level ?? 'error') === 'fatal' ? 'fatal' : 'error') as 'error' | 'fatal',
      errorFrequency: Number(r.error_frequency ?? 0),
      errorFirstSeen: r.error_first_seen ? new Date(String(r.error_first_seen)) : null,
      errorLastSeen:  r.error_last_seen  ? new Date(String(r.error_last_seen))  : null,
    }))
    .filter((v, i, a) => a.findIndex(t => t.errorTitle === v.errorTitle) === i)

  // ── Statuspage.io incidents (5th custom source) ───────────────────────────
  // Parses the sp_incident_* fields from the Coral 5-source JOIN.
  // Note: status IN ('investigating','identified','monitoring') means live incidents.
  const statuspageIncidents: ParsedStatuspageIncident[] = rows
    .filter(r => r.sp_incident_name !== null && r.sp_incident_name !== undefined)
    .map(r => ({
      spName:       String(r.sp_incident_name ?? ''),
      spStatus:     String(r.sp_incident_status ?? 'investigating'),
      spImpact:     String(r.sp_incident_impact ?? 'none'),
      spCreatedAt:  r.sp_incident_created_at ? new Date(String(r.sp_incident_created_at)) : null,
    }))
    .filter((v, i, a) => a.findIndex(t => t.spName === v.spName) === i)

  // ── LaunchDarkly flag state ──────────────────────────────────────────────
  const flagEnabled =
    rows[0]?.flag_enabled === true ||
    rows[0]?.flag_enabled === 'true' ||
    rows[0]?.flag_enabled === 't'

  return { incidents, pullRequests, sentryErrors, statuspageIncidents, flagEnabled }
}
