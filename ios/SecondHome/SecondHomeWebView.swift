import SwiftUI
import WebKit

public struct SecondHomeWebView: UIViewRepresentable {
    @ObservedObject var bridge: WebGameBridge

    public func makeCoordinator() -> Coordinator {
        Coordinator(bridge: bridge)
    }

    public func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(LocalAssetSchemeHandler(), forURLScheme: LocalAssetSchemeHandler.scheme)
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.suppressesIncrementalRendering = false

        let prefs = WKWebpagePreferences()
        prefs.allowsContentJavaScript = true
        config.defaultWebpagePreferences = prefs

        bridge.configure(userContentController: config.userContentController)

        let webView = WKWebView(frame: .zero, configuration: config)
        webView.navigationDelegate = context.coordinator
        webView.uiDelegate = context.coordinator
        webView.isOpaque = true
        webView.backgroundColor = UIColor(red: 1.0, green: 0.984, blue: 0.949, alpha: 1.0)
        webView.scrollView.backgroundColor = webView.backgroundColor
        webView.scrollView.bounces = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.scrollView.isScrollEnabled = false
        webView.allowsBackForwardNavigationGestures = false
        if #available(iOS 16.4, *) {
            #if DEBUG
            webView.isInspectable = true
            #endif
        }

        bridge.webView = webView

        if let startURL = URL(string: "\(LocalAssetSchemeHandler.scheme)://local/index.html") {
            webView.load(URLRequest(url: startURL))
        }
        return webView
    }

    public func updateUIView(_ uiView: WKWebView, context: Context) {
        // State flows via bridge messages to avoid reloading the WebView
    }

    @MainActor
    public static func dismantleUIView(_ uiView: WKWebView, coordinator: Coordinator) {
        uiView.stopLoading()
        uiView.navigationDelegate = nil
        uiView.uiDelegate = nil
        if coordinator.bridge.webView === uiView {
            coordinator.bridge.webView = nil
        }
        coordinator.bridge.teardown(userContentController: uiView.configuration.userContentController)
    }

    public final class Coordinator: NSObject, WKNavigationDelegate, WKUIDelegate {
        let bridge: WebGameBridge

        init(bridge: WebGameBridge) {
            self.bridge = bridge
        }

        private static let allowedMediaSubframeDomains: [String] = [
            "youtube-nocookie.com",
            "youtube.com",
            "googlevideo.com",
        ]

        private static func isAllowedMediaSubframeHost(_ host: String) -> Bool {
            let normalized = host.lowercased()
            return allowedMediaSubframeDomains.contains { domain in
                normalized == domain || normalized.hasSuffix(".\(domain)")
            }
        }

        public func webView(
            _ webView: WKWebView,
            requestMediaCapturePermissionFor origin: WKSecurityOrigin,
            initiatedByFrame frame: WKFrameInfo,
            type: WKMediaCaptureType,
            decisionHandler: @escaping (WKPermissionDecision) -> Void
        ) {
            if frame.isMainFrame,
               origin.`protocol`.lowercased() == LocalAssetSchemeHandler.scheme,
               type == .microphone {
                decisionHandler(.grant)
                return
            }
            decisionHandler(.deny)
        }

        public func webView(
            _ webView: WKWebView,
            decidePolicyFor navigationAction: WKNavigationAction,
            decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
        ) {
            guard let url = navigationAction.request.url else {
                decisionHandler(.cancel)
                return
            }
            let scheme = (url.scheme ?? "").lowercased()
            let absStr = url.absoluteString.lowercased()

            if scheme == LocalAssetSchemeHandler.scheme || absStr == "about:blank" || absStr == "about:srcdoc" {
                decisionHandler(.allow)
                return
            }

            // Route external user-activated links (or target=_blank popups) cleanly to iOS Safari
            if navigationAction.navigationType == .linkActivated || navigationAction.targetFrame == nil {
                if scheme == "http" || scheme == "https" {
                    UIApplication.shared.open(url)
                }
                decisionHandler(.cancel)
                return
            }

            // Explicitly allow Living Room YouTube Cinema embeds inside subframes
            if navigationAction.targetFrame?.isMainFrame == false,
               scheme == "https",
               let host = url.host,
               Self.isAllowedMediaSubframeHost(host) {
                decisionHandler(.allow)
                return
            }

            // Block unexpected external main-frame redirects or untrusted subframes inside WKWebView
            decisionHandler(.cancel)
        }
    }
}
