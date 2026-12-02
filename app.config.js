// Wraps app.json. The APK build workflow passes APP_VERSION_CODE / APP_VERSION_NAME so every
// build gets a higher versionCode — that is what lets a new APK install over the old one.
module.exports = ({ config }) => {
  const code = parseInt(process.env.APP_VERSION_CODE ?? '', 10);
  return {
    ...config,
    version: process.env.APP_VERSION_NAME || config.version,
    android: { ...config.android, versionCode: code > 0 ? code : 1 },
    plugins: [...(config.plugins ?? []), './plugins/withReleaseSigning'],
  };
};
