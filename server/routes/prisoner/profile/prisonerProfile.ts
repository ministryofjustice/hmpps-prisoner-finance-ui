import { Router, NextFunction, Request, Response } from 'express'
import PrisonerProfileController from '../../../controllers/prisoner/profile/prisonerProfileController'
import { Services } from '../../../services'

export default function routes(services: Services): Router {
  const prisonerProfileRouter = Router({ mergeParams: true })
  const prisonerProfileController = new PrisonerProfileController(services)

  prisonerProfileRouter.get('/:prisonNumber', (req: Request, res: Response, next: NextFunction) => {
    return prisonerProfileController.getProfile(req, res, next)
  })

  return prisonerProfileRouter
}
