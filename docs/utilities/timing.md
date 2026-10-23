# timing

Typed `debounce` and `throttle` with `cancel`, `flush` and `maxWait`, plus composables that
accept a reactive wait and cancel pending calls when the component unmounts.

```sh
npx doro-ui add timing
```

The item copies `lib/timing.ts` and `composables/useTiming.ts`.

## Usage

Outside components, use the plain functions:

```ts
import { debounce, throttle } from '@/lib/timing'

const save = debounce((draft: string) => api.saveDraft(draft), 1000, { maxWait: 5000 })
const onScroll = throttle(() => updateHeader(window.scrollY), 100)

window.addEventListener('beforeunload', () => save.flush())
```

In components, the composables do the same and cancel the pending call on unmount, so it never
runs against a component that is gone:

```ts
import { useDebounceFn, useDebouncedRef, useThrottleFn } from '@/composables/useTiming'

const search = useDebounceFn((query: string) => fetchResults(query), 300)
const debouncedQuery = useDebouncedRef(query, 300)
const onResize = useThrottleFn(
  () => measure(),
  () => (fast.value ? 50 : 200),
)
```

## Debounced value

`useDebouncedRef` follows a value with a delay: it takes the new value once the source stops
changing, as for a search box.

<DemoBlock src="timing/Search">

<<< @/demos/timing/Search.vue

</DemoBlock>

## Throttle

`throttle` runs at most once every `wait` milliseconds: by default at the start of each interval
and once more at its end with the latest arguments.

<DemoBlock src="timing/Throttle">

<<< @/demos/timing/Throttle.vue

</DemoBlock>

## API

### debounce(fn, wait?, options?)

Delays `fn` until it stops being called for `wait` milliseconds (`0` by default).

| Option     | Type      | Description                                                                             |
| ---------- | --------- | --------------------------------------------------------------------------------------- |
| `leading`  | `boolean` | Calls the function at the start of a burst of calls; `false` by default.                |
| `trailing` | `boolean` | Calls the function at the end of a burst of calls; `true` by default.                   |
| `maxWait`  | `number`  | Longest time in milliseconds a call can be delayed, so it still runs in endless bursts. |

### throttle(fn, wait?, options?)

Runs `fn` at most once every `wait` milliseconds (`0` by default).

| Option     | Type      | Description                                                                        |
| ---------- | --------- | ---------------------------------------------------------------------------------- |
| `leading`  | `boolean` | Calls the function at the start of each interval; `true` by default.               |
| `trailing` | `boolean` | Calls it at the end of each interval with the latest arguments; `true` by default. |

### Returned function

Both return a function with the parameters of `fn`. Calling it schedules a call and returns the
result of the latest call that already ran. It also has:

| Method      | Description                                       |
| ----------- | ------------------------------------------------- |
| `cancel()`  | Drops the pending call.                           |
| `flush()`   | Runs the pending call now and returns its result. |
| `pending()` | Whether a call is waiting to run.                 |

### Composables

| Composable                                | Description                                                               |
| ----------------------------------------- | ------------------------------------------------------------------------- |
| `useDebounceFn(fn, wait, options?)`       | `debounce` with a wait that can be a ref or getter; cancelled on unmount. |
| `useThrottleFn(fn, wait, options?)`       | `throttle` with a wait that can be a ref or getter; cancelled on unmount. |
| `useDebouncedRef(source, wait, options?)` | Read-only ref that takes the value of `source` once it stops changing.    |

The returned function keeps the same identity when the wait changes, so it is safe to pass to
listeners once; a call pending at that moment is dropped. Pending calls are also cancelled when
the component, or the effect scope that created them, is disposed.
