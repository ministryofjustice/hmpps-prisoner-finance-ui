import { expect } from '@playwright/test'
import renderView from '../../../../testutils/renderView'

describe('Credit A Prisoner - Credit From Page', () => {
  const template = 'pages/creditAPrisoner/creditFrom/creditFrom.njk'

  const prisonSubAccounts = [
    {
      value: 'canteen',
      text: 'Canteen',
      attributes: {
        'data-testid': 'prison-account-radio',
      },
    },
    {
      value: 'bonus',
      text: 'Bonus',
      attributes: {
        'data-testid': 'prison-account-radio',
      },
    },
    {
      value: 'reception',
      text: 'Reception',
      attributes: {
        'data-testid': 'prison-account-radio',
      },
    },
  ]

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
    items: prisonSubAccounts,
    prisonNumber: 'AB123456',
  }

  test('Renders the clickable radio buttons and continue button', () => {
    const $ = renderView({ template, params })

    const formCollection = $("[data-testid='select-radios-form']")
    expect(formCollection.length).toBe(1)

    const radioButtons = $("[data-testid='prison-account-radio']")
    expect(radioButtons.length).toBe(3)

    const continueButton = $('[type=submit]')
    expect(continueButton.length).toBe(1)
  })
})
