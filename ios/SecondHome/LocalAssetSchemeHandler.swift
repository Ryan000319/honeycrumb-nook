import Foundation
import WebKit

/// Serves the bundled WebBundle over secondhome-app:// so ES modules (<script type="module">)
/// load cleanly without file:// CORS restrictions inside WKWebView.
public final class LocalAssetSchemeHandler: NSObject, WKURLSchemeHandler {
    public static let scheme = "secondhome-app"
    private let bundleRootURL: URL?
    private let ioQueue = DispatchQueue(
        label: "com.honeycrumb.secondhome.local-assets",
        qos: .utility,
        attributes: .concurrent
    )
    private let lock = NSLock()
    private var activeTasks = Set<ObjectIdentifier>()
    private var cancelledTasks = Set<ObjectIdentifier>()

    public override init() {
        self.bundleRootURL = Bundle.main.resourceURL?.appendingPathComponent("WebBundle", isDirectory: true)
        super.init()
    }

    public func webView(_ webView: WKWebView, start urlSchemeTask: WKURLSchemeTask) {
        guard let url = urlSchemeTask.request.url else {
            urlSchemeTask.didFailWithError(URLError(.badURL))
            return
        }
        guard let root = bundleRootURL else {
            urlSchemeTask.didFailWithError(URLError(.fileDoesNotExist))
            return
        }

        var path = url.path
        if path.isEmpty || path == "/" {
            path = "/index.html"
        }
        let cleanRel = path.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        if cleanRel.isEmpty {
            urlSchemeTask.didFailWithError(URLError(.fileDoesNotExist))
            return
        }

        let standardizedRoot = root.standardizedFileURL.path
        let rootPrefix = standardizedRoot.hasSuffix("/") ? standardizedRoot : standardizedRoot + "/"
        let candidate = root.appendingPathComponent(cleanRel).standardizedFileURL

        guard candidate.path.hasPrefix(rootPrefix) else {
            urlSchemeTask.didFailWithError(URLError(.noPermissionsToReadFile))
            return
        }

        let taskId = ObjectIdentifier(urlSchemeTask as AnyObject)
        lock.lock()
        activeTasks.insert(taskId)
        cancelledTasks.remove(taskId)
        lock.unlock()

        ioQueue.async { [weak self] in
            guard let self else { return }
            if self.isTaskCancelled(taskId) {
                self.clearTaskState(taskId)
                return
            }

            let fileData = try? Data(contentsOf: candidate)
            let mime = Self.mimeType(for: candidate.pathExtension)
            let cacheControl = Self.cacheControl(for: candidate.pathExtension)

            DispatchQueue.main.async { [weak self] in
                guard let self else { return }
                guard self.completeTaskIfActive(taskId) else {
                    return
                }
                guard let data = fileData else {
                    urlSchemeTask.didFailWithError(URLError(.fileDoesNotExist))
                    return
                }

                let headers: [String: String] = [
                    "Content-Type": mime,
                    "Content-Length": String(data.count),
                    "Access-Control-Allow-Origin": "*",
                    "Cache-Control": cacheControl,
                ]
                if let response = HTTPURLResponse(
                    url: url,
                    statusCode: 200,
                    httpVersion: "HTTP/1.1",
                    headerFields: headers
                ) {
                    urlSchemeTask.didReceive(response)
                }
                urlSchemeTask.didReceive(data)
                urlSchemeTask.didFinish()
            }
        }
    }

    public func webView(_ webView: WKWebView, stop urlSchemeTask: WKURLSchemeTask) {
        let taskId = ObjectIdentifier(urlSchemeTask as AnyObject)
        lock.lock()
        if activeTasks.remove(taskId) != nil {
            cancelledTasks.insert(taskId)
        }
        lock.unlock()
    }

    private func isTaskCancelled(_ taskId: ObjectIdentifier) -> Bool {
        lock.lock()
        defer { lock.unlock() }
        return cancelledTasks.contains(taskId) || !activeTasks.contains(taskId)
    }

    private func clearTaskState(_ taskId: ObjectIdentifier) {
        lock.lock()
        activeTasks.remove(taskId)
        cancelledTasks.remove(taskId)
        lock.unlock()
    }

    private func completeTaskIfActive(_ taskId: ObjectIdentifier) -> Bool {
        lock.lock()
        defer { lock.unlock() }
        if cancelledTasks.remove(taskId) != nil {
            activeTasks.remove(taskId)
            return false
        }
        return activeTasks.remove(taskId) != nil
    }

    private static func cacheControl(for ext: String) -> String {
        switch ext.lowercased() {
        case "html", "htm":
            return "no-cache"
        case "webp", "png", "jpg", "jpeg", "svg", "woff", "woff2", "mp3", "wav":
            return "public, max-age=86400, immutable"
        default:
            return "public, max-age=3600"
        }
    }

    private static func mimeType(for ext: String) -> String {
        switch ext.lowercased() {
        case "html", "htm": return "text/html; charset=utf-8"
        case "js", "mjs": return "text/javascript; charset=utf-8"
        case "css": return "text/css; charset=utf-8"
        case "json", "webmanifest": return "application/json; charset=utf-8"
        case "svg": return "image/svg+xml"
        case "png": return "image/png"
        case "jpg", "jpeg": return "image/jpeg"
        case "webp": return "image/webp"
        case "woff2": return "font/woff2"
        case "woff": return "font/woff"
        case "mp3": return "audio/mpeg"
        case "wav": return "audio/wav"
        default: return "application/octet-stream"
        }
    }
}
