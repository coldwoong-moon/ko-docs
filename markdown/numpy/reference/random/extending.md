<!-- 원문: https://numpy.org/doc/stable/reference/random/extending.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 확장

[`BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)")는 고성능 Python을 위한 표준 도구인 numba와 Cython을 사용해 확장할 수 있도록 설계되었습니다. [`Generator`](generator.md#numpy.random.Generator "numpy.random.Generator") 객체는 소수의 필수 함수를 내보내기만 하면 사용자가 제공한 [`BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)")와도 함께 사용할 수 있습니다.

## Numba

Numba는 [CTypes](https://docs.python.org/3/library/ctypes.html) 또는 [CFFI](https://cffi.readthedocs.io/en/stable/overview.html) 와 함께 사용할 수 있습니다. 현재 [`BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)")는 모두 두 인터페이스를 통해 소수의 함수를 내보냅니다.

이 예제는 순수 Python 구현을 컴파일하여 Numba로 가우시안 표본을 만드는 방법을 보여 줍니다. 난수는 `ctypes.next_double`이 제공합니다.

```python
from timeit import timeit

import numba as nb

import numpy as np
from numpy.random import PCG64

bit_gen = PCG64()
next_d = bit_gen.cffi.next_double
state_addr = bit_gen.cffi.state_address

def normals(n, state):
    out = np.empty(n)
    for i in range((n + 1) // 2):
        x1 = 2.0 * next_d(state) - 1.0
        x2 = 2.0 * next_d(state) - 1.0
        r2 = x1 * x1 + x2 * x2
        while r2 >= 1.0 or r2 == 0.0:
            x1 = 2.0 * next_d(state) - 1.0
            x2 = 2.0 * next_d(state) - 1.0
            r2 = x1 * x1 + x2 * x2
        f = np.sqrt(-2.0 * np.log(r2) / r2)
        out[2 * i] = f * x1
        if 2 * i + 1 < n:
            out[2 * i + 1] = f * x2
    return out

# Compile using Numba
normalsj = nb.jit(normals, nopython=True)
# Must use state address not state with numba
n = 10000

def numbacall():
    return normalsj(n, state_addr)

rg = np.random.Generator(PCG64())

def numpycall():
    return rg.normal(size=n)

# Check that the functions work
r1 = numbacall()
r2 = numpycall()
assert r1.shape == (n,)
assert r1.shape == r2.shape

t1 = timeit(numbacall, number=1000)
print(f'{t1:.2f} secs for {n} PCG64 (Numba/PCG64) gaussian randoms')
t2 = timeit(numpycall, number=1000)
print(f'{t2:.2f} secs for {n} PCG64 (NumPy/PCG64) gaussian randoms')
```

CTypes와 CFFI 모두 distributions.c 파일을 `DLL`이나 `so`로 컴파일한 뒤 더 복잡한 분포를 Numba에서 직접 사용할 수 있게 합니다. 더 복잡한 분포를 사용하는 예제는 아래의 [Examples](#examples) 절에 있습니다.

## Cython

Cython을 사용해 [`BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)")가 제공하는 `PyCapsule`을 풀 수 있습니다. 이 예제는 [`PCG64`](bit_generators/pcg64.md#numpy.random.PCG64 "numpy.random.PCG64")와 위의 예제를 사용합니다. Cython으로 고성능 코드를 작성할 때의 일반적인 주의 사항(경계 검사와 순환 인덱싱 제거, 배열 정렬 정보 제공)이 그대로 적용됩니다.

```cython
#cython: language_level=3
"""
This file shows how the to use a BitGenerator to create a distribution.
"""
import numpy as np
cimport numpy as np
cimport cython
from cpython.pycapsule cimport PyCapsule_IsValid, PyCapsule_GetPointer
from libc.stdint cimport uint16_t, uint64_t
from numpy.random cimport bitgen_t
from numpy.random import PCG64
from numpy.random.c_distributions cimport (
      random_standard_uniform_fill, random_standard_uniform_fill_f)

np.import_array()

@cython.boundscheck(False)
@cython.wraparound(False)
def uniforms(Py_ssize_t n):
    """
    Create an array of `n` uniformly distributed doubles.
    A 'real' distribution would want to process the values into
    some non-uniform distribution
    """
    cdef Py_ssize_t i
    cdef bitgen_t *rng
    cdef const char *capsule_name = "BitGenerator"
    cdef double[::1] random_values

    x = PCG64()
    capsule = x.capsule
    # Optional check that the capsule if from a BitGenerator
    if not PyCapsule_IsValid(capsule, capsule_name):
        raise ValueError("Invalid pointer to anon_func_state")
    # Cast the pointer
    rng = <bitgen_t *> PyCapsule_GetPointer(capsule, capsule_name)
    random_values = np.empty(n, dtype='float64')
    with x.lock, nogil:
        for i in range(n):
            # Call the function
            random_values[i] = rng.next_double(rng.state)
    randoms = np.asarray(random_values)

    return randoms
```

[`BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)")는 `bitgen_t` 구조체의 멤버를 사용해 직접 접근할 수도 있습니다.

```cython
@cython.boundscheck(False)
@cython.wraparound(False)
def uint10_uniforms(Py_ssize_t n):
    """Uniform 10 bit integers stored as 16-bit unsigned integers"""
    cdef Py_ssize_t i
    cdef bitgen_t *rng
    cdef const char *capsule_name = "BitGenerator"
    cdef uint16_t[::1] random_values
    cdef int bits_remaining
    cdef int width = 10
    cdef uint64_t buff, mask = 0x3FF

    x = PCG64()
    capsule = x.capsule
    if not PyCapsule_IsValid(capsule, capsule_name):
        raise ValueError("Invalid pointer to anon_func_state")
    rng = <bitgen_t *> PyCapsule_GetPointer(capsule, capsule_name)
    random_values = np.empty(n, dtype='uint16')
    # Best practice is to release GIL and acquire the lock
    bits_remaining = 0
    with x.lock, nogil:
        for i in range(n):
            if bits_remaining < width:
                buff = rng.next_uint64(rng.state)
            random_values[i] = buff & mask
            buff >>= width

    randoms = np.asarray(random_values)
    return randoms
```

Cython을 사용해 `numpy/random/c_distributions.pxd`의 함수에 직접 접근할 수 있습니다. 이렇게 하려면 `numpy/random/lib`에 있는 `npyrandom` 라이브러리와 링크해야 합니다.

```cython
def uniforms_ex(bit_generator, Py_ssize_t n, dtype=np.float64):
    """
    Create an array of `n` uniformly distributed doubles via a "fill" function.

    A 'real' distribution would want to process the values into
    some non-uniform distribution

    Parameters
    ----------
    bit_generator: BitGenerator instance
    n: int
        Output vector length
    dtype: {str, dtype}, optional
        Desired dtype, either 'd' (or 'float64') or 'f' (or 'float32'). The
        default dtype value is 'd'
    """
    cdef bitgen_t *rng
    cdef const char *capsule_name = "BitGenerator"
    cdef np.ndarray randoms

    capsule = bit_generator.capsule
    # Optional check that the capsule if from a BitGenerator
    if not PyCapsule_IsValid(capsule, capsule_name):
        raise ValueError("Invalid pointer to anon_func_state")
    # Cast the pointer
    rng = <bitgen_t *> PyCapsule_GetPointer(capsule, capsule_name)

    _dtype = np.dtype(dtype)
    randoms = np.empty(n, dtype=_dtype)
    if _dtype == np.float32:
        with bit_generator.lock:
            random_standard_uniform_fill_f(rng, n, <float*>np.PyArray_DATA(randoms))
    elif _dtype == np.float64:
        with bit_generator.lock:
            random_standard_uniform_fill(rng, n, <double*>np.PyArray_DATA(randoms))
    else:
        raise TypeError('Unsupported dtype %r for random' % _dtype)
    return randoms
```

이 예제들의 전체 코드와 C 확장 모듈을 빌드하기 위한 최소한의 `setup.py`는 [Cython을 통한 numpy.random 확장](examples/cython/index.md#extending-cython-example)을 참고하세요.

## CFFI

CFFI를 사용해 `include/numpy/random/distributions.h`의 함수에 직접 접근할 수 있습니다. 헤더 파일을 약간 “손질”해야 합니다.

```python
"""
Use cffi to access any of the underlying C functions from distributions.h
"""
import os

import cffi

import numpy as np

from .parse import parse_distributions_h

ffi = cffi.FFI()

inc_dir = os.path.join(np.get_include(), 'numpy')

# Basic numpy types
ffi.cdef('''
    typedef intptr_t npy_intp;
    typedef unsigned char npy_bool;

''')

parse_distributions_h(ffi, inc_dir)
```

`ffi.cdef`가 헤더를 파싱하고 나면 `BitGenerator.cffi` 인터페이스를 사용해 `_generator` 공유 객체에서 함수에 직접 접근할 수 있습니다.

```python
lib = ffi.dlopen(np.random._generator.__file__)

# Compare the distributions.h random_standard_normal_fill to
# Generator.standard_random
bit_gen = np.random.PCG64()
rng = np.random.Generator(bit_gen)
state = bit_gen.state

interface = rng.bit_generator.cffi
n = 100
vals_cffi = ffi.new(f'double[{n}]')
lib.random_standard_normal_fill(interface.bit_generator, n, vals_cffi)

# reset the state
bit_gen.state = state

vals = rng.standard_normal(n)

for i in range(n):
    assert vals[i] == vals_cffi[i]
```

## 새 BitGenerator

[`Generator`](generator.md#numpy.random.Generator "numpy.random.Generator")는 사용자가 제공한 [`BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)")와 함께 사용할 수 있습니다. 새 [`BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)")를 작성하는 가장 간단한 방법은 기존 [`BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)") 중 하나의 pyx 파일을 살펴보는 것입니다. 반드시 제공해야 하는 핵심 구조는 `bitgen_t` 타입의 구조체 포인터에 대한 `PyCapsule`을 담은 `capsule`이며,

```c
typedef struct bitgen {
  void *state;
  uint64_t (*next_uint64)(void *st);
  uint32_t (*next_uint32)(void *st);
  double (*next_double)(void *st);
  uint64_t (*next_raw)(void *st);
} bitgen_t;
```

이 구조체는 5개의 포인터를 제공합니다. 첫 번째는 [`BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)")가 사용하는 데이터 구조에 대한 불투명 포인터입니다. 다음 세 개는 각각 다음 64비트 및 32비트 부호 없는 정수, 다음 무작위 배정밀도 실수, 다음 원시 값을 반환하는 함수 포인터입니다. 이 마지막 함수는 테스트에 사용되므로 필요하지 않으면 다음 64비트 부호 없는 정수를 반환하는 함수로 설정할 수 있습니다. [`Generator`](generator.md#numpy.random.Generator "numpy.random.Generator") 안의 함수는 다음과 같이 이 구조를 사용합니다

```c
bitgen_state->next_uint64(bitgen_state->state)
```

## 예제

- [Numba](examples/numba.md)
- [CFFI + Numba](examples/numba_cffi.md)
- [Cython](examples/cython/index.md)
  - [meson.build](examples/cython/meson.build.md)
  - [extending.pyx](examples/cython/extending.pyx.md)
  - [extending_distributions.pyx](examples/cython/extending_distributions.pyx.md)
- [CFFI](examples/cffi.md)
