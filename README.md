# AsyncContext Benchmark

This is a really quick and dirty benchmark of the impact of AsyncContext
polyfill instrumentation on async-heavy code.

## Usage

Run `node run.js` in each of the `instrumented` and `uninstrumented` directories.

## Explanation

These two directories are clones of
https://github.com/v8/promise-performance-tests with instrumentation and
polyfill library manually added to the `instrumented` version, mirroring
the transformation Closure Compiler would apply.

## Results

These are the results of running both versions on my own computer:

```
uninstrumented/ $ node run.js

Time(doxbee-async-es2017-native): 16 ms.
Time(doxbee-promises-es2015-native): 22.2 ms.

Time(fibonacci-async-es2017-native): 111.8 ms.

Time(parallel-async-es2017-native): 54.7 ms.
Time(parallel-promises-es2015-native): 51 ms.
```

```
instrumented/ $ node run.js

Time(doxbee-async-es2017-native): 26.5 ms.
Time(doxbee-promises-es2015-native): 57.1 ms.

Time(fibonacci-async-es2017-native): 188.9 ms.

Time(parallel-async-es2017-native): 128.3 ms.
Time(parallel-promises-es2015-native): 115.3 ms.
```

This looks like about a 50-100% performance hit due to the instrumentation,
regardless of whether it's native async functions or monkeypatched promises.
While I don't know what the performance would look like for native built-in
context tracking, I'm confident that it's significantly closer to the
uninstrumented benchmarks.
