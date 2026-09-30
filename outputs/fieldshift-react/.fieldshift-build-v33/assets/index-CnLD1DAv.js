import { r as requireReact, a as requireReactDom, g as getDefaultExportFromCjs, b as reactExports, L, M as MapContainer, Z as ZoomControl, S as ScaleControl, T as TileLayer, W as WMSTileLayer, P as Polygon, c as Marker, u as useMap, d as useMapEvents, R as React } from "./map-vendor-DJhDjfj9.js";
(function polyfill() {
  const relList = document.createElement("link").relList;
  if (relList && relList.supports && relList.supports("modulepreload")) {
    return;
  }
  for (const link of document.querySelectorAll('link[rel="modulepreload"]')) {
    processPreload(link);
  }
  new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type !== "childList") {
        continue;
      }
      for (const node of mutation.addedNodes) {
        if (node.tagName === "LINK" && node.rel === "modulepreload")
          processPreload(node);
      }
    }
  }).observe(document, { childList: true, subtree: true });
  function getFetchOpts(link) {
    const fetchOpts = {};
    if (link.integrity) fetchOpts.integrity = link.integrity;
    if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
    if (link.crossOrigin === "use-credentials")
      fetchOpts.credentials = "include";
    else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
    else fetchOpts.credentials = "same-origin";
    return fetchOpts;
  }
  function processPreload(link) {
    if (link.ep)
      return;
    link.ep = true;
    const fetchOpts = getFetchOpts(link);
    fetch(link.href, fetchOpts);
  }
})();
var jsxRuntime = { exports: {} };
var reactJsxRuntime_production_min = {};
/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var hasRequiredReactJsxRuntime_production_min;
function requireReactJsxRuntime_production_min() {
  if (hasRequiredReactJsxRuntime_production_min) return reactJsxRuntime_production_min;
  hasRequiredReactJsxRuntime_production_min = 1;
  var f = requireReact(), k = Symbol.for("react.element"), l = Symbol.for("react.fragment"), m = Object.prototype.hasOwnProperty, n = f.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner, p = { key: true, ref: true, __self: true, __source: true };
  function q(c, a, g) {
    var b, d = {}, e = null, h = null;
    void 0 !== g && (e = "" + g);
    void 0 !== a.key && (e = "" + a.key);
    void 0 !== a.ref && (h = a.ref);
    for (b in a) m.call(a, b) && !p.hasOwnProperty(b) && (d[b] = a[b]);
    if (c && c.defaultProps) for (b in a = c.defaultProps, a) void 0 === d[b] && (d[b] = a[b]);
    return { $$typeof: k, type: c, key: e, ref: h, props: d, _owner: n.current };
  }
  reactJsxRuntime_production_min.Fragment = l;
  reactJsxRuntime_production_min.jsx = q;
  reactJsxRuntime_production_min.jsxs = q;
  return reactJsxRuntime_production_min;
}
var hasRequiredJsxRuntime;
function requireJsxRuntime() {
  if (hasRequiredJsxRuntime) return jsxRuntime.exports;
  hasRequiredJsxRuntime = 1;
  {
    jsxRuntime.exports = requireReactJsxRuntime_production_min();
  }
  return jsxRuntime.exports;
}
var jsxRuntimeExports = requireJsxRuntime();
var client = {};
var hasRequiredClient;
function requireClient() {
  if (hasRequiredClient) return client;
  hasRequiredClient = 1;
  var m = requireReactDom();
  {
    client.createRoot = m.createRoot;
    client.hydrateRoot = m.hydrateRoot;
  }
  return client;
}
var clientExports = requireClient();
const ReactDOM = /* @__PURE__ */ getDefaultExportFromCjs(clientExports);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const toKebabCase = (string) => string.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
const mergeClasses = (...classes) => classes.filter((className, index, array) => {
  return Boolean(className) && className.trim() !== "" && array.indexOf(className) === index;
}).join(" ").trim();
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
var defaultAttributes = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round"
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Icon = reactExports.forwardRef(
  ({
    color = "currentColor",
    size = 24,
    strokeWidth = 2,
    absoluteStrokeWidth,
    className = "",
    children,
    iconNode,
    ...rest
  }, ref) => {
    return reactExports.createElement(
      "svg",
      {
        ref,
        ...defaultAttributes,
        width: size,
        height: size,
        stroke: color,
        strokeWidth: absoluteStrokeWidth ? Number(strokeWidth) * 24 / Number(size) : strokeWidth,
        className: mergeClasses("lucide", className),
        ...rest
      },
      [
        ...iconNode.map(([tag, attrs]) => reactExports.createElement(tag, attrs)),
        ...Array.isArray(children) ? children : [children]
      ]
    );
  }
);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const createLucideIcon = (iconName, iconNode) => {
  const Component = reactExports.forwardRef(
    ({ className, ...props }, ref) => reactExports.createElement(Icon, {
      ref,
      iconNode,
      className: mergeClasses(`lucide-${toKebabCase(iconName)}`, className),
      ...props
    })
  );
  Component.displayName = `${iconName}`;
  return Component;
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Activity = createLucideIcon("Activity", [
  [
    "path",
    {
      d: "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",
      key: "169zse"
    }
  ]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ArrowDownToLine = createLucideIcon("ArrowDownToLine", [
  ["path", { d: "M12 17V3", key: "1cwfxf" }],
  ["path", { d: "m6 11 6 6 6-6", key: "12ii2o" }],
  ["path", { d: "M19 21H5", key: "150jfl" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ArrowRight = createLucideIcon("ArrowRight", [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ArrowUpRight = createLucideIcon("ArrowUpRight", [
  ["path", { d: "M7 7h10v10", key: "1tivn9" }],
  ["path", { d: "M7 17 17 7", key: "1vkiza" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const BookOpen = createLucideIcon("BookOpen", [
  ["path", { d: "M12 7v14", key: "1akyts" }],
  [
    "path",
    {
      d: "M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z",
      key: "ruj8y"
    }
  ]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Bot = createLucideIcon("Bot", [
  ["path", { d: "M12 8V4H8", key: "hb8ula" }],
  ["rect", { width: "16", height: "12", x: "4", y: "8", rx: "2", key: "enze0r" }],
  ["path", { d: "M2 14h2", key: "vft8re" }],
  ["path", { d: "M20 14h2", key: "4cs60a" }],
  ["path", { d: "M15 13v2", key: "1xurst" }],
  ["path", { d: "M9 13v2", key: "rq6x2g" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ChevronLeft = createLucideIcon("ChevronLeft", [
  ["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ChevronRight = createLucideIcon("ChevronRight", [
  ["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const CloudDownload = createLucideIcon("CloudDownload", [
  ["path", { d: "M12 13v8l-4-4", key: "1f5nwf" }],
  ["path", { d: "m12 21 4-4", key: "1lfcce" }],
  ["path", { d: "M4.393 15.269A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.436 8.284", key: "ui1hmy" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const CloudSun = createLucideIcon("CloudSun", [
  ["path", { d: "M12 2v2", key: "tus03m" }],
  ["path", { d: "m4.93 4.93 1.41 1.41", key: "149t6j" }],
  ["path", { d: "M20 12h2", key: "1q8mjw" }],
  ["path", { d: "m19.07 4.93-1.41 1.41", key: "1shlcs" }],
  ["path", { d: "M15.947 12.65a4 4 0 0 0-5.925-4.128", key: "dpwdj0" }],
  ["path", { d: "M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z", key: "s09mg5" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Download = createLucideIcon("Download", [
  ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }],
  ["polyline", { points: "7 10 12 15 17 10", key: "2ggqvy" }],
  ["line", { x1: "12", x2: "12", y1: "15", y2: "3", key: "1vk2je" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Droplets = createLucideIcon("Droplets", [
  [
    "path",
    {
      d: "M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z",
      key: "1ptgy4"
    }
  ],
  [
    "path",
    {
      d: "M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97",
      key: "1sl1rz"
    }
  ]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ExternalLink = createLucideIcon("ExternalLink", [
  ["path", { d: "M15 3h6v6", key: "1q9fwt" }],
  ["path", { d: "M10 14 21 3", key: "gplh6r" }],
  ["path", { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6", key: "a6xqqp" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Layers = createLucideIcon("Layers", [
  [
    "path",
    {
      d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",
      key: "zw3jo"
    }
  ],
  [
    "path",
    {
      d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",
      key: "1wduqc"
    }
  ],
  [
    "path",
    {
      d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",
      key: "kqbvx6"
    }
  ]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Leaf = createLucideIcon("Leaf", [
  [
    "path",
    {
      d: "M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z",
      key: "nnexq3"
    }
  ],
  ["path", { d: "M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12", key: "mt58a7" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const MapPin = createLucideIcon("MapPin", [
  [
    "path",
    {
      d: "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0",
      key: "1r0f0z"
    }
  ],
  ["circle", { cx: "12", cy: "10", r: "3", key: "ilqhr7" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Play = createLucideIcon("Play", [
  ["polygon", { points: "6 3 20 12 6 21 6 3", key: "1oa8hb" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const RotateCcw = createLucideIcon("RotateCcw", [
  ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
  ["path", { d: "M3 3v5h5", key: "1xhq8a" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Satellite = createLucideIcon("Satellite", [
  ["path", { d: "M13 7 9 3 5 7l4 4", key: "vyckw6" }],
  ["path", { d: "m17 11 4 4-4 4-4-4", key: "rchckc" }],
  ["path", { d: "m8 12 4 4 6-6-4-4Z", key: "1sshf7" }],
  ["path", { d: "m16 8 3-3", key: "x428zp" }],
  ["path", { d: "M9 21a6 6 0 0 0-6-6", key: "1iajcf" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Send = createLucideIcon("Send", [
  [
    "path",
    {
      d: "M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z",
      key: "1ffxy3"
    }
  ],
  ["path", { d: "m21.854 2.147-10.94 10.939", key: "12cjpa" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ShieldCheck = createLucideIcon("ShieldCheck", [
  [
    "path",
    {
      d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
      key: "oel41y"
    }
  ],
  ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Sprout = createLucideIcon("Sprout", [
  ["path", { d: "M7 20h10", key: "e6iznv" }],
  ["path", { d: "M10 20c5.5-2.5.8-6.4 3-10", key: "161w41" }],
  [
    "path",
    {
      d: "M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z",
      key: "9gtqwd"
    }
  ],
  [
    "path",
    {
      d: "M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z",
      key: "bkxnd2"
    }
  ]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const TrendingDown = createLucideIcon("TrendingDown", [
  ["polyline", { points: "22 17 13.5 8.5 8.5 13.5 2 7", key: "1r2t7k" }],
  ["polyline", { points: "16 17 22 17 22 11", key: "11uiuu" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const TrendingUp = createLucideIcon("TrendingUp", [
  ["polyline", { points: "22 7 13.5 15.5 8.5 10.5 2 17", key: "126l90" }],
  ["polyline", { points: "16 7 22 7 22 13", key: "kwv8wd" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Upload = createLucideIcon("Upload", [
  ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }],
  ["polyline", { points: "17 8 12 3 7 8", key: "t8dd8p" }],
  ["line", { x1: "12", x2: "12", y1: "3", y2: "15", key: "widbto" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Waves = createLucideIcon("Waves", [
  [
    "path",
    {
      d: "M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1",
      key: "knzxuh"
    }
  ],
  [
    "path",
    {
      d: "M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1",
      key: "2jd2cc"
    }
  ],
  [
    "path",
    {
      d: "M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1",
      key: "rd2r6e"
    }
  ]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Wind = createLucideIcon("Wind", [
  ["path", { d: "M12.8 19.6A2 2 0 1 0 14 16H2", key: "148xed" }],
  ["path", { d: "M17.5 8a2.5 2.5 0 1 1 2 4H2", key: "1u4tom" }],
  ["path", { d: "M9.8 4.4A2 2 0 1 1 11 8H2", key: "75valh" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const X = createLucideIcon("X", [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
]);
const pointIcon = L.divIcon({
  className: "field-marker-wrap",
  html: '<span class="field-marker"><i></i></span>',
  iconSize: [26, 34],
  iconAnchor: [13, 30]
});
function Recenter({ lat, lon, layer }) {
  const map = useMap();
  reactExports.useEffect(() => {
    map.setView([lat, lon], layer.startsWith("hls-") ? 12 : 6, { animate: true });
  }, [lat, lon, layer, map]);
  return null;
}
function MapLocationPicker({ enabled, drawBoundary, onSelect, onBoundaryPoint }) {
  useMapEvents({ click: (event) => {
    if (drawBoundary) onBoundaryPoint == null ? void 0 : onBoundaryPoint([event.latlng.lng, event.latlng.lat]);
    else if (enabled) onSelect == null ? void 0 : onSelect(event.latlng.lat, event.latlng.lng);
  } });
  return null;
}
function ago(days) {
  const date = /* @__PURE__ */ new Date();
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString().slice(0, 10);
}
const layerInfo = {
  truecolor: { id: "MODIS_Terra_CorrectedReflectance_TrueColor", ageDays: 1, matrix: "GoogleMapsCompatible_Level9", format: "jpg", maxZoom: 9 },
  ndvi: { id: "MODIS_Terra_NDVI_8Day", ageDays: 10, matrix: "GoogleMapsCompatible_Level9", format: "png", maxZoom: 9 },
  smap: { id: "SMAP_L4_Analyzed_Root_Zone_Soil_Moisture", ageDays: 3, matrix: "GoogleMapsCompatible_Level6", format: "png", maxZoom: 6 },
  "smap-uncertainty": { id: "SMAP_L4_Uncertainty_Analyzed_Root_Zone_Soil_Moisture", ageDays: 3, matrix: "GoogleMapsCompatible_Level6", format: "png", maxZoom: 6 },
  gpm: { id: "IMERG_Precipitation_Rate_30min", ageDays: 1, matrix: "GoogleMapsCompatible_Level6", format: "png", maxZoom: 6 },
  "hls-l30": { id: "HLS_L30_Nadir_BRDF_Adjusted_Reflectance", ageDays: 2, matrix: "GoogleMapsCompatible_Level12", format: "png", maxZoom: 12 },
  "hls-s30": { id: "HLS_S30_Nadir_BRDF_Adjusted_Reflectance", ageDays: 2, matrix: "GoogleMapsCompatible_Level12", format: "png", maxZoom: 12 },
  "lst-day": { id: "MODIS_Terra_Land_Surface_Temp_Day", ageDays: 1, matrix: "GoogleMapsCompatible_Level7", format: "png", maxZoom: 7 },
  "lst-aqua-day": { id: "MODIS_Aqua_Land_Surface_Temp_Day", ageDays: 1, matrix: "GoogleMapsCompatible_Level7", format: "png", maxZoom: 7 },
  "fires-viirs": { id: "VIIRS_NOAA21_Thermal_Anomalies_375m_All", ageDays: 1, matrix: "GoogleMapsCompatible_Level8", format: "png", maxZoom: 8 }
};
function getGibsObservationDate(layer, selectedDate) {
  return selectedDate ?? ago(layerInfo[layer].ageDays);
}
function getGibsLayerId(layer) {
  return layerInfo[layer].id;
}
function getGibsTileMatrixSet(layer) {
  return layerInfo[layer].matrix;
}
function NasaMap({ lat, lon, layer, observationDate: selectedDate, pickLocation = false, fieldBoundary = null, drawBoundary = false, onLocationSelect, onBoundaryPoint }) {
  const active = layerInfo[layer];
  const observationDate = getGibsObservationDate(layer, selectedDate);
  const url = `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/${active.id}/default/${observationDate}/${active.matrix}/{z}/{y}/{x}.${active.format}`;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(MapContainer, { center: [lat, lon], zoom: 6, minZoom: 2, maxZoom: 12, scrollWheelZoom: false, zoomControl: false, className: `nasa-map${pickLocation ? " picking-location" : ""}`, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Recenter, { lat, lon, layer }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(MapLocationPicker, { enabled: pickLocation, drawBoundary, onSelect: onLocationSelect, onBoundaryPoint }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(ZoomControl, { position: "bottomright" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(ScaleControl, { position: "bottomleft", metric: true, imperial: false }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(TileLayer, { attribution: "© OpenStreetMap contributors", url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", maxZoom: 19 }),
    layer === "fires-viirs" ? /* @__PURE__ */ jsxRuntimeExports.jsx(WMSTileLayer, { url: "https://gibs.earthdata.nasa.gov/wms/epsg3857/best/wms.cgi", layers: active.id, styles: "", format: "image/png", transparent: true, version: "1.1.1", params: { time: observationDate }, attribution: "NASA GIBS / EOSDIS", opacity: 0.95, minZoom: 0, maxZoom: 12 }, `${layer}:${observationDate}`) : /* @__PURE__ */ jsxRuntimeExports.jsx(TileLayer, { url, attribution: "NASA GIBS / EOSDIS", opacity: layer === "truecolor" ? 1 : layer === "gpm" ? 0.72 : layer.startsWith("lst-") ? 0.88 : 0.8, minZoom: 0, maxZoom: 12, maxNativeZoom: active.maxZoom, crossOrigin: true }, `${layer}:${observationDate}`),
    (fieldBoundary == null ? void 0 : fieldBoundary.length) ? /* @__PURE__ */ jsxRuntimeExports.jsx(Polygon, { positions: fieldBoundary.map((ring) => ring.map(([longitude, latitude]) => [latitude, longitude])), pathOptions: { color: "#f3c969", weight: 2, fillColor: "#f3c969", fillOpacity: 0.14, dashArray: drawBoundary ? "5 5" : void 0 } }) : null,
    /* @__PURE__ */ jsxRuntimeExports.jsx(Marker, { position: [lat, lon], icon: pointIcon })
  ] });
}
const template = "date,precipitation_mm,mean_temperature_c\n2026-01-01,0.0,4.2\n2026-01-02,1.6,3.8\n";
const maxFileBytes = 2 * 1024 * 1024;
const maxRows = 5e3;
function parseCsvLine(line) {
  const cells = [];
  let value = "", quoted = false, closedQuote = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (quoted) {
      if (char === '"' && line[i + 1] === '"') {
        value += '"';
        i++;
      } else if (char === '"') {
        quoted = false;
        closedQuote = true;
      } else value += char;
    } else if (char === ",") {
      cells.push(value.trim());
      value = "";
      closedQuote = false;
    } else if (char === '"' && value.length === 0 && !closedQuote) quoted = true;
    else if (closedQuote && char.trim() !== "") throw new Error("CSV has text after a closing quote.");
    else value += char;
  }
  if (quoted) throw new Error("CSV has an unclosed quoted field.");
  cells.push(value.trim());
  return cells;
}
function parseDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const [, year, month, day] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  return date.getUTCFullYear() === Number(year) && date.getUTCMonth() === Number(month) - 1 && date.getUTCDate() === Number(day) ? `${year}-${month}-${day}` : null;
}
function parseStationCsv(contents) {
  var _a, _b;
  const lines = contents.replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim());
  if (lines.length < 2) throw new Error("Add a header row and at least one daily observation.");
  if (lines.length - 1 > maxRows) throw new Error(`The file is limited to ${maxRows.toLocaleString()} data rows.`);
  const header = parseCsvLine(lines[0]).map((value) => value.toLowerCase());
  const required = ["date", "precipitation_mm", "mean_temperature_c"];
  const indices = required.map((name) => header.indexOf(name));
  if (indices.some((index) => index < 0) || new Set(indices).size !== required.length) {
    throw new Error("Required columns: date, precipitation_mm, mean_temperature_c. Use the CSV template.");
  }
  const rows = [];
  const dates = /* @__PURE__ */ new Set();
  for (let index = 1; index < lines.length; index++) {
    const cells = parseCsvLine(lines[index]);
    const date = parseDate(cells[indices[0]] ?? "");
    const rainText = ((_a = cells[indices[1]]) == null ? void 0 : _a.trim()) ?? "";
    const temperatureText = ((_b = cells[indices[2]]) == null ? void 0 : _b.trim()) ?? "";
    if (!rainText || !temperatureText) throw new Error(`Row ${index + 1}: precipitation and mean temperature are required.`);
    const precipitationMm = Number(rainText);
    const meanTemperatureC = Number(temperatureText);
    if (!date) throw new Error(`Row ${index + 1}: date must use a real YYYY-MM-DD calendar date.`);
    if (!Number.isFinite(precipitationMm) || precipitationMm < 0 || precipitationMm > 1e3) {
      throw new Error(`Row ${index + 1}: precipitation must be 0–1000 mm/day.`);
    }
    if (!Number.isFinite(meanTemperatureC) || meanTemperatureC < -80 || meanTemperatureC > 65) {
      throw new Error(`Row ${index + 1}: mean temperature must be −80 to 65 °C.`);
    }
    if (dates.has(date)) throw new Error(`Row ${index + 1}: duplicate date ${date}.`);
    dates.add(date);
    rows.push({ date, precipitationMm, meanTemperatureC });
  }
  return rows;
}
function summarizeMetric(pairs) {
  if (!pairs.length) return null;
  const errors = pairs.map((pair) => pair.station - pair.power);
  return {
    bias: errors.reduce((sum, value) => sum + value, 0) / errors.length,
    mae: errors.reduce((sum, value) => sum + Math.abs(value), 0) / errors.length,
    rmse: Math.sqrt(errors.reduce((sum, value) => sum + value * value, 0) / errors.length)
  };
}
function formatMetric(value, digits = 1) {
  return `${value > 0 ? "+" : ""}${value.toFixed(digits)}`;
}
function PowerStationCheck({ climate, enabled }) {
  const [observations, setObservations] = reactExports.useState([]);
  const [fileName, setFileName] = reactExports.useState("");
  const [error, setError] = reactExports.useState("");
  const [notice, setNotice] = reactExports.useState("");
  const powerByDate = reactExports.useMemo(() => new Map(climate.dailyObservations.map((day) => [day.date, day])), [climate.dailyObservations]);
  const matched = reactExports.useMemo(() => observations.flatMap((station) => {
    const power = powerByDate.get(station.date);
    return power ? [{ station, power }] : [];
  }), [observations, powerByDate]);
  const rain = reactExports.useMemo(() => summarizeMetric(matched.map((pair) => ({ station: pair.station.precipitationMm, power: pair.power.precipitationMm }))), [matched]);
  const temperature = reactExports.useMemo(() => summarizeMetric(matched.map((pair) => ({ station: pair.station.meanTemperatureC, power: pair.power.meanTemperatureC }))), [matched]);
  async function loadFile(file) {
    setError("");
    setNotice("");
    if (!file) return;
    if (file.size > maxFileBytes) {
      setObservations([]);
      setFileName("");
      setError("CSV file exceeds the 2 MB limit.");
      return;
    }
    try {
      const parsed = parseStationCsv(await file.text());
      setObservations(parsed);
      setFileName(file.name);
      setNotice("Loaded locally in this browser. Raw station rows are not sent to FieldShift’s server, NASA, or AI.");
    } catch (issue) {
      setObservations([]);
      setFileName("");
      setError(issue instanceof Error ? issue.message : "Could not read this CSV file.");
    }
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "station-check", "aria-labelledby": "station-check-title", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "station-check-head", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "station-check-icon", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Activity, { size: 14 }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("b", { id: "station-check-title", children: "Check POWER against a field station" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Local validation · daily rain + mean temperature" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "station-local-tag", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { size: 11 }),
        " LOCAL ONLY"
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "station-check-copy", children: "Compare matching daily records from a farmer’s station with NASA POWER. This helps show where gridded estimates and on-site readings agree or differ." }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "station-check-actions", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: `station-file ${!enabled ? "disabled" : ""}`, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Upload, { size: 12 }),
        fileName ? "Replace CSV" : "Choose station CSV",
        /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "file", accept: ".csv,text/csv", disabled: !enabled, onChange: (event) => {
          var _a;
          void loadFile((_a = event.currentTarget.files) == null ? void 0 : _a[0]);
          event.currentTarget.value = "";
        } })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { className: "station-template", href: `data:text/csv;charset=utf-8,${encodeURIComponent(template)}`, download: "fieldshift-weather-station-template.csv", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { size: 12 }),
        " CSV template"
      ] }),
      fileName && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "station-clear", type: "button", onClick: () => {
        setObservations([]);
        setFileName("");
        setError("");
        setNotice("Local station data cleared.");
      }, children: "Clear" })
    ] }),
    !enabled && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "station-state", children: "Load a valid NASA POWER daily dataset for this location before comparing dates." }),
    error && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "station-state error", role: "alert", children: error }),
    notice && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "station-state success", children: notice }),
    observations.length > 0 && enabled && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "station-match", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: matched.length }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "overlapping days" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "station-filename", children: [
          fileName,
          " · ",
          observations.length,
          " station rows"
        ] })
      ] }),
      matched.length > 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "station-metrics", children: [{ label: "Rain · mm/day", metric: rain }, { label: "Mean temperature · °C", metric: temperature }].map(({ label, metric }) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "station-metric", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: label }),
        metric && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            "Bias ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: formatMetric(metric.bias) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            "MAE ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: metric.mae.toFixed(1) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            "RMSE ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: metric.rmse.toFixed(1) })
          ] })
        ] })
      ] }, label)) }) : /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "station-state", children: "No dates overlap the current NASA POWER daily window." }),
      matched.length > 0 && matched.length < 30 && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "station-state", children: "Exploratory only: fewer than 30 matching days. Compare consistent UTC dates and check station units/quality." }),
      matched.length >= 30 && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "station-state", children: "Bias is station minus POWER. MAE and RMSE show average absolute and squared-error scale; they are not a verdict on either source." })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "station-caveat", children: [
      "NASA POWER values are gridded estimates; a point station measures local conditions. Differences can reflect spatial scale, timing, siting, or data quality. Compare like-for-like daily UTC dates and units. ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "https://ntrs.nasa.gov/citations/20240008485", target: "_blank", rel: "noreferrer", children: "NASA PRUVE validation context" }),
      "."
    ] })
  ] });
}
const maxResponseBytes = 5e6;
async function readBoundedText(response, signal) {
  if (!response.body) {
    const body = await response.text();
    if (new TextEncoder().encode(body).byteLength > maxResponseBytes) throw new Error("The ICASA response exceeded the 5 MB safety limit.");
    return body;
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const parts = [];
  let totalBytes = 0;
  try {
    while (true) {
      if (signal.aborted) throw new DOMException("The request was cancelled.", "AbortError");
      const { value, done } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxResponseBytes) {
        await reader.cancel();
        throw new Error("The ICASA response exceeded the 5 MB safety limit.");
      }
      parts.push(decoder.decode(value, { stream: true }));
    }
    parts.push(decoder.decode());
    return parts.join("");
  } finally {
    reader.releaseLock();
  }
}
function toPowerDate(value) {
  return `${value.getUTCFullYear()}${String(value.getUTCMonth() + 1).padStart(2, "0")}${String(value.getUTCDate()).padStart(2, "0")}`;
}
function toIsoDate(value) {
  return `${value.getUTCFullYear()}-${String(value.getUTCMonth() + 1).padStart(2, "0")}-${String(value.getUTCDate()).padStart(2, "0")}`;
}
function subtractWholeYearsInclusive(endDate, years) {
  if (!/^\d{8}$/.test(endDate)) return null;
  const year = Number(endDate.slice(0, 4)), month = Number(endDate.slice(4, 6)), day = Number(endDate.slice(6, 8));
  const end = new Date(Date.UTC(year, month - 1, day));
  if (end.getUTCFullYear() !== year || end.getUTCMonth() !== month - 1 || end.getUTCDate() !== day) return null;
  const start = new Date(Date.UTC(year - years, month - 1, day));
  start.setUTCDate(start.getUTCDate() + 1);
  return { start, end };
}
function PowerIcasaExport({ coordinates, endDate, enabled }) {
  const [years, setYears] = reactExports.useState(1);
  const [status, setStatus] = reactExports.useState("idle");
  const [message, setMessage] = reactExports.useState("");
  const request = reactExports.useRef(null);
  const range = reactExports.useMemo(() => subtractWholeYearsInclusive(endDate, years), [endDate, years]);
  reactExports.useEffect(() => {
    var _a;
    (_a = request.current) == null ? void 0 : _a.abort();
    request.current = null;
    setStatus("idle");
    setMessage("");
  }, [coordinates == null ? void 0 : coordinates.latitude, coordinates == null ? void 0 : coordinates.longitude, endDate, enabled]);
  reactExports.useEffect(() => () => {
    var _a;
    return (_a = request.current) == null ? void 0 : _a.abort();
  }, []);
  async function exportWeather() {
    var _a;
    if (!coordinates || !range || !enabled) return;
    (_a = request.current) == null ? void 0 : _a.abort();
    const controller = new AbortController();
    request.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 45e3);
    setStatus("loading");
    setMessage(`Requesting ${years} year${years === 1 ? "" : "s"} from NASA POWER…`);
    try {
      const params = new URLSearchParams({
        community: "AG",
        format: "ICASA",
        parameters: "T2M",
        latitude: String(coordinates.latitude),
        longitude: String(coordinates.longitude),
        start: toPowerDate(range.start),
        end: toPowerDate(range.end)
      });
      const response = await fetch(`https://power.larc.nasa.gov/api/temporal/daily/point?${params}`, { signal: controller.signal });
      const body = await readBoundedText(response, controller.signal);
      if (!response.ok) throw new Error(response.status === 429 ? "NASA POWER is busy. Wait a little and try once more." : `NASA POWER returned HTTP ${response.status}.`);
      const lines = body.split(/\r?\n/);
      const dayRows = lines.filter((line) => /^\d{7}\s/.test(line)).length;
      const expectedDays = Math.floor((range.end.getTime() - range.start.getTime()) / 864e5) + 1;
      if (!body.trimStart().startsWith("$WEATHER DATA: NASA") || !/@\s+DATE\b/.test(body) || !/\bT2M\b/.test(body)) {
        throw new Error("NASA POWER did not return the expected ICASA weather-file format.");
      }
      if (dayRows < Math.floor(expectedDays * 0.8)) {
        throw new Error(`NASA POWER returned ${dayRows} daily rows for a ${expectedDays}-day request. Try a shorter period or check service availability.`);
      }
      const filename = `FieldShift_NASA_POWER_AG_${coordinates.latitude.toFixed(3)}_${coordinates.longitude.toFixed(3)}_${toIsoDate(range.start)}_${toIsoDate(range.end)}.WTH`;
      const objectUrl = URL.createObjectURL(new Blob([body], { type: "text/plain;charset=utf-8" }));
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 6e4);
      setStatus("ready");
      setMessage(`Saved ${dayRows.toLocaleString()} NASA POWER daily rows · ${toIsoDate(range.start)}–${toIsoDate(range.end)}.`);
    } catch (error) {
      if (request.current !== controller) return;
      if (controller.signal.aborted) {
        setStatus("error");
        setMessage("NASA POWER took too long. Try a shorter period or export again later.");
      } else {
        setStatus("error");
        setMessage(error instanceof Error ? error.message : "Could not create the NASA POWER ICASA file.");
      }
    } finally {
      window.clearTimeout(timeout);
      if (request.current === controller) request.current = null;
    }
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "icasa-export", "aria-labelledby": "icasa-export-title", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "icasa-export-heading", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "icasa-export-icon", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CloudDownload, { size: 14 }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("b", { id: "icasa-export-title", children: "Take NASA weather into crop-model workflows" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "POWER Agroclimatology · ICASA daily weather file" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "icasa-export-controls", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { children: [
        "History",
        /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { "aria-label": "ICASA weather history period", value: years, onChange: (event) => setYears(Number(event.target.value)), children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: 1, children: "1 year" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: 5, children: "5 years" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: 10, children: "10 years" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: () => void exportWeather(), disabled: !enabled || !coordinates || !range || status === "loading", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowDownToLine, { size: 12 }),
        status === "loading" ? "Requesting…" : "Download ICASA .WTH"
      ] })
    ] }),
    range && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "icasa-period", children: [
      toIsoDate(range.start),
      " → ",
      toIsoDate(range.end),
      " · coordinates from the loaded field"
    ] }),
    message && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: `icasa-message ${status}`, role: status === "error" ? "alert" : "status", children: message }),
    !enabled && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "icasa-unavailable", children: "Load NASA POWER climate for a field first." }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "icasa-caveat", children: [
      "NASA POWER formats ICASA files in Local Solar Time (LST), while the dashboard summaries use UTC. File generation sends one bounded request directly to NASA POWER; ICASA fields are for model input and still need locally checked crop, soil, and management settings. ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "https://power.larc.nasa.gov/docs/services/api/temporal/daily/", target: "_blank", rel: "noreferrer", children: "NASA format notes" }),
      "."
    ] })
  ] });
}
function signed(value, precision) {
  return `${value > 0 ? "+" : ""}${value.toFixed(precision)}`;
}
function ClimateHistoryCard({ data, status, error }) {
  var _a, _b;
  if (status !== "ready" && status !== "archive" || !data) {
    const message = status === "loading" ? "Loading NASA POWER annual history…" : status === "invalid-location" ? "Enter valid coordinates to load the historical comparison." : error || "NASA POWER historical climate is unavailable.";
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "climate-history-card", "aria-live": "polite", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "climate-history-heading", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "NASA POWER · MONTHLY ARCHIVE" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { children: "Long-term climate context" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("b", { className: `history-state ${status}`, children: status === "loading" ? "LOADING" : status === "invalid-location" ? "LOCATION NEEDED" : "UNAVAILABLE" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "climate-history-message", children: message })
    ] });
  }
  const years = data.years;
  const precipitationReview = data.precipitationReview;
  const flaggedYears = new Map(precipitationReview.flaggedYears.map((flag) => [flag.year, flag]));
  const flaggedYearLabels = precipitationReview.flaggedYears.map((flag) => flag.year).join(", ");
  const maxRain = Math.max(100, Math.ceil(Math.max(...years.map((point) => point.precipitationMm)) / 100) * 100);
  const rainChart = { width: 420, height: 112, left: 34, right: 8, top: 8, bottom: 82 };
  const rainPlotWidth = rainChart.width - rainChart.left - rainChart.right;
  const rainPlotHeight = rainChart.bottom - rainChart.top;
  const yearSpan = data.endYear - data.startYear + 1;
  const barWidth = Math.max(3, Math.min(9, rainPlotWidth / yearSpan * 0.62));
  const rainX = (year) => rainChart.left + (year - data.startYear + 0.5) * rainPlotWidth / yearSpan;
  const rainY = (value) => rainChart.bottom - value / maxRain * rainPlotHeight;
  const temperatures = years.map((point) => point.meanTemperatureC);
  const temperatureMin = Math.floor((Math.min(...temperatures) - 0.5) * 2) / 2;
  const temperatureMax = Math.ceil((Math.max(...temperatures) + 0.5) * 2) / 2;
  const temperatureChart = { width: 420, height: 90, left: 34, right: 8, top: 8, bottom: 62 };
  const temperaturePlotWidth = temperatureChart.width - temperatureChart.left - temperatureChart.right;
  const temperaturePlotHeight = temperatureChart.bottom - temperatureChart.top;
  const temperatureX = (year) => temperatureChart.left + (year - data.startYear + 0.5) * temperaturePlotWidth / yearSpan;
  const temperatureY = (value) => temperatureChart.bottom - (value - temperatureMin) / (temperatureMax - temperatureMin || 1) * temperaturePlotHeight;
  const temperatureSegments = [];
  let activeTemperatureSegment = [];
  years.forEach((point, index) => {
    if (index > 0 && point.year !== years[index - 1].year + 1) {
      if (activeTemperatureSegment.length > 1) temperatureSegments.push(activeTemperatureSegment);
      activeTemperatureSegment = [];
    }
    activeTemperatureSegment.push(`${temperatureX(point.year)},${temperatureY(point.meanTemperatureC)}`);
  });
  if (activeTemperatureSegment.length > 1) temperatureSegments.push(activeTemperatureSegment);
  const labelIndexes = [.../* @__PURE__ */ new Set([0, Math.floor((years.length - 1) / 2), years.length - 1])];
  const trendIcon = data.annualTemperatureTrendCPerDecade >= 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(TrendingUp, { size: 13 }) : /* @__PURE__ */ jsxRuntimeExports.jsx(TrendingDown, { size: 13 });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "climate-history-card", "aria-label": "Long-term NASA POWER climate history", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "climate-history-heading", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "NASA POWER · MONTHLY ARCHIVE" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { children: "Long-term climate context" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("b", { className: `history-state ${status}`, children: status === "archive" ? "VERIFIED SNAPSHOT" : `${data.startYear}-${data.endYear} · ${years.length} YEARS` })
    ] }),
    status === "archive" && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "history-archive-note", children: "NASA snapshot verified 29 Sep 2026 for the exact demo pin (41.300000, 69.240000). The current refresh did not return data; this is archived climate history, not current weather." }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "history-trend-metrics", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "DESCRIPTIVE RAINFALL SLOPE" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
          signed(data.annualRainfallTrendMmPerYear, 1),
          " ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: "mm / yr" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "DESCRIPTIVE TEMPERATURE SLOPE" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
          trendIcon,
          signed(data.annualTemperatureTrendCPerDecade, 2),
          " ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: "°C / decade" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "history-chart-block", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "history-chart-label", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Annual precipitation" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "mm / year · GPM IMERG" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("svg", { viewBox: `0 0 ${rainChart.width} ${rainChart.height}`, role: "img", "aria-label": `NASA POWER annual precipitation from ${data.startYear} to ${data.endYear}; vertical scale 0 to ${maxRain} millimeters${flaggedYearLabels ? `; potential review flags in ${flaggedYearLabels}` : ""}`, children: [
        [0, 0.5, 1].map((fraction) => {
          const value = maxRain * fraction, y = rainY(value);
          return /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("line", { x1: rainChart.left, y1: y, x2: rainChart.width - rainChart.right, y2: y, stroke: "#e9eee7" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: rainChart.left - 6, y: y + 3, textAnchor: "end", fill: "#89948a", fontSize: "8", children: Math.round(value) })
          ] }, fraction);
        }),
        years.map((point) => {
          const x = rainX(point.year), y = rainY(point.precipitationMm), flag = flaggedYears.get(point.year);
          return /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: x - barWidth / 2, y, width: barWidth, height: rainChart.bottom - y, rx: "1.5", fill: flag ? "#c77b45" : "#77a887", children: /* @__PURE__ */ jsxRuntimeExports.jsx("title", { children: `${point.year}: ${Math.round(point.precipitationMm)} mm · ${point.validMonths}/12 valid paired months${flag ? ` · potential review flag, modified z-score ${flag.modifiedZ > 0 ? "+" : ""}${flag.modifiedZ.toFixed(2)}` : ""}` }) }, point.year);
        }),
        labelIndexes.map((index) => /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: rainX(years[index].year), y: rainChart.height - 8, textAnchor: index === 0 ? "start" : index === years.length - 1 ? "end" : "middle", fill: "#89948a", fontSize: "8", children: years[index].year }, years[index].year))
      ] })
    ] }),
    precipitationReview.status === "assessed" && precipitationReview.flaggedYears.length > 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "history-review-note", role: "note", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
        "Rainfall values to review: ",
        precipitationReview.flaggedYears.map((flag) => `${flag.year} (${Math.round(flag.precipitationMm)} mm)`).join(", ")
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
        "These years are unusual against the ",
        precipitationReview.baselineStartYear,
        "–",
        precipitationReview.baselineEndYear,
        " median/MAD using an exploratory modified z-score above ±",
        precipitationReview.threshold,
        " (baseline median ",
        (_a = precipitationReview.baselineMedianMm) == null ? void 0 : _a.toFixed(1),
        " mm; MAD ",
        (_b = precipitationReview.baselineMadMm) == null ? void 0 : _b.toFixed(1),
        " mm). This flags a value for checking; it does not show that the data are wrong. The values remain in the chart and slope. Compare with a nearby station and the ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "https://power.larc.nasa.gov/docs/release-guide/", target: "_blank", rel: "noreferrer", children: "NASA POWER release guide ↗" }),
        " before interpreting the rainfall trend."
      ] })
    ] }) : precipitationReview.status === "assessed" ? /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "history-review-quiet", children: [
      "No year crossed the exploratory rainfall review threshold against the ",
      precipitationReview.baselineStartYear,
      "–",
      precipitationReview.baselineEndYear,
      " median/MAD."
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "history-review-quiet", children: [
      "Rainfall review screen unavailable: the complete ",
      precipitationReview.baselineStartYear,
      "–",
      precipitationReview.baselineEndYear,
      " baseline is not available or has zero spread."
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "history-chart-block temperature", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "history-chart-label", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Annual mean temperature" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "°C · NASA POWER MERRA-2" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("svg", { viewBox: `0 0 ${temperatureChart.width} ${temperatureChart.height}`, role: "img", "aria-label": `NASA POWER annual mean temperature from ${data.startYear} to ${data.endYear}; scale ${temperatureMin.toFixed(1)} to ${temperatureMax.toFixed(1)} degrees Celsius`, children: [
        [0, 1].map((fraction) => {
          const value = temperatureMin + (temperatureMax - temperatureMin) * fraction, y = temperatureY(value);
          return /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("line", { x1: temperatureChart.left, y1: y, x2: temperatureChart.width - temperatureChart.right, y2: y, stroke: "#e9eee7" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: temperatureChart.left - 6, y: y + 3, textAnchor: "end", fill: "#89948a", fontSize: "8", children: value.toFixed(1) })
          ] }, fraction);
        }),
        temperatureSegments.map((segment, index) => /* @__PURE__ */ jsxRuntimeExports.jsx("polyline", { points: segment.join(" "), fill: "none", stroke: "#ce8656", strokeWidth: "2", strokeLinejoin: "round", strokeLinecap: "round" }, index)),
        years.map((point) => /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: temperatureX(point.year), cy: temperatureY(point.meanTemperatureC), r: "2.2", fill: "#ce8656", children: /* @__PURE__ */ jsxRuntimeExports.jsx("title", { children: `${point.year}: ${point.meanTemperatureC.toFixed(2)} °C annual mean · ${point.validMonths}/12 valid paired months` }) }, point.year)),
        labelIndexes.map((index) => /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: temperatureX(years[index].year), y: temperatureChart.height - 5, textAnchor: index === 0 ? "start" : index === years.length - 1 ? "end" : "middle", fill: "#89948a", fontSize: "8", children: years[index].year }, years[index].year))
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "history-caveat", children: "Rain totals are reconstructed from monthly mean daily precipitation; only complete years with all 12 valid paired months are included. The rainfall flag is an exploratory screen and is not a formal error test; annual precipitation can be skewed. These gridded retrospective series are not a farm weather station or climate attribution. Slopes are descriptive linear fits, with no significance test." }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("a", { className: "history-source", href: data.sourceUrl, target: "_blank", rel: "noreferrer", children: "NASA POWER Monthly API ↗" })
  ] });
}
const cropCatalog = {
  sorghum: { label: "Sorghum", family: "Poaceae", category: "cereal", waterDemandClass: 1 },
  wheat: { label: "Winter wheat", family: "Poaceae", category: "cereal", waterDemandClass: 2 },
  pulses: { label: "Pulses", family: "Fabaceae", category: "legume", isLegume: true, waterDemandClass: 2 },
  chickpea: { label: "Chickpea", family: "Fabaceae", category: "legume", isLegume: true, waterDemandClass: 2 },
  soybean: { label: "Soybean", family: "Fabaceae", category: "legume", isLegume: true, waterDemandClass: 3 },
  cover: { label: "Winter cover crop", family: null, category: "cover", isCover: true, waterDemandClass: 1 },
  cotton: { label: "Cotton", family: "Malvaceae", category: "fiber", waterDemandClass: 4 },
  sunflower: { label: "Sunflower", family: "Asteraceae", category: "broadleaf", waterDemandClass: 3 },
  safflower: { label: "Safflower", family: "Asteraceae", category: "broadleaf", waterDemandClass: 2 },
  canola: { label: "Canola", family: "Brassicaceae", category: "broadleaf", waterDemandClass: 3 },
  barley: { label: "Barley", family: "Poaceae", category: "cereal", waterDemandClass: 2 },
  flax: { label: "Flax", family: "Linaceae", category: "broadleaf", waterDemandClass: 2 },
  maize: { label: "Maize", family: "Poaceae", category: "cereal", waterDemandClass: 4 }
};
const regionalRotationLibrary = [
  { name: "Chickpea–wheat–safflower", crops: ["chickpea", "wheat", "safflower", "wheat", "chickpea"], subtitle: "A rainfed sequence with a legume break and oilseed diversification.", tradeoff: "Karshi results combine crop sequence, no-till, and residue management; they do not isolate sequence effects. Confirm seed, markets, and sowing windows locally.", evidence: "NT2 · Karshi rainfed field trial (2019–2023)", system: "dryland" },
  { name: "Wheat–barley–wheat–flax", crops: ["wheat", "barley", "wheat", "flax", "wheat"], subtitle: "The Karshi NT1 crop-year table reports a barley and flax break in a rainfed wheat system.", tradeoff: "The paper’s abstract and methods list chickpea where its crop-year table lists barley. This provisional pathway follows the table; resolve the source discrepancy before treating it as advice. Trial results also combine no-till and residue management.", evidence: "NT1 · Karshi crop-year table; sequence discrepancy flagged (2019–2023)", system: "dryland" },
  { name: "Wheat–safflower–wheat–barley", crops: ["wheat", "safflower", "wheat", "barley", "wheat"], subtitle: "Alternating cereals with a broadleaf crop in a rainfed winter sequence.", tradeoff: "Karshi results combine crop sequence, no-till, and residue management; they do not isolate sequence effects. Confirm sowing windows and soil conditions locally.", evidence: "NT3 · Karshi rainfed field trial (2019–2023)", system: "dryland" },
  { name: "Safflower–wheat–canola", crops: ["safflower", "wheat", "canola", "wheat", "safflower"], subtitle: "Alternating winter crops add crop-family diversity across seasons.", tradeoff: "Karshi results combine crop sequence, no-till, and residue management; they do not isolate sequence effects. Confirm canola suitability, sowing window, and markets locally.", evidence: "NT4 · Karshi rainfed field trial (2019–2023)", system: "dryland" },
  { name: "Cotton–wheat–maize", crops: ["cotton", "wheat", "maize", "cotton", "wheat"], subtitle: "A locally studied irrigated cotton rotation with a summer cereal phase.", tradeoff: "The Tashkent study compared crop sequences with tillage systems, so sequence effects are not isolated. Fit residue management and water allocation locally.", evidence: "Tashkent region cotton rotation field study (2014)", system: "irrigated" },
  { name: "Cotton–wheat–soybean", crops: ["cotton", "wheat", "soybean", "cotton", "wheat"], subtitle: "An irrigated cotton system with a legume break crop.", tradeoff: "The Tashkent study compared crop sequences with tillage systems, so sequence effects are not isolated. Confirm soybean seed, timing, water budget, and market access locally.", evidence: "Tashkent region cotton rotation field study (2014)", system: "irrigated" },
  { name: "Cotton–wheat–sorghum", crops: ["cotton", "wheat", "sorghum", "cotton", "wheat"], subtitle: "An irrigated cotton sequence with a lower-demand summer cereal phase.", tradeoff: "Sorghum is lower-demand in the heuristic, not an irrigation prescription. The Tashkent study also varied tillage; validate this sequence and water plan locally.", evidence: "Tashkent region cotton rotation field study (2014)", system: "irrigated" },
  { name: "Cotton–cover crop–cotton", crops: ["cotton", "cover", "cotton", "cover", "cotton"], subtitle: "A Khorezm cotton sequence with a winter cover crop; the species is not identified in the study record.", tradeoff: "Khorezm experiments also varied bed/tillage, residue, nitrogen, and irrigation management. Confirm cover-crop species and local salinity, timing, and water needs.", evidence: "Khorezm cotton / cover-crop / cotton study (2008–2009)", system: "irrigated" }
];
const salinityResponse = {
  barley: { threshold: 8, slope: 5 },
  canola: { threshold: 11, slope: 13 },
  maize: { threshold: 1.7, slope: 12 },
  cotton: { threshold: 7.7, slope: 5.2 },
  flax: { threshold: 1.7, slope: 12 },
  sorghum: { threshold: 6.8, slope: 16 },
  soybean: { threshold: 5, slope: 20 },
  wheat: { threshold: 6, slope: 7.1 },
  sunflower: { threshold: 4.8, slope: 5 }
};
function rankPathways(input) {
  const previousFamily = { Cotton: "Malvaceae", "Winter wheat": "Poaceae", Maize: "Poaceae", Pulses: "Fabaceae" }[input.previousCrop];
  const et0Estimate = input.precipitationMinusEt0Mm === null || input.rainMatchedEt0Mm === null ? null : input.rainMatchedEt0Mm - input.precipitationMinusEt0Mm;
  const aridity = et0Estimate && et0Estimate > 0 && input.rainMatchedEt0Mm !== null ? clamp((et0Estimate - input.rainMatchedEt0Mm) / et0Estimate, 0, 1) : null;
  const ranked = regionalRotationLibrary.filter((p) => p.system === input.system).map((pathway) => {
    const sequence = pathway.crops.slice(0, input.horizon);
    const families = sequence.map((id) => cropCatalog[id].family);
    const uniqueFamilies = new Set(families.filter((family) => family !== null)).size;
    const meanDemand = sequence.reduce((sum, id) => sum + cropCatalog[id].waterDemandClass, 0) / Math.max(1, sequence.length);
    const accessAdjustment = input.water === "Reliable" ? 10 : input.water === "Moderate" ? 0 : -6;
    const demandMultiplier = aridity === null ? 3 : 5 + 7 * aridity;
    const demandPenalty = meanDemand * demandMultiplier;
    const heatPenalty = input.heatDays !== null && input.heatDays >= 45 ? meanDemand * 1.5 : 0;
    const soilPenalty = input.soil === "Sandy" ? meanDemand * 1.25 : input.soil === "Clay" ? meanDemand * 0.5 : 0;
    const waterFit = 86 + accessAdjustment - demandPenalty - heatPenalty - soilPenalty;
    const hasLegume = sequence.some((id) => cropCatalog[id].isLegume);
    const hasCover = sequence.some((id) => cropCatalog[id].isCover);
    const cropDiversity = 48 + uniqueFamilies * 10 + (hasLegume ? 8 : 0) + (hasCover ? 5 : 0);
    const adjacentFamilyRepeats = families.filter((family, index) => index > 0 && family !== null && family === families[index - 1]).length;
    const repeatsPreviousFamily = Boolean(previousFamily && families[0] && families[0] === previousFamily);
    const rotationBalance = 52 + uniqueFamilies * 8 + (hasLegume ? 6 : 0) - adjacentFamilyRepeats * 9 - (repeatsPreviousFamily ? 8 : 0);
    const values = [waterFit, cropDiversity, rotationBalance].map((value) => Math.round(clamp(value, 30, 90)));
    const signed2 = (value) => `${value < 0 ? "−" : "+"}${Math.abs(value).toFixed(1)}`;
    const climateReason = aridity === null || et0Estimate === null ? "NASA POWER rain–ET₀ deficit factor unavailable; baseline demand multiplier 3 is used." : `On ${input.etoValidDays} matched UTC days with complete ET₀ inputs, NASA POWER rain totals ${Math.round(input.rainMatchedEt0Mm)} mm vs estimated reference ET₀ ${Math.round(et0Estimate)} mm, giving a ${Math.round(aridity * 100)}% deficit factor.`;
    const climateCoverage = input.precipitationExpectedDays > 0 ? `Rain and mean temperature were paired on ${input.precipitationValidDays}/${input.precipitationExpectedDays} expected UTC days (${Math.round(input.precipitationValidDays / input.precipitationExpectedDays * 100)}% coverage). Complete ET₀ inputs were available on ${input.etoValidDays}/${input.etoCandidateDays} of those paired days; the rain–ET₀ comparison uses only those matched dates${input.etoCandidateDays > 0 && input.etoValidDays < input.etoCandidateDays * 0.8 ? " and is withheld below the 80% completeness threshold" : ""}.` : "NASA POWER daily paired-day coverage is unavailable.";
    const heatReason = input.heatDays === null ? "Heat context unavailable; heat penalty omitted." : `${input.heatDays} days ≥35°C; this rule applies a penalty at 45 days.`;
    const rawDiversity = 48 + uniqueFamilies * 10 + (hasLegume ? 8 : 0) + (hasCover ? 5 : 0);
    const rawBalance = 52 + uniqueFamilies * 8 + (hasLegume ? 6 : 0) - adjacentFamilyRepeats * 9 - (repeatsPreviousFamily ? 8 : 0);
    const scoreReasons = [
      `Water fit · base 86; water access ${signed2(accessAdjustment)}; crop-demand penalty −${demandPenalty.toFixed(1)}; heat penalty −${heatPenalty.toFixed(1)}; soil penalty −${soilPenalty.toFixed(1)}. Raw ${waterFit.toFixed(1)} → ${values[0]} (clipped to 30–90). Mean demand class ${meanDemand.toFixed(1)}/4 across ${sequence.length} phases. ${climateReason} ${heatReason}`,
      `Crop diversity · 48 base + 10 × ${uniqueFamilies} known families + ${hasLegume ? 8 : 0} legume + ${hasCover ? 5 : 0} cover = ${rawDiversity.toFixed(1)} before clipping → ${values[1]} (30–90). Unspecified cover-crop families are not guessed.`,
      `Rotation balance · 52 base + 8 × ${uniqueFamilies} known families + ${hasLegume ? 6 : 0} legume − 9 × ${adjacentFamilyRepeats} adjacent repeats − ${repeatsPreviousFamily ? 8 : 0} previous-family repeat = ${rawBalance.toFixed(1)} before clipping → ${values[2]} (30–90). ${previousFamily ? `Previous crop family: ${previousFamily}.` : "Previous crop family is not mapped, so that check is skipped."}`
    ];
    scoreReasons[0] = `${scoreReasons[0]} ${climateCoverage}`;
    const salinityObservations = input.salinityECe === null ? [] : sequence.flatMap((id) => {
      const response = salinityResponse[id];
      return response ? [Math.min(100, response.slope * Math.max(0, input.salinityECe - response.threshold))] : [];
    });
    const salinityFit = salinityObservations.length ? {
      score: Math.round(100 - salinityObservations.reduce((sum, value) => sum + value, 0) / salinityObservations.length),
      coveragePct: Math.round(salinityObservations.length / sequence.length * 100)
    } : null;
    return { ...pathway, values, scoreReasons, salinityFit };
  });
  if (input.priority === "Manage salinity" && input.salinityECe !== null) {
    return ranked.sort((a, b) => {
      var _a, _b, _c, _d;
      return (((_a = b.salinityFit) == null ? void 0 : _a.coveragePct) ?? -1) - (((_b = a.salinityFit) == null ? void 0 : _b.coveragePct) ?? -1) || (((_c = b.salinityFit) == null ? void 0 : _c.score) ?? -1) - (((_d = a.salinityFit) == null ? void 0 : _d.score) ?? -1);
    });
  }
  const sortIndex = input.priority === "Save water" ? 0 : input.priority === "Build soil" ? 1 : 2;
  return ranked.sort((a, b) => b.values[sortIndex] - a.values[sortIndex]);
}
function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
const invalid = (value) => !Number.isFinite(value) || value <= -900;
const saturationVaporPressure = (temperature) => 0.6108 * Math.exp(17.27 * temperature / (temperature + 237.3));
function extraterrestrialRadiation(latitudeRadians, dayOfYear) {
  const inverseDistance = 1 + 0.033 * Math.cos(2 * Math.PI / 365 * dayOfYear);
  const solarDeclination = 0.409 * Math.sin(2 * Math.PI / 365 * dayOfYear - 1.39);
  const sunsetAngle = Math.acos(Math.max(-1, Math.min(1, -Math.tan(latitudeRadians) * Math.tan(solarDeclination))));
  return 24 * 60 / Math.PI * 0.082 * inverseDistance * (sunsetAngle * Math.sin(latitudeRadians) * Math.sin(solarDeclination) + Math.cos(latitudeRadians) * Math.cos(solarDeclination) * Math.sin(sunsetAngle));
}
function estimateReferenceEt0(day, latitudeDegrees, elevationMeters) {
  const values = [day.tempMean, day.tempMax, day.tempMin, day.relativeHumidity, day.wind2m, day.solarRadiation, day.surfacePressure];
  const temperaturesPlausible = [day.tempMean, day.tempMax, day.tempMin].every((value) => value >= -90 && value <= 65) && day.tempMin <= day.tempMax && day.tempMean >= day.tempMin - 1 && day.tempMean <= day.tempMax + 1;
  if (values.some(invalid) || !Number.isFinite(latitudeDegrees) || Math.abs(latitudeDegrees) > 90 || !Number.isFinite(elevationMeters) || !temperaturesPlausible || day.surfacePressure < 10 || day.surfacePressure > 120 || day.relativeHumidity < 0 || day.relativeHumidity > 100 || day.wind2m < 0 || day.solarRadiation < 0) return null;
  const dayOfYear = Math.floor((Date.UTC(Number(day.date.slice(0, 4)), Number(day.date.slice(4, 6)) - 1, Number(day.date.slice(6, 8))) - Date.UTC(Number(day.date.slice(0, 4)), 0, 0)) / 864e5);
  const t = day.tempMean, tMax = day.tempMax, tMin = day.tempMin, rh = day.relativeHumidity;
  const es = (saturationVaporPressure(tMax) + saturationVaporPressure(tMin)) / 2;
  const ea = es * rh / 100;
  const delta = 4098 * saturationVaporPressure(t) / (t + 237.3) ** 2;
  const pressure = day.surfacePressure;
  const psychrometric = 665e-6 * pressure;
  const ra = extraterrestrialRadiation(latitudeDegrees * Math.PI / 180, dayOfYear);
  const clearSky = Math.max(0.1, (0.75 + 2e-5 * elevationMeters) * ra);
  const shortwaveNet = 0.77 * day.solarRadiation;
  const cloudiness = Math.max(0.05, Math.min(1, 1.35 * day.solarRadiation / clearSky - 0.35));
  const longwaveNet = 4903e-12 * (((tMax + 273.16) ** 4 + (tMin + 273.16) ** 4) / 2) * (0.34 - 0.14 * Math.sqrt(Math.max(0, ea))) * cloudiness;
  const netRadiation = shortwaveNet - longwaveNet;
  const et0 = (0.408 * delta * netRadiation + psychrometric * (900 / (t + 273)) * day.wind2m * (es - ea)) / (delta + psychrometric * (1 + 0.34 * day.wind2m));
  return Number.isFinite(et0) ? Math.max(0, et0) : null;
}
async function fetchJsonWithTimeout(input, init = {}, timeoutMs = 15e3, timeoutMessage = "The NASA data service timed out.") {
  const controller = new AbortController();
  const callerSignal = init.signal;
  let timedOut = false;
  const timeout = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const abortFromCaller = () => controller.abort(callerSignal == null ? void 0 : callerSignal.reason);
  if (callerSignal == null ? void 0 : callerSignal.aborted) abortFromCaller();
  else callerSignal == null ? void 0 : callerSignal.addEventListener("abort", abortFromCaller, { once: true });
  try {
    const response = await fetch(input, { ...init, signal: controller.signal });
    const body = await response.json();
    return { response, body };
  } catch (error) {
    if (timedOut) throw new Error(timeoutMessage);
    throw error;
  } finally {
    clearTimeout(timeout);
    callerSignal == null ? void 0 : callerSignal.removeEventListener("abort", abortFromCaller);
  }
}
const emptyClimate = {
  rain: 0,
  temp: 0,
  dry: 0,
  longestDrySpellDays: 0,
  monthly: [],
  rootWetness: null,
  rootWetnessNormal: null,
  rootWetnessMonth: "",
  normalRain: null,
  rainReferenceDifferencePct: null,
  tempAnomaly: null,
  heatDays: null,
  vpd: null,
  gdd: 0,
  solar: null,
  etoDaily: null,
  etoMatchedRainMm: null,
  waterBalance: null,
  etoValidDays: 0,
  etoCandidateDays: 0,
  baselineAvailable: false,
  periodStart: "",
  periodEnd: "",
  validDays: 0,
  expectedDays: 0,
  dailyObservations: []
};
const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const climatologyMonthNames = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const valid = (value) => Number.isFinite(value) && value > -900;
const climateCache = /* @__PURE__ */ new Map();
const cacheTtlMs$3 = 6 * 60 * 60 * 1e3;
const maxClimateCacheEntries = 100;
function cacheClimate(key, value) {
  climateCache.delete(key);
  climateCache.set(key, { savedAt: Date.now(), value });
  while (climateCache.size > maxClimateCacheEntries) {
    const oldest = climateCache.keys().next().value;
    if (oldest === void 0) break;
    climateCache.delete(oldest);
  }
}
function coordinateIsValid(latitude, longitude) {
  return Number.isFinite(latitude) && Number.isFinite(longitude) && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;
}
function hasCompleteMonthlyNormals(normals) {
  const precipitation = normals == null ? void 0 : normals.PRECTOTCORR;
  const temperature = normals == null ? void 0 : normals.T2M;
  return Boolean(precipitation && temperature && climatologyMonthNames.every((month) => {
    const rain = precipitation[month];
    const temp = temperature[month];
    return valid(rain) && rain >= 0 && valid(temp) && temp >= -90 && temp <= 65;
  }));
}
async function fetchPowerClimate(latitude, longitude, signal) {
  var _a, _b, _c, _d;
  if (!coordinateIsValid(latitude, longitude)) throw new Error("Enter valid latitude and longitude coordinates.");
  const cacheKey = `${latitude.toFixed(6)},${longitude.toFixed(6)}`;
  const cached = climateCache.get(cacheKey);
  if (cached && Date.now() - cached.savedAt < cacheTtlMs$3) {
    climateCache.delete(cacheKey);
    climateCache.set(cacheKey, cached);
    return cached.value;
  }
  if (cached) climateCache.delete(cacheKey);
  const now = /* @__PURE__ */ new Date();
  const end = new Date(now.getFullYear(), now.getMonth(), 0);
  const start = new Date(end.getFullYear() - 1, end.getMonth() + 1, 1);
  const formatDate = (date) => `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
  const startKey = formatDate(start), endKey = formatDate(end);
  const expectedDays = Math.round((Date.UTC(end.getFullYear(), end.getMonth(), end.getDate()) - Date.UTC(start.getFullYear(), start.getMonth(), start.getDate())) / 864e5) + 1;
  const query = new URLSearchParams({ community: "AG", longitude: String(longitude), latitude: String(latitude), format: "JSON", "time-standard": "UTC" });
  const parameters = "PRECTOTCORR,T2M,T2M_MAX,T2M_MIN,RH2M,WS2M,ALLSKY_SFC_SW_DWN,PS,GWETROOT";
  const dailyUrl = `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=${parameters}&${query}&start=${formatDate(start)}&end=${formatDate(end)}`;
  const normalUrl = `https://power.larc.nasa.gov/api/temporal/climatology/point?parameters=PRECTOTCORR,T2M,GWETROOT&${query}`;
  const [dailyResult, normalResult] = await Promise.all([
    fetchJsonWithTimeout(dailyUrl, { signal }, 25e3, "NASA POWER daily data request timed out."),
    fetchJsonWithTimeout(normalUrl, { signal }, 15e3, "NASA POWER climatology request timed out.").catch(() => null)
  ]);
  const dailyResponse = dailyResult.response;
  if (!dailyResponse.ok) throw new Error("NASA POWER is temporarily unavailable.");
  const daily = dailyResult.body;
  const normal = (normalResult == null ? void 0 : normalResult.response.ok) ? normalResult.body : null;
  const series = (_a = daily.properties) == null ? void 0 : _a.parameter;
  if (!(series == null ? void 0 : series.PRECTOTCORR) || !series.T2M) throw new Error("NASA POWER returned an incomplete daily data set.");
  const precipitation = series.PRECTOTCORR, temperature = series.T2M;
  const maximum = series.T2M_MAX || {}, minimum = series.T2M_MIN || {}, humidity = series.RH2M || {}, wind = series.WS2M || {}, solar = series.ALLSKY_SFC_SW_DWN || {}, pressure = series.PS || {}, rootWetnessSeries = series.GWETROOT || {};
  const days = Object.entries(precipitation).filter(([date, rain2]) => /^\d{8}$/.test(date) && date >= startKey && date <= endKey && valid(rain2) && rain2 >= 0 && valid(temperature[date]) && temperature[date] >= -80 && temperature[date] <= 65);
  if (days.length < 300) throw new Error("NASA POWER returned too few valid days for a 12-month comparison.");
  let longestDrySpellDays = 0, currentDrySpellDays = 0, previousDayMs = null;
  for (const [date, rain2] of [...days].sort(([a], [b]) => a.localeCompare(b))) {
    const dayMs = Date.UTC(Number(date.slice(0, 4)), Number(date.slice(4, 6)) - 1, Number(date.slice(6, 8)));
    if (previousDayMs === null || dayMs !== previousDayMs + 864e5) currentDrySpellDays = 0;
    currentDrySpellDays = rain2 < 1 ? currentDrySpellDays + 1 : 0;
    longestDrySpellDays = Math.max(longestDrySpellDays, currentDrySpellDays);
    previousDayMs = dayMs;
  }
  const wetnessByMonth = /* @__PURE__ */ new Map();
  for (const [date, value] of Object.entries(rootWetnessSeries).filter(([date2, value2]) => /^\d{8}$/.test(date2) && valid(value2) && value2 >= 0 && value2 <= 1)) {
    const key = date.slice(0, 6);
    const bucket = wetnessByMonth.get(key) || { sum: 0, count: 0 };
    bucket.sum += value;
    bucket.count++;
    wetnessByMonth.set(key, bucket);
  }
  const wetnessNormals = (_c = (_b = normal == null ? void 0 : normal.properties) == null ? void 0 : _b.parameter) == null ? void 0 : _c.GWETROOT;
  const latestWetness = wetnessByMonth.get(formatDate(end).slice(0, 6));
  const latestWetnessNormal = wetnessNormals == null ? void 0 : wetnessNormals[climatologyMonthNames[end.getMonth()]];
  const rootWetness = latestWetness && latestWetness.count >= end.getDate() * 0.8 ? latestWetness.sum / latestWetness.count : null;
  const rootWetnessNormal = valid(latestWetnessNormal) && latestWetnessNormal >= 0 && latestWetnessNormal <= 1 ? latestWetnessNormal : null;
  const totalsByMonth = /* @__PURE__ */ new Map();
  for (const [date, rain2] of days) {
    const month = Number(date.slice(4, 6)) - 1;
    const bucket = totalsByMonth.get(month) || { rain: 0, days: 0, temperature: 0 };
    bucket.rain += rain2;
    bucket.days++;
    bucket.temperature += temperature[date];
    totalsByMonth.set(month, bucket);
  }
  const normals = (_d = normal == null ? void 0 : normal.properties) == null ? void 0 : _d.parameter;
  const baselineAvailable = hasCompleteMonthlyNormals(normals);
  const monthly = [...totalsByMonth].map(([month, value]) => ({
    month: monthNames[month],
    rain: Math.round(value.rain),
    normal: baselineAvailable ? Math.round(normals.PRECTOTCORR[climatologyMonthNames[month]] * value.days) : 0
  }));
  const rain = days.reduce((sum, [, value]) => sum + value, 0);
  const normalRain = baselineAvailable ? monthly.reduce((sum, value) => sum + value.normal, 0) : null;
  const validPressures = days.map(([date]) => pressure[date]).filter((value) => valid(value) && value >= 10 && value <= 120);
  const meanPressure = validPressures.reduce((sum, value) => sum + value, 0) / Math.max(1, validPressures.length);
  const inferredElevation = 44330 * (1 - Math.pow(meanPressure / 101.3, 1 / 5.255));
  const et0Rows = days.flatMap(([date, precipitationMm]) => {
    const et0Mm = estimateReferenceEt0({
      date,
      tempMean: temperature[date],
      tempMax: maximum[date],
      tempMin: minimum[date],
      relativeHumidity: humidity[date],
      wind2m: wind[date],
      solarRadiation: solar[date],
      surfacePressure: pressure[date]
    }, latitude, inferredElevation);
    return et0Mm === null ? [] : [{ precipitationMm, et0Mm }];
  });
  const etoValidDays = et0Rows.length;
  const etoCandidateDays = days.length;
  const etoCoverageSufficient = etoValidDays >= etoCandidateDays * 0.8;
  const etoDaily = etoCoverageSufficient ? et0Rows.reduce((sum, row) => sum + row.et0Mm, 0) / etoValidDays : null;
  const etoMatchedRainMm = etoCoverageSufficient ? et0Rows.reduce((sum, row) => sum + row.precipitationMm, 0) : null;
  const waterBalance = etoCoverageSufficient ? et0Rows.reduce((sum, row) => sum + row.precipitationMm - row.et0Mm, 0) : null;
  const vpdRows = days.map(([date]) => {
    const rh = humidity[date], temp = temperature[date];
    return valid(rh) && rh >= 0 && rh <= 100 ? 0.6108 * Math.exp(17.27 * temp / (temp + 237.3)) * (1 - rh / 100) : null;
  }).filter((value) => value !== null);
  const heatRows = days.map(([date]) => valid(maximum[date]) ? maximum[date] : null).filter((value) => value !== null);
  const gdd = days.reduce((sum, [date]) => {
    const max = valid(maximum[date]) ? maximum[date] : temperature[date];
    const min = valid(minimum[date]) ? minimum[date] : temperature[date];
    return sum + Math.max(0, (max + min) / 2 - 10);
  }, 0);
  const temperatureAnomaly = baselineAvailable ? [...totalsByMonth].reduce((sum, [month, value]) => sum + (value.temperature / value.days - normals.T2M[climatologyMonthNames[month]]) * value.days, 0) / days.length : null;
  const solarRows = days.map(([date]) => solar[date]).filter(valid);
  const result = {
    rain,
    temp: days.reduce((sum, [date]) => sum + temperature[date], 0) / days.length,
    dry: days.filter(([, value]) => value < 1).length,
    longestDrySpellDays,
    monthly,
    rootWetness,
    rootWetnessNormal,
    rootWetnessMonth: `${monthNames[end.getMonth()]} ${end.getFullYear()}`,
    normalRain,
    rainReferenceDifferencePct: normalRain && normalRain > 0 ? (rain - normalRain) / normalRain * 100 : null,
    tempAnomaly: temperatureAnomaly,
    heatDays: heatRows.length >= days.length * 0.8 ? heatRows.filter((value) => value >= 35).length : null,
    vpd: vpdRows.length >= days.length * 0.8 ? vpdRows.reduce((sum, value) => sum + value, 0) / vpdRows.length : null,
    gdd,
    solar: solarRows.length >= days.length * 0.8 ? solarRows.reduce((sum, value) => sum + Math.max(0, value), 0) / solarRows.length : null,
    etoDaily,
    etoMatchedRainMm,
    waterBalance,
    etoValidDays,
    etoCandidateDays,
    baselineAvailable,
    periodStart: startKey,
    periodEnd: endKey,
    validDays: days.length,
    expectedDays,
    dailyObservations: days.filter(([date, precipitationMm]) => /^\d{8}$/.test(date) && precipitationMm >= 0 && temperature[date] >= -80 && temperature[date] <= 65).map(([date, precipitationMm]) => ({
      date: `${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6, 8)}`,
      precipitationMm,
      meanTemperatureC: temperature[date]
    }))
  };
  cacheClimate(cacheKey, result);
  return result;
}
function isAnnualValue(value) {
  if (!value || typeof value !== "object") return false;
  const point = value;
  return Number.isInteger(point.year) && point.year >= 1981 && point.year <= (/* @__PURE__ */ new Date()).getUTCFullYear() - 1 && typeof point.precipitationMm === "number" && Number.isFinite(point.precipitationMm) && point.precipitationMm >= 0 && point.precipitationMm <= 2e4 && typeof point.meanTemperatureC === "number" && Number.isFinite(point.meanTemperatureC) && point.meanTemperatureC >= -90 && point.meanTemperatureC <= 65 && point.validMonths === 12;
}
function isPrecipitationReview(value, years) {
  if (!value || typeof value !== "object") return false;
  const review = value;
  const validStatus = review.status === "assessed" || review.status === "insufficient-baseline" || review.status === "zero-spread";
  const validNullableNumber = (candidate) => candidate === null || typeof candidate === "number" && Number.isFinite(candidate);
  const flaggedYears = Array.isArray(review.flaggedYears) ? review.flaggedYears : [];
  const validFlags = flaggedYears.every((flag) => {
    if (!flag || typeof flag !== "object") return false;
    const item = flag;
    const annual = years.find((point) => point.year === item.year);
    return Number.isInteger(item.year) && !!annual && typeof item.precipitationMm === "number" && item.precipitationMm === annual.precipitationMm && typeof item.modifiedZ === "number" && Number.isFinite(item.modifiedZ) && Math.abs(item.modifiedZ) > 3.5 && (item.direction === "high" || item.direction === "low");
  });
  return validStatus && Number.isInteger(review.baselineStartYear) && Number.isInteger(review.baselineEndYear) && Number.isInteger(review.baselineYearCount) && Number.isInteger(review.expectedBaselineYears) && validNullableNumber(review.baselineMedianMm) && validNullableNumber(review.baselineMadMm) && typeof review.threshold === "number" && review.threshold === 3.5 && typeof review.method === "string" && validFlags && (review.status === "assessed" && review.baselineYearCount === review.expectedBaselineYears && typeof review.baselineMedianMm === "number" && typeof review.baselineMadMm === "number" && review.baselineMadMm > 0 || review.status !== "assessed" && flaggedYears.length === 0);
}
async function fetchPowerClimateHistory(latitude, longitude, signal) {
  var _a, _b;
  if (!Number.isFinite(latitude) || Math.abs(latitude) > 90 || !Number.isFinite(longitude) || Math.abs(longitude) > 180) {
    throw new Error("Enter valid latitude and longitude before loading climate history.");
  }
  const query = new URLSearchParams({ latitude: String(latitude), longitude: String(longitude) });
  const { response, body } = await fetchJsonWithTimeout(
    `/api/power-climate-history?${query}`,
    { signal, cache: "no-store" },
    3e4,
    "NASA POWER climate-history request timed out."
  );
  if (!response.ok) {
    const error = body && typeof body === "object" && "error" in body && typeof body.error === "string" ? body.error : "";
    throw new Error(error || "NASA POWER climate history is unavailable.");
  }
  if (!body || typeof body !== "object") throw new Error("NASA POWER returned an invalid climate history.");
  const result = body;
  const years = Array.isArray(result.years) ? result.years : [];
  if (result.available !== true || years.length < 10 || !years.every(isAnnualValue) || !Number.isInteger(result.startYear) || !Number.isInteger(result.endYear) || result.startYear > result.endYear || ((_a = years[0]) == null ? void 0 : _a.year) !== result.startYear || ((_b = years.at(-1)) == null ? void 0 : _b.year) !== result.endYear || typeof result.annualRainfallTrendMmPerYear !== "number" || !Number.isFinite(result.annualRainfallTrendMmPerYear) || typeof result.annualTemperatureTrendCPerDecade !== "number" || !Number.isFinite(result.annualTemperatureTrendCPerDecade) || !isPrecipitationReview(result.precipitationReview, years) || result.source !== "NASA POWER Agroclimatology Monthly API" || typeof result.sourceUrl !== "string" || typeof result.precipitationMethod !== "string" || typeof result.temperatureMethod !== "string" || typeof result.interpretation !== "string") {
    throw new Error("NASA POWER returned an invalid climate-history summary.");
  }
  if (years.some((point, index) => index > 0 && point.year <= years[index - 1].year)) {
    throw new Error("NASA POWER returned unordered climate-history years.");
  }
  return result;
}
const TASHKENT_POWER_SNAPSHOT_DATE = "2026-09-29";
const tashkentPowerArchive = {
  available: true,
  startYear: 2001,
  endYear: 2025,
  years: [
    [2001, 330.7, 14.69],
    [2002, 461.7, 14.63],
    [2003, 549.4, 13.87],
    [2004, 408.2, 14.96],
    [2005, 386.5, 14.49],
    [2006, 400.3, 14.69],
    [2007, 395.4, 14.47],
    [2008, 309.8, 14.17],
    [2009, 508.2, 13.95],
    [2010, 430.3, 14.99],
    [2011, 459.2, 13.8],
    [2012, 344, 13.41],
    [2013, 356.2, 14.81],
    [2014, 271, 13.94],
    [2015, 479.8, 14.55],
    [2016, 481.4, 15.28],
    [2017, 451.6, 14.32],
    [2018, 387.1, 14.25],
    [2019, 388.6, 14.71],
    [2020, 443.3, 13.52],
    [2021, 348.5, 14.61],
    [2022, 571.1, 14.91],
    [2023, 387.8, 15.05],
    [2024, 484.1, 14.16],
    [2025, 333, 15.75]
  ].map(([year, precipitationMm, meanTemperatureC]) => ({ year, precipitationMm, meanTemperatureC, validMonths: 12 })),
  annualRainfallTrendMmPerYear: 0.28,
  annualTemperatureTrendCPerDecade: 0.138,
  precipitationReview: {
    status: "assessed",
    baselineStartYear: 2001,
    baselineEndYear: 2020,
    baselineYearCount: 20,
    expectedBaselineYears: 20,
    baselineMedianMm: 404.3,
    baselineMadMm: 51.5,
    threshold: 3.5,
    method: "Exploratory modified z-score: 0.6745 x (annual total - baseline median) / baseline MAD; absolute scores above 3.5 are potential review flags.",
    flaggedYears: []
  },
  source: "NASA POWER Agroclimatology Monthly API",
  sourceUrl: "https://power.larc.nasa.gov/docs/services/api/temporal/monthly/",
  precipitationMethod: "Monthly mean daily PRECTOTCORR multiplied by calendar days and summed by year.",
  temperatureMethod: "Monthly T2M values weighted by calendar days; annual records require all 12 valid paired months.",
  interpretation: "Retrospective gridded climate context. Linear slopes are descriptive ordinary-least-squares fits only; they are not significance tests, climate attribution, forecasts, or crop-impact estimates."
};
function getTashkentPowerArchiveSnapshot(latitude, longitude) {
  if (latitude.toFixed(6) !== "41.300000" || longitude.toFixed(6) !== "69.240000") return null;
  return tashkentPowerArchive;
}
function parseCoordinate(value, maximum) {
  if (!value.trim()) return null;
  const coordinate = Number(value);
  return Number.isFinite(coordinate) && Math.abs(coordinate) <= maximum ? coordinate : null;
}
function parseCoordinates(latitude, longitude) {
  const parsedLatitude = parseCoordinate(latitude, 90);
  const parsedLongitude = parseCoordinate(longitude, 180);
  return parsedLatitude === null || parsedLongitude === null ? null : { latitude: parsedLatitude, longitude: parsedLongitude };
}
const eventCache = /* @__PURE__ */ new Map();
const eventCacheTtlMs = 10 * 6e4;
async function fetchRegionalEvents(latitude, longitude, signal) {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    throw new Error("Enter valid coordinates before loading regional events.");
  }
  const latitudeSpan = 1;
  const longitudeSpan = Math.min(2, 1 / Math.max(0.25, Math.cos(latitude * Math.PI / 180)));
  const bounds = [
    Math.max(-180, longitude - longitudeSpan),
    Math.min(90, latitude + latitudeSpan),
    Math.min(180, longitude + longitudeSpan),
    Math.max(-90, latitude - latitudeSpan)
  ].join(",");
  const key = bounds.split(",").map((value) => Number(value).toFixed(3)).join(",");
  const cached = eventCache.get(key);
  if (cached && Date.now() - cached.savedAt < eventCacheTtlMs) {
    eventCache.delete(key);
    eventCache.set(key, cached);
    return cached.events;
  }
  if (cached) eventCache.delete(key);
  const query = new URLSearchParams({
    status: "open",
    days: "30",
    limit: "100",
    category: "wildfires,severeStorms,drought,floods",
    bbox: bounds
  });
  const { response, body: responseBody } = await fetchJsonWithTimeout(`https://eonet.gsfc.nasa.gov/api/v3/events?${query}`, { signal }, 12e3, "NASA EONET request timed out.");
  if (!response.ok) throw new Error("NASA EONET is temporarily unavailable.");
  const body = responseBody;
  if (!Array.isArray(body.events)) throw new Error("NASA EONET returned an incomplete event list.");
  const events = body.events.slice(0, 4).flatMap((value) => {
    var _a;
    if (!value || typeof value !== "object") return [];
    const event = value;
    if (typeof event.id !== "string" || typeof event.title !== "string") return [];
    const categories = Array.isArray(event.categories) ? event.categories : [];
    const category = (_a = categories.find((item) => item && typeof item.title === "string")) == null ? void 0 : _a.title;
    return [{ id: event.id, title: event.title, category: typeof category === "string" ? category : "Natural event" }];
  });
  eventCache.set(key, { savedAt: Date.now(), events });
  while (eventCache.size > 50) {
    const oldest = eventCache.keys().next().value;
    if (oldest === void 0) break;
    eventCache.delete(oldest);
  }
  return events;
}
async function fetchSmapAnalysisUpdate(signal) {
  var _a, _b;
  const query = new URLSearchParams({ short_name: "SPL4SMAU", page_size: "1" });
  const { response, body: responseBody } = await fetchJsonWithTimeout(`https://cmr.earthdata.nasa.gov/search/collections.json?${query}`, { signal }, 12e3, "NASA CMR metadata request timed out.");
  if (!response.ok) throw new Error("NASA CMR metadata is temporarily unavailable.");
  const body = responseBody;
  const entry = (_b = (_a = body.feed) == null ? void 0 : _a.entry) == null ? void 0 : _b[0];
  if (!entry || typeof entry.id !== "string" || typeof entry.version_id !== "string" || typeof entry.title !== "string") return null;
  return { id: entry.id, version: entry.version_id, title: entry.title };
}
const validIndex = (value) => typeof value === "number" && Number.isFinite(value) && value >= -1 && value <= 1;
const validDate = (value) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
const validScene = (value) => typeof value === "string" && /^HLS\.[SL]30\.[A-Z0-9]{6}\.\d{7}T\d{6}\.v2$/.test(value);
function validCounts(body) {
  const counts = [body.searchedScenes, body.failedScenes, body.noValidPixelScenes, body.failedCatalogs];
  if (!counts.every((value) => typeof value === "number" && Number.isInteger(value) && value >= 0)) return false;
  const [searched, failed, noValid, catalogFailures] = counts;
  const validObservations = body.available === true && Array.isArray(body.observations) ? body.observations.length : 0;
  return searched <= 4 && failed <= searched && noValid <= searched && failed + noValid + validObservations === searched && catalogFailures <= 2;
}
async function fetchHlsPointSample(latitude, longitude, signal) {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    throw new Error("Enter valid coordinates before sampling NASA HLS.");
  }
  const query = new URLSearchParams({ latitude: String(latitude), longitude: String(longitude) });
  const response = await fetch(`/api/hls-sample?${query}`, { signal });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || "NASA HLS point sampling is unavailable.");
  if (body.available === false && (body.reason === "no-scenes" || body.reason === "no-clear-pixel" || body.reason === "sampling-incomplete") && validCounts(body) && typeof body.source === "string" && Array.isArray(body.observations) && body.observations.length === 0) return body;
  if (body.available !== true || !validIndex(body.ndvi) || !validIndex(body.ndmi) || !validDate(body.observedAt) || typeof body.cloudCoverPct !== "number" || !Number.isFinite(body.cloudCoverPct) || body.cloudCoverPct < 0 || body.cloudCoverPct > 100 || !validScene(body.scene) || body.resolutionMeters !== 30 || !validCounts(body) || !Array.isArray(body.observations) || body.observations.length > 4 || body.observations.some((item) => !item || !validIndex(item.ndvi) || !validIndex(item.ndmi) || !validDate(item.observedAt) || typeof item.cloudCoverPct !== "number" || !Number.isFinite(item.cloudCoverPct) || item.cloudCoverPct < 0 || item.cloudCoverPct > 100 || !validScene(item.scene))) {
    throw new Error("NASA HLS returned an invalid point sample.");
  }
  return body;
}
const TASHKENT_HLS_SNAPSHOT_VERIFIED_ON = "2026-09-29";
const tashkentHlsArchive = {
  available: true,
  ndvi: 0.536296,
  ndmi: 0.243368,
  observedAt: "2026-06-10",
  cloudCoverPct: 50,
  scene: "HLS.L30.T42TWL.2026161T060347.v2",
  observations: [
    { ndvi: 0.666825, ndmi: 0.291176, observedAt: "2026-05-25", cloudCoverPct: 32, scene: "HLS.L30.T42TWL.2026145T060347.v2" },
    { ndvi: 0.536296, ndmi: 0.243368, observedAt: "2026-06-10", cloudCoverPct: 50, scene: "HLS.L30.T42TWL.2026161T060347.v2" }
  ],
  searchedScenes: 4,
  failedScenes: 0,
  noValidPixelScenes: 2,
  failedCatalogs: 0,
  source: "NASA LP DAAC HLS v2 Landsat L30 cloud-screened NDVI with NDMI derived from the same scene",
  resolutionMeters: 30
};
function getTashkentHlsArchiveSnapshot(latitude, longitude) {
  if (latitude.toFixed(6) !== "41.300000" || longitude.toFixed(6) !== "69.240000") return null;
  return { ...tashkentHlsArchive, observations: tashkentHlsArchive.observations.map((item) => ({ ...item })) };
}
const cmr = "https://cmr.earthdata.nasa.gov/search/granules.json";
const services = {
  L30: "https://gis.earthdata.nasa.gov/portal/rest/services/nasa_lp_daac/HLSL30_v2_Service/ImageServer",
  S30: "https://gis.earthdata.nasa.gov/portal/rest/services/nasa_lp_daac/HLSS30_v2_Service/ImageServer"
};
const cache = /* @__PURE__ */ new Map();
const cacheTtlMs$2 = 15 * 6e4;
async function fetchHlsCatalog(latitude, longitude, signal) {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    throw new Error("Enter valid coordinates before checking NASA HLS catalog availability.");
  }
  const cacheKey = `${latitude.toFixed(4)},${longitude.toFixed(4)}`;
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.savedAt < cacheTtlMs$2) {
    cache.delete(cacheKey);
    cache.set(cacheKey, cached);
    return cached.value;
  }
  if (cached) cache.delete(cacheKey);
  const queryLatestScene = async (sensor) => {
    var _a, _b;
    const query = new URLSearchParams({
      short_name: sensor === "L30" ? "HLSL30" : "HLSS30",
      version: "2.0",
      point: `${longitude},${latitude}`,
      temporal: `${new Date(Date.now() - 365 * 24 * 60 * 6e4).toISOString()},`,
      sort_key: "-start_date",
      page_size: "1"
    });
    const { response, body } = await fetchJsonWithTimeout(`${cmr}?${query}`, { signal }, 12e3, "NASA CMR HLS catalog timed out.");
    if (!response.ok) throw new Error(`NASA CMR ${sensor} catalog returned ${response.status}.`);
    const entry = (_b = (_a = body.feed) == null ? void 0 : _a.entry) == null ? void 0 : _b[0];
    if (!entry) return null;
    if (typeof entry.id !== "string" || !/^G\d+-LPCLOUD$/.test(entry.id) || typeof entry.title !== "string" || !new RegExp(`^HLS\\.${sensor}\\.T[A-Z0-9]{5}\\.\\d{7}T\\d{6}\\.v2\\.0$`).test(entry.title) || typeof entry.time_start !== "string" || !Number.isFinite(Date.parse(entry.time_start))) return null;
    const observedTime = Date.parse(entry.time_start);
    const updatedTime = typeof entry.updated === "string" ? Date.parse(entry.updated) : Number.NaN;
    const tileId = entry.title.split(".")[2].slice(1);
    return {
      title: entry.title,
      conceptId: entry.id,
      observedAt: new Date(observedTime).toISOString().slice(0, 10),
      updatedAt: Number.isFinite(updatedTime) ? new Date(updatedTime).toISOString().slice(0, 10) : null,
      sensor,
      tileId
    };
  };
  const queryImageServiceLatest = async (sensor) => {
    var _a, _b;
    const { response, body } = await fetchJsonWithTimeout(`${services[sensor]}?f=json`, { signal }, 12e3, "NASA HLS ImageServer metadata timed out.");
    if (!response.ok) throw new Error(`NASA HLS ${sensor} ImageServer returned ${response.status}.`);
    const end = (_b = (_a = body.timeInfo) == null ? void 0 : _a.timeExtent) == null ? void 0 : _b[1];
    if (typeof end !== "number" || !Number.isFinite(end) || end <= 0) return null;
    return new Date(end).toISOString().slice(0, 10);
  };
  const [l30, s30, l30Service, s30Service] = await Promise.allSettled([
    queryLatestScene("L30"),
    queryLatestScene("S30"),
    queryImageServiceLatest("L30"),
    queryImageServiceLatest("S30")
  ]);
  const cmrSuccesses = [l30, s30].filter((result) => result.status === "fulfilled").length;
  if (!cmrSuccesses) throw new Error("NASA CMR HLS catalogs are temporarily unavailable.");
  const value = {
    scenes: [
      ...l30.status === "fulfilled" && l30.value ? [l30.value] : [],
      ...s30.status === "fulfilled" && s30.value ? [s30.value] : []
    ].sort((a, b) => b.observedAt.localeCompare(a.observedAt)),
    imageServerLatest: {
      L30: l30Service.status === "fulfilled" ? l30Service.value : null,
      S30: s30Service.status === "fulfilled" ? s30Service.value : null
    },
    partial: cmrSuccesses < 2 || l30Service.status === "rejected" || s30Service.status === "rejected"
  };
  cache.set(cacheKey, { savedAt: Date.now(), value });
  while (cache.size > 100) cache.delete(cache.keys().next().value);
  return value;
}
const maxRingPositions = 251;
const maxBoundaryDiameterKm = 20;
const maxSamplePoints = 12;
const scenePattern = /^HLS\.[SL]30\.[A-Z0-9]{6}\.\d{7}T\d{6}\.v2$/;
function isPosition(value) {
  return Array.isArray(value) && value.length >= 2 && Number.isFinite(value[0]) && Number.isFinite(value[1]) && value[0] >= -180 && value[0] <= 180 && value[1] >= -90 && value[1] <= 90;
}
function samePosition(a, b) {
  return a[0] === b[0] && a[1] === b[1];
}
function orientation(a, b, c) {
  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}
