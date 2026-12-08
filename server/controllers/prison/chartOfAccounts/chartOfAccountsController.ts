import { NextFunction, Request, Response } from 'express'
import { Services } from '../../../services'

class ChartOfAccountsController {
  constructor(private readonly services: Services) {}

  async getPrisonSubAccounts(req: Request, res: Response, next: NextFunction) {
    const token = req.user?.token as string
    const caseloads = await this.services.prisonApiService.getUserCaseloads(token)
    const currentCaseload = caseloads.find(caseload => caseload.currentlyActive)

    const accountReference = await this.services.prisonerFinanceService.getAccountByReference(
      currentCaseload.caseLoadId,
    )

    res.render('pages/prison/chartofaccounts/accountlist', {
      subAccountList: accountReference.subAccounts,
    })
  }
}

export default ChartOfAccountsController
