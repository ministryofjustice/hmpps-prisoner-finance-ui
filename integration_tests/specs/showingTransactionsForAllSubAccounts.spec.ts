import { expect, test } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
import { login, resetStubs, validateBreadcrumbs } from '../testUtils'
import PrisonerTransactionsPage from '../pages/prisonerTransactionsPage'
import { PrisonerTransactionResponse } from '../../server/interfaces/PrisonerTransactionResponse'
import * as prisonerFinanceHoldsApi from '../mockApis/prisonerFinanceHoldsApi'
import * as prisonerFinanceApi from '../mockApis/prisonerFinanceApi'
import prisonerSearchApi from '../mockApis/prisonerSearchApi'
import prisonRegisterApi from '../mockApis/prisonRegisterApi'
import prisonApi from '../mockApis/prisonApi'
import componentsApi from '../mockApis/componentsApi'
import FindPrisonerPage from '../pages/findPrisonerPage'
import AccountNotFoundErrorPage from '../pages/accountNotFoundErrorPage'
import * as prisonerFinanceAdvancesApi from '../mockApis/prisonerFinanceAdvancesApi'

test.describe('Showing transactions for all sub accounts', () => {
  const transactionPayload: PrisonerTransactionResponse[] = [
    {
      date: '2026-03-10T10:48:28.094Z',
      legacyTransactionId: 1,
      description: 'test',
      credit: 0,
      debit: 10,
      location: 'LEI',
      accountType: 'CASH',
      subAccountBalance: 0,
      accountBalance: 30,
    },
    {
      date: '2026-03-10T10:47:28.094Z',
      legacyTransactionId: 2,
      description: '',
      credit: 20,
      debit: 0,
      location: 'MDI',
      accountType: 'SAVINGS',
      subAccountBalance: 20,
      accountBalance: 30,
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
      accountBalance: 10,
    },
    {
      date: '2026-03-10T10:45:28.194Z',
      legacyTransactionId: 4,
      description: 'Transaction in secret prison',
      credit: 10,
      debit: 0,
      location: 'XXX', // not included in get prisonNames from register, testing if returns default caseloadId
      accountType: 'SAVINGS',
      subAccountBalance: null,
      accountBalance: null,
    },
  ]

  test.beforeEach(async ({ page }) => {
    await resetStubs()
    await login(page)
    await prisonRegisterApi.stubGetPrisonNames()
  })

  test.describe('Viewing a prisoners account details', () => {
    test(`Can view prisoner information`, async ({ page }) => {
      const prisonNumber = 'DD1234D'

      await prisonerSearchApi.stubGetPrisoner(prisonNumber)
      await componentsApi.stubComponents()
      await prisonApi.stubGetPrisonerImage()
      await prisonerFinanceApi.stubGetPrisonerTransactionsByPrisonNumber(prisonNumber, transactionPayload)
      await prisonRegisterApi.stubGetPrisonNames()
      await prisonerFinanceApi.stubGetPrisonerAccountBalance(prisonNumber)

      await prisonerFinanceHoldsApi.stubGetHoldsBalance(prisonNumber)
      await prisonerFinanceAdvancesApi.stubGetAdvancesBalance(prisonNumber)

      const prisonerTransactionsPage = await PrisonerTransactionsPage.load(page, prisonNumber)

      await expect(prisonerTransactionsPage.profileHeader).toBeVisible()
      await expect(prisonerTransactionsPage.profileHeader).toContainText(`Smith, John ${prisonNumber}`)
    })

    test(`Can view current balance of account`, async ({ page }) => {
      const prisonNumber = 'AA1234A'

      await prisonerSearchApi.stubGetPrisoner(prisonNumber)
      await prisonApi.stubGetPrisonerImage()
      await prisonerFinanceHoldsApi.stubGetHoldsBalance(prisonNumber)
      await prisonerFinanceAdvancesApi.stubGetAdvancesBalance(prisonNumber)
      await prisonerFinanceApi.stubGetPrisonerTransactionsByPrisonNumber(prisonNumber, transactionPayload)
      await prisonRegisterApi.stubGetPrisonNames()
      await prisonerFinanceApi.stubGetPrisonerAccountBalance(prisonNumber, {
        accountId: '123456',
        balanceDateTime: '12:34:56',
        amount: 1234,
      })

      const prisonerTransactionsPage = await PrisonerTransactionsPage.load(page, prisonNumber)

      await expect(prisonerTransactionsPage.currentBalanceCard).toBeVisible()
      await expect(prisonerTransactionsPage.currentBalanceCard).toContainText('Current balance Account total £12.34')
    })

    test(`Should not have any automatically detectable WCAG A or AA violations`, async ({ page }) => {
      const prisonNumber = 'JJ1234J'

      await prisonerSearchApi.stubGetPrisoner(prisonNumber)
      await prisonApi.stubGetPrisonerImage()
      await prisonerFinanceApi.stubGetPrisonerTransactionsByPrisonNumber(prisonNumber, transactionPayload)
      await prisonRegisterApi.stubGetPrisonNames()
      await prisonerFinanceApi.stubGetPrisonerAccountBalance(prisonNumber)

      await prisonerFinanceHoldsApi.stubGetHoldsBalance(prisonNumber)
      await prisonerFinanceAdvancesApi.stubGetAdvancesBalance(prisonNumber)

      await PrisonerTransactionsPage.load(page, prisonNumber)

      const accessibilityScanResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag22a', 'wcag22aa'])
        .analyze()

      expect(accessibilityScanResults.violations).toEqual([])
    })
  })

  test.describe('Requesting details of an account that does not exist', () => {
    test(`Should explain that the account cannot be found`, async ({ page }) => {
      const prisonNumber = 'FF1234F'

      await prisonerSearchApi.stubGetPrisonerNotFound(prisonNumber)
      await prisonApi.stubGetPrisonerImage()
      await prisonerFinanceApi.stubGetPrisonerAccountBalance(prisonNumber)
      await prisonerFinanceApi.stubGetPrisonerTransactionsByPrisonNumberNotFound(prisonNumber)
      await prisonRegisterApi.stubGetPrisonNames()

      await page.goto(`/prisoner/${prisonNumber}/account`)

      await AccountNotFoundErrorPage.verifyOnPage(page, prisonNumber)
    })

    test('Should allow user to continue to use the service', async ({ page }) => {
      const prisonNumber = 'GG1234G'

      await prisonerSearchApi.stubGetPrisonerNotFound(prisonNumber)
      await prisonApi.stubGetPrisonerImage()
      await prisonerFinanceApi.stubGetPrisonerAccountBalance(prisonNumber)
      await prisonerFinanceApi.stubGetPrisonerTransactionsByPrisonNumberNotFound(prisonNumber)
      await prisonRegisterApi.stubGetPrisonNames()

      await page.goto(`/prisoner/${prisonNumber}/account`)

      const prisonerAccountNotFoundErrorPage = await AccountNotFoundErrorPage.verifyOnPage(page, prisonNumber)
      await prisonerAccountNotFoundErrorPage.continueButton.click()

      await FindPrisonerPage.verifyOnPage(page)
    })
  })

  test.describe('Requesting details of an account outside the caseload', () => {
    test('Should redirect to prisoner not found page when user does not have the right permission for the caseload', async ({
      page,
    }) => {
      const prisonNumber = 'HH1234H'

      await prisonerSearchApi.stubGetPrisonerOutsideCaseload(prisonNumber)

      await page.goto(`/prisoner/${prisonNumber}/account`)

      await AccountNotFoundErrorPage.verifyOnPage(page, prisonNumber)
    })
  })

  test.describe('Viewing a list of all the prisoners transactions', () => {
    test('Can view all sub account transactions', async ({ page }) => {
      const prisonNumber = 'EE1234E'

      await prisonerSearchApi.stubGetPrisoner(prisonNumber)
      await prisonApi.stubGetPrisonerImage()
      await prisonerFinanceApi.stubGetPrisonerTransactionsByPrisonNumber(prisonNumber, transactionPayload)
      await prisonRegisterApi.stubGetPrisonNames()
      await prisonerFinanceApi.stubGetPrisonerAccountBalance(prisonNumber)

      await prisonerFinanceHoldsApi.stubGetHoldsBalance(prisonNumber)
      await prisonerFinanceAdvancesApi.stubGetAdvancesBalance(prisonNumber)

      const prisonerTransactionsPage = await PrisonerTransactionsPage.load(page, prisonNumber)

      await expect(prisonerTransactionsPage.transactionList).toBeVisible()
      await expect(prisonerTransactionsPage.transactionList).toContainText(
        [
          'Date Transaction ID Description Amount Balance Account Location',
          '10/03/202610:48 1 test -0.10 0.30 Private cash Leeds (HMP)',
          '10/03/202610:47 2 0.20 0.30 Savings Moorland (HMP & YOI)',
          '10/03/202610:46 3 Cash to Savings Transfer -0.10 0.10 Private cash ',
          '10/03/202610:45 4 Transaction in secret prison 0.10 - Savings XXX',
        ].join('\n'),
      )
    })
  })

  test(`Should display no transactions`, async ({ page }) => {
    const prisonNumber = 'EE1234E'

    await prisonerSearchApi.stubGetPrisoner(prisonNumber)
    await prisonApi.stubGetPrisonerImage()
    await prisonerFinanceApi.stubGetPrisonerTransactionsByPrisonNumber(prisonNumber, [], {})
    await prisonerFinanceApi.stubGetPrisonerAccountBalance(prisonNumber)
    await prisonRegisterApi.stubGetPrisonNames()

    await prisonerFinanceHoldsApi.stubGetHoldsBalance(prisonNumber)
    await prisonerFinanceAdvancesApi.stubGetAdvancesBalance(prisonNumber)

    const prisonerTransactionsPage = await PrisonerTransactionsPage.load(page, prisonNumber)
    await expect(prisonerTransactionsPage.transactionList).not.toBeVisible()

    const noTransactionsMessage = page.locator('[data-testid="no-transactions-message"]')
    await expect(noTransactionsMessage).toBeVisible()
    await expect(noTransactionsMessage).toHaveText('No transactions found')
  })

  test('should show breadcrumbs', async ({ page }) => {
    const prisonNumber = 'EE1234E'

    await prisonerSearchApi.stubGetPrisoner(prisonNumber)
    await componentsApi.stubComponents()
    await prisonApi.stubGetPrisonerImage()
    await prisonerFinanceApi.stubGetPrisonerTransactionsByPrisonNumber(prisonNumber, transactionPayload)
    await prisonRegisterApi.stubGetPrisonNames()
    await prisonerFinanceApi.stubGetPrisonerAccountBalance(prisonNumber)
    await prisonerFinanceHoldsApi.stubGetHoldsBalance(prisonNumber)
    await prisonerFinanceAdvancesApi.stubGetAdvancesBalance(prisonNumber)

    const prisonerTransactionsPage = await PrisonerTransactionsPage.load(page, prisonNumber)

    const breadCrumbsList = await prisonerTransactionsPage.breadcrumbs.getByRole('listitem').all()

    const expectedBreadcrumbs = [
      { text: 'Prisoner Finance', href: '/' },
      { text: 'Smith, John', href: '/prisoner/EE1234E' },
    ]

    expect(await validateBreadcrumbs(breadCrumbsList, expectedBreadcrumbs)).toBe(true)
  })
})
