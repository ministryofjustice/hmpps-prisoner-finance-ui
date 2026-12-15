import { expect, type Locator, type Page } from '@playwright/test'
import AbstractPage from './abstractPage'

export default class PrisonChartOfAccountsPage extends AbstractPage {
  readonly subAccountList: Locator

  private constructor(page: Page) {
    super(page)

    this.subAccountList = page.locator('.prison-sub-account-list__prisonSubAccounts')
  }

  static async load(page: Page): Promise<PrisonChartOfAccountsPage> {
    await page.goto(`/prison`)
    return this.verifyOnPage(page)
  }

  static async verifyOnPage(page: Page): Promise<PrisonChartOfAccountsPage> {
    expect(new URL(page.url()).pathname).toEqual(`/prison`)

    const prisonChartOfAccountsPage = new PrisonChartOfAccountsPage(page)

    return prisonChartOfAccountsPage
  }
}
