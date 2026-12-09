import { expect } from '@playwright/test'
import renderView from '../../../../testutils/renderView'

describe('Prisoner print transactions page', () => {
  const template = 'pages/prisoner/transactions/prisonerPrintTransactions.njk'

  const params = {
    transactions: [
      {
        date: '2026-03-10T10:43:28.094Z',
        legacyTransactionId: 123,
        description: '',
        credit: 0,
        debit: 10,
        location: 'LEI',
        accountType: 'CASH',
        subAccountBalance: 0,
        accountBalance: 10,
      },
      {
        date: '2026-03-10T10:43:28.094Z',
        legacyTransactionId: 124,
        description: '',
        credit: 20,
        debit: 0,
        location: 'MDI',
        accountType: 'SAVINGS',
        subAccountBalance: 20,
        accountBalance: 17,
      },
      {
        date: '2026-03-10T10:43:28.094Z',
        legacyTransactionId: 125,
        description: 'Cash to Savings Transfer',
        credit: 0,
        debit: 10,
        location: 'LEI',
        accountType: 'CASH',
        subAccountBalance: 10,
        accountBalance: 19,
      },
    ],
    displayTotalBalance: false,
    subAccount: '' as string | null,
    headerTitle: 'Prisoner Transaction history',
    prisonNumber: '',
    firstName: 'John',
    lastName: 'Doe',
    startDate: '01/01/1970',
    endDate: '02/02/1972',
    hideHeader: true,
    statementBalance: 4491,
    statementDate: '03/03/1973',
  }

  test('should render the page correctly using the provided parameters', () => {
    const $ = renderView({ template, params })

    const title = $('title')
    expect(title.text()).toContain(params.headerTitle)

    const summaryBoxes = $('.govuk-summary-list__value')
    const renderedName = $(summaryBoxes[0]).text()
    expect(renderedName).toContain(`${params.firstName} ${params.lastName}`)

    const renderedPrisonNumber = $(summaryBoxes[1]).text()
    expect(renderedPrisonNumber).toContain(params.prisonNumber)

    const renderedStartDate = $(summaryBoxes[2]).text()
    expect(renderedStartDate).toContain(params.startDate)

    const renderedEndDate = $(summaryBoxes[3]).text()
    expect(renderedEndDate).toContain(params.endDate)

    const renderedStatementBalance = $(summaryBoxes[4]).text()
    expect(renderedStatementBalance).toContain('£44.91')

    const renderedStatementDate = $(summaryBoxes[5]).text()
    expect(renderedStatementDate).toContain(params.statementDate)

    const allTableRows = $('.govuk-table__row').get()
    expect(allTableRows.length - 1).toBe(params.transactions.length)
  })

  test.each([
    { subAccount: 'CASH', expectedSuffix: 'private cash account for this prisoner' },
    { subAccount: 'SPENDS', expectedSuffix: 'spends account for this prisoner' },
    { subAccount: 'SAVINGS', expectedSuffix: 'savings account for this prisoner' },
    { subAccount: null, expectedSuffix: 'all accounts for this prisoner' },
  ])(
    'Should render the transaction title of "Transaction history for $expectedSuffix" when subaccount is $subAccount',
    ({ subAccount, expectedSuffix }) => {
      const expectedTableTitle = `Transaction history for ${expectedSuffix}`
      const paramsWithOverrides = { ...params, subAccount }
      const $ = renderView({
        template,
        params: paramsWithOverrides,
      })

      const actualTableTitle = $('h3').text()
      expect(actualTableTitle).toContain(expectedTableTitle)
    },
  )

  test.each([
    { subAccount: 'CASH', expectedSuffix: 'private cash account' },
    { subAccount: 'SPENDS', expectedSuffix: 'spends account' },
    { subAccount: 'SAVINGS', expectedSuffix: 'savings account' },
    { subAccount: null, expectedSuffix: 'all accounts' },
  ])(
    'Should render the balance summary field "Balance for $expectedSuffix" when subaccount is $subAccount',
    ({ subAccount, expectedSuffix }) => {
      const expectedSummaryField = `Balance for ${expectedSuffix}`
      const paramsWithOverrides = { ...params, subAccount }
      const $ = renderView({
        template,
        params: paramsWithOverrides,
      })

      const actualSummaryField = $($('.govuk-summary-list__key')[4]).text()
      expect(actualSummaryField).toContain(expectedSummaryField)
    },
  )
})
