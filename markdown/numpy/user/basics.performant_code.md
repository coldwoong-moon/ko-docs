<!-- 원문: https://numpy.org/doc/stable/user/basics.performant_code.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 멀티코어 CPU로 고성능 NumPy 코드 작성하기

## 소개

NumPy는 벡터화된 연산을 활용해 Python에서 고성능 수치 계산을 할 수 있도록 설계되었습니다. 그러나 벡터화만으로 멀티코어 프로세서의 성능을 항상 완전히 활용할 수 있는 것은 아닙니다. 병렬성을 활용하려면 추가 전략이 필요합니다.

이 절에서는 다음 주제를 다룹니다.

- [Python에서 멀티코어 프로세서를 사용하는 일반 개념](#basics-performant-code-general-concepts-for-multi-core-processors)
- [Python 표준 라이브러리로 멀티코어 프로세서 사용하기](#basics-performant-code-multi-core-with-standard-libraries)
- [멀티코어 처리를 위한 서드 파티 라이브러리](#basics-performant-code-third-party-libraries)

## Python에서 멀티코어 프로세서를 사용하기 위한 일반 개념

### 멀티프로세싱

멀티프로세싱(multiprocessing)은 각각 자체 Python 인터프리터와 메모리 공간을 가진 여러 프로세스를 동시에 실행할 수 있게 하는 기법입니다. Python은 멀티프로세싱을 쉽게 할 수 있도록 고수준 API로 [`concurrent.futures.ProcessPoolExecutor`](../../python/library/concurrent.futures.md#concurrent.futures.ProcessPoolExecutor "(in Python v3.15)") 클래스를 제공합니다.

먼저 멀티프로세싱의 장단점을 간단히 소개합니다.

#### 장점

- 전역 인터프리터 락(Global Interpreter Lock, GIL)을 우회해 진정한 병렬성을 가능하게 합니다
- 메모리 공간이 분리되어 있어 의도하지 않은 데이터 공유를 피할 수 있습니다

#### 단점

- 프로세스마다 메모리 공간이 분리되어 있어 메모리 사용량이 더 많습니다
- 프로세스 간에 데이터를 공유하기 어려우며, 객체를 직렬화(피클링)해야 합니다

#### 일반적인 팁

다음은 멀티프로세싱을 활용하기 위한 일반적인 팁입니다. 이 팁 중 일부는 [멀티프로세싱 예제](#multiprocessing-example)에서 사용합니다.

##### 생성 오버헤드 줄이기

프로세스를 생성하려면 새 Python 인터프리터와 메모리 공간을 초기화해야 하므로 스레드 생성보다 오버헤드가 큽니다. 이 오버헤드를 줄이려면 다음 전략을 고려하세요.

- 작업마다 새 프로세스를 만드는 대신 프로세스 풀을 사용해 기존 프로세스를 재사용하세요. [`concurrent.futures.ProcessPoolExecutor`](../../python/library/concurrent.futures.md#concurrent.futures.ProcessPoolExecutor "(in Python v3.15)")가 이 기능을 제공합니다.
- 적절한 시작 방식을 선택하세요. 애플리케이션에서 안전하다는 것을 알고 있지 않은 한 `fork`를 명시적으로 선택하지 마세요. 멀티스레드 프로세스를 포크하는 것은 문제가 있으며 교착 상태나 크래시로 이어질 수 있습니다. Python 3.14에서는 멀티스레드 프로세스와의 흔한 비호환성을 피하기 위해 POSIX 플랫폼의 기본 시작 방식을 `fork`에서 `forkserver`로 변경했습니다. 자세한 내용은 [multiprocessing 문서](https://docs.python.org/3/library/multiprocessing.html#contexts-and-start-methods)를 참고하세요.

##### 통신 오버헤드 줄이기

프로세스 간 통신(Inter-process communication, IPC)은 데이터 직렬화와 프로세스 간 전송 때문에 상당한 오버헤드를 일으킬 수 있습니다. Python에서는 피클링할 수 있는 객체만 프로세스 간에 전달할 수 있습니다. 이 제한 때문에 멀티프로세싱은 프로세스 간에 데이터를 자주 직렬화해야 하는 프로그램에는 적합하지 않습니다.

통신 오버헤드를 줄이려면 다음 전략을 고려하세요.

- 프로세스 간에 전송하는 데이터의 양을 최소화하세요.
- 여러 프로세스가 접근해야 하는 큰 데이터에는 [`multiprocessing.shared_memory`](../../python/library/multiprocessing.shared_memory.md#module-multiprocessing.shared_memory "(in Python v3.15)"), [`multiprocessing.Array`](../../python/library/multiprocessing.md#multiprocessing.Array "(in Python v3.15)"), [`multiprocessing.Value`](../../python/library/multiprocessing.md#multiprocessing.Value "(in Python v3.15)") 같은 공유 메모리 구성 요소를 사용하세요.
- [처리 부하의 균형을 맞추어](#balance-processing-load) 모든 프로세스가 효율적으로 활용되게 하고 유휴 시간을 피하세요.

##### 피클링 고려 사항

멀티프로세싱을 사용할 때는 워커 함수와 그 인수를 피클링할 수 있어야 합니다. 이 요구 사항은 복잡한 자료 구조나 동적으로 정의한 함수로 작업할 때 제약이 될 수 있습니다.

피클링과 관련된 문제가 생기면 다음 전략을 고려하세요.

- 더 단순한 자료 구조나 함수를 사용하도록 코드를 리팩터링하세요. 예를 들어 워커 함수를 모듈의 최상위 수준에 정의하고 람다나 중첩 함수를 피하세요.
- [joblib](https://github.com/joblib/joblib) 같은 서드파티 라이브러리를 고려하세요. `joblib`의 기본 백엔드인 `loky`는 직렬화에 [cloudpickle](https://github.com/cloudpipe/cloudpickle)을 사용하며, 표준 `pickle` 모듈보다 더 다양한 Python 객체를 처리할 수 있습니다. 자세한 내용은 `joblib` 문서의 [피클링할 수 없는 객체의 직렬화](https://joblib.readthedocs.io/en/latest/auto_examples/serialization_and_wrappers.html)를 참고하세요.

### 멀티스레딩

멀티스레딩(multithreading)은 여러 스레드가 같은 메모리 공간을 공유하면서 같은 프로세스 안에서 실행될 수 있게 합니다.

자유 스레드(free-threaded) Python은 Python 3.13에서 실험적으로 도입되었고 Python 3.14에서 (실험적이 아닌) 정식 지원 기능이 되었습니다. 스레드 안전하도록 명시적으로 설계된 라이브러리와 함께 사용하면 스레드로 진정한 병렬 실행을 할 수 있습니다. 자유 스레드 Python 빌드에 대한 자세한 내용은 [Python Free-Threading Guide](https://py-free-threading.github.io/)를 참고하세요.

Python은 스레드 기반 병렬성을 위한 고수준 API로 [`concurrent.futures.ThreadPoolExecutor`](../../python/library/concurrent.futures.md#concurrent.futures.ThreadPoolExecutor "(in Python v3.15)") 클래스를 제공합니다. Python은 또한 [concurrent.futures.InterpreterPoolExecutor](https://docs.python.org/3/library/concurrent.futures.html#concurrent.futures.InterpreterPoolExecutor)도 제공하는데, 이는 별도의 스레드에서 실행되는 여러 인터프리터를 사용하며 인터프리터 간에 Python 객체를 공유하지 않습니다. 그러나 NumPy에서는 아직 사용할 수 없습니다. (자세한 내용은 [gh-24755](https://github.com/numpy/numpy/issues/24755)를 참고하세요.)

멀티스레딩의 주요 장단점은 다음과 같습니다.

#### 장점

- 스레드가 같은 메모리 공간을 공유하므로 메모리 사용량이 더 적습니다
- 스레드 간 통신이 더 쉽습니다

#### 단점

- 다른 스레드가 읽는 동시에 공유 데이터를 변경하면 경쟁 상태가 발생할 수 있습니다
- 사용하는 Python 라이브러리가 스레드 안전하지 않거나 자유 스레드 Python 빌드를 제한적으로만 지원하면 성능 향상이 제한됩니다

#### 일반적인 팁

다음은 멀티스레딩을 활용하기 위한 일반적인 팁입니다. Python의 자유 스레드 빌드에서 내장 타입의 스레드 안전성 보장에 대한 자세한 내용은 Python 문서의 [스레드 안전성 보장](https://docs.python.org/3.15/library/threadsafety.html#thread-safety-guarantees)을 참고하세요. 이 팁 중 일부는 [멀티스레딩 예제](#multithreading-example)에서 사용합니다.

##### 경쟁 상태 피하기

경쟁 상태는 여러 스레드가 공유 데이터를 동시에 갱신할 때 발생하며 예측할 수 없는 결과로 이어집니다. 경쟁 상태를 피하려면 다음 전략을 고려하세요.

- 스레드 로컬 저장소를 사용하거나 데이터를 스레드에 명시적으로 전달하도록 프로그램을 설계해 스레드 간에 공유하는 데이터의 양을 최소화하세요.
- 가능하면 불변 NumPy 배열이나 읽기 전용 접근 패턴을 사용하세요. 명시적인 동기화의 필요성을 줄여 줍니다.
- 스레드 안전한 자료 구조나 락, 세마포어, 조건 변수 같은 동기화 기본 요소를 사용해 공유 데이터에 대한 접근을 관리하세요. 이러한 동기화 메커니즘을 잘못 사용하면 교착 상태가 발생할 수 있으므로 주의해서 사용해야 합니다.

##### CPU 초과 할당 피하기

행렬 곱셈과 선형대수 함수([선형대수](https://numpy.org/doc/2.5/reference/routines.linalg.html#routines-linalg "(numpyref에서)") 참고) 같은 일부 NumPy 연산은 기반 BLAS 라이브러리(예: OpenBLAS, MKL)가 제공하는 여러 스레드를 사용할 수 있습니다.

이미 사용 가능한 모든 CPU 코어를 쓰고 있는 다른 스레드 풀에서 이러한 연산을 실행하면 CPU 초과 할당(oversubscription)이 발생할 수 있습니다. 이 상황에서는 바깥쪽 스레드 풀과 BLAS 스레드가 같은 CPU 자원을 두고 경쟁하므로 성능이 떨어질 수 있습니다.

CPU 초과 할당을 피하려면 다음 전략을 고려하세요.

- [threadpoolctl](https://github.com/joblib/threadpoolctl) 등을 사용해 BLAS의 스레드 수를 1로 제한하세요

### 멀티프로세싱과 멀티스레딩의 공통 팁

#### 처리 부하의 균형 맞추기

처리 부하가 워커 간에 고르게 분배되지 않으면, 일부 워커는 작업을 더 일찍 끝내고 다른 워커가 아직 작업하는 동안 유휴 상태로 남을 수 있습니다. 이는 자원의 비효율적인 사용과 더 긴 전체 실행 시간으로 이어집니다.

부하 균형을 더 잘 맞추려면 다음 전략을 고려하세요.

- 작업을 미리 할당하는 대신, 워커가 사용 가능해지는 대로 작업을 할당하는 동적 작업 할당을 사용하세요.
- `chunksize` 매개변수를 확인해 작업이 너무 작지도(과도한 오버헤드 발생) 너무 크지도(부하 불균형 초래) 않게 하세요.

#### 올바른 CPU 개수 정하기

Python은 시스템의 CPU 개수와 현재 프로세스의 CPU 개수를 가져오는 [`os.cpu_count`](../../python/library/os.md#os.cpu_count "(in Python v3.15)")와 [os.process_cpu_count](https://docs.python.org/3/library/os.html#os.process_cpu_count) 함수를 각각 제공합니다. 그러나 일부 환경(예: Docker 컨테이너나 HPC 클러스터)에서는 이 값이 프로세스가 실제로 사용할 수 있는 CPU 개수를 반영하지 않을 수 있습니다.

사용 가능한 CPU 개수를 더 정확하게 얻으려면 다음 전략을 고려하세요.

- CPU 친화도(affinity) 설정과 Linux CFS 스케줄러 할당량 같은 제약을 고려하는 [joblib.cpu_count()](https://joblib.readthedocs.io/en/latest/generated/joblib.cpu_count.html)를 사용하세요. (joblib에 대한 자세한 내용은 [joblib](#joblib) 절을 참고하세요.)

## Python 표준 라이브러리로 멀티코어 프로세서 사용하기

이 절에서는 Python의 표준 라이브러리를 사용해 NumPy에서 멀티코어 프로세서를 활용하는 방법을 보여 줍니다.

예제로 [망델브로 집합](https://en.wikipedia.org/wiki/Mandelbrot_set)(Mandelbrot set) 생성을 사용합니다. 망델브로 집합은 다음 반복 함수로 정의되는 수열이 무한대로 발산하지 않는 복소수 `c`의 집합으로 정의됩니다.

\[z_{n+1} = z_n^2 + c, \quad z_0 = 0\]

고정된 횟수만큼 반복한 뒤에도 \(z_n\)의 절댓값이 유계로 남아 있으면(즉 특정 임곗값, 보통 `2`를 초과하지 않으면) `c`는 망델브로 집합에 속하는 것으로 간주합니다.

이 정의에 따르면 복소평면의 각 점을 독립적으로 계산할 수 있으므로 병렬 계산에 적합합니다.

아래 이미지에서 뜨거운 색은 복소평면의 각 점에 대해 수열이 발산하기까지 걸린 반복 횟수를 나타냅니다.

[![망델브로 집합](../../../numpy/_images/np_mandelbrot.png.webp)](../../../numpy/_images/np_mandelbrot.png.webp)

### 멀티프로세싱 예제

다음 코드는 [`concurrent.futures.ProcessPoolExecutor`](../../python/library/concurrent.futures.md#concurrent.futures.ProcessPoolExecutor "(in Python v3.15)")를 사용해 망델브로 집합 생성을 여러 프로세스에 걸쳐 병렬화하는 방법을 보여 줍니다.

이 예제는 효율성보다 명확성을 우선합니다. 실제로는 큰 NumPy 배열을 프로세스 간에 전송하는 비용이 클 수 있습니다. 공유 메모리 배열을 정의하거나 각 프로세스 안에서 배열을 생성하는 것이 더 효율적인 구현일 수 있습니다.

```python
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from numpy.typing import NDArray

def mandelbrot_block(
    c_block: NDArray[np.complex128], max_iter: int
) -> NDArray[np.int64]:
    z = np.zeros(c_block.shape, dtype=np.complex128)
    steps = np.zeros(c_block.shape, dtype=np.int64)

    for _ in range(max_iter):
        mask = np.abs(z) <= 2
        z[mask] = z[mask] * z[mask] + c_block[mask]
        steps[mask] += 1
    return steps

def mandelbrot_set(
    arr: NDArray[np.complex128],
    max_iter: int,
    n_workers: int,
) -> NDArray[np.int64]:
    n_workers = min(n_workers, arr.size)
    arrs = np.array_split(arr, n_workers)

    with ProcessPoolExecutor(max_workers=n_workers) as pool:
        futures = [
            pool.submit(mandelbrot_block, _arr, max_iter) for _arr in arrs
        ]
        results = [future.result() for future in futures]

    return np.concatenate(results)

if __name__ == '__main__':

    xmin, xmax, ymin, ymax = -2.0, 1.0, -1.5, 1.5
    nx, ny = 800, 800
    max_iter = 10000
    n_workers = 10

    real = np.linspace(xmin, xmax, nx, dtype=np.float64)
    imag = np.linspace(ymin, ymax, ny, dtype=np.float64)

    arr = (real[:, np.newaxis] + 1j * imag[np.newaxis, :]).ravel()
    mandelbrot_image = mandelbrot_set(arr, max_iter, n_workers)
    mandelbrot_image = mandelbrot_image.reshape((nx, ny))
```

### 멀티스레딩 예제

멀티프로세싱 예제와 마찬가지로, [`concurrent.futures.ThreadPoolExecutor`](../../python/library/concurrent.futures.md#concurrent.futures.ThreadPoolExecutor "(in Python v3.15)")를 사용해 망델브로 집합 생성을 여러 스레드에 걸쳐 병렬화하는 방법을 보여 줍니다. 더 자세한 설명과 추가 예제는 [Examples Demonstrating Free-Threaded Python](https://py-free-threading.github.io/examples/)을 참고하세요.

#### 설정

##### 자유 스레드 빌드 Python 설치하기

멀티스레딩 예제를 실행하기 전에 Python 3.13 이상의 자유 스레드 빌드가 있는지 확인하세요. 자유 스레드 빌드의 Python을 설치하는 방법은 [Installing Free-Threaded Python](https://py-free-threading.github.io/installing-cpython/)을 참고하세요.

[Python 문서](https://docs.python.org/3/howto/free-threading-python.html)에 따르면, 사용 중인 Python 빌드가 자유 스레드 빌드인지 확인하는 방법은 여러 가지입니다.

- 터미널에서 `python -VV`를 실행하고 `free-threading build`가 표시되는지 확인합니다
- Python 셸에서 *sys._is_gil_enabled()*의 값을 확인합니다. *False*를 반환해야 합니다.

#### 코드 예제

다음 코드는 [`concurrent.futures.ThreadPoolExecutor`](../../python/library/concurrent.futures.md#concurrent.futures.ThreadPoolExecutor "(in Python v3.15)")를 사용해 망델브로 집합 생성을 여러 스레드에 걸쳐 병렬화하는 방법을 보여 줍니다.

이 구현은 스레드 간에 여러 배열을 공유합니다. 예를 들어 `SHARED_readonly_arr`는 평가할 복소수를 담은 읽기 전용 배열이고, `SHARED_updating_steps`는 각 점의 반복 횟수를 담은 배열입니다.

```python
import sys
from concurrent.futures import ThreadPoolExecutor

import numpy as np

def mandelbrot_block(start: int, stop: int, max_iter: int) -> None:
    z_target = np.zeros(stop - start, dtype=np.complex128)

    indexes = slice(start, stop)
    arr_target = SHARED_readonly_arr[indexes]
    steps_target = SHARED_updating_steps[indexes]

    threshold = 2.0
    for _ in range(max_iter):
        mask = np.abs(z_target) <= threshold
        z_target[mask] = z_target[mask] * z_target[mask] + arr_target[mask]
        steps_target[mask] += 1
    SHARED_updating_steps[indexes] = steps_target
    return None

def mandelbrot_set(
    total_size: int,
    max_iter: int,
    n_workers: int,
) -> None:

    chunksize = total_size // n_workers
    with ThreadPoolExecutor(max_workers=n_workers) as pool:
        futures = [
            pool.submit(
                mandelbrot_block, start, min(start + chunksize, total_size), max_iter
            )
            for start in range(0, total_size, chunksize)
        ]
        _ = [future.result() for future in futures]

if __name__ == '__main__':

    print("Python version is free-threaded:", not sys._is_gil_enabled())
    assert not sys._is_gil_enabled()

    xmin, xmax, ymin, ymax = -2.0, 1.0, -1.5, 1.5
    nx, ny = 800, 800
    max_iter = 10000
    n_workers = 10

    real = np.linspace(xmin, xmax, nx, dtype=np.float64)
    imag = np.linspace(ymin, ymax, ny, dtype=np.float64)

    SHARED_readonly_arr = (real[:, np.newaxis] + 1j * imag[np.newaxis, :]).ravel()
    SHARED_readonly_arr.flags.writeable = False

    SHARED_updating_steps = np.zeros(SHARED_readonly_arr.shape, dtype=np.int64)

    mandelbrot_set(SHARED_readonly_arr.size, max_iter, n_workers)
    mandelbrot_image = SHARED_updating_steps.reshape((nx, ny))
```

## 멀티코어 처리를 위한 서드파티 라이브러리

많은 실제 상황에서 서드파티 라이브러리는 Python의 표준 라이브러리를 사용하는 것보다 더 편리하고 효율적인 해결책을 제공할 수 있습니다.

### Dask

Dask는 단일 머신뿐만 아니라 머신 클러스터에서도 병렬 컴퓨팅 기능을 제공하는 오픈 소스 라이브러리입니다. 또한 NumPy의 `ndarray`와 비슷한 API를 가진 `DaskArray`도 제공합니다. NumPy에 익숙하다면 `DaskArray`를 쉽게 시작할 수 있습니다.

- Dask 문서: <https://docs.dask.org/en/stable/>
- Dask GitHub 저장소: <https://github.com/dask/dask>

### joblib

`joblib`는 작업을 쉽게 병렬화할 수 있게 하는 도우미 함수를 제공하는 라이브러리입니다.

예를 들면 다음과 같습니다.

- `joblib`의 기본 백엔드인 `loky`는 직렬화에 [cloudpickle](https://github.com/cloudpipe/cloudpickle)을 사용하며, 표준 `pickle` 모듈보다 더 다양한 Python 객체를 처리할 수 있습니다. (예: 람다 함수)
- [joblib.cpu_count()](https://joblib.readthedocs.io/en/latest/generated/joblib.cpu_count.html)는 CPU 친화도 설정과 Linux CFS 스케줄러 할당량 같은 제약을 고려해 현재 프로세스가 사용할 수 있는 CPU 개수를 반환합니다. Docker 컨테이너나 그 밖의 자원이 제한된 환경에서는 [`os.cpu_count`](../../python/library/os.md#os.cpu_count "(in Python v3.15)")와 [os.process_cpu_count](https://docs.python.org/3/library/os.html#os.process_cpu_count) 함수보다 더 정확한 값을 제공할 수 있습니다.

`joblib`에 대한 자세한 내용은 다음 자료를 참고하세요.

- joblib 문서: <https://joblib.readthedocs.io/en/latest/>
- joblib GitHub 저장소: <https://github.com/joblib/joblib>

### threadpoolctl

`threadpoolctl`은 BLAS와 OpenMP 같은 라이브러리가 사용하는 다른 스레드 풀을 포함해, Python에서 스레드 풀의 동작을 제어하는 유틸리티를 제공하는 라이브러리입니다. 스레드를 활용하는 여러 라이브러리를 사용할 때 CPU 초과 할당을 피할 수 있게 해 줍니다.

`threadpoolctl`에 대한 자세한 내용은 다음 자료를 참고하세요.

- threadpoolctl GitHub 저장소: <https://github.com/joblib/threadpoolctl>
