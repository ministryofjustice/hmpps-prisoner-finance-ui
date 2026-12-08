import { expect, test } from '@playwright/test'
import PrisonerAdvancesPage from '../pages/prisonerAdvancesPage'
import prisonerSearchApi from '../mockApis/prisonerSearchApi'

import prisonRegisterApi from '../mockApis/prisonRegisterApi'

import prisonApi from '../mockApis/prisonApi'
import * as prisonerFinanceAdvancesApi from '../mockApis/prisonerFinanceAdvancesApi'
import { PrisonerAdvanceResponse } from '../../server/interfaces/PrisonerAdvanceResponse'
import { resetStubs } from '../mockApis/wiremock'
import { login, validateBreadcrumbs } from '../testUtils'
import PrisonChartOfAccountsPage from '../pages/prisonChartOfAccountsPage'

test.describe('Show sub accounts for prison', () => {
  test.beforeEach(async ({ page }) => {
    await resetStubs()
    await login(page)
  })

  test('should display list of sub account for prison when page is loaded', async ({ page }) => {
    const prisonChartOfAccountsPage = await PrisonChartOfAccountsPage.load(page)
    expect(prisonChartOfAccountsPage.subAccountList).toBeVisible()
    expect(prisonChartOfAccountsPage.subAccountList).toContainText([])
  })
})
