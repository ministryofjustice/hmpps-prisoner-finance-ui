import { expect, test } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
import { login, resetStubs } from '../testUtils'

import { PrisonerTransactionResponse } from '../../server/interfaces/PrisonerTransactionResponse'
import { SubAccountBalanceResponse } from '../../server/interfaces/SubAccountBalanceResponse'
import { AccountBalanceResponse } from '../../server/interfaces/AccountBalanceResponse'

import * as prisonerFinanceApi from '../mockApis/prisonerFinanceApi'
import prisonerSearchApi from '../mockApis/prisonerSearchApi'
import prisonApi from '../mockApis/prisonApi'
import * as prisonerFinanceHoldsApi from '../mockApis/prisonerFinanceHoldsApi'
import * as prisonerFinanceAdvancesApi from '../mockApis/prisonerFinanceAdvancesApi'
import * as prisonerFinanceSubscriptionsApi from '../mockApis/prisonerFinanceSubscriptionsApi'

import PrisonerFinancialProfilePage from '../pages/prisonerFinancialProfilePage'
import PrisonerMoneyPage from '../pages/prisonerMoneyPage'
import FindPrisonerPage from '../pages/findPrisonerPage'
import PrisonerNotFoundErrorPage from '../pages/prisonerNotFoundErrorPage'
import InternalServerErrorPage from '../pages/internalServerErrorPage'
import prisonRegisterApi from '../mockApis/prisonRegisterApi'
import { PrisonerSubscriptionSummaryResponse } from '../../server/interfaces/PrisonerSubscriptionSummaryResponse'

