import { expect } from '@playwright/test'
import * as cheerio from 'cheerio'
import { PrisonerTransactionResponse } from '../../../interfaces/PrisonerTransactionResponse'
import renderView from '../../../testutils/renderView'

describe('prisoner transactions page', () => {
  const transactions: Array<PrisonerTransactionResponse> = [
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
      location: '',
      accountType: 'CASH',
      subAccountBalance: 10,
      accountBalance: 19,
    },
    {
      date: '2026-03-10T10:43:28.094Z',
      legacyTransactionId: 126,
      description: 'Cash to Savings Transfer',
      credit: 10,
      debit: 0,
      location: '',
      accountType: 'SAVINGS',
      subAccountBalance: 20,
      accountBalance: 40,
    },
  ]

  const transactionsWithoutLastRunningBalance: Array<PrisonerTransactionResponse> = [
    {
      date: '2026-03-10T10:43:28.094Z',
      legacyTransactionId: 123,
      description: '',
      credit: 0,
      debit: 10,
      location: 'LEI',
      accountType: 'CASH',
      subAccountBalance: 0,
      accountBalance: 40,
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
      accountBalance: 33,
    },
    {
      date: '2026-03-10T10:43:28.094Z',
      legacyTransactionId: 125,
      description: 'Cash to Savings Transfer',
      credit: 0,
      debit: 10,
      location: '',
      accountType: 'CASH',
      subAccountBalance: 10,
      accountBalance: 23,
    },
    {
      date: '2026-03-10T10:43:28.094Z',
      legacyTransactionId: 126,
      description: 'Cash to Savings Transfer',
      credit: 10,
      debit: 0,
      location: '',
      accountType: 'SAVINGS',
      subAccountBalance: null,
      accountBalance: null,
    },
  ]

  let $: cheerio.CheerioAPI
  const prisonNumber = 'A12345'
  const params = {
    prisonNumber,
    applicationName: 'Hmpps Prisoner Finance Ui',
    headerTitle: 'Finance',
    transactions,
    prisonerDetails: { firstName: 'BOB', lastName: 'Taylor' },
    currentBalance: 1000,
    totalBalance: 1000,
    holdBalance: 0,
    prisonNames: [{ prisonId: 'LEI', prisonName: 'Leeds (HMP)' }],
    printTransactionQueryString: '?description=test',
    isPrisonSubAccount: false,
  }

  const paramsForPrisonSubAccount = {
    applicationName: 'Hmpps Prisoner Finance Ui',
    headerTitle: 'Finance',
    transactions,
    prisonerDetails: { firstName: 'BOB', lastName: 'Taylor' },
    currentBalance: 1000,
    totalBalance: 1000,
    holdBalance: 0,
    prisonNames: [{ prisonId: 'LEI', prisonName: 'Leeds (HMP)' }],
    printTransactionQueryString: '?description=test',
    isPrisonSubAccount: true,
  }

  const template = 'pages/transactions/transactions.njk'

  beforeEach(() => {
    $ = renderView({ template, params })
  })

  it('should render the page elements correctly', () => {
    const header = $('.mini-profile, .hmpps-profile-banner')

    expect(header.length > 0).toBe(true)

    const title = $('title')

    expect(title.text()).toContain('Finance - Hmpps Prisoner Finance Ui')

    const transactionsList = $('.transactions-list')

    expect(transactionsList.find('thead tr th').length).toBe(7)
    expect(transactionsList.find('tbody tr').length).toBe(transactions.length)

    const balanceCards = $('.hmpps-balance-card')

    expect($(balanceCards[0]).text()).toContain('Current balance')
    expect($(balanceCards[0]).text()).toContain('£10.00')

    const filterComponent = $('[data-module="moj-filter"]')
    const filterSelected = $('[class="moj-filter__selected"]')
    const filterOptions = $('[class="moj-filter__options"]')

    expect(filterSelected.length).toBe(1)
    expect(filterComponent.length).toBe(1)
    expect(filterOptions.length).toBe(1)

    const endDateFilterComponent = $('[id="endDate"]')
    const startDateFilterComponent = $('[id="startDate"]')

    expect(endDateFilterComponent.length).toBe(1)
    expect(startDateFilterComponent.length).toBe(1)

    const creditFilterComponent = $('[id="creditFilter"]')
    const debitFilterComponent = $('[id="debitFilter"]')

    expect(creditFilterComponent.length).toBe(1)
    expect(debitFilterComponent.length).toBe(1)

    const descriptionFilterComponent = $('[id="descriptionFilter"]')
    expect(descriptionFilterComponent.length).toBe(1)

    const printButton = $('a.govuk-button:contains("Download or print transactions")')
    expect(printButton.length).toBe(1)
    expect(printButton.attr('href')).toBe('/prisoner/A12345/account/print-preview?description=test')
  })

  it('Should render no transactions', () => {
    const paramsWithOverrides = { ...params, transactions: [] as PrisonerTransactionResponse[] }
    $ = renderView({ template, params: paramsWithOverrides })
    const noTransactionsMessage = $('[data-testid="no-transactions-message"]')

    expect($('.transactions-list').length).toBe(0)
    expect(noTransactionsMessage.length).toBe(1)
    expect(noTransactionsMessage.text()).toContain('No transactions found')
  })

  it('should render dash if running balance is null', () => {
    const paramsWithOverrides = {
      ...params,
      transactions: transactionsWithoutLastRunningBalance,
      displayTotalBalance: false,
    }
    $ = renderView({
      template,
      params: paramsWithOverrides,
    })

    const transactionsList = $('.transactions-list')

    expect(transactionsList.find('.govuk-table__head .govuk-table__header').length).toBe(7)
    expect(transactionsList.find('.govuk-table__body .govuk-table__row').length).toBe(4)

    const lastTransactionRunningBalance = transactionsList.find('tbody tr').last().find('td').eq(4).text().trim()

    expect(lastTransactionRunningBalance).toBe('-')
  })

  it('should render the page elements correctly when holds enabled', () => {
    $ = renderView({
      template,
      params,
      flagOverrides: { HOLDS_ENABLED: true },
    })
    const header = $('.mini-profile, .hmpps-profile-banner')

    expect(header.length > 0).toBe(true)

    const title = $('title')

    expect(title.text()).toContain('Finance - Hmpps Prisoner Finance Ui')

    const transactionsList = $('.transactions-list')

    expect(transactionsList.find('thead tr th').length).toBe(7)
    expect(transactionsList.find('tbody tr').length).toBe(transactions.length)

    const balanceCards = $('.hmpps-balance-card')

    expect(balanceCards.length).toBe(3)

    expect($(balanceCards[0]).text()).toContain('Current balance')
    expect($(balanceCards[0]).text()).toContain('£10.00')

    expect($(balanceCards[1]).text()).toContain('Hold balance')
    expect($(balanceCards[1]).text()).toContain('£0.00')

    expect($(balanceCards[2]).text()).toContain('Total balance')
    expect($(balanceCards[2]).text()).toContain('£10.00')

    const filterComponent = $('[data-module="moj-filter"]')
    const filterSelected = $('[class="moj-filter__selected"]')
    const filterOptions = $('[class="moj-filter__options"]')

    expect(filterSelected.length).toBe(1)
    expect(filterComponent.length).toBe(1)
    expect(filterOptions.length).toBe(1)

    const endDateFilterComponent = $('[id="endDate"]')
    const startDateFilterComponent = $('[id="startDate"]')

    expect(endDateFilterComponent.length).toBe(1)
    expect(startDateFilterComponent.length).toBe(1)

    const creditFilterComponent = $('[id="creditFilter"]')
    const debitFilterComponent = $('[id="debitFilter"]')

    expect(creditFilterComponent.length).toBe(1)
    expect(debitFilterComponent.length).toBe(1)

    const descriptionFilterComponent = $('[id="descriptionFilter"]')
    expect(descriptionFilterComponent.length).toBe(1)
  })

  it('should render the page elements correctly when holds disabled', () => {
    $ = renderView({ template, params, flagOverrides: { HOLDS_ENABLED: false } })

    const header = $('.mini-profile, .hmpps-profile-banner')

    expect(header.length > 0).toBe(true)

    const title = $('title')

    expect(title.text()).toContain('Finance - Hmpps Prisoner Finance Ui')

    const transactionsList = $('.transactions-list')

    expect(transactionsList.find('thead tr th').length).toBe(7)
    expect(transactionsList.find('tbody tr').length).toBe(transactions.length)

    const balanceCards = $('.hmpps-balance-card')

    expect(balanceCards.length).toBe(1)

    expect($(balanceCards[0]).text()).toContain('Current balance')
    expect($(balanceCards[0]).text()).toContain('£10.00')

    const filterComponent = $('[data-module="moj-filter"]')
    const filterSelected = $('[class="moj-filter__selected"]')
    const filterOptions = $('[class="moj-filter__options"]')

    expect(filterSelected.length).toBe(1)
    expect(filterComponent.length).toBe(1)
    expect(filterOptions.length).toBe(1)

    const endDateFilterComponent = $('[id="endDate"]')
    const startDateFilterComponent = $('[id="startDate"]')

    expect(endDateFilterComponent.length).toBe(1)
    expect(startDateFilterComponent.length).toBe(1)

    const creditFilterComponent = $('[id="creditFilter"]')
    const debitFilterComponent = $('[id="debitFilter"]')

    expect(creditFilterComponent.length).toBe(1)
    expect(debitFilterComponent.length).toBe(1)
  })

  it('should display the description property if it has been populated', () => {
    const expectedDescription = 'Hello world'

    const paramsWithOverrides = {
      ...params,
      filters: {
        description: expectedDescription,
      },
    }

    $ = renderView({ template, params: paramsWithOverrides })

    const actualDescription = $('[id="descriptionFilter"]').val()
    expect(actualDescription).toBe(expectedDescription)
  })

  it('should display the "clear filter" button if selected', () => {
    const paramsWithOverrides = {
      ...params,
      filters: {
        description: '',
        selectedFilters: [
          {
            heading: {
              text: '',
            },
            items: [
              {
                href: '',
                text: 'Description',
              },
            ],
          },
        ],
      },
    }

    $ = renderView({ template, params: paramsWithOverrides })

    const firstFilterTagContent = $('.moj-filter__tag').first().text()
    expect(firstFilterTagContent).toContain('Description')
  })

  it('should not render balance cards if page is for prison sub account', () => {
    $ = renderView({
      template,
      params: paramsForPrisonSubAccount,
      flagOverrides: { HOLDS_ENABLED: true },
    })
    const header = $('.mini-profile, .hmpps-profile-banner')

    expect(header.length > 0).toBe(true)

    const title = $('title')

    expect(title.text()).toContain('Finance - Hmpps Prisoner Finance Ui')

    const transactionsList = $('.transactions-list')

    expect(transactionsList.find('thead tr th').length).toBe(6)
    expect(transactionsList.find('tbody tr').length).toBe(transactions.length)

    const balanceCards = $('.hmpps-balance-card')

    expect(balanceCards.length).toBe(0)

    const filterComponent = $('[data-module="moj-filter"]')
    const filterSelected = $('[class="moj-filter__selected"]')
    const filterOptions = $('[class="moj-filter__options"]')

    expect(filterSelected.length).toBe(1)
    expect(filterComponent.length).toBe(1)
    expect(filterOptions.length).toBe(1)

    const endDateFilterComponent = $('[id="endDate"]')
    const startDateFilterComponent = $('[id="startDate"]')

    expect(endDateFilterComponent.length).toBe(1)
    expect(startDateFilterComponent.length).toBe(1)

    const creditFilterComponent = $('[id="creditFilter"]')
    const debitFilterComponent = $('[id="debitFilter"]')

    expect(creditFilterComponent.length).toBe(1)
    expect(debitFilterComponent.length).toBe(1)

    const descriptionFilterComponent = $('[id="descriptionFilter"]')
    expect(descriptionFilterComponent.length).toBe(1)
  })
})
