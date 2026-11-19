import XCTest

final class RecoverySmokeTests: XCTestCase {
  func capture(_ name: String, _ app: XCUIApplication) {
    let attachment = XCTAttachment(screenshot: app.screenshot())
    attachment.name = name
    attachment.lifetime = .keepAlways
    add(attachment)
  }

  func testLocalOnboardingAndMainScreens() {
    continueAfterFailure = false
    let app = XCUIApplication(bundleIdentifier: "com.ayushs36.fitcheckai")
    app.launch()
    XCTAssertTrue(app.staticTexts["Create Account"].waitForExistence(timeout: 30))
    capture("01-local-profile", app)
    let name = app.textFields["Name"]
    name.tap()
    name.typeText("Recovery QA")
    let email = app.textFields["Email"]
    email.tap()
    email.typeText("recovery-qa@example.invalid")
    app.buttons["Continue"].tap()
    XCTAssertTrue(app.staticTexts["Set Up FitCheck"].waitForExistence(timeout: 10))
    let start = app.buttons["Start Logging"]
    for _ in 0..<6 {
      if start.isHittable { break }
      app.swipeUp()
    }
    XCTAssertTrue(start.isHittable)
    capture("02-onboarding", app)
    start.tap()
    XCTAssertTrue(app.staticTexts["Today"].firstMatch.waitForExistence(timeout: 15))
    capture("03-today", app)
    for (tab, heading) in [("Train", "Training"), ("Progress", "Progress"), ("Goals", "Goals"), ("Account", "Settings"), ("Today", "Today")] {
      let control = app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", tab)).allElementsBoundByIndex.filter { $0.isHittable }.last
      XCTAssertNotNil(control, "Missing tab: \(tab)")
      control?.tap()
      XCTAssertTrue(app.staticTexts[heading].firstMatch.waitForExistence(timeout: 10))
      capture("screen-\(tab)", app)
    }
    app.terminate()
    app.launch()
    XCTAssertTrue(app.staticTexts["Today"].firstMatch.waitForExistence(timeout: 20))
    XCTAssertFalse(app.staticTexts["Create Account"].exists)
    capture("04-persisted-relaunch", app)
  }
}
