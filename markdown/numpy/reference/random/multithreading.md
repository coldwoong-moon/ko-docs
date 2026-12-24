<!-- 원문: https://numpy.org/doc/stable/reference/random/multithreading.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 멀티스레드 생성

네 가지 핵심 분포([`random`](generated/numpy.random.Generator.random.md#numpy.random.Generator.random "numpy.random.Generator.random"), [`standard_normal`](generated/numpy.random.Generator.standard_normal.md#numpy.random.Generator.standard_normal "numpy.random.Generator.standard_normal"), `standard_exponential`, `standard_gamma`)는 모두 `out` 키워드 인수를 사용해 기존 배열을 채울 수 있습니다. 기존 배열은 연속적이고 올바르게 동작하는 배열(쓰기 가능하고 정렬된 배열)이어야 합니다. 일반적인 상황에서는 [`numpy.empty`](../generated/numpy.empty.md#numpy.empty "numpy.empty") 같은 일반 생성자로 만든 배열이 이 요구 사항을 충족합니다.

더 보기

NumPy의 스레드 안전성에 대한 일반적인 정보는 [스레드 안전성](../thread_safety.md#thread-safety)를 참고하세요.

이 예제는 [`concurrent.futures`](../../../python/library/concurrent.futures.md#module-concurrent.futures "(in Python v3.15)")를 사용해 여러 스레드로 배열을 채웁니다. 스레드는 오래 유지되므로 반복해서 호출해도 스레드 생성에 따른 추가 오버헤드가 들지 않습니다.

스레드 수가 바뀌지 않는다면 같은 시드가 같은 출력을 만든다는 의미에서, 생성된 난수는 재현 가능합니다.

```ipython
from numpy.random import default_rng, SeedSequence
import multiprocessing
import concurrent.futures
import numpy as np

class MultithreadedRNG:
    def __init__(self, n, seed=None, threads=None):
        if threads is None:
            threads = multiprocessing.cpu_count()
        self.threads = threads

        seq = SeedSequence(seed)
        self._random_generators = [default_rng(s)
                                   for s in seq.spawn(threads)]

        self.n = n
        self.executor = concurrent.futures.ThreadPoolExecutor(threads)
        self.values = np.empty(n)
        self.step = np.ceil(n / threads).astype(np.int_)

    def fill(self):
        def _fill(random_state, out, first, last):
            random_state.standard_normal(out=out[first:last])

        futures = {}
        for i in range(self.threads):
            args = (_fill,
                    self._random_generators[i],
                    self.values,
                    i * self.step,
                    (i + 1) * self.step)
            futures[self.executor.submit(*args)] = i
        concurrent.futures.wait(futures)

    def __del__(self):
        self.executor.shutdown(False)
```

멀티스레드 난수 제너레이터를 사용해 배열을 채울 수 있습니다. `values` 어트리뷰트는 채우기 전의 0 값과 채운 뒤의 난수 값을 보여 줍니다.

```ipython
In [2]: mrng = MultithreadedRNG(10000000, seed=12345)
   ...: print(mrng.values[-1])
Out[2]: 0.0

In [3]: mrng.fill()
   ...: print(mrng.values[-1])
Out[3]: 2.4545724517479104
```

여러 스레드로 생성하는 데 걸리는 시간을 단일 스레드로 생성하는 데 걸리는 시간과 비교할 수 있습니다.

```ipython
In [4]: print(mrng.threads)
   ...: %timeit mrng.fill()

Out[4]: 4
   ...: 32.8 ms ± 2.71 ms per loop (mean ± std. dev. of 7 runs, 10 loops each)
```

단일 스레드 호출은 BitGenerator를 직접 사용합니다.

```ipython
In [5]: values = np.empty(10000000)
   ...: rg = default_rng()
   ...: %timeit rg.standard_normal(out=values)

Out[5]: 99.6 ms ± 222 µs per loop (mean ± std. dev. of 7 runs, 10 loops each)
```

이득은 상당하며, 배열이 적당히 큰 정도여도 확장성이 합리적입니다. 배열 생성 오버헤드 때문에 기존 배열을 사용하지 않는 호출과 비교하면 이득이 더욱 큽니다.

```ipython
In [6]: rg = default_rng()
   ...: %timeit rg.standard_normal(10000000)

Out[6]: 125 ms ± 309 µs per loop (mean ± std. dev. of 7 runs, 10 loops each)
```

사용자가 `threads`를 설정하지 않으면 `multiprocessing.cpu_count()`로 결정된다는 점에 유의하세요.

```ipython
In [7]: # simulate the behavior for `threads=None`, if the machine had only one thread
   ...: mrng = MultithreadedRNG(10000000, seed=12345, threads=1)
   ...: print(mrng.values[-1])
Out[7]: 1.1800150052158556
```
