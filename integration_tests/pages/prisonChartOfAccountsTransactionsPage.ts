import { expect, type Locator, type Page } from '@playwright/test'
import AbstractPage from './abstractPage'

export default class PrisonChartOfAccountsTransactionsPage extends AbstractPage {
  readonly transactionList: Locator

  private constructor(page: Page) {
    super(page)

    this.transactionList = page.locator('.transactions-list')
  }

  static async load(page: Page, subAccountReference: string): Promise<PrisonChartOfAccountsTransactionsPage> {
    await page.goto(`/prison/${subAccountReference}`)
    return this.verifyOnPage(page, subAccountReference)
  }

  static async verifyOnPage(page: Page, subAccountReference: string): Promise<PrisonChartOfAccountsTransactionsPage> {
    expect(new URL(page.url()).pathname).toEqual(`/prison/${subAccountReference}`)

    const prisonChartOfAccountsTransactionsPage = new PrisonChartOfAccountsTransactionsPage(page)

    return prisonChartOfAccountsTransactionsPage
  }
}
