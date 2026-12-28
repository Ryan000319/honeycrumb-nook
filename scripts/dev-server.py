#!/usr/bin/env python3
"""Zero-dependency no-cache static preview server for Second Home."""

import argparse
import http.server
import os
import pathlib
import socketserver


import json


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def _send_json(self, payload, status=200):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        route = self.path.split("?", 1)[0]
        if route in ("/ios", "/ios/"):
            self.path = "/ios-download.html"
            return super().do_GET()
        if route == "/api/ios/release":
            default_ipa = "https://github.com/Ryan000319/honeycrumb-nook/releases/download/ios-latest/SecondHome.ipa"
            return self._send_json({
                "ok": True,
                "version": "5.2.0",
                "minIosVersion": "17.0",
                "bundleId": "com.honeycrumb.secondhome",
                "appStoreUrl": os.environ.get("IOS_APP_STORE_URL", ""),
                "testFlightUrl": os.environ.get("IOS_TESTFLIGHT_URL", ""),
                "ipaUrl": os.environ.get("IOS_IPA_URL", default_ipa),
                "altStoreFeedUrl": "https://honeycrumb-nook.honeycrumb.workers.dev/ios/altstore.json",
                "releasesPageUrl": "https://github.com/Ryan000319/honeycrumb-nook/releases",
                "iosPageUrl": "https://honeycrumb-nook.honeycrumb.workers.dev/ios",
            })
        if route == "/.well-known/apple-app-site-association":
            team_id = os.environ.get("APPLE_TEAM_ID", "TEAMID")
            bundle_id = os.environ.get("APNS_BUNDLE_ID", "com.honeycrumb.secondhome")
            return self._send_json({
                "applinks": {
                    "details": [
                        {
                            "appIDs": [f"{team_id}.{bundle_id}"],
                            "components": [
                                {"/": "/", "?": {"room": "?*"}},
                                {"/": "/ios"},
                                {"/": "/"},
                            ],
                        }
                    ]
                }
            })
        if route == "/ios/altstore.json":
            default_ipa = "https://github.com/Ryan000319/honeycrumb-nook/releases/download/ios-latest/SecondHome.ipa"
            ipa_url = os.environ.get("IOS_IPA_URL", default_ipa)
            return self._send_json({
                "name": "Second Home",
                "subtitle": "Our cozy place for two",
                "apps": [
                    {
                        "name": "Second Home",
                        "bundleIdentifier": os.environ.get("APNS_BUNDLE_ID", "com.honeycrumb.secondhome"),
                        "developerName": "Honeycrumb Nook",
                        "localizedDescription": "Cozy live 2-player home for couples with Dynamic Island, widgets, Core Haptics, and 12 mini-games.",
                        "iconURL": "https://honeycrumb-nook.honeycrumb.workers.dev/assets/icons/icon-512.png",
                        "tintColor": "E87A88",
                        "versions": [
                            {
                                "version": "5.2.0",
                                "date": "2026-12-28",
                                "localizedDescription": "Second Home native iOS release with Dynamic Island, widgets, Core Haptics, Siri Shortcuts, and thermal cooling.",
                                "downloadURL": ipa_url,
                                "size": 12000000,
                                "minOSVersion": "17.0",
                            }
                        ],
                    }
                ],
            })
        return super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()

    def log_message(self, format, *args):
        pass


class ReusableThreadingServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    allow_reuse_address = True
    daemon_threads = True


def main():
    parser = argparse.ArgumentParser(description="Serve Second Home locally without caching.")
    parser.add_argument("--host", default="127.0.0.1", help="Bind address (default: 127.0.0.1)")
    parser.add_argument("--port", type=int, default=8766, help="Port to listen on (default: 8766)")
    args = parser.parse_args()

    repo_root = pathlib.Path(__file__).resolve().parent.parent
    os.chdir(repo_root)

    with ReusableThreadingServer((args.host, args.port), NoCacheHandler) as httpd:
        print(f"Second Home preview listening on http://{args.host}:{args.port}/", flush=True)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
