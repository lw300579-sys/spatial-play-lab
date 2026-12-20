import XCTest
@testable import JikuSportsNative

final class JikuNativeBridgeTests: XCTestCase {
    func testDecodesLogWorkoutAndMapsToHealthKit() throws {
        let json = #"{"type":"logWorkout","sport":"boxing","durationSeconds":90,"caloriesEstimate":22.5,"score":18450}"#
        let action = try JikuNativeBridge.decodeAction(from: json)
        XCTAssertEqual(action, .logWorkout(sport: "boxing", durationSeconds: 90, caloriesEstimate: 22.5, score: 18450))

        let mapped = JikuNativeBridge.mapWorkoutForHealthKit(sport: "boxing", durationSeconds: 90, caloriesEstimate: 22.5)
        XCTAssertEqual(mapped.activityName, "HKWorkoutActivityTypeBoxing")
        XCTAssertEqual(mapped.clampedDurationSeconds, 90)
    }

    func testDecodesStoreKitPurchaseAndHaptic() throws {
        let purchaseJson = #"{"type":"requestProPurchase","productId":"com.jiku.sports.pro.yearly"}"#
        XCTAssertEqual(
            try JikuNativeBridge.decodeAction(from: purchaseJson),
            .requestProPurchase(productId: .proYearly)
        )

        let hapticJson = #"{"type":"triggerHaptic","style":"success"}"#
        XCTAssertEqual(
            try JikuNativeBridge.decodeAction(from: hapticJson),
            .triggerHaptic(style: .success)
        )
    }

    func testClampsPushScheduleComponents() {
        let comps = JikuNativeBridge.clampPushComponents(hour: 29, minute: -5)
        XCTAssertEqual(comps.hour, 23)
        XCTAssertEqual(comps.minute, 0)
    }

    func testDecodesRestorePurchases() throws {
        let json = #"{"type":"restorePurchases"}"#
        XCTAssertEqual(try JikuNativeBridge.decodeAction(from: json), .restorePurchases)
    }
}
