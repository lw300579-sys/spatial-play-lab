import Foundation

/// Typed message protocol bridging `apps/jiku-sports` (WKWebView) to native iOS APIs:
/// HealthKit workouts, StoreKit 2 Pro subscriptions, local Push reminders, CoreHaptics & AirPlay.
public enum JikuStoreProduct: String, Codable, CaseIterable {
    case proMonthly = "com.jiku.sports.pro.monthly"
    case proYearly = "com.jiku.sports.pro.yearly"
}

public enum JikuHapticStyle: String, Codable {
    case light, medium, heavy, success
}

public enum JikuNativeAction: Codable, Equatable {
    case logWorkout(sport: String, durationSeconds: Int, caloriesEstimate: Double, score: Double)
    case scheduleHabitPush(hour: Int, minute: Int, title: String, body: String)
    case triggerHaptic(style: JikuHapticStyle)
    case requestProPurchase(productId: JikuStoreProduct)
    case restorePurchases
    case presentAirPlayPicker

    private enum CodingKeys: String, CodingKey {
        case type, sport, durationSeconds, caloriesEstimate, score, hour, minute, title, body, style, productId
    }

    public init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        let type = try c.decode(String.self, forKey: .type)
        switch type {
        case "logWorkout":
            self = .logWorkout(
                sport: try c.decode(String.self, forKey: .sport),
                durationSeconds: try c.decode(Int.self, forKey: .durationSeconds),
                caloriesEstimate: try c.decode(Double.self, forKey: .caloriesEstimate),
                score: try c.decode(Double.self, forKey: .score)
            )
        case "scheduleHabitPush":
            self = .scheduleHabitPush(
                hour: try c.decode(Int.self, forKey: .hour),
                minute: try c.decode(Int.self, forKey: .minute),
                title: try c.decode(String.self, forKey: .title),
                body: try c.decode(String.self, forKey: .body)
            )
        case "triggerHaptic":
            self = .triggerHaptic(style: try c.decode(JikuHapticStyle.self, forKey: .style))
        case "requestProPurchase":
            self = .requestProPurchase(productId: try c.decode(JikuStoreProduct.self, forKey: .productId))
        case "restorePurchases":
            self = .restorePurchases
        case "presentAirPlayPicker":
            self = .presentAirPlayPicker
        default:
            throw DecodingError.dataCorruptedError(forKey: .type, in: c, debugDescription: "Unknown action: \(type)")
        }
    }

    public func encode(to encoder: Encoder) throws {
        var c = encoder.container(keyedBy: CodingKeys.self)
        switch self {
        case let .logWorkout(sport, durationSeconds, caloriesEstimate, score):
            try c.encode("logWorkout", forKey: .type)
            try c.encode(sport, forKey: .sport)
            try c.encode(durationSeconds, forKey: .durationSeconds)
            try c.encode(caloriesEstimate, forKey: .caloriesEstimate)
            try c.encode(score, forKey: .score)
        case let .scheduleHabitPush(hour, minute, title, body):
            try c.encode("scheduleHabitPush", forKey: .type)
            try c.encode(hour, forKey: .hour)
            try c.encode(minute, forKey: .minute)
            try c.encode(title, forKey: .title)
            try c.encode(body, forKey: .body)
        case let .triggerHaptic(style):
            try c.encode("triggerHaptic", forKey: .type)
            try c.encode(style, forKey: .style)
        case let .requestProPurchase(productId):
            try c.encode("requestProPurchase", forKey: .type)
            try c.encode(productId, forKey: .productId)
        case .restorePurchases:
            try c.encode("restorePurchases", forKey: .type)
        case .presentAirPlayPicker:
            try c.encode("presentAirPlayPicker", forKey: .type)
        }
    }
}

public struct JikuHealthWorkoutMapping: Equatable {
    public let activityName: String
    public let clampedDurationSeconds: Int
    public let clampedCalories: Double
}

public enum JikuNativeBridge {
    public static let messageHandlerName = "jikuNative"

    public static func decodeAction(from jsonString: String) throws -> JikuNativeAction {
        guard let data = jsonString.data(using: .utf8) else {
            throw NSError(domain: "JikuNativeBridge", code: 1, userInfo: [NSLocalizedDescriptionKey: "Invalid UTF-8"])
        }
        return try JSONDecoder().decode(JikuNativeAction.self, from: data)
    }

    public static func mapWorkoutForHealthKit(sport: String, durationSeconds: Int, caloriesEstimate: Double) -> JikuHealthWorkoutMapping {
        let activityName: String
        switch sport.lowercased() {
        case "boxing": activityName = "HKWorkoutActivityTypeBoxing"
        case "tennis": activityName = "HKWorkoutActivityTypeTennis"
        case "baseball": activityName = "HKWorkoutActivityTypeBaseball"
        default: activityName = "HKWorkoutActivityTypeFunctionalStrengthTraining"
        }
        return JikuHealthWorkoutMapping(
            activityName: activityName,
            clampedDurationSeconds: max(10, min(14_400, durationSeconds)),
            clampedCalories: max(1.0, min(2_500.0, caloriesEstimate))
        )
    }

    public static func clampPushComponents(hour: Int, minute: Int) -> DateComponents {
        var comps = DateComponents()
        comps.hour = max(0, min(23, hour))
        comps.minute = max(0, min(59, minute))
        return comps
    }
}