function segmentsIntersect(a, b, c, d) {
  const abC = orientation(a, b, c), abD = orientation(a, b, d);
  const cdA = orientation(c, d, a), cdB = orientation(c, d, b);
  return abC * abD < 0 && cdA * cdB < 0;
}
function validateRing(value) {
  if (!Array.isArray(value) || value.length < 4 || value.length > maxRingPositions || !value.every(isPosition)) {
    throw new Error("Each GeoJSON boundary ring must contain valid WGS 84 [longitude, latitude] positions.");
  }
  const ring = value.map(([longitude, latitude]) => [longitude, latitude]);
  if (!samePosition(ring[0], ring.at(-1))) throw new Error("Close each GeoJSON ring by repeating its first coordinate at the end.");
  if (new Set(ring.slice(0, -1).map((position) => position.join(","))).size < 3) throw new Error("A field boundary needs at least three distinct corners.");
  const open = ring.slice(0, -1);
  for (let i = 0; i < open.length; i++) {
    const nextI = (i + 1) % open.length;
    for (let j = i + 1; j < open.length; j++) {
      const nextJ = (j + 1) % open.length;
      if (i === j || nextI === j || nextJ === i) continue;
      if (segmentsIntersect(open[i], open[nextI], open[j], open[nextJ])) throw new Error("Self-intersecting field boundaries are not supported.");
    }
  }
  return ring;
}
function pointInRing(point, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    const crosses = yi > point[1] !== yj > point[1] && point[0] < (xj - xi) * (point[1] - yi) / (yj - yi) + xi;
    if (crosses) inside = !inside;
  }
  return inside;
}
function insideBoundary(point, rings) {
  return pointInRing(point, rings[0]) && !rings.slice(1).some((hole) => pointInRing(point, hole));
}
function checkBoundarySize(rings) {
  const positions = rings[0];
  const longitudes = positions.map((position) => position[0]);
  const latitudes = positions.map((position) => position[1]);
  const meanLatitude = latitudes.reduce((total, latitude) => total + latitude, 0) / latitudes.length;
  const widthKm = (Math.max(...longitudes) - Math.min(...longitudes)) * 111.32 * Math.cos(meanLatitude * Math.PI / 180);
  const heightKm = (Math.max(...latitudes) - Math.min(...latitudes)) * 111.32;
  if (!Number.isFinite(widthKm) || !Number.isFinite(heightKm) || Math.hypot(widthKm, heightKm) > maxBoundaryDiameterKm) {
    throw new Error(`For this demo, keep one field boundary within about ${maxBoundaryDiameterKm} km across.`);
  }
}
function getGeometry(value) {
  if (!value || typeof value !== "object") throw new Error("Choose a GeoJSON Polygon or Feature containing one Polygon.");
  const record = value;
  if (record.type === "Feature") return getGeometry(record.geometry);
  if (record.type === "FeatureCollection") {
    const features = record.features;
    if (!Array.isArray(features) || features.length !== 1) throw new Error("Import one field Polygon at a time.");
    return getGeometry(features[0]);
  }
  if (record.type !== "Polygon") throw new Error("Only one GeoJSON Polygon is supported; MultiPolygon and other geometries need to be split first.");
  return record;
}
function parseFieldBoundaryGeoJSON(text) {
  if (text.length > 1e6) throw new Error("The GeoJSON file must be smaller than 1 MB.");
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("The selected file is not valid GeoJSON.");
  }
  const geometry = getGeometry(parsed);
  if (!Array.isArray(geometry.coordinates) || geometry.coordinates.length < 1 || geometry.coordinates.length > 6) {
    throw new Error("This Polygon must have one outside ring and no more than five interior holes.");
  }
  const rings = geometry.coordinates.map(validateRing);
  checkBoundarySize(rings);
  return rings;
}
function validateDrawnBoundary(positions) {
  const open = positions.length > 1 && samePosition(positions[0], positions.at(-1)) ? positions.slice(0, -1) : positions;
  const ring = validateRing([...open, open[0]]);
  const boundary = [ring];
  checkBoundarySize(boundary);
  return boundary;
}
function samplePointsInsideBoundary(rings) {
  checkBoundarySize(rings);
  const outside = rings[0];
  const longitudes = outside.map((position) => position[0]);
  const latitudes = outside.map((position) => position[1]);
  const minLon = Math.min(...longitudes), maxLon = Math.max(...longitudes);
  const minLat = Math.min(...latitudes), maxLat = Math.max(...latitudes);
  const meanLatitude = (minLat + maxLat) / 2;
  const widthKm = Math.max(0.05, (maxLon - minLon) * 111.32 * Math.cos(meanLatitude * Math.PI / 180));
  const heightKm = Math.max(0.05, (maxLat - minLat) * 111.32);
  const cols = Math.min(96, Math.max(12, Math.ceil(36 * Math.sqrt(widthKm / heightKm))));
  const rows = Math.min(96, Math.max(12, Math.ceil(36 * Math.sqrt(heightKm / widthKm))));
  const candidates = [];
  for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
    const point = [minLon + (col + 0.5) / cols * (maxLon - minLon), minLat + (row + 0.5) / rows * (maxLat - minLat)];
    if (insideBoundary(point, rings)) candidates.push(point);
  }
  if (candidates.length < 3) throw new Error("The field is too small or narrow to place three distinct HLS sample sites. Edit the boundary or import a larger GeoJSON Polygon.");
  const selected = [];
  let next = candidates.reduce((best, point) => Math.hypot(point[0] - (minLon + maxLon) / 2, point[1] - (minLat + maxLat) / 2) < Math.hypot(best[0] - (minLon + maxLon) / 2, best[1] - (minLat + maxLat) / 2) ? point : best);
  selected.push(next);
  while (selected.length < Math.min(maxSamplePoints, candidates.length)) {
    let farthest = candidates[0], farthestDistance = -1;
    for (const point of candidates) {
      const distance = Math.min(...selected.map((chosen) => {
        const dx = (point[0] - chosen[0]) * Math.cos(meanLatitude * Math.PI / 180);
        const dy = point[1] - chosen[1];
        return dx * dx + dy * dy;
      }));
      if (distance > farthestDistance) {
        farthest = point;
        farthestDistance = distance;
      }
    }
    if (selected.includes(farthest)) break;
    selected.push(farthest);
  }
  return selected.map(([longitude, latitude]) => ({ longitude: Number(longitude.toFixed(6)), latitude: Number(latitude.toFixed(6)) }));
}
function isRange(value) {
  if (!value || typeof value !== "object") return false;
  const range = value;
  const numbers = [range.minimum, range.lowerQuartile, range.median, range.upperQuartile, range.maximum];
  if (!numbers.every((item) => typeof item === "number" && Number.isFinite(item) && item >= -1 && item <= 1)) return false;
  return numbers[0] <= numbers[1] && numbers[0] <= numbers[1] && numbers[1] <= numbers[2] && numbers[2] <= numbers[3] && numbers[3] <= numbers[4];
}
function validateResponse(value) {
  if (!value || typeof value !== "object") throw new Error("NASA HLS returned an invalid field sample.");
  const body = value;
  if (body.available === false) {
    const noObservations = Array.isArray(body.observations) && body.observations.length === 0;
    const counts = [body.searchedScenes, body.failedScenes, body.noValidPixelScenes, body.failedCatalogs];
    const validCounts2 = counts.every((count) => typeof count === "number" && Number.isInteger(count) && count >= 0);
    const [searched = -1, failed = -1, noValid = -1, catalogFailures = -1] = counts;
    if ((body.reason === "no-scenes" || body.reason === "no-clear-pixel" || body.reason === "sampling-incomplete") && noObservations && validCounts2 && typeof body.sampleCount === "number" && body.sampleCount >= 3 && body.sampleCount <= maxSamplePoints && typeof body.source === "string" && searched <= 8 && failed <= searched && noValid <= searched && failed + noValid === searched && catalogFailures <= 2) return body;
    throw new Error("NASA HLS returned an invalid field sample.");
  }
  if (body.available !== true || typeof body.sampleCount !== "number" || body.sampleCount < 3 || body.sampleCount > maxSamplePoints || typeof body.searchedScenes !== "number" || !Number.isInteger(body.searchedScenes) || body.searchedScenes < 1 || body.searchedScenes > 24 || typeof body.failedScenes !== "number" || !Number.isInteger(body.failedScenes) || body.failedScenes < 0 || body.failedScenes > body.searchedScenes || typeof body.noValidPixelScenes !== "number" || !Number.isInteger(body.noValidPixelScenes) || body.noValidPixelScenes < 0 || body.noValidPixelScenes > body.searchedScenes || body.failedScenes + body.noValidPixelScenes + (Array.isArray(body.observations) ? body.observations.length : 0) !== body.searchedScenes || typeof body.failedCatalogs !== "number" || !Number.isInteger(body.failedCatalogs) || body.failedCatalogs < 0 || body.failedCatalogs > 2 || body.resolutionMeters !== 30 || typeof body.source !== "string" || !Array.isArray(body.observations) || body.observations.length > 24) {
    throw new Error("NASA HLS returned an invalid field sample.");
  }
  for (const item of body.observations) {
    if (!item || typeof item !== "object") throw new Error("NASA HLS returned an invalid field observation.");
    const observation = item;
    if (typeof observation.scene !== "string" || !scenePattern.test(observation.scene) || typeof observation.observedAt !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(observation.observedAt) || typeof observation.cloudCoverPct !== "number" || observation.cloudCoverPct < 0 || observation.cloudCoverPct > 100 || observation.requestedSamples !== body.sampleCount || typeof observation.validSamples !== "number" || observation.validSamples < 1 || observation.validSamples > observation.requestedSamples || !Array.isArray(observation.samples) || observation.samples.length !== observation.requestedSamples || !isRange(observation.ndvi) || !isRange(observation.ndmi)) throw new Error("NASA HLS returned an invalid field observation.");
    const siteNumbers = /* @__PURE__ */ new Set();
    let pairedCount = 0;
    for (const site of observation.samples) {
      if (!site || typeof site !== "object") throw new Error("NASA HLS returned an invalid field sample site.");
      const sample = site;
      const siteNumber = sample.siteNumber;
      const ndvi = sample.ndvi, ndmi = sample.ndmi;
      const bothMissing = ndvi === null && ndmi === null;
      const bothValid = typeof ndvi === "number" && Number.isFinite(ndvi) && ndvi >= -1 && ndvi <= 1 && typeof ndmi === "number" && Number.isFinite(ndmi) && ndmi >= -1 && ndmi <= 1;
      if (typeof siteNumber !== "number" || !Number.isInteger(siteNumber) || siteNumber < 1 || siteNumber > observation.requestedSamples || siteNumbers.has(siteNumber) || typeof sample.latitude !== "number" || !Number.isFinite(sample.latitude) || Math.abs(sample.latitude) > 90 || typeof sample.longitude !== "number" || !Number.isFinite(sample.longitude) || Math.abs(sample.longitude) > 180 || !bothMissing && !bothValid) throw new Error("NASA HLS returned an invalid field sample site.");
      siteNumbers.add(siteNumber);
      if (bothValid) pairedCount++;
    }
    if (siteNumbers.size !== observation.requestedSamples || pairedCount !== observation.validSamples) {
      throw new Error("NASA HLS site counts do not match its paired field sample summary.");
    }
  }
  return body;
}
async function fetchHlsFieldSample(points, signal) {
  if (points.length < 3 || points.length > maxSamplePoints || points.some((point) => !Number.isFinite(point.latitude) || !Number.isFinite(point.longitude) || Math.abs(point.latitude) > 90 || Math.abs(point.longitude) > 180)) throw new Error("Provide three to twelve valid sample sites inside the field boundary.");
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 58e3);
  const abort = () => controller.abort();
  signal == null ? void 0 : signal.addEventListener("abort", abort, { once: true });
  try {
    const response = await fetch("/api/hls-field-sample", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ points }),
      signal: controller.signal
    });
    const body = await response.json();
    if (!response.ok) throw new Error(body.error || "NASA HLS field sampling is unavailable.");
    return validateResponse(body);
  } catch (error) {
    if (controller.signal.aborted && !(signal == null ? void 0 : signal.aborted)) throw new Error("NASA HLS field sampling timed out.");
    throw error;
  } finally {
    window.clearTimeout(timer);
    signal == null ? void 0 : signal.removeEventListener("abort", abort);
  }
}
async function fetchNexClimateHorizon(latitude, longitude, signal) {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    throw new Error("Enter valid coordinates before sampling NASA climate scenarios.");
  }
  const query = new URLSearchParams({ latitude: String(latitude), longitude: String(longitude) });
  const response = await fetch(`/api/nex-climate-horizon?${query}`, { signal });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || "NASA climate scenario sampling is unavailable.");
  if (typeof body.available !== "boolean" || !Array.isArray(body.scenarios) || body.scenarios.length !== 2 || body.scenarios.some((item) => !item || !["ssp245", "ssp585"].includes(item.id) || !["SSP2-4.5", "SSP5-8.5"].includes(item.label) || item.crossingYear !== null && (!Number.isInteger(item.crossingYear) || item.crossingYear < 1950 || item.crossingYear > 2150)) || body.baseline !== "1950–1979" || body.gridResolutionDegrees !== 0.25 || !body.gridCellCenter || typeof body.gridCellCenter.latitude !== "number" || typeof body.gridCellCenter.longitude !== "number" || Math.abs(body.gridCellCenter.latitude) > 90 || Math.abs(body.gridCellCenter.longitude) > 180 || !Array.isArray(body.models) || body.models.length !== 2 || body.models[0] !== "GFDL-CM4" || body.models[1] !== "GISS-E2-1-G" || typeof body.source !== "string") {
    throw new Error("NASA returned an invalid climate scenario sample.");
  }
  return body;
}
const domainsUrl = "https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/wmts.cgi";
const ndviLayer = "MODIS_Terra_NDVI_8Day";
const matrixSet = "GoogleMapsCompatible_Level9";
const latestDateCache = /* @__PURE__ */ new Map();
const latestDateTtlMs = 30 * 60 * 1e3;
function isoDate(date) {
  return date.toISOString().slice(0, 10);
}
async function fetchLatestGibsDate(layer, tileMatrixSet, signal) {
  var _a, _b;
  const key = `${layer}:${tileMatrixSet}`;
  const cached = latestDateCache.get(key);
  if (cached && Date.now() - cached.savedAt < latestDateTtlMs) return cached.date;
  if (cached) latestDateCache.delete(key);
  const end = /* @__PURE__ */ new Date();
  const start = new Date(end.getTime() - 90 * 864e5);
  const url = new URL(domainsUrl);
  url.search = `SERVICE=WMTS&REQUEST=DescribeDomains&VERSION=1.0.0&LAYER=${encodeURIComponent(layer)}&TILEMATRIXSET=${encodeURIComponent(tileMatrixSet)}&TIME=${isoDate(start)}/${isoDate(end)}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12e3);
  const abortFromCaller = () => controller.abort(signal == null ? void 0 : signal.reason);
  if (signal == null ? void 0 : signal.aborted) abortFromCaller();
  else signal == null ? void 0 : signal.addEventListener("abort", abortFromCaller, { once: true });
  try {
    const response = await fetch(url, { signal: controller.signal, headers: { Accept: "application/xml, text/xml" } });
    if (!response.ok) throw new Error(`NASA GIBS date catalog returned ${response.status}.`);
    const document2 = new DOMParser().parseFromString(await response.text(), "application/xml");
    if (document2.querySelector("parsererror")) throw new Error("NASA GIBS returned an invalid date catalog.");
    const domain = (_b = (_a = document2.getElementsByTagName("Domain").item(0)) == null ? void 0 : _a.textContent) == null ? void 0 : _b.trim();
    if (!domain) throw new Error("NASA GIBS did not list dates for this map layer.");
    const startDate = isoDate(start), endDate = isoDate(end);
    const dates = domain.split(",").flatMap((period) => {
      const values = period.trim().match(/\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z)?/g);
      if (!(values == null ? void 0 : values.length)) return [];
      const candidate = values[values.length - 1].slice(0, 10);
      return candidate >= startDate && candidate <= endDate ? [candidate] : [];
    });
    const latest = dates.sort().at(-1);
    if (!latest) throw new Error("NASA GIBS has no cataloged dates in the recent 90-day window.");
    latestDateCache.set(key, { savedAt: Date.now(), date: latest });
    while (latestDateCache.size > 32) latestDateCache.delete(latestDateCache.keys().next().value);
    return latest;
  } finally {
    clearTimeout(timeout);
    signal == null ? void 0 : signal.removeEventListener("abort", abortFromCaller);
  }
}
async function fetchNdviMonthDates(signal) {
  var _a, _b;
  const end = /* @__PURE__ */ new Date();
  end.setUTCDate(end.getUTCDate() - 10);
  const start = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() - 11, 1));
  const url = new URL(domainsUrl);
  url.search = `SERVICE=WMTS&REQUEST=DescribeDomains&VERSION=1.0.0&LAYER=${ndviLayer}&TILEMATRIXSET=${matrixSet}&TIME=${isoDate(start)}/${isoDate(end)}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12e3);
  const abortFromCaller = () => controller.abort(signal == null ? void 0 : signal.reason);
  if (signal == null ? void 0 : signal.aborted) abortFromCaller();
  else signal == null ? void 0 : signal.addEventListener("abort", abortFromCaller, { once: true });
  try {
    const response = await fetch(url, { signal: controller.signal, headers: { Accept: "application/xml, text/xml" } });
    if (!response.ok) throw new Error(`NASA GIBS date catalog returned ${response.status}.`);
    const document2 = new DOMParser().parseFromString(await response.text(), "application/xml");
    if (document2.querySelector("parsererror")) throw new Error("NASA GIBS returned an invalid date catalog.");
    const domain = (_b = (_a = document2.getElementsByTagName("Domain").item(0)) == null ? void 0 : _a.textContent) == null ? void 0 : _b.trim();
    if (!domain) throw new Error("NASA GIBS did not list dates for the MODIS NDVI layer.");
    const monthlyLatest = /* @__PURE__ */ new Map();
    for (const period of domain.split(",")) {
      const match = period.trim().match(/^(\d{4}-\d{2}-\d{2})\/(\d{4}-\d{2}-\d{2})\/P(\d+)D$/);
      if (!match) continue;
      const [, first, last, stepText] = match;
      const stepDays = Number(stepText);
      if (!stepDays || stepDays > 31) continue;
      const stop = Date.parse(`${last}T00:00:00Z`);
      for (let time = Date.parse(`${first}T00:00:00Z`); time <= stop; time += stepDays * 864e5) {
        const date = new Date(time).toISOString().slice(0, 10);
        const month = date.slice(0, 7);
        if (date > (monthlyLatest.get(month) ?? "")) monthlyLatest.set(month, date);
      }
    }
    const dates = [...monthlyLatest.values()].sort();
    if (dates.length < 2) throw new Error("NASA GIBS listed too few monthly MODIS NDVI dates.");
    return dates;
  } finally {
    clearTimeout(timeout);
    signal == null ? void 0 : signal.removeEventListener("abort", abortFromCaller);
  }
}
async function fetchSoilGridsContext(latitude, longitude, signal) {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    throw new Error("Enter valid coordinates before loading SoilGrids context.");
  }
  const query = new URLSearchParams({ latitude: String(latitude), longitude: String(longitude) });
  const response = await fetch(`/api/soilgrids-context?${query}`, { signal });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || "ISRIC SoilGrids is unavailable.");
  const valueKeys = ["phWater", "organicCarbon", "clayPct"];
  if (typeof body.available !== "boolean" || !body.values || !body.validCells || valueKeys.some((key) => body.values[key] !== null && (typeof body.values[key] !== "number" || !Number.isFinite(body.values[key]))) || valueKeys.some((key) => !Number.isInteger(body.validCells[key]) || body.validCells[key] < 0 || body.validCells[key] > 128) || body.depthCm !== "0–5" || body.pixelResolutionMeters !== 250 || body.neighborhoodRadiusMeters !== 1e3 || body.prediction !== "Q0.5 median" || body.source !== "ISRIC SoilGrids 2.0 WCS") {
    throw new Error("ISRIC returned an invalid SoilGrids neighborhood sample.");
  }
  if (body.values.phWater !== null && (body.values.phWater <= 0 || body.values.phWater > 14)) throw new Error("ISRIC returned an invalid soil pH estimate.");
  if (body.values.organicCarbon !== null && (body.values.organicCarbon <= 0 || body.values.organicCarbon > 200)) throw new Error("ISRIC returned an invalid soil organic-carbon estimate.");
  if (body.values.clayPct !== null && (body.values.clayPct <= 0 || body.values.clayPct > 100)) throw new Error("ISRIC returned an invalid clay estimate.");
  if (body.available !== valueKeys.some((key) => typeof body.values[key] === "number")) throw new Error("ISRIC returned inconsistent SoilGrids availability.");
  return body;
}
const emptyResult$1 = {
  available: false,
  observedAt: null,
  granuleId: null,
  dataUrl: null
};
const coverageCache$1 = /* @__PURE__ */ new Map();
const cacheTtlMs$1 = 15 * 6e4;
async function fetchNisarSoilMoistureCoverage(latitude, longitude, signal) {
  var _a, _b, _c, _d;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    throw new Error("Enter valid coordinates before searching the NISAR archive.");
  }
  const cacheKey = `${latitude},${longitude}`;
  const cached = coverageCache$1.get(cacheKey);
  if (cached && Date.now() - cached.savedAt < cacheTtlMs$1) {
    coverageCache$1.delete(cacheKey);
    coverageCache$1.set(cacheKey, cached);
    return cached.value;
  }
  if (cached) coverageCache$1.delete(cacheKey);
  const query = new URLSearchParams({
    short_name: "NISAR_L3_SME2_PROVISIONAL_V1",
    version: "1",
    point: `${longitude},${latitude}`,
    page_size: "1",
    sort_key: "-start_date"
  });
  const { response, body: responseBody } = await fetchJsonWithTimeout(
    `https://cmr.earthdata.nasa.gov/search/granules.json?${query}`,
    { signal },
    15e3,
    "NASA CMR NISAR search timed out."
  );
  if (!response.ok) throw new Error("NASA CMR NISAR search is temporarily unavailable.");
  const body = responseBody;
  const granule = (_b = (_a = body.feed) == null ? void 0 : _a.entry) == null ? void 0 : _b[0];
  if (!granule) return cacheResult$1(cacheKey, emptyResult$1);
  const granuleId = typeof granule.producer_granule_id === "string" ? granule.producer_granule_id : typeof granule.title === "string" ? granule.title : null;
  const observedAt = typeof granule.time_start === "string" && /^\d{4}-\d{2}-\d{2}T/.test(granule.time_start) ? granule.time_start.slice(0, 10) : null;
  const dataUrl = (_d = (_c = granule.links) == null ? void 0 : _c.find(
    (link) => link.rel === "http://esipfed.org/ns/fedsearch/1.1/data#" && typeof link.href === "string" && link.href.startsWith("https://nisar.asf.earthdatacloud.nasa.gov/NISAR/") && link.href.endsWith(".h5") && !(typeof link.title === "string" && link.title.includes("restricted"))
  )) == null ? void 0 : _d.href;
  if (!granuleId || !observedAt) return cacheResult$1(cacheKey, emptyResult$1);
  return cacheResult$1(cacheKey, { available: true, observedAt, granuleId, dataUrl: typeof dataUrl === "string" ? dataUrl : null });
}
function cacheResult$1(key, value) {
  coverageCache$1.set(key, { savedAt: Date.now(), value });
  while (coverageCache$1.size > 100) {
    const oldest = coverageCache$1.keys().next().value;
    if (oldest === void 0) break;
    coverageCache$1.delete(oldest);
  }
  return value;
}
const emptyResult = { available: false, observedAt: null, granuleId: null, version: "003" };
const coverageCache = /* @__PURE__ */ new Map();
const cacheTtlMs = 15 * 6e4;
async function fetchEcostressEsiCoverage(latitude, longitude, signal) {
  var _a, _b;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    throw new Error("Enter valid coordinates before searching the ECOSTRESS archive.");
  }
  const cacheKey = latitude.toFixed(4) + "," + longitude.toFixed(4);
  const cached = coverageCache.get(cacheKey);
  if (cached && Date.now() - cached.savedAt < cacheTtlMs) {
    coverageCache.delete(cacheKey);
    coverageCache.set(cacheKey, cached);
    return cached.value;
  }
  if (cached) coverageCache.delete(cacheKey);
  const query = new URLSearchParams({
    short_name: "ECO_L4T_ESI",
    version: "003",
    point: longitude + "," + latitude,
    page_size: "1",
    sort_key: "-start_date"
  });
  const { response, body: responseBody } = await fetchJsonWithTimeout(
    "https://cmr.earthdata.nasa.gov/search/granules.json?" + query,
    { signal },
    15e3,
    "NASA CMR ECOSTRESS search timed out."
  );
  if (!response.ok) throw new Error("NASA CMR ECOSTRESS search is temporarily unavailable.");
  const body = responseBody;
  const granule = (_b = (_a = body.feed) == null ? void 0 : _a.entry) == null ? void 0 : _b[0];
  if (!granule) return cacheResult(cacheKey, emptyResult);
  const granuleId = typeof granule.producer_granule_id === "string" && /^ECOv003_L4T_ESI_[A-Z0-9_]{20,160}$/.test(granule.producer_granule_id) ? granule.producer_granule_id : null;
  const observedAt = typeof granule.time_start === "string" && /^\d{4}-\d{2}-\d{2}T/.test(granule.time_start) ? granule.time_start.slice(0, 10) : null;
  if (!granuleId || !observedAt) return cacheResult(cacheKey, emptyResult);
  return cacheResult(cacheKey, { available: true, observedAt, granuleId, version: "003" });
}
function cacheResult(key, value) {
  coverageCache.set(key, { savedAt: Date.now(), value });
  while (coverageCache.size > 100) {
    const oldest = coverageCache.keys().next().value;
    if (oldest === void 0) break;
    coverageCache.delete(oldest);
  }
  return value;
}
function precipitationReviewSummary(history) {
  const review = history.precipitationReview;
  if (review.status !== "assessed") {
    return `The exploratory rainfall review was unavailable because the complete ${review.baselineStartYear}–${review.baselineEndYear} baseline had insufficient data or zero spread.`;
  }
  if (!review.flaggedYears.length) {
    return `No annual precipitation total crossed the exploratory modified z-score review threshold of ±${review.threshold} against the ${review.baselineStartYear}–${review.baselineEndYear} median/MAD. This is not a formal error test.`;
  }
  const flagged = review.flaggedYears.map((point) => `${point.year}: ${point.precipitationMm.toFixed(1)} mm (modified z-score ${point.modifiedZ > 0 ? "+" : ""}${point.modifiedZ.toFixed(2)})`).join("; ");
  return `Potential unusual annual precipitation values against the ${review.baselineStartYear}–${review.baselineEndYear} median/MAD: ${flagged}. This exploratory flag does not establish an error; values remain included in the chart and OLS slope. Compare with station observations and the NASA POWER release guide before interpreting the rainfall trend.`;
}
function RegionalEventsCard({ events, status }) {
  const emptyMessage = status === "loading" ? "Checking NASA EONET for nearby open events…" : status === "unavailable" ? "NASA EONET is unavailable right now; event context could not be checked." : status === "invalid-location" ? "Enter valid coordinates to check the surrounding region." : "No matching open EONET events in the surrounding region.";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "eonet-box", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Regional NASA natural-event context · past 30 days" }),
    events.length ? /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { children: events.map((event) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: event.category }),
      event.title
    ] }, event.id)) }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
      emptyMessage,
      " This is not a farm-level warning service."
    ] })
  ] });
}
function NexClimateCard({ data, status }) {
  var _a, _b;
  const moderateYear = ((_a = data == null ? void 0 : data.scenarios.find((scenario) => scenario.id === "ssp245")) == null ? void 0 : _a.crossingYear) ?? null;
  const highYear = ((_b = data == null ? void 0 : data.scenarios.find((scenario) => scenario.id === "ssp585")) == null ? void 0 : _b.crossingYear) ?? null;
  const scenarioGap = moderateYear !== null && highYear !== null ? Math.abs(moderateYear - highYear) : null;
  const gapWord = moderateYear !== null && highYear !== null && highYear < moderateYear ? "earlier" : "later";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "nex-card", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "nex-card-heading", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Climate threshold outlook" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: status === "loading" ? "Loading NASA scenario data…" : status === "unavailable" ? "NASA climate scenario data is temporarily unavailable." : status === "invalid-location" ? "Enter valid coordinates to sample this map cell." : status === "no-data" ? "No valid scenario value for this location." : `NASA NEX · 0.25° grid cell · ${(data == null ? void 0 : data.models.length) ?? 2}-model COG subset` })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "signal-status", children: status === "ready" ? "SCENARIO" : "NASA" })
    ] }),
    (data == null ? void 0 : data.available) && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "nex-scenarios", children: data.scenarios.map((scenario) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: scenario.label }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: scenario.crossingYear ?? "—" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "local 2°C threshold year" })
      ] }, scenario.id)) }),
      scenarioGap !== null && scenarioGap > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("small", { className: "nex-comparison", children: [
        "SSP5-8.5 reaches this cell threshold ",
        scenarioGap,
        " years ",
        gapWord,
        " in the COG subset."
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("small", { className: "nex-caveat", children: [
        "Year the daily mean temperature at this ~25 km cell crosses the +2°C threshold relative to ",
        data.baseline,
        ". COG subset: ",
        data.models.join(" + "),
        ", not the full 35-model archive. Cell center: ",
        data.gridCellCenter.latitude.toFixed(3),
        "°, ",
        data.gridCellCenter.longitude.toFixed(3),
        "°. Scenario context, not a farm forecast."
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { href: "https://www.nccs.nasa.gov/data-collections/nex-gddp-cmip6/", target: "_blank", rel: "noreferrer", children: [
      "NASA NEX-GDDP-CMIP6 source ",
      /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { size: 10 })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { href: "https://registry.opendata.aws/nex-gddp-cmip6/", target: "_blank", rel: "noreferrer", children: [
      "Public COG subset + model list ",
      /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { size: 10 })
    ] })
  ] });
}
function NisarCoverageCard({ data, status }) {
  const statusText = status === "loading" ? "Searching NASA CMR for a matching product footprint…" : status === "unavailable" ? "NASA CMR could not be reached; archive coverage is unavailable." : status === "invalid-location" ? "Enter valid coordinates to search the archive." : status === "no-data" ? "No matching NISAR provisional soil-moisture footprint was found for this point." : `Latest matching archive footprint · ${(data == null ? void 0 : data.observedAt) ?? "date unavailable"}`;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "nisar-card", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "nex-card-heading", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "NISAR soil-moisture archive" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: statusText })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "nisar-tag", children: "PROVISIONAL" })
    ] }),
    (data == null ? void 0 : data.available) && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "nisar-granule", children: data.granuleId }),
      data.dataUrl && /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { href: data.dataUrl, target: "_blank", rel: "noreferrer", children: [
        "Open matching granule at NASA ASF ",
        /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { size: 10 })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("small", { className: "nisar-caveat", children: "The selected coordinate is used for a NASA CMR footprint search; only archive metadata is returned. Product: 200 m pixels, typically about twice per 12 days. FieldShift has not sampled a soil-moisture value. NASA marks SME2 provisional and not yet fully calibrated; download needs a free Earthdata Login." }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { href: "https://nisar-docs.asf.alaska.edu/sme2/", target: "_blank", rel: "noreferrer", children: [
      "Product details + known limits ",
      /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { size: 10 })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { href: "https://data.nasa.gov/dataset/nisar-provisional-soil-moisture-version-1-9951e", target: "_blank", rel: "noreferrer", children: [
      "NASA dataset · DOI 10.5067/NIL3SME2-P1 ",
      /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { size: 10 })
    ] })
  ] });
}
function EcostressCoverageCard({ data, status }) {
  const age = (data == null ? void 0 : data.available) && data.observedAt ? daysSinceObservation(data.observedAt) : null;
  const statusText = status === "loading" ? "Searching NASA CMR for the latest matching 70 m tile…" : status === "unavailable" ? "NASA CMR could not be reached; ECOSTRESS archive coverage is unavailable." : status === "invalid-location" ? "Enter valid coordinates to search the ECOSTRESS archive." : status === "no-data" ? "No matching global ESI tile footprint was found for this point." : "Latest matching tile footprint · " + ((data == null ? void 0 : data.observedAt) ?? "date unavailable") + (age !== null ? " · " + age + " days old" : "");
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "nisar-card ecostress-card", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "nex-card-heading", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "NASA ECOSTRESS water-stress archive" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: statusText })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "nisar-tag", children: age !== null && age > 30 ? "ARCHIVE" : "V003" })
    ] }),
    (data == null ? void 0 : data.available) && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "nisar-granule", children: data.granuleId }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("small", { className: "nisar-caveat", children: "CMR confirms that a tile footprint intersects this point; FieldShift has not read an ESI pixel. The global product estimates instantaneous actual-to-potential ET at 70 m, not a daily mean or field diagnosis. Data download requires Earthdata Login." }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { href: "https://search.earthdata.nasa.gov/search?q=ECO_L4T_ESI", target: "_blank", rel: "noreferrer", children: [
      "Open ECOSTRESS in NASA Earthdata Search ",
      /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { size: 10 })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { href: "https://data.nasa.gov/dataset/ecostress-tiled-evaporative-stress-index-pt-jpl-instantaneous-l4-global-70-m-v003", target: "_blank", rel: "noreferrer", children: [
      "Product details · Version 3 ",
      /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { size: 10 })
    ] })
  ] });
}
function SatelliteWorkspace(props) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i;
  const [drawBoundary, setDrawBoundary] = reactExports.useState(false);
  const [draftBoundary, setDraftBoundary] = reactExports.useState([]);
  const [boundaryError, setBoundaryError] = reactExports.useState("");
  const boundaryFile = reactExports.useRef(null);
  function addBoundaryPoint(position) {
    setDraftBoundary((current) => current.length < 200 ? [...current, position] : current);
    setBoundaryError("");
  }
  function finishBoundary() {
    try {
      props.onBoundaryChange(validateDrawnBoundary(draftBoundary));
      setDraftBoundary([]);
      setDrawBoundary(false);
      setBoundaryError("");
    } catch (error) {
      setBoundaryError(error instanceof Error ? error.message : "Could not use this field boundary.");
    }
  }
  async function importBoundary(event) {
    var _a2;
    const file = (_a2 = event.currentTarget.files) == null ? void 0 : _a2[0];
    event.currentTarget.value = "";
    if (!file) return;
    try {
      const boundary = parseFieldBoundaryGeoJSON(await file.text());
      props.onBoundaryChange(boundary);
      setDrawBoundary(false);
      setDraftBoundary([]);
      setBoundaryError("");
    } catch (error) {
      setBoundaryError(error instanceof Error ? error.message : "Could not read this GeoJSON boundary.");
    }
  }
  const layers = [
    ["ndvi", "Vegetation · MODIS"],
    ["hls-s30", "Field detail · Sentinel HLS"],
    ["hls-l30", "Field detail · Landsat HLS"],
    ["smap", "Root-zone water · SMAP"],
    ["smap-uncertainty", "SMAP uncertainty"],
    ["gpm", "Rainfall · GPM"],
    ["truecolor", "True color · MODIS"],
    ["lst-day", "Surface heat · Terra"],
    ["lst-aqua-day", "Surface heat · Aqua"],
    ["fires-viirs", "Fire signals · VIIRS"]
  ];
  const plannedHlsPoints = reactExports.useMemo(() => {
    if (!props.fieldBoundary) return [];
    try {
      return samplePointsInsideBoundary(props.fieldBoundary);
    } catch {
      return [];
    }
  }, [props.fieldBoundary]);
  const hlsAge = ((_a = props.hlsPointSample) == null ? void 0 : _a.available) ? daysSinceObservation(props.hlsPointSample.observedAt) : null;
  const hlsLabel = props.hlsStatus === "archive" || hlsAge !== null && hlsAge > 30 ? "ARCHIVE" : props.hlsStatus === "partial-sample" ? "PARTIAL" : props.hlsStatus === "ready" ? "POINT" : props.hlsStatus === "loading" ? "…" : "—";
  const hlsPointMessage = ((_b = props.hlsPointSample) == null ? void 0 : _b.available) ? `${props.hlsPointSample.scene.includes(".L30.") ? "Landsat 8/9" : "Sentinel-2"} · ${props.hlsPointSample.ndvi.toFixed(3)} NDVI · ${props.hlsPointSample.ndmi.toFixed(3)} NDMI · ${props.hlsPointSample.observedAt} · ${hlsAge}d old${hlsAge !== null && hlsAge > 30 ? " · archive context" : ""}${props.hlsStatus === "archive" ? ` · snapshot verified ${TASHKENT_HLS_SNAPSHOT_VERIFIED_ON} · live refresh unavailable` : ""} · ${props.hlsPointSample.observations.length}/${props.hlsPointSample.searchedScenes} scenes had paired pixels${props.hlsPointSample.noValidPixelScenes ? ` · ${props.hlsPointSample.noValidPixelScenes} no pair` : ""}${props.hlsPointSample.failedScenes ? ` · ${props.hlsPointSample.failedScenes} scene failures` : ""}${props.hlsPointSample.failedCatalogs ? ` · ${props.hlsPointSample.failedCatalogs} sensor catalog searches failed` : ""} · ${props.hlsPointSample.cloudCoverPct}% scene cloud · ${props.hlsPointSample.resolutionMeters} m pixel` : props.hlsStatus === "loading" ? "Sampling NASA HLS at pin…" : props.hlsStatus === "sampling-incomplete" && props.hlsPointSample && !props.hlsPointSample.available ? `Sampling incomplete · ${props.hlsPointSample.searchedScenes - props.hlsPointSample.failedScenes}/${props.hlsPointSample.searchedScenes} scene requests completed · ${props.hlsPointSample.failedCatalogs} catalog failures` : props.hlsStatus === "sampling-incomplete" ? "NASA HLS sampling incomplete; retry or use the other loaded evidence." : props.hlsStatus === "no-clear-pixel" ? `${((_c = props.hlsPointSample) == null ? void 0 : _c.available) === false ? `${props.hlsPointSample.noValidPixelScenes}/${props.hlsPointSample.searchedScenes} checked scenes returned no valid paired pixel` : "No valid paired pixel in the scenes returned by NASA"}` : props.hlsStatus === "no-scenes" ? "No overlapping HLS scenes" : "Point sample unavailable";
  const mapLayerLabel = {
    ndvi: "MODIS Terra · NDVI · rolling 8-day · 250 m",
    "hls-s30": "NASA HLS · Sentinel-2 reflectance · 30 m",
    "hls-l30": "NASA HLS · Landsat reflectance · 30 m",
    smap: "SMAP L4 · root-zone soil moisture",
    "smap-uncertainty": "SMAP L4 · root-zone moisture uncertainty",
    gpm: "GPM IMERG · precipitation rate · 30 min · 0.1°",
    truecolor: "MODIS Terra · corrected reflectance",
    "lst-day": "MODIS Terra · daytime land-surface temperature · 1 km",
    "lst-aqua-day": "MODIS Aqua · daytime land-surface temperature · 1 km",
    "fires-viirs": "NOAA-21 / VIIRS · active fire + thermal anomalies · 375 m"
  };
  const rainfallTakeaway = props.climate.rainReferenceDifferencePct === null ? "The NASA POWER rainfall reference is unavailable, so no recent-to-reference comparison is shown." : `Recent daily GPM IMERG rainfall is ${Math.abs(props.climate.rainReferenceDifferencePct).toFixed(0)}% ${props.climate.rainReferenceDifferencePct < 0 ? "below" : "above"} the 2001–2020 NASA POWER MERRA-2 climatology reference. These products use different grids; treat the contrast as context, not a same-product anomaly or crop recommendation.`;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "orbit-panel panel", id: "satellite", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "orbit-head", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "step-label", children: [
          "04 ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "NASA EARTH OBSERVATIONS" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: "See the field region from orbit" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: "Compare climate, vegetation, surface heat, rainfall, fire signals, and soil-moisture context; zoom in on NASA 30 m HLS imagery." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "orbit-source", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "live-dot on" }),
        " NASA GIBS · RECENT IMAGERY"
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "orbit-grid", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "map-column", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "map-tools", children: [
          layers.map(([id, label]) => /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "map-chip " + (props.mapLayer === id ? "active" : ""), onClick: () => props.setMapLayer(id), children: label }, id)),
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "map-pick-button " + (props.mapPickMode ? "active" : ""), "aria-pressed": props.mapPickMode, onClick: () => {
            setDrawBoundary(false);
            props.setMapPickMode((value) => !value);
          }, disabled: !props.fieldCoordinates, children: props.mapPickMode ? "Click map to select…" : "Pick field on map" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "field-boundary-tools", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "map-pick-button " + (drawBoundary ? "active" : ""), "aria-pressed": drawBoundary, disabled: !props.fieldCoordinates, onClick: () => {
            if (!drawBoundary) props.setMapPickMode(() => false);
            setDraftBoundary([]);
            setBoundaryError("");
            setDrawBoundary((value) => !value);
          }, children: drawBoundary ? "Cancel drawing" : "Outline field" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "map-pick-button", onClick: () => {
            var _a2;
            return (_a2 = boundaryFile.current) == null ? void 0 : _a2.click();
          }, children: "Import GeoJSON" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("input", { ref: boundaryFile, className: "visually-hidden", type: "file", accept: ".geojson,.json,application/geo+json,application/json", onChange: importBoundary }),
          drawBoundary && /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { className: "map-pick-button active", onClick: finishBoundary, disabled: draftBoundary.length < 3, children: [
            "Finish boundary · ",
            draftBoundary.length,
            " corners"
          ] }),
          props.fieldBoundary && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "boundary-sample-count", children: [
              plannedHlsPoints.length,
              " in-field sample sites"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "map-pick-button active", disabled: plannedHlsPoints.length < 3 || props.hlsFieldStatus === "loading", onClick: () => props.onSampleBoundary(plannedHlsPoints), children: props.hlsFieldStatus === "loading" ? "Sampling…" : ((_d = props.hlsFieldSample) == null ? void 0 : _d.available) ? "Refresh NASA HLS sample" : "Sample field with NASA HLS" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "map-pick-button", onClick: () => props.onBoundaryChange(null), children: "Clear boundary" })
          ] })
        ] }),
        boundaryError && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "boundary-error", role: "alert", children: boundaryError }),
        props.fieldBoundary && /* @__PURE__ */ jsxRuntimeExports.jsx("small", { className: "boundary-privacy-note", children: "Sampling sends up to twelve in-field coordinates to NASA LP DAAC HLS. The boundary stays in this browser; the server returns sample statistics, not individual point locations. Not a full-field or area-weighted measurement." }),
        props.mapLayer === "ndvi" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "map-timeline", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "map-timeline-top", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Vegetation through time" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: props.gibsTimelineStatus === "ready" ? props.gibsMonthDates.length + " latest monthly NASA snapshots" : props.gibsTimelineStatus === "loading" ? "Checking NASA date availability…" : "Date history unavailable; latest NASA layer shown." })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: displayMapDate(props.gibsMonthDates[props.gibsMonthIndex] ?? getGibsObservationDate("ndvi")) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "map-timeline-controls", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "timeline-step", disabled: props.gibsMonthDates.length < 2 || props.gibsMonthIndex <= 0, onClick: () => props.setGibsMonthIndex(Math.max(0, props.gibsMonthIndex - 1)), "aria-label": "Previous monthly NDVI map", children: /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { size: 15 }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "range", min: "0", max: Math.max(props.gibsMonthDates.length - 1, 0), value: props.gibsMonthDates.length ? props.gibsMonthIndex : 0, disabled: props.gibsMonthDates.length < 2, onChange: (event) => props.setGibsMonthIndex(Number(event.target.value)), "aria-label": "Monthly NASA MODIS NDVI map date" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "timeline-step", disabled: props.gibsMonthDates.length < 2 || props.gibsMonthIndex >= props.gibsMonthDates.length - 1, onClick: () => props.setGibsMonthIndex(Math.min(props.gibsMonthDates.length - 1, props.gibsMonthIndex + 1)), "aria-label": "Next monthly NDVI map", children: /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, { size: 15 }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "map-timeline-ends", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: props.gibsMonthDates[0] ? displayMapDate(props.gibsMonthDates[0]) : "12 months ago" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: props.gibsMonthDates.length ? displayMapDate(props.gibsMonthDates[props.gibsMonthDates.length - 1]) : "Latest" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: "Latest available map date in each month · rolling 8-day NDVI · 250 m" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "map-wrap", children: [
          props.fieldCoordinates ? /* @__PURE__ */ jsxRuntimeExports.jsx(NasaMap, { lat: props.fieldCoordinates.latitude, lon: props.fieldCoordinates.longitude, layer: props.mapLayer, observationDate: props.mapObservationDate, pickLocation: props.mapPickMode, fieldBoundary: props.fieldBoundary, drawBoundary, onLocationSelect: props.selectMapLocation, onBoundaryPoint: addBoundaryPoint }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "map-location-empty", role: "status", children: "Enter valid latitude and longitude to view NASA map layers." }),
          props.mapPickMode && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "map-pick-hint", role: "status", children: "Click the map to set your field point · NASA layers will refresh" }),
          drawBoundary && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "map-pick-hint", role: "status", children: "Click three or more corners around one field, then finish the boundary" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "map-label", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Satellite, { size: 12 }),
            mapLayerLabel[props.mapLayer],
            " · ",
            props.mapObservationDate,
            " UTC",
            props.mapLayer !== "ndvi" && props.gibsLayerDateStatus === "ready" ? " · GIBS catalog" : props.mapLayer !== "ndvi" && props.gibsLayerDateStatus === "loading" ? " · checking date" : props.mapLayer !== "ndvi" && props.gibsLayerDateStatus === "unavailable" ? " · fallback" : ""
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "map-attribution", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: getMapLayerNote(props.mapLayer) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { href: "https://nasa-gibs.github.io/gibs-api-docs/access-basics/", target: "_blank", rel: "noreferrer", children: [
            "GIBS map service ",
            /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { size: 10 })
          ] })
        ] }),
        props.mapLayer === "lst-day" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "map-legend", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "NASA map colors · Kelvin" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: "https://gibs.earthdata.nasa.gov/legends/MODIS_Land_Surface_Temp_H.svg", alt: "NASA MODIS daytime land-surface temperature color legend in Kelvin", loading: "lazy" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "orbit-insights", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "insight-label", children: [
          "FIELD SIGNALS ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "NASA × YOUR INPUTS" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "signal-card", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "signal-icon green", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Leaf, { size: 15 }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Vegetation activity" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "MODIS NDVI · 250 m · rolling 8-day" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "signal-status", children: "MAP" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "signal-card", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "signal-icon green", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Sprout, { size: 15 }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "HLS point indices" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: hlsPointMessage })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "signal-status " + (hlsAge !== null && hlsAge > 30 ? "archive" : ""), children: hlsLabel })
        ] }),
        props.hlsStatus === "archive" && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "hls-archive-note", role: "note", children: [
          "Saved NASA point response verified ",
          TASHKENT_HLS_SNAPSHOT_VERIFIED_ON,
          " for the exact demo pin. The live refresh did not return usable data. The latest 30 m pixel is ",
          ((_e = props.hlsPointSample) == null ? void 0 : _e.available) ? props.hlsPointSample.observedAt : "unavailable",
          " (",
          hlsAge,
          " days old); historical context only, not current crop status."
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(HlsTrend, { observations: ((_f = props.hlsPointSample) == null ? void 0 : _f.available) ? props.hlsPointSample.observations : [], status: props.hlsStatus, searchedScenes: ((_g = props.hlsPointSample) == null ? void 0 : _g.searchedScenes) ?? 0, failedScenes: ((_h = props.hlsPointSample) == null ? void 0 : _h.failedScenes) ?? 0, failedCatalogs: ((_i = props.hlsPointSample) == null ? void 0 : _i.failedCatalogs) ?? 0 }),
        props.fieldBoundary && /* @__PURE__ */ jsxRuntimeExports.jsx(HlsFieldCard, { sample: props.hlsFieldSample, status: props.hlsFieldStatus, sampleCount: plannedHlsPoints.length }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(HlsAvailabilityCard, { catalog: props.hlsCatalog, status: props.hlsCatalogStatus, pointSample: props.hlsPointSample }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(EcostressCoverageCard, { data: props.ecostressCoverage, status: props.ecostressStatus }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(NexClimateCard, { data: props.nexHorizon, status: props.nexStatus }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(NisarCoverageCard, { data: props.nisarCoverage, status: props.nisarStatus }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "signal-card", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "signal-icon blue", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Waves, { size: 15 }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Root-zone moisture" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "SMAP L4 · 9 km · model + satellite" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "signal-status", children: "MAP" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "signal-card", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "signal-icon ochre", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CloudSun, { size: 15 }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Heat + water balance" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "POWER · daily + climatology" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "signal-status", children: "DATA" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "signal-takeaway", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "takeaway-kicker", children: "WHAT THIS MEANS FOR YOUR ROTATION" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: rainfallTakeaway }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Climate signal is a screening cue, not a field diagnosis." })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(RegionalEventsCard, { events: props.regionalEvents, status: props.regionalStatus }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { className: "source-link", href: "https://earthdata.nasa.gov/gibs", target: "_blank", rel: "noreferrer", children: [
          "NASA GIBS catalog ",
          /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowUpRight, { size: 12 })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { className: "source-link", href: "https://gibs.earthdata.nasa.gov/layer-metadata/v1.0/VIIRS_NOAA21_Thermal_Anomalies_375m_All.json", target: "_blank", rel: "noreferrer", children: [
          "VIIRS active-fire layer metadata ",
          /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowUpRight, { size: 12 })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { className: "source-link", href: "https://eonet.gsfc.nasa.gov/docs/v3", target: "_blank", rel: "noreferrer", children: [
          "EONET API docs ",
          /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowUpRight, { size: 12 })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { className: "source-link", href: "https://cmr.earthdata.nasa.gov/search/collections.json?short_name=SPL4SMAU", target: "_blank", rel: "noreferrer", children: [
          "SMAP CMR analysis-update metadata ",
          props.smapCollection && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            "· V",
            props.smapCollection.version
          ] }),
          " ",
          /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowUpRight, { size: 12 })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "orbit-disclaimer", children: "NASA satellite soil-moisture and vegetation imagery are regional observations. SMAP L4 includes model assimilation and its footprint is much larger than a farm field; uncertainty layer shows the accompanying model uncertainty, not a per-farm confidence score. Use a field soil test for on-farm decisions." })
  ] });
}
const seasonStartYear = (/* @__PURE__ */ new Date()).getMonth() >= 8 ? (/* @__PURE__ */ new Date()).getFullYear() : (/* @__PURE__ */ new Date()).getFullYear() - 1;
const displayPowerDate = (date) => date ? (/* @__PURE__ */ new Date(`${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6, 8)}T00:00:00Z`)).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "";
const displayMapDate = (date) => date ? (/* @__PURE__ */ new Date(`${date}T00:00:00Z`)).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "";
const daysSinceObservation = (date) => Math.max(0, Math.floor((Date.now() - Date.parse(`${date}T00:00:00Z`)) / 864e5));
const pathwaySourceUrl = (evidence) => evidence.startsWith("NT") ? "https://www.frontiersin.org/journals/agronomy/articles/10.3389/fagro.2024.1453976/full" : evidence.startsWith("Tashkent region") ? "https://dergipark.org.tr/en/pub/ejss/article/73444" : "https://agris.fao.org/search/en/records/674867fc7625988a371b20d1";
const mapLayerNotes = {
  ndvi: "MODIS NDVI is a regional 250 m browse layer; it is not a sampled value at the field pin.",
  "hls-s30": "Sentinel HLS reflectance is 30 m imagery; clouds and acquisition gaps are expected.",
  "hls-l30": "Landsat HLS reflectance is 30 m imagery; clouds and acquisition gaps are expected.",
  smap: "SMAP L4 root-zone moisture is about 9 km and blends satellite data with a land model; it is not a field probe.",
  "smap-uncertainty": "This shows SMAP model uncertainty at about 9 km; it is not a confidence score for the field pin.",
  gpm: "GPM IMERG precipitation-rate imagery is about 0.1°; the map is regional context, not a field rain gauge.",
  truecolor: "MODIS Terra true-color imagery is visual context; it does not provide a field measurement.",
  "lst-day": "MODIS Terra daytime land-surface temperature is a daily, clear-sky ~1 km surface estimate; it is not leaf temperature, 2 m air temperature, or a field stress diagnosis.",
  "lst-aqua-day": "MODIS Aqua daytime land-surface temperature is a daily, clear-sky ~1 km surface estimate. Aqua and Terra pass at different local times; clouds and overpass timing affect the comparison. This is not leaf temperature, 2 m air temperature, or a field stress diagnosis.",
  "fires-viirs": "NASA NOAA-21 / VIIRS daily active-fire and thermal-anomaly browse layer. A flagged ~375 m pixel is a detection, not a fire perimeter or spread forecast; clouds, acquisition gaps, and non-fire heat sources can affect it."
};
const getMapLayerNote = (layer) => mapLayerNotes[layer];
function RainChart({ data, baselineAvailable }) {
  var _a, _b;
  if (!data.length) return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "chart-empty", children: "Monthly comparison appears when NASA POWER is reachable." });
  const width = 480, height = 138, left = 27, right = 8, top = 8, bottom = 111;
  const peak = Math.max(30, ...data.flatMap((d) => baselineAvailable ? [d.rain, d.normal] : [d.rain])), max = Math.ceil(peak / 30) * 30;
  const points = (key) => data.map((d, i) => ({ x: left + (data.length > 1 ? i / (data.length - 1) : 0.5) * (width - left - right), y: bottom - d[key] / max * (bottom - top), value: d[key], month: d.month }));
  const observed = points("rain"), expected = points("normal");
  const line = (arr) => arr.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const area = `${line(observed)} L${((_a = observed.at(-1)) == null ? void 0 : _a.x) ?? width - right},${bottom} L${((_b = observed[0]) == null ? void 0 : _b.x) ?? left},${bottom} Z`;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("svg", { className: "rain-svg", viewBox: `0 0 ${width} ${height}`, role: "img", "aria-label": baselineAvailable ? "Recent monthly NASA POWER GPM IMERG rainfall compared with the 2001 to 2020 MERRA-2 climatology reference" : "Monthly NASA POWER rainfall", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("defs", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("linearGradient", { id: "rainFill", x1: "0", y1: "0", x2: "0", y2: "1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "0%", stopColor: "#638c66", stopOpacity: ".24" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "100%", stopColor: "#638c66", stopOpacity: "0" })
    ] }) }),
    [0, 1, 2, 3].map((i) => {
      const y = top + i * (bottom - top) / 3;
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("line", { x1: left, y1: y, x2: width - right, y2: y, stroke: "#edf0e9" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: left - 6, y: y + 3, textAnchor: "end", fill: "#879187", fontSize: "9", children: Math.round(max * (3 - i) / 3) })
      ] }, i);
    }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: area, fill: "url(#rainFill)" }),
    baselineAvailable && /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: line(expected), fill: "none", stroke: "#c49654", strokeWidth: "1.7", strokeDasharray: "4 4" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: line(observed), fill: "none", stroke: "#477653", strokeWidth: "2.3", strokeLinejoin: "round", strokeLinecap: "round" }),
    observed.map((p, i) => {
      var _a2;
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: p.x, cy: p.y, r: "2.5", fill: "#477653", children: /* @__PURE__ */ jsxRuntimeExports.jsx("title", { children: baselineAvailable ? `${p.month}: ${p.value} mm recent IMERG · ${((_a2 = expected[i]) == null ? void 0 : _a2.value) ?? 0} mm MERRA-2 climatology reference` : `${p.month}: ${p.value} mm recent IMERG` }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: p.x, y: bottom + 17, textAnchor: "middle", fill: "#879187", fontSize: "8", children: p.month })
      ] }, `${p.month}-${i}`);
    })
  ] });
}
function HlsTrend({ observations, status, searchedScenes = 0, failedScenes = 0, failedCatalogs = 0 }) {
  const width = 300, height = 112, left = 26, right = 8, top = 8, bottom = 78;
  const now = Date.now(), start = now - 365 * 24 * 60 * 6e4;
  const sensorMix = [
    observations.some((item) => item.scene.includes(".S30.")) ? "Sentinel-2" : "",
    observations.some((item) => item.scene.includes(".L30.")) ? "Landsat 8/9" : ""
  ].filter(Boolean).join(" + ");
  const latestAgeDays = observations.length ? daysSinceObservation(observations.at(-1).observedAt) : null;
  const xFor = (date) => left + ((/* @__PURE__ */ new Date(`${date}T00:00:00Z`)).getTime() - start) / (now - start) * (width - left - right);
  const yFor = (ndvi) => bottom - (ndvi + 1) / 2 * (bottom - top);
  const ticks = [{ x: left, label: "12 mo" }, { x: left + (width - left - right) / 2, label: "6 mo" }, { x: width - right, label: "Now" }];
  const message = status === "loading" ? "Loading clear HLS observations…" : status === "unavailable" ? "NASA HLS time series is temporarily unavailable." : status === "invalid-location" ? "Enter valid coordinates to load HLS history." : status === "no-scenes" ? "No HLS scenes overlap this location." : status === "archive" ? `Archived NASA response verified ${TASHKENT_HLS_SNAPSHOT_VERIFIED_ON}; current refresh unavailable. ${observations.length} paired point observations; latest ${latestAgeDays}d old.` : status === "sampling-incomplete" ? `NASA sampling incomplete · ${searchedScenes - failedScenes}/${searchedScenes} scene requests completed · ${failedCatalogs} catalog requests failed.` : observations.length ? `${observations.length} clear pixel observation${observations.length === 1 ? "" : "s"} · ${sensorMix} · latest ${latestAgeDays}d old${latestAgeDays > 30 ? " · archive context" : ""}${failedScenes || failedCatalogs ? ` · incomplete checks: ${failedScenes} scene, ${failedCatalogs} catalog request(s)` : ""}` : status === "no-clear-pixel" ? `${searchedScenes ? `No valid paired pixel in ${searchedScenes} scenes checked` : "No valid paired pixel in the scenes checked"}; this is not a full-archive conclusion.` : "No clear HLS pixel returned in the scenes checked.";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hls-trend", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hls-trend-heading", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "HLS point indices · 30 m" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: message })
    ] }),
    observations.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("svg", { viewBox: `0 0 ${width} ${height}`, role: "img", "aria-label": `NASA HLS cloud-screened 30 meter point NDVI and NDMI, ${observations.length} paired observations within the numeric ImageServer catalog period`, children: [
      [-1, 0, 1].map((value) => {
        const y = yFor(value);
        return /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("line", { x1: left, y1: y, x2: width - right, y2: y, stroke: "#e8ede5" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: left - 6, y: y + 3, textAnchor: "end", fill: "#8b958a", fontSize: "8", children: value.toFixed(0) })
        ] }, value);
      }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("line", { x1: left, y1: bottom, x2: width - right, y2: bottom, stroke: "#dfe6dd" }),
      ticks.map((tick) => /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("line", { x1: tick.x, y1: bottom, x2: tick.x, y2: bottom + 3, stroke: "#cfd8cd" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: tick.x, y: bottom + 15, textAnchor: tick.label === "12 mo" ? "start" : tick.label === "Now" ? "end" : "middle", fill: "#8b958a", fontSize: "8", children: tick.label })
      ] }, tick.label)),
      observations.map((item, index) => {
        const x = xFor(item.observedAt), ndviY = yFor(item.ndvi), ndmiY = yFor(item.ndmi), landsat = item.scene.includes(".L30."), sensor = landsat ? "Landsat 8/9" : "Sentinel-2";
        return x >= left && x <= width - right ? /* @__PURE__ */ jsxRuntimeExports.jsx("g", { children: landsat ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: x - 5.5, y: ndviY - 3.5, width: "7", height: "7", rx: "1", fill: "#477653", stroke: "white", strokeWidth: "1.2", children: /* @__PURE__ */ jsxRuntimeExports.jsx("title", { children: `${item.observedAt} · ${sensor} · NDVI ${item.ndvi.toFixed(3)} · ${item.cloudCoverPct}% scene cloud cover · ${item.scene}` }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: x + 1.5, y: ndmiY - 3.5, width: "7", height: "7", rx: "1", fill: "#3985a3", stroke: "white", strokeWidth: "1.2", children: /* @__PURE__ */ jsxRuntimeExports.jsx("title", { children: `${item.observedAt} · ${sensor} · NDMI ${item.ndmi.toFixed(3)} · ${item.cloudCoverPct}% scene cloud cover · ${item.scene}` }) })
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: x - 2, cy: ndviY, r: "3.5", fill: "#477653", stroke: "white", strokeWidth: "1.2", children: /* @__PURE__ */ jsxRuntimeExports.jsx("title", { children: `${item.observedAt} · ${sensor} · NDVI ${item.ndvi.toFixed(3)} · ${item.cloudCoverPct}% scene cloud cover · ${item.scene}` }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: x + 2, cy: ndmiY, r: "3.5", fill: "#3985a3", stroke: "white", strokeWidth: "1.2", children: /* @__PURE__ */ jsxRuntimeExports.jsx("title", { children: `${item.observedAt} · ${sensor} · NDMI ${item.ndmi.toFixed(3)} · ${item.cloudCoverPct}% scene cloud cover · ${item.scene}` }) })
        ] }) }, `${item.scene}-${index}`) : null;
      })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hls-legend", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("i", { className: "ndvi-dot" }),
        "NDVI · vegetation greenness"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("i", { className: "ndmi-dot" }),
        "NDMI · canopy moisture proxy"
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: "Paired values are individual 30 m pixels. NDMI is a NIR–SWIR1 proxy, not leaf-water measurement; gaps are not interpolated." })
  ] });
}
function HlsFieldTrend({ observations }) {
  if (!observations.length) return null;
  const width = 320, height = 116, left = 26, right = 9, top = 8, bottom = 88;
  const dates = observations.map((item) => Date.parse(`${item.observedAt}T00:00:00Z`));
  const start = Math.min(...dates), end = Math.max(...dates), span = Math.max(1, end - start);
  const xFor = (date) => left + (Date.parse(`${date}T00:00:00Z`) - start) / span * (width - left - right);
  const yFor = (value) => bottom - (value + 1) / 2 * (bottom - top);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("svg", { viewBox: `0 0 ${width} ${height}`, role: "img", "aria-label": `NASA HLS field sample distribution, ${observations.length} dates; points and interquartile ranges`, children: [
    [-1, 0, 1].map((value) => {
      const y = yFor(value);
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("line", { x1: left, y1: y, x2: width - right, y2: y, stroke: "#e8ede5" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: left - 5, y: y + 3, textAnchor: "end", fill: "#8b958a", fontSize: "8", children: value })
      ] }, value);
    }),
    observations.map((item, index) => {
      const x = xFor(item.observedAt), overlap = observations.some((other, j) => j !== index && other.observedAt === item.observedAt), offset = overlap ? item.scene.includes(".L30.") ? -3 : 3 : 0;
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("line", { x1: x + offset - 2, y1: yFor(item.ndvi.upperQuartile), x2: x + offset - 2, y2: yFor(item.ndvi.lowerQuartile), stroke: "#477653", strokeWidth: "2", children: /* @__PURE__ */ jsxRuntimeExports.jsx("title", { children: `${item.observedAt} NDVI sample IQR ${item.ndvi.lowerQuartile.toFixed(3)}–${item.ndvi.upperQuartile.toFixed(3)}; median ${item.ndvi.median.toFixed(3)}; ${item.validSamples}/${item.requestedSamples} valid sites; ${item.scene}` }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: x + offset - 2, cy: yFor(item.ndvi.median), r: "3.2", fill: "#477653", stroke: "white", strokeWidth: "1" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("line", { x1: x + offset + 2, y1: yFor(item.ndmi.upperQuartile), x2: x + offset + 2, y2: yFor(item.ndmi.lowerQuartile), stroke: "#3985a3", strokeWidth: "2", children: /* @__PURE__ */ jsxRuntimeExports.jsx("title", { children: `${item.observedAt} NDMI sample IQR ${item.ndmi.lowerQuartile.toFixed(3)}–${item.ndmi.upperQuartile.toFixed(3)}; median ${item.ndmi.median.toFixed(3)}; ${item.validSamples}/${item.requestedSamples} valid sites; ${item.scene}` }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: x + offset + 2, cy: yFor(item.ndmi.median), r: "3.2", fill: "#3985a3", stroke: "white", strokeWidth: "1" })
      ] }, item.scene);
    }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: left, y: height - 7, fill: "#8b958a", fontSize: "8", children: observations[0].observedAt }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: width - right, y: height - 7, textAnchor: "end", fill: "#8b958a", fontSize: "8", children: observations.at(-1).observedAt })
  ] });
}
function HlsFieldCard({ sample, status, sampleCount }) {
  const observations = (sample == null ? void 0 : sample.available) ? sample.observations : [];
  const latest = observations.at(-1) ?? null;
  const message = status === "loading" ? "Sampling NASA HLS at up to twelve sites inside this boundary…" : status === "unavailable" ? "NASA HLS field sampling is unavailable right now; retry later." : status === "sampling-incomplete" ? `Incomplete NASA response · ${(sample == null ? void 0 : sample.searchedScenes) ? `${sample.searchedScenes - sample.failedScenes}/${sample.searchedScenes} scenes returned` : "some scene/catalog requests failed"} · no complete field summary.` : status === "no-scenes" ? "No catalogued HLS scenes overlap the sample sites." : status === "no-clear-pixel" ? "No sampled sites returned a paired clear NDVI and NDMI pixel." : latest ? `${observations.length}/${(sample == null ? void 0 : sample.searchedScenes) ?? observations.length} checked scenes returned paired clear values · latest ${latest.observedAt} · ${latest.validSamples}/${latest.requestedSamples} sample sites${(sample == null ? void 0 : sample.noValidPixelScenes) ? ` · ${sample.noValidPixelScenes} scenes had no paired pixel` : ""}${(sample == null ? void 0 : sample.failedScenes) ? ` · ${sample.failedScenes} scene requests failed` : ""}${(sample == null ? void 0 : sample.failedCatalogs) ? ` · ${sample.failedCatalogs} sensor catalog searches failed` : ""}` : sampleCount ? `${sampleCount} systematic sample sites are ready inside the selected boundary.` : "Draw or import one field boundary to sample HLS inside it.";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "hls-field-card", "aria-live": "polite", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hls-field-heading", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "HLS field sample · NDVI + NDMI" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: message })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "signal-status " + (status === "loading" ? "archive" : ""), children: status === "loading" ? "LOADING" : latest && daysSinceObservation(latest.observedAt) > 30 ? "ARCHIVE" : latest && (((sample == null ? void 0 : sample.failedScenes) ?? 0) > 0 || ((sample == null ? void 0 : sample.failedCatalogs) ?? 0) > 0) ? "PARTIAL" : latest ? "FIELD" : "30 M" })
    ] }),
    latest && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hls-field-metrics", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: "NDVI MEDIAN · IQR" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
            latest.ndvi.median.toFixed(3),
            " ",
            /* @__PURE__ */ jsxRuntimeExports.jsxs("i", { children: [
              latest.ndvi.lowerQuartile.toFixed(3),
              "–",
              latest.ndvi.upperQuartile.toFixed(3)
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: "NDMI MEDIAN · IQR" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
            latest.ndmi.median.toFixed(3),
            " ",
            /* @__PURE__ */ jsxRuntimeExports.jsxs("i", { children: [
              latest.ndmi.lowerQuartile.toFixed(3),
              "–",
              latest.ndmi.upperQuartile.toFixed(3)
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: "VALID SAMPLE SITES" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
            latest.validSamples,
            /* @__PURE__ */ jsxRuntimeExports.jsxs("i", { children: [
              " / ",
              latest.requestedSamples
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(HlsFieldTrend, { observations }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hls-legend", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("i", { className: "ndvi-dot" }),
          "NDVI median + IQR"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("i", { className: "ndmi-dot" }),
          "NDMI median + IQR"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: "Systematic sample sites inside the polygon, not a full raster or field-wide area-weighted mean. IQR describes spread among sampled valid sites; sample counts are not valid-area percentages. Scene cloud cover is regional metadata." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "hls-site-details", children: observations.map((item) => /* @__PURE__ */ jsxRuntimeExports.jsxs("details", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("summary", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: item.observedAt }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            item.validSamples,
            "/",
            item.requestedSamples,
            " paired sites"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "hls-site-table-wrap", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { scope: "col", children: "Site" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { scope: "col", children: "Latitude, longitude" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { scope: "col", children: "NDVI" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { scope: "col", children: "NDMI" })
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: item.samples.map((site) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { scope: "row", children: site.siteNumber }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { children: [
              site.latitude.toFixed(6),
              ", ",
              site.longitude.toFixed(6)
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { children: site.ndvi === null ? "—" : site.ndvi.toFixed(4) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { children: site.ndmi === null ? "—" : site.ndmi.toFixed(4) })
          ] }, site.siteNumber)) })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: "“—” means no paired valid value for that site. Sites are systematic sample locations; multiple sites may fall in one 30 m pixel." })
      ] }, `${item.scene}-${item.observedAt}`)) })
    ] })
  ] });
}
function HlsAvailabilityCard({ catalog, status, pointSample }) {
  const latest = (catalog == null ? void 0 : catalog.scenes[0]) ?? null;
  const pointDate = (pointSample == null ? void 0 : pointSample.available) ? pointSample.observedAt : null;
  const imageServerDate = latest ? (catalog == null ? void 0 : catalog.imageServerLatest[latest.sensor]) ?? null : null;
  const imageServerLag = imageServerDate ? daysSinceObservation(imageServerDate) : null;
  const newerCmrScenes = (catalog == null ? void 0 : catalog.scenes.filter((scene) => {
    const serviceDate = catalog.imageServerLatest[scene.sensor];
    return Boolean(serviceDate && scene.observedAt > serviceDate);
  })) ?? [];
  const newerCmrGranule = newerCmrScenes.length > 0;
  const message = status === "loading" ? "Checking CMR granules and ImageServer catalog dates…" : status === "unavailable" ? "NASA CMR catalog could not be reached; recent scene availability is unknown." : status === "invalid-location" ? "Enter valid coordinates to check HLS tile availability." : status === "no-data" ? "CMR found no HLS granules intersecting this point in the last 12 months." : latest ? "Latest sensor-specific tile metadata is listed below." : "CMR returned no granule details.";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hls-availability-card" + (newerCmrGranule ? " has-gap" : ""), "aria-live": "polite", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hls-availability-heading", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "HLS archive cross-check · NASA CMR" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: status === "partial" ? "PARTIAL" : newerCmrGranule ? "CATALOG GAP" : "METADATA" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: message }),
    catalog && /* @__PURE__ */ jsxRuntimeExports.jsxs("small", { className: "hls-service-dates", children: [
      "Numeric ImageServer global catalog through · Sentinel ",
      catalog.imageServerLatest.S30 ?? "unavailable",
      " · Landsat ",
      catalog.imageServerLatest.L30 ?? "unavailable",
      imageServerLag !== null ? ` · ${imageServerLag}d since ${(latest == null ? void 0 : latest.sensor) ?? "latest"} service date` : ""
    ] }),
    catalog && catalog.scenes.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "hls-catalog-scenes", children: catalog.scenes.map((scene) => {
      const sceneServiceDate = catalog.imageServerLatest[scene.sensor];
      const newer = Boolean(sceneServiceDate && scene.observedAt > sceneServiceDate);
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hls-catalog-scene", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: scene.sensor === "S30" ? "Sentinel-2" : "Landsat 8/9" }),
          " · ",
          scene.observedAt,
          " · tile ",
          scene.tileId,
          newer ? " · newer than service end" : ""
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { href: `https://search.earthdata.nasa.gov/search?q=${encodeURIComponent(scene.title)}`, target: "_blank", rel: "noreferrer", children: [
          "Open ",
          scene.title,
          " ",
          /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { size: 10 })
        ] })
      ] }, scene.conceptId);
    }) }),
    newerCmrGranule && /* @__PURE__ */ jsxRuntimeExports.jsxs("small", { className: "hls-catalog-gap-note", children: [
      "CMR lists granules newer than the numeric ImageServer catalog. The newest clear point index",
      pointDate ? ` is still dated ${pointDate}` : "",
      "; FieldShift has not sampled a pixel from these newer granules."
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("small", { className: "hls-catalog-caveat", children: "NASA reports a nominal 1.7-day HLS delivery latency when Level-1 and auxiliary inputs arrive. This conditional target does not explain this catalog gap. CMR footprints are archive metadata, not clear-pixel measurements; HLS downloads require Earthdata Login." }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { href: "https://hls.gsfc.nasa.gov/hls-data/", target: "_blank", rel: "noreferrer", children: [
      "NASA HLS product status + latency ",
      /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { size: 10 })
    ] })
  ] });
}
function SoilGridCard({ context, status, hasCoordinates, onLoad }) {
  const statusText = status === "loading" ? "Requesting the selected neighborhood from ISRIC…" : status === "ready" ? "Regional median of available 250 m model cells · 0–5 cm depth" : status === "no-data" ? "No valid SoilGrids cells were returned for this neighborhood." : status === "unavailable" ? "ISRIC WCS could not be reached. Try again later." : status === "invalid-location" ? "Enter valid coordinates before loading soil context." : "Optional regional soil backdrop · not used to change the farmer-entered soil type.";
  const value = (number, precision) => typeof number === "number" ? number.toFixed(precision) : "—";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "soilgrid-card", "aria-live": "polite", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "soilgrid-head", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "soilgrid-mark", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Layers, { size: 15 }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Landscape soil context" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "ISRIC SoilGrids · regional model · 250 m source cells" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "soilgrid-load", onClick: onLoad, disabled: !hasCoordinates || status === "loading", children: status === "loading" ? "Loading…" : context ? "Refresh context" : "Load context" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "soilgrid-status", children: statusText }),
    (context == null ? void 0 : context.available) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "soilgrid-metrics", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
          value(context.values.clayPct, 1),
          /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: "%" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "CLAY · 0–5 CM" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("i", { children: [
          context.validCells.clayPct,
          " valid cells"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
          value(context.values.organicCarbon, 1),
          /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: "g/kg" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "ORGANIC C · 0–5 CM" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("i", { children: [
          context.validCells.organicCarbon,
          " valid cells"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: value(context.values.phWater, 1) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "pH IN WATER · 0–5 CM" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("i", { children: [
          context.validCells.phWater,
          " valid cells"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "soilgrid-foot", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Clicking sends the selected coordinates to ISRIC WCS. Values summarize the ~1 km neighborhood’s SoilGrids Q0.5 predictions; they are model context, not a field test or rotation prescription." }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { href: "https://docs.isric.org/globaldata/soilgrids/SoilGrids_faqs_02.html", target: "_blank", rel: "noreferrer", children: [
        "Data + limits ",
        /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { size: 10 })
      ] })
    ] })
  ] });
}
function App() {
  var _a, _b, _c, _d, _e;
  const [lat, setLat] = reactExports.useState("41.30"), [lon, setLon] = reactExports.useState("69.24");
  const [climateLocation, setClimateLocation] = reactExports.useState(null);
  const [soil, setSoil] = reactExports.useState("Loam"), [salinityECe, setSalinityECe] = reactExports.useState(""), [water, setWater] = reactExports.useState("Limited"), [farmSystem, setFarmSystem] = reactExports.useState("irrigated"), [previous, setPrevious] = reactExports.useState("Cotton");
  const [soilContext, setSoilContext] = reactExports.useState(null);
  const [soilContextStatus, setSoilContextStatus] = reactExports.useState("idle");
  const [priority, setPriority] = reactExports.useState("Save water"), [horizon, setHorizon] = reactExports.useState(4);
  const [climate, setClimate] = reactExports.useState(emptyClimate);
  const [climateHistory, setClimateHistory] = reactExports.useState(null);
  const [climateHistoryStatus, setClimateHistoryStatus] = reactExports.useState("loading");
  const [climateHistoryError, setClimateHistoryError] = reactExports.useState("");
  const [loading, setLoading] = reactExports.useState(false), [live, setLive] = reactExports.useState(false), [error, setError] = reactExports.useState("");
  const [selected, setSelected] = reactExports.useState(0);
  const [demoTourOpen, setDemoTourOpen] = reactExports.useState(false);
  const demoTourTrigger = reactExports.useRef(null);
  reactExports.useEffect(() => {
    if (!demoTourOpen) return;
    const closeOnEscape = (event) => {
      var _a2;
      if (event.key === "Escape") {
        setDemoTourOpen(false);
        (_a2 = demoTourTrigger.current) == null ? void 0 : _a2.focus();
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [demoTourOpen]);
  const [mapLayer, setMapLayer] = reactExports.useState("ndvi");
  const [mapPickMode, setMapPickMode] = reactExports.useState(false);
  const [gibsMonthDates, setGibsMonthDates] = reactExports.useState([]), [gibsMonthIndex, setGibsMonthIndex] = reactExports.useState(0);
  const [gibsTimelineStatus, setGibsTimelineStatus] = reactExports.useState("loading");
  const [gibsLayerDate, setGibsLayerDate] = reactExports.useState(null);
  const [gibsLayerDateStatus, setGibsLayerDateStatus] = reactExports.useState("loading");
  const [question, setQuestion] = reactExports.useState("Why is this rotation a good fit for my field?");
  const [advisorAnswer, setAdvisorAnswer] = reactExports.useState(""), [advisorError, setAdvisorError] = reactExports.useState(""), [advisorBusy, setAdvisorBusy] = reactExports.useState(false);
  const [advisorChecks, setAdvisorChecks] = reactExports.useState([]);
  const [advisorSources, setAdvisorSources] = reactExports.useState([]);
  const [advisorClaims, setAdvisorClaims] = reactExports.useState([]);
  const [advisorStatus, setAdvisorStatus] = reactExports.useState("checking");
  const [advisorOutputMode, setAdvisorOutputMode] = reactExports.useState(null);
  const [regionalEvents, setRegionalEvents] = reactExports.useState([]);
  const [regionalStatus, setRegionalStatus] = reactExports.useState("loading");
  const [smapCollection, setSmapCollection] = reactExports.useState(null);
  const [hlsPointSample, setHlsPointSample] = reactExports.useState(null);
  const [hlsStatus, setHlsStatus] = reactExports.useState("loading");
  const [fieldBoundary, setFieldBoundary] = reactExports.useState(null);
  const [hlsFieldSample, setHlsFieldSample] = reactExports.useState(null);
  const [hlsFieldStatus, setHlsFieldStatus] = reactExports.useState("idle");
  const [hlsCatalog, setHlsCatalog] = reactExports.useState(null);
  const [hlsCatalogStatus, setHlsCatalogStatus] = reactExports.useState("loading");
  const [nexHorizon, setNexHorizon] = reactExports.useState(null);
  const [nexStatus, setNexStatus] = reactExports.useState("loading");
  const [nisarCoverage, setNisarCoverage] = reactExports.useState(null);
  const [nisarStatus, setNisarStatus] = reactExports.useState("loading");
  const [ecostressCoverage, setEcostressCoverage] = reactExports.useState(null);
  const [ecostressStatus, setEcostressStatus] = reactExports.useState("loading");
  const climateRequest = reactExports.useRef(null);
  const soilContextRequest = reactExports.useRef(null);
  const advisorRequest = reactExports.useRef(null);
  const hlsFieldRequest = reactExports.useRef(null);
  const fieldCoordinates = parseCoordinates(lat, lon);
  const ndviObservationDate = mapLayer === "ndvi" ? gibsMonthDates[gibsMonthIndex] ?? null : null;
  const mapObservationDate = mapLayer === "ndvi" ? getGibsObservationDate(mapLayer, ndviObservationDate) : gibsLayerDate ?? getGibsObservationDate(mapLayer);
  function editCoordinates(nextLatitude, nextLongitude) {
    var _a2, _b2;
    if (nextLatitude === lat && nextLongitude === lon) return;
    updateFieldBoundary(null);
    setLat(nextLatitude);
    setLon(nextLongitude);
    setMapPickMode(false);
    (_a2 = climateRequest.current) == null ? void 0 : _a2.abort();
    climateRequest.current = null;
    (_b2 = soilContextRequest.current) == null ? void 0 : _b2.abort();
    soilContextRequest.current = null;
    setSoilContext(null);
    setSoilContextStatus("idle");
    setClimateLocation(null);
    setLoading(false);
    setLive(false);
    setClimate(emptyClimate);
    setError("");
  }
  function selectMapLocation(latitude, longitude) {
    const nextLatitude = latitude.toFixed(4), nextLongitude = longitude.toFixed(4);
    const coordinates = parseCoordinates(nextLatitude, nextLongitude);
    if (!coordinates) return;
    editCoordinates(nextLatitude, nextLongitude);
    setMapPickMode(false);
    void loadClimate(coordinates);
  }
  function updateFieldBoundary(boundary) {
    var _a2;
    (_a2 = hlsFieldRequest.current) == null ? void 0 : _a2.abort();
    hlsFieldRequest.current = null;
    setFieldBoundary(boundary);
    setHlsFieldSample(null);
    setHlsFieldStatus("idle");
  }
  function selectFieldBoundary(boundary) {
    var _a2, _b2;
    updateFieldBoundary(boundary);
    if (!boundary) return;
    try {
      const representative = samplePointsInsideBoundary(boundary)[0];
      const coordinates = parseCoordinates(String(representative.latitude), String(representative.longitude));
      if (!coordinates) return;
      const nextLatitude = coordinates.latitude.toFixed(4), nextLongitude = coordinates.longitude.toFixed(4);
      if (nextLatitude !== lat || nextLongitude !== lon) {
        setLat(nextLatitude);
        setLon(nextLongitude);
        (_a2 = climateRequest.current) == null ? void 0 : _a2.abort();
        climateRequest.current = null;
        (_b2 = soilContextRequest.current) == null ? void 0 : _b2.abort();
        soilContextRequest.current = null;
        setSoilContext(null);
        setSoilContextStatus("idle");
        setClimateLocation(null);
        setLoading(false);
        setLive(false);
        setClimate(emptyClimate);
        setError("");
        void loadClimate(coordinates);
      }
    } catch {
    }
  }
  async function sampleFieldBoundary(points) {
    var _a2;
    (_a2 = hlsFieldRequest.current) == null ? void 0 : _a2.abort();
    const controller = new AbortController();
    hlsFieldRequest.current = controller;
    setHlsFieldSample(null);
    setHlsFieldStatus("loading");
    try {
      const result = await fetchHlsFieldSample(points, controller.signal);
      if (controller.signal.aborted) return;
      setHlsFieldSample(result);
      setHlsFieldStatus(result.available ? "ready" : result.reason);
    } catch {
      if (!controller.signal.aborted) {
        setHlsFieldSample(null);
        setHlsFieldStatus("unavailable");
      }
    } finally {
      if (hlsFieldRequest.current === controller) hlsFieldRequest.current = null;
    }
  }
  async function loadClimate(selectedCoordinates) {
    var _a2;
    const coordinates = selectedCoordinates ?? parseCoordinates(lat, lon);
    (_a2 = climateRequest.current) == null ? void 0 : _a2.abort();
    if (!coordinates) {
      climateRequest.current = null;
      setClimateLocation(null);
      setLoading(false);
      setLive(false);
      setClimate(emptyClimate);
      setError("Enter valid latitude and longitude coordinates.");
      return;
    }
    const controller = new AbortController();
    climateRequest.current = controller;
    setClimateLocation(coordinates);
    setClimate(emptyClimate);
    setLive(false);
    setLoading(true);
    setError("");
    try {
      setClimate(await fetchPowerClimate(coordinates.latitude, coordinates.longitude, controller.signal));
      setLive(true);
    } catch (error2) {
      if (!controller.signal.aborted) {
        setError(error2 instanceof Error ? error2.message : "Could not reach NASA POWER.");
        setLive(false);
        setClimate(emptyClimate);
      }
    } finally {
      if (climateRequest.current === controller) {
        climateRequest.current = null;
        setLoading(false);
      }
    }
  }
  async function loadSoilContext() {
    var _a2;
    const coordinates = parseCoordinates(lat, lon);
    (_a2 = soilContextRequest.current) == null ? void 0 : _a2.abort();
    if (!coordinates) {
      soilContextRequest.current = null;
      setSoilContext(null);
      setSoilContextStatus("invalid-location");
      return;
    }
    const controller = new AbortController();
    soilContextRequest.current = controller;
    setSoilContext(null);
    setSoilContextStatus("loading");
    try {
      const result = await fetchSoilGridsContext(coordinates.latitude, coordinates.longitude, controller.signal);
      if (controller.signal.aborted) return;
      setSoilContext(result);
      setSoilContextStatus(result.available ? "ready" : "no-data");
    } catch {
      if (!controller.signal.aborted) {
        setSoilContext(null);
        setSoilContextStatus("unavailable");
      }
    } finally {
      if (soilContextRequest.current === controller) soilContextRequest.current = null;
    }
  }
  reactExports.useEffect(() => {
    void loadClimate();
  }, []);
  reactExports.useEffect(() => {
    const coordinates = parseCoordinates(lat, lon);
    if (!coordinates) {
      setClimateHistory(null);
      setClimateHistoryStatus("invalid-location");
      setClimateHistoryError("");
      return;
    }
    const controller = new AbortController();
    setClimateHistory(null);
    setClimateHistoryStatus("loading");
    setClimateHistoryError("");
    const timer = window.setTimeout(() => {
      fetchPowerClimateHistory(coordinates.latitude, coordinates.longitude, controller.signal).then((result) => {
        if (controller.signal.aborted) return;
        setClimateHistory(result);
        setClimateHistoryStatus("ready");
      }).catch((error2) => {
        if (controller.signal.aborted) return;
        const archive = getTashkentPowerArchiveSnapshot(coordinates.latitude, coordinates.longitude);
        if (archive) {
          setClimateHistory(archive);
          setClimateHistoryStatus("archive");
          setClimateHistoryError(error2 instanceof Error ? error2.message : "The live NASA POWER refresh did not return data.");
        } else {
          setClimateHistory(null);
          setClimateHistoryStatus("unavailable");
          setClimateHistoryError(error2 instanceof Error ? error2.message : "NASA POWER climate history is unavailable.");
        }
      });
    }, 500);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [lat, lon]);
  reactExports.useEffect(() => () => {
    var _a2;
    return (_a2 = climateRequest.current) == null ? void 0 : _a2.abort();
  }, []);
  reactExports.useEffect(() => () => {
    var _a2;
    return (_a2 = soilContextRequest.current) == null ? void 0 : _a2.abort();
  }, []);
  reactExports.useEffect(() => () => {
    var _a2;
    return (_a2 = advisorRequest.current) == null ? void 0 : _a2.abort();
  }, []);
  reactExports.useEffect(() => () => {
    var _a2;
    return (_a2 = hlsFieldRequest.current) == null ? void 0 : _a2.abort();
  }, []);
  reactExports.useEffect(() => {
    const controller = new AbortController();
    fetch("/api/advisor", { signal: controller.signal }).then(async (response) => {
      if (!response.ok) throw new Error("AI status endpoint unavailable");
      const status = await response.json();
      if (typeof status.available !== "boolean") throw new Error("AI status endpoint unavailable");
      setAdvisorStatus(status.available ? "ready" : "unconfigured");
    }).catch(() => {
      if (!controller.signal.aborted) setAdvisorStatus("unavailable");
    });
    return () => controller.abort();
  }, []);
  reactExports.useEffect(() => {
    const controller = new AbortController();
    fetchSmapAnalysisUpdate(controller.signal).then(setSmapCollection).catch(() => {
      if (!controller.signal.aborted) setSmapCollection(null);
    });
    return () => controller.abort();
  }, []);
  reactExports.useEffect(() => {
    const controller = new AbortController();
    fetchNdviMonthDates(controller.signal).then((dates) => {
      if (controller.signal.aborted) return;
      setGibsMonthDates(dates);
      setGibsMonthIndex(dates.length - 1);
      setGibsTimelineStatus("ready");
    }).catch(() => {
      if (!controller.signal.aborted) setGibsTimelineStatus("unavailable");
    });
    return () => controller.abort();
  }, []);
  reactExports.useEffect(() => {
    if (mapLayer === "ndvi") {
      setGibsLayerDate(null);
      setGibsLayerDateStatus("ready");
      return;
    }
    const controller = new AbortController();
    setGibsLayerDate(null);
    setGibsLayerDateStatus("loading");
    fetchLatestGibsDate(getGibsLayerId(mapLayer), getGibsTileMatrixSet(mapLayer), controller.signal).then((date) => {
      if (controller.signal.aborted) return;
      setGibsLayerDate(date);
      setGibsLayerDateStatus("ready");
    }).catch(() => {
      if (!controller.signal.aborted) setGibsLayerDateStatus("unavailable");
    });
    return () => controller.abort();
  }, [mapLayer]);
  reactExports.useEffect(() => {
    const coordinates = parseCoordinates(lat, lon);
    if (!coordinates) {
      setRegionalEvents([]);
      setRegionalStatus("invalid-location");
      return;
    }
    setRegionalEvents([]);
    setRegionalStatus("loading");
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      fetchRegionalEvents(coordinates.latitude, coordinates.longitude, controller.signal).then((events) => {
        setRegionalEvents(events);
        setRegionalStatus("loaded");
      }).catch(() => {
        if (!controller.signal.aborted) {
          setRegionalEvents([]);
          setRegionalStatus("unavailable");
        }
      });
    }, 350);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [lat, lon]);
  reactExports.useEffect(() => {
    const coordinates = parseCoordinates(lat, lon);
    if (!coordinates) {
      setNexHorizon(null);
      setNexStatus("invalid-location");
      return;
    }
    const controller = new AbortController();
    setNexHorizon(null);
    setNexStatus("loading");
    const timer = window.setTimeout(() => {
      fetchNexClimateHorizon(coordinates.latitude, coordinates.longitude, controller.signal).then((result) => {
        if (controller.signal.aborted) return;
        setNexHorizon(result);
        setNexStatus(result.available ? "ready" : "no-data");
      }).catch(() => {
        if (!controller.signal.aborted) {
          setNexHorizon(null);
          setNexStatus("unavailable");
        }
      });
    }, 500);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [lat, lon]);
  reactExports.useEffect(() => {
    const coordinates = parseCoordinates(lat, lon);
    if (!coordinates) {
      setNisarCoverage(null);
      setNisarStatus("invalid-location");
      return;
    }
    const controller = new AbortController();
    setNisarCoverage(null);
    setNisarStatus("loading");
    const timer = window.setTimeout(() => {
      fetchNisarSoilMoistureCoverage(coordinates.latitude, coordinates.longitude, controller.signal).then((result) => {
        if (controller.signal.aborted) return;
        setNisarCoverage(result);
        setNisarStatus(result.available ? "ready" : "no-data");
      }).catch(() => {
        if (!controller.signal.aborted) {
          setNisarCoverage(null);
          setNisarStatus("unavailable");
        }
      });
    }, 500);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [lat, lon]);
  reactExports.useEffect(() => {
    const coordinates = parseCoordinates(lat, lon);
    if (!coordinates) {
      setEcostressCoverage(null);
      setEcostressStatus("invalid-location");
      return;
    }
    const controller = new AbortController();
    setEcostressCoverage(null);
    setEcostressStatus("loading");
    const timer = window.setTimeout(() => {
      fetchEcostressEsiCoverage(coordinates.latitude, coordinates.longitude, controller.signal).then((result) => {
        if (controller.signal.aborted) return;
        setEcostressCoverage(result);
        setEcostressStatus(result.available ? "ready" : "no-data");
      }).catch(() => {
        if (!controller.signal.aborted) {
          setEcostressCoverage(null);
          setEcostressStatus("unavailable");
        }
      });
    }, 500);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [lat, lon]);
  reactExports.useEffect(() => {
    const coordinates = parseCoordinates(lat, lon);
    if (!coordinates) {
      setHlsPointSample(null);
      setHlsStatus("invalid-location");
      return;
    }
    const controller = new AbortController();
    setHlsPointSample(null);
    setHlsStatus("loading");
    const timer = window.setTimeout(() => {
      fetchHlsPointSample(coordinates.latitude, coordinates.longitude, controller.signal).then((result) => {
        if (controller.signal.aborted) return;
        setHlsPointSample(result);
        setHlsStatus(result.available ? result.failedScenes > 0 || result.failedCatalogs > 0 ? "partial-sample" : "ready" : result.reason);
      }).catch(() => {
        if (controller.signal.aborted) return;
        const archive = getTashkentHlsArchiveSnapshot(coordinates.latitude, coordinates.longitude);
        if (archive) {
          setHlsPointSample(archive);
          setHlsStatus("archive");
        } else {
          setHlsPointSample(null);
          setHlsStatus("unavailable");
        }
      });
    }, 500);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [lat, lon]);
  reactExports.useEffect(() => {
    const coordinates = parseCoordinates(lat, lon);
    if (!coordinates) {
      setHlsCatalog(null);
      setHlsCatalogStatus("invalid-location");
      return;
    }
    const controller = new AbortController();
    setHlsCatalog(null);
    setHlsCatalogStatus("loading");
    const timer = window.setTimeout(() => {
      fetchHlsCatalog(coordinates.latitude, coordinates.longitude, controller.signal).then((result) => {
        if (controller.signal.aborted) return;
        setHlsCatalog(result);
        setHlsCatalogStatus(result.partial ? "partial" : result.scenes.length ? "ready" : "no-data");
      }).catch(() => {
        if (!controller.signal.aborted) {
          setHlsCatalog(null);
          setHlsCatalogStatus("unavailable");
        }
      });
    }, 500);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [lat, lon]);
  const parsedECe = salinityECe.trim() === "" ? null : Number(salinityECe);
  const measuredECe = parsedECe !== null && Number.isFinite(parsedECe) && parsedECe >= 0 && parsedECe <= 40 ? parsedECe : null;
  const pathways = reactExports.useMemo(() => rankPathways({
    system: farmSystem,
    priority,
    soil,
    water,
    previousCrop: previous,
    horizon,
    salinityECe: measuredECe,
    rainMatchedEt0Mm: climate.etoMatchedRainMm,
    precipitationMinusEt0Mm: climate.waterBalance,
    heatDays: climate.heatDays,
    precipitationValidDays: climate.validDays,
    precipitationExpectedDays: climate.expectedDays,
    etoValidDays: climate.etoValidDays,
    etoCandidateDays: climate.etoCandidateDays
  }), [farmSystem, priority, soil, water, previous, horizon, measuredECe, climate.etoMatchedRainMm, climate.waterBalance, climate.heatDays, climate.validDays, climate.expectedDays, climate.etoValidDays, climate.etoCandidateDays]);
  const chosenPathway = pathways[selected];
  const hlsDemoCue = (hlsPointSample == null ? void 0 : hlsPointSample.available) ? hlsStatus === "archive" ? `Archived NASA HLS response verified ${TASHKENT_HLS_SNAPSHOT_VERIFIED_ON}; the live refresh did not return a usable result. Latest paired 30 m pixel is ${hlsPointSample.observedAt}, ${daysSinceObservation(hlsPointSample.observedAt)} days old. The saved response had ${hlsPointSample.observations.length}/${hlsPointSample.searchedScenes} paired scenes; historical context only, not current crop status.` : `Latest paired 30 m HLS point pixel: ${hlsPointSample.observedAt}, ${daysSinceObservation(hlsPointSample.observedAt)} days old. ${hlsPointSample.observations.length}/${hlsPointSample.searchedScenes} checked scenes returned a valid pair.` : hlsStatus === "loading" ? "NASA HLS point sampling is still loading. Use the live status in the panel; do not claim a pixel value until one appears." : hlsStatus === "no-clear-pixel" ? `${(hlsPointSample == null ? void 0 : hlsPointSample.searchedScenes) ?? 0} checked scenes returned no valid paired point pixel. That is not a full-archive conclusion.` : hlsStatus === "no-scenes" ? "No overlapping NASA HLS scenes were found for this location." : "No numeric NASA HLS point value is available for this location right now.";
  const rankingLabel = priority === "Save water" ? "water fit" : priority === "Build soil" ? "crop diversity" : priority === "Manage salinity" && measuredECe !== null ? "salinity reference coverage, then fit" : priority === "Manage salinity" ? "rotation balance until lab salinity is entered" : "rotation balance";
  reactExports.useEffect(() => setSelected(0), [pathways]);
  reactExports.useEffect(() => {
    var _a2;
    (_a2 = advisorRequest.current) == null ? void 0 : _a2.abort();
    setAdvisorBusy(false);
    setAdvisorAnswer("");
    setAdvisorChecks([]);
    setAdvisorSources([]);
    setAdvisorClaims([]);
    setAdvisorOutputMode(null);
    setAdvisorError("");
  }, [lat, lon, soil, measuredECe, water, farmSystem, previous, priority, horizon, selected, live, climate.rain, climate.rainReferenceDifferencePct, climate.longestDrySpellDays, climate.rootWetness, climate.rootWetnessNormal, climate.heatDays, climate.temp, climate.etoDaily, climate.etoMatchedRainMm, climate.waterBalance, climate.etoValidDays, climate.etoCandidateDays, climateHistory, hlsPointSample, hlsFieldSample, hlsCatalog, nexHorizon, soilContext, nisarCoverage, ecostressCoverage, mapLayer, mapObservationDate, regionalEvents, regionalStatus]);
  function getAdvisorSources(pathway) {
    var _a2, _b2, _c2, _d2, _e2;
    const sequence = (pathway == null ? void 0 : pathway.crops.slice(0, horizon).map((id) => {
      var _a3;
      return (_a3 = cropCatalog[id]) == null ? void 0 : _a3.label;
    }).filter(Boolean).join(" → ")) || "No sequence selected";
    const latestFieldSample = (hlsFieldSample == null ? void 0 : hlsFieldSample.available) ? hlsFieldSample.observations.at(-1) : null;
    const fieldEvidence = latestFieldSample ? ` Field sample: ${latestFieldSample.validSamples}/${latestFieldSample.requestedSamples} valid systematic sites on ${latestFieldSample.observedAt}; NDVI median ${latestFieldSample.ndvi.median.toFixed(3)} (IQR ${latestFieldSample.ndvi.lowerQuartile.toFixed(3)}–${latestFieldSample.ndvi.upperQuartile.toFixed(3)}), NDMI median ${latestFieldSample.ndmi.median.toFixed(3)} (IQR ${latestFieldSample.ndmi.lowerQuartile.toFixed(3)}–${latestFieldSample.ndmi.upperQuartile.toFixed(3)}). This is sample-site spread, not full-field coverage or an area-weighted average.` : "";
    return [
      ...climateHistoryStatus === "archive" && climateHistory ? [{ id: "nasa-power-snapshot", label: "NASA POWER archived Tashkent snapshot", url: climateHistory.sourceUrl, evidence: `The current request did not return data. This locally bundled snapshot was verified ${TASHKENT_POWER_SNAPSHOT_DATE} for exact demo coordinates 41.300000, 69.240000; use only as dated retrospective context, never as live weather.` }] : [],
      ...hlsStatus === "archive" ? [{ id: "nasa-hls-snapshot", label: "NASA HLS archived Tashkent point snapshot", url: "https://hls.gsfc.nasa.gov/data-products/", evidence: `This saved NASA HLS point response was verified ${TASHKENT_HLS_SNAPSHOT_VERIFIED_ON} for exact demo coordinates 41.300000, 69.240000. Its latest paired pixel is ${(hlsPointSample == null ? void 0 : hlsPointSample.available) ? hlsPointSample.observedAt : "unavailable"}; the live refresh did not return a usable result. It is historical point context, not current crop status or a field average, and it does not change rotation scores.` }] : [],
      ...(pathway == null ? void 0 : pathway.evidence) ? [{ id: "rotation-study", label: "Regional rotation study + FieldShift ranking", url: pathwaySourceUrl(pathway.evidence), evidence: `Study: ${pathway.evidence}. Selected sequence: ${sequence}. FieldShift heuristic scores: water ${pathway.values[0]}, diversity ${pathway.values[1]}, balance ${pathway.values[2]}; these are not yield estimates.` }] : [],
      ...live ? [{ id: "nasa-power", label: "NASA POWER daily climate", url: "https://power.larc.nasa.gov/docs/services/api/temporal/daily/", evidence: `${climate.periodStart}–${climate.periodEnd} UTC · ${Math.round(climate.rain)} mm precipitation · ${climate.temp.toFixed(1)} °C mean temperature · paired daily coverage ${climate.validDays}/${climate.expectedDays} days (${Math.round(climate.validDays / climate.expectedDays * 100)}%) · complete ET₀ inputs ${climate.etoValidDays}/${climate.etoCandidateDays} paired days · matched-date rain–ET₀ balance ${climate.waterBalance === null ? "unavailable" : `${Math.round(climate.waterBalance)} mm`} · ${climate.longestDrySpellDays} consecutive low-rain days. Recent POWER precipitation can include both IMERG Late and Final Run data. NASA advises an approximately 3.5-month lag for precipitation climate-trend analysis; this is a recent-screening window. Gridded climate context, not a field station.` }] : [],
      ...climateHistory ? [{ id: "nasa-power-history", label: "NASA POWER annual climate history", url: climateHistory.sourceUrl, evidence: `${climateHistory.startYear}–${climateHistory.endYear} · ${climateHistory.years.length} annual values · descriptive OLS slopes: precipitation ${climateHistory.annualRainfallTrendMmPerYear > 0 ? "+" : ""}${climateHistory.annualRainfallTrendMmPerYear.toFixed(2)} mm/year; mean temperature ${climateHistory.annualTemperatureTrendCPerDecade > 0 ? "+" : ""}${climateHistory.annualTemperatureTrendCPerDecade.toFixed(3)} °C/decade. Rain reconstructs annual totals from monthly mean daily PRECTOTCORR; temperature is day-weighted T2M. Gridded retrospective context only; slopes are not significance tests, climate attribution, forecasts, or crop-impact estimates. ${precipitationReviewSummary(climateHistory)}` }] : [],
      ...(climateHistory == null ? void 0 : climateHistory.precipitationReview.flaggedYears.length) ? [{ id: "nasa-power-release", label: "NASA POWER release guide", url: "https://power.larc.nasa.gov/docs/release-guide/", evidence: "NASA POWER publishes service and data release changes, including precipitation-sum corrections. Review the version history when investigating unusual annual values." }] : [],
      { id: "nasa-gibs", label: "NASA GIBS · selected map layer", url: "https://nasa-gibs.github.io/gibs-api-docs/access-basics/", evidence: `${getGibsLayerId(mapLayer)} · ${mapObservationDate ?? "date unavailable"} · regional browse imagery; its colors are not numeric point samples.` },
      ...(soilContext == null ? void 0 : soilContext.available) ? [{ id: "soilgrids", label: "ISRIC SoilGrids neighborhood model", url: "https://docs.isric.org/globaldata/soilgrids/wcs.html", evidence: `Q0.5 model context for 0–5 cm across about 1 km: pH ${((_a2 = soilContext.values.phWater) == null ? void 0 : _a2.toFixed(1)) ?? "unavailable"}, organic carbon ${((_b2 = soilContext.values.organicCarbon) == null ? void 0 : _b2.toFixed(1)) ?? "unavailable"} g/kg, clay ${((_c2 = soilContext.values.clayPct) == null ? void 0 : _c2.toFixed(1)) ?? "unavailable"}%. Not field tests.` }] : [],
      ...hlsPointSample || (hlsFieldSample == null ? void 0 : hlsFieldSample.available) || (hlsCatalog == null ? void 0 : hlsCatalog.scenes.length) ? [{ id: "nasa-hls", label: "NASA HLS point + field sample and CMR metadata", url: "https://hls.gsfc.nasa.gov/data-products/", evidence: `${(hlsPointSample == null ? void 0 : hlsPointSample.available) ? `${hlsPointSample.observations.length} clear paired 30 m point pixels; latest NDVI ${hlsPointSample.ndvi.toFixed(3)} and NDMI ${hlsPointSample.ndmi.toFixed(3)} on ${hlsPointSample.observedAt}, ${daysSinceObservation(hlsPointSample.observedAt)} days old.${hlsPointSample.failedScenes || hlsPointSample.failedCatalogs ? ` Partial result: ${hlsPointSample.failedScenes} scene and ${hlsPointSample.failedCatalogs} catalog requests failed.` : ""}` : (hlsPointSample == null ? void 0 : hlsPointSample.reason) === "sampling-incomplete" ? `The point sampler was incomplete: ${hlsPointSample.failedScenes} of ${hlsPointSample.searchedScenes} scene requests and ${hlsPointSample.failedCatalogs} catalog requests failed; no numeric point value is reported.` : (hlsPointSample == null ? void 0 : hlsPointSample.reason) === "no-clear-pixel" ? `${hlsPointSample.noValidPixelScenes} of ${hlsPointSample.searchedScenes} checked scenes returned no valid paired pixel; ${hlsPointSample.failedScenes} scene and ${hlsPointSample.failedCatalogs} catalog requests failed. This is not a full-archive conclusion.` : "No point pixel was sampled."}${fieldEvidence} ${(hlsCatalog == null ? void 0 : hlsCatalog.scenes[0]) ? `CMR separately lists tile ${hlsCatalog.scenes[0].title} on ${hlsCatalog.scenes[0].observedAt}; not a sampled pixel.` : ""} NDMI is a canopy-moisture proxy.` }] : [],
      ...(nexHorizon == null ? void 0 : nexHorizon.available) ? [{ id: "nasa-nex", label: "NASA NEX-GDDP-CMIP6 scenarios", url: "https://www.nccs.nasa.gov/data-collections/nex-gddp-cmip6/", evidence: `0.25° cell threshold years: SSP2-4.5 ${((_d2 = nexHorizon.scenarios.find((item) => item.id === "ssp245")) == null ? void 0 : _d2.crossingYear) ?? "unavailable"}, SSP5-8.5 ${((_e2 = nexHorizon.scenarios.find((item) => item.id === "ssp585")) == null ? void 0 : _e2.crossingYear) ?? "unavailable"}; ${nexHorizon.models.join(" + ")} subset relative to ${nexHorizon.baseline}. Not a local forecast.` }] : [],
      ...(nisarCoverage == null ? void 0 : nisarCoverage.available) ? [{ id: "nisar-cmr", label: "NISAR SME2 · CMR footprint metadata", url: "https://nisar-docs.asf.alaska.edu/sme2/", evidence: `CMR tile footprint date ${nisarCoverage.observedAt}; no soil-moisture pixel was sampled. Product is provisional.` }] : [],
      ...(ecostressCoverage == null ? void 0 : ecostressCoverage.available) ? [{ id: "ecostress-cmr", label: "NASA ECOSTRESS · CMR footprint metadata", url: "https://data.nasa.gov/dataset/ecostress-tiled-evaporative-stress-index-pt-jpl-instantaneous-l4-global-70-m-v003", evidence: `CMR tile footprint date ${ecostressCoverage.observedAt}; no ESI pixel was sampled. The product is an instantaneous model estimate.` }] : [],
      ...regionalStatus === "loaded" ? [{ id: "nasa-eonet", label: "NASA EONET regional events", url: "https://eonet.gsfc.nasa.gov/docs/v3", evidence: `${regionalEvents.length} matching curated open-event record(s) in the broad search area over the prior 30 days; this is not a farm alert.` }] : [],
      ...(pathway == null ? void 0 : pathway.salinityFit) ? [{ id: "fao-salinity", label: "FAO crop salinity reference + coverage", url: "https://www.fao.org/4/Y4263E/y4263e0e.htm", evidence: `Farmer-entered ECe ${measuredECe} dS/m · ${pathway.salinityFit.coveragePct}% of selected crop phases have quantitative reference coverage · FieldShift screening score ${pathway.salinityFit.score}/100, not predicted yield.` }] : []
    ];
  }
  async function askAdvisor() {
    var _a2, _b2, _c2, _d2, _e2, _f, _g, _h;
    (_a2 = advisorRequest.current) == null ? void 0 : _a2.abort();
    advisorRequest.current = null;
    setAdvisorBusy(true);
    setAdvisorError("");
    setAdvisorAnswer("");
    setAdvisorChecks([]);
    setAdvisorSources([]);
    setAdvisorClaims([]);
    setAdvisorOutputMode(null);
    let requestController = null;
    try {
      const p = pathways[selected];
      if (advisorStatus !== "ready") {
        const sequence = (p == null ? void 0 : p.crops.slice(0, horizon).map((id) => {
          var _a3;
          return (_a3 = cropCatalog[id]) == null ? void 0 : _a3.label;
        }).filter(Boolean).join(" → ")) || "No sequence selected";
        const climateNote = live ? `NASA POWER shows ${Math.round(climate.rain)} mm precipitation over the recent 12-month window with paired rain-temperature values on ${climate.validDays}/${climate.expectedDays} UTC days (${Math.round(climate.validDays / climate.expectedDays * 100)}% coverage)${climate.rainReferenceDifferencePct === null ? "" : `, ${climate.rainReferenceDifferencePct.toFixed(0)}% relative to the 2001–2020 MERRA-2 climatology reference (cross-product context, not a same-product anomaly)`}; the longest <1 mm/day spell is ${climate.longestDrySpellDays} days.` : "NASA POWER data is not currently available, so no recent climate value is included.";
        const climateHistoryNote = climateHistory ? `NASA POWER retrospective history ${climateHistory.startYear}–${climateHistory.endYear}: descriptive linear slopes are ${climateHistory.annualRainfallTrendMmPerYear.toFixed(2)} mm/year for precipitation and ${climateHistory.annualTemperatureTrendCPerDecade.toFixed(3)} °C/decade for temperature. These are gridded context only, not statistical significance, climate attribution, or a forecast. ${precipitationReviewSummary(climateHistory)}` : climateHistoryStatus === "loading" ? "NASA POWER long-term history is still loading; no long-term trend is included." : "NASA POWER long-term history is unavailable; no long-term trend is included.";
        const soilNote = (soilContext == null ? void 0 : soilContext.available) ? `ISRIC regional soil context (0–5 cm, ~1 km neighborhood) reports pH ${((_b2 = soilContext.values.phWater) == null ? void 0 : _b2.toFixed(1)) ?? "—"}, organic carbon ${((_c2 = soilContext.values.organicCarbon) == null ? void 0 : _c2.toFixed(1)) ?? "—"} g/kg, and clay ${((_d2 = soilContext.values.clayPct) == null ? void 0 : _d2.toFixed(1)) ?? "—"}%; these are model medians, not field tests.` : soilContextStatus === "no-data" ? "ISRIC returned no usable SoilGrids cells for this location; no gridded soil estimate is included." : soilContextStatus === "unavailable" ? "The ISRIC SoilGrids service was unavailable; no gridded soil estimate is included." : soilContextStatus === "invalid-location" ? "The field coordinates are invalid for the SoilGrids request; no gridded soil estimate is included." : soilContextStatus === "loading" ? "The SoilGrids request is still loading; no gridded soil estimate is included yet." : "ISRIC SoilGrids context has not been loaded; no gridded soil estimate is included.";
        const hlsNote = (hlsPointSample == null ? void 0 : hlsPointSample.available) ? `NASA HLS has ${hlsPointSample.observations.length} clear paired 30 m point observation${hlsPointSample.observations.length === 1 ? "" : "s"} in the last 12 months; latest NDVI ${hlsPointSample.ndvi.toFixed(3)} and NDMI ${hlsPointSample.ndmi.toFixed(3)} on ${hlsPointSample.observedAt} (${daysSinceObservation(hlsPointSample.observedAt)} days old)${daysSinceObservation(hlsPointSample.observedAt) > 30 ? ", archive context rather than current field condition" : ""}. NDMI is a canopy-moisture proxy, and none of these pixels is a field average.` : hlsStatus === "sampling-incomplete" ? `NASA HLS point sampling was incomplete (${(hlsPointSample == null ? void 0 : hlsPointSample.available) === false ? hlsPointSample.failedScenes : 0} scene failures, ${(hlsPointSample == null ? void 0 : hlsPointSample.available) === false ? hlsPointSample.failedCatalogs : 0} catalog failures); no numeric point value is included.` : hlsStatus === "unavailable" ? "NASA HLS point sampling was unavailable; no numeric point value is included." : (hlsPointSample == null ? void 0 : hlsPointSample.available) === false && hlsStatus === "no-clear-pixel" ? `${hlsPointSample.noValidPixelScenes} of ${hlsPointSample.searchedScenes} checked NASA HLS scenes returned no valid paired pixel; ${hlsPointSample.failedScenes} scene requests failed. This does not establish archive-wide absence.` : "No clear NASA HLS point pixel was returned for the scenes checked at this location.";
        const latestFieldSample = (hlsFieldSample == null ? void 0 : hlsFieldSample.available) ? hlsFieldSample.observations.at(-1) : null;
        const hlsFieldNote = latestFieldSample ? `NASA HLS systematic field sample: ${latestFieldSample.validSamples} of ${latestFieldSample.requestedSamples} sample sites had paired clear 30 m pixels on ${latestFieldSample.observedAt}. NDVI median ${latestFieldSample.ndvi.median.toFixed(3)} (sample-site IQR ${latestFieldSample.ndvi.lowerQuartile.toFixed(3)}–${latestFieldSample.ndvi.upperQuartile.toFixed(3)}); NDMI median ${latestFieldSample.ndmi.median.toFixed(3)} (sample-site IQR ${latestFieldSample.ndmi.lowerQuartile.toFixed(3)}–${latestFieldSample.ndmi.upperQuartile.toFixed(3)}). Not full-field coverage or an area-weighted estimate.` : "No HLS polygon sample has been loaded.";
        const hlsCatalogNote = (hlsCatalog == null ? void 0 : hlsCatalog.scenes[0]) ? `NASA CMR also lists ${hlsCatalog.scenes[0].sensor} granule ${hlsCatalog.scenes[0].title} (${hlsCatalog.scenes[0].observedAt}) covering the query point; this is tile metadata only and FieldShift has not sampled its pixel.` : "No recent NASA CMR HLS tile metadata is available for this query point.";
        const nisarNote = (nisarCoverage == null ? void 0 : nisarCoverage.available) ? `NASA CMR lists a matching provisional NISAR soil-moisture product footprint dated ${nisarCoverage.observedAt}; this is archive coverage metadata only, not a sampled soil-moisture value.` : "No NISAR pixel value or matching provisional footprint is included in this brief.";
        const ecostressNote = (ecostressCoverage == null ? void 0 : ecostressCoverage.available) ? `NASA CMR lists a matching ECOSTRESS PT-JPL ESI v003 70 m tile footprint dated ${ecostressCoverage.observedAt}; this is archive metadata only, not a sampled ESI pixel. The product estimates instantaneous actual-to-potential ET and is not a field diagnosis; raster access requires Earthdata Login.` : "No ECOSTRESS ESI pixel value is included; the archive footprint search has no match or is unavailable.";
        const mapNote = `NASA GIBS ${getGibsLayerId(mapLayer)} on ${mapObservationDate}: ${getMapLayerNote(mapLayer)}`;
        const eonetNote = regionalStatus === "loaded" ? "NASA EONET returned " + regionalEvents.length + " matching open event(s) in the broad search region over 30 days; curated regional context, not a farm alert." : "NASA EONET results unavailable or still loading; no event count is included.";
        setAdvisorAnswer(`The selected pathway is ${(p == null ? void 0 : p.name) ?? "unavailable"} (${sequence}) for a ${farmSystem === "dryland" ? "rainfed" : "irrigated"} farm with ${soil.toLowerCase()} soil and ${water.toLowerCase()} water availability. Relative screening scores are water ${(p == null ? void 0 : p.values[0]) ?? "-"}, diversity ${(p == null ? void 0 : p.values[1]) ?? "-"}, and balance ${(p == null ? void 0 : p.values[2]) ?? "-"}; these are rules-based heuristics, not yield or soil-health predictions. Regional evidence: ${(p == null ? void 0 : p.evidence) ?? "not available"}. ${climateNote} ${climateHistoryNote} ${soilNote} ${hlsNote} ${hlsStatus === "archive" ? `The HLS response is an archived snapshot verified ${TASHKENT_HLS_SNAPSHOT_VERIFIED_ON}; the current refresh did not return usable data.` : ""} ${hlsFieldNote} ${hlsCatalogNote} ${nisarNote} ${ecostressNote} ${eonetNote} ${mapNote}`);
        setAdvisorChecks([
          (soilContext == null ? void 0 : soilContext.available) ? "Compare the regional SoilGrids backdrop with a representative field composite soil test, including laboratory ECe if salinity matters." : "Collect a representative soil sample and confirm texture, pH, organic carbon, and laboratory ECe where salinity is a concern.",
          "Confirm crop species, cultivar, sowing window, residue plan, irrigation allocation, seed access, and market with a local agronomist.",
          "Compare the regional NASA signals with field observations and farm records before changing a rotation."
        ]);
        setAdvisorSources(getAdvisorSources(p));
        setAdvisorOutputMode("local");
        return;
      }
      let safeQuestion = question;
      for (const coordinate of [lat, lon]) {
        const numeric = Number(coordinate);
        if (!Number.isFinite(numeric)) continue;
        for (const spelling of /* @__PURE__ */ new Set([coordinate, String(numeric)])) {
          const escaped = spelling.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          safeQuestion = safeQuestion.replace(new RegExp(`(^|[^\\d.])${escaped}($|[^\\d.])`, "g"), "$1[location omitted]$2");
        }
      }
      const advisorContext = {
        cropSequence: p == null ? void 0 : p.crops.slice(0, horizon).map((id) => {
          var _a3;
          return (_a3 = cropCatalog[id]) == null ? void 0 : _a3.label;
        }),
        fieldSystem: farmSystem,
        soilTexture: soil,
        soilSalinityECe: measuredECe,
        waterAvailability: water,
        priority,
        soilGridsPHWater: (soilContext == null ? void 0 : soilContext.available) ? soilContext.values.phWater : null,
        soilGridsOrganicCarbonGkg: (soilContext == null ? void 0 : soilContext.available) ? soilContext.values.organicCarbon : null,
        soilGridsClayPct: (soilContext == null ? void 0 : soilContext.available) ? soilContext.values.clayPct : null,
        soilGridsValidCellsPH: (soilContext == null ? void 0 : soilContext.available) ? soilContext.validCells.phWater : null,
        soilGridsValidCellsOrganicCarbon: (soilContext == null ? void 0 : soilContext.available) ? soilContext.validCells.organicCarbon : null,
        soilGridsValidCellsClay: (soilContext == null ? void 0 : soilContext.available) ? soilContext.validCells.clayPct : null,
        hlsPointNdvi: (hlsPointSample == null ? void 0 : hlsPointSample.available) ? hlsPointSample.ndvi : null,
        hlsPointNdmi: (hlsPointSample == null ? void 0 : hlsPointSample.available) ? hlsPointSample.ndmi : null,
        hlsPointObservationDate: (hlsPointSample == null ? void 0 : hlsPointSample.available) ? hlsPointSample.observedAt : null,
        hlsPointObservationAgeDays: (hlsPointSample == null ? void 0 : hlsPointSample.available) ? daysSinceObservation(hlsPointSample.observedAt) : null,
        hlsPointSamplingStatus: hlsStatus,
        hlsPointSnapshotVerifiedOn: hlsStatus === "archive" ? TASHKENT_HLS_SNAPSHOT_VERIFIED_ON : null,
        hlsNdviObservations: (hlsPointSample == null ? void 0 : hlsPointSample.available) ? hlsPointSample.observations : [],
        hlsFieldObservations: (hlsFieldSample == null ? void 0 : hlsFieldSample.available) ? hlsFieldSample.observations.slice(-6) : [],
        hlsFieldSampleCount: (hlsFieldSample == null ? void 0 : hlsFieldSample.available) ? hlsFieldSample.sampleCount : null,
        hlsCatalogScene: ((_e2 = hlsCatalog == null ? void 0 : hlsCatalog.scenes[0]) == null ? void 0 : _e2.title) ?? null,
        hlsCatalogObservedAt: ((_f = hlsCatalog == null ? void 0 : hlsCatalog.scenes[0]) == null ? void 0 : _f.observedAt) ?? null,
        hlsCatalogSensor: ((_g = hlsCatalog == null ? void 0 : hlsCatalog.scenes[0]) == null ? void 0 : _g.sensor) ?? null,
        hlsCatalogTileId: ((_h = hlsCatalog == null ? void 0 : hlsCatalog.scenes[0]) == null ? void 0 : _h.tileId) ?? null,
        hlsImageServerL30Latest: (hlsCatalog == null ? void 0 : hlsCatalog.imageServerLatest.L30) ?? null,
        hlsImageServerS30Latest: (hlsCatalog == null ? void 0 : hlsCatalog.imageServerLatest.S30) ?? null,
        nexClimateCrossings: (nexHorizon == null ? void 0 : nexHorizon.available) ? nexHorizon.scenarios : [],
        nexClimateBaseline: (nexHorizon == null ? void 0 : nexHorizon.available) ? nexHorizon.baseline : null,
        nisarArchiveObservationDate: (nisarCoverage == null ? void 0 : nisarCoverage.available) ? nisarCoverage.observedAt : null,
        nisarArchiveGranuleId: (nisarCoverage == null ? void 0 : nisarCoverage.available) ? nisarCoverage.granuleId : null,
        ecostressArchiveObservationDate: (ecostressCoverage == null ? void 0 : ecostressCoverage.available) ? ecostressCoverage.observedAt : null,
        ecostressArchiveGranuleId: (ecostressCoverage == null ? void 0 : ecostressCoverage.available) ? ecostressCoverage.granuleId : null,
        eonetOpenEventCount: regionalStatus === "loaded" ? regionalEvents.length : null,
        recentRainMm: live ? Math.round(climate.rain) : null,
        powerPairedValidDays: live ? climate.validDays : null,
        powerPairedExpectedDays: live ? climate.expectedDays : null,
        powerPairedCoveragePct: live ? Math.round(climate.validDays / climate.expectedDays * 100) : null,
        powerHistoryStartYear: (climateHistory == null ? void 0 : climateHistory.startYear) ?? null,
        powerHistoryEndYear: (climateHistory == null ? void 0 : climateHistory.endYear) ?? null,
        powerAnnualRainTrendMmPerYear: (climateHistory == null ? void 0 : climateHistory.annualRainfallTrendMmPerYear) ?? null,
        powerAnnualTemperatureTrendCPerDecade: (climateHistory == null ? void 0 : climateHistory.annualTemperatureTrendCPerDecade) ?? null,
        rainfallReferenceDifferencePct: live && climate.rainReferenceDifferencePct !== null ? Math.round(climate.rainReferenceDifferencePct) : null,
        longestDrySpellDays: live ? climate.longestDrySpellDays : null,
        rootWetnessLatestMonth: live ? climate.rootWetness : null,
        rootWetnessMonthlyReference: live ? climate.rootWetnessNormal : null,
        rootWetnessMonth: live && climate.periodEnd ? `${climate.periodEnd.slice(0, 4)}-${climate.periodEnd.slice(4, 6)}` : null,
        heatDays35C: live ? climate.heatDays : null,
        meanTempC: live ? Number(climate.temp.toFixed(1)) : null,
        referenceEt0MeanMmDay: live ? climate.etoDaily : null,
        powerEt0RainMatchedMm: live ? climate.etoMatchedRainMm : null,
        precipitationMinusReferenceEt0Mm: live ? climate.waterBalance : null,
        powerEt0ValidDays: live ? climate.etoValidDays : null,
        powerEt0CandidateDays: live ? climate.etoCandidateDays : null,
        powerEt0CoveragePct: live && climate.etoCandidateDays > 0 ? Math.round(climate.etoValidDays / climate.etoCandidateDays * 100) : null,
        evidence: p == null ? void 0 : p.evidence,
        tradeoff: p == null ? void 0 : p.tradeoff,
        gibsMapLayer: getGibsLayerId(mapLayer),
        gibsMapDate: mapObservationDate
      };
      requestController = new AbortController();
      advisorRequest.current = requestController;
      const response = await fetch("/api/advisor", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: safeQuestion, context: advisorContext }), signal: requestController.signal });
      const body = await response.json();
      if (requestController.signal.aborted) return;
      if (!response.ok) throw new Error(body.error || "Advisor is unavailable.");
      const citedIds = Array.isArray(body.sourceRefs) ? body.sourceRefs.filter((item) => typeof item === "string") : [];
      const availableSources = getAdvisorSources(p);
      if (typeof body.summary !== "string" || body.summary.length > 300 || /\d/.test(body.summary)) throw new Error("The advisor returned an unverified numeric or field-specific summary. Try again.");
      if (!Array.isArray(body.evidenceClaims) || body.evidenceClaims.length > 5) throw new Error("The advisor returned no claim-level evidence. Try a more focused question.");
      const evidenceClaims = body.evidenceClaims.map((claim) => {
        if (!claim || typeof claim !== "object" || !("statement" in claim) || typeof claim.statement !== "string" || claim.statement.length > 260 || /\d/.test(claim.statement) || !("evidenceIds" in claim)) throw new Error("The advisor returned an unverifiable claim. Try a more focused question.");
        const ids = claim.evidenceIds;
        if (!Array.isArray(ids) || ids.length < 1 || ids.length > 4 || ids.some((id) => typeof id !== "string")) throw new Error("The advisor returned an unverifiable claim. Try a more focused question.");
        const evidenceIds = ids;
        const sources = availableSources.filter((source) => evidenceIds.includes(source.id));
        if (sources.length !== new Set(evidenceIds).size) throw new Error("The advisor cited evidence that is not loaded in this view. Try again.");
        return { statement: claim.statement, sources };
      });
      const perClaimIds = [...new Set(evidenceClaims.flatMap((claim) => claim.sources.map((source) => source.id)))].sort();
      const returnedIds = [...new Set(citedIds)].sort();
      if (perClaimIds.join("|") !== returnedIds.join("|")) throw new Error("The advisor evidence links did not match its claims. Try again.");
      const citedSources = availableSources.filter((source) => returnedIds.includes(source.id));
      if (returnedIds.length > 0 && citedSources.length === 0) throw new Error("The advisor returned no verifiable evidence links. Try a more focused question.");
      if (citedSources.length && !evidenceClaims.length) throw new Error("The advisor returned uncited field statements. Try a more focused question.");
      const fieldChecks = Array.isArray(body.fieldChecks) ? body.fieldChecks.filter((item) => typeof item === "string" && item.length <= 240 && !/\d/.test(item)).slice(0, 3) : [];
      if (!fieldChecks.length) throw new Error("The advisor did not return a usable local-validation check. Try a more focused question.");
      setAdvisorAnswer(body.summary || "No summary returned.");
      setAdvisorChecks(fieldChecks);
      setAdvisorClaims(evidenceClaims);
      setAdvisorSources([]);
      setAdvisorOutputMode("ai");
    } catch (e) {
      if (!(requestController == null ? void 0 : requestController.signal.aborted)) setAdvisorError(e instanceof Error ? e.message : "Could not reach the advisor.");
    } finally {
      if (!requestController || advisorRequest.current === requestController) {
        if (requestController) advisorRequest.current = null;
        setAdvisorBusy(false);
      }
    }
  }
  function downloadBrief() {
    var _a2, _b2, _c2, _d2, _e2, _f, _g;
    const p = pathways[selected];
    const lines = [
      "# FieldShift · field planning brief",
      "",
      `Generated: ${(/* @__PURE__ */ new Date()).toLocaleDateString()}`,
      `Location: ${lat}°, ${lon}°`,
      `Farm system: ${farmSystem === "dryland" ? "Rainfed / dryland" : "Irrigated"}`,
      `Soil texture: ${soil}`,
      `Measured soil salinity ECe: ${measuredECe === null ? "not provided" : `${measuredECe} dS/m`}`,
      `Water availability: ${water}`,
      `Previous crop: ${previous}`,
      `Planning priority: ${priority}`,
      `Crop phases displayed: ${horizon}`,
      "",
      `## NASA POWER · ${live && climate.periodStart && climate.periodEnd ? `${climate.periodStart}–${climate.periodEnd}` : "previous 12 complete months"}`,
      `- Precipitation: ${live ? `${Math.round(climate.rain)} mm` : "unavailable (NASA POWER data not loaded)"}`,
      `- Mean temperature: ${live ? `${climate.temp.toFixed(1)} °C` : "unavailable (NASA POWER data not loaded)"}`,
      `- Rainfall cross-product difference vs 2001–2020 MERRA-2 reference: ${live && climate.rainReferenceDifferencePct !== null ? `${climate.rainReferenceDifferencePct.toFixed(1)}%` : "unavailable"}`,
      `- Days with <1 mm rain: ${live ? climate.dry : "unavailable"}`,
      `- Longest continuous <1 mm/day rainfall spell: ${live ? `${climate.longestDrySpellDays} days` : "unavailable"}`,
      `- POWER GWETROOT modeled relative wetness: ${live && climate.rootWetness !== null ? `${climate.rootWetness.toFixed(2)} for ${climate.rootWetnessMonth}` : "unavailable"}`,
      `- Matched-month 2001–2020 GWETROOT climatology reference: ${live && climate.rootWetnessNormal !== null ? climate.rootWetnessNormal.toFixed(2) : "unavailable"}`,
      `- Days with maximum temperature ≥35 °C: ${live && climate.heatDays !== null ? climate.heatDays : "unavailable"}`,
      `- Mean VPD (derived): ${live && climate.vpd !== null ? `${climate.vpd.toFixed(2)} kPa` : "unavailable"}`,
      `- FAO-56 reference ET₀ (estimated mean): ${live ? `${((_a2 = climate.etoDaily) == null ? void 0 : _a2.toFixed(2)) ?? "unavailable"} mm/day` : "unavailable"}`,
      `- Rain − ET₀ balance on matched dates (${climate.etoValidDays}/${climate.etoCandidateDays} complete-input days): ${live && climate.waterBalance !== null ? `${Math.round(climate.waterBalance)} mm` : "unavailable"}`,
      `- GDD (base 10 °C, year-round heuristic): ${live ? Math.round(climate.gdd) : "unavailable"}`,
      "- Rainfall and dry-spell values use daily UTC GPM IMERG in POWER (~0.1° / 10 km); the spell is a regional screening signal, not a crop-stage drought measurement. GWETROOT is a different, coarse-grid model index (0–1), not SMAP or field-measured soil water.",
      "",
      `## NASA HLS point indices · NDVI + NDMI`,
      `- ${(hlsPointSample == null ? void 0 : hlsPointSample.available) ? `${hlsPointSample.observedAt}: NDVI ${hlsPointSample.ndvi.toFixed(3)} · NDMI ${hlsPointSample.ndmi.toFixed(3)} · ${daysSinceObservation(hlsPointSample.observedAt)} days before brief · ${hlsPointSample.cloudCoverPct}% scene cloud cover · ${hlsPointSample.observations.length} paired clear pixel${hlsPointSample.observations.length === 1 ? "" : "s"} at ${hlsPointSample.resolutionMeters} m${daysSinceObservation(hlsPointSample.observedAt) > 30 ? " · archive context" : ""}` : (hlsPointSample == null ? void 0 : hlsPointSample.reason) === "sampling-incomplete" ? `Incomplete: ${hlsPointSample.failedScenes}/${hlsPointSample.searchedScenes} scene requests failed and ${hlsPointSample.failedCatalogs} catalog requests failed; no numeric point result.` : (hlsPointSample == null ? void 0 : hlsPointSample.reason) === "no-clear-pixel" ? `No valid paired pixel in ${hlsPointSample.noValidPixelScenes}/${hlsPointSample.searchedScenes} checked scenes; ${hlsPointSample.failedScenes} scene and ${hlsPointSample.failedCatalogs} catalog requests failed. This is not a full-archive conclusion.` : "No HLS point pixel sampled for this location."}`,
      "- Paired cloud-screened point pixels, not a field average or crop diagnosis. NDMI is a NIR–SWIR1 canopy-moisture proxy, not direct leaf-water content or stress diagnosis.",
      ...hlsStatus === "archive" ? [`- Archived local snapshot verified ${TASHKENT_HLS_SNAPSHOT_VERIFIED_ON} at the exact demo pin (41.300000, 69.240000); the live refresh did not return a usable result. This snapshot is not current crop status and does not affect pathway ranks.`] : [],
      "",
      "## NASA HLS field sample · systematic sites inside the selected polygon",
      ...(hlsFieldSample == null ? void 0 : hlsFieldSample.available) ? hlsFieldSample.observations.map((item) => [
        `- ${item.observedAt} · ${item.scene} · NDVI median ${item.ndvi.median.toFixed(4)} (IQR ${item.ndvi.lowerQuartile.toFixed(4)}–${item.ndvi.upperQuartile.toFixed(4)}) · NDMI median ${item.ndmi.median.toFixed(4)} (IQR ${item.ndmi.lowerQuartile.toFixed(4)}–${item.ndmi.upperQuartile.toFixed(4)}) · ${item.validSamples}/${item.requestedSamples} paired clear sample sites · ${item.cloudCoverPct}% whole-scene cloud cover`,
        ...item.samples.map((site) => {
          var _a3, _b3;
          return `  - Site ${site.siteNumber} (${site.latitude.toFixed(6)}, ${site.longitude.toFixed(6)}) · NDVI ${((_a3 = site.ndvi) == null ? void 0 : _a3.toFixed(4)) ?? "no paired value"} · NDMI ${((_b3 = site.ndmi) == null ? void 0 : _b3.toFixed(4)) ?? "no paired value"}`;
        })
      ].join("\n")) : ["- Not sampled. Draw or import a field boundary and explicitly request HLS sampling."],
      "- Sample-site statistics from at most twelve systematic 30 m locations inside the user polygon. They are not a complete raster, area-weighted field mean, or valid-area percentage; NDMI is a canopy-moisture proxy, not leaf-water content or a stress diagnosis.",
      "- NASA HLS v2 User Guide: https://lpdaac.usgs.gov/documents/1698/HLS_User_Guide_V2.pdf",
      "",
      "### HLS archive cross-check · NASA CMR vs ImageServer",
      ...(hlsCatalog == null ? void 0 : hlsCatalog.scenes.length) ? [
        ...hlsCatalog.scenes.map((scene) => {
          const serviceDate = hlsCatalog.imageServerLatest[scene.sensor];
          return `- Latest ${scene.sensor} CMR granule intersecting this point: ${scene.title} · ${scene.observedAt} · tile ${scene.tileId} · CMR ${scene.conceptId}${serviceDate && scene.observedAt > serviceDate ? " · newer than numeric service extent" : ""}`;
        }),
        `- ImageServer global catalog end dates: S30 ${hlsCatalog.imageServerLatest.S30 ?? "unavailable"} · L30 ${hlsCatalog.imageServerLatest.L30 ?? "unavailable"}`,
        `- Newer CMR granules than matching ImageServer time extents: ${hlsCatalog.scenes.filter((scene) => {
          const end = hlsCatalog.imageServerLatest[scene.sensor];
          return Boolean(end && scene.observedAt > end);
        }).map((scene) => scene.sensor).join(", ") || "none observed in the returned metadata"}`,
        "- CMR represents granule footprints intersecting the query point; it does not confirm a clear or valid pixel. FieldShift has not sampled pixels from these granules. ImageServer dates are global service extents, not local point dates."
      ] : [
        `- ${hlsCatalogStatus === "no-data" ? "No recent CMR HLS granule metadata returned for this point." : hlsCatalogStatus === "unavailable" ? "NASA CMR / ImageServer catalog cross-check unavailable." : "CMR / ImageServer catalog lookup still loading or incomplete."}`
      ],
      "",
      ...(hlsPointSample == null ? void 0 : hlsPointSample.available) ? [`### Clear HLS pixel observations · last 12 months`, ...hlsPointSample.observations.map((item) => `- ${item.observedAt}: NDVI ${item.ndvi.toFixed(3)} · NDMI ${item.ndmi.toFixed(3)} · ${item.cloudCoverPct}% scene cloud cover · ${item.scene}`), "- Gaps indicate scenes or pixels excluded by cloud masking; do not interpolate as measured values.", ""] : [],
      "## NASA NEX-GDDP-CMIP6 · climate scenario threshold",
      ...(nexHorizon == null ? void 0 : nexHorizon.available) ? [`- NASA NEX 0.25° (~25 km) cell center ${nexHorizon.gridCellCenter.latitude.toFixed(3)}°, ${nexHorizon.gridCellCenter.longitude.toFixed(3)}°; crossing product uses the public two-model COG subset (GFDL-CM4, GISS-E2-1-G), not all 35 GCMs.`, ...nexHorizon.scenarios.map((item) => `- ${item.label}: ${item.crossingYear ?? "not available"} · year the cell's daily mean temperature crosses +2°C relative to ${nexHorizon.baseline}`), "- Coarse climate-scenario context, not a local weather forecast, measured temperature, or predicted crop impact.", ""] : ["- Scenario data unavailable for this location.", ""],
      "## NASA GIBS imagery",
      `- Layer: ${getGibsLayerId(mapLayer)}`,
      `- Requested tile date: ${mapObservationDate} UTC${mapLayer !== "ndvi" && gibsLayerDateStatus === "unavailable" ? " (latency-based fallback; GIBS date catalog unavailable)" : ""}`,
      `- SMAP analysis-update collection: ${(smapCollection == null ? void 0 : smapCollection.title) ?? "unavailable"} (V${(smapCollection == null ? void 0 : smapCollection.version) ?? "unavailable"})`,
      `- Layer interpretation: ${getMapLayerNote(mapLayer)}`,
      "",
      "## Selected crop sequence",
      "- Horizon interpretation: repeated crop patterns extend the source sequence only to fill the selected phases; added phases are planning projections, not study outcomes.",
      `- ${(p == null ? void 0 : p.crops.slice(0, horizon).map((id) => cropCatalog[id].label).join(" → ")) || "None"}`,
      `- Regional evidence: ${(p == null ? void 0 : p.evidence) || "Not available"}`,
      `- Trade-off: ${(p == null ? void 0 : p.tradeoff) || "Not available"}`,
      `- Core pathway heuristic scores (each clamped to 30–90): water fit ${p == null ? void 0 : p.values[0]}, crop diversity ${p == null ? void 0 : p.values[1]}, sequence stability ${p == null ? void 0 : p.values[2]}`,
      `- Water-fit rationale: ${((_b2 = p == null ? void 0 : p.scoreReasons) == null ? void 0 : _b2[0]) ?? "Not available"}`,
      `- Crop-diversity rationale: ${((_c2 = p == null ? void 0 : p.scoreReasons) == null ? void 0 : _c2[1]) ?? "Not available"}`,
      `- Rotation-balance rationale: ${((_d2 = p == null ? void 0 : p.scoreReasons) == null ? void 0 : _d2[2]) ?? "Not available"}`,
      `- Soil-health limitation: ${priority === "Build soil" ? "Crop-family diversity is a proxy; this brief does not estimate soil-health change." : "Pathway screens do not estimate soil-health change."}`,
      `- Salinity screen: ${(p == null ? void 0 : p.salinityFit) ? `${p.salinityFit.score}/100 with ${p.salinityFit.coveragePct}% crop-phase reference coverage` : "not calculated"}`,
      "",
      "## Data interpretation",
      "This decision-support brief is not a crop prescription, yield/profit forecast, or field diagnosis. NASA GIBS imagery and SMAP moisture are regional signals; validate with field soil tests and local agronomy. NASA EONET context is not an alert service. Crop rotation references are site-specific; confirm crop, cultivar, calendar, salinity, irrigation, and markets locally. NASA POWER precipitation uses a roughly 10 km GPM IMERG grid; its meteorology and solar parameters use different, generally coarser native grids. The longest dry spell counts consecutive UTC days below 1 mm during the displayed period; it does not represent root-zone water or crop-stage stress. POWER GWETROOT is a coarse-grid MERRA-2/GEOS-IT model-based relative saturation index (0–1) for roughly 0–100 cm depth; it is not the SMAP product, volumetric water content, or a field probe reading. Recent near-real-time model values can use a different production stream than the 2001–2020 POWER climatology reference; treat the matched-month climatology reference as context, not a validated soil-moisture anomaly. Recent daily rainfall uses 0.1° GPM IMERG, while the 2001–2020 MERRA-2 rainfall climatology reference is a coarser, different product; their displayed contrast is not a like-for-like rainfall anomaly.",
      "",
      "## Sources",
      "- NASA POWER: https://power.larc.nasa.gov/",
      "- NASA POWER precipitation sources and grid details: https://power.larc.nasa.gov/docs/methodology/data/sources/",
      "- NASA GMAO MERRA-2 `GWETROOT` definition and units: https://gs6101-gmao.gsfc.nasa.gov/gmao-products/merra-2/faq_merra-2/",
      "- NASA HLS v2 data products (L30 + S30): https://hls.gsfc.nasa.gov/data-products/",
      "- NASA HLS data access and latency: https://hls.gsfc.nasa.gov/data-access-and-tools/",
      "- NASA CMR Search API: https://cmr.earthdata.nasa.gov/search/site/docs/search/api.html",
      "- NASA HLS Sentinel-2 ImageServer metadata: https://gis.earthdata.nasa.gov/portal/rest/services/nasa_lp_daac/HLSS30_v2_Service/ImageServer?f=pjson",
      "- NASA HLS Landsat ImageServer metadata: https://gis.earthdata.nasa.gov/portal/rest/services/nasa_lp_daac/HLSL30_v2_Service/ImageServer?f=pjson",
      "- FAO crop salinity response: https://www.fao.org/4/Y4263E/y4263e0e.htm",
      "- NASA GIBS: https://earthdata.nasa.gov/gibs",
      "- NASA GPM IMERG layer: https://gibs.earthdata.nasa.gov/layer-metadata/v1.0/IMERG_Precipitation_Rate_30min.json",
      "- NASA EONET: https://eonet.gsfc.nasa.gov/docs/v3",
      "- NASA NEX-GDDP-CMIP6: https://www.nccs.nasa.gov/data-collections/nex-gddp-cmip6/",
      "- NASA NEX public climate COG archive and model listing: https://registry.opendata.aws/nex-gddp-cmip6/",
      "- NASA ARSET crossing-product description: https://disasters.nasa.gov/sites/default/files/2024-07/Drought_Part3_FINAL.pdf",
      "- NASA ARSET 2°C baseline context: https://appliedsciences.nasa.gov/sites/default/files/2023-09/ClimateRiskAssessments_Part2.pdf",
      `- Selected rotation evidence (${(p == null ? void 0 : p.evidence) || "unavailable"}): ${p ? pathwaySourceUrl(p.evidence) : "unavailable"}`,
      "- Karshi rotation study: https://www.frontiersin.org/journals/agronomy/articles/10.3389/fagro.2024.1453976/full",
      "- Tashkent cotton rotation study: https://dergipark.org.tr/en/pub/ejss/article/73444",
      "- Khorezm cotton rotation study: https://agris.fao.org/search/en/records/674867fc7625988a371b20d1",
      ""
    ];
    if (live) {
      const temperatureLine = lines.findIndex((line) => line.startsWith("- Mean temperature:"));
      if (temperatureLine >= 0) {
        lines.splice(temperatureLine + 1, 0, `- Valid paired rain + temperature dates: ${climate.validDays}/${climate.expectedDays} UTC days (${Math.round(climate.validDays / climate.expectedDays * 100)}% coverage)`);
        lines.splice(temperatureLine + 2, 0, "- Rainfall timing: recent daily IMERG can include both Late and Final Run data. NASA recommends an approximately 3.5-month cutoff for precipitation climate-trend analysis; this 12-month window is recent-condition screening, not a final archive trend.");
      }
    }
    const soilSection = [
      "## ISRIC SoilGrids · optional regional context",
      ...(soilContext == null ? void 0 : soilContext.available) ? [
        `- Water pH, 0–5 cm: ${((_e2 = soilContext.values.phWater) == null ? void 0 : _e2.toFixed(1)) ?? "unavailable"} (${soilContext.validCells.phWater} valid cells)`,
        `- Organic carbon, 0–5 cm: ${((_f = soilContext.values.organicCarbon) == null ? void 0 : _f.toFixed(1)) ?? "unavailable"} g/kg (${soilContext.validCells.organicCarbon} valid cells)`,
        `- Clay, 0–5 cm: ${((_g = soilContext.values.clayPct) == null ? void 0 : _g.toFixed(1)) ?? "unavailable"}% (${soilContext.validCells.clayPct} valid cells)`,
        "- Q0.5 median model predictions from 250 m cells summarized across an approximately 1 km neighborhood; regional context, not field lab results or measured salinity."
      ] : [soilContextStatus === "no-data" ? "- No usable SoilGrids cells were returned for this location." : soilContextStatus === "unavailable" ? "- SoilGrids service unavailable; no values are included." : soilContextStatus === "invalid-location" ? "- Coordinates were invalid for the SoilGrids request; no values are included." : soilContextStatus === "loading" ? "- Request still loading; no values are included yet." : "- Not loaded; no SoilGrids values are included."],
      ""
    ];
    lines.splice(lines.indexOf("## NASA HLS point indices · NDVI + NDMI"), 0, ...soilSection);
    const climateHistorySection = [
      "## NASA POWER long-term climate history",
      ...climateHistoryStatus === "archive" ? [`- Offline fallback: NASA POWER values for the exact Tashkent demo coordinate (41.300000, 69.240000), copied from the embedded chart workbook and verified ${TASHKENT_POWER_SNAPSHOT_DATE}. The live refresh did not return data; this is not current weather.`] : [],
      ...climateHistory ? [
        `- ${climateHistory.startYear}–${climateHistory.endYear}: ${climateHistory.years.length} annual values; descriptive OLS precipitation slope ${climateHistory.annualRainfallTrendMmPerYear.toFixed(2)} mm/year and temperature slope ${climateHistory.annualTemperatureTrendCPerDecade.toFixed(3)} °C/decade.`,
        `- ${precipitationReviewSummary(climateHistory)}`,
        ...climateHistory.years.map((point) => `- ${point.year}: precipitation ${point.precipitationMm.toFixed(1)} mm · mean temperature ${point.meanTemperatureC.toFixed(2)} °C · ${point.validMonths}/12 paired months.`),
        "- PRECTOTCORR monthly mean daily rates are multiplied by calendar days and summed by year; T2M monthly means are weighted by month length. Only full years with all 12 valid paired months are included.",
        "- Retrospective gridded context only. The slopes are not significance tests, climate attribution, forecasts, or crop-impact estimates."
      ] : [`- ${climateHistoryStatus === "loading" ? "Request still loading; no long-term values are included yet." : climateHistoryStatus === "invalid-location" ? "Coordinates were invalid; no long-term values are included." : `Unavailable${climateHistoryError ? `: ${climateHistoryError}` : "."}`}`],
      "- NASA POWER Monthly API: https://power.larc.nasa.gov/docs/services/api/temporal/monthly/",
      "- NASA POWER release guide: https://power.larc.nasa.gov/docs/release-guide/",
      "- NIST modified z-score guidance: https://itl.nist.gov/div898/handbook/eda/section3/eda35h.htm",
      ""
    ];
    lines.splice(lines.indexOf("## NASA HLS point indices · NDVI + NDMI"), 0, ...climateHistorySection);
    const nisarSection = [
      "## NASA NISAR SME2 · archive coverage only",
      ...(nisarCoverage == null ? void 0 : nisarCoverage.available) ? [
        `- Latest CMR footprint matching this coordinate: ${nisarCoverage.observedAt}`,
        `- Granule: ${nisarCoverage.granuleId}`,
        "- No NISAR pixel value was sampled. The 200 m SME2 product is provisional and not yet fully calibrated; use only for cautious exploration. Granule download requires a free Earthdata Login.",
        ...nisarCoverage.dataUrl ? [`- NASA ASF granule: ${nisarCoverage.dataUrl}`] : []
      ] : [`- ${nisarStatus === "no-data" ? "No matching granule footprint found." : nisarStatus === "unavailable" ? "CMR unavailable." : "Archive search is still loading or coordinates are invalid."}`, "- No soil-moisture value is inferred from missing archive coverage."],
      ""
    ];
    lines.splice(lines.indexOf("## NASA GIBS imagery"), 0, ...nisarSection);
    const ecostressSection = [
      "## NASA ECOSTRESS PT-JPL ESI v003 · 70 m archive footprint",
      ...(ecostressCoverage == null ? void 0 : ecostressCoverage.available) ? [
        `- Latest NASA CMR tile footprint intersecting this coordinate: ${ecostressCoverage.observedAt}`,
        `- Granule: ${ecostressCoverage.granuleId}`,
        "- Metadata only: FieldShift did not read an ESI pixel. The instantaneous PT-JPL product estimates actual-to-potential evapotranspiration; it is not a daily mean or a field diagnosis. Tile pixels may be cloudy or no-data. Access to the raster requires Earthdata Login."
      ] : [`- ${ecostressStatus === "no-data" ? "No matching global ESI tile footprint found." : ecostressStatus === "unavailable" ? "NASA CMR unavailable." : "Archive search is still loading or coordinates are invalid."}`, "- No ESI value or plant-water-stress inference is included."],
      ""
    ];
    lines.splice(lines.indexOf("## NASA GIBS imagery"), 0, ...ecostressSection);
    const eonetSection = [
      "## NASA EONET · broad-region event context",
      `- Query result: ${regionalStatus === "loaded" ? `${regionalEvents.length} matching open event(s) in the broad search region` : `unavailable (${regionalStatus})`}`,
      "- The query covers curated open wildfire, severe-storm, drought, and flood event records over the prior 30 days.",
      "- Regional context only, not a field alert or hazard assessment; zero matches do not establish that hazards are absent.",
      "- NASA EONET v3 API: https://eonet.gsfc.nasa.gov/docs/v3",
      ""
    ];
    lines.splice(lines.indexOf("## NASA GIBS imagery"), 0, ...eonetSection);
    lines.splice(
      lines.indexOf("## Sources") + 1,
      0,
      "- ISRIC SoilGrids WCS and regional-use guidance: https://docs.isric.org/globaldata/soilgrids/wcs.html",
      "- NASA POWER Monthly and Annual API: https://power.larc.nasa.gov/docs/services/api/temporal/monthly/",
      "- SoilGrids properties, units, and prediction quantiles: https://docs.isric.org/globaldata/soilgrids/SoilGrids_faqs_01.html",
      "- NASA ECOSTRESS ESI v003 product and algorithm summary: https://ecostress.jpl.nasa.gov/data",
      "- NASA ECOSTRESS PT-JPL ESI v003 dataset: https://data.nasa.gov/dataset/ecostress-tiled-evaporative-stress-index-pt-jpl-instantaneous-l4-global-70-m-v003"
    );
    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" }), url = URL.createObjectURL(blob), link = document.createElement("a");
    link.href = url;
    link.download = "fieldshift-planning-brief.md";
    link.click();
    URL.revokeObjectURL(url);
  }
  function downloadEvidenceGeoJSON() {
    var _a2, _b2, _c2, _d2, _e2;
    if (!fieldCoordinates) return;
    const { latitude, longitude } = fieldCoordinates;
    const pathway = pathways[selected];
    const features = [];
    const point = (properties, coords = [longitude, latitude]) => features.push({ type: "Feature", geometry: { type: "Point", coordinates: coords }, properties });
    point({
      featureType: "FieldShift planning point",
      farmSystem,
      soilTexture: soil,
      waterAvailability: water,
      previousCrop: previous,
      planningPriority: priority,
      cropPhases: horizon,
      selectedRotation: (pathway == null ? void 0 : pathway.name) ?? null,
      selectedCropSequence: (pathway == null ? void 0 : pathway.crops.slice(0, horizon).map((id) => {
        var _a3;
        return (_a3 = cropCatalog[id]) == null ? void 0 : _a3.label;
      })) ?? [],
      selectedCropSequenceInterpretation: "Repeated crop patterns extend the source sequence only to fill selected phases; added phases are planning projections, not study outcomes.",
      relativeHeuristicScores: pathway ? { waterFit: pathway.values[0], cropDiversity: pathway.values[1], rotationBalance: pathway.values[2], salinityFit: ((_a2 = pathway.salinityFit) == null ? void 0 : _a2.score) ?? null } : null,
      scoreRationale: pathway ? { waterFit: ((_b2 = pathway.scoreReasons) == null ? void 0 : _b2[0]) ?? null, cropDiversity: ((_c2 = pathway.scoreReasons) == null ? void 0 : _c2[1]) ?? null, rotationBalance: ((_d2 = pathway.scoreReasons) == null ? void 0 : _d2[2]) ?? null } : null,
      scoreScale: "Core scores 30-90; optional salinity screen 0-100.",
      salinityFitCoveragePct: ((_e2 = pathway == null ? void 0 : pathway.salinityFit) == null ? void 0 : _e2.coveragePct) ?? null,
      soilPriorityLimit: "Build soil sorts by crop-family diversity proxy; no soil-health change is estimated.",
      measuredLabECe_dS_m: measuredECe,
      geometryMeaning: "Farmer-selected query point; this is not the outline or area of a farm field."
    });
    if (fieldBoundary) features.push({ type: "Feature", geometry: { type: "Polygon", coordinates: fieldBoundary }, properties: {
      featureType: "User-supplied farm field boundary",
      source: "Drawn or imported locally in FieldShift",
      coordinateOrder: "RFC 7946 GeoJSON: longitude, latitude in WGS 84.",
      sentToNasaAsGeometry: false,
      interpretation: "User-provided outline. For HLS sampling, the browser derives up to twelve interior sample sites and sends those sites to NASA LP DAAC; this polygon itself is not sent as a NASA area request."
    } });
    if (live) point({
      featureType: "NASA POWER daily climate summary",
      source: "NASA POWER Daily + Climatology APIs",
      startDate: climate.periodStart,
      endDate: climate.periodEnd,
      precipitationMm: Math.round(climate.rain),
      pairedRainTemperatureDays: climate.validDays,
      expectedCalendarDays: climate.expectedDays,
      pairedDayCoveragePct: Math.round(climate.validDays / climate.expectedDays * 100),
      precipitationTrendCutoffGuidance: "Recent daily NASA POWER IMERG data can mix Late and Final Run values. NASA recommends ending precipitation climate-trend analyses about 3.5 months behind near-real-time; this window is recent-condition screening.",
      rainfallReferenceDifferencePct: climate.rainReferenceDifferencePct,
      meanTemperatureC: Number(climate.temp.toFixed(2)),
      lowRainDays: climate.dry,
      longestDrySpellDays: climate.longestDrySpellDays,
      rootWetnessModelIndex: climate.rootWetness,
      rootWetnessMonth: climate.rootWetnessMonth,
      heatDaysAtLeast35C: climate.heatDays,
      meanVpdKPa: climate.vpd,
      meanReferenceET0MmDay: climate.etoDaily,
      rainOnEt0MatchedDatesMm: climate.etoMatchedRainMm,
      et0ValidDays: climate.etoValidDays,
      et0CandidateDays: climate.etoCandidateDays,
      precipitationMinusReferenceET0MatchedDatesMm: climate.waterBalance,
      interpretation: "Gridded climate/reanalysis summary at the selected query point. POWER parameters have different native grid resolutions; ET0 and VPD are derived estimates. The rain-minus-ET0 total uses only the same UTC dates with complete ET0 inputs; coverage is counted separately. Not a weather station, soil probe, crop water requirement, or irrigation prescription.",
      sourceUrl: "https://power.larc.nasa.gov/docs/services/api/temporal/daily/"
    });
    if (climateHistory) point({
      featureType: "NASA POWER annual climate history",
      source: climateHistory.source,
      startYear: climateHistory.startYear,
      endYear: climateHistory.endYear,
      responseStatus: climateHistoryStatus === "archive" ? "verified-local-archive-snapshot" : "live-nasa-response",
      verifiedSnapshotDate: climateHistoryStatus === "archive" ? TASHKENT_POWER_SNAPSHOT_DATE : null,
      snapshotCoordinates: climateHistoryStatus === "archive" ? { latitude: 41.3, longitude: 69.24 } : null,
      annualValues: climateHistory.years,
      descriptiveOlsPrecipitationSlopeMmPerYear: climateHistory.annualRainfallTrendMmPerYear,
      descriptiveOlsTemperatureSlopeCPerDecade: climateHistory.annualTemperatureTrendCPerDecade,
      precipitationReview: climateHistory.precipitationReview,
      precipitationMethod: climateHistory.precipitationMethod,
      temperatureMethod: climateHistory.temperatureMethod,
      interpretation: climateHistory.interpretation,
      sourceUrl: climateHistory.sourceUrl
    });
    if (soilContext == null ? void 0 : soilContext.available) point({
      featureType: "ISRIC SoilGrids regional context",
      source: soilContext.source,
      values: soilContext.values,
      validCellCounts: soilContext.validCells,
      depthCm: soilContext.depthCm,
      pixelResolutionMeters: soilContext.pixelResolutionMeters,
      neighborhoodRadiusMeters: soilContext.neighborhoodRadiusMeters,
      prediction: soilContext.prediction,
      interpretation: "Q0.5 model predictions summarized around the query point; not field measurements or a soil laboratory result.",
      sourceUrl: "https://docs.isric.org/globaldata/soilgrids/wcs.html"
    });
    if (hlsPointSample == null ? void 0 : hlsPointSample.available) for (const observation of hlsPointSample.observations) point({
      featureType: "NASA HLS paired point observation",
      source: "NASA LP DAAC HLS v2",
      observedAt: observation.observedAt,
      ndvi: observation.ndvi,
      ndmi: observation.ndmi,
      cloudCoverPct: observation.cloudCoverPct,
      scene: observation.scene,
      resolutionMeters: 30,
      sensor: observation.scene.includes(".L30.") ? "Landsat 8/9" : "Sentinel-2",
      ageDays: daysSinceObservation(observation.observedAt),
      responseMode: hlsStatus === "archive" ? "archived-local-snapshot" : "live-NASA-response",
      snapshotVerifiedOn: hlsStatus === "archive" ? TASHKENT_HLS_SNAPSHOT_VERIFIED_ON : null,
      interpretation: "One cloud-screened 30 m point pixel, not a field average. NDMI is a canopy-moisture proxy; gaps are not interpolated and neither index diagnoses crop stress.",
      sourceUrl: "https://hls.gsfc.nasa.gov/data-products/"
    });
    if (fieldBoundary && (hlsFieldSample == null ? void 0 : hlsFieldSample.available)) for (const observation of hlsFieldSample.observations) {
      features.push({ type: "Feature", geometry: { type: "Polygon", coordinates: fieldBoundary }, properties: {
        featureType: "NASA HLS systematic sample-site summary",
        source: "NASA LP DAAC HLS v2 ImageServer",
        observedAt: observation.observedAt,
        scene: observation.scene,
        cloudCoverPctWholeScene: observation.cloudCoverPct,
        sampleCount: observation.requestedSamples,
        pairedClearSampleSiteCount: observation.validSamples,
        resolutionMeters: 30,
        ndvi: observation.ndvi,
        ndmi: observation.ndmi,
        ndmiMeaning: "Canopy-moisture proxy; not direct leaf-water content or a stress diagnosis.",
        interpretation: "Median and interquartile range summarize only paired cloud-screened pixels at systematic sites inside this outline. Not a complete raster, full-field coverage statistic, area-weighted field mean, crop diagnosis, or yield estimate.",
        sourceUrl: "https://lpdaac.usgs.gov/documents/1698/HLS_User_Guide_V2.pdf"
      } });
      for (const site of observation.samples) features.push({ type: "Feature", geometry: { type: "Point", coordinates: [site.longitude, site.latitude] }, properties: {
        featureType: "NASA HLS systematic sample-site observation",
        source: "NASA LP DAAC HLS v2 ImageServer",
        observedAt: observation.observedAt,
        scene: observation.scene,
        sampleSite: site.siteNumber,
        resolutionMeters: 30,
        pairedClearPixel: site.ndvi !== null && site.ndmi !== null,
        ndvi: site.ndvi,
        ndmi: site.ndmi,
        ndmiMeaning: "Canopy-moisture proxy; not direct leaf-water content or a stress diagnosis.",
        interpretation: "One requested systematic sample location matched to the NASA ImageServer identify response. Null indices mean no paired valid value was returned; multiple sites may fall in the same 30 m pixel. This is not a complete-raster or area-weighted estimate.",
        sourceUrl: "https://hls.gsfc.nasa.gov/data-products/"
      } });
    }
    if (hlsCatalog) for (const scene of hlsCatalog.scenes) features.push({ type: "Feature", geometry: null, properties: {
      featureType: "NASA HLS CMR granule metadata",
      source: "NASA EOSDIS Common Metadata Repository",
      observedAt: scene.observedAt,
      updatedAt: scene.updatedAt,
      granuleTitle: scene.title,
      conceptId: scene.conceptId,
      sensor: scene.sensor,
      tileId: scene.tileId,
      imageServerGlobalCatalogEndDate: hlsCatalog.imageServerLatest[scene.sensor],
      imageServerL30GlobalCatalogEndDate: hlsCatalog.imageServerLatest.L30,
      imageServerS30GlobalCatalogEndDate: hlsCatalog.imageServerLatest.S30,
      pixelValueSampled: false,
      clearPixelConfirmed: false,
      queryPointGeometryIncluded: false,
      interpretation: "CMR granule spatial metadata indicates tile coverage intersects the query point; no pixel or QA value was sampled. ImageServer dates are global service time extents. A newer CMR date indicates a catalog mismatch only; it does not establish why the service differs or whether a valid pixel exists.",
      sourceUrl: `https://cmr.earthdata.nasa.gov/search/concepts/${scene.conceptId}`,
      cmrSearchApi: "https://cmr.earthdata.nasa.gov/search/site/docs/search/api.html"
    } });
    if (nexHorizon == null ? void 0 : nexHorizon.available) point({
      featureType: "NASA NEX-GDDP-CMIP6 grid-cell scenario summary",
      source: nexHorizon.source,
      gridCellResolutionDegrees: nexHorizon.gridResolutionDegrees,
      baseline: nexHorizon.baseline,
      models: nexHorizon.models,
      scenarios: nexHorizon.scenarios,
      interpretation: "Cell-center point represents a roughly 25 km climate grid, not the selected farm point. Current crossing-year COG subset contains two models, not the full archive; scenario context is not a forecast or crop-impact prediction.",
      sourceUrl: "https://www.nccs.nasa.gov/data-collections/nex-gddp-cmip6/"
    }, [nexHorizon.gridCellCenter.longitude, nexHorizon.gridCellCenter.latitude]);
    if (nisarCoverage == null ? void 0 : nisarCoverage.available) features.push({ type: "Feature", geometry: null, properties: {
      featureType: "NASA NISAR CMR footprint-match metadata",
      observedAt: nisarCoverage.observedAt,
      granuleId: nisarCoverage.granuleId,
      pixelValueSampled: false,
      footprintGeometryReturned: false,
      interpretation: "CMR archive metadata matched the query point; no NISAR soil-moisture pixel value or polygon footprint is included.",
      sourceUrl: "https://nisar-docs.asf.alaska.edu/sme2/"
    } });
    if (ecostressCoverage == null ? void 0 : ecostressCoverage.available) features.push({ type: "Feature", geometry: null, properties: {
      featureType: "NASA ECOSTRESS ESI CMR footprint-match metadata",
      observedAt: ecostressCoverage.observedAt,
      granuleId: ecostressCoverage.granuleId,
      productVersion: ecostressCoverage.version,
      nominalResolutionMeters: 70,
      pixelValueSampled: false,
      footprintGeometryReturned: false,
      interpretation: "CMR tile-footprint match only; no ESI pixel value or footprint polygon is included. The instantaneous model-derived actual-to-potential ET product may contain cloudy or no-data pixels; raster access requires Earthdata Login.",
      sourceUrl: "https://data.nasa.gov/dataset/ecostress-tiled-evaporative-stress-index-pt-jpl-instantaneous-l4-global-70-m-v003"
    } });
    point({
      featureType: "NASA GIBS map-layer context",
      layer: getGibsLayerId(mapLayer),
      requestedDate: mapObservationDate,
      interpretation: "Regional browse imagery metadata; tile colors are not numerical point measurements.",
      sourceUrl: "https://nasa-gibs.github.io/gibs-api-docs/access-basics/"
    });
    if (regionalStatus === "loaded") for (const event of regionalEvents) features.push({ type: "Feature", geometry: null, properties: {
      featureType: "NASA EONET regional open event",
      id: event.id,
      title: event.title,
      category: event.category,
      searchScope: "Broad region around selected point; prior 30 days.",
      interpretation: "Curated regional context, not a farm alert or hazard assessment.",
      sourceUrl: "https://eonet.gsfc.nasa.gov/docs/v3"
    } });
    const packet = {
      type: "FeatureCollection",
      name: "FieldShift NASA and farm evidence",
      metadata: {
        generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
        application: "FieldShift",
        applicationVersion: "0.2.0",
        coordinateOrder: "RFC 7946 GeoJSON: longitude, latitude in WGS 84.",
        geometryNote: "Point geometries indicate a query location or a model grid-cell center, as identified by each feature. Null geometries mean only nonspatial catalog metadata is available.",
        omittedSignals: ["NASA data that did not load are not represented as zero or as measured values."]
      },
      features
    };
    const blob = new Blob([JSON.stringify(packet, null, 2) + "\n"], { type: "application/geo+json;charset=utf-8" }), url = URL.createObjectURL(blob), link = document.createElement("a");
    link.href = url;
    link.download = "fieldshift-evidence.geojson";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1e3);
  }
  function closeDemoTourAndNavigate(sectionId) {
    var _a2, _b2;
    setDemoTourOpen(false);
    (_a2 = demoTourTrigger.current) == null ? void 0 : _a2.focus();
    (_b2 = document.getElementById(sectionId)) == null ? void 0 : _b2.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "app-shell", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("aside", { className: "sidebar", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { className: "brand", href: "#top", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "brand-mark", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Sprout, { size: 19 }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          "fieldshift",
          /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: "FARM ADAPTATION STUDIO" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "side-label", children: "WORKSPACE" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { className: "side-item active", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "side-icon", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Leaf, { size: 16 }) }),
        "Rotation planner"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { className: "side-item", onClick: () => {
        var _a2;
        return (_a2 = document.getElementById("climate")) == null ? void 0 : _a2.scrollIntoView({ behavior: "smooth" });
      }, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "side-icon", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CloudSun, { size: 16 }) }),
        "Climate signals"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { className: "side-item", onClick: () => {
        var _a2;
        return (_a2 = document.getElementById("satellite")) == null ? void 0 : _a2.scrollIntoView({ behavior: "smooth" });
      }, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "side-icon", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Satellite, { size: 16 }) }),
        "Satellite view"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sidebar-bottom", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "satellite-tile", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Satellite, { size: 17 }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Earth data, grounded" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "NASA POWER · Agroclimatology" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `live-dot ${live ? "on" : ""}` })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "profile", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "avatar", children: "FS" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Field workspace" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Demo farm · Central Asia" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "profile-more", children: "···" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: "main", id: "top", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "topbar", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "crumb", children: [
          "Workspace ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "/" }),
          " ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Rotation planner" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "top-actions", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { className: "tour-trigger", ref: demoTourTrigger, "aria-expanded": demoTourOpen, "aria-controls": demoTourOpen ? "demo-tour" : void 0, onClick: () => setDemoTourOpen((value) => !value), children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Play, { size: 12, fill: "currentColor" }),
            " 90-sec judge tour"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "season", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "live-dot on" }),
            seasonStartYear,
            "–",
            String(seasonStartYear + 1).slice(-2),
            " planning"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { className: "export-button", onClick: downloadBrief, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { size: 13 }),
            " Download brief"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { className: "export-button evidence-export", disabled: !fieldCoordinates, title: "Export current evidence as a local GeoJSON file", "aria-label": "Export NASA evidence GeoJSON", onClick: downloadEvidenceGeoJSON, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Layers, { size: 13 }),
            " GeoJSON"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "icon-button", title: "Refresh climate", onClick: () => void loadClimate(), children: /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { size: 16 }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "avatar top-avatar", children: "FS" })
        ] })
      ] }),
      demoTourOpen && /* @__PURE__ */ jsxRuntimeExports.jsxs("aside", { className: "demo-tour", id: "demo-tour", "aria-labelledby": "demo-tour-title", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "demo-tour-head", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "NASA SPACE APPS · LIVE WALKTHROUGH" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { id: "demo-tour-title", children: "A 90-second FieldShift story" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: "Three stops. Read the English line to judges; use the Uzbek cue as your prompt." })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "demo-tour-close", "aria-label": "Close judge tour", onClick: () => {
            var _a2;
            setDemoTourOpen(false);
            (_a2 = demoTourTrigger.current) == null ? void 0 : _a2.focus();
          }, children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { size: 16 }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "demo-tour-list", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("article", { className: "demo-tour-step", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "demo-step-title", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "01" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Start with the farm decision" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: "20 seconds · Climate context" })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "demo-tour-script", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "EN · SAY" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: live ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                "For this ",
                (fieldCoordinates == null ? void 0 : fieldCoordinates.latitude.toFixed(2)) ?? lat,
                "°, ",
                (fieldCoordinates == null ? void 0 : fieldCoordinates.longitude.toFixed(2)) ?? lon,
                "° planning point, NASA POWER reports ",
                /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
                  Math.round(climate.rain),
                  " mm"
                ] }),
                " of rain across ",
                climate.periodStart && climate.periodEnd ? displayPowerDate(climate.periodStart) + " to " + displayPowerDate(climate.periodEnd) : "the latest complete 12-month period",
                ". Paired rain and mean-temperature values cover ",
                /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
                  climate.validDays,
                  "/",
                  climate.expectedDays,
                  " UTC days (",
                  Math.round(climate.validDays / climate.expectedDays * 100),
                  "%)"
                ] }),
                ". Complete inputs for estimated ET₀ cover ",
                /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
                  climate.etoValidDays,
                  "/",
                  climate.etoCandidateDays
                ] }),
                " of those paired days; the rain − ET₀ balance uses the same dates. We compare recent daily GPM IMERG rain with POWER's 2001–2020 MERRA-2 climatology reference; the grids differ, so this is context rather than a same-product anomaly. NASA advises a 3.5-month lag for precipitation trend analysis, and these grids are not a farm weather-station reading."
              ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, { children: "NASA POWER provides gridded climate context for a selected location. If its status is unavailable, we leave the values blank and do not substitute zero." }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "UZ · ESLATMA" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: live ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                "Yogin va harorat juft qaydlari ",
                /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
                  climate.validDays,
                  "/",
                  climate.expectedDays,
                  " UTC kun (",
                  Math.round(climate.validDays / climate.expectedDays * 100),
                  "% qamrov)"
                ] }),
                ". To‘liq ET₀ kirishlari shu juft kunlarning ",
                climate.etoValidDays,
                "/",
                climate.etoCandidateDays,
                " tasida bor; rain − ET₀ balansi aynan shu sanalar uchun. Bu yaqin davr skriningi; NASA yogin trendi uchun songgi 3.5 oyni chiqarishni tavsiya qiladi. Avval dala nuqtasini ko‘rsatamiz: NASA POWER shu nuqta uchun ",
                /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
                  Math.round(climate.rain),
                  " mm"
                ] }),
                " yog‘in qayd etgan. Bu panjara ma’lumoti; fermer stansiyasi yoki daladagi o‘lchov emas."
              ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, { children: "NASA POWER iqlim kontekstini beradi. Ma’lumot kelmasa, qiymatni nol deb ko‘rsatmaymiz." }) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { className: "demo-step-link", onClick: () => closeDemoTourAndNavigate("climate"), children: [
              "Show climate panel ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { size: 13 })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("article", { className: "demo-tour-step", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "demo-step-title", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "02" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Compare the rotation choices" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: "30 seconds · Explain the trade-off" })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "demo-tour-script", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "EN · SAY" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
                chosenPathway ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                  "FieldShift compares ",
                  pathways.length,
                  " research-informed sequences. The selected option is ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: chosenPathway.name }),
                  "; its water-fit, diversity, and rotation-balance scores are transparent heuristics, not yield predictions or measured soil-health gains."
                ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, { children: "FieldShift compares research-informed crop sequences with transparent rules; these scores are planning heuristics, not yield predictions." }),
                " Candidate sequences come from Uzbekistan field studies in Karshi, Tashkent Region, and Khorezm; outside those production settings, treat them as examples, not locally validated options."
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "UZ · ESLATMA" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
                chosenPathway ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                  "Tanlangan variant: ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: chosenPathway.name }),
                  ". Suvga moslik, xilma-xillik va almashlab ekish ballari ochiq qoidalar asosida hisoblanadi; bu hosil prognozi yoki tuproq salomatligi o‘lchovi emas."
                ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, { children: "Ekin ketma-ketliklari ochiq qoidalar bilan taqqoslanadi; ballar hosil prognozi emas." }),
                " Ketma-ketliklar O‘zbekistonning Karshi, Toshkent viloyati va Xorazm dala tadqiqotlaridan olingan; bu hududlardan tashqarida ularni mahalliy tasdiqlangan tavsiya emas, misol sifatida ko‘ring."
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { className: "demo-step-link", onClick: () => closeDemoTourAndNavigate("rotations"), children: [
              "Show pathways ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { size: 13 })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("article", { className: "demo-tour-step", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "demo-step-title", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "03" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Audit the NASA evidence" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: "40 seconds · Date, scale, limitation" })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "demo-tour-script", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "EN · SAY" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
                hlsDemoCue,
                " Map colors are regional browse imagery, not point measurements. SMAP L4 is ~9 km model-assimilated context; POWER root wetness is a separate model signal, and neither is a field probe. NASA CMR archive footprints are shown separately from sampled pixels; their presence does not mean a valid observation was read."
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "UZ · ESLATMA" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
                "NASA qatlamlarining sanasi va masshtabini ko‘ramiz. ",
                (hlsPointSample == null ? void 0 : hlsPointSample.available) ? "HLS pikseli alohida namuna; kuzatuv sanasi va yoshi ko‘rsatilgan." : "HLS nuqtasidan hozircha sonli piksel olinmadi.",
                " Xarita ranglari va katalog izi daladagi o‘lchov degani emas. SMAP taxminan 9 km lik model bilan birlashtirilgan kontekst; POWER root wetness alohida model signali, ikkalasi ham dala o‘lchovi emas."
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { className: "demo-step-link", onClick: () => closeDemoTourAndNavigate("satellite"), children: [
              "Show NASA observations ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { size: 13 })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "demo-tour-foot", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Close with:" }),
            " “A planning conversation starter, not a prescription.”"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "“Agronom bilan tekshiriladigan rejalash vositasi, tayyor tavsiya emas.”" })
        ] })
      ] }),
      "      ",
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "content", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "welcome", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kicker", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kicker-line" }),
              "FIELD ADAPTATION · NASA SPACE APPS"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { children: [
              "Plan for a more",
              /* @__PURE__ */ jsxRuntimeExports.jsx("br", {}),
              /* @__PURE__ */ jsxRuntimeExports.jsx("em", { children: "resilient" }),
              " season."
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: "Explore crop sequences shaped by your local climate, soil, and priorities. Make the trade-offs visible before the season begins." })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "welcome-badge", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "badge-orbit", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Satellite, { size: 24 }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Earth observations" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "turned into farm context" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "workspace-grid", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "planner panel", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "section-title", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "step-label", children: [
                  "01 ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "FIELD PROFILE" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: "Tell us about your field" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: "Adjust the context to make the comparison more relevant." })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "optional-pill", children: "EDITABLE INPUTS" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "form-grid", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "form-field full", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "field-label", children: [
                  "Field location ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "field-hint", children: "LATITUDE · LONGITUDE" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "coords", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { size: 15 }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("input", { value: lat, onChange: (e) => editCoordinates(e.target.value, lon), "aria-label": "Latitude" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "coord-divider" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("input", { value: lon, onChange: (e) => editCoordinates(lat, e.target.value), "aria-label": "Longitude" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "coord-go", onClick: () => void loadClimate(), "aria-label": "Load NASA climate data", children: /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { size: 16 }) })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "form-field", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "field-label", children: "Soil texture" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { value: soil, onChange: (e) => setSoil(e.target.value), children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { children: "Loam" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { children: "Sandy" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { children: "Clay" })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "form-field", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "field-label", children: "Water availability" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { value: water, onChange: (e) => setWater(e.target.value), children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { children: "Limited" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { children: "Moderate" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { children: "Reliable" })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "form-field", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "field-label", children: "Farming system" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { value: farmSystem, onChange: (e) => setFarmSystem(e.target.value), children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "dryland", children: "Rainfed / dryland" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "irrigated", children: "Irrigated" })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "form-field", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "field-label", children: "Previous crop" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { value: previous, onChange: (e) => setPrevious(e.target.value), children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { children: "Cotton" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { children: "Winter wheat" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { children: "Maize" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { children: "Pulses" })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "form-field", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "field-label", children: [
                  "Soil salinity ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "field-hint", children: "OPTIONAL LAB" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "unit-input", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "number", min: "0", max: "40", step: "0.1", value: salinityECe, onChange: (e) => {
                    const value = e.target.value;
                    setSalinityECe(value);
                    if (value.trim() === "" || !Number.isFinite(Number(value)) || Number(value) < 0 || Number(value) > 40) setPriority("Save water");
                  }, "aria-label": "Soil salinity ECe", placeholder: "Add lab result" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "dS/m" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("small", { className: "soil-help", children: "Root-zone ECe · saturated-paste lab" })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "form-field full", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "field-label", children: "Planning priority" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "segmented", children: ["Save water", "Build soil", "Avoid repeated families"].map((x) => /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: priority === x ? "chosen" : "", onClick: () => setPriority(x), children: x }, x)) }),
                priority === "Build soil" && /* @__PURE__ */ jsxRuntimeExports.jsx("small", { className: "priority-help", children: "This option ranks crop-family diversity as a soil-building proxy; FieldShift does not estimate changes in soil health." }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { className: `salinity-priority ${priority === "Manage salinity" ? "chosen" : ""}`, disabled: measuredECe === null, onClick: () => setPriority("Manage salinity"), children: [
                  "Rank by measured salinity ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: measuredECe === null ? "Add lab ECe first" : "FAO crop-response screen" })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "form-field full horizon-field", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "field-label", children: [
                  "Crop phases ",
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "field-hint", children: [
                    horizon,
                    " PHASES"
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "range", min: "2", max: "5", value: horizon, onChange: (e) => setHorizon(+e.target.value) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "range-labels", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "2 phases" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "5 phases" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("small", { className: "horizon-help", children: "One crop step per phase. Repeated phases extend the source pattern for this planning view; they are not new study results." })
              ] })
            ] }),
            error && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "inline-note", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "ⓘ" }),
              error
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(SoilGridCard, { context: soilContext, status: soilContextStatus, hasCoordinates: fieldCoordinates !== null, onLoad: () => void loadSoilContext() }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "climate", id: "climate", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "climate-heading", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "step-label", children: [
                    "02 ",
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "CLIMATE CONTEXT" })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { children: "Recent conditions" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: `data-tag ${live ? "fresh" : ""}`, children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "live-dot" }),
                  loading ? "CONNECTING" : live ? "NASA POWER · DATA READY" : "DATA UNAVAILABLE"
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "climate-loc", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "location-icon", children: /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { size: 14 }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: loading ? "Loading selected coordinates…" : climateLocation ? climateLocation.latitude.toFixed(2) === "41.30" && climateLocation.longitude.toFixed(2) === "69.24" ? "Tashkent, Uzbekistan" : `${climateLocation.latitude}°, ${climateLocation.longitude}°` : "Enter valid field coordinates" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: climate.periodStart && climate.periodEnd ? `NASA POWER daily · ${displayPowerDate(climate.periodStart)}–${displayPowerDate(climate.periodEnd)}` : "NASA POWER daily · previous 12 complete months" })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "weather-stats", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Droplets, { size: 15 }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
                    live ? Math.round(climate.rain) : "—",
                    /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: "mm" })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "12-MONTH RAIN" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(CloudSun, { size: 15 }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
                    live ? climate.temp.toFixed(1) : "—",
                    /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: "°C" })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "MEAN TEMP" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Wind, { size: 15 }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
                    live ? climate.dry : "—",
                    /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: "days" })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "LOW-RAIN DAYS*" })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "climate-context-row", children: !live ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "anomaly", children: "NASA POWER unavailable" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Weather signals omitted until valid data loads." })
              ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                climate.rainReferenceDifferencePct === null ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "anomaly", children: "rain comparison unavailable" }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: `anomaly ${climate.rainReferenceDifferencePct < 0 ? "negative" : ""}`, children: [
                  climate.rainReferenceDifferencePct >= 0 ? "↗" : "↘",
                  " ",
                  Math.abs(climate.rainReferenceDifferencePct).toFixed(0),
                  "% vs MERRA-2 ref*"
                ] }),
                climate.tempAnomaly === null ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "anomaly", children: "temp baseline unavailable" }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: `anomaly ${climate.tempAnomaly < 0 ? "negative" : ""}`, children: [
                  climate.tempAnomaly >= 0 ? "↗" : "↘",
                  " ",
                  Math.abs(climate.tempAnomaly).toFixed(1),
                  "°C temp"
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: climate.baselineAvailable ? "POWER 2001–2020 climatology reference" : "NASA baseline unavailable" })
              ] }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rain-chart", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "chart-label", children: [
                  "RECENT MONTHLY RAIN ",
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("i", { className: "legend-now" }),
                    "Recent ",
                    climate.baselineAvailable && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("i", { className: "legend-normal" }),
                      "MERRA-2 reference"
                    ] })
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "chart-wrap", children: /* @__PURE__ */ jsxRuntimeExports.jsx(RainChart, { data: climate.monthly, baselineAvailable: climate.baselineAvailable }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("small", { className: "climate-reference-note", children: "Recent rain: daily GPM IMERG (~0.1°). Reference: NASA POWER MERRA-2 climatology (2001–2020, ~0.5°). Cross-product context, not a like-for-like anomaly." })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(ClimateHistoryCard, { data: climateHistory, status: climateHistoryStatus, error: climateHistoryError }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "climate-mini-metrics", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { title: "POWER GWETROOT: MERRA-2/GEOS-IT modeled relative saturation in the 0–100 cm root zone; 0 is dry and 1 is saturated.", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: live ? ((_a = climate.rootWetness) == null ? void 0 : _a.toFixed(2)) ?? "—" : "—" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("small", { children: [
                    "root wetness · ",
                    climate.rootWetnessMonth || "latest month"
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: live ? climate.longestDrySpellDays : "—" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: "longest dry spell · days" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: live ? climate.heatDays ?? "—" : "—" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: "days ≥35°C" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: live ? ((_b = climate.vpd) == null ? void 0 : _b.toFixed(1)) ?? "—" : "—" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: "kPa VPD" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: live ? Math.round(climate.gdd) : "—" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: "GDD · base 10°" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: live ? ((_c = climate.solar) == null ? void 0 : _c.toFixed(1)) ?? "—" : "—" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: "MJ/m²/day solar" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: live ? ((_d = climate.etoDaily) == null ? void 0 : _d.toFixed(1)) ?? "—" : "—" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: "FAO-56 ET₀ · mm/day" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: live && climate.waterBalance !== null ? `${Math.round(climate.waterBalance)}` : "—" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: "rain − ET₀ · mm · matched dates" })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "water-note", children: live ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                "GWETROOT is a coarse-grid 0–1 model index. Matched-month NASA POWER 2001–2020 climatology reference: ",
                ((_e = climate.rootWetnessNormal) == null ? void 0 : _e.toFixed(2)) ?? "unavailable",
                "; this is context, not verified soil moisture. Separate from 9 km SMAP imagery and field tests. Paired rain/temperature coverage: ",
                climate.validDays,
                "/",
                climate.expectedDays,
                " UTC days (",
                Math.round(climate.validDays / climate.expectedDays * 100),
                "%). Complete FAO-56 ET₀ inputs: ",
                climate.etoValidDays,
                "/",
                climate.etoCandidateDays,
                " paired days; the rain − ET₀ balance uses only those same dates",
                climate.etoCandidateDays > 0 && climate.etoValidDays < climate.etoCandidateDays * 0.8 ? " (balance withheld below 80% coverage)" : "",
                ". Dry spell = consecutive UTC days with <1 mm rain. GPM IMERG is ~10 km; recent precipitation may mix Late and Final Run values. NASA advises ending precipitation trend analysis 3.5 months before near-real-time. This 12-month view is for recent-condition screening, not an archive trend. Other climate layers are coarser. ET₀ is standard-grass demand, not field irrigation need."
              ] }) : "NASA POWER has not returned valid data for these coordinates. Values remain unavailable; weather-driven ranking terms are omitted." }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(PowerIcasaExport, { coordinates: climateLocation, endDate: climate.periodEnd, enabled: live }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(PowerStationCheck, { climate, enabled: live }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "source-foot", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Satellite, { size: 13 }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "NASA POWER · FAO-56 ET₀ estimate + climatology" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { href: "https://power.larc.nasa.gov/docs/services/api/temporal/daily/", target: "_blank", rel: "noreferrer", children: [
                  "POWER API ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowUpRight, { size: 11 })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { href: "https://www.fao.org/4/x0490e/x0490e06.htm", target: "_blank", rel: "noreferrer", children: [
                  "ET₀ method ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowUpRight, { size: 11 })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { href: "https://power.larc.nasa.gov/docs/methodology/data/sources/", target: "_blank", rel: "noreferrer", children: [
                  "IMERG source timing ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowUpRight, { size: 11 })
                ] })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "results", id: "rotations", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "results-title", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "step-label", children: [
                  "03 ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "COMPARE YOUR OPTIONS" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: "Rotation pathways" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
                  "Regional research-informed options · sorted by ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: rankingLabel }),
                  "."
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "result-count", children: [
                pathways.length.toString().padStart(2, "0"),
                " ",
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "PATHWAYS" })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "pathway-list", children: pathways.map((p, i) => {
              var _a2;
              return /* @__PURE__ */ jsxRuntimeExports.jsxs("article", { className: `pathway-card ${selected === i ? "selected" : ""}`, children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", className: "pathway-select", "aria-label": `${selected === i ? "Selected" : "Select"} rotation pathway: ${p.name}`, onClick: () => setSelected(i), children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pathway-top", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pathway-heading", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "rank", children: [
                        "0",
                        i + 1
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { children: p.name }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: p.subtitle })
                      ] })
                    ] }),
                    i === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "fit-badge", children: "TOP MATCH" })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "crop-sequence", children: p.crops.slice(0, horizon).map((id, j) => /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "crop-step", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `crop-icon ${cropCatalog[id].category}`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(Sprout, { size: 14 }) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: cropCatalog[id].label }),
                    j < Math.min(horizon, p.crops.length) - 1 && /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { className: "sequence-arrow", size: 13 })
                  ] }, `${id}${j}`)) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "score-row", children: [
                    ["Water fit", p.values[0]],
                    ["Crop diversity", p.values[1]],
                    ["Rotation balance", p.values[2]],
                    ...p.salinityFit ? [[`Salinity fit · ${p.salinityFit.coveragePct}% basis`, p.salinityFit.score]] : []
                  ].map(([label, score]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "score", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "score-label", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: label }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: score })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "score-track", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { style: { width: `${score}%` } }) })
                  ] }, label)) })
                ] }),
                selected === i && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "tradeoff", id: `pathway-details-${i}`, children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "TRADE-OFF" }),
                  p.tradeoff,
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { className: "evidence-line evidence-link", href: pathwaySourceUrl(p.evidence), target: "_blank", rel: "noreferrer", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { size: 11 }),
                    " ",
                    p.evidence,
                    " ",
                    /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { size: 10 })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "score-reasons", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "WHY THESE SCORES" }),
                    (_a2 = p.scoreReasons) == null ? void 0 : _a2.map((reason, index) => /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: reason }, index))
                  ] }),
                  p.salinityFit && /* @__PURE__ */ jsxRuntimeExports.jsxs("small", { className: "evidence-line", children: [
                    "FAO threshold coverage: ",
                    p.salinityFit.coveragePct,
                    "% of phases; current ECe is assumed unchanged across this sequence."
                  ] })
                ] })
              ] }, p.name);
            }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "method-note", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "note-icon", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Waves, { size: 15 }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Decision support, not a prescription." }),
                " Water-fit, crop-diversity, and rotation-balance scores are clamped to 30–90; the optional salinity index ranges from 0–100. These transparent rule-based screens are not measured soil outcomes, yield, profit, or probability. Current candidate rotations come from Uzbekistan field studies in Karshi, Tashkent Region, and Khorezm. Outside those production systems, treat them as examples: coordinates alone do not establish local crop suitability. The studies also varied tillage and residue management, so their results do not isolate crop-sequence effects. A phase is one crop step, not necessarily one calendar year; study cycles differ. Local agronomy and soil tests should guide the final plan.",
                !live && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("br", {}),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Climate adjustment is currently omitted" }),
                  " because valid NASA POWER data is unavailable; the ranking uses the selected soil and water-access assumptions."
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("details", { className: "method-details", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("summary", { children: "How the scores are formed" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Water fit:" }),
                " ordinal crop-demand assumptions, NASA precipitation minus grass-reference ET₀ when available, user-selected water access and soil texture, plus a heat-day threshold when climate data is available. Without a valid NASA POWER response, the weather-driven adjustments are omitted. This is a relative screen, not irrigation scheduling."
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Crop diversity:" }),
                " distinct known botanical families, with small legume and cover-crop bonuses. The Khorezm cover-crop species is unspecified, so no botanical family is guessed."
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Rotation balance:" }),
                " penalizes adjacent crops from the same known botanical family and a first crop that repeats the previous crop’s family."
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Salinity fit:" }),
                " optional farmer-entered lab ECe (saturated-paste extract) is compared with FAO crop threshold/slope references only where quantitative crop data exist. Crop-phase coverage is shown and ranked before the salinity score. For each supported phase, the index subtracts the FAO threshold/slope response from 100 and averages the results; only phases with quantitative references count toward coverage. It is not predicted yield; current ECe is held constant across phases. ",
                /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "https://www.fao.org/4/Y4263E/y4263e0e.htm", target: "_blank", rel: "noreferrer", children: "FAO reference table" }),
                "."
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: "Demand weights, soil adjustments, heat thresholds, and score scales are uncalibrated design assumptions. GDD is year-round, and no local soil test, planting calendar, yield, or market data are included." })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "advisor panel", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "advisor-heading", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "advisor-icon", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Bot, { size: 17 }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "FieldShift field brief" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: advisorStatus === "ready" ? "Ask about the selected pathway and shown evidence" : "Build a brief from the current farm inputs and NASA context" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "advisor-tag", children: advisorStatus === "checking" ? "CHECKING" : advisorStatus === "ready" ? "KEY SET" : "LOCAL RULES" })
              ] }),
              advisorStatus === "ready" ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "advisor-chips", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("button", { onClick: () => setQuestion("Explain the NASA climate signals in plain language."), children: "Explain NASA signals" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("button", { onClick: () => setQuestion("What should I verify with a local agronomist before choosing this rotation?"), children: "Questions for an agronomist" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "advisor-compose", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("input", { value: question, onChange: (e) => setQuestion(e.target.value), "aria-label": "Ask FieldShift AI" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("button", { onClick: () => void askAdvisor(), disabled: advisorBusy || !question.trim(), "aria-label": "Ask AI advisor", children: advisorBusy ? "…" : /* @__PURE__ */ jsxRuntimeExports.jsx(Send, { size: 14 }) })
                ] })
              ] }) : advisorStatus === "checking" ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "advisor-local-note", children: "Checking whether the server-side AI advisor is configured…" }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "advisor-local-action", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Offline evidence brief" }),
                  " · Transparent rules-based summary of the selected pathway and loaded indicators. It does not interpret a free-text question or call an AI model."
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { className: "advisor-local-button", onClick: () => void askAdvisor(), disabled: advisorBusy, children: [
                  advisorBusy ? "Building…" : "Generate local brief",
                  " ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { size: 13 })
                ] })
              ] }),
              advisorAnswer && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "advisor-answer " + (advisorOutputMode === "local" ? "local" : ""), children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: advisorOutputMode === "local" ? "RULES-BASED · NO AI CALL" : "AI-GENERATED · REVIEW LOCALLY" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: advisorAnswer })
              ] }),
              advisorClaims.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "advisor-claims", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Evidence attached to each AI claim" }),
                advisorClaims.map((claim, index) => /* @__PURE__ */ jsxRuntimeExports.jsxs("article", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: claim.statement }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: claim.sources.map((source) => /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { className: "advisor-claim-source", href: source.url, target: "_blank", rel: "noreferrer", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("strong", { children: [
                      source.label,
                      /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { size: 9 })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: source.evidence })
                  ] }, source.id)) })
                ] }, `${index}-${claim.statement}`))
              ] }),
              advisorChecks.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "advisor-checks", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Check with your local agronomist" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { children: advisorChecks.map((check, index) => /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: check }, index + "-" + check)) })
              ] }),
              advisorError && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "advisor-error", children: advisorError }),
              advisorAnswer && advisorSources.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "advisor-sources", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Evidence links in the local brief" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "advisor-source-list", children: advisorSources.map((source) => /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { href: source.url, target: "_blank", rel: "noreferrer", children: [
                  source.label,
                  /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { size: 9 })
                ] }, source.url)) })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("small", { children: [
                advisorStatus === "ready" ? "When submitted, your question and aggregate field context go to OpenAI. Exact coordinates are omitted and their values are redacted; leave other sensitive details out. API charges may apply. OpenAI may retain API content in abuse-monitoring logs for up to 30 days. Review the output with a local expert." : advisorStatus === "checking" ? "The AI key, if configured, stays on the server." : "",
                advisorStatus === "unconfigured" ? "Generative AI is not configured; the offline brief remains available, and no question or coordinates are sent. Set OPENAI_API_KEY server-side to enable AI." : "",
                advisorStatus === "unavailable" ? "The AI endpoint is unavailable; the offline brief remains available without sending your question." : ""
              ] })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(SatelliteWorkspace, { mapLayer, setMapLayer, mapPickMode, setMapPickMode, fieldCoordinates, selectMapLocation, gibsMonthDates, gibsMonthIndex, setGibsMonthIndex, gibsTimelineStatus, mapObservationDate, gibsLayerDateStatus, hlsStatus, hlsPointSample, fieldBoundary, hlsFieldSample, hlsFieldStatus, onBoundaryChange: selectFieldBoundary, onSampleBoundary: sampleFieldBoundary, hlsCatalog, hlsCatalogStatus, nexHorizon, nexStatus, nisarCoverage, nisarStatus, ecostressCoverage, ecostressStatus, regionalEvents, regionalStatus, smapCollection, climate }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("footer", { className: "footer", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            "FIELD",
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "footer-dot", children: "·" }),
            "SHIFT ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("i", { children: "Built for resilient farms" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            "*Days with under 1 mm precipitation ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "NASA EARTH OBSERVATIONS" })
          ] })
        ] })
      ] })
    ] })
  ] });
}
ReactDOM.createRoot(document.getElementById("root")).render(/* @__PURE__ */ jsxRuntimeExports.jsx(React.StrictMode, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(App, {}) }));
