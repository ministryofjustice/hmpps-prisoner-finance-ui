import * as cheerio from 'cheerio'
import nunjucks from 'nunjucks'
import { DEFAULT_FEATURE_FLAGS, FeatureFlags } from '../services/featureFlagService'
import { setUpNunJucksFilters } from '../utils/nunjucksSetup'

const njkEnv = nunjucks.configure(
  ['server/views', 'node_modules/govuk-frontend/dist', 'node_modules/@ministryofjustice/frontend/'],
  {
    autoescape: true,
    trimBlocks: true,
    lstripBlocks: true,
  },
)

setUpNunJucksFilters(njkEnv)

const renderView = <T extends Record<string, unknown>>({
  template,
  params,
  flagOverrides = {},
  paramsOverrides = {},
}: {
  template: string
  params?: T
  flagOverrides?: Partial<FeatureFlags>
  paramsOverrides?: Record<string, unknown>
}): cheerio.CheerioAPI => {
  const html = njkEnv.render(template, {
    applicationName: 'Hmpps Prisoner Finance Ui',
    ...params,
    ...paramsOverrides,
    featureFlags: {
      ...DEFAULT_FEATURE_FLAGS,
      ...flagOverrides,
    },

  })

  return cheerio.load(html)
}

export default renderView
