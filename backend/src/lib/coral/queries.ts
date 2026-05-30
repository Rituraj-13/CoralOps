/**
 * Builds the 5-source Coral SQL query for risk evaluation.
 * Joins LaunchDarkly flags, GitHub PRs, PagerDuty incidents, Sentry issues,
 * and Statuspage.io incidents in a single SQL statement.
 *
 * The 5th JOIN (statuspage) uses a custom-authored Coral source spec
 * (statuspage.yaml) and answers: "Is there an active infrastructure incident
 * for the service being evaluated right now?"
 *
 * Template parameters are interpolated directly (string injection).
 * This is intentional: Coral SQL does not use parameterized queries.
 */
export function buildRiskQuery(params: {
  flagKey: string
  serviceKey: string
  windowHours: number
  ldProjectKey?: string
  ldEnvKey?: string
  githubOwner?: string
}): string {
  const { flagKey, serviceKey, windowHours } = params
  const ldProjectKey  = params.ldProjectKey  ?? process.env.LAUNCHDARKLY_PROJECT_KEY ?? 'default'
  const ldEnvKey      = params.ldEnvKey      ?? process.env.LAUNCHDARKLY_ENV_KEY     ?? 'production'
  const githubOwner   = params.githubOwner   ?? process.env.GITHUB_OWNER             ?? ''

  // Sanitize inputs to prevent SQL injection in the template
  const safeFlagKey     = flagKey.replace(/'/g, "''")
  const safeServiceKey  = serviceKey.replace(/'/g, "''")
  const safeWindowHours = Math.max(1, Math.min(24, Math.floor(windowHours)))
  const safeProjectKey  = ldProjectKey.replace(/'/g, "''")
  const safeEnvKey      = ldEnvKey.replace(/'/g, "''")
  const safeOwner       = githubOwner.replace(/'/g, "''")

  // GitHub JOIN — only included when GITHUB_OWNER is configured.
  // github.pulls requires constant `owner` and `repo` filters.
  const githubSelect = githubOwner
    ? `  gh.title                     AS pr_title,
  gh.user__login               AS pr_author,
  gh.merged_at                 AS pr_merged_at,
  gh.additions                 AS pr_additions,
  gh.deletions                 AS pr_deletions,`
    : `  NULL                         AS pr_title,
  NULL                         AS pr_author,
  NULL                         AS pr_merged_at,
  NULL                         AS pr_additions,
  NULL                         AS pr_deletions,`

  const githubJoin = githubOwner
    ? `LEFT JOIN github.pulls gh
  ON gh.owner = '${safeOwner}'
  AND gh.repo = '${safeServiceKey}'
  AND gh.merged_at IS NOT NULL
  AND gh.merged_at >= NOW() - INTERVAL '${safeWindowHours} hours'`
    : `-- GitHub JOIN skipped: GITHUB_OWNER not set in environment`

  return `SELECT
  ld.flag_key                  AS flag_key,
  ld.enabled                   AS flag_enabled,
${githubSelect}
  pd.title                     AS incident_title,
  pd.status                    AS incident_status,
  pd.urgency                   AS incident_urgency,
  pd.created_at                AS incident_started_at,
  s.title                      AS error_title,
  s.level                      AS error_level,
  s.count                      AS error_frequency,
  s.first_seen                 AS error_first_seen,
  s.last_seen                  AS error_last_seen,
  sp.name                      AS sp_incident_name,
  sp.status                    AS sp_incident_status,
  sp.impact                    AS sp_incident_impact,
  sp.created_at                AS sp_incident_created_at
FROM launchdarkly.flag_environments ld
${githubJoin}
LEFT JOIN pagerduty.incidents pd
  ON pd.service__summary LIKE '%${safeServiceKey}%'
  AND pd.status IN ('triggered', 'acknowledged')
LEFT JOIN sentry.issues s
  ON s.project LIKE '%${safeServiceKey}%'
  AND s.last_seen >= NOW() - INTERVAL '${safeWindowHours} hours'
  AND s.level IN ('error', 'fatal')
LEFT JOIN statuspage.incidents sp
  ON sp.status IN ('investigating', 'identified', 'monitoring')
WHERE ld.project_key = '${safeProjectKey}'
  AND ld.environment_key = '${safeEnvKey}'
  AND ld.flag_key = '${safeFlagKey}'
LIMIT 50`
}

/**
 * Builds the health check query to verify Coral source availability.
 * Now includes statuspage as the 5th custom source.
 */
export function buildHealthQuery(): string {
  return `SELECT DISTINCT schema_name FROM coral.tables
WHERE schema_name IN ('launchdarkly','github','pagerduty','sentry','statuspage')
ORDER BY schema_name`
}
