import Groq from 'groq-sdk'
import type { EvidenceItem, Verdict } from '../types'
import { llmCache } from './cache'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || 'missing-api-key' })

interface ExplainParams {
  flagKey: string
  serviceKey: string
  environment: string
  riskScore: number
  verdict: Verdict
  evidence: EvidenceItem[]
}

/**
 * Generates a 2-3 sentence plain English risk explanation using Groq.
 *
 * Model: llama-3.3-70b-versatile (~1000 tokens/sec, 14,400 req/day free tier)
 * Cache: keyed by (flagKey:verdict:riskScore) with 5-minute TTL
 *
 * On failure, falls back to a structured summary built from evidence items.
 */
export async function generateRiskExplanation(params: ExplainParams): Promise<string> {
  const cacheKey = `${params.flagKey}:${params.verdict}:${params.riskScore}`
  const cached = llmCache.get(cacheKey)
  if (cached) {
    console.log(`[LLM] Cache hit for key: ${cacheKey}`)
    return cached
  }

  const evidenceSummary = params.evidence
    .map(e => `- ${e.source.toUpperCase()}: ${e.label} — ${e.value} (+${e.scoreContribution} pts)`)
    .join('\n')

  try {
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 300,
      temperature: 0.3,
      messages: [
        {
          role: 'system',
          content: `You are a release safety assistant for engineering teams. You receive structured evidence about a feature flag rollout and produce a concise, plain-English recommendation. Your output must be 2-3 sentences maximum. State the verdict, explain the top 2 risk signals, and give the safest recommended action. Never use jargon. Never hedge excessively. Be direct.`,
        },
        {
          role: 'user',
          content: `Evaluate this rollout safety check:

Flag: ${params.flagKey}
Service: ${params.serviceKey}
Environment: ${params.environment}
Risk Score: ${params.riskScore}/100
Verdict: ${params.verdict}

Evidence:
${evidenceSummary}

Provide a 2-3 sentence plain English explanation of the risk and recommended action.`,
        },
      ],
    })

    const text = completion.choices[0]?.message?.content?.trim()
    if (!text) throw new Error('Empty LLM response')

    llmCache.set(cacheKey, text)
    console.log(`[LLM] Generated explanation for ${params.flagKey} (${params.verdict})`)
    return text

  } catch (error) {
    console.error('[LLM] Groq call failed, using fallback:', error)
    // Fallback: structured summary from top 2 evidence items
    const topTwo = params.evidence.slice(0, 2)
    if (topTwo.length === 0) {
      return `Risk score is ${params.riskScore}/100 with verdict ${params.verdict}. No significant signals detected from the connected data sources. ${params.verdict === 'SAFE' ? 'Rollout appears safe to proceed.' : 'Review manually before proceeding.'}`
    }
    const signals = topTwo.map(e => `${e.label} from ${e.source}`).join(' and ')
    return `Risk score is ${params.riskScore}/100 with verdict ${params.verdict}. Key signals detected: ${signals}. ${params.verdict === 'BLOCK' ? 'Do not proceed with this rollout.' : params.verdict === 'WARN' ? 'Review these signals before proceeding.' : 'Proceed with caution.'}`
  }
}
