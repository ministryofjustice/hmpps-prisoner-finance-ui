import { NextFunction, Request, Response } from 'express'
import { Services } from '../../../services'
import config from '../../../config'
import { formatValidationErrors, transactionsFilterSchema } from '../../../validators/transactionsFilterValidator'

class ChartOfAccountsController {
  constructor(private readonly services: Services) {}

  async getCurrentActiveCaseload(req: Request, res: Response, next: NextFunction) {
    const token = req.user?.token as string
    const caseloads = await this.services.prisonApiService.getUserCaseloads(token)
    const currentCaseload = caseloads.find(caseload => caseload.currentlyActive)

    return currentCaseload.caseLoadId
  }

  async getPrisonSubAccounts(req: Request, res: Response, next: NextFunction) {
    const caseLoadId = await this.getCurrentActiveCaseload(req, res, next)

    const accountReference = await this.services.prisonerFinanceService.getAccountByReference(caseLoadId)

    res.render('pages/prison/chartofaccounts/accountlist', {
      subAccountList: accountReference.subAccounts,
    })
  }

  async getPrisonSubAccountTransactions(req: Request, res: Response, next: NextFunction) {
    const { caseLoadId } = req.body
    const subAccountReference = req.params.subAccountReference as string

    const { startDate, endDate, credit, debit, page, description } = req.query as Record<string, string>

    const parsedQueries = transactionsFilterSchema.safeParse(req.query)

    const [transactionPage, accountBalance] = await this.services.prisonerFinanceService.getTransactionPage({
      accountReference: caseLoadId,
      subAccountReference,
      page,
      pageSize: config.defaultPageSize,
      startDate,
      endDate,
      credit,
      debit,
      description,
      hasValidationErrors: !parsedQueries.success,
    })

    res.render('pages/prison/chartofaccounts/accountTransactions', {
      transactionsPage: [],
    })
  }
}

export default ChartOfAccountsController
