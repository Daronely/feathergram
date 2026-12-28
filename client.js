import "./compat.js";
import "core-js/stable";
import { TelegramClient, WebSocketTransport } from "@mtcute/web";
export function create(apiId, apiHash) {
  const relay =
    localStorage.getItem("relay") || import.meta.env.VITE_RELAY_ORIGIN;
  class RelaySocket extends WebSocket {
    constructor(url, protocols) {
      super(relay + "/" + new URL(url).hostname.split(".")[0], protocols);
    }
  }
  return new TelegramClient({
    apiId,
    apiHash,
    storage: "feathergram",
    transport: new WebSocketTransport({ ws: relay ? RelaySocket : WebSocket }),
  });
}
