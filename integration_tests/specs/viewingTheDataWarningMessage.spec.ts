import { expect, test, type Page } from '@playwright/test'
import { login, resetStubs } from '../testUtils'
import prisonerSearchApi from '../mockApis/prisonerSearchApi'
import * as prisonerFinanceApi from '../mockApis/prisonerFinanceApi'
import * as prisonerFinanceHoldsApi from '../mockApis/prisonerFinanceHoldsApi'
import * as prisonerFinanceAdvancesApi from '../mockApis/prisonerFinanceAdvancesApi'
import prisonRegisterApi from '../mockApis/prisonRegisterApi'
import { PrisonerTransactionResponse } from '../../server/interfaces/PrisonerTransactionResponse'
import IndexPage from '../pages/indexPage'
import FindPrisonerPage from '../pages/findPrisonerPage'
import PrisonerFinancialProfilePage from '../pages/prisonerFinancialProfilePage'
import PrisonerTransactionsPage from '../pages/prisonerTransactionsPage'
import PrisonerPrivateCashPage from '../pages/prisonerPrivateCashPage'
import PrisonerSavingsPage from '../pages/prisonerSavingsPage'
import PrisonerSpendsPage from '../pages/prisonerSpendsPage'
import * as prisonerFinanceSubscriptionsApi from '../mockApis/prisonerFinanceSubscriptionsApi'

const prisonNumber = 'ABC123XZ'

const emptyTransactions: PrisonerTransactionResponse[] = []

const zeroBalance = { accountId: '', balanceDateTime: '', amount: 0 }
const zeroSubAccountBalance = { subAccountId: '', balanceDateTime: '', amount: 0 }

const stubPrisonerProfile = async () => {
  await prisonerSearchApi.stubGetPrisoner(prisonNumber)
  await prisonerFinanceApi.stubGetPrisonerTransactionsByPrisonNumber(prisonNumber, emptyTransactions)
  await prisonerFinanceApi.stubGetSubAccountBalance(prisonNumber, 'SPENDS', zeroSubAccountBalance)
  await prisonerFinanceApi.stubGetSubAccountBalance(prisonNumber, 'CASH', zeroSubAccountBalance)
  await prisonerFinanceApi.stubGetSubAccountBalance(prisonNumber, 'SAVINGS', zeroSubAccountBalance)
  await prisonerFinanceHoldsApi.stubGetHoldsBalance(prisonNumber)
  await prisonerFinanceAdvancesApi.stubGetAdvancesBalance(prisonNumber)
  await prisonerFinanceSubscriptionsApi.stubGetSubscriptionsSummary(prisonNumber, {
    weeklyPaymentAmount: 80,
    subscriptionCount: 2,
  })
  await prisonRegisterApi.stubGetPrisonNames()
}

const stubTransactions = async (subAccountReference: string) => {
  await prisonerSearchApi.stubGetPrisoner(prisonNumber)
  await prisonerFinanceApi.stubGetPrisonerTransactionsByPrisonNumber(prisonNumber, emptyTransactions, {
    subAccountReference,
  })
  await prisonRegisterApi.stubGetPrisonNames()
  if (subAccountReference) {
    await prisonerFinanceApi.stubGetSubAccountBalance(prisonNumber, subAccountReference, zeroSubAccountBalance)
  } else {
    await prisonerFinanceApi.stubGetAccountBalance(prisonNumber, zeroBalance)
  }
}

type RouteCase = {
  name: string
  navigate: (page: Page) => Promise<void>
}

const routeCases: RouteCase[] = [
  {
    name: 'Home',
    navigate: async page => {
      await IndexPage.load(page)
    },
  },
  {
    name: 'Find prisoner',
    navigate: async page => {
      await FindPrisonerPage.load(page)
    },
  },
  {
    name: 'Prisoner profile',
    navigate: async page => {
      await stubPrisonerProfile()
      await PrisonerFinancialProfilePage.load(page, prisonNumber)
    },
  },
  {
    name: 'All transactions',
    navigate: async page => {
      await stubTransactions('')
      await prisonerFinanceHoldsApi.stubGetHoldsBalance(prisonNumber)
      await PrisonerTransactionsPage.load(page, prisonNumber)
    },
  },
  {
    name: 'Sub account cash transactions',
    navigate: async page => {
      await stubTransactions('CASH')
      await prisonerFinanceHoldsApi.stubGetHoldsBalanceForSubAccount(prisonNumber, 'CASH')
      await PrisonerPrivateCashPage.load(page, prisonNumber)
    },
  },
  {
    name: 'Sub account spends transactions',
    navigate: async page => {
      await stubTransactions('SPENDS')
      await prisonerFinanceHoldsApi.stubGetHoldsBalanceForSubAccount(prisonNumber, 'SPENDS')
      await PrisonerSpendsPage.load(page, prisonNumber)
    },
  },
  {
    name: 'Sub account savings transactions',
    navigate: async page => {
      await stubTransactions('SAVINGS')
      await PrisonerSavingsPage.load(page, prisonNumber)
    },
  },
]

test.describe('Viewing the data warning message', () => {
  test.beforeEach(async ({ page }) => {
    await resetStubs()
    await login(page)
  })

  test.afterEach(async () => {
    await resetStubs()
  })

  for (const { name, navigate } of routeCases) {
    test(`shows data warning banner on the ${name} page`, async ({ page }) => {
      await navigate(page)

      const dataWarningBanner = page.locator('.data-warning-banner')
      await expect(dataWarningBanner).toBeVisible()
      await expect(dataWarningBanner).toContainText(
        'Prisoner Finance has reduced support from Thursday 24 December to Monday 4 January. You can still access this data in NOMIS. If you have any questions or concerns email digital-prisoner-finance@justice.gov.uk',
      )
    })
  }
})
