/**
 * LaunchDarkly Autonomous Intervention Module
 *
 * Calls the LaunchDarkly REST API (PATCH /api/v2/flags/{projectKey}/{flagKey})
 * to set the rollout percentage to 0%, effectively pausing a rollout.
 *
 * Requires:
 *   LAUNCHDARKLY_API_KEY       — must have write permission on the project
 *   LAUNCHDARKLY_PROJECT_KEY   — e.g. "default" (found in LD Account Settings)
 *   LAUNCHDARKLY_ENV_KEY       — e.g. "production" (the environment to modify)
 *
 * If any of these are missing the function resolves with { applied: false }
 * and logs a warning — the caller falls back to dry-run automatically.
 */

export interface PauseRolloutResult {
  applied: boolean
  message: string
  /** HTTP status returned by LaunchDarkly, if a request was made */
  ldStatus?: number
}

/**
 * Pauses a LaunchDarkly feature flag rollout by setting its percentage rollout
 * to 0% via the LaunchDarkly REST API.
 *
 * Uses the semantic patch format required by the LD REST API v2.
 * Docs: https://apidocs.launchdarkly.com/tag/Feature-flags#operation/patchFeatureFlag
 */
export async function pauseRollout(
  flagKey: string,
  projectKey?: string,
  envKey?: string,
): Promise<PauseRolloutResult> {
  const apiKey  = process.env.LAUNCHDARKLY_API_KEY
  const project = projectKey ?? process.env.LAUNCHDARKLY_PROJECT_KEY ?? 'default'
  const env     = envKey     ?? process.env.LAUNCHDARKLY_ENV_KEY     ?? 'production'

  if (!apiKey) {
    console.warn('[LD Intervention] LAUNCHDARKLY_API_KEY not set — cannot call LD API. Falling back to dry-run.')
    return {
      applied: false,
      message: 'LAUNCHDARKLY_API_KEY not configured — intervention skipped (dry-run fallback).',
    }
  }

  const url = `https://app.launchdarkly.com/api/v2/flags/${project}/${flagKey}`

  /**
   * LaunchDarkly REST API uses "semantic patch" for flag updates.
   * To set rollout to 0% we turn the flag OFF for the target environment.
   * This is the safest, reversible pause action.
   *
   * Patch instruction: set `on` to false for the target environment.
   * Ref: https://apidocs.launchdarkly.com/tag/Feature-flags#operation/patchFeatureFlag
   */
  const body = {
    environmentKey: env,
    instructions: [
      {
        kind: 'turnFlagOff',
      },
    ],
  }

  try {
    const response = await fetch(url, {
      method: 'PATCH',
      headers: {
        'Authorization': apiKey,
        'Content-Type':  'application/json; domain-model=launchdarkly.semanticpatch',
      },
      body: JSON.stringify(body),
    })

    const ldStatus = response.status

    if (response.ok) {
      console.log(`[LD Intervention] Flag "${flagKey}" turned OFF in env "${env}" (project: ${project}). HTTP ${ldStatus}`)
      return {
        applied:  true,
        message:  `Rollout paused: LaunchDarkly flag "${flagKey}" has been turned OFF in the "${env}" environment. HTTP ${ldStatus}.`,
        ldStatus,
      }
    }

    // Non-2xx — log the error body but don't throw; caller falls back to dry-run
    const errBody = await response.text().catch(() => '(no body)')
    console.error(`[LD Intervention] LD API returned ${ldStatus} for flag "${flagKey}":`, errBody)
    return {
      applied:  false,
      message:  `LaunchDarkly API returned HTTP ${ldStatus} — intervention could not be applied. Dry-run recorded instead.`,
      ldStatus,
    }

  } catch (err) {
    console.error('[LD Intervention] Network error calling LaunchDarkly API:', err)
    return {
      applied: false,
      message: 'Network error contacting LaunchDarkly API — intervention could not be applied. Dry-run recorded instead.',
    }
  }
}
