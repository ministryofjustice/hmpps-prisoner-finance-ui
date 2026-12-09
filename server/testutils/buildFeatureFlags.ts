import { DEFAULT_FEATURE_FLAGS, FeatureFlags } from '../services/featureFlagService'

const buildFeatureFlags = (overrides: Partial<FeatureFlags> = {}): FeatureFlags => ({
  ...DEFAULT_FEATURE_FLAGS,
  ...overrides,
})

export default buildFeatureFlags