test.describe('Viewing a prisoners financial profile', () => {
  const transactionPayload: Array<PrisonerTransactionResponse> = [
    {
      date: '2026-03-10T10:48:28.094Z',
      legacyTransactionId: 1,
      description: 'test',
      credit: 0,
      debit: 10,
      location: 'LEI',
      accountType: 'CASH',
      subAccountBalance: 0,
      accountBalance: 11,
    },
    {
      date: '2026-03-11T10:47:28.094Z',
      legacyTransactionId: 2,
      description: '',
      credit: 20,
      debit: 0,
      location: 'MDI',
      accountType: 'SAVINGS',
      subAccountBalance: 20,
      accountBalance: 1000,
    },
    {
      date: '2026-03-10T10:46:28.094Z',
      legacyTransactionId: 3,
      description: 'Cash to Savings Transfer',
      credit: 0,
      debit: 10,
      location: '',
      accountType: 'CASH',
      subAccountBalance: 10,
      accountBalance: 40,
    },
    {
      date: '2026-03-10T10:45:28.194Z',
      legacyTransactionId: 4,
      description: 'Cash to Savings Transfer',
      credit: 10,
      debit: 0,
      location: '',
      accountType: 'SAVINGS',
      subAccountBalance: 20,
      accountBalance: 50,
    },
    {
      date: '2026-03-10T10:44:28.194Z',
      legacyTransactionId: 5,
      description: 'Cash to Savings Transfer',
      credit: 10,
      debit: 0,
      location: '',
      accountType: 'SAVINGS',
      subAccountBalance: 30,
      accountBalance: 30,
    },
    {
      date: '2026-03-10T10:43:28.194Z',
      legacyTransactionId: 6,
      description: 'Cash to Savings Transfer',
      credit: 10,
      debit: 0,
      location: '',
      accountType: 'SAVINGS',
      subAccountBalance: 20,
      accountBalance: 20,
    },
  ]

  const balancePayload: SubAccountBalanceResponse[] = [
    { subAccountId: '', balanceDateTime: '', amount: 1234 },
    { subAccountId: '', balanceDateTime: '', amount: 3456 },
    { subAccountId: '', balanceDateTime: '', amount: 0 },
  ]

  const subscriptionsSummaryPayload: PrisonerSubscriptionSummaryResponse = {
    weeklyPaymentAmount: 80,
    subscriptionCount: 2,
  }

  const prisonNumber = 'ABC123XZ'

  const setupPrisonerProfileStubs = async () => {
    await prisonerSearchApi.stubGetPrisoner(prisonNumber)
    await prisonApi.stubGetPrisonerImage()
    await prisonerFinanceApi.stubGetPrisonerTransactionsByPrisonNumber(prisonNumber, transactionPayload)
    await prisonerFinanceApi.stubGetSubAccountBalance(prisonNumber, 'SPENDS', balancePayload[0])
    await prisonerFinanceApi.stubGetSubAccountBalance(prisonNumber, 'CASH', balancePayload[1])
    await prisonerFinanceApi.stubGetSubAccountBalance(prisonNumber, 'SAVINGS', balancePayload[2])
    await prisonerFinanceHoldsApi.stubGetHoldsBalance(prisonNumber)
    await prisonRegisterApi.stubGetPrisonNames()
    await prisonerFinanceAdvancesApi.stubGetAdvancesBalance(prisonNumber)
    await prisonerFinanceSubscriptionsApi.stubGetSubscriptionsSummary(prisonNumber, subscriptionsSummaryPayload)
  }

  const setupPrisonerMoniesStubs = async () => {
    await prisonerSearchApi.stubGetPrisoner(prisonNumber)
    await prisonApi.stubGetPrisonerImage()
    await prisonerFinanceApi.stubGetPrisonerTransactionsByPrisonNumber(prisonNumber, transactionPayload)
    await prisonRegisterApi.stubGetPrisonNames()
    await prisonerFinanceApi.stubGetAccountBalance(prisonNumber, {
      accountId: '',
      balanceDateTime: '',
      amount: 1800,
    } as AccountBalanceResponse)
  }

  const setupPrisonerMoniesSubAccountStubs = async (subAccountRef: string) => {
    await prisonerSearchApi.stubGetPrisoner(prisonNumber)
    await prisonApi.stubGetPrisonerImage()
    await prisonerFinanceApi.stubGetPrisonerTransactionsByPrisonNumber(prisonNumber, transactionPayload, {
      subAccountReference: subAccountRef,
    })
    if (subAccountRef === 'CASH' || subAccountRef === 'SPENDS') {
      await prisonerFinanceHoldsApi.stubGetHoldsBalanceForSubAccount(prisonNumber, subAccountRef)
    }
    await prisonRegisterApi.stubGetPrisonNames()
    await prisonerFinanceApi.stubGetSubAccountBalance(prisonNumber, subAccountRef, {
      subAccountId: '',
      balanceDateTime: '',
      amount: 2800,
    } as SubAccountBalanceResponse)
  }

  test.beforeEach(async ({ page }) => {
    await resetStubs()
    await login(page)
  })

  test.describe('Viewing a prisoners financial profile', async () => {
    test('Should display a prisoners financial profile', async ({ page }) => {
      await setupPrisonerProfileStubs()

      const prisonerProfilePage = await PrisonerFinancialProfilePage.load(page, prisonNumber)

      expect(prisonerProfilePage.profileHeader).toContainText('Smith, John')
      expect(prisonerProfilePage.profileHeader).toContainText(prisonNumber)
    })

    test('Should display the holds balance', async ({ page }) => {
      await setupPrisonerProfileStubs()

      const prisonerProfilePage = await PrisonerFinancialProfilePage.load(page, prisonNumber)
      await expect(prisonerProfilePage.getBalanceCardFor('Holds')).toContainText('Holds Account total £0.10')
    })

    test('Should display the savings sub account balance', async ({ page }) => {
      await setupPrisonerProfileStubs()

      const prisonerProfilePage = await PrisonerFinancialProfilePage.load(page, prisonNumber)
      await expect(prisonerProfilePage.getBalanceCardFor('Savings')).toContainText('Savings Account total £0.00')
    })

    test('Should be able to view all savings sub account transactions', async ({ page }) => {
      await setupPrisonerProfileStubs()
      await setupPrisonerMoniesSubAccountStubs('SAVINGS')

      const prisonerProfilePage = await PrisonerFinancialProfilePage.load(page, prisonNumber)

      await prisonerProfilePage.getBalanceCardFor('Savings').getByRole('link', { name: 'Savings transactions' }).click()
      await PrisonerMoneyPage.verifyOnPage(page, prisonNumber, 'Savings transactions', 'savings')
    })

    test('Should be able to view all advances', async ({ page }) => {
      await setupPrisonerProfileStubs()

      const prisonerProfilePage = await PrisonerFinancialProfilePage.load(page, prisonNumber)

      await prisonerProfilePage.advancesCard.getByRole('link', { name: 'Advances' }).click()

      page.waitForURL(`**/prisoner/${prisonNumber}/advances`)
    })

    test('Should display the spends sub account balance', async ({ page }) => {
      await setupPrisonerProfileStubs()

      const prisonerProfilePage = await PrisonerFinancialProfilePage.load(page, prisonNumber)
      await expect(prisonerProfilePage.getBalanceCardFor('Spends')).toContainText('Spends Account total £12.34')
    })

    test('Should be able to view all spends sub account transactions', async ({ page }) => {
      await setupPrisonerProfileStubs()
      await setupPrisonerMoniesSubAccountStubs('SPENDS')

      const prisonerProfilePage = await PrisonerFinancialProfilePage.load(page, prisonNumber)

      await prisonerProfilePage.getBalanceCardFor('Spends').getByRole('link', { name: 'Spends transactions' }).click()
      await PrisonerMoneyPage.verifyOnPage(page, prisonNumber, 'Spends transactions', 'spends')
    })

    test('Should display the private cash sub account balance', async ({ page }) => {
      await setupPrisonerProfileStubs()

      const prisonerProfilePage = await PrisonerFinancialProfilePage.load(page, prisonNumber)
      await expect(prisonerProfilePage.getBalanceCardFor('Private cash')).toContainText(
        'Private cash Account total £34.56',
      )
    })

    test('Should be able to view all private cash sub account transactions', async ({ page }) => {
      await setupPrisonerProfileStubs()
      await setupPrisonerMoniesSubAccountStubs('CASH')

      const prisonerProfilePage = await PrisonerFinancialProfilePage.load(page, prisonNumber)

      await prisonerProfilePage
        .getBalanceCardFor('Private cash')
        .getByRole('link', { name: 'Private cash transactions' })
        .click()
      await PrisonerMoneyPage.verifyOnPage(page, prisonNumber, 'Private cash transactions', 'private-cash')
    })

    test('should show breadcrumbs', async ({ page }) => {
      await setupPrisonerProfileStubs()

      const prisonerProfilePage = await PrisonerFinancialProfilePage.load(page, prisonNumber)

      const breadcrumbsList = await prisonerProfilePage.breadcrumbs.getByRole('listitem').all()

      expect(breadcrumbsList.length).toEqual(1)

      const prisonerFinanceBreadcrumbs = prisonerProfilePage.breadcrumbs.getByRole('link', {
        name: 'Prisoner Finance',
        exact: true,
      })

      expect(await prisonerFinanceBreadcrumbs.getAttribute('href')).toBe('/')
    })

    test('Should show the actions that can be performed', async ({ page }) => {
      await setupPrisonerProfileStubs()

      const prisonerProfilePage = await PrisonerFinancialProfilePage.load(page, prisonNumber)

      await expect(prisonerProfilePage.actionMenuBlock.getByRole('link', { name: 'Credit account' })).toBeVisible()
      await expect(prisonerProfilePage.actionMenuBlock.getByRole('link', { name: 'Debit account' })).toBeVisible()
      await expect(
        prisonerProfilePage.actionMenuBlock.getByRole('link', { name: 'Sub account transfer' }),
      ).toBeVisible()
      await expect(prisonerProfilePage.actionMenuBlock.getByRole('link', { name: 'Adjudications' })).toBeVisible()
      await expect(prisonerProfilePage.actionMenuBlock.getByRole('link', { name: 'Export statement' })).toBeVisible()
      await expect(prisonerProfilePage.actionMenuBlock.getByRole('link', { name: 'Close account' })).toBeVisible()
    })

    test('Should display an advances link card', async ({ page }) => {
      await setupPrisonerProfileStubs()

      const prisonerProfilePage = await PrisonerFinancialProfilePage.load(page, prisonNumber)

      expect(prisonerProfilePage.advancesCard).toBeVisible()
      expect(prisonerProfilePage.advancesCard).toContainText(
        ['Advances', 'Current advances £0.10', 'Balance outstanding £0.03', 'Weekly payments £0.01'].join('\n').trim(),
      )
    })

    test('Should display an subscriptions link card', async ({ page }) => {
      await setupPrisonerProfileStubs()

      const prisonerProfilePage = await PrisonerFinancialProfilePage.load(page, prisonNumber)

      expect(prisonerProfilePage.subscriptionsCard).toBeVisible()
      expect(prisonerProfilePage.subscriptionsCard).toContainText(
        ['Subscriptions', 'Active subscriptions 2', 'Weekly cost £0.80'].join('\n').trim(),
      )
    })
  })

  test.describe('Viewing a summary of the prisoners most recent transactions', async () => {
    test('Should display a list of recent transactions', async ({ page }) => {
      await setupPrisonerProfileStubs()

      const prisonerProfilePage = await PrisonerFinancialProfilePage.load(page, prisonNumber)
      await expect(prisonerProfilePage.recentTransactionsList).toBeVisible()
      await expect(prisonerProfilePage.recentTransactionsList).toContainText(
        ['Date', 'Transaction ID', 'Description', 'Amount', 'Balance', 'Account'].join(' '),
      )

      await expect(prisonerProfilePage.recentTransactionsList).toContainText(
        ['10/03/202610:48', 1, transactionPayload[0].description, '-0.10', '0.11', 'Private cash'].join(' '),
      )

      await expect(prisonerProfilePage.recentTransactionsList).toContainText(
        ['11/03/202610:47', 2, transactionPayload[1].description, '0.20', '10.00', 'Savings'].join(' '),
      )
    })

    test('Should be able to view all transactions', async ({ page }) => {
      await setupPrisonerProfileStubs()
      await setupPrisonerMoniesStubs()

      const prisonerProfilePage = await PrisonerFinancialProfilePage.load(page, prisonNumber)

      await prisonerProfilePage.viewAllTransactionsLink.click()
      await PrisonerMoneyPage.verifyOnPage(page, prisonNumber, 'Transactions for all sub accounts')
    })
  })

  test.describe('Viewing a summary of the prisoners most recent transactions when there are no transactions', async () => {
    test('should inform the user that there are no transactions to show', async ({ page }) => {
      await prisonerSearchApi.stubGetPrisoner(prisonNumber)
      await prisonApi.stubGetPrisonerImage()
      await prisonerFinanceApi.stubGetPrisonerTransactionsByPrisonNumber(prisonNumber, [])
      await prisonerFinanceApi.stubGetSubAccountBalance(prisonNumber, 'SPENDS', balancePayload[0])
      await prisonerFinanceApi.stubGetSubAccountBalance(prisonNumber, 'CASH', balancePayload[1])
      await prisonerFinanceApi.stubGetSubAccountBalance(prisonNumber, 'SAVINGS', balancePayload[2])
      await prisonerFinanceHoldsApi.stubGetHoldsBalance(prisonNumber)
      await prisonRegisterApi.stubGetPrisonNames()
      await prisonerFinanceAdvancesApi.stubGetAdvancesBalance(prisonNumber)
      await prisonerFinanceSubscriptionsApi.stubGetSubscriptionsSummary(prisonNumber, subscriptionsSummaryPayload)

      const prisonerProfilePage = await PrisonerFinancialProfilePage.load(page, prisonNumber)
      expect(prisonerProfilePage.recentTransactionsList).not.toBeVisible()

      const noTransactionsMessage = page.locator('[data-testid="no-transactions-message"]')
      await expect(noTransactionsMessage).toBeVisible()
      await expect(noTransactionsMessage).toContainText('No transactions found')
    })
  })

  test.describe('Viewing sub account transactions', async () => {
    test(`Should be able to view their spends transactions `, async ({ page }) => {
      await setupPrisonerProfileStubs()
      await setupPrisonerMoniesSubAccountStubs('SPENDS')

      const prisonerProfilePage = await PrisonerFinancialProfilePage.load(page, prisonNumber)
      await prisonerProfilePage.getBalanceCardFor('Spends').getByRole('link').click()
      await PrisonerMoneyPage.verifyOnPage(page, prisonNumber, `Spends transactions`, 'spends')
    })

    test(`Should be able to view their Private cash transactions `, async ({ page }) => {
      await setupPrisonerProfileStubs()
      await setupPrisonerMoniesSubAccountStubs('CASH')

      const prisonerProfilePage = await PrisonerFinancialProfilePage.load(page, prisonNumber)
      await prisonerProfilePage.getBalanceCardFor('Private cash').getByRole('link').click()
      await PrisonerMoneyPage.verifyOnPage(page, prisonNumber, `Private cash transactions`, 'private-cash')
    })

    test(`Should be able to view their Savings transactions `, async ({ page }) => {
      await setupPrisonerProfileStubs()
      await setupPrisonerMoniesSubAccountStubs('SAVINGS')

      const prisonerProfilePage = await PrisonerFinancialProfilePage.load(page, prisonNumber)
      await prisonerProfilePage.getBalanceCardFor('Savings').getByRole('link').click()
      await PrisonerMoneyPage.verifyOnPage(page, prisonNumber, `Savings transactions`, 'savings')
    })
  })

  test.describe('Showing balances for prisoner sub accounts that do not exist', async () => {
    async function setupStubsForMissingAccounts() {
      await prisonerSearchApi.stubGetPrisoner(prisonNumber)
      await prisonApi.stubGetPrisonerImage()
      await prisonerFinanceApi.stubGetPrisonerTransactionsByPrisonNumber(prisonNumber, [])
      await prisonerFinanceHoldsApi.stubGetHoldsBalance(prisonNumber)
      await prisonRegisterApi.stubGetPrisonNames()
      await prisonerFinanceAdvancesApi.stubGetAdvancesBalance(prisonNumber)
      await prisonerFinanceSubscriptionsApi.stubGetSubscriptionsSummary(prisonNumber, subscriptionsSummaryPayload)
    }
    test(`Spends account should have zero balance if not created`, async ({ page }) => {
      await setupStubsForMissingAccounts()
      await prisonerFinanceApi.stubGetSubAccountBalanceNotFound(prisonNumber, 'SPENDS')
      await prisonerFinanceApi.stubGetSubAccountBalance(prisonNumber, 'CASH', {
        subAccountId: '',
        balanceDateTime: '',
        amount: 4800,
      } as SubAccountBalanceResponse)
      await prisonerFinanceApi.stubGetSubAccountBalance(prisonNumber, 'SAVINGS', {
        subAccountId: '',
        balanceDateTime: '',
        amount: 5800,
      } as SubAccountBalanceResponse)

      const prisonerProfilePage = await PrisonerFinancialProfilePage.load(page, prisonNumber)

      const spendsCard = prisonerProfilePage.getBalanceCardFor('Spends')
      await expect(spendsCard).toContainText('£0.00')
    })

    test(`Private cash account should have zero balance if not created`, async ({ page }) => {
      await setupStubsForMissingAccounts()
      await prisonerFinanceApi.stubGetSubAccountBalance(prisonNumber, 'SPENDS', {
        subAccountId: '',
        balanceDateTime: '',
        amount: 3800,
      } as SubAccountBalanceResponse)
      await prisonerFinanceApi.stubGetSubAccountBalanceNotFound(prisonNumber, 'CASH')
      await prisonerFinanceApi.stubGetSubAccountBalance(prisonNumber, 'SAVINGS', {
        subAccountId: '',
        balanceDateTime: '',
        amount: 5800,
      } as SubAccountBalanceResponse)

      const prisonerProfilePage = await PrisonerFinancialProfilePage.load(page, prisonNumber)

      const spendsCard = prisonerProfilePage.getBalanceCardFor('Private cash')
      await expect(spendsCard).toContainText('£0.00')
    })

    test(`Savings account should have zero balance if not created`, async ({ page }) => {
      await setupStubsForMissingAccounts()
      await prisonerFinanceApi.stubGetSubAccountBalance(prisonNumber, 'SPENDS', {
        subAccountId: '',
        balanceDateTime: '',
        amount: 3800,
      } as SubAccountBalanceResponse)
      await prisonerFinanceApi.stubGetSubAccountBalance(prisonNumber, 'CASH', {
        subAccountId: '',
        balanceDateTime: '',
        amount: 4800,
      } as SubAccountBalanceResponse)
      await prisonerFinanceApi.stubGetSubAccountBalanceNotFound(prisonNumber, 'SAVINGS')

      const prisonerProfilePage = await PrisonerFinancialProfilePage.load(page, prisonNumber)

      const spendsCard = prisonerProfilePage.getBalanceCardFor('Savings')
      await expect(spendsCard).toContainText('£0.00')
    })
  })

  test.describe('Requesting a prisoner profile that does not exist', async () => {
    test('Should inform user that prisoner could not be found', async ({ page }) => {
      await page.goto(`/prisoner/${prisonNumber}`)
      await PrisonerNotFoundErrorPage.verifyOnPage(page, prisonNumber)
    })

    test('Should allow user to find another prisoner', async ({ page }) => {
      await page.goto(`/prisoner/${prisonNumber}`)
      const prisonerNotFoundErrorPage = await PrisonerNotFoundErrorPage.verifyOnPage(page, prisonNumber)
      await prisonerNotFoundErrorPage.continueButton.click()

      await FindPrisonerPage.verifyOnPage(page)
    })
  })

  test.describe('Requesting a prisoner account with no transactions', async () => {
    test.beforeAll(async () => {
      await prisonerSearchApi.stubGetPrisoner(prisonNumber)
      await prisonApi.stubGetPrisonerImage()
      await prisonerFinanceApi.stubGetPagedAccountTransactionsByReferenceNotFound(prisonNumber)
    })

    test('Should inform user that prisoner could not be found', async ({ page }) => {
      await page.goto(`/prisoner/${prisonNumber}`)
      await PrisonerNotFoundErrorPage.verifyOnPage(page, prisonNumber)
    })

    test('Should allow user to find another prisoner', async ({ page }) => {
      await page.goto(`/prisoner/${prisonNumber}`)
      const prisonerNotFoundErrorPage = await PrisonerNotFoundErrorPage.verifyOnPage(page, prisonNumber)
      await prisonerNotFoundErrorPage.continueButton.click()

      await FindPrisonerPage.verifyOnPage(page)
    })
  })

  test.describe('Requesting a prisoner account with no sub account balances', async () => {
    test.beforeAll(async () => {
      await prisonerSearchApi.stubGetPrisoner(prisonNumber)
      await prisonApi.stubGetPrisonerImage()
      await prisonerFinanceApi.stubGetPrisonerTransactionsByPrisonNumber(prisonNumber, [])
    })

    test('Should inform user that prisoner could not be found', async ({ page }) => {
      await page.goto(`/prisoner/${prisonNumber}`)
      await PrisonerNotFoundErrorPage.verifyOnPage(page, prisonNumber)
    })

    test('Should allow user to find another prisoner', async ({ page }) => {
      await page.goto(`/prisoner/${prisonNumber}`)
      const prisonerNotFoundErrorPage = await PrisonerNotFoundErrorPage.verifyOnPage(page, prisonNumber)
      await prisonerNotFoundErrorPage.continueButton.click()

      await FindPrisonerPage.verifyOnPage(page)
    })
  })

  test.describe('Requesting a prisoner profile that causes an error', async () => {
    test('Should handle server errors and inform the user', async ({ page }) => {
      await prisonerSearchApi.stubGetPrisoner(prisonNumber)
      await prisonApi.stubGetPrisonerImage()
      await prisonerFinanceApi.stubGetPagedAccountTransactionsByReferenceServerError(prisonNumber)
      await prisonerFinanceApi.stubGetSubAccountBalance(prisonNumber, 'SPENDS', balancePayload[0])
      await prisonerFinanceApi.stubGetSubAccountBalance(prisonNumber, 'CASH', balancePayload[1])
      await prisonerFinanceApi.stubGetSubAccountBalance(prisonNumber, 'SAVINGS', balancePayload[2])
      await prisonRegisterApi.stubGetPrisonNames()
      await prisonerFinanceAdvancesApi.stubGetAdvancesBalance(prisonNumber)

      await page.goto(`/prisoner/${prisonNumber}`)

      const internalServerErrorPage = await InternalServerErrorPage.verifyOnPage(page, `/prisoner/${prisonNumber}`)
      await expect(internalServerErrorPage.heading).toBeVisible()
    })
  })

  test.describe('Requesting a prisoner profile that is outside of the users caseload', async () => {
    test('Should send 404 (prisoner not found) when prisoner is outside user caseload', async ({ page }) => {
      const mismatchedPrisonNumber = 'G1234HH'

      await setupPrisonerProfileStubs()
      await prisonerSearchApi.stubGetPrisonerOutsideCaseload(mismatchedPrisonNumber)

      await page.goto(`/prisoner/${mismatchedPrisonNumber}`)
      await expect(page.getByRole('heading')).toHaveText('Prisoner not found')
    })
  })

  test('Should not have any automatically detectable WCAG A or AA violations', async ({ page }) => {
    await setupPrisonerProfileStubs()
    await PrisonerFinancialProfilePage.load(page, prisonNumber)

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag22a', 'wcag22aa'])
      .analyze()

    expect(accessibilityScanResults.violations).toEqual([])
  })
})
