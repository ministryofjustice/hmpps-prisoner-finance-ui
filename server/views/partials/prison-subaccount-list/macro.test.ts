import * as cheerio from 'cheerio'
import { expect } from '@playwright/test'
import nunjucks from 'nunjucks'
import { setUpNunJucksFilters } from '../../../utils/nunjucksSetup'
import { SubAccountResponse } from '../../../interfaces/AccountResponse'

describe('Prisoner Finance Component: Prison sub account list', () => {
  let njkEnv: nunjucks.Environment

  const renderMacro = (
    params: { subAccountList: Array<SubAccountResponse> } = {
      subAccountList: [],
    },
  ) => {
    const template = `
      {% from "partials/prison-subaccount-list/macro.njk" import prisonSubAccountList %}
      {{ prisonSubAccountList(params) }}
    `
    return njkEnv.renderString(template, { params })
  }

  const subAccountList: SubAccountResponse = {
    id: 'f7c54a33-d90b-449a-bf55-04eead02f2e5',
    reference: '2501:CANT',
    createdBy: 'TEST',
    createdAt: '2026-05-08T11:03:15.786Z',
    parentAccountId: 'e8f3773d-27c8-4088-968c-a722d5c6322a',
  }

  beforeAll(() => {
    njkEnv = nunjucks.configure(
      ['server/views', 'node_modules/govuk-frontend/dist', 'node_modules/@ministryofjustice/frontend/'],
      {
        autoescape: true,
        trimBlocks: true,
        lstripBlocks: true,
      },
    )

    setUpNunJucksFilters(njkEnv)
  })

  test('Should show a list of prison sub accounts', () => {
    const html = renderMacro({
      subAccountList: [subAccountList],
    })
    const $ = cheerio.load(html)

    expect($('.prison-sub-account-list__prisonSubAccounts').length).toBe(1)
  })
})
