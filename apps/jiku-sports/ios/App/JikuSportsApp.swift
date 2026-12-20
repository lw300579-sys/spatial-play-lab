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

private let jikuHomeURLString = "https://jiku-sports.vercel.app"

private let offlineFallbackHTML = """
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
  <style>
    html,body{margin:0;height:100%;background:#101d17;color:#f4f6ec;font-family:-apple-system,system-ui,sans-serif;display:grid;place-items:center;text-align:center;padding:24px;box-sizing:border-box}
    .card{max-width:300px;background:#172921;border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:24px}
    .eyebrow{font-family:ui-monospace,monospace;font-size:11px;font-weight:700;color:#c8f06a;letter-spacing:.08em;text-transform:uppercase;margin:0 0 8px}
    h1{font-size:20px;margin:0 0 8px}
    p{font-size:14px;color:#b7c7bd;line-height:1.45;margin:0 0 18px}
    a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 22px;border-radius:10px;background:#c8f06a;color:#101d17;font-weight:700;text-decoration:none;font-size:14px}
  </style>
</head>
<body>
  <div class="card">
    <p class="eyebrow">Offline</p>
    <h1>Can’t reach Jiku Sports</h1>
    <p>Check your connection and tap Retry. Your streaks and PBs stay safely backed up.</p>
    <a href="\(jikuHomeURLString)">Retry</a>
  </div>
</body>
</html>
"""

private final class JikuWebShellCoordinator: NSObject, WKScriptMessageHandler, WKUIDelegate, WKNavigationDelegate {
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

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        let nsErr = error as NSError
        if nsErr.code == NSURLErrorCancelled { return }
        webView.loadHTMLString(offlineFallbackHTML, baseURL: URL(string: jikuHomeURLString))
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        let nsErr = error as NSError
        if nsErr.code == NSURLErrorCancelled { return }
        webView.loadHTMLString(offlineFallbackHTML, baseURL: URL(string: jikuHomeURLString))
    }
}

private struct JikuSportsRootView: UIViewRepresentable {
    private let initialURL = URL(string: jikuHomeURLString)!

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
        webView.navigationDelegate = context.coordinator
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
