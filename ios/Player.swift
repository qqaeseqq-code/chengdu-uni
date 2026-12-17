import UIKit
import WebKit
import Network

// Serve only public packaged assets. A stable loopback origin preserves IndexedDB.
final class LocalPlayer {
    private let listener: NWListener
    private let queue = DispatchQueue(label: "Chengdu.Local")
    private let files: [String: URL]
    static let home = URL(string: "http://127.0.0.1:38469/")!
    init() throws {
        let folder = Bundle.main.bundleURL.appendingPathComponent("h5")
        var assets: [String: URL] = [:]
        for path in try FileManager.default.subpathsOfDirectory(atPath: folder.path) {
            let url = folder.appendingPathComponent(path)
            if Self.types[url.pathExtension] != nil { assets["/"+path] = url }
        }
        assets["/"] = assets["/index.html"]
        files = assets
        let p = NWParameters.tcp
        p.requiredLocalEndpoint = .hostPort(host: "127.0.0.1", port: 38469)
        p.allowLocalEndpointReuse = true
        listener = try NWListener(using: p)
    }
    static let types = ["html":"text/html; charset=utf-8","js":"text/javascript","css":"text/css","wav":"audio/wav"]
    func start(_ ready: @escaping (Bool)->Void) {
        listener.stateUpdateHandler = { state in
            switch state {
            case .ready: DispatchQueue.main.async { ready(true) }
            case .failed: DispatchQueue.main.async { ready(false) }
            default: break
            }
        }
        listener.newConnectionHandler = { [weak self] c in
            guard let self else { c.cancel();return }
            c.start(queue: self.queue)
            self.queue.asyncAfter(deadline: .now()+20) { [weak c] in c?.cancel() }
            self.receive(c, Data())
        }
        listener.start(queue: queue)
    }
    private func receive(_ c: NWConnection,_ partial: Data) {
        c.receive(minimumIncompleteLength: 1, maximumLength: 8192) { [weak self] data,_,done,error in
            guard let self, let data, error == nil else { c.cancel();return }
            let buffer = partial + data
            let request = String(decoding: buffer, as: UTF8.self)
            if !request.contains("\r\n\r\n") {
                if !done && buffer.count < 16384 { self.receive(c,buffer) } else { c.cancel() }
                return
            }
            let parts = request.split(separator: " ")
            var result = "404 Not Found", mime = "text/plain", body = Data()
            if parts.count>1,parts[0]=="GET",request.lowercased().contains("\r\nhost: 127.0.0.1:38469\r\n"),
               let url=self.files[String(parts[1].prefix(while:{$0 != "?"}))],let bytes=try? Data(contentsOf:url) {
                body=bytes;mime=Self.types[url.pathExtension]!;result="200 OK"
            }
            var response=Data("HTTP/1.1 \(result)\r\nContent-Type: \(mime)\r\nContent-Length: \(body.count)\r\nConnection: close\r\nCache-Control: no-store\r\n\r\n".utf8)
            response.append(body)
            c.send(content:response,completion:.contentProcessed{_ in c.cancel()})
        }
    }
}
@main
final class AppDelegate: UIResponder, UIApplicationDelegate {}

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    func scene(_ scene: UIScene, willConnectTo session: UISceneSession,
               options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }
        let w = UIWindow(windowScene: windowScene)
        w.rootViewController = PlayerController()
        window = w
        w.makeKeyAndVisible()
        print("Chengdu: scene connected")
    }
}
final class PlayerController: UIViewController, WKUIDelegate, WKNavigationDelegate {
    private var server: LocalPlayer?
    private var web: WKWebView!
    override var prefersStatusBarHidden: Bool {true}
    override func viewDidLoad(){
        super.viewDidLoad()
        view.backgroundColor=UIColor(red:0.05,green:0.10,blue:0.20,alpha:1)
        let config=WKWebViewConfiguration()
        config.allowsInlineMediaPlayback=true
        config.mediaTypesRequiringUserActionForPlayback=[]
        web=WKWebView(frame:view.bounds,configuration:config)
        web.uiDelegate=self;web.navigationDelegate=self
        web.autoresizingMask=[.flexibleWidth,.flexibleHeight]
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.isOpaque=false;web.backgroundColor = .clear
        view.addSubview(web)
        do {
            server=try LocalPlayer()
            server?.start { [weak self] ok in
                if ok { self?.web.load(URLRequest(url:LocalPlayer.home)) }
                else { self?.failure() }
            }
        } catch {failure()}
    }
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        guard _isDebugAssertConfiguration() else { return }
        webView.callAsyncJavaScript("""
            for (let i=0; i<60; i++) {
                const root=document.getElementById('stage')?.shadowRoot;
                const score=root?.getElementById('score');
                if (score?.clientWidth && score.clientHeight && root.getElementById('load')?.hidden && root.getElementById('play')?.disabled===false)
                    return 'ready, audio decoded, canvas '+score.clientWidth+'x'+score.clientHeight+', bars '+score.dataset.bars+', header '+[...root.querySelectorAll('header button')].map(b=>b.textContent).join(',')+', overflow '+(root.querySelector('main').scrollHeight-root.querySelector('main').clientHeight);
                await new Promise(resolve=>setTimeout(resolve,200));
            }
            return 'player not ready';
            """, arguments: [:], in: nil, in: .page) { result in
            print("Chengdu: player", result)
        }
    }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        if (error as NSError).code != NSURLErrorCancelled { print("Chengdu:",error.localizedDescription);failure() }
    }
    func failure(){
        let label=UILabel(frame:view.bounds)
        label.text="本机资源加载失败，请退出并重新打开弦动练习"
        label.textColor = .white;label.textAlignment = .center;view.addSubview(label)
    }
    func webView(_ webView: WKWebView,requestMediaCapturePermissionFor origin: WKSecurityOrigin,initiatedByFrame frame: WKFrameInfo,type: WKMediaCaptureType,decisionHandler: @escaping (WKPermissionDecision)->Void){
        decisionHandler(origin.host=="127.0.0.1" && origin.port==38469 && frame.isMainFrame && type == .microphone ? .prompt : .deny)
    }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView){webView.reload()}
    func webView(_ webView: WKWebView,runJavaScriptConfirmPanelWithMessage message: String,initiatedByFrame frame: WKFrameInfo,completionHandler: @escaping (Bool) -> Void){
        let alert=UIAlertController(title:nil,message:message,preferredStyle:.alert)
        alert.addAction(UIAlertAction(title:"取消",style:.cancel){_ in completionHandler(false)})
        alert.addAction(UIAlertAction(title:"确认",style:.default){_ in completionHandler(true)})
        present(alert,animated:true)
    }
}
