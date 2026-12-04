import { expect, test } from '@playwright/test'
import PrisonerAdvancesPage from '../pages/prisonerAdvancesPage'
import prisonerSearchApi from '../mockApis/prisonerSearchApi'

import prisonRegisterApi from '../mockApis/prisonRegisterApi'

import prisonApi from '../mockApis/prisonApi'
import * as prisonerFinanceAdvancesApi from '../mockApis/prisonerFinanceAdvancesApi'
import { PrisonerAdvanceResponse } from '../../server/interfaces/PrisonerAdvanceResponse'
import { resetStubs } from '../mockApis/wiremock'
import { login, validateBreadcrumbs } from '../testUtils'

test.describe('Show advances for prisoner', () => {
  const prisonNumber = 'A1234BC'

  const advancesPayload: PrisonerAdvanceResponse[] = [
    {
      id: '1',
      prisonNumber,
      legacyPaymentProfileId: 11,
      createdOn: '2026-03-10T10:48:28.094Z',
      createdBy: 'TEST',
      repaymentStartDate: '2026-03-10T10:48:28.094Z',
      amount: 10,
      repaymentAmount: 1,
      reference: 'An advance',
      prisonID: 'LEI',
      status: 'ACTIVE',
      legacyInformationNumber: '1234',
      comment: 'comment test',
      updatedAt: '',
      generalLedgerUUID: '',
    },
    {
      id: '2',
      prisonNumber,
      legacyPaymentProfileId: 13,
      createdOn: '2026-04-10T10:48:28.094Z',
      createdBy: 'Billy',
      repaymentStartDate: '2026-04-11T10:48:28.094Z',
      amount: 120,
      repaymentAmount: 10,
      reference: 'Test advance',
      prisonID: 'MDI',
      status: 'WRITTEN_OFF',
      legacyInformationNumber: '1234',
      comment: 'comment test',
      updatedAt: '',
      generalLedgerUUID: '',
    },
    {
      id: '3',
      prisonNumber,
      legacyPaymentProfileId: 14,
      createdOn: '2026-05-10T10:48:28.094Z',
      createdBy: 'TEST',
      repaymentStartDate: '2026-05-12T10:43:28.094Z',
      amount: 20,
      repaymentAmount: 3,
      reference: 'Another advance',
      prisonID: 'LEI',
      status: 'PAID',
      legacyInformationNumber: '1234',
      comment: 'comment test',
      updatedAt: '',
      generalLedgerUUID: '',
    },
    {
      id: '4',
      prisonNumber,
      legacyPaymentProfileId: 18,
      createdOn: '2026-06-10T10:48:28.094Z',
      createdBy: 'TEST',
      repaymentStartDate: '2026-06-23T07:48:28.094Z',
      amount: 15,
      repaymentAmount: 1,
      reference: 'first day in prison',
      prisonID: 'LEI',
      status: 'ACTIVE',
      legacyInformationNumber: '1234',
      comment: 'comment test',
      updatedAt: '',
      generalLedgerUUID: '',
    },
    {
      id: '5',
      prisonNumber,
      legacyPaymentProfileId: 19,
      createdOn: '2026-07-10T10:48:28.094Z',
      createdBy: 'TEST',
      repaymentStartDate: '2026-07-25T00:00:00.094Z',
      amount: 50,
      repaymentAmount: 2,
      reference: 'Christmas',
      prisonID: 'LEI',
      status: 'ACTIVE',
      legacyInformationNumber: '1234',
      comment: 'comment test',
      updatedAt: '',
      generalLedgerUUID: '',
    },
  ]

  const setupGetAdvancesStubs = async (
    payload: PrisonerAdvanceResponse[] = [],
    options: { pageNumber: number; pageSize: string; totalPages: number } = {
      pageNumber: 1,
      pageSize: '25',
      totalPages: 2,
    },
  ) => {
    await prisonerSearchApi.stubGetPrisoner(prisonNumber)
    await prisonApi.stubGetPrisonerImage()
    await prisonRegisterApi.stubGetPrisonNames()
    await prisonerFinanceAdvancesApi.stubGetAdvances(prisonNumber, payload, options)
    await prisonerFinanceAdvancesApi.stubGetAdvancesBalance(prisonNumber)
  }

  test.beforeEach(async ({ page }) => {
    await resetStubs()
    await login(page)
  })

  test('Should display advances when page is loaded', async ({ page }) => {
    await setupGetAdvancesStubs(advancesPayload)

    const prisonerAdvancesPage = await PrisonerAdvancesPage.load(page, prisonNumber)

    expect(prisonerAdvancesPage.advancesList).toBeVisible()
    expect(prisonerAdvancesPage.advancesList).toContainText(
      [
        'Date Advance amount Payment amount Start payments Reference Created by Location Status',
        '10/03/202610:48 0.10 0.01 10/03/2026 An advance TEST Leeds (HMP) Active',
        '10/04/202611:48 1.20 0.10 11/04/2026 Test advance Billy Moorland (HMP & YOI) Inactive',
        '10/05/202611:48 0.20 0.03 12/05/2026 Another advance TEST Leeds (HMP) Inactive',
        '10/06/202611:48 0.15 0.01 23/06/2026 first day in prison TEST Leeds (HMP) Active',
        '10/07/202611:48 0.50 0.02 25/07/2026 Christmas TEST Leeds (HMP) Active',
      ].join('\n'),
    )

    expect(prisonerAdvancesPage.currentAdvancesBalanceCard).toBeVisible()
    expect(prisonerAdvancesPage.OutstandingBalanceCard).toBeVisible()
    expect(prisonerAdvancesPage.WeeklyPaymentsBalanceCard).toBeVisible()
  })

  test('Should display No Data when a string field is missing in the advances list', async ({ page }) => {
    const advancesWithNoDataFieldsPayload: PrisonerAdvanceResponse[] = [
      {
        id: '1',
        prisonNumber: 'AB123XZ',
        legacyPaymentProfileId: 11,
        createdOn: '2026-03-10T10:48:28.094Z',
        createdBy: 'TEST',
        repaymentStartDate: '2026-03-10T10:48:28.094Z',
        amount: 10,
        repaymentAmount: 1,
        reference: '',
        prisonID: 'LEI',
        status: 'ACTIVE',
        legacyInformationNumber: '1234',
        comment: 'comment test',
        updatedAt: '',
        generalLedgerUUID: '',
      },
      {
        id: '1',
        prisonNumber: 'AB123XZ',
        legacyPaymentProfileId: 11,
        createdOn: '2026-03-10T10:48:28.094Z',
        createdBy: '',
        repaymentStartDate: '2026-03-10T10:48:28.094Z',
        amount: 10,
        repaymentAmount: 1,
        reference: 'Test',
        prisonID: 'LEI',
        status: 'ACTIVE',
        legacyInformationNumber: '1234',
        comment: 'comment test',
        updatedAt: '',
        generalLedgerUUID: '',
      },
    ]
    await setupGetAdvancesStubs(advancesWithNoDataFieldsPayload)

    const prisonerAdvancesPage = await PrisonerAdvancesPage.load(page, prisonNumber)

    expect(prisonerAdvancesPage.advancesList).toBeVisible()
    expect(prisonerAdvancesPage.advancesList).toContainText(
      [
        'Date Advance amount Payment amount Start payments Reference Created by Location Status',
        '10/03/202610:48 0.10 0.01 10/03/2026 No data TEST Leeds (HMP) Active',
        '10/03/202610:48 0.10 0.01 10/03/2026 Test No data Leeds (HMP) Active',
      ].join('\n'),
    )

    expect(prisonerAdvancesPage.currentAdvancesBalanceCard).toBeVisible()
    expect(prisonerAdvancesPage.OutstandingBalanceCard).toBeVisible()
    expect(prisonerAdvancesPage.WeeklyPaymentsBalanceCard).toBeVisible()
  })

  test('Should display no advances when the user does not have any advances', async ({ page }) => {
    await setupGetAdvancesStubs([])

    const prisonerAdvancesPage = await PrisonerAdvancesPage.load(page, prisonNumber)

    expect(prisonerAdvancesPage.advancesList).not.toBeVisible()

    const noAdvancesMessage = page.locator('[data-testid="no-advances-message"]')
    await expect(noAdvancesMessage).toBeVisible()
    await expect(noAdvancesMessage).toHaveText('No advances to show')

    expect(prisonerAdvancesPage.currentAdvancesBalanceCard).toBeVisible()
    expect(prisonerAdvancesPage.OutstandingBalanceCard).toBeVisible()
    expect(prisonerAdvancesPage.WeeklyPaymentsBalanceCard).toBeVisible()
  })

  test(`Should render pagination component and allow progression`, async ({ page }) => {
    await setupGetAdvancesStubs(advancesPayload, {
      pageNumber: 1,
      pageSize: '25',
      totalPages: 2,
    })

    const prisonerAdvancesPage = await PrisonerAdvancesPage.load(page, prisonNumber)

    await expect(prisonerAdvancesPage.topPagination).toBeVisible()
    await expect(prisonerAdvancesPage.bottomPagination).toBeVisible()

    const bottomNavButton = prisonerAdvancesPage.topPagination.locator("[aria-label='Page 2']")
    await expect(bottomNavButton).toBeVisible()
    expect(await bottomNavButton.getAttribute('href')).toContain('page=2')

    await setupGetAdvancesStubs(advancesPayload, {
      pageNumber: 2,
      pageSize: '25',
      totalPages: 2,
    })

    await bottomNavButton.click()

    expect(page.url()).toContain('page=2')

    const resultText = prisonerAdvancesPage.page.locator('.moj-pagination__results')
    await expect(resultText.first()).toBeVisible()

    expect(await resultText.first().innerText()).toBe('Showing 6 to 5 of 5 total results')

    const topCurrentPageLi = prisonerAdvancesPage.topPagination.locator('.govuk-pagination__item--current')
    const topCurrentPageA = topCurrentPageLi.locator('a')
    expect(await topCurrentPageA.getAttribute('aria-current')).toBe('page')
    expect(await topCurrentPageA.innerText()).toBe('2')

    const bottomCurrentPageLi = prisonerAdvancesPage.topPagination.locator('.govuk-pagination__item--current')
    const bottomCurrentPageA = bottomCurrentPageLi.locator('a')
    expect(await bottomCurrentPageA.getAttribute('aria-current')).toBe('page')
    expect(await bottomCurrentPageA.innerText()).toBe('2')
  })

  test(`Should allow progression with next button`, async ({ page }) => {
    await setupGetAdvancesStubs(advancesPayload, {
      pageNumber: 1,
      pageSize: '25',
      totalPages: 2,
    })

    const prisonerAdvancesPage = await PrisonerAdvancesPage.load(page, prisonNumber)

    await expect(prisonerAdvancesPage.topPagination).toBeVisible()
    await expect(prisonerAdvancesPage.bottomPagination).toBeVisible()

    const nextNavButton = prisonerAdvancesPage.topPagination.locator("[rel='next']")
    await expect(nextNavButton).toBeVisible()
    expect(await nextNavButton.getAttribute('href')).toContain('page=2')

    await setupGetAdvancesStubs(advancesPayload, {
      pageNumber: 2,
      pageSize: '25',
      totalPages: 2,
    })
    await nextNavButton.click()

    expect(page.url()).toContain('page=2')

    const topCurrentPageLi = prisonerAdvancesPage.topPagination.locator('.govuk-pagination__item--current')
    const topCurrentPageA = topCurrentPageLi.locator('a')
    expect(await topCurrentPageA.getAttribute('aria-current')).toBe('page')
    expect(await topCurrentPageA.innerText()).toBe('2')

    const bottomCurrentPageLi = prisonerAdvancesPage.topPagination.locator('.govuk-pagination__item--current')
    const bottomCurrentPageA = bottomCurrentPageLi.locator('a')
    expect(await bottomCurrentPageA.getAttribute('aria-current')).toBe('page')
    expect(await bottomCurrentPageA.innerText()).toBe('2')
  })

  test(`Should allow progression with previous button`, async ({ page }) => {
    await setupGetAdvancesStubs(advancesPayload, {
      pageNumber: 2,
      pageSize: '25',
      totalPages: 2,
    })

    await page.goto(`/prisoner/${prisonNumber}/advances?page=2`)
    const prisonerAdvancesPage = await PrisonerAdvancesPage.verifyOnPage(page, prisonNumber)

    await expect(prisonerAdvancesPage.topPagination).toBeVisible()
    await expect(prisonerAdvancesPage.bottomPagination).toBeVisible()

    const prevNavButton = prisonerAdvancesPage.topPagination.locator("[rel='prev']")
    await expect(prevNavButton).toBeVisible()
    expect(await prevNavButton.getAttribute('href')).toContain('page=1')

    await setupGetAdvancesStubs(advancesPayload, {
      pageNumber: 1,
      pageSize: '25',
      totalPages: 2,
    })

    await prevNavButton.click()

    expect(page.url()).toContain('page=1')

    const topCurrentPageLi = prisonerAdvancesPage.topPagination.locator('.govuk-pagination__item--current')
    const topCurrentPageA = topCurrentPageLi.locator('a')
    expect(await topCurrentPageA.getAttribute('aria-current')).toBe('page')
    expect(await topCurrentPageA.innerText()).toBe('1')

    const bottomCurrentPageLi = prisonerAdvancesPage.topPagination.locator('.govuk-pagination__item--current')
    const bottomCurrentPageA = bottomCurrentPageLi.locator('a')
    expect(await bottomCurrentPageA.getAttribute('aria-current')).toBe('page')
    expect(await bottomCurrentPageA.innerText()).toBe('1')
  })

  test('should show breadcrumbs', async ({ page }) => {
    await setupGetAdvancesStubs(advancesPayload)

    const prisonerAdvancesPage = await PrisonerAdvancesPage.load(page, prisonNumber)

    const breadcrumbsList = await prisonerAdvancesPage.breadcrumbs.getByRole('listitem').all()

    const expectedBreadcrumbs = [
      { text: 'Prisoner Finance', href: '/' },
      { text: 'Smith, John', href: `/prisoner/${prisonNumber}` },
    ]

    expect(await validateBreadcrumbs(breadcrumbsList, expectedBreadcrumbs)).toBe(true)
  })
})
