import { Router, NextFunction, Request, Response } from 'express'
import createError from 'http-errors'
import ChartOfAccountsController from '../../controllers/prison/chartOfAccounts/chartOfAccountsController'
import { AuditPage } from '../../services/auditService'
import { Services } from '../../services'

export default function routes(services: Services): Router {
  const chartOfAccountsRouter = Router({ mergeParams: true })
  const chartOfAccountsController = new ChartOfAccountsController(services)

  chartOfAccountsRouter.use('/', (req, res, next) => {
    // if (req.featureFlags.SUBSCRIPTIONS_ENABLED === false) {
    //   return next(createError(404, 'Not found'))
    // }
    return next()
  })

  chartOfAccountsRouter.get('/', (req: Request, res: Response, next: NextFunction) => {
    res.locals.auditPage = AuditPage.CHART_OF_ACCOUNTS_LIST
    return chartOfAccountsController.getPrisonSubAccounts(req, res, next)
  })

  return chartOfAccountsRouter
}
