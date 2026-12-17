(() => {
  "use strict";

  // Hide recommendations and navigation, while leaving deliberate search results
  // (including their thumbnails) and the video player untouched.
  const HIDE = [
    'ytd-browse[page-subtype="home"]',
    'ytd-mini-guide-renderer',
    'ytd-guide-renderer',
    'tp-yt-app-drawer',
    '#guide-button',
    'ytd-searchbox #suggestions',
    'ytd-searchbox #search-suggestions',
    '#suggestions',
    '#search-suggestions',
    'ytd-watch-flexy #related',
    '#related',
    'ytd-watch-next-secondary-results-renderer',
    'ytd-watch-next-primary-results-renderer',
    'ytd-compact-autoplay-renderer',
    '.ytp-ce-element',
    '.ytp-endscreen-content'
  ];

  const observedRoots = new WeakSet();
  const hiddenElements = new WeakSet();
  const pendingHosts = new Map();

  function hide(el) {
    if (hiddenElements.has(el)) return;
    hiddenElements.add(el);
    el.style.setProperty("display", "none", "important");
  }

  function applyFilters(root) {
    for (const selector of HIDE) {
      try {
        if (root instanceof Element && root.matches(selector)) hide(root);
        for (const el of root.querySelectorAll(selector)) hide(el);
      } catch (_) {
        // Ignore selectors unsupported by a specific browser DOM implementation.
      }
    }
  }

  function discoverShadowRoots(root) {
    if (root instanceof Element) {
      watchForUpgrade(root);
      if (root.shadowRoot) observeRoot(root.shadowRoot);
    }
    if (!root.querySelectorAll) return;
    for (const el of root.querySelectorAll("*")) {
      watchForUpgrade(el);
      if (el.shadowRoot) observeRoot(el.shadowRoot);
    }
  }

  function watchForUpgrade(el) {
    const tag = el.localName;
    if (!tag || !tag.includes("-") || !window.customElements || window.customElements.get(tag)) return;
    let hosts = pendingHosts.get(tag);
    if (!hosts) {
      hosts = new Set();
      pendingHosts.set(tag, hosts);
      window.customElements.whenDefined(tag).then(() => {
        for (const ref of hosts) {
          const host = ref.deref();
          if (!host?.isConnected) continue;
          if (host.shadowRoot) observeRoot(host.shadowRoot);
        }
        pendingHosts.delete(tag);
      }).catch(() => pendingHosts.delete(tag));
    }
    hosts.add(new WeakRef(el));
  }

  function disableAutoplay(root) {
    const selector = '.ytp-autonav-toggle-button[aria-checked="true"]';
    try {
      if (root instanceof Element && root.matches(selector)) root.click();
      for (const button of root.querySelectorAll(selector)) button.click();
    } catch (_) {}
  }

  function processAddedNode(node) {
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    applyFilters(node);
    disableAutoplay(node);
    discoverShadowRoots(node);
  }

  function observeRoot(root) {
    if (!root || observedRoots.has(root)) return;
    observedRoots.add(root);
    applyFilters(root);
    disableAutoplay(root);
    discoverShadowRoots(root);

    const observer = new MutationObserver(records => {
      for (const record of records) {
        if (record.type === "attributes") disableAutoplay(record.target);
        for (const node of record.addedNodes) processAddedNode(node);
      }
    });
    observer.observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-checked"]
    });
  }

  observeRoot(document);
})();
