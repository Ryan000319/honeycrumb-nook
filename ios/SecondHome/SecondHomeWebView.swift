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

    public static func dismantleUIView(_ uiView: WKWebView, coordinator: Coordinator) {
        Task { @MainActor in
            coordinator.bridge.teardown(userContentController: uiView.configuration.userContentController)
        }
        uiView.stopLoading()
    }

    public final class Coordinator: NSObject, WKNavigationDelegate {
        let bridge: WebGameBridge

        init(bridge: WebGameBridge) {
            self.bridge = bridge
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
            if url.scheme == LocalAssetSchemeHandler.scheme {
                decisionHandler(.allow)
                return
            }
            // Route external links (App Store, GitHub, AltStore) cleanly to iOS
            if navigationAction.navigationType == .linkActivated {
                UIApplication.shared.open(url)
                decisionHandler(.cancel)
                return
            }
            decisionHandler(.allow)
        }
    }
}
