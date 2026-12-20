import SwiftUI
import UIKit
import WebKit
import JikuSportsNative

@main
struct JikuSportsApp: App {
    var body: some Scene {
        WindowGroup {
            JikuSportsRootView()
                .ignoresSafeArea()
        }
    }
}

private final class JikuWebShellCoordinator: NSObject, WKScriptMessageHandler, WKUIDelegate {
    private let bridgeCoordinator = JikuWebBridgeCoordinator()

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        bridgeCoordinator.userContentController(userContentController, didReceive: message)
    }

    func webView(
        _ webView: WKWebView,
        createWebViewWith configuration: WKWebViewConfiguration,
        for navigationAction: WKNavigationAction,
        windowFeatures: WKWindowFeatures
    ) -> WKWebView? {
        guard navigationAction.targetFrame == nil, let url = navigationAction.request.url else {
            return nil
        }
        if let host = url.host?.lowercased(), host == "jiku-sports.vercel.app" {
            webView.load(URLRequest(url: url))
        } else {
            UIApplication.shared.open(url)
        }
        return nil
    }

    @available(iOS 15.0, *)
    func webView(
        _ webView: WKWebView,
        requestMediaCapturePermissionFor origin: WKSecurityOrigin,
        initiatedByFrame frame: WKFrameInfo,
        type: WKMediaCaptureType,
        decisionHandler: @escaping (WKPermissionDecision) -> Void
    ) {
        let host = origin.host.lowercased()
        if host.hasSuffix(".vercel.app") || host == "jiku-sports.vercel.app" {
            decisionHandler(.grant)
        } else {
            decisionHandler(.prompt)
        }
    }
}

private struct JikuSportsRootView: UIViewRepresentable {
    private let initialURL = URL(string: "https://jiku-sports.vercel.app")!

    func makeCoordinator() -> JikuWebShellCoordinator {
        JikuWebShellCoordinator()
    }

    func makeUIView(context: Context) -> WKWebView {
        let controller = WKUserContentController()
        controller.add(context.coordinator, name: JikuNativeBridge.messageHandlerName)

        let config = WKWebViewConfiguration()
        config.userContentController = controller
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []

        let webView = WKWebView(frame: .zero, configuration: config)
        webView.uiDelegate = context.coordinator
        webView.isOpaque = false
        webView.backgroundColor = UIColor(red: 16.0 / 255.0, green: 29.0 / 255.0, blue: 23.0 / 255.0, alpha: 1.0)
        webView.scrollView.backgroundColor = webView.backgroundColor
        webView.scrollView.bounces = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.allowsBackForwardNavigationGestures = false
        webView.load(URLRequest(url: initialURL))
        return webView
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}
}
