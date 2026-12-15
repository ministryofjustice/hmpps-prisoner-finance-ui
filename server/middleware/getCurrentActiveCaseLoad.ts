import { RequestHandler } from 'express'
import { Services } from '../services'

export default function getCurrentActiveCaseload(services: Services): RequestHandler {
  return async (req, res, next) => {
    try {
      const token = req.user?.token as string
      const caseloads = await services.prisonApiService.getUserCaseloads(token)
      const currentCaseload = caseloads.find(caseload => caseload.currentlyActive)
      res.locals.accountReference = currentCaseload.caseLoadId
      next()
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('getCurrentActiveCaseload error:', error)
      next()
    }
  }
}
