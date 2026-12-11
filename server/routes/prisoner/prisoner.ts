import { Request, Response, NextFunction, Router } from 'express'
import { capitalize } from 'lodash'
import { Services } from '../../services'
import { getPrisonerData, populatePrisonerDetails } from '../../middleware/populatePrisonerDetails'
import prisonerNotFoundHandler from '../../middleware/prisonerNotFoundHandler'
import creditAPrisonerRouter from '../creditAPrisoner/creditAPrisoner'
import prisonerTransactionsRouter from './transactions/prisonerTransactions'
import prisonerHoldsRouter from './holds/prisonerHolds'
import prisonerAdvancesRouter from './advances/prisonerAdvances'
import prisonerSubscriptionsRouter from './subscriptions/prisonerSubscriptions'
import FindPrisonerController from '../../controllers/prisoner/findPrisoner/findPrisonerController'
import prisonerProfileController from './profile/prisonerProfile'

export default function routes(services: Services): Router {
  const prisonerRouter = Router()
  const findPrisonerController = new FindPrisonerController(services)

  prisonerRouter.get('/', findPrisonerController.getFindPrisoner)

  // default middlewares
  prisonerRouter.use('/:accountReference', populatePrisonerDetails(services), getPrisonerData, prisonerNotFoundHandler)
  prisonerRouter.get('/:accountReference', prisonerProfileController(services))

  function formatName(firstName: string, lastName: string): string {
    return `${capitalize(lastName)}, ${capitalize(firstName)}`
  }

  prisonerRouter.use('/:accountReference', (req: Request, res: Response, next: NextFunction) => {
    // Default to undefined and fallback to accountReference incase service unreachable
    const accountReference = req.params.accountReference as string
    const { firstName, lastName } = res.locals.prisonerDetails ?? {}
    const text = firstName ? formatName(firstName, lastName) : accountReference

    res.locals.isPrisonerSubAccount = true
    res.locals.breadcrumbs?.addItems({ text, href: `/prisoner/${accountReference}` })
    next()
  })

  prisonerRouter.use('/:accountReference/account', prisonerTransactionsRouter(services))
  prisonerRouter.use('/:accountReference/holds', prisonerHoldsRouter(services))
  prisonerRouter.use('/:accountReference/advances', prisonerAdvancesRouter(services))
  prisonerRouter.use('/:accountReference/subscriptions', prisonerSubscriptionsRouter(services))
  prisonerRouter.use('/:accountReference/money/credit-a-prisoner', creditAPrisonerRouter(services))

  return prisonerRouter
}
