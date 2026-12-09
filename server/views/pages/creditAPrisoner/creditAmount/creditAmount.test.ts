import { expect } from '@playwright/test'
import renderView from '../../../../testutils/renderView'

describe('Credit A Prisoner - Credit Amount Page', () => {
  const template = 'pages/creditAPrisoner/creditAmount/creditAmount.njk'

  const params = {
    prisoner: {
      firstName: 'John',
      lastName: 'Smith',
      prisonerNumber: 'AB123456',
      cellLocation: 'RECP',
      csra: 'Standard',
      category: 'C',
      currentIncentive: {
        level: {
          code: 'STD',
          description: 'Standard',
        },
      },
    },
    prisonNumber: 'AB123456',
  }

  test('Renders the amount field, description field and done button', () => {
    const $ = renderView({ template, params })

    const amountField = $("[name='amount']")
    expect(amountField.length).toBe(1)

    const descriptionField = $("[name='description']")
    expect(descriptionField.length).toBe(1)

    const continueButton = $('[type=submit]')
    expect(continueButton.length).toBe(1)
  })
})
