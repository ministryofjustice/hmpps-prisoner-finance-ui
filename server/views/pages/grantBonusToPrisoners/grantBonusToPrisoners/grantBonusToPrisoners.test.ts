import { expect } from '@playwright/test'
import renderView from '../../../../testutils/renderView'
import { mapItemsForRadioButtons } from '../../../../utils/utils'
import ActiveCaseloadResponse from '../../../../interfaces/ActiveCaseloadResponse'

describe('Grant Bonus To Prisoners - Caseload Selection Page', () => {
  const template = 'pages/grantBonusToPrisoners/grantBonusToPrisoners/grantBonusToPrisoners.njk'

  const caseloads: ActiveCaseloadResponse[] = [
    {
      caseLoadId: 'MDI',
      description: 'Moorland Closed (HMP & YOI)',
      type: 'INST',
      caseloadFunction: 'GENERAL',
      currentlyActive: false,
    },
    {
      caseLoadId: 'LEI',
      description: 'Leeds Prison (LEI)',
      type: 'INST',
      caseloadFunction: 'GENERAL',
      currentlyActive: false,
    },
    {
      caseLoadId: 'LPI',
      description: 'Liverpool Prison (LPI)',
      type: 'INST',
      caseloadFunction: 'GENERAL',
      currentlyActive: false,
    },
  ]

  const mappedCaseloads = mapItemsForRadioButtons({
    input: caseloads,
    valueKey: 'caseLoadId',
    textKey: 'description',
    dataTestId: 'caseload-radio',
  })

  const params = {
    caseloads: mappedCaseloads,
  }

  test('Renders the clickable radio buttons and continue button', () => {
    const $ = renderView({ template, params })

    const formCollection = $("[data-testid='select-radios-form']")
    expect(formCollection.length).toBe(1)

    const radioButtons = $('[type=radio]')
    expect(radioButtons.length).toBe(3)

    const continueButton = $('[type=submit]')
    expect(continueButton.length).toBe(1)
  })
})
