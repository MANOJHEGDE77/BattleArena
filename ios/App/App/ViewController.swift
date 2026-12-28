import UIKit
import WebKit

class ViewController: UIViewController, WKNavigationDelegate, WKUIDelegate {

    private var webView: WKWebView!
    private let primaryGameUrlString = "https://cyber-battle-arena.vercel.app/"

    override func viewDidLoad() {
        super.viewDidLoad()

        view.backgroundColor = UIColor(red: 8/255.0, green: 11/255.0, blue: 18/255.0, alpha: 1.0)

        setupGameWebView()
        loadGameContent()
    }

    private func setupGameWebView() {
        let configuration = WKWebViewConfiguration()

        // Enable inline media playback without requiring initial tap
        configuration.allowsInlineMediaPlayback = true
        configuration.mediaTypesRequiringUserActionForPlayback = []

        // Configure high-performance web preferences
        let preferences = WKPreferences()
        preferences.javaScriptCanOpenWindowsAutomatically = false
        configuration.preferences = preferences
        configuration.defaultWebpagePreferences.allowsContentJavaScript = true

        webView = WKWebView(frame: view.bounds, configuration: configuration)
        webView.translatesAutoresizingMaskIntoConstraints = false
        webView.navigationDelegate = self
        webView.uiDelegate = self

        // Enforce dark theme canvas backdrop
        webView.isOpaque = true
        webView.backgroundColor = UIColor(red: 8/255.0, green: 11/255.0, blue: 18/255.0, alpha: 1.0)

        // Disable iOS bounce/rubber-banding to provide a 100% native feel
        webView.scrollView.isScrollEnabled = false
        webView.scrollView.bounces = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never

        view.addSubview(webView)

        // Anchor edge-to-edge across the entire screen
        NSLayoutConstraint.activate([
            webView.topAnchor.constraint(equalTo: view.topAnchor),
            webView.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            webView.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: view.trailingAnchor)
        ])
    }

    private func loadGameContent() {
        // Load bundled offline-first game assets directly from App/public
        if let localHtmlPath = Bundle.main.path(forResource: "index", ofType: "html", inDirectory: "public") {
            let localUrl = URL(fileURLWithPath: localHtmlPath)
            webView.loadFileURL(localUrl, allowingReadAccessTo: localUrl.deletingLastPathComponent())
        } else {
            let html = "<html><body style='background:#080B12;color:#16C8F2;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0'><h2>Run npm run sync:mobile to bundle game assets.</h2></body></html>"
            webView.loadHTMLString(html, baseURL: nil)
        }
    }

    // MARK: - Native iOS Screen Orientation & Display Controls

    override var prefersStatusBarHidden: Bool {
        return true
    }

    override var prefersHomeIndicatorAutoHidden: Bool {
        return true
    }

    override var supportedInterfaceOrientations: UIInterfaceOrientationMask {
        return .landscape
    }

    override var preferredInterfaceOrientationForPresentation: UIInterfaceOrientation {
        return .landscapeRight
    }

    override var shouldAutorotate: Bool {
        return true
    }

    // MARK: - WKNavigationDelegate Error Handling

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        // In case of network offline, retry with cached storage
        print("Provisional navigation error: \(error.localizedDescription)")
    }
}
