// Signs the release APK with our own keystore (env-configurable) instead of the template's debug key.
// Updates only install over an existing app when the signing key stays the same.
const { withAppBuildGradle } = require('expo/config-plugins');

module.exports = (config) =>
  withAppBuildGradle(config, (cfg) => {
    let src = cfg.modResults.contents;
    if (src.includes('PT_KEYSTORE')) return cfg;

    const release = `release {
            storeFile file(System.getenv("PT_KEYSTORE") ?: 'debug.keystore')
            storePassword System.getenv("PT_STORE_PASSWORD") ?: 'android'
            keyAlias System.getenv("PT_KEY_ALIAS") ?: 'androiddebugkey'
            keyPassword System.getenv("PT_KEY_PASSWORD") ?: 'android'
        }
        `;
    const withSigning = src.replace(/signingConfigs\s*\{\s*/, (m) => m + release);
    const patched = withSigning.replace(/(buildTypes\s*\{[\s\S]*?release\s*\{[^}]*?)signingConfig signingConfigs\.debug/, '$1signingConfig signingConfigs.release');
    if (withSigning === src || patched === withSigning) {
      throw new Error('withReleaseSigning: could not patch android/app/build.gradle (template changed?)');
    }
    cfg.modResults.contents = patched;
    return cfg;
  });
