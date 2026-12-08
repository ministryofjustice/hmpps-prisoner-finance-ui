import nunjucks from 'nunjucks'
import * as cheerio from 'cheerio'
import { setUpNunJucksFilters } from '../../../utils/nunjucksSetup'

describe('View Components - profileSubscriptionsLinkCard', () => {
  const njkEnv = nunjucks.configure(
    ['server/views', 'node_modules/govuk-frontend/dist', 'node_modules/@ministryofjustice/frontend/'],
    {
      autoescape: true,
      trimBlocks: true,
      lstripBlocks: true,
    },
  )

  setUpNunJucksFilters(njkEnv)

  function renderCard(params: Record<string, unknown>) {
    const macroString = `
      {% from "components/card/profileSubscriptionsLinkCard.njk" import profileSubscriptionsLinkCard %}
      {{ profileSubscriptionsLinkCard(params) }}
    `
    const output = njkEnv.renderString(macroString, { params })
    return cheerio.load(output)
  }

  it('should render link and balances', () => {
    const summaryPayload = {
      weeklyPaymentAmount: '0.80',
      subscriptionCount: 2,
    }
    const $ = renderCard({
      ...summaryPayload,
      href: 'testhref',
    })

    const href = $('a').first().attr('href')
    expect(href).toBe('testhref')

    expect($('.active-subscriptions-key').text().trim()).toBe('Active subscriptions')
    expect($('.active-subscriptions-value').text().trim()).toBe('2')
    expect($('.weekly-cost-key').text().trim()).toBe('Weekly cost')
    expect($('.weekly-cost-value').text().trim()).toBe('£0.80')
  })
})
