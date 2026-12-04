import { expect, test } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
import { login, resetStubs, validateBreadcrumbs } from '../testUtils'
import { PrisonerTransactionResponse } from '../../server/interfaces/PrisonerTransactionResponse'
import * as prisonerFinanceApi from '../mockApis/prisonerFinanceApi'
import * as prisonerFinanceHoldsApi from '../mockApis/prisonerFinanceHoldsApi'
import * as prisonerFinanceAdvancesApi from '../mockApis/prisonerFinanceAdvancesApi'
import prisonerSearchApi from '../mockApis/prisonerSearchApi'
import prisonRegisterApi from '../mockApis/prisonRegisterApi'
import InternalServerErrorPage from '../pages/internalServerErrorPage'
import SubAccountNotFoundErrorPage from '../pages/subAccountNotFoundErrorPage'
import IndexPage from '../pages/indexPage'
import PrisonerPrivateCashPage from '../pages/prisonerPrivateCashPage'
import prisonApi from '../mockApis/prisonApi'
import FindPrisonerPage from '../pages/findPrisonerPage'

test.describe('Showing all transactions for a specific sub account', () => {
  const transactionPayload: PrisonerTransactionResponse[] = [
    {
      date: '2026-03-10T10:48:28.094Z',
      legacyTransactionId: 1,
      description: 'test',
      credit: 0,
      debit: 10,
      location: 'LEI',
      accountType: 'CASH',
      subAccountBalance: 10,
      accountBalance: null,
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
      accountBalance: null,
    },
    {
      date: '2026-03-10T10:46:28.094Z',
      legacyTransactionId: 3,
      description: 'Cash to Savings Transfer',
      credit: 0,
      debit: 10,
      location: '',
      accountType: 'CASH',
      subAccountBalance: 30,
      accountBalance: null,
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

  test.describe('Viewing a prisoners sub account details', () => {
    test(`Can view prisoner information`, async ({ page }) => {
      const prisonNumber = 'DD1234D'

      await prisonerSearchApi.stubGetPrisoner(prisonNumber)
      await prisonApi.stubGetPrisonerImage()
      await prisonerFinanceApi.stubGetPrisonerTransactionsByPrisonNumber(prisonNumber, transactionPayload, {
        subAccountReference: 'CASH',
      })

      await prisonerFinanceHoldsApi.stubGetHoldsBalanceForSubAccount(prisonNumber, 'CASH')

      await prisonerFinanceApi.stubGetPrisonerSubAccountBalance(prisonNumber, 'CASH')

      const prisonerPrivateCashPage = await PrisonerPrivateCashPage.load(page, prisonNumber)

      await expect(prisonerPrivateCashPage.profileHeader).toBeVisible()
      await expect(prisonerPrivateCashPage.profileHeader).toContainText(`Smith, John ${prisonNumber}`)
    })

    test(`Can view current balance of sub account`, async ({ page }) => {
      const prisonNumber = 'AA1234A'

      await prisonerSearchApi.stubGetPrisoner(prisonNumber)
      await prisonApi.stubGetPrisonerImage()
      await prisonerFinanceHoldsApi.stubGetHoldsBalance(prisonNumber)
      await prisonerFinanceAdvancesApi.stubGetAdvancesBalance(prisonNumber)
      await prisonerFinanceHoldsApi.stubGetHoldsBalanceForSubAccount(prisonNumber, 'CASH')
      await prisonerFinanceApi.stubGetPrisonerTransactionsByPrisonNumber(prisonNumber, transactionPayload, {
        subAccountReference: 'CASH',
      })
      await prisonRegisterApi.stubGetPrisonNames()
      await prisonerFinanceApi.stubGetPrisonerSubAccountBalance(prisonNumber, 'CASH', {
        subAccountId: '123456',
        balanceDateTime: '12:34:56',
        amount: 1234,
      })

      await prisonerFinanceHoldsApi.stubGetHoldsBalanceForSubAccount(prisonNumber, 'CASH')

      const prisonerPrivateCashPage = await PrisonerPrivateCashPage.load(page, prisonNumber)

      await expect(prisonerPrivateCashPage.currentBalanceCard).toBeVisible()
      await expect(prisonerPrivateCashPage.currentBalanceCard).toContainText('Current balance Account total £12.34')

      await expect(prisonerPrivateCashPage.holdsBalanceCard).toBeVisible()
      await expect(prisonerPrivateCashPage.totalBalanceCard).toBeVisible()
    })

    test('should show breadcrumbs', async ({ page }) => {
      const prisonNumber = 'EE1234E'

      await prisonerSearchApi.stubGetPrisoner(prisonNumber)
      await prisonApi.stubGetPrisonerImage()
      await prisonerFinanceHoldsApi.stubGetHoldsBalance(prisonNumber)
      await prisonerFinanceAdvancesApi.stubGetAdvancesBalance(prisonNumber)
      await prisonerFinanceHoldsApi.stubGetHoldsBalanceForSubAccount(prisonNumber, 'CASH')
      await prisonerFinanceApi.stubGetPrisonerTransactionsByPrisonNumber(prisonNumber, transactionPayload, {
        subAccountReference: 'CASH',
      })
      await prisonRegisterApi.stubGetPrisonNames()
      await prisonerFinanceApi.stubGetPrisonerSubAccountBalance(prisonNumber, 'CASH', {
        subAccountId: '123456',
        balanceDateTime: '12:34:56',
        amount: 1234,
      })
      const prisonerPrivateCashPage = await PrisonerPrivateCashPage.load(page, prisonNumber)

      const breadcrumbsList = await prisonerPrivateCashPage.breadcrumbs.getByRole('listitem').all()

      const expectedBreadcrumbs = [
        { text: 'Prisoner Finance', href: '/' },
        { text: 'Smith, John', href: '/prisoner/EE1234E' },
      ]

      expect(await validateBreadcrumbs(breadcrumbsList, expectedBreadcrumbs)).toBe(true)
    })

    test(`Should not have any automatically detectable WCAG A or AA violations`, async ({ page }) => {
      const prisonNumber = 'JJ1234J'

      await prisonerSearchApi.stubGetPrisoner(prisonNumber)
      await prisonApi.stubGetPrisonerImage()
      await prisonerFinanceApi.stubGetPrisonerTransactionsByPrisonNumber(prisonNumber, transactionPayload, {
        subAccountReference: 'CASH',
      })
      await prisonerFinanceApi.stubGetPrisonerSubAccountBalance(prisonNumber, 'CASH')
      await prisonerFinanceHoldsApi.stubGetHoldsBalanceForSubAccount(prisonNumber, 'CASH')

      await PrisonerPrivateCashPage.load(page, prisonNumber)

      const accessibilityScanResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag22a', 'wcag22aa'])
        .analyze()

      expect(accessibilityScanResults.violations).toEqual([])
    })
  })

  test.describe('Requesting details of an account that has no equivalent prisoner profile', async () => {
    const prisonNumber = 'FF1234F'

    test(`Should explain that the account cannot be found`, async ({ page }) => {
      await page.goto(`/prisoner/${prisonNumber}/account/savings`)
      await SubAccountNotFoundErrorPage.verifyOnPage(page, prisonNumber, 'savings')
    })

    test('Should allow user to go back to use the service', async ({ page }) => {
      await page.goto(`/prisoner/${prisonNumber}/account/savings`)
      const prisonerNotFoundErrorPage = await SubAccountNotFoundErrorPage.verifyOnPage(page, prisonNumber, 'savings')
      await prisonerNotFoundErrorPage.continueButton.click()

      await FindPrisonerPage.verifyOnPage(page)
    })
  })

  test.describe('Requesting a prisoner account with no found transactions', async () => {
    const prisonNumber = 'JJ1234J'

    test.beforeAll(async () => {
      await prisonerSearchApi.stubGetPrisoner(prisonNumber)
      await prisonApi.stubGetPrisonerImage()
      await prisonerFinanceApi.stubGetPrisonerTransactionsByPrisonNumberNotFound(prisonNumber)
      await prisonerFinanceApi.stubGetPrisonerSubAccountBalance(prisonNumber, 'CASH')
      await prisonRegisterApi.stubGetPrisonNames()
    })

    test(`Should explain that the account cannot be found`, async ({ page }) => {
      await page.goto(`/prisoner/${prisonNumber}/account/private-cash`)
      await SubAccountNotFoundErrorPage.verifyOnPage(page, prisonNumber, 'private-cash')
    })

    test('Prisoner not found should allow user to go back to use the service', async ({ page }) => {
      await page.goto(`/prisoner/${prisonNumber}/account/private-cash`)
      const prisonerNotFoundErrorPage = await SubAccountNotFoundErrorPage.verifyOnPage(
        page,
        prisonNumber,
        'private-cash',
      )
      await prisonerNotFoundErrorPage.continueButton.click()

      await FindPrisonerPage.verifyOnPage(page)
    })
  })

  test.describe('Requesting a prisoner account with no sub account balances', async () => {
    const prisonNumber = 'II1234I'

    test.beforeAll(async () => {
      await prisonerSearchApi.stubGetPrisoner(prisonNumber)
      await prisonApi.stubGetPrisonerImage()
      await prisonerFinanceApi.stubGetPrisonerTransactionsByPrisonNumber(prisonNumber, [], {
        subAccountReference: 'SPENDS',
      })
    })

    test(`Should explain that the account cannot be found`, async ({ page }) => {
      await page.goto(`/prisoner/${prisonNumber}/account/spends`)
      await SubAccountNotFoundErrorPage.verifyOnPage(page, prisonNumber, 'spends')
    })

    test('Should allow user to go back to use the service', async ({ page }) => {
      await page.goto(`/prisoner/${prisonNumber}/account/spends`)
      const prisonerNotFoundErrorPage = await SubAccountNotFoundErrorPage.verifyOnPage(page, prisonNumber, 'spends')
      await prisonerNotFoundErrorPage.continueButton.click()

      await FindPrisonerPage.verifyOnPage(page)
    })
  })

  test.describe('Requesting details of an account that has errors', () => {
    test(`Can see that an error has occured`, async ({ page }) => {
      const prisonNumber = 'II1234I'

      await prisonerSearchApi.stubGetPrisoner(prisonNumber)
      await prisonApi.stubGetPrisonerImage()
      await prisonerFinanceApi.stubGetPrisonerSubAccountBalance(prisonNumber, 'CASH')
      await prisonerFinanceApi.stubGetPrisonerTransactionsInternalServerError(prisonNumber)
      await prisonRegisterApi.stubGetPrisonNames()

      await page.goto(`/prisoner/${prisonNumber}/account/private-cash`)
      await InternalServerErrorPage.verifyOnPage(page, `/prisoner/${prisonNumber}/account/private-cash`)
    })

    test('Should allow user to continue to use the service', async ({ page }) => {
      const prisonNumber = 'GG1234G'

      await prisonerSearchApi.stubGetPrisoner(prisonNumber)
      await prisonApi.stubGetPrisonerImage()
      await prisonerFinanceApi.stubGetPrisonerSubAccountBalance(prisonNumber, 'CASH')
      await prisonerFinanceApi.stubGetPrisonerTransactionsInternalServerError(prisonNumber)
      await prisonRegisterApi.stubGetPrisonNames()

      await page.goto(`/prisoner/${prisonNumber}/account/private-cash`)

      const internalServerErrorPage = await InternalServerErrorPage.verifyOnPage(
        page,
        `/prisoner/${prisonNumber}/account/private-cash`,
      )
      await internalServerErrorPage.continueButton.click()

      await IndexPage.verifyOnPage(page)
    })
  })

  test.describe('Requesting details of an account outside the caseload', () => {
    test(`Should redirect to not found page when user does not have permission for the caseload`, async ({ page }) => {
      const prisonNumber = 'HH1234H'

      await prisonerSearchApi.stubGetPrisonerOutsideCaseload(prisonNumber)

      await page.goto(`/prisoner/${prisonNumber}/account/private-cash`)

      await SubAccountNotFoundErrorPage.verifyOnPage(page, prisonNumber, 'private-cash')
    })
  })

  test.describe('Viewing a list of the sub-account transactions', () => {
    test('Can view all cash sub account transactions', async ({ page }) => {
      const prisonNumber = 'EE1234E'

      await prisonerSearchApi.stubGetPrisoner(prisonNumber)
      await prisonApi.stubGetPrisonerImage()
      await prisonerFinanceApi.stubGetPrisonerTransactionsByPrisonNumber(prisonNumber, transactionPayload, {
        subAccountReference: 'CASH',
      })

      await prisonRegisterApi.stubGetPrisonNames()
      await prisonerFinanceApi.stubGetPrisonerAccountBalance(prisonNumber)
      await prisonerFinanceHoldsApi.stubGetHoldsBalanceForSubAccount(prisonNumber, 'CASH')

      const prisonerPrivateCashPage = await PrisonerPrivateCashPage.load(page, prisonNumber)

      await expect(prisonerPrivateCashPage.transactionList).toBeVisible()
      await expect(prisonerPrivateCashPage.transactionList).toContainText(
        [
          'Date Transaction ID Description Amount Balance Account Location',
          '10/03/202610:48 1 test -0.10 0.10 Private cash Leeds (HMP)',
          '10/03/202610:47 2 0.20 0.20 Savings Moorland (HMP & YOI)',
          '10/03/202610:46 3 Cash to Savings Transfer -0.10 0.30 Private cash ',
          '10/03/202610:45 4 Transaction in secret prison 0.10 - Savings XXX',
        ].join('\n'),
      )
    })
  })

  test.describe('Viewing a list of all the sub-accounts transactions when none have been recorded', () => {
    test('Can view the sub account transactions when empty', async ({ page }) => {
      const prisonNumber = 'EE1234E'

      await prisonerSearchApi.stubGetPrisoner(prisonNumber)
      await prisonApi.stubGetPrisonerImage()
      await prisonerFinanceApi.stubGetPrisonerTransactionsByPrisonNumber(prisonNumber, [], {
        subAccountReference: 'CASH',
      })
      await prisonRegisterApi.stubGetPrisonNames()
      await prisonerFinanceApi.stubGetPrisonerAccountBalance(prisonNumber)
      await prisonerFinanceHoldsApi.stubGetHoldsBalance(prisonNumber)
      await prisonerFinanceAdvancesApi.stubGetAdvancesBalance(prisonNumber)
      await prisonerFinanceHoldsApi.stubGetHoldsBalanceForSubAccount(prisonNumber, 'CASH')

      await PrisonerPrivateCashPage.load(page, prisonNumber)

      const noTransactionsMessage = page.locator('[data-testid="no-transactions-message"]')
      await expect(noTransactionsMessage).toBeVisible()
      await expect(noTransactionsMessage).toHaveText('No transactions found')
    })
  })

  test.describe('Filter interaction', () => {
    test('should display "Description" in the selected filter tabs if Description search is applied', async ({
      page,
    }) => {
      const prisonNumber = 'EE1234E'

      await prisonerSearchApi.stubGetPrisoner(prisonNumber)
      await prisonApi.stubGetPrisonerImage()
      await prisonerFinanceApi.stubGetPrisonerTransactionsByPrisonNumber(prisonNumber, transactionPayload, {
        subAccountReference: 'CASH',
      })

      await prisonRegisterApi.stubGetPrisonNames()
      await prisonerFinanceApi.stubGetPrisonerAccountBalance(prisonNumber)
      await prisonerFinanceHoldsApi.stubGetHoldsBalanceForSubAccount(prisonNumber, 'CASH')

      const prisonerPrivateCashPage = await PrisonerPrivateCashPage.load(page, prisonNumber)

      // User searches for test, as the server is mocked, we won't check content returned.
      await prisonerPrivateCashPage.searchDescriptionFilter.fill('test')

      await prisonerFinanceApi.stubGetPrisonerTransactionsByPrisonNumber(prisonNumber, transactionPayload, {
        subAccountReference: 'CASH',
        description: 'test',
      })

      await prisonerPrivateCashPage.applyFilterButton.click()

      // Early expect to verify the url has been updated correctly before waiting
      expect(page.url()).toContain('?description=test')

      await page.locator('.moj-filter__tag').waitFor({ state: 'visible' })

      expect(await page.locator('.moj-filter__tag').textContent()).toContain('Description')
    })
  })
})
