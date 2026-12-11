import { NextFunction, Request, Response } from 'express'
import { Services } from '../../../services'

class ChartOfAccountsController {
  constructor(private readonly services: Services) {}

  async getPrisonSubAccounts(req: Request, res: Response, next: NextFunction) {
    const accountReference = res.locals.accountReference.toString()
    const accountResponse = await this.services.prisonerFinanceService.getAccountByReference(accountReference)

    res.render('pages/prison/chartOfAccounts/accountList', {
      subAccountList: accountResponse.subAccounts,
    })
  }
}

export default ChartOfAccountsController
