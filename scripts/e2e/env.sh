# Build-time flags for the E2E binary. Source this before prebuild, Gradle,
# or Xcode so Expo inlines them. Production and `npm start` do not source it.
#
# Nothing here is a secret. The suite never broadcasts, and a fresh install
# starts on testnet (index.js sets __BSV_E2E_CHAIN before the toolbox loads).

export EXPO_PUBLIC_E2E=1
export EXPO_PUBLIC_E2E_MOCK_BROADCAST=1
export EXPO_PUBLIC_DIRECT_PAY_ENABLED=false
export EXPO_PUBLIC_PUSH_SIMULATE=true
export EXPO_PUBLIC_VAULT_ENABLED=true
export EXPO_PUBLIC_PUSH_ENABLED=true
export EXPO_PUBLIC_HANDLE_REGISTRY_DOMAIN="${EXPO_PUBLIC_HANDLE_REGISTRY_DOMAIN:-bitcoinsv.com}"
export EXPO_PUBLIC_HANDLE_REGISTRY_URL="${EXPO_PUBLIC_HANDLE_REGISTRY_URL:-https://messagebox.bsvblockchain.tech}"
export EXPO_PUBLIC_TEST_HANDLE_REGISTRY_DOMAIN="${EXPO_PUBLIC_TEST_HANDLE_REGISTRY_DOMAIN:-bitcoinsv.com}"
export EXPO_PUBLIC_TEST_HANDLE_REGISTRY_URL="${EXPO_PUBLIC_TEST_HANDLE_REGISTRY_URL:-https://messagebox.bsvblockchain.tech}"
export EXPO_PUBLIC_BACKUP_URL="${EXPO_PUBLIC_BACKUP_URL:-https://backup.bsvblockchain.tech}"
export EXPO_PUBLIC_DEFAULT_MESSAGEBOX_URL="${EXPO_PUBLIC_DEFAULT_MESSAGEBOX_URL:-https://messagebox.bsvblockchain.tech}"
export EXPO_PUBLIC_TEST_MANDALA_OVERLAY_URL="${EXPO_PUBLIC_TEST_MANDALA_OVERLAY_URL:-https://mandala-test-overlay.bsvblockchain.tech}"
export EXPO_PUBLIC_TEST_MANDALA_OVERLAY_IDENTITY_KEY="${EXPO_PUBLIC_TEST_MANDALA_OVERLAY_IDENTITY_KEY:-0215643bc656ca42007faa32e94f70050f64a566ffd9e3a2ebc098389936dea57e}"
export EXPO_PUBLIC_TEST_MANDALA_MESSAGEBOX_URL="${EXPO_PUBLIC_TEST_MANDALA_MESSAGEBOX_URL:-https://messagebox.bsvblockchain.tech}"
export EXPO_PUBLIC_TEST_ARC_URL="${EXPO_PUBLIC_TEST_ARC_URL:-https://broadcast.whatsonchain.com/testnet}"
export EXPO_PUBLIC_TEST_CHAINTRACKS_URL="${EXPO_PUBLIC_TEST_CHAINTRACKS_URL:-https://broadcast.whatsonchain.com/testnet/chaintracks/v1}"
export EXPO_NO_TELEMETRY=1
# Match the development EAS profile: compile React Native from source.
# iOS only; Android ignores it. The GitHub job must still be Xcode 26,
# because expo-modules-jsi requires Swift 6.2 either way.
export RCT_USE_PREBUILT_RNCORE=0

# Release bundles still compile JS. Give the bundler room on CI runners.
export NODE_OPTIONS="${NODE_OPTIONS:---max-old-space-size=4096}"
