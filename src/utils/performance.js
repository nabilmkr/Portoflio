/**
 * rafThrottle - Throttle using requestAnimationFrame for smooth UI updates
 * Best for pointer move and other high-frequency events
 */
export function rafThrottle(func) {
  let isRunning = false;
  let lastArgs = null;
  let lastThis = null;

  return function throttled(...args) {
    lastArgs = args;
    lastThis = this;

    if (!isRunning) {
      isRunning = true;
      requestAnimationFrame(() => {
        func.apply(lastThis, lastArgs);
        lastArgs = lastThis = null;
        isRunning = false;
      });
    }
  };
}

// Screen coordinates change during a 3D entrance; scroll targets need layout coordinates.
export function panelOffset(element, panel) {
  let top = 0;
  for (let node = element; node && node !== panel; node = node.offsetParent) {
    top += node.offsetTop + (node.offsetParent?.clientTop ?? 0);
  }
  return top;
}
