import { RequestHandler } from 'express'
import FeatureFlagService, { DEFAULT_FEATURE_FLAGS } from '../services/featureFlagService'

export default function setUpFeatureFlags(featureFlagService: FeatureFlagService): RequestHandler {
  return async (req, res, next) => {
    try {
      const featureFlags = {
        GRANT_BONUS_TO_PRISONERS_ENABLED: await featureFlagService.isFeatureEnabled('grant-bonus-to-prisoners-enabled'),
        CREDIT_ACCOUNT_ENABLED: await featureFlagService.isFeatureEnabled('credit-account-enabled'),
        DATA_WARNING_BANNER_ENABLED: await featureFlagService.isFeatureEnabled('data-warning-banner-enabled'),
        ACTION_PANEL_ENABLED: await featureFlagService.isFeatureEnabled('action-panel-enabled'),
        HOLDS_ENABLED: await featureFlagService.isFeatureEnabled('holds-enabled'),
        ADVANCES_ENABLED: await featureFlagService.isFeatureEnabled('advances-enabled'),
        SUBSCRIPTIONS_ENABLED: await featureFlagService.isFeatureEnabled('subscriptions-enabled'),
        CHART_OF_ACCOUNTS_ENABLED: await featureFlagService.isFeatureEnabled('chart-of-accounts-enabled'),
      }

      res.locals.featureFlags = featureFlags
      next()
    } catch {
      res.locals.featureFlags = DEFAULT_FEATURE_FLAGS
      next()
    }
  }
}
