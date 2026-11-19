require 'xcodeproj'
project = Xcodeproj::Project.new('ui-smoke/RecoverySmoke.xcodeproj')
target = project.new_target(:ui_test_bundle, 'RecoverySmoke', :ios, '16.4')
file = project.main_group.new_file('RecoverySmokeTests.swift')
target.source_build_phase.add_file_reference(file)
target.build_configurations.each do |config|
  config.build_settings['PRODUCT_BUNDLE_IDENTIFIER'] = 'local.fitcheck.recovery.smoketests'
  config.build_settings['GENERATE_INFOPLIST_FILE'] = 'YES'
  config.build_settings['SWIFT_VERSION'] = '5.0'
  config.build_settings['TARGETED_DEVICE_FAMILY'] = '1'
  config.build_settings['CODE_SIGNING_ALLOWED'] = 'NO'
end
project.save
scheme = Xcodeproj::XCScheme.new
scheme.add_build_target(target)
scheme.add_test_target(target)
scheme.test_action.build_configuration = 'Debug'
scheme.save_as(project.path, 'RecoverySmoke', true)
