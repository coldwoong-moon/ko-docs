<!-- 원문: https://numpy.org/doc/stable/reference/c-api/data_memory.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NumPy의 메모리 관리

[`numpy.ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")는 Python 클래스입니다. [`numpy.ndarray.strides`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.strides.html#numpy.ndarray.strides "(numpyref에서)"), [`numpy.ndarray.shape`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.shape.html#numpy.ndarray.shape "(numpyref에서)"), [`numpy.ndarray.data`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.data.html#numpy.ndarray.data "(numpyref에서)") 어트리뷰트를 담으려면 추가 메모리 할당이 필요합니다. 이 어트리뷰트들은 [`__new__`](../../../python/reference/datamodel.md#object.__new__ "(in Python v3.15)")에서 Python 객체를 만든 뒤 특별히 할당됩니다. `strides`와 `shape`는 내부적으로 할당된 메모리에 저장됩니다.

실제 배열 값(`object` 배열의 경우 포인터일 수 있음)을 저장하는 데 사용하는 `data` 할당은 매우 클 수 있으므로, NumPy는 그 할당과 해제를 관리하는 인터페이스를 제공합니다. 이 문서는 그 인터페이스가 어떻게 동작하는지 자세히 설명합니다.

## 역사적 개요

버전 1.7.0부터 NumPy는 각각 *alloc*, *free*, *realloc*이 뒷받침하는 `PyDataMem_*` 함수 모음([`PyDataMem_NEW`](array.md#c.PyDataMem_NEW "PyDataMem_NEW"), [`PyDataMem_FREE`](array.md#c.PyDataMem_FREE "PyDataMem_FREE"), [`PyDataMem_RENEW`](array.md#c.PyDataMem_RENEW "PyDataMem_RENEW"))을 노출해 왔습니다.

그 초창기 이후 Python도 메모리 관리 기능을 개선했으며, 버전 3.4부터 다양한 [관리 정책](https://docs.python.org/3.15/c-api/memory.html#memoryoverview "(in Python v3.15)")을 제공하기 시작했습니다. 이 루틴들은 여러 도메인으로 나뉘며, 각 도메인에는 메모리 관리 루틴의 `PyMemAllocatorEx` 구조체가 있습니다. Python은 또한 다양한 루틴의 호출을 추적하는 [`tracemalloc`](../../../python/library/tracemalloc.md#module-tracemalloc "(in Python v3.15)") 모듈을 추가했습니다. 이 추적 훅이 NumPy `PyDataMem_*` 루틴에 추가되었습니다.

NumPy는 내부 함수 `npy_alloc_cache`, `npy_alloc_cache_zero`, `npy_free_cache`에 할당된 메모리의 작은 캐시를 추가했습니다. 이들은 각각 `alloc`, `alloc-and-memset(0)`, `free`를 감싸지만, `npy_free_cache`가 호출되면 크기별로 표시된 사용 가능한 블록의 짧은 목록에 포인터를 추가합니다. 이 블록들은 이후의 `npy_alloc*` 호출에서 재사용할 수 있어 메모리 스래싱을 피할 수 있습니다.

## NumPy의 구성 가능한 메모리 루틴(NEP 49)

사용자는 내부 데이터 메모리 루틴을 자신의 것으로 재정의하고 싶을 수 있습니다. NumPy는 데이터 메모리를 관리하는 데 Python 도메인 전략을 사용하지 않으므로, 메모리 루틴을 변경하는 별도의 C-API 모음을 제공합니다. 큰 객체 데이터 덩어리에 대한 Python 도메인 전체의 전략은 없으므로, 그 전략들은 NumPy의 요구에 덜 적합합니다. NumPy 데이터 메모리 관리 루틴을 변경하려는 사용자는 [`PyDataMem_SetHandler`](#c.PyDataMem_SetHandler "PyDataMem_SetHandler")를 사용할 수 있습니다. 이 함수는 [`PyDataMem_Handler`](#c.PyDataMem_Handler "PyDataMem_Handler") 구조체를 사용하여 데이터 메모리를 관리하는 함수에 대한 포인터를 담습니다. 호출은 여전히 내부 루틴으로 감싸져 `PyTraceMalloc_Track`, `PyTraceMalloc_Untrack`을 호출합니다. 프로세스 수명 동안 함수가 바뀔 수 있으므로, 각 `ndarray`는 인스턴스화 시점에 사용된 함수를 지니고 있으며, 이 함수들이 인스턴스의 데이터 메모리를 재할당하거나 해제하는 데 사용됩니다.

**type PyDataMem_Handler**
  메모리를 조작하는 데 사용하는 함수 포인터를 담는 구조체입니다.

  ```c
  typedef struct {
      char name[127];  /* multiple of 64 to keep the struct aligned */
      uint8_t version; /* currently 1 */
      PyDataMemAllocator allocator;
  } PyDataMem_Handler;
  ```

  여기서 할당자 구조체는 다음과 같습니다.

  ```c
  /* The declaration of free differs from PyMemAllocatorEx */
  typedef struct {
      void *ctx;
      void* (*malloc) (void *ctx, size_t size);
      void* (*calloc) (void *ctx, size_t nelem, size_t elsize);
      void* (*realloc) (void *ctx, void *ptr, size_t new_size);
      void (*free) (void *ctx, void *ptr, size_t size);
  } PyDataMemAllocator;
  ```

**PyObject *PyDataMem_SetHandler(PyObject *handler)**
  새 할당 정책을 설정합니다. 입력 값이 `NULL`이면 정책을 기본값으로 재설정합니다. 이전 정책을 반환하며, 오류가 발생하면 `NULL`을 반환합니다. 사용자가 제공한 함수를 감싸므로 Python과 numpy의 메모리 관리 콜백 훅은 여전히 호출됩니다.

**PyObject *PyDataMem_GetHandler()**
  다음 `PyArrayObject`의 데이터를 할당하는 데 사용할 현재 정책을 반환합니다. 실패하면 `NULL`을 반환합니다.

PyDataMem_Handler를 설정하고 사용하는 예는 `numpy/_core/tests/test_mem_policy.py`의 테스트를 참고하세요.

## 설정된 정책이 없을 때 할당을 해제하면 일어나는 일

드물지만 유용한 기법으로, NumPy 외부에서 버퍼를 할당하고 [`PyArray_NewFromDescr`](array.md#c.PyArray_NewFromDescr "PyArray_NewFromDescr")를 사용하여 버퍼를 `ndarray`로 감싼 다음 `OWNDATA` 플래그를 참으로 바꾸는 방법이 있습니다. `ndarray`가 해제될 때 버퍼를 해제하려면 `ndarray`의 `PyDataMem_Handler`에 있는 적절한 함수가 호출되어야 합니다. 그러나 `PyDataMem_Handler` 필드가 설정된 적이 없으므로 `NULL`입니다. 하위 호환성을 위해 NumPy는 `free()`를 호출하여 버퍼를 해제합니다. `NUMPY_WARN_IF_NO_MEM_POLICY`가 `1`로 설정되어 있으면 경고가 표시됩니다. 현재 기본값은 경고를 표시하지 않는 것이며, 이는 NumPy의 향후 버전에서 바뀔 수 있습니다.

더 나은 기법은 `PyCapsule`을 기본 객체로 사용하는 것입니다.

```c
/* define a PyCapsule_Destructor, using the correct deallocator for buff */
void free_wrap(void *capsule){
    void * obj = PyCapsule_GetPointer(capsule, PyCapsule_GetName(capsule));
    free(obj);
};

/* then inside the function that creates arr from buff */
...
arr = PyArray_NewFromDescr(... buf, ...);
if (arr == NULL) {
    return NULL;
}
capsule = PyCapsule_New(buf, "my_wrapped_buffer",
                        (PyCapsule_Destructor)&free_wrap);
if (PyArray_SetBaseObject(arr, capsule) == -1) {
    Py_DECREF(arr);
    return NULL;
}
...
```

## `np.lib.tracemalloc_domain`을 사용한 메모리 추적 예제

내장 모듈 `tracemalloc`을 사용하여 NumPy 내부의 할당을 추적할 수 있습니다. NumPy는 CPU 메모리 할당을 `np.lib.tracemalloc_domain` 도메인에 배치합니다. 추가 정보는 <https://docs.python.org/3/library/tracemalloc.html> 을 확인하세요.

다음은 `np.lib.tracemalloc_domain`을 사용하는 방법을 보여 주는 예입니다.

```python
"""
   The goal of this example is to show how to trace memory
   from an application that has NumPy and non-NumPy sections.
   We only select the sections using NumPy related calls.
"""

import tracemalloc
import numpy as np

# Flag to determine if we select NumPy domain
use_np_domain = True

nx = 300
ny = 500

# Start to trace memory
tracemalloc.start()

# Section 1
# ---------

# NumPy related call
a = np.zeros((nx,ny))

# non-NumPy related call
b = [i**2 for i in range(nx*ny)]

snapshot1 = tracemalloc.take_snapshot()
# We filter the snapshot to only select NumPy related calls
np_domain = np.lib.tracemalloc_domain
dom_filter = tracemalloc.DomainFilter(inclusive=use_np_domain,
                                      domain=np_domain)
snapshot1 = snapshot1.filter_traces([dom_filter])
top_stats1 = snapshot1.statistics('traceback')

print("================ SNAPSHOT 1 =================")
for stat in top_stats1:
    print(f"{stat.count} memory blocks: {stat.size / 1024:.1f} KiB")
    print(stat.traceback.format()[-1])

# Clear traces of memory blocks allocated by Python
# before moving to the next section.
tracemalloc.clear_traces()

# Section 2
#----------

# We are only using NumPy
c = np.sum(a*a)

snapshot2 = tracemalloc.take_snapshot()
top_stats2 = snapshot2.statistics('traceback')

print()
print("================ SNAPSHOT 2 =================")
for stat in top_stats2:
    print(f"{stat.count} memory blocks: {stat.size / 1024:.1f} KiB")
    print(stat.traceback.format()[-1])

tracemalloc.stop()

print()
print("============================================")
print("\nTracing Status : ", tracemalloc.is_tracing())

try:
    print("\nTrying to Take Snapshot After Tracing is Stopped.")
    snap = tracemalloc.take_snapshot()
except Exception as e:
    print("Exception : ", e)
```
