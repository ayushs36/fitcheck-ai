const { withAppDelegate, withInfoPlist } = require('expo/config-plugins');

// New-Mac compatibility change, not recovered build-41 source. Xcode 27 builds
// must adopt scenes. Expo 57.0.31 already supplies this delegate and forwards
// lifecycle and linking events to the existing AppDelegate/subscribers.
const sceneDelegate = 'EXExpoAppSceneDelegate';
const marker = '// ExpoAppSceneDelegate creates the scene window and starts React Native.';
const legacyStartup = `#if os(iOS) || os(tvOS)
    window = UIWindow(frame: UIScreen.main.bounds)
    factory.startReactNative(
      withModuleName: "main",
      in: window,
      launchOptions: launchOptions)
#endif`;

module.exports = function withSceneLifecycle(config) {
  config = withInfoPlist(config, (mod) => {
    const existing = mod.modResults.UIApplicationSceneManifest;
    if (existing && existing.UISceneConfigurations?.UIWindowSceneSessionRoleApplication?.some(
      (scene) => scene.UISceneDelegateClassName !== sceneDelegate
    )) {
      throw new Error('FitCheck scene migration found a different scene delegate; review the native configuration.');
    }
    mod.modResults.UIApplicationSceneManifest = {
      ...existing,
      UIApplicationSupportsMultipleScenes: false,
      UISceneConfigurations: {
        ...existing?.UISceneConfigurations,
        UIWindowSceneSessionRoleApplication: [{
          UISceneConfigurationName: 'Default Configuration',
          UISceneDelegateClassName: sceneDelegate,
        }],
      },
    };
    return mod;
  });
  return withAppDelegate(config, (mod) => {
    if (mod.modResults.language !== 'swift') {
      throw new Error('FitCheck scene migration expects the recovered Swift AppDelegate template.');
    }
    let source = mod.modResults.contents;
    const oldDeclaration = 'class AppDelegate: ExpoAppDelegate {';
    const declaration = 'class AppDelegate: ExpoAppDelegate, ExpoReactNativeFactoryProvider {';
    if (!source.includes(declaration)) {
      if (!source.includes(oldDeclaration)) {
        throw new Error('FitCheck scene migration could not locate the Expo AppDelegate; review the generated template.');
      }
      source = source.replace(oldDeclaration, declaration);
    }
    if (source.includes(legacyStartup)) {
      source = source.replace(legacyStartup, `    ${marker}`);
    } else if (!source.includes(marker) || /factory\.startReactNative\s*\(/.test(source)) {
      throw new Error('FitCheck scene migration found an unfamiliar startup block; review before generating native files.');
    }
    mod.modResults.contents = source;
    return mod;
  });
};
