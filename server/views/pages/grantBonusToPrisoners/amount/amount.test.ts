import { expect } from '@playwright/test'
import renderView from '../../../../testutils/renderView'

describe('Grant Bonus To Prisoners - Amount Page', () => {
  const template = 'pages/grantBonusToPrisoners/amount/amount.njk'

  test('Renders the amount field, description field and submit button', () => {
    const $ = renderView({ template })

    const amountInput = $("[name='amount']")
    expect(amountInput.length).toBe(1)

    const description = $("[name='description']")
    expect(description.length).toBe(1)

    const doneButton = $('[type=submit]')
    expect(doneButton.length).toBe(1)
  })
})
