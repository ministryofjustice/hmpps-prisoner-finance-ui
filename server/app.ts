import express from 'express'
import { telemetryMiddleware } from '@ministryofjustice/hmpps-azure-telemetry'

import createError from 'http-errors'

import { retrieveCaseLoadData, getFrontendComponents } from '@ministryofjustice/hmpps-connect-dps-components'

import nunjucksSetup from './utils/nunjucksSetup'
import errorHandler from './errorHandler'
import authorisationMiddleware from './middleware/authorisationMiddleware'

import setUpAuthentication from './middleware/setUpAuthentication'
import setUpCsrf from './middleware/setUpCsrf'
import setUpCurrentUser from './middleware/setUpCurrentUser'
import setUpHealthChecks from './middleware/setUpHealthChecks'
import setUpStaticResources from './middleware/setUpStaticResources'
import setUpRequestParsing from './middleware/setUpRequestParsing'
import setUpWebSecurity from './middleware/setUpWebSecurity'
import setUpWebSession from './middleware/setUpWebSession'
import setUpFeatureFlags from './middleware/setUpFeatureFlags'
import logger from '../logger'
import config from './config'

import routes from './routes/index'
import type { Services } from './services'
import { setUpBreadcrumbs } from './middleware/setUpBreadcrumbs'
import getPrisonNames from './middleware/getPrisonNames'

export default function createApp(services: Services): express.Application {
  const app = express()

  app.set('json spaces', 2)
  app.set('trust proxy', true)
  app.set('port', process.env.PORT || 3000)

  app.use(setUpHealthChecks(services.applicationInfo))
  app.use(setUpWebSecurity())
  app.use(setUpWebSession())
  app.use(setUpRequestParsing())
  app.use(setUpStaticResources())
  nunjucksSetup(app)
  app.use(setUpAuthentication())
  app.use(authorisationMiddleware(['ROLE_PRISON']))
  app.use(setUpCsrf())
  app.use(setUpCurrentUser())
  app.use(setUpFeatureFlags(services.featureFlagService))
  app.use(setUpBreadcrumbs())
  app.use(getPrisonNames(services))

  app.use(
    getFrontendComponents({
      logger,
      componentApiConfig: config.apis.componentApi,
      dpsUrl: config.serviceUrls.digitalPrison,
      requestOptions: { includeSharedData: true },
    }),
  )

  app.use(
    retrieveCaseLoadData({
      logger,
      prisonApiConfig: config.apis.prisonApi,
    }),
  )
  // For prison users, register the `addUserMetadataToTelemetry` middleware after middleware that retrieves caseload data.
  app.use(telemetryMiddleware.addUserMetadataToTelemetry())

  app.use(routes(services))

  app.use((req, res, next) => next(createError(404, 'Not found')))
  app.use(errorHandler(process.env.NODE_ENV === 'production'))

  return app
}
