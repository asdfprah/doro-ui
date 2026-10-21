import {
  getCurrentScope,
  onScopeDispose,
  readonly,
  shallowRef,
  toValue,
  watch,
  type MaybeRefOrGetter,
  type Ref,
} from 'vue'
import {
  debounce,
  throttle,
  type DebounceOptions,
  type ThrottleOptions,
  type TimedFunction,
} from '@doro/lib/timing'

/**
 * Wraps a timed function so it can be rebuilt when its wait changes and is cancelled when the
 * component or effect scope that created it is disposed.
 * @template A, R
 * @param {(wait: number) => TimedFunction<A, R>} create Builds the timed function for a wait.
 * @param {MaybeRefOrGetter<number>} wait Wait in milliseconds, possibly reactive.
 * @returns {TimedFunction<A, R>} Stable function that always uses the current wait.
 */
function useTimed<A extends unknown[], R>(
  create: (wait: number) => TimedFunction<A, R>,
  wait: MaybeRefOrGetter<number>,
): TimedFunction<A, R> {
  let current = create(toValue(wait))

  watch(
    () => toValue(wait),
    (value) => {
      current.cancel()
      current = create(value)
    },
  )

  if (getCurrentScope()) onScopeDispose(() => current.cancel())

  /**
   * Schedules a call with the current wait.
   * @param {...A} args Arguments of the original function.
   * @returns {R | undefined} Result of the latest call that already ran.
   */
  const timed = (...args: A): R | undefined => current(...args)
  timed.cancel = (): void => current.cancel()
  timed.flush = (): R | undefined => current.flush()
  timed.pending = (): boolean => current.pending()
  return timed
}

/**
 * Debounces a function for a component: the wait can be reactive and a pending call is
 * cancelled when the component unmounts.
 * @template A, R
 * @param {(...args: A) => R} fn Function to delay.
 * @param {MaybeRefOrGetter<number>} wait Quiet time in milliseconds.
 * @param {DebounceOptions} [options] Edges and maximum delay.
 * @returns {TimedFunction<A, R>} Debounced function with `cancel`, `flush` and `pending`.
 */
export function useDebounceFn<A extends unknown[], R>(
  fn: (...args: A) => R,
  wait: MaybeRefOrGetter<number>,
  options: DebounceOptions = {},
): TimedFunction<A, R> {
  return useTimed((value) => debounce(fn, value, options), wait)
}

/**
 * Throttles a function for a component: the wait can be reactive and a pending call is
 * cancelled when the component unmounts.
 * @template A, R
 * @param {(...args: A) => R} fn Function to limit.
 * @param {MaybeRefOrGetter<number>} wait Interval in milliseconds.
 * @param {ThrottleOptions} [options] Edges of each interval.
 * @returns {TimedFunction<A, R>} Throttled function with `cancel`, `flush` and `pending`.
 */
export function useThrottleFn<A extends unknown[], R>(
  fn: (...args: A) => R,
  wait: MaybeRefOrGetter<number>,
  options: ThrottleOptions = {},
): TimedFunction<A, R> {
  return useTimed((value) => throttle(fn, value, options), wait)
}

/**
 * Follows a value with a delay: the returned ref takes the new value once the source stops
 * changing for `wait` milliseconds, as for a search query bound to an input.
 * @template T
 * @param {MaybeRefOrGetter<T>} source Value to follow.
 * @param {MaybeRefOrGetter<number>} wait Quiet time in milliseconds.
 * @param {DebounceOptions} [options] Edges and maximum delay.
 * @returns {Readonly<Ref<T>>} Delayed copy of the source.
 */
export function useDebouncedRef<T>(
  source: MaybeRefOrGetter<T>,
  wait: MaybeRefOrGetter<number>,
  options: DebounceOptions = {},
): Readonly<Ref<T>> {
  const value = shallowRef(toValue(source)) as Ref<T>
  const update = useDebounceFn(
    /**
     * Copies the latest source value.
     * @param {T} next New value.
     * @returns {void}
     */
    (next: T): void => {
      value.value = next
    },
    wait,
    options,
  )
  watch(() => toValue(source), update)
  return readonly(value) as Readonly<Ref<T>>
}
