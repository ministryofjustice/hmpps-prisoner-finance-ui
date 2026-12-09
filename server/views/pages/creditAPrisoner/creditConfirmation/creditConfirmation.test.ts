import { expect } from '@playwright/test'
import renderView from '../../../../testutils/renderView'

describe('Credit A Prisoner - Credit Confirmation Page', () => {
  const template = 'pages/creditAPrisoner/creditConfirmation/creditConfirmation.njk'
  const txnNum = 'txn-num'
  const prisonNumber = 'AB123456'

  const params = {
    transactionNumber: txnNum,
    prisoner: {
      firstName: 'John',
      lastName: 'Smith',
      prisonerNumber: prisonNumber,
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
    prisonNumber,
  }

  test('Renders the confirmation panel with the correct ID and recent transactions link', () => {
    const $ = renderView({ template, params })

    const confirmationPanel = $('[data-testid="confirmation-panel"]')
    expect(confirmationPanel.text()).toContain(txnNum)

    const recentTxnsLink = $('[data-testid="confirmation-message-link"]')
    expect(recentTxnsLink.attr('href')).toBe(`/prisoner/${prisonNumber}`)
  })
})
