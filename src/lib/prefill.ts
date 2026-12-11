/**
 * One-shot hand-off of values for the next /gov-form screen to type into the official page.
 * The text is too long for route params. Nothing is submitted: the person checks the form and sends it.
 */
export type Prefill = {
  /** Form field `name` attribute → value. */
  fields: Record<string, string>;
  /** File input `name` → JPEG as base64, attached as if the person had picked it. */
  files?: Record<string, { base64: string; filename: string }>;
  /** Short steps shown above the page. */
  hint: string;
};

let pending: Prefill | null = null;

export function setPrefill(p: Prefill) {
  pending = p;
}

export function takePrefill() {
  const p = pending;
  pending = null;
  return p;
}

/** Decoded size of a base64 string, in bytes. */
export const base64Bytes = (b64: string) => Math.floor((b64.length * 3) / 4);

/**
 * JS for the WebView: fills empty fields by name, attaches files to empty file inputs
 * (DataTransfer, Chrome WebView and iOS 14.1+), and posts how many of each it managed.
 */
export function prefillScript({ fields, files = {} }: Pick<Prefill, 'fields' | 'files'>) {
  return `(function () {
  var d = ${JSON.stringify(fields)};
  var f = ${JSON.stringify(files)};
  function fill() {
    var n = 0;
    for (var k in d) {
      var el = document.querySelector('[name="' + k + '"]');
      if (!el || el.value) continue;
      el.value = d[k];
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      if (el.tagName === 'SELECT' && window.jQuery && window.jQuery.fn.selectpicker) window.jQuery(el).selectpicker('refresh');
      n++;
    }
    var a = 0;
    for (var name in f) {
      try {
        var input = document.querySelector('input[type="file"][name="' + name + '"]');
        if (!input || input.files.length) continue;
        var bin = atob(f[name].base64), bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        var dt = new DataTransfer();
        dt.items.add(new File([bytes], f[name].filename, { type: 'image/jpeg' }));
        input.files = dt.files;
        input.dispatchEvent(new Event('change', { bubbles: true }));
        if (input.files.length) a++;
      } catch (e) {}
    }
    window.ReactNativeWebView.postMessage(JSON.stringify({ prefilled: n, attached: a }));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fill); else fill();
})(); true;`;
}
