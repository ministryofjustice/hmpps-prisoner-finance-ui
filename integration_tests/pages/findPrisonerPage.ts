import { expect, type Locator, type Page } from '@playwright/test'
import AbstractPage from './abstractPage'

export default class FindPrisonerPage extends AbstractPage {
  readonly heading: Locator

  readonly prisonNumberInput: Locator

  readonly submitButton: Locator

  readonly errorMessage: Locator

  readonly topPagination: Locator

  readonly bottomPagination: Locator  

  readonly breadCrumbs : Locator

  private constructor(page: Page) {
    super(page)
    this.heading = page.getByRole('heading', { name: 'View prisoner finances', exact: true })
   
    this.prisonNumberInput = page.getByLabel('Name or prison number', { exact: false })
    this.submitButton = page.getByRole('button', { name: 'Submit', exact: true })

    this.errorMessage = page.locator('#term-error')
    this.topPagination = page.locator('.top-pagination')
    this.bottomPagination = page.locator('.bottom-pagination')
    this.breadCrumbs = page.locator('.govuk-breadcrumbs')
  }

  static async load(page: Page): Promise<FindPrisonerPage> {
    await page.goto('/prisoner')
    return this.verifyOnPage(page)
  }

  static async verifyOnPage(page: Page): Promise<FindPrisonerPage> {
    expect(new URL(page.url()).pathname).toBe('/prisoner')

    const findPrisonerPage = new FindPrisonerPage(page)
    await expect(findPrisonerPage.heading).toBeVisible()
    return findPrisonerPage
  }

  async findPrisoner(prisonNumber: string): Promise<void> {
    await this.prisonNumberInput.fill(prisonNumber)
    await this.submitButton.click()
  }
}
