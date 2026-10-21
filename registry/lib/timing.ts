/**
 * Options of {@link debounce}.
 * @property {boolean} [leading] Calls the function at the start of a burst of calls; `false` by default.
 * @property {boolean} [trailing] Calls the function at the end of a burst of calls; `true` by default.
 * @property {number} [maxWait] Longest time in milliseconds the call can be delayed, so it still runs during endless bursts.
 */
export interface DebounceOptions {
  leading?: boolean
  trailing?: boolean
  maxWait?: number
}

/**
 * Options of {@link throttle}.
 * @property {boolean} [leading] Calls the function at the start of each interval; `true` by default.
 * @property {boolean} [trailing] Calls the function at the end of each interval with the latest arguments; `true` by default.
 */
export interface ThrottleOptions {
  leading?: boolean
  trailing?: boolean
}

/** Function returned by {@link debounce} and {@link throttle}, with the original parameters. */
export interface TimedFunction<A extends unknown[], R> {
  /**
   * Schedules a call with these arguments.
   * @param {...A} args Arguments of the original function.
   * @returns {R | undefined} Result of the latest call that already ran.
   */
  (...args: A): R | undefined
  /**
   * Drops the pending call.
   * @returns {void}
   */
  cancel: () => void
  /**
   * Runs the pending call now.
   * @returns {R | undefined} Its result, or the latest one when nothing was pending.
   */
  flush: () => R | undefined
  /**
   * Tells whether a call is waiting to run.
   * @returns {boolean} True while a call is scheduled.
   */
  pending: () => boolean
}

/**
 * Delays a function until it stops being called for `wait` milliseconds, as for searching while
 * the user types. With `leading` it runs at the start of the burst instead, and with `maxWait` it
 * runs at least that often during endless bursts.
 * @template A, R
 * @param {(...args: A) => R} fn Function to delay.
 * @param {number} [wait] Quiet time in milliseconds; `0` by default.
 * @param {DebounceOptions} [options] Edges and maximum delay.
 * @returns {TimedFunction<A, R>} Debounced function with `cancel`, `flush` and `pending`.
 */
export function debounce<A extends unknown[], R>(
  fn: (...args: A) => R,
  wait = 0,
  options: DebounceOptions = {},
): TimedFunction<A, R> {
  const leading = options.leading ?? false
  const trailing = options.trailing ?? true
  const maxing = options.maxWait !== undefined
  const maxWait = maxing ? Math.max(options.maxWait ?? 0, wait) : 0

  let lastArgs: A | undefined
  let result: R | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  let lastCallTime: number | undefined
  let lastInvokeTime = 0

  /**
   * Runs the function with the latest arguments.
   * @param {number} time Current time.
   * @returns {R | undefined} Its result.
   */
  function invoke(time: number): R | undefined {
    const args = lastArgs as A
    lastArgs = undefined
    lastInvokeTime = time
    result = fn(...args)
    return result
  }

  /**
   * Time left until the pending call must run.
   * @param {number} time Current time.
   * @returns {number} Milliseconds.
   */
  function remaining(time: number): number {
    const sinceCall = time - (lastCallTime ?? 0)
    const waiting = wait - sinceCall
    return maxing ? Math.min(waiting, maxWait - (time - lastInvokeTime)) : waiting
  }

  /**
   * Tells whether the function must run now.
   * @param {number} time Current time.
   * @returns {boolean} True when the quiet time or the maximum delay has passed.
   */
  function shouldInvoke(time: number): boolean {
    if (lastCallTime === undefined) return true
    const sinceCall = time - lastCallTime
    return sinceCall >= wait || sinceCall < 0 || (maxing && time - lastInvokeTime >= maxWait)
  }

  /**
   * Ends a burst, running the trailing call when there is one.
   * @param {number} time Current time.
   * @returns {R | undefined} Result of the latest call.
   */
  function trailingEdge(time: number): R | undefined {
    timer = undefined
    if (trailing && lastArgs) return invoke(time)
    lastArgs = undefined
    return result
  }

  /**
   * Checks the timer, ending the burst or waiting longer.
   * @returns {void}
   */
  function timerExpired(): void {
    const time = Date.now()
    if (shouldInvoke(time)) {
      trailingEdge(time)
      return
    }
    timer = setTimeout(timerExpired, remaining(time))
  }

  /**
   * Starts a burst, running the leading call when enabled.
   * @param {number} time Current time.
   * @returns {R | undefined} Result of the latest call.
   */
  function leadingEdge(time: number): R | undefined {
    lastInvokeTime = time
    timer = setTimeout(timerExpired, wait)
    return leading ? invoke(time) : result
  }

  /**
   * Schedules a call with these arguments.
   * @param {...A} args Arguments of the original function.
   * @returns {R | undefined} Result of the latest call that already ran.
   */
  function debounced(...args: A): R | undefined {
    const time = Date.now()
    const invoking = shouldInvoke(time)
    lastArgs = args
    lastCallTime = time

    if (invoking) {
      if (timer === undefined) return leadingEdge(time)
      if (maxing) {
        clearTimeout(timer)
        timer = setTimeout(timerExpired, wait)
        return invoke(time)
      }
    }
    if (timer === undefined) timer = setTimeout(timerExpired, wait)
    return result
  }

  debounced.cancel = (): void => {
    if (timer !== undefined) clearTimeout(timer)
    lastInvokeTime = 0
    lastArgs = undefined
    lastCallTime = undefined
    timer = undefined
  }
  debounced.flush = (): R | undefined => (timer === undefined ? result : trailingEdge(Date.now()))
  debounced.pending = (): boolean => timer !== undefined

  return debounced
}

/**
 * Runs a function at most once every `wait` milliseconds, as for handling scroll or resize. By
 * default it runs at the start of each interval and once more at its end with the latest
 * arguments.
 * @template A, R
 * @param {(...args: A) => R} fn Function to limit.
 * @param {number} [wait] Interval in milliseconds; `0` by default.
 * @param {ThrottleOptions} [options] Edges of each interval.
 * @returns {TimedFunction<A, R>} Throttled function with `cancel`, `flush` and `pending`.
 */
export function throttle<A extends unknown[], R>(
  fn: (...args: A) => R,
  wait = 0,
  options: ThrottleOptions = {},
): TimedFunction<A, R> {
  return debounce(fn, wait, {
    leading: options.leading ?? true,
    trailing: options.trailing ?? true,
    maxWait: wait,
  })
}
