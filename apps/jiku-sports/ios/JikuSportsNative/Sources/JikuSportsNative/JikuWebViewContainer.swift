import Foundation

#if os(iOS)
import AVFoundation
import AVKit
import HealthKit
import StoreKit
import SwiftUI
import UIKit
import UserNotifications
import WebKit

/// Production iOS WKWebView host wrapping the unified Jiku Sports web bundle
/// with camera permission handling, HealthKit workouts, StoreKit 2 Pro, Push & AirPlay.
@MainActor
public final class JikuWebBridgeCoordinator: NSObject, WKScriptMessageHandler {
    private let healthStore = HKHealthStore()

    public func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == JikuNativeBridge.messageHandlerName,
              let json = message.body as? String,
              let action = try? JikuNativeBridge.decodeAction(from: json) else {
            return
        }
        switch action {
        case let .triggerHaptic(style):
            handleHaptic(style)
        case let .scheduleHabitPush(hour, minute, title, body):
            scheduleNotification(hour: hour, minute: minute, title: title, body: body)
        case let .logWorkout(sport, durationSeconds, caloriesEstimate, _):
            logHealthKitWorkout(sport: sport, durationSeconds: durationSeconds, calories: caloriesEstimate)
        case let .requestProPurchase(productId):
            Task { await purchasePro(productId: productId) }
        case .restorePurchases:
            Task { try? await AppStore.sync() }
        case .presentAirPlayPicker:
            let picker = AVRoutePickerView(frame: .zero)
            for sub in picker.subviews {
                if let button = sub as? UIButton {
                    button.sendActions(for: .touchUpInside)
                    break
                }
            }
        }
    }

    private func handleHaptic(_ style: JikuHapticStyle) {
        switch style {
        case .success:
            UINotificationFeedbackGenerator().notificationOccurred(.success)
        case .heavy:
            UIImpactFeedbackGenerator(style: .heavy).impactOccurred()
        case .medium:
            UIImpactFeedbackGenerator(style: .medium).impactOccurred()
        case .light:
            UIImpactFeedbackGenerator(style: .light).impactOccurred()
        }
    }

    private func scheduleNotification(hour: Int, minute: Int, title: String, body: String) {
        let center = UNUserNotificationCenter.current()
        center.requestAuthorization(options: [.alert, .sound, .badge]) { granted, _ in
            guard granted else { return }
            let content = UNMutableNotificationContent()
            content.title = title
            content.body = body
            content.sound = .default
            let comps = JikuNativeBridge.clampPushComponents(hour: hour, minute: minute)
            let trigger = UNCalendarNotificationTrigger(dateMatching: comps, repeats: true)
            let req = UNNotificationRequest(identifier: "jiku.daily.triathlon", content: content, trigger: trigger)
            center.add(req)
        }
    }

    private func logHealthKitWorkout(sport: String, durationSeconds: Int, calories: Double) {
        guard HKHealthStore.isHealthDataAvailable() else { return }
        let mapped = JikuNativeBridge.mapWorkoutForHealthKit(sport: sport, durationSeconds: durationSeconds, caloriesEstimate: calories)
        let types: Set<HKSampleType> = [HKObjectType.workoutType()]
        healthStore.requestAuthorization(toShare: types, read: nil) { [weak self] ok, _ in
            guard ok, let self else { return }
            let start = Date().addingTimeInterval(-Double(mapped.clampedDurationSeconds))
            let end = Date()
            let config = HKWorkoutConfiguration()
            config.activityType = sport == "boxing" ? .boxing : sport == "tennis" ? .tennis : sport == "baseball" ? .baseball : .functionalStrengthTraining
            let builder = HKWorkoutBuilder(healthStore: self.healthStore, configuration: config, device: .local())
            builder.beginCollection(withStart: start) { _, _ in
                builder.endCollection(withEnd: end) { _, _ in
                    builder.finishWorkout { _, _ in }
                }
            }
        }
    }

    private func purchasePro(productId: JikuStoreProduct) async {
        guard let products = try? await Product.products(for: [productId.rawValue]),
              let product = products.first else { return }
        _ = try? await product.purchase()
    }
}
#endif
