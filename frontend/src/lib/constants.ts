export const SOURCE_METADATA = {
  launchdarkly: {
    label: 'LaunchDarkly',
    color: '#405BFF',
    bgClass: 'bg-[#405BFF]/15',
    textClass: 'text-[#405BFF]',
    borderClass: 'border-[#405BFF]/30',
    logo: '/logos/launchdarkly.svg',
  },
  github: {
    label: 'GitHub',
    color: '#E6EDF3',
    bgClass: 'bg-[#E6EDF3]/10',
    textClass: 'text-[#E6EDF3]',
    borderClass: 'border-[#E6EDF3]/20',
    logo: '/logos/github.svg',
  },
  pagerduty: {
    label: 'PagerDuty',
    color: '#06AC38',
    bgClass: 'bg-[#06AC38]/15',
    textClass: 'text-[#06AC38]',
    borderClass: 'border-[#06AC38]/30',
    logo: '/logos/pagerduty.svg',
  },
  sentry: {
    label: 'Sentry',
    color: '#A88BEB',
    bgClass: 'bg-[#A88BEB]/15',
    textClass: 'text-[#A88BEB]',
    borderClass: 'border-[#A88BEB]/30',
    logo: '/logos/sentry.svg',
  },
  statuspage: {
    label: 'Statuspage',
    color: '#1477F8',
    bgClass: 'bg-[#1477F8]/15',
    textClass: 'text-[#1477F8]',
    borderClass: 'border-[#1477F8]/30',
    logo: '/logos/statuspage.svg',
  },
} as const

export const VERDICT_CONFIG = {
  SAFE: {
    label: 'Safe to Deploy',
    emoji: '✅',
    color: '#73A981',
    bgClass: 'bg-green-950',
    textClass: 'text-green-400',
    borderClass: 'border-green-800',
    description: 'No significant risk signals detected.',
  },
  PARTIAL_ROLLOUT: {
    label: 'Partial Rollout',
    emoji: '🔵',
    color: '#3B82F6',
    bgClass: 'bg-blue-950',
    textClass: 'text-blue-400',
    borderClass: 'border-blue-800',
    description: 'Proceed with a limited percentage rollout.',
  },
  WARN: {
    label: 'Proceed with Caution',
    emoji: '⚠️',
    color: '#C69B60',
    bgClass: 'bg-amber-950',
    textClass: 'text-amber-400',
    borderClass: 'border-amber-800',
    description: 'Risk signals detected. Review evidence before rolling out.',
  },
  BLOCK: {
    label: 'Rollout Blocked',
    emoji: '🚨',
    color: '#C66060',
    bgClass: 'bg-red-950',
    textClass: 'text-red-400',
    borderClass: 'border-red-800',
    description: 'High risk. Do not proceed with this rollout.',
  },
} as const

export const SEVERITY_CONFIG = {
  low:    { label: 'Low',    textClass: 'text-[#9E9E9E]', bgClass: 'bg-[#9E9E9E]/10' },
  medium: { label: 'Medium', textClass: 'text-amber-400',  bgClass: 'bg-amber-950' },
  high:   { label: 'High',   textClass: 'text-red-400',    bgClass: 'bg-red-950' },
  fatal:  { label: 'Fatal',  textClass: 'text-red-300',    bgClass: 'bg-red-900' },
} as const

export const LOADING_STEPS = [
  'Connecting to Coral...',
  'Querying LaunchDarkly flags...',
  'Joining GitHub pull requests...',
  'Checking PagerDuty incidents...',
  'Scanning Sentry errors...',
  'Checking Statuspage incidents...',
  'Scoring risk signals...',
  'Generating AI explanation...',
] as const
