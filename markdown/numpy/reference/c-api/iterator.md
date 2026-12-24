<!-- 원문: https://numpy.org/doc/stable/reference/c-api/iterator.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 배열 이터레이터 API

## 배열 이터레이터

배열 이터레이터는 ufunc의 주요 기능을 많이 캡슐화하고 있어서, 사용자 코드가 어려운 코딩 없이도 출력 매개변수, 메모리 레이아웃 보존, 정렬이나 타입이 맞지 않는 데이터의 버퍼링 같은 기능을 지원할 수 있게 합니다.

이 페이지는 이터레이터의 API를 설명합니다. 이터레이터의 이름은 `NpyIter`이고 함수의 이름은 `NpyIter_*`입니다.

이 C API를 사용하는 사람에게 도움이 될 만한 [배열 반복 입문 안내](../arrays.nditer.md#arrays-nditer)가 있습니다. 많은 경우 C 반복 코드를 작성하기 전에 Python에서 이터레이터를 만들어 아이디어를 시험해 보는 것이 좋습니다.

## 반복 예제

이터레이터에 익숙해지는 가장 좋은 방법은 NumPy 코드베이스 자체에서 어떻게 사용되는지 살펴보는 것입니다. 예를 들어 다음은 배열에서 0이 아닌 요소의 수를 세는 [`PyArray_CountNonzero`](array.md#c.PyArray_CountNonzero "PyArray_CountNonzero")의 코드를 약간 수정한 버전입니다.

```c
npy_intp PyArray_CountNonzero(PyArrayObject* self)
{
    /* Nonzero boolean function */
    PyArray_NonzeroFunc* nonzero = PyArray_DESCR(self)->f->nonzero;

    NpyIter* iter;
    NpyIter_IterNextFunc *iternext;
    char** dataptr;
    npy_intp nonzero_count;
    npy_intp* strideptr,* innersizeptr;

    /* Handle zero-sized arrays specially */
    if (PyArray_SIZE(self) == 0) {
        return 0;
    }

    /*
     * Create and use an iterator to count the nonzeros.
     *   flag NPY_ITER_READONLY
     *     - The array is never written to.
     *   flag NPY_ITER_EXTERNAL_LOOP
     *     - Inner loop is done outside the iterator for efficiency.
     *   flag NPY_ITER_NPY_ITER_REFS_OK
     *     - Reference types are acceptable.
     *   order NPY_KEEPORDER
     *     - Visit elements in memory order, regardless of strides.
     *       This is good for performance when the specific order
     *       elements are visited is unimportant.
     *   casting NPY_NO_CASTING
     *     - No casting is required for this operation.
     */
    iter = NpyIter_New(self, NPY_ITER_READONLY|
                             NPY_ITER_EXTERNAL_LOOP|
                             NPY_ITER_REFS_OK,
                        NPY_KEEPORDER, NPY_NO_CASTING,
                        NULL);
    if (iter == NULL) {
        return -1;
    }

    /*
     * The iternext function gets stored in a local variable
     * so it can be called repeatedly in an efficient manner.
     */
    iternext = NpyIter_GetIterNext(iter, NULL);
    if (iternext == NULL) {
        NpyIter_Deallocate(iter);
        return -1;
    }
    /* The location of the data pointer which the iterator may update */
    dataptr = NpyIter_GetDataPtrArray(iter);
    /* The location of the stride which the iterator may update */
    strideptr = NpyIter_GetInnerStrideArray(iter);
    /* The location of the inner loop size which the iterator may update */
    innersizeptr = NpyIter_GetInnerLoopSizePtr(iter);

    nonzero_count = 0;
    do {
        /* Get the inner loop data/stride/count values */
        char* data = *dataptr;
        npy_intp stride = *strideptr;
        npy_intp count = *innersizeptr;

        /* This is a typical inner loop for NPY_ITER_EXTERNAL_LOOP */
        while (count--) {
            if (nonzero(data, self)) {
                ++nonzero_count;
            }
            data += stride;
        }

        /* Increment the iterator to the next inner loop */
    } while(iternext(iter));

    NpyIter_Deallocate(iter);

    return nonzero_count;
}
```

## 다중 반복 예제

다음은 이터레이터를 사용하는 복사 함수입니다. `order` 매개변수는 할당된 결과의 메모리 레이아웃을 제어하는 데 사용하며, 보통 [`NPY_KEEPORDER`](array.md#c.NPY_ORDER.NPY_KEEPORDER "NPY_KEEPORDER")를 쓰는 것이 바람직합니다.

```c
PyObject *CopyArray(PyObject *arr, NPY_ORDER order)
{
    NpyIter *iter;
    NpyIter_IterNextFunc *iternext;
    PyObject *op[2], *ret;
    npy_uint32 flags;
    npy_uint32 op_flags[2];
    npy_intp itemsize, *innersizeptr, innerstride;
    char **dataptrarray;

    /*
     * No inner iteration - inner loop is handled by CopyArray code
     */
    flags = NPY_ITER_EXTERNAL_LOOP;
    /*
     * Tell the constructor to automatically allocate the output.
     * The data type of the output will match that of the input.
     */
    op[0] = arr;
    op[1] = NULL;
    op_flags[0] = NPY_ITER_READONLY;
    op_flags[1] = NPY_ITER_WRITEONLY | NPY_ITER_ALLOCATE;

    /* Construct the iterator */
    iter = NpyIter_MultiNew(2, op, flags, order, NPY_NO_CASTING,
                            op_flags, NULL);
    if (iter == NULL) {
        return NULL;
    }

    /*
     * Make a copy of the iternext function pointer and
     * a few other variables the inner loop needs.
     */
    iternext = NpyIter_GetIterNext(iter, NULL);
    innerstride = NpyIter_GetInnerStrideArray(iter)[0];
    itemsize = NpyIter_GetDescrArray(iter)[0]->elsize;
    /*
     * The inner loop size and data pointers may change during the
     * loop, so just cache the addresses.
     */
    innersizeptr = NpyIter_GetInnerLoopSizePtr(iter);
    dataptrarray = NpyIter_GetDataPtrArray(iter);

    /*
     * Note that because the iterator allocated the output,
     * it matches the iteration order and is packed tightly,
     * so we don't need to check it like the input.
     */
    if (innerstride == itemsize) {
        do {
            memcpy(dataptrarray[1], dataptrarray[0],
                                    itemsize * (*innersizeptr));
        } while (iternext(iter));
    } else {
        /* For efficiency, should specialize this based on item size... */
        npy_intp i;
        do {
            npy_intp size = *innersizeptr;
            char *src = dataptrarray[0], *dst = dataptrarray[1];
            for(i = 0; i < size; i++, src += innerstride, dst += itemsize) {
                memcpy(dst, src, itemsize);
            }
        } while (iternext(iter));
    }

    /* Get the result from the iterator object array */
    ret = NpyIter_GetOperandArray(iter)[1];
    Py_INCREF(ret);

    if (NpyIter_Deallocate(iter) != NPY_SUCCEED) {
        Py_DECREF(ret);
        return NULL;
    }

    return ret;
}
```

## 다중 인덱스 추적 예제

이 예제는 [`NPY_ITER_MULTI_INDEX`](#c.NPY_ITER_MULTI_INDEX "NPY_ITER_MULTI_INDEX") 플래그를 사용하는 방법을 보여 줍니다. 단순화를 위해 인수가 2차원 배열이라고 가정합니다.

```c
int PrintMultiIndex(PyArrayObject *arr) {
    NpyIter *iter;
    NpyIter_IterNextFunc *iternext;
    npy_intp multi_index[2];

    iter = NpyIter_New(
        arr, NPY_ITER_READONLY | NPY_ITER_MULTI_INDEX | NPY_ITER_REFS_OK,
        NPY_KEEPORDER, NPY_NO_CASTING, NULL);
    if (iter == NULL) {
        return -1;
    }
    if (NpyIter_GetNDim(iter) != 2) {
        NpyIter_Deallocate(iter);
        PyErr_SetString(PyExc_ValueError, "Array must be 2-D");
        return -1;
    }
    if (NpyIter_GetIterSize(iter) != 0) {
        iternext = NpyIter_GetIterNext(iter, NULL);
        if (iternext == NULL) {
            NpyIter_Deallocate(iter);
            return -1;
        }
        NpyIter_GetMultiIndexFunc *get_multi_index =
            NpyIter_GetGetMultiIndex(iter, NULL);
        if (get_multi_index == NULL) {
            NpyIter_Deallocate(iter);
            return -1;
        }

        do {
            get_multi_index(iter, multi_index);
            printf("multi_index is [%" NPY_INTP_FMT ", %" NPY_INTP_FMT "]\n",
                   multi_index[0], multi_index[1]);
        } while (iternext(iter));
    }
    if (!NpyIter_Deallocate(iter)) {
        return -1;
    }
    return 0;
}
```

2x3 배열로 호출하면 위 예제는 다음을 출력합니다.

```sh
multi_index is [0, 0]
multi_index is [0, 1]
multi_index is [0, 2]
multi_index is [1, 0]
multi_index is [1, 1]
multi_index is [1, 2]
```

## 이터레이터 데이터 타입

이터레이터 레이아웃은 내부 세부 사항이며, 사용자 코드에는 불완전 구조체만 보입니다.

**type NpyIter**
  이터레이터의 불투명 포인터 타입입니다. 그 내용에는 이터레이터 API를 통해서만 접근할 수 있습니다.

**type NpyIter_Type**
  이터레이터를 Python에 노출하는 타입입니다. 현재 Python에서 만든 이터레이터의 값에 접근할 수 있는 API는 노출되어 있지 않습니다. Python에서 만든 이터레이터는 Python에서 사용해야 하며, 그 반대도 마찬가지입니다. 이러한 API는 향후 버전에서 만들어질 가능성이 높습니다.

**type NpyIter_IterNextFunc**
  [`NpyIter_GetIterNext`](#c.NpyIter_GetIterNext "NpyIter_GetIterNext")가 반환하는, 반복 루프용 함수 포인터입니다.

**type NpyIter_GetMultiIndexFunc**
  [`NpyIter_GetGetMultiIndex`](#c.NpyIter_GetGetMultiIndex "NpyIter_GetGetMultiIndex")가 반환하는, 이터레이터의 현재 다중 인덱스를 가져오기 위한 함수 포인터입니다.

## 생성과 소멸

**[NpyIter](#c.NpyIter "NpyIter") *NpyIter_New([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *op, [npy_uint32](dtype.md#c.npy_uint32 "npy_uint32") flags, [NPY_ORDER](array.md#c.NPY_ORDER "NPY_ORDER") order, [NPY_CASTING](array.md#c.NPY_CASTING "NPY_CASTING") casting, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *dtype)**
  주어진 numpy 배열 객체 `op`에 대한 이터레이터를 만듭니다.

  `flags`에 전달할 수 있는 플래그는 [`NPY_ITER_ALLOCATE`](#c.NPY_ITER_ALLOCATE "NPY_ITER_ALLOCATE")를 제외하고 [`NpyIter_MultiNew`](#c.NpyIter_MultiNew "NpyIter_MultiNew")에 설명된 전역 플래그와 피연산자별 플래그의 임의의 조합입니다.

  `order`에는 [`NPY_ORDER`](array.md#c.NPY_ORDER "NPY_ORDER") 열거형 값이라면 무엇이든 전달할 수 있습니다. 효율적인 반복에는 [`NPY_KEEPORDER`](array.md#c.NPY_ORDER.NPY_KEEPORDER "NPY_KEEPORDER")가 가장 좋은 선택이며, 다른 순서는 특정한 반복 패턴을 강제합니다.

  `casting`에는 [`NPY_CASTING`](array.md#c.NPY_CASTING "NPY_CASTING") 열거형 값이라면 무엇이든 전달할 수 있습니다. 값으로는 [`NPY_NO_CASTING`](array.md#c.NPY_CASTING.NPY_NO_CASTING "NPY_NO_CASTING"), [`NPY_EQUIV_CASTING`](array.md#c.NPY_CASTING.NPY_EQUIV_CASTING "NPY_EQUIV_CASTING"), [`NPY_SAFE_CASTING`](array.md#c.NPY_CASTING.NPY_SAFE_CASTING "NPY_SAFE_CASTING"), [`NPY_SAME_KIND_CASTING`](array.md#c.NPY_CASTING.NPY_SAME_KIND_CASTING "NPY_SAME_KIND_CASTING"), [`NPY_UNSAFE_CASTING`](array.md#c.NPY_CASTING.NPY_UNSAFE_CASTING "NPY_UNSAFE_CASTING")이 있습니다. 캐스팅이 일어나게 하려면 복사나 버퍼링도 활성화해야 합니다.

  `dtype`이 `NULL`이 아니면 그 데이터 타입을 요구합니다. 복사가 허용되면 데이터를 캐스팅할 수 있을 때 임시 사본을 만듭니다. [`NPY_ITER_UPDATEIFCOPY`](#c.NPY_ITER_UPDATEIFCOPY "NPY_ITER_UPDATEIFCOPY")가 활성화되어 있으면 이터레이터가 소멸할 때 다시 한번 캐스팅하여 데이터를 원래대로 복사하기도 합니다.

  오류가 있으면 NULL을 반환하고, 그렇지 않으면 할당된 이터레이터를 반환합니다.

  이전 이터레이터와 비슷한 이터레이터를 만들려면 다음과 같이 하면 됩니다.

  ```c
  iter = NpyIter_New(op, NPY_ITER_READWRITE,
                      NPY_CORDER, NPY_NO_CASTING, NULL);
  ```

  정렬된 `double` 코드로 배열을 수정하되 순서는 중요하지 않다면 다음을 사용합니다.

  ```c
  dtype = PyArray_DescrFromType(NPY_DOUBLE);
  iter = NpyIter_New(op, NPY_ITER_READWRITE|
                      NPY_ITER_BUFFERED|
                      NPY_ITER_NBO|
                      NPY_ITER_ALIGNED,
                      NPY_KEEPORDER,
                      NPY_SAME_KIND_CASTING,
                      dtype);
  Py_DECREF(dtype);
  ```

**[NpyIter](#c.NpyIter "NpyIter") *NpyIter_MultiNew([npy_intp](dtype.md#c.npy_intp "npy_intp") nop, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") op, [npy_uint32](dtype.md#c.npy_uint32 "npy_uint32") flags, [NPY_ORDER](array.md#c.NPY_ORDER "NPY_ORDER") order, [NPY_CASTING](array.md#c.NPY_CASTING "NPY_CASTING") casting, [npy_uint32](dtype.md#c.npy_uint32 "npy_uint32") *op_flags, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") op_dtypes)**
  `op`에 제공된 `nop`개의 배열 객체를 일반 NumPy 브로드캐스팅 규칙에 따라 브로드캐스팅하는 이터레이터를 만듭니다.

  `order`에는 [`NPY_ORDER`](array.md#c.NPY_ORDER "NPY_ORDER") 열거형 값이라면 무엇이든 전달할 수 있습니다. 효율적인 반복에는 [`NPY_KEEPORDER`](array.md#c.NPY_ORDER.NPY_KEEPORDER "NPY_KEEPORDER")가 가장 좋은 선택이며, 다른 순서는 특정한 반복 패턴을 강제합니다. [`NPY_KEEPORDER`](array.md#c.NPY_ORDER.NPY_KEEPORDER "NPY_KEEPORDER")를 사용하면서 축을 따라 반복이 역순으로 되지 않도록 하려면 [`NPY_ITER_DONT_NEGATE_STRIDES`](#c.NPY_ITER_DONT_NEGATE_STRIDES "NPY_ITER_DONT_NEGATE_STRIDES") 플래그를 전달해야 합니다.

  `casting`에는 [`NPY_CASTING`](array.md#c.NPY_CASTING "NPY_CASTING") 열거형 값이라면 무엇이든 전달할 수 있습니다. 값으로는 [`NPY_NO_CASTING`](array.md#c.NPY_CASTING.NPY_NO_CASTING "NPY_NO_CASTING"), [`NPY_EQUIV_CASTING`](array.md#c.NPY_CASTING.NPY_EQUIV_CASTING "NPY_EQUIV_CASTING"), [`NPY_SAFE_CASTING`](array.md#c.NPY_CASTING.NPY_SAFE_CASTING "NPY_SAFE_CASTING"), [`NPY_SAME_KIND_CASTING`](array.md#c.NPY_CASTING.NPY_SAME_KIND_CASTING "NPY_SAME_KIND_CASTING"), [`NPY_UNSAFE_CASTING`](array.md#c.NPY_CASTING.NPY_UNSAFE_CASTING "NPY_UNSAFE_CASTING")이 있습니다. 캐스팅이 일어나게 하려면 복사나 버퍼링도 활성화해야 합니다.

  `op_dtypes`가 `NULL`이 아니면 각 `op[i]`에 대한 데이터 타입 또는 `NULL`을 지정합니다.

  오류가 있으면 NULL을 반환하고, 그렇지 않으면 할당된 이터레이터를 반환합니다.

  `flags`에 전달할 수 있고 이터레이터 전체에 적용되는 플래그는 다음과 같습니다.

**NPY_ITER_C_INDEX**
  이터레이터가 C 순서와 일치하는 평탄화된 인덱스를 추적하게 합니다. 이 옵션은 [`NPY_ITER_F_INDEX`](#c.NPY_ITER_F_INDEX "NPY_ITER_F_INDEX")와 함께 사용할 수 없습니다.

**NPY_ITER_F_INDEX**
  이터레이터가 Fortran 순서와 일치하는 평탄화된 인덱스를 추적하게 합니다. 이 옵션은 [`NPY_ITER_C_INDEX`](#c.NPY_ITER_C_INDEX "NPY_ITER_C_INDEX")와 함께 사용할 수 없습니다.

**NPY_ITER_MULTI_INDEX**
  이터레이터가 다중 인덱스를 추적하게 합니다. 그러면 이터레이터가 더 큰 내부 루프를 만들기 위해 축을 합칠 수 없습니다. 루프가 버퍼링되지도 않고 추적 중인 인덱스도 없다면([`NpyIter_RemoveAxis`](#c.NpyIter_RemoveAxis "NpyIter_RemoveAxis")를 호출할 수 있음), 이터레이터가 너무 크다는 것을 나타내기 위해 이터레이터 크기가 `-1`일 수 있습니다. 이는 복잡한 브로드캐스팅 때문에 발생할 수 있으며, 이터레이터 범위를 설정하거나 다중 인덱스를 제거하거나 next 함수를 가져올 때 오류가 발생하게 됩니다. 그러나 축을 다시 제거할 수 있으며, 제거한 뒤 크기가 충분히 작으면 이터레이터를 정상적으로 사용할 수 있습니다.

**NPY_ITER_EXTERNAL_LOOP**
  이터레이터가 가장 안쪽 루프의 반복을 건너뛰게 하여, 이터레이터 사용자가 이를 직접 처리하도록 합니다.

  이 플래그는 [`NPY_ITER_C_INDEX`](#c.NPY_ITER_C_INDEX "NPY_ITER_C_INDEX"), [`NPY_ITER_F_INDEX`](#c.NPY_ITER_F_INDEX "NPY_ITER_F_INDEX"), [`NPY_ITER_MULTI_INDEX`](#c.NPY_ITER_MULTI_INDEX "NPY_ITER_MULTI_INDEX")와 함께 사용할 수 없습니다.

**NPY_ITER_DONT_NEGATE_STRIDES**
  이 플래그는 order 매개변수에 [`NPY_KEEPORDER`](array.md#c.NPY_ORDER.NPY_KEEPORDER "NPY_KEEPORDER")를 지정했을 때만 이터레이터에 영향을 줍니다. 기본적으로 [`NPY_KEEPORDER`](array.md#c.NPY_ORDER.NPY_KEEPORDER "NPY_KEEPORDER")를 사용하면 이터레이터는 메모리를 정방향으로 순회하도록 스트라이드가 음수인 축을 뒤집습니다. 이 플래그는 그 단계를 비활성화합니다. 축의 실제 메모리 순서를 사용하되 축이 뒤집히는 것은 원하지 않을 때 이 플래그를 사용하세요. 예를 들어 `numpy.ravel(a, order='K')`가 이렇게 동작합니다.

**NPY_ITER_COMMON_DTYPE**
  이터레이터가 모든 피연산자를, ufunc 타입 승격 규칙에 따라 계산한 공통 데이터 타입으로 변환하게 합니다. 복사나 버퍼링을 활성화해야 합니다.

  공통 데이터 타입을 미리 알고 있다면 이 플래그를 사용하지 마세요. 대신 모든 피연산자에 요청할 dtype을 설정하세요.

**NPY_ITER_REFS_OK**
  참조 타입의 배열(객체 배열 또는 객체 타입을 포함하는 구조화된 배열)을 이터레이터에서 받아들여 사용할 수 있음을 나타냅니다. 이 플래그가 활성화되어 있으면 호출자는 반드시 `NpyIter_IterationNeedsAPI(iter)`가 참인지 확인해야 하며, 참이면 반복하는 동안 GIL을 해제할 수 없습니다. 알려진 dtype으로 작업한다면 *NpyIter_GetTransferFlags*가 버퍼링 때문에 이터레이터에 API가 필요한지 더 빠르고 정확하게 확인하는 방법입니다.

**NPY_ITER_ZEROSIZE_OK**
  크기가 0인 배열을 허용해야 함을 나타냅니다. 일반적인 반복 루프는 크기가 0인 배열에서 자연스럽게 동작하지 않으므로, 반복 루프에 들어가기 전에 IterSize가 0보다 큰지 확인해야 합니다. 현재는 피연산자만 검사하며, 강제로 지정한 형상은 검사하지 않습니다.

**NPY_ITER_REDUCE_OK**
  스트라이드가 0이고 크기가 1보다 큰 차원을 가진 쓰기 가능한 피연산자를 허용합니다. 이러한 피연산자는 읽기/쓰기여야 합니다.

  버퍼링이 활성화되어 있으면, 축소 중인 값을 덮어써 망가뜨리지 않도록 필요에 따라 루프 길이를 줄이는 특별한 버퍼링 모드로도 전환됩니다.

  자동으로 할당된 출력에 대해 축소를 수행하려면, 반복 루프를 실행하기 전에 [`NpyIter_GetOperandArray`](#c.NpyIter_GetOperandArray "NpyIter_GetOperandArray")를 사용하여 그 참조를 얻은 다음 모든 값을 축소 단위(reduction unit)로 설정해야 한다는 점에 유의하세요. 버퍼링된 축소의 경우에는 [`NPY_ITER_DELAY_BUFALLOC`](#c.NPY_ITER_DELAY_BUFALLOC "NPY_ITER_DELAY_BUFALLOC") 플래그도 지정하고, 할당된 피연산자를 초기화한 다음 이터레이터를 재설정하여 버퍼를 준비해야 한다는 뜻입니다.

**NPY_ITER_RANGED**
  전체 `iterindex` 범위 `[0, NpyIter_IterSize(iter))`의 하위 범위를 반복할 수 있도록 지원합니다. 반복할 범위를 지정하려면 함수 [`NpyIter_ResetToIterIndexRange`](#c.NpyIter_ResetToIterIndexRange "NpyIter_ResetToIterIndexRange")를 사용하세요.

  이 플래그는 [`NPY_ITER_BUFFERED`](#c.NPY_ITER_BUFFERED "NPY_ITER_BUFFERED")가 활성화되어 있을 때만 [`NPY_ITER_EXTERNAL_LOOP`](#c.NPY_ITER_EXTERNAL_LOOP "NPY_ITER_EXTERNAL_LOOP")와 함께 사용할 수 있습니다. 버퍼링이 없으면 내부 루프의 크기가 항상 가장 안쪽 반복 차원의 크기와 같으며, 이를 잘라 나눌 수 있게 하려면 특별한 처리가 필요해 사실상 버퍼링된 버전에 가까워지기 때문입니다.

**NPY_ITER_BUFFERED**
  이터레이터가 버퍼링 데이터를 저장하고, 데이터 타입, 정렬, 바이트 순서 요구 사항을 충족하기 위해 버퍼링을 사용하게 합니다. 피연산자를 버퍼링하려면 [`NPY_ITER_COPY`](#c.NPY_ITER_COPY "NPY_ITER_COPY")나 [`NPY_ITER_UPDATEIFCOPY`](#c.NPY_ITER_UPDATEIFCOPY "NPY_ITER_UPDATEIFCOPY") 플래그를 지정하지 마세요. 이 플래그들이 버퍼링보다 우선하기 때문입니다. 버퍼링은 이터레이터를 사용하는 Python 코드에 특히 유용합니다. 한 번에 더 큰 데이터 덩어리를 처리하여 Python 인터프리터의 오버헤드를 분산할 수 있기 때문입니다.

  [`NPY_ITER_EXTERNAL_LOOP`](#c.NPY_ITER_EXTERNAL_LOOP "NPY_ITER_EXTERNAL_LOOP")와 함께 사용하면, 스트라이드가 배치된 방식 덕분에 호출자의 내부 루프가 버퍼링 없이 가능한 것보다 더 큰 덩어리를 받을 수 있습니다.

  피연산자에 [`NPY_ITER_COPY`](#c.NPY_ITER_COPY "NPY_ITER_COPY")나 [`NPY_ITER_UPDATEIFCOPY`](#c.NPY_ITER_UPDATEIFCOPY "NPY_ITER_UPDATEIFCOPY") 플래그가 주어지면 버퍼링보다 복사가 우선한다는 점에 유의하세요. 배열이 브로드캐스팅되어 일정한 스트라이드를 얻기 위해 요소를 복제해야 하는 경우에는 여전히 버퍼링이 일어납니다.

  일반 버퍼링에서 각 내부 루프의 크기는 버퍼 크기와 같거나, [`NPY_ITER_GROWINNER`](#c.NPY_ITER_GROWINNER "NPY_ITER_GROWINNER")가 지정된 경우 더 클 수 있습니다. [`NPY_ITER_REDUCE_OK`](#c.NPY_ITER_REDUCE_OK "NPY_ITER_REDUCE_OK")가 활성화되어 있고 축소가 일어나면 축소의 구조에 따라 내부 루프가 더 작아질 수 있습니다.

**NPY_ITER_GROWINNER**
  버퍼링이 활성화되어 있을 때, 버퍼링이 필요하지 않으면 내부 루프의 크기가 커지도록 허용합니다. 이 옵션은 내부 루프마다 캐시 친화적인 작은 임시 값 배열을 사용하는 경우보다, 모든 데이터를 한 번에 죽 훑는 경우에 사용하는 것이 가장 좋습니다.

**NPY_ITER_DELAY_BUFALLOC**
  버퍼링이 활성화되어 있을 때, [`NpyIter_Reset`](#c.NpyIter_Reset "NpyIter_Reset")이나 다른 재설정 함수가 호출될 때까지 버퍼 할당을 지연합니다. 이 플래그는 다중 스레드 반복을 위해 버퍼링된 이터레이터의 사본을 여러 개 만들 때 버퍼 데이터를 낭비적으로 복사하지 않도록 하기 위해 존재합니다.

  이 플래그의 또 다른 용도는 축소 연산을 설정하는 것입니다. 이터레이터를 만들고 이터레이터가 축소 출력을 자동으로 할당한 다음(반드시 READWRITE 접근을 사용하세요), 그 값을 축소 단위로 초기화할 수 있습니다. 객체를 얻으려면 [`NpyIter_GetOperandArray`](#c.NpyIter_GetOperandArray "NpyIter_GetOperandArray")를 사용하세요. 그런 다음 [`NpyIter_Reset`](#c.NpyIter_Reset "NpyIter_Reset")을 호출하여 버퍼를 할당하고 초깃값으로 채웁니다.

**NPY_ITER_COPY_IF_OVERLAP**
  쓰기 피연산자가 읽기 피연산자와 겹치면 임시 사본을 만들어(필요하면 쓰기 피연산자에 UPDATEIFCOPY를 활성화하여) 모든 겹침을 제거합니다. 두 배열에 공통된 데이터를 담은 메모리 주소가 있으면 두 피연산자가 겹치는 것입니다.

  정확한 겹침 감지는 실행 시간이 차원 수에 대해 지수적이므로 휴리스틱을 바탕으로 결정합니다. 이 휴리스틱에는 거짓 양성(드문 경우의 불필요한 복사)은 있지만 거짓 음성은 없습니다.

  읽기/쓰기 겹침이 있는 경우, 이 플래그는 연산 결과가 모든 피연산자를 복사했을 때와 같도록 보장합니다. 복사가 필요한 경우에 **이 플래그가 없으면 계산 결과가 정의되지 않을 수 있습니다!**

  `0 <= i < nop`인 `op_flags[i]`에 전달할 수 있는 플래그는 다음과 같습니다.

**NPY_ITER_READWRITE**

**NPY_ITER_READONLY**

**NPY_ITER_WRITEONLY**
  이터레이터의 사용자가 `op[i]`를 어떻게 읽거나 쓸지 나타냅니다. 피연산자마다 이 플래그 중 정확히 하나를 지정해야 합니다. 사용자가 제공한 피연산자에 `NPY_ITER_READWRITE`나 `NPY_ITER_WRITEONLY`를 사용하면 `WRITEBACKIFCOPY` 동작이 일어날 수 있습니다. `NpyIter_Deallocate`가 호출될 때 데이터가 원래 배열에 다시 기록됩니다.

**NPY_ITER_COPY**
  `op[i]`가 생성자 플래그와 매개변수로 지정된 데이터 타입이나 정렬 요구 사항을 충족하지 않으면 사본을 만들 수 있게 합니다.

**NPY_ITER_UPDATEIFCOPY**
  [`NPY_ITER_COPY`](#c.NPY_ITER_COPY "NPY_ITER_COPY")를 작동시키고, 배열 피연산자가 쓰기용으로 표시되어 있고 복사되는 경우 `NpyIter_Deallocate`가 호출될 때 사본의 데이터가 `op[i]`로 다시 복사되게 합니다.

  피연산자가 쓰기 전용으로 표시되어 있고 사본이 필요하면, 불필요한 복사 연산을 하는 대신 초기화되지 않은 임시 배열을 만든 다음 `NpyIter_Deallocate`를 호출할 때 `op[i]`로 다시 복사합니다.

**NPY_ITER_NBO**

**NPY_ITER_ALIGNED**

**NPY_ITER_CONTIG**
  이터레이터가 `op[i]`의 데이터를 네이티브 바이트 순서이거나, dtype 요구 사항에 따라 정렬되어 있거나, 연속적이거나, 이들의 임의의 조합인 상태로 제공하게 합니다.

  기본적으로 이터레이터는 제공된 배열 안을 가리키는 포인터를 만들며, 그 데이터는 정렬되어 있을 수도 아닐 수도 있고 바이트 순서도 무엇이든 될 수 있습니다. 복사나 버퍼링이 활성화되어 있지 않고 피연산자 데이터가 제약 조건을 충족하지 않으면 오류가 발생합니다.

  연속성 제약 조건은 내부 루프에만 적용되며, 이어지는 내부 루프 사이에서는 포인터가 임의로 바뀔 수 있습니다.

  요청한 데이터 타입이 네이티브가 아닌 바이트 순서이면, NBO 플래그가 이를 재정의하여 요청한 데이터 타입을 네이티브 바이트 순서로 변환합니다.

**NPY_ITER_ALLOCATE**
  출력 배열을 위한 플래그이며, [`NPY_ITER_WRITEONLY`](#c.NPY_ITER_WRITEONLY "NPY_ITER_WRITEONLY") 또는 [`NPY_ITER_READWRITE`](#c.NPY_ITER_READWRITE "NPY_ITER_READWRITE") 플래그가 설정되어 있어야 합니다. `op[i]`가 NULL이면 최종 브로드캐스팅 차원을 가지며 레이아웃이 이터레이터의 반복 순서와 일치하는 새 배열을 만듭니다.

  `op[i]`가 NULL이면 요청한 데이터 타입 `op_dtypes[i]`도 NULL일 수 있으며, 이 경우 읽기 가능으로 표시된 배열의 dtype으로부터 자동으로 생성됩니다. dtype을 생성하는 규칙은 UFunc과 같습니다. 특히 주목할 점은 선택된 dtype의 바이트 순서 처리입니다. 입력이 정확히 하나이면 그 입력의 dtype을 그대로 사용합니다. 그렇지 않고 둘 이상의 입력 dtype이 결합되면 출력은 네이티브 바이트 순서가 됩니다.

  이 플래그로 할당한 뒤에 호출자는 [`NpyIter_GetOperandArray`](#c.NpyIter_GetOperandArray "NpyIter_GetOperandArray")를 호출하고 반환된 C 배열에서 i번째 객체를 얻어 새 배열을 가져올 수 있습니다. 호출자는 배열에 대한 참조를 확보하기 위해 그 객체에 Py_INCREF를 호출해야 합니다.

**NPY_ITER_NO_SUBTYPE**
  [`NPY_ITER_ALLOCATE`](#c.NPY_ITER_ALLOCATE "NPY_ITER_ALLOCATE")와 함께 사용하며, 출력에 배열 하위 타입을 할당하지 않고 순수한 ndarray가 되도록 강제합니다.

  TODO: 함수 `NpyIter_GetWrappedOutput`을 도입하고 이 플래그를 제거하는 편이 더 나을까요?

**NPY_ITER_NO_BROADCAST**
  입력 또는 출력이 반복 차원과 정확히 일치하도록 보장합니다.

**NPY_ITER_ARRAYMASK**
  이 피연산자가, [`NPY_ITER_WRITEMASKED`](#c.NPY_ITER_WRITEMASKED "NPY_ITER_WRITEMASKED") 플래그가 적용된 피연산자에 쓸 때 요소를 선택하는 데 사용할 마스크임을 나타냅니다. [`NPY_ITER_ARRAYMASK`](#c.NPY_ITER_ARRAYMASK "NPY_ITER_ARRAYMASK") 플래그는 한 피연산자에만 적용할 수 있습니다.

  이 플래그가 지정된 피연산자의 데이터 타입은 [`NPY_BOOL`](dtype.md#c.NPY_TYPES.NPY_BOOL "NPY_BOOL"), [`NPY_MASK`](dtype.md#c.NPY_TYPES.NPY_MASK "NPY_MASK"), 또는 모든 필드가 유효한 마스크 dtype인 구조체 dtype이어야 합니다. 마지막 경우에는 해당 배열의 각 필드에 대한 마스크를 지정하는 것이므로, WRITEMASKED가 적용되는 구조체 피연산자와 일치해야 합니다.

  이 플래그는 버퍼에서 배열로 다시 쓰는 과정에만 영향을 줍니다. 즉 피연산자가 [`NPY_ITER_READWRITE`](#c.NPY_ITER_READWRITE "NPY_ITER_READWRITE") 또는 [`NPY_ITER_WRITEONLY`](#c.NPY_ITER_WRITEONLY "NPY_ITER_WRITEONLY")이기도 하면, 반복을 수행하는 코드가 이 피연산자에 값을 써서 어떤 요소를 그대로 두고 어떤 요소를 수정할지 제어할 수 있습니다. 이는 마스크가 여러 입력 마스크의 조합이어야 할 때 유용합니다.

**NPY_ITER_WRITEMASKED**
  이 배열은 모든 [`writemasked`](https://numpy.org/doc/2.5/reference/generated/numpy.nditer.html#numpy.nditer "(numpyref에서)") 피연산자에 대한 마스크입니다. 코드는 선택된 ARRAYMASK 피연산자가 True인 요소에만 쓰기가 이루어짐을 나타내는 `writemasked` 플래그를 사용합니다. 일반적으로 이터레이터는 이를 강제하지 않으며, 그 약속을 지키는 것은 반복을 수행하는 코드의 몫입니다.

  `writemasked` 플래그를 사용하고 이 피연산자가 버퍼링되면, 버퍼에서 배열로 데이터를 복사하는 방식이 바뀝니다. ARRAYMASK 피연산자의 대응하는 요소에서 `writemasked`가 참을 반환하는 버퍼 요소만 복사하는 마스크 복사 루틴이 사용됩니다.

**NPY_ITER_OVERLAP_ASSUME_ELEMENTWISE**
  메모리 겹침 검사에서, `NPY_ITER_OVERLAP_ASSUME_ELEMENTWISE`가 활성화된 피연산자는 이터레이터 순서로만 접근된다고 가정합니다.

  이렇게 하면 이터레이터가 데이터 의존성을 추론할 수 있어 불필요한 복사를 피할 수도 있습니다.

  이 플래그는 이터레이터에 `NPY_ITER_COPY_IF_OVERLAP`이 활성화되어 있을 때만 효과가 있습니다.

**[NpyIter](#c.NpyIter "NpyIter") *NpyIter_AdvancedNew([npy_intp](dtype.md#c.npy_intp "npy_intp") nop, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") op, [npy_uint32](dtype.md#c.npy_uint32 "npy_uint32") flags, [NPY_ORDER](array.md#c.NPY_ORDER "NPY_ORDER") order, [NPY_CASTING](array.md#c.NPY_CASTING "NPY_CASTING") casting, [npy_uint32](dtype.md#c.npy_uint32 "npy_uint32") *op_flags, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") op_dtypes, int oa_ndim, int op_axes, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *itershape, [npy_intp](dtype.md#c.npy_intp "npy_intp") buffersize)**
  브로드캐스팅과 버퍼링을 더 세밀하게 제어할 수 있는 몇 가지 고급 옵션으로 [`NpyIter_MultiNew`](#c.NpyIter_MultiNew "NpyIter_MultiNew")를 확장합니다.

  `oa_ndim`, `op_axes`, `itershape`, `buffersize`에 -1/NULL 값을 전달하면 [`NpyIter_MultiNew`](#c.NpyIter_MultiNew "NpyIter_MultiNew")와 동등합니다.

  매개변수 `oa_ndim`은 0이나 -1이 아닐 때, 사용자 지정 브로드캐스팅으로 반복할 차원 수를 지정합니다. 이를 제공하면 `op_axes`는 반드시 제공해야 하고 `itershape`도 제공할 수 있습니다. `op_axes` 매개변수를 사용하면 피연산자 배열의 축이 어떻게 서로 맞추어지고 반복되는지 세밀하게 제어할 수 있습니다. `op_axes`에는 `npy_intp` 타입의, 크기가 `oa_ndim`인 배열에 대한 포인터 `nop`개로 이루어진 배열을 제공해야 합니다. `op_axes`의 항목이 NULL이면 일반 브로드캐스팅 규칙이 적용됩니다. `op_axes[j][i]`에는 `op[j]`의 유효한 축 또는 `newaxis`를 뜻하는 -1이 저장됩니다. 각 `op_axes[j]` 배열 안에서 축은 반복될 수 없습니다. 다음 예는 3차원 배열, 2차원 배열, 1차원 배열, 스칼라에 일반 브로드캐스팅이 어떻게 적용되는지 보여 줍니다.

  **참고**: NumPy 1.8 이전에는 `op_axes`와 `itershape`를 사용하지 않음을 알리는 데 `oa_ndim == 0`을 사용했습니다. 이는 사용 중단되었으며 -1로 바꾸어야 합니다. 이 경우 [`NpyIter_MultiNew`](#c.NpyIter_MultiNew "NpyIter_MultiNew")를 사용하면 하위 호환성을 더 잘 확보할 수 있습니다.

  ```c
  int oa_ndim = 3;               /* # iteration axes */
  int op0_axes[] = {0, 1, 2};    /* 3-D operand */
  int op1_axes[] = {-1, 0, 1};   /* 2-D operand */
  int op2_axes[] = {-1, -1, 0};  /* 1-D operand */
  int op3_axes[] = {-1, -1, -1}  /* 0-D (scalar) operand */
  int* op_axes[] = {op0_axes, op1_axes, op2_axes, op3_axes};
  ```

  `itershape` 매개변수를 사용하면 이터레이터가 특정한 반복 형상을 갖도록 강제할 수 있습니다. 길이가 `oa_ndim`인 배열입니다. 항목이 음수이면 그 값은 피연산자로부터 결정됩니다. 이 매개변수를 사용하면 자동으로 할당된 출력이 입력의 어떤 차원과도 일치하지 않는 추가 차원을 가질 수 있습니다.

  `buffersize`가 0이면 기본 버퍼 크기를 사용하고, 그렇지 않으면 사용할 버퍼의 크기를 지정합니다. 4096이나 8192처럼 2의 거듭제곱인 버퍼를 권장합니다.

  오류가 있으면 NULL을 반환하고, 그렇지 않으면 할당된 이터레이터를 반환합니다.

**[NpyIter](#c.NpyIter "NpyIter") *NpyIter_Copy([NpyIter](#c.NpyIter "NpyIter") *iter)**
  주어진 이터레이터의 사본을 만듭니다. 이 함수는 주로 데이터의 다중 스레드 반복을 가능하게 하기 위해 제공됩니다.

  *TODO*: 이 내용을 다중 스레드 반복에 관한 절로 옮기기.

  다중 스레드 반복에 권장하는 방식은 먼저 [`NPY_ITER_EXTERNAL_LOOP`](#c.NPY_ITER_EXTERNAL_LOOP "NPY_ITER_EXTERNAL_LOOP"), [`NPY_ITER_RANGED`](#c.NPY_ITER_RANGED "NPY_ITER_RANGED"), [`NPY_ITER_BUFFERED`](#c.NPY_ITER_BUFFERED "NPY_ITER_BUFFERED"), [`NPY_ITER_DELAY_BUFALLOC`](#c.NPY_ITER_DELAY_BUFALLOC "NPY_ITER_DELAY_BUFALLOC") 플래그와, 경우에 따라 [`NPY_ITER_GROWINNER`](#c.NPY_ITER_GROWINNER "NPY_ITER_GROWINNER") 플래그로 이터레이터를 만드는 것입니다. 스레드마다(첫 번째 이터레이터 몫인 하나를 빼고) 이 이터레이터의 사본을 만듭니다. 그런 다음 반복 인덱스 범위 `[0, NpyIter_GetIterSize(iter))`를 예를 들어 TBB parallel_for 루프를 사용하여 여러 작업으로 나눕니다. 실행할 작업을 받은 스레드는 [`NpyIter_ResetToIterIndexRange`](#c.NpyIter_ResetToIterIndexRange "NpyIter_ResetToIterIndexRange")를 호출하고 전체 범위를 반복하는 방식으로 자신의 이터레이터 사본을 사용합니다.

  다중 스레드 코드나 Python GIL을 보유하지 않은 코드에서 이터레이터를 사용할 때는 그런 상황에서 안전한 함수만 호출하도록 주의해야 합니다. [`NpyIter_Copy`](#c.NpyIter_Copy "NpyIter_Copy")는 Python 참조를 증가시키므로 Python GIL 없이 안전하게 호출할 수 없습니다. `Reset*`과 일부 다른 함수는 `errmsg` 매개변수를 NULL이 아닌 값으로 전달하면 안전하게 호출할 수 있습니다. 그러면 함수가 Python 예외를 설정하는 대신 이 매개변수를 통해 오류를 돌려줍니다.

  사본마다 [`NpyIter_Deallocate`](#c.NpyIter_Deallocate "NpyIter_Deallocate")를 호출해야 합니다.

**int NpyIter_RemoveAxis([NpyIter](#c.NpyIter "NpyIter") *iter, int axis)**
  반복에서 축을 제거합니다. 이터레이터를 만들 때 [`NPY_ITER_MULTI_INDEX`](#c.NPY_ITER_MULTI_INDEX "NPY_ITER_MULTI_INDEX")가 설정되어 있어야 하며, 버퍼링이 활성화되어 있거나 인덱스를 추적 중이면 동작하지 않습니다. 이 함수는 또한 이터레이터를 초기 상태로 재설정합니다.

  예를 들어 누적 루프를 설정할 때 유용합니다. 먼저 누적 축을 포함한 모든 차원으로 이터레이터를 만들어 출력이 올바르게 만들어지게 할 수 있습니다. 그런 다음 누적 축을 제거하고 중첩된 방식으로 계산을 수행할 수 있습니다.

  **경고**: 이 함수는 이터레이터의 내부 메모리 레이아웃을 변경할 수 있습니다. 캐싱해 둔 이터레이터의 함수나 포인터는 모두 다시 가져와야 합니다! 이터레이터 범위도 재설정됩니다.

  `NPY_SUCCEED` 또는 `NPY_FAIL`을 반환합니다.

**int NpyIter_RemoveMultiIndex([NpyIter](#c.NpyIter "NpyIter") *iter)**
  이터레이터가 다중 인덱스를 추적하고 있으면 그에 대한 지원을 제거하고, 다중 인덱스가 필요하지 않을 때 가능한 추가적인 이터레이터 최적화를 수행합니다. 이 함수는 또한 이터레이터를 초기 상태로 재설정합니다.

  **경고**: 이 함수는 이터레이터의 내부 메모리 레이아웃을 변경할 수 있습니다. 캐싱해 둔 이터레이터의 함수나 포인터는 모두 다시 가져와야 합니다!

  이 함수를 호출한 뒤에는 [NpyIter_HasMultiIndex](#c.NpyIter_HasMultiIndex "NpyIter_HasMultiIndex")([iter](#c.NpyIter_RemoveMultiIndex "iter"))가 거짓을 반환합니다.

  `NPY_SUCCEED` 또는 `NPY_FAIL`을 반환합니다.

**int NpyIter_EnableExternalLoop([NpyIter](#c.NpyIter "NpyIter") *iter)**
  [`NpyIter_RemoveMultiIndex`](#c.NpyIter_RemoveMultiIndex "NpyIter_RemoveMultiIndex")를 호출했다면 [`NPY_ITER_EXTERNAL_LOOP`](#c.NPY_ITER_EXTERNAL_LOOP "NPY_ITER_EXTERNAL_LOOP") 플래그를 활성화하고 싶을 수 있습니다. 이 플래그는 [`NPY_ITER_MULTI_INDEX`](#c.NPY_ITER_MULTI_INDEX "NPY_ITER_MULTI_INDEX")와 함께 사용할 수 없으므로, [`NpyIter_RemoveMultiIndex`](#c.NpyIter_RemoveMultiIndex "NpyIter_RemoveMultiIndex")를 호출한 뒤에 이 기능을 활성화할 수 있도록 이 함수를 제공합니다. 이 함수는 또한 이터레이터를 초기 상태로 재설정합니다.

  **경고**: 이 함수는 이터레이터의 내부 로직을 변경합니다. 캐싱해 둔 이터레이터의 함수나 포인터는 모두 다시 가져와야 합니다!

  `NPY_SUCCEED` 또는 `NPY_FAIL`을 반환합니다.

**int NpyIter_Deallocate([NpyIter](#c.NpyIter "NpyIter") *iter)**
  이터레이터 객체의 할당을 해제하고 필요한 되쓰기(writeback)를 모두 처리합니다.

  `NPY_SUCCEED` 또는 `NPY_FAIL`을 반환합니다.

**[NPY_ARRAYMETHOD_FLAGS](array.md#c.NPY_ARRAYMETHOD_FLAGS "NPY_ARRAYMETHOD_FLAGS") NpyIter_GetTransferFlags([NpyIter](#c.NpyIter "NpyIter") *iter)**
  버전 2.3에 추가.

  버퍼링에 Python GIL이 필요한지(*NPY_METH_REQUIRES_PYAPI*) 또는 부동 소수점 오류가 설정될 수 있는지(*NPY_METH_NO_FLOATINGPOINT_ERRORS*)에 대한 정보를 제공하는 *NPY_METH_RUNTIME_FLAGS*를 가져옵니다.

  NumPy 2.3 이전에 사용할 수 있던 공개 함수는 `NpyIter_IterationNeedsAPI`였습니다. 이 함수는 지금도 사용할 수 있으며, 버퍼링/반복 자체에 필요한 것만 확인하는 것이 아니라 객체(또는 이와 비슷한) dtype도 추가로 확인합니다. 일반적으로는 이 함수를 우선 사용해야 합니다.

**int NpyIter_Reset([NpyIter](#c.NpyIter "NpyIter") *iter, char errmsg)**
  이터레이터를 반복 범위의 시작인 초기 상태로 재설정합니다.

  `NPY_SUCCEED` 또는 `NPY_FAIL`을 반환합니다. errmsg가 NULL이 아니면 `NPY_FAIL`을 반환할 때 Python 예외를 설정하지 않습니다. 대신 *errmsg가 오류 메시지로 설정됩니다. errmsg가 NULL이 아니면 Python GIL을 보유하지 않고도 함수를 안전하게 호출할 수 있습니다.

**int NpyIter_ResetToIterIndexRange([NpyIter](#c.NpyIter "NpyIter") *iter, [npy_intp](dtype.md#c.npy_intp "npy_intp") istart, [npy_intp](dtype.md#c.npy_intp "npy_intp") iend, char errmsg)**
  이터레이터를 재설정하고 `iterindex` 범위 `[istart, iend)`로 제한합니다. 이를 다중 스레드 반복에 사용하는 방법에 대한 설명은 [`NpyIter_Copy`](#c.NpyIter_Copy "NpyIter_Copy")를 참고하세요. 이터레이터 생성자에 [`NPY_ITER_RANGED`](#c.NPY_ITER_RANGED "NPY_ITER_RANGED") 플래그를 전달했어야 합니다.

  `iterindex` 범위와 기본 포인터(base pointer)를 동시에 재설정하려면, 추가적인 버퍼 복사를 피하기 위해 다음과 같이 할 수 있습니다(이 코드를 복사할 때는 반드시 반환 코드 오류 검사를 추가하세요).

  ```c
  /* Set to a trivial empty range */
  NpyIter_ResetToIterIndexRange(iter, 0, 0);
  /* Set the base pointers */
  NpyIter_ResetBasePointers(iter, baseptrs);
  /* Set to the desired range */
  NpyIter_ResetToIterIndexRange(iter, istart, iend);
  ```

  `NPY_SUCCEED` 또는 `NPY_FAIL`을 반환합니다. errmsg가 NULL이 아니면 `NPY_FAIL`을 반환할 때 Python 예외를 설정하지 않습니다. 대신 *errmsg가 오류 메시지로 설정됩니다. errmsg가 NULL이 아니면 Python GIL을 보유하지 않고도 함수를 안전하게 호출할 수 있습니다.

**int NpyIter_ResetBasePointers([NpyIter](#c.NpyIter "NpyIter") *iter, char baseptrs, char errmsg)**
  이터레이터를 초기 상태로 재설정하되, 반복 중인 배열의 포인터 대신 `baseptrs`의 값을 데이터로 사용합니다. 이 함수는 둘 이상의 이터레이터를 사용하는 중첩 반복 코드에서 `op_axes` 매개변수와 함께 사용하기 위한 것입니다.

  `NPY_SUCCEED` 또는 `NPY_FAIL`을 반환합니다. errmsg가 NULL이 아니면 `NPY_FAIL`을 반환할 때 Python 예외를 설정하지 않습니다. 대신 *errmsg가 오류 메시지로 설정됩니다. errmsg가 NULL이 아니면 Python GIL을 보유하지 않고도 함수를 안전하게 호출할 수 있습니다.

  *TODO*: 다음 내용을 중첩 이터레이터에 관한 별도의 절로 옮기기.

  중첩 반복용 이터레이터를 만들 때는 주의가 필요합니다. 모든 이터레이터 피연산자가 정확히 일치해야 하며, 그렇지 않으면 [`NpyIter_ResetBasePointers`](#c.NpyIter_ResetBasePointers "NpyIter_ResetBasePointers") 호출이 유효하지 않게 됩니다. 따라서 자동 복사와 출력 할당을 함부로 사용해서는 안 됩니다. 이터레이터 중 하나를 모든 변환 매개변수를 활성화하여 만든 다음, [`NpyIter_GetOperandArray`](#c.NpyIter_GetOperandArray "NpyIter_GetOperandArray") 함수로 할당된 피연산자를 가져와 나머지 이터레이터의 생성자에 전달하면 이터레이터의 자동 데이터 변환 및 캐스팅 기능을 여전히 사용할 수 있습니다.

  **경고**: 중첩 반복용 이터레이터를 만들 때 코드는 서로 다른 이터레이터에서 한 차원을 두 번 이상 사용해서는 안 됩니다. 그렇게 하면 중첩 반복이 반복 도중에 범위를 벗어난 포인터를 만들어 냅니다.

  **경고**: 중첩 반복용 이터레이터를 만들 때 버퍼링은 가장 안쪽 이터레이터에만 적용할 수 있습니다. 버퍼링된 이터레이터를 `baseptrs`의 출처로 사용하면 배열 대신 작은 버퍼 안을 가리키게 되어 내부 반복이 유효하지 않게 됩니다.

  중첩 이터레이터를 사용하는 패턴은 다음과 같습니다.

  ```c
  NpyIter *iter1, *iter1;
  NpyIter_IterNextFunc *iternext1, *iternext2;
  char **dataptrs1;

  /*
   * With the exact same operands, no copies allowed, and
   * no axis in op_axes used both in iter1 and iter2.
   * Buffering may be enabled for iter2, but not for iter1.
   */
  iter1 = ...; iter2 = ...;

  iternext1 = NpyIter_GetIterNext(iter1);
  iternext2 = NpyIter_GetIterNext(iter2);
  dataptrs1 = NpyIter_GetDataPtrArray(iter1);

  do {
      NpyIter_ResetBasePointers(iter2, dataptrs1);
      do {
          /* Use the iter2 values */
      } while (iternext2(iter2));
  } while (iternext1(iter1));
  ```

**int NpyIter_GotoMultiIndex([NpyIter](#c.NpyIter "NpyIter") *iter, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *multi_index)**
  `multi_index`가 가리키는 `ndim`개의 인덱스를 가리키도록 이터레이터를 조정합니다. 다중 인덱스를 추적하고 있지 않거나, 인덱스가 범위를 벗어났거나, 내부 루프 반복이 비활성화되어 있으면 오류를 반환합니다.

  `NPY_SUCCEED` 또는 `NPY_FAIL`을 반환합니다.

**int NpyIter_GotoIndex([NpyIter](#c.NpyIter "NpyIter") *iter, [npy_intp](dtype.md#c.npy_intp "npy_intp") index)**
  지정된 `index`를 가리키도록 이터레이터를 조정합니다. 이터레이터를 [`NPY_ITER_C_INDEX`](#c.NPY_ITER_C_INDEX "NPY_ITER_C_INDEX") 플래그로 생성했다면 `index`는 C 순서 인덱스이고, [`NPY_ITER_F_INDEX`](#c.NPY_ITER_F_INDEX "NPY_ITER_F_INDEX") 플래그로 생성했다면 `index`는 Fortran 순서 인덱스입니다. 추적 중인 인덱스가 없거나, 인덱스가 범위를 벗어났거나, 내부 루프 반복이 비활성화되어 있으면 오류를 반환합니다.

  `NPY_SUCCEED` 또는 `NPY_FAIL`을 반환합니다.

**[npy_intp](dtype.md#c.npy_intp "npy_intp") NpyIter_GetIterSize([NpyIter](#c.NpyIter "NpyIter") *iter)**
  반복하는 요소의 수를 반환합니다. 이는 형상에 있는 모든 차원의 곱입니다. 다중 인덱스를 추적하고 있으면(그리고 [`NpyIter_RemoveAxis`](#c.NpyIter_RemoveAxis "NpyIter_RemoveAxis")를 호출할 수 있으면) 이터레이터가 너무 크다는 것을 나타내기 위해 크기가 `-1`일 수 있습니다. 이러한 이터레이터는 유효하지 않지만 [`NpyIter_RemoveAxis`](#c.NpyIter_RemoveAxis "NpyIter_RemoveAxis")를 호출한 뒤에는 유효해질 수 있습니다. 이 경우를 확인할 필요는 없습니다.

**[npy_intp](dtype.md#c.npy_intp "npy_intp") NpyIter_GetIterIndex([NpyIter](#c.NpyIter "NpyIter") *iter)**
  이터레이터의 반복 순서와 일치하는 인덱스인, 이터레이터의 `iterindex`를 가져옵니다.

**void NpyIter_GetIterIndexRange([NpyIter](#c.NpyIter "NpyIter") *iter, [npy_intp](dtype.md#c.npy_intp "npy_intp") *istart, [npy_intp](dtype.md#c.npy_intp "npy_intp") *iend)**
  반복 중인 `iterindex` 하위 범위를 가져옵니다. [`NPY_ITER_RANGED`](#c.NPY_ITER_RANGED "NPY_ITER_RANGED")를 지정하지 않았다면 항상 범위 `[0, NpyIter_IterSize(iter))`를 반환합니다.

**int NpyIter_GotoIterIndex([NpyIter](#c.NpyIter "NpyIter") *iter, [npy_intp](dtype.md#c.npy_intp "npy_intp") iterindex)**
  지정된 `iterindex`를 가리키도록 이터레이터를 조정합니다. IterIndex는 이터레이터의 반복 순서와 일치하는 인덱스입니다. `iterindex`가 범위를 벗어났거나, 버퍼링이 활성화되어 있거나, 내부 루프 반복이 비활성화되어 있으면 오류를 반환합니다.

  `NPY_SUCCEED` 또는 `NPY_FAIL`을 반환합니다.

**[npy_bool](dtype.md#c.npy_bool "npy_bool") NpyIter_HasDelayedBufAlloc([NpyIter](#c.NpyIter "NpyIter") *iter)**
  이터레이터 생성자에 [`NPY_ITER_DELAY_BUFALLOC`](#c.NPY_ITER_DELAY_BUFALLOC "NPY_ITER_DELAY_BUFALLOC") 플래그를 전달했고 아직 Reset 함수 중 하나도 호출하지 않았으면 1을, 그렇지 않으면 0을 반환합니다.

**[npy_bool](dtype.md#c.npy_bool "npy_bool") NpyIter_HasExternalLoop([NpyIter](#c.NpyIter "NpyIter") *iter)**
  호출자가 가장 안쪽의 1차원 루프를 처리해야 하면 1을, 이터레이터가 모든 루프를 처리하면 0을 반환합니다. 이는 생성자 플래그 [`NPY_ITER_EXTERNAL_LOOP`](#c.NPY_ITER_EXTERNAL_LOOP "NPY_ITER_EXTERNAL_LOOP") 또는 [`NpyIter_EnableExternalLoop`](#c.NpyIter_EnableExternalLoop "NpyIter_EnableExternalLoop")로 제어합니다.

**[npy_bool](dtype.md#c.npy_bool "npy_bool") NpyIter_HasMultiIndex([NpyIter](#c.NpyIter "NpyIter") *iter)**
  이터레이터를 [`NPY_ITER_MULTI_INDEX`](#c.NPY_ITER_MULTI_INDEX "NPY_ITER_MULTI_INDEX") 플래그로 만들었으면 1을, 그렇지 않으면 0을 반환합니다.

**[npy_bool](dtype.md#c.npy_bool "npy_bool") NpyIter_HasIndex([NpyIter](#c.NpyIter "NpyIter") *iter)**
  이터레이터를 [`NPY_ITER_C_INDEX`](#c.NPY_ITER_C_INDEX "NPY_ITER_C_INDEX") 또는 [`NPY_ITER_F_INDEX`](#c.NPY_ITER_F_INDEX "NPY_ITER_F_INDEX") 플래그로 만들었으면 1을, 그렇지 않으면 0을 반환합니다.

**[npy_bool](dtype.md#c.npy_bool "npy_bool") NpyIter_RequiresBuffering([NpyIter](#c.NpyIter "NpyIter") *iter)**
  이터레이터에 버퍼링이 필요하면 1을 반환합니다. 이는 피연산자에 변환이나 정렬이 필요해 직접 사용할 수 없을 때 발생합니다.

**[npy_bool](dtype.md#c.npy_bool "npy_bool") NpyIter_IsBuffered([NpyIter](#c.NpyIter "NpyIter") *iter)**
  이터레이터를 [`NPY_ITER_BUFFERED`](#c.NPY_ITER_BUFFERED "NPY_ITER_BUFFERED") 플래그로 만들었으면 1을, 그렇지 않으면 0을 반환합니다.

**[npy_bool](dtype.md#c.npy_bool "npy_bool") NpyIter_IsGrowInner([NpyIter](#c.NpyIter "NpyIter") *iter)**
  이터레이터를 [`NPY_ITER_GROWINNER`](#c.NPY_ITER_GROWINNER "NPY_ITER_GROWINNER") 플래그로 만들었으면 1을, 그렇지 않으면 0을 반환합니다.

**[npy_intp](dtype.md#c.npy_intp "npy_intp") NpyIter_GetBufferSize([NpyIter](#c.NpyIter "NpyIter") *iter)**
  이터레이터가 버퍼링되면 사용 중인 버퍼의 크기를 반환하고, 그렇지 않으면 0을 반환합니다.

**int NpyIter_GetNDim([NpyIter](#c.NpyIter "NpyIter") *iter)**
  반복 중인 차원 수를 반환합니다. 이터레이터 생성자에서 다중 인덱스를 요청하지 않았다면 이 값은 원래 객체의 차원 수보다 작을 수 있습니다.

**int NpyIter_GetNOp([NpyIter](#c.NpyIter "NpyIter") *iter)**
  이터레이터의 피연산자 수를 반환합니다.

**[npy_intp](dtype.md#c.npy_intp "npy_intp") *NpyIter_GetAxisStrideArray([NpyIter](#c.NpyIter "NpyIter") *iter, int axis)**
  지정된 축의 스트라이드 배열을 가져옵니다. 이터레이터가 다중 인덱스를 추적하고 있어야 하며 버퍼링이 활성화되어 있지 않아야 합니다.

  피연산자의 축을 어떤 방식으로든 맞춘 다음, [`NpyIter_RemoveAxis`](#c.NpyIter_RemoveAxis "NpyIter_RemoveAxis")로 제거하여 그 처리를 직접 하려는 경우에 사용할 수 있습니다. 축을 제거하기 전에 이 함수를 호출하면 직접 처리하는 데 필요한 스트라이드를 얻을 수 있습니다.

  오류가 발생하면 `NULL`을 반환합니다.

**int NpyIter_GetShape([NpyIter](#c.NpyIter "NpyIter") *iter, [npy_intp](dtype.md#c.npy_intp "npy_intp") *outshape)**
  이터레이터의 브로드캐스팅 형상을 `outshape`에 반환합니다. 다중 인덱스를 추적하는 이터레이터에서만 호출할 수 있습니다.

  `NPY_SUCCEED` 또는 `NPY_FAIL`을 반환합니다.

**[PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") NpyIter_GetDescrArray([NpyIter](#c.NpyIter "NpyIter") *iter)**
  반복 중인 객체의 데이터 타입 Descr `nop`개에 대한 포인터를 돌려줍니다. 결과는 `iter` 내부를 가리키므로 호출자는 Descr에 대한 참조를 얻지 않습니다.

  이 포인터는 반복 루프 전에 캐싱할 수 있으며, `iternext`를 호출해도 바뀌지 않습니다.

**PyObject NpyIter_GetOperandArray([NpyIter](#c.NpyIter "NpyIter") *iter)**
  반복 중인 피연산자 PyObject `nop`개에 대한 포인터를 돌려줍니다. 결과는 `iter` 내부를 가리키므로 호출자는 PyObject에 대한 참조를 얻지 않습니다.

**PyObject *NpyIter_GetIterView([NpyIter](#c.NpyIter "NpyIter") *iter, [npy_intp](dtype.md#c.npy_intp "npy_intp") i)**
  배열 [`NpyIter_GetOperandArray`](#c.NpyIter_GetOperandArray "NpyIter_GetOperandArray")의 i번째 객체에 대한 뷰이며 차원과 스트라이드가 내부의 최적화된 반복 패턴과 일치하는, 새 ndarray 뷰에 대한 참조를 돌려줍니다. 이 뷰를 C 순서로 반복하는 것은 이터레이터의 반복 순서와 동등합니다.

  예를 들어 단일 배열을 입력으로 이터레이터를 만들었고, 모든 축을 재배열한 다음 하나의 스트라이드 반복으로 합칠 수 있었다면, 1차원 배열인 뷰를 반환합니다.

**void NpyIter_GetReadFlags([NpyIter](#c.NpyIter "NpyIter") *iter, char *outreadflags)**
  `nop`개의 플래그를 채웁니다. `op[i]`를 읽을 수 있으면 `outreadflags[i]`를 1로, 그렇지 않으면 0으로 설정합니다.

**void NpyIter_GetWriteFlags([NpyIter](#c.NpyIter "NpyIter") *iter, char *outwriteflags)**
  `nop`개의 플래그를 채웁니다. `op[i]`에 쓸 수 있으면 `outwriteflags[i]`를 1로, 그렇지 않으면 0으로 설정합니다.

**int NpyIter_CreateCompatibleStrides([NpyIter](#c.NpyIter "NpyIter") *iter, [npy_intp](dtype.md#c.npy_intp "npy_intp") itemsize, [npy_intp](dtype.md#c.npy_intp "npy_intp") *outstrides)**
  op_axes에 NULL을 전달하고 [`NPY_ITER_ALLOCATE`](#c.NPY_ITER_ALLOCATE "NPY_ITER_ALLOCATE") 플래그를 사용하여 만든 출력 배열의 스트라이드와 같은 스트라이드 집합을 만듭니다. 이는 연속적으로 채워져 있지만 반드시 C 또는 Fortran 순서는 아닌 데이터를 위한 것입니다. 생성자에 [`NPY_ITER_MULTI_INDEX`](#c.NPY_ITER_MULTI_INDEX "NPY_ITER_MULTI_INDEX") 플래그를 전달한 상태에서 [`NpyIter_GetShape`](#c.NpyIter_GetShape "NpyIter_GetShape") 및 [`NpyIter_GetNDim`](#c.NpyIter_GetNDim "NpyIter_GetNDim")과 함께 사용해야 합니다.

  이 함수의 사용 사례는 이터레이터의 형상과 레이아웃을 맞추고 거기에 하나 이상의 차원을 덧붙이는 것입니다. 예를 들어 수치 기울기를 위해 입력 값마다 벡터를 생성하려면, itemsize에 ndim*itemsize를 전달한 다음 크기가 ndim이고 스트라이드가 itemsize인 차원을 끝에 추가합니다. 헤세 행렬(Hessian matrix)을 구하려면 같은 방법으로 하되 차원을 두 개 추가하거나, 대칭성을 활용하여 특정한 인코딩으로 1차원에 채워 넣습니다.

  이 함수는 이터레이터가 다중 인덱스를 추적하고 있고, 축이 역순으로 반복되지 않도록 [`NPY_ITER_DONT_NEGATE_STRIDES`](#c.NPY_ITER_DONT_NEGATE_STRIDES "NPY_ITER_DONT_NEGATE_STRIDES")를 사용한 경우에만 호출할 수 있습니다.

  이 방법으로 배열을 만들면, 반복할 때마다 단순히 ‘itemsize’를 더하는 것만으로 이터레이터와 일치하게 새 배열을 순회할 수 있습니다.

  `NPY_SUCCEED` 또는 `NPY_FAIL`을 반환합니다.

**[npy_bool](dtype.md#c.npy_bool "npy_bool") NpyIter_IsFirstVisit([NpyIter](#c.NpyIter "NpyIter") *iter, int iop)**
  이터레이터가 가리키는, 지정된 축소 피연산자의 요소를 처음으로 보는 것인지 확인합니다. 이 함수는 축소 피연산자에 대해, 그리고 버퍼링이 비활성화되어 있을 때 타당한 답을 반환합니다. 버퍼링된 비축소 피연산자에 대해서는 답이 틀릴 수 있습니다.

  이 함수는 EXTERNAL_LOOP 모드에서만 사용하도록 만들어졌으며, 그 모드가 활성화되어 있지 않으면 틀린 답을 내는 경우가 있습니다.

  이 함수가 참을 반환하면 호출자는 피연산자의 내부 루프 스트라이드도 확인해야 합니다. 그 스트라이드가 0이면 가장 안쪽 외부 루프의 첫 번째 요소만 처음으로 방문하는 것이기 때문입니다.

  *경고*: 성능상의 이유로 ‘iop’의 범위를 검사하지 않고, ‘iop’가 실제로 축소 피연산자인지 확인하지 않으며, EXTERNAL_LOOP 모드가 활성화되어 있는지도 확인하지 않습니다. 이러한 검사는 호출자의 책임이며, 내부 루프 바깥에서 수행해야 합니다.

## 반복을 위한 함수

**[NpyIter_IterNextFunc](#c.NpyIter_IterNextFunc "NpyIter_IterNextFunc") *NpyIter_GetIterNext([NpyIter](#c.NpyIter "NpyIter") *iter, char errmsg)**
  반복용 함수 포인터를 반환합니다. 특수화된 버전의 함수 포인터가 이터레이터 구조체에 저장되는 대신 이 함수에서 계산될 수 있습니다. 따라서 좋은 성능을 얻으려면 루프를 반복할 때마다 함수 포인터를 가져오지 말고 변수에 저장해야 합니다.

  오류가 있으면 NULL을 반환합니다. errmsg가 NULL이 아니면 `NPY_FAIL`을 반환할 때 Python 예외를 설정하지 않습니다. 대신 *errmsg가 오류 메시지로 설정됩니다. errmsg가 NULL이 아니면 Python GIL을 보유하지 않고도 함수를 안전하게 호출할 수 있습니다.

  일반적인 루프 구성은 다음과 같습니다.

  ```c
  NpyIter_IterNextFunc *iternext = NpyIter_GetIterNext(iter, NULL);
  char** dataptr = NpyIter_GetDataPtrArray(iter);

  do {
      /* use the addresses dataptr[0], ... dataptr[nop-1] */
  } while(iternext(iter));
  ```

  [`NPY_ITER_EXTERNAL_LOOP`](#c.NPY_ITER_EXTERNAL_LOOP "NPY_ITER_EXTERNAL_LOOP")를 지정한 경우 일반적인 내부 루프 구성은 다음과 같습니다.

  ```c
  NpyIter_IterNextFunc *iternext = NpyIter_GetIterNext(iter, NULL);
  char** dataptr = NpyIter_GetDataPtrArray(iter);
  npy_intp* stride = NpyIter_GetInnerStrideArray(iter);
  npy_intp* size_ptr = NpyIter_GetInnerLoopSizePtr(iter), size;
  npy_intp iop, nop = NpyIter_GetNOp(iter);

  do {
      size = *size_ptr;
      while (size--) {
          /* use the addresses dataptr[0], ... dataptr[nop-1] */
          for (iop = 0; iop < nop; ++iop) {
              dataptr[iop] += stride[iop];
          }
      }
  } while (iternext());
  ```

  값을 지역 임시 변수로 복사하지 않고 이터레이터 내부의 dataptr 배열을 사용하고 있다는 점에 주목하세요. 이것이 가능한 이유는 `iternext()`가 호출되면 이 포인터들이 점진적으로 갱신되는 것이 아니라 새로운 값으로 덮어써지기 때문입니다.

  컴파일 시점에 고정된 버퍼를 사용한다면([`NPY_ITER_BUFFERED`](#c.NPY_ITER_BUFFERED "NPY_ITER_BUFFERED")와 [`NPY_ITER_EXTERNAL_LOOP`](#c.NPY_ITER_EXTERNAL_LOOP "NPY_ITER_EXTERNAL_LOOP") 플래그를 모두 사용) 내부 크기를 신호로도 사용할 수 있습니다. `iternext()`가 거짓을 반환하면 크기가 0이 되는 것이 보장되므로 다음과 같은 루프 구성이 가능합니다. 이 구성을 사용한다면 [`NPY_ITER_GROWINNER`](#c.NPY_ITER_GROWINNER "NPY_ITER_GROWINNER")를 플래그로 전달하지 않아야 한다는 점에 유의하세요. 어떤 상황에서는 크기가 더 커지기 때문입니다.

  ```c
  /* The constructor should have buffersize passed as this value */
  #define FIXED_BUFFER_SIZE 1024

  NpyIter_IterNextFunc *iternext = NpyIter_GetIterNext(iter, NULL);
  char **dataptr = NpyIter_GetDataPtrArray(iter);
  npy_intp *stride = NpyIter_GetInnerStrideArray(iter);
  npy_intp *size_ptr = NpyIter_GetInnerLoopSizePtr(iter), size;
  npy_intp i, iop, nop = NpyIter_GetNOp(iter);

  /* One loop with a fixed inner size */
  size = *size_ptr;
  while (size == FIXED_BUFFER_SIZE) {
      /*
       * This loop could be manually unrolled by a factor
       * which divides into FIXED_BUFFER_SIZE
       */
      for (i = 0; i < FIXED_BUFFER_SIZE; ++i) {
          /* use the addresses dataptr[0], ... dataptr[nop-1] */
          for (iop = 0; iop < nop; ++iop) {
              dataptr[iop] += stride[iop];
          }
      }
      iternext();
      size = *size_ptr;
  }

  /* Finish-up loop with variable inner size */
  if (size > 0) do {
      size = *size_ptr;
      while (size--) {
          /* use the addresses dataptr[0], ... dataptr[nop-1] */
          for (iop = 0; iop < nop; ++iop) {
              dataptr[iop] += stride[iop];
          }
      }
  } while (iternext());
  ```

**[NpyIter_GetMultiIndexFunc](#c.NpyIter_GetMultiIndexFunc "NpyIter_GetMultiIndexFunc") *NpyIter_GetGetMultiIndex([NpyIter](#c.NpyIter "NpyIter") *iter, char errmsg)**
  이터레이터의 현재 다중 인덱스를 가져오는 함수 포인터를 반환합니다. 이터레이터가 다중 인덱스를 추적하고 있지 않으면 NULL을 반환합니다. 반복 루프 전에 이 함수 포인터를 지역 변수에 캐싱할 것을 권장합니다.

  오류가 있으면 NULL을 반환합니다. errmsg가 NULL이 아니면 `NPY_FAIL`을 반환할 때 Python 예외를 설정하지 않습니다. 대신 *errmsg가 오류 메시지로 설정됩니다. errmsg가 NULL이 아니면 Python GIL을 보유하지 않고도 함수를 안전하게 호출할 수 있습니다.

**char NpyIter_GetDataPtrArray([NpyIter](#c.NpyIter "NpyIter") *iter)**
  `nop`개의 데이터 포인터에 대한 포인터를 돌려줍니다. [`NPY_ITER_EXTERNAL_LOOP`](#c.NPY_ITER_EXTERNAL_LOOP "NPY_ITER_EXTERNAL_LOOP")를 지정하지 않았다면 각 데이터 포인터는 이터레이터의 현재 데이터 항목을 가리킵니다. 내부 반복을 지정하지 않았다면 내부 루프의 첫 번째 데이터 항목을 가리킵니다.

  이 포인터는 반복 루프 전에 캐싱할 수 있으며, `iternext`를 호출해도 바뀌지 않습니다. 이 함수는 Python GIL을 보유하지 않고도 안전하게 호출할 수 있습니다.

**char NpyIter_GetInitialDataPtrArray([NpyIter](#c.NpyIter "NpyIter") *iter)**
  반복 인덱스 0에 해당하며 배열 내부를 직접 가리키는(버퍼는 절대 가리키지 않는) 데이터 포인터의 배열을 가져옵니다.

  일부 축의 방향이 뒤집혔을 수 있으므로, 이 포인터들은 `NpyIter_ResetBasePointers`가 받는 포인터와 다릅니다.

  이 함수는 Python GIL을 보유하지 않고도 안전하게 호출할 수 있습니다.

**[npy_intp](dtype.md#c.npy_intp "npy_intp") *NpyIter_GetIndexPtr([NpyIter](#c.NpyIter "NpyIter") *iter)**
  추적 중인 인덱스에 대한 포인터를 돌려주며, 추적 중인 인덱스가 없으면 NULL을 돌려줍니다. 생성할 때 [`NPY_ITER_C_INDEX`](#c.NPY_ITER_C_INDEX "NPY_ITER_C_INDEX") 또는 [`NPY_ITER_F_INDEX`](#c.NPY_ITER_F_INDEX "NPY_ITER_F_INDEX") 플래그 중 하나를 지정한 경우에만 사용할 수 있습니다.

[`NPY_ITER_EXTERNAL_LOOP`](#c.NPY_ITER_EXTERNAL_LOOP "NPY_ITER_EXTERNAL_LOOP") 플래그를 사용하면 코드가 내부 루프를 수행하기 위한 매개변수를 알아야 합니다. 다음 함수들이 그 정보를 제공합니다.

**[npy_intp](dtype.md#c.npy_intp "npy_intp") *NpyIter_GetInnerStrideArray([NpyIter](#c.NpyIter "NpyIter") *iter)**
  내부 루프에서 사용할, 반복하는 객체마다 하나씩 있는 `nop`개의 스트라이드 배열에 대한 포인터를 반환합니다.

  이 포인터는 반복 루프 전에 캐싱할 수 있으며, `iternext`를 호출해도 바뀌지 않습니다. 이 함수는 Python GIL을 보유하지 않고도 안전하게 호출할 수 있습니다.

  **경고**: 포인터는 캐싱할 수 있지만, 이터레이터가 버퍼링되면 그 값은 바뀔 수 있습니다.

**[npy_intp](dtype.md#c.npy_intp "npy_intp") *NpyIter_GetInnerLoopSizePtr([NpyIter](#c.NpyIter "NpyIter") *iter)**
  내부 루프가 실행해야 하는 반복 횟수에 대한 포인터를 반환합니다.

  이 주소는 반복 루프 전에 캐싱할 수 있으며, `iternext`를 호출해도 바뀌지 않습니다. 값 자체는 반복하는 동안, 특히 버퍼링이 활성화되어 있으면 바뀔 수 있습니다. 이 함수는 Python GIL을 보유하지 않고도 안전하게 호출할 수 있습니다.

**void NpyIter_GetInnerFixedStrideArray([NpyIter](#c.NpyIter "NpyIter") *iter, [npy_intp](dtype.md#c.npy_intp "npy_intp") *out_strides)**
  고정되어 있는, 즉 전체 반복 동안 바뀌지 않는 스트라이드의 배열을 가져옵니다. 바뀔 수 있는 스트라이드의 경우 스트라이드 자리에 NPY_MAX_INTP 값이 들어갑니다.

  이터레이터가 반복할 준비가 되면([`NPY_ITER_DELAY_BUFALLOC`](#c.NPY_ITER_DELAY_BUFALLOC "NPY_ITER_DELAY_BUFALLOC")를 사용했다면 재설정한 뒤에) 이 함수를 호출하여 빠른 내부 루프 함수를 선택하는 데 사용할 수 있는 스트라이드를 가져옵니다. 예를 들어 스트라이드가 0이면 내부 루프가 값을 항상 변수에 한 번만 읽어 들인 다음 루프 전체에서 그 변수를 사용할 수 있다는 뜻이고, 스트라이드가 itemsize와 같으면 그 피연산자에 연속 버전을 사용할 수 있습니다.

  이 함수는 Python GIL을 보유하지 않고도 안전하게 호출할 수 있습니다.

## 이전 NumPy 이터레이터에서 변환하기

이전 이터레이터 API에는 PyArrayIter_Check, PyArray_Iter*, PyArray_ITER_* 같은 함수가 있습니다. 다중 이터레이터 배열에는 PyArray_MultiIter*, PyArray_Broadcast, PyArray_RemoveSmallest가 있습니다. 새 이터레이터 설계는 이 모든 기능을 단일 객체와 관련 API로 대체합니다. 새 API의 목표 중 하나는 기존 이터레이터의 모든 사용을 큰 노력 없이 새 이터레이터로 대체할 수 있게 하는 것입니다. 1.6에서 이에 대한 주요 예외는 이웃 이터레이터(neighborhood iterator)로, 이 이터레이터에는 그에 해당하는 기능이 없습니다.

다음은 새 이터레이터에서 어떤 함수를 사용해야 하는지 보여 주는 변환표입니다.

|  |  |
| --- | --- |
| *이터레이터 함수* |  |
| [`PyArray_IterNew`](array.md#c.PyArray_IterNew "PyArray_IterNew") | [`NpyIter_New`](#c.NpyIter_New "NpyIter_New") |
| [`PyArray_IterAllButAxis`](array.md#c.PyArray_IterAllButAxis "PyArray_IterAllButAxis") | [`NpyIter_New`](#c.NpyIter_New "NpyIter_New") + `axes` 매개변수 **또는** 이터레이터 플래그 [`NPY_ITER_EXTERNAL_LOOP`](#c.NPY_ITER_EXTERNAL_LOOP "NPY_ITER_EXTERNAL_LOOP") |
| [`PyArray_BroadcastToShape`](array.md#c.PyArray_BroadcastToShape "PyArray_BroadcastToShape") | **지원되지 않음** (대신 다중 피연산자 지원을 사용하세요.) |
| [`PyArrayIter_Check`](array.md#c.PyArrayIter_Check "PyArrayIter_Check") | 이를 Python 노출 부분에 추가해야 함 |
| [`PyArray_ITER_RESET`](array.md#c.PyArray_ITER_RESET "PyArray_ITER_RESET") | [`NpyIter_Reset`](#c.NpyIter_Reset "NpyIter_Reset") |
| [`PyArray_ITER_NEXT`](array.md#c.PyArray_ITER_NEXT "PyArray_ITER_NEXT") | [`NpyIter_GetIterNext`](#c.NpyIter_GetIterNext "NpyIter_GetIterNext")에서 얻은 함수 포인터 |
| [`PyArray_ITER_DATA`](array.md#c.PyArray_ITER_DATA "PyArray_ITER_DATA") | [`NpyIter_GetDataPtrArray`](#c.NpyIter_GetDataPtrArray "NpyIter_GetDataPtrArray") |
| [`PyArray_ITER_GOTO`](array.md#c.PyArray_ITER_GOTO "PyArray_ITER_GOTO") | [`NpyIter_GotoMultiIndex`](#c.NpyIter_GotoMultiIndex "NpyIter_GotoMultiIndex") |
| [`PyArray_ITER_GOTO1D`](array.md#c.PyArray_ITER_GOTO1D "PyArray_ITER_GOTO1D") | [`NpyIter_GotoIndex`](#c.NpyIter_GotoIndex "NpyIter_GotoIndex") 또는 [`NpyIter_GotoIterIndex`](#c.NpyIter_GotoIterIndex "NpyIter_GotoIterIndex") |
| [`PyArray_ITER_NOTDONE`](array.md#c.PyArray_ITER_NOTDONE "PyArray_ITER_NOTDONE") | `iternext` 함수 포인터의 반환 값 |
| *다중 이터레이터 함수* |  |
| [`PyArray_MultiIterNew`](array.md#c.PyArray_MultiIterNew "PyArray_MultiIterNew") | [`NpyIter_MultiNew`](#c.NpyIter_MultiNew "NpyIter_MultiNew") |
| [`PyArray_MultiIter_RESET`](array.md#c.PyArray_MultiIter_RESET "PyArray_MultiIter_RESET") | [`NpyIter_Reset`](#c.NpyIter_Reset "NpyIter_Reset") |
| [`PyArray_MultiIter_NEXT`](array.md#c.PyArray_MultiIter_NEXT "PyArray_MultiIter_NEXT") | [`NpyIter_GetIterNext`](#c.NpyIter_GetIterNext "NpyIter_GetIterNext")에서 얻은 함수 포인터 |
| [`PyArray_MultiIter_DATA`](array.md#c.PyArray_MultiIter_DATA "PyArray_MultiIter_DATA") | [`NpyIter_GetDataPtrArray`](#c.NpyIter_GetDataPtrArray "NpyIter_GetDataPtrArray") |
| [`PyArray_MultiIter_NEXTi`](array.md#c.PyArray_MultiIter_NEXTi "PyArray_MultiIter_NEXTi") | **지원되지 않음** (항상 보조를 맞춘(lock-step) 반복) |
| [`PyArray_MultiIter_GOTO`](array.md#c.PyArray_MultiIter_GOTO "PyArray_MultiIter_GOTO") | [`NpyIter_GotoMultiIndex`](#c.NpyIter_GotoMultiIndex "NpyIter_GotoMultiIndex") |
| [`PyArray_MultiIter_GOTO1D`](array.md#c.PyArray_MultiIter_GOTO1D "PyArray_MultiIter_GOTO1D") | [`NpyIter_GotoIndex`](#c.NpyIter_GotoIndex "NpyIter_GotoIndex") 또는 [`NpyIter_GotoIterIndex`](#c.NpyIter_GotoIterIndex "NpyIter_GotoIterIndex") |
| [`PyArray_MultiIter_NOTDONE`](array.md#c.PyArray_MultiIter_NOTDONE "PyArray_MultiIter_NOTDONE") | `iternext` 함수 포인터의 반환 값 |
| [`PyArray_Broadcast`](array.md#c.PyArray_Broadcast "PyArray_Broadcast") | [`NpyIter_MultiNew`](#c.NpyIter_MultiNew "NpyIter_MultiNew")에서 처리됨 |
| [`PyArray_RemoveSmallest`](array.md#c.PyArray_RemoveSmallest "PyArray_RemoveSmallest") | 이터레이터 플래그 [`NPY_ITER_EXTERNAL_LOOP`](#c.NPY_ITER_EXTERNAL_LOOP "NPY_ITER_EXTERNAL_LOOP") |
| *그 밖의 함수* |  |
| [`PyArray_ConvertToCommonType`](array.md#c.PyArray_ConvertToCommonType "PyArray_ConvertToCommonType") | 이터레이터 플래그 [`NPY_ITER_COMMON_DTYPE`](#c.NPY_ITER_COMMON_DTYPE "NPY_ITER_COMMON_DTYPE") |
