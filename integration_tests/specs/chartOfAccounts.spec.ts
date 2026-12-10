import { expect, test } from '@playwright/test'
import { resetStubs } from '../mockApis/wiremock'
import { login } from '../testUtils'
import PrisonChartOfAccountsPage from '../pages/prisonChartOfAccountsPage'
import PrisonChartOfAccountsTransactionsPage from '../pages/prisonChartOfAccountsTransactionsPage'
import * as prisonerFinanceApi from '../mockApis/prisonerFinanceApi'
import { PrisonerTransactionResponse } from '../../server/interfaces/PrisonerTransactionResponse'
import prisonApi from '../mockApis/prisonApi'
import prisonRegisterApi from '../mockApis/prisonRegisterApi'

test.describe('Chart of accounts', () => {
  test.beforeEach(async ({ page }) => {
    await resetStubs()
    await prisonRegisterApi.stubGetPrisonNames()
    await prisonApi.stubGetUserCaseloads()
    await login(page)
  })

  test.describe('Chart of accounts - sub accounts', () => {
    test.beforeEach(async () => {
      const prisonSubAccountReference = '2501:CANT'

      await prisonerFinanceApi.stubGetAccountByReference(
        'LEI',
        [
          {
            id: 'TESTSUBUUID1',
            reference: prisonSubAccountReference,
            createdAt: '',
            createdBy: '',
            parentAccountId: 'TESTUUID',
          },
        ],
        prisonerFinanceApi.defaultPrisonAccountResponse,
      )
    })

    test('should display list of sub accounts for prison when page is loaded', async ({ page }) => {
      await PrisonChartOfAccountsPage.load(page)
      // expect(prisonChartOfAccountsPage.subAccountList).toBeVisible()
      // await expect(prisonChartOfAccountsPage.subAccountList).toHaveCount(1)
      // await expect(prisonChartOfAccountsPage.subAccountList).toContainText(['2501:CANT View name'])
      expect(await page.content()).toBe(
        'efkshjekjghiewu4gyo3i89uy4to2t9347uo3049t730497t30wegudkrjghs3ae984gty7eo9g8yew34t968t2390872t0934750937456',
      )
      expect(false).toBe(true)
    })
  })

  test.describe('Chart of accounts - sub account transactions', () => {
    const transactionPayload: PrisonerTransactionResponse[] = [
      {
        date: '2026-03-10T10:48:28.094Z',
        legacyTransactionId: 1,
        description: 'CANT transaction 1',
        credit: 0,
        debit: 10,
        location: 'LEI',
        accountType: '',
        subAccountBalance: 10,
        accountBalance: null,
      },
      {
        date: '2026-03-10T10:47:28.094Z',
        legacyTransactionId: 2,
        description: 'CANT transaction 2',
        credit: 20,
        debit: 0,
        location: 'LEI',
        accountType: '',
        subAccountBalance: 20,
        accountBalance: null,
      },
      {
        date: '2026-03-10T10:46:28.094Z',
        legacyTransactionId: 3,
        description: 'CANT transaction 3',
        credit: 0,
        debit: 10,
        location: 'LEI',
        accountType: '',
        subAccountBalance: 30,
        accountBalance: null,
      },
      {
        date: '2026-03-10T10:45:28.194Z',
        legacyTransactionId: 4,
        description: 'Transaction in secret prison',
        credit: 10,
        debit: 0,
        location: 'XXX',
        accountType: 'SAVINGS',
        subAccountBalance: null,
        accountBalance: null,
      },
    ]

    test.beforeEach(async () => {
      const caseLoadId = 'LEI'
      await prisonerFinanceApi.stubGetPrisonerTransactionsByPrisonNumber(caseLoadId, transactionPayload, {
        subAccountReference: '2501:CANT',
      })
    })

    test('should display list transactions for sub account', async ({ page }) => {
      await prisonRegisterApi.stubGetPrisonNames()
      const prisonChartOfAccountsTransactionsPage = await PrisonChartOfAccountsTransactionsPage.load(page, '2501:CANT')

      await expect(prisonChartOfAccountsTransactionsPage.transactionList).toBeVisible()
      await expect(prisonChartOfAccountsTransactionsPage.transactionList).toContainText(
        [
          'Date Transaction ID Description Amount Balance Account',
          '10/03/202610:48 1 CANT transaction 1 -0.10 0.10',
          '10/03/202610:47 2 CANT transaction 2 0.20 0.20',
          '10/03/202610:46 3 CANT transaction 3 -0.10 0.30',
          '10/03/202610:45 4 Transaction in secret prison 0.10',
        ].join(' '),
      )
    })
  })
})
