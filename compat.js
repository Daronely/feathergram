// Safari 15 lacks these AbortSignal methods used by the WebSocket transport.
if (!AbortSignal.prototype.throwIfAborted) {
  AbortSignal.prototype.throwIfAborted = function () {
    if (this.aborted)
      throw this.reason || new DOMException("Aborted", "AbortError");
  };
}
if (!AbortSignal.any) {
  AbortSignal.any = function (signals) {
    const controller = new AbortController();
    const abort = (e) => {
      for (const signal of signals) signal.removeEventListener("abort", abort);
      controller.abort(e.target.reason);
    };
    for (const signal of signals) {
      if (signal.aborted) {
        abort({ target: signal });
        break;
      }
      signal.addEventListener("abort", abort);
    }
    return controller.signal;
  };
}
