<!-- 원문: https://numpy.org/doc/stable/dev/alignment.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 메모리 정렬

## NumPy 정렬의 목표

NumPy(1.14 기준)에는 메모리 정렬과 관련된 세 가지 사용 사례가 있습니다.

1. C 구조체처럼 정렬된 [필드](../glossary.md#term-field)를 가진 [구조화된 데이터 타입](../glossary.md#term-structured-data-type) 만들기.
2. `memcpy` 대신 [`uint`](../reference/arrays.scalars.md#numpy.uint "numpy.uint") 대입을 사용해 복사 연산의 속도 높이기.
3. ufunc/setitem/캐스팅 코드에서 안전한 정렬된 접근 보장하기.

NumPy는 이러한 목표를 달성하기 위해 두 가지 형태의 정렬, 즉 “True 정렬”과 “Uint 정렬”을 사용합니다.

“True” 정렬은 C에서 동등한 C 타입의 아키텍처 의존적 정렬을 가리킵니다. 예를 들어 x64 시스템에서 [`float64`](../reference/arrays.scalars.md#numpy.float64 "numpy.float64")는 C의 `double`과 동등합니다. 대부분의 시스템에서 이 타입의 정렬은 4 또는 8바이트입니다(GCC에서는 `malign-double` 옵션으로 제어할 수 있습니다). 변수의 메모리 오프셋이 그 정렬의 배수이면 변수는 메모리에서 정렬된 것입니다. 일부 시스템(예: sparc)에서는 메모리 정렬이 필수이고, 다른 시스템에서는 속도를 높여 줍니다.

“Uint” 정렬은 데이터 타입의 크기에 따라 달라집니다. 이는 NumPy의 복사 코드가 해당 데이터 타입을 복사할 때 사용하는 uint의 “True 정렬”로 정의되며, 동등한 uint가 없으면 정의되지 않음/정렬되지 않음입니다. 현재 NumPy는 크기가 1, 2, 4, 8, 16바이트인 데이터를 복사할 때 각각 `uint8`, `uint16`, `uint32`, `uint64`, `uint64`를 사용하며, 그 밖의 크기의 데이터 타입은 uint 정렬이 될 수 없습니다.

예를 들어 (일반적인 Linux x64 GCC) 시스템에서 NumPy [`complex64`](../reference/arrays.scalars.md#numpy.complex64 "numpy.complex64") 데이터 타입은 `struct { float real, imag; }`로 구현됩니다. 이 타입의 “true” 정렬은 4이고 “uint” 정렬은 8(`uint64`의 true 정렬과 같음)입니다.

uint 정렬과 true 정렬이 다른 몇 가지 경우(기본 GCC Linux)는 다음과 같습니다.

| 아키텍처 | type | true 정렬 | uint 정렬 |
| --- | --- | --- | --- |
| x86_64 | complex64 | 4 | 8 |
| x86_64 | float128 | 16 | 8 |
| x86 | float96 | 4 | - |

## 정렬을 제어하고 설명하는 NumPy의 변수

NumPy에서 `align`이라는 단어가 쓰이는 관련 용도는 4가지입니다.

- [`dtype.alignment`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.alignment.html#numpy.dtype.alignment "(numpyref에서)") 어트리뷰트(C에서는 `descr->alignment`). 타입의 “true 정렬”을 반영하기 위한 것입니다. 아래에 설명하는 대로 `align=True`로 만든 구조화된 타입을 제외한 모든 데이터 타입에 대해 아키텍처에 따른 기본값을 가집니다.
- ndarray의 `ALIGNED` 플래그. `IsAligned`에서 계산하고 [`PyArray_ISALIGNED`](../reference/c-api/array.md#c.PyArray_ISALIGNED "PyArray_ISALIGNED")로 확인합니다. 이 값은 [`dtype.alignment`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.alignment.html#numpy.dtype.alignment "(numpyref에서)")에서 계산됩니다. 배열의 모든 항목이 [`dtype.alignment`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.alignment.html#numpy.dtype.alignment "(numpyref에서)")에 맞는 메모리 위치에 있으면 `True`로 설정되며, 배열의 `data ptr`과 모든 스트라이드가 그 정렬의 배수이면 여기에 해당합니다.
- dtype 생성자의 `align` 키워드. [구조화된 배열](../user/basics.rec.md#structured-arrays)에만 영향을 줍니다. 구조체의 필드 오프셋을 직접 제공하지 않으면 NumPy가 오프셋을 자동으로 결정합니다. 이 경우 `align=True`는 각 필드가 메모리에서 “true” 정렬이 되도록 구조체에 패딩을 넣고, [`dtype.alignment`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.alignment.html#numpy.dtype.alignment "(numpyref에서)")를 필드의 “true” 정렬 중 가장 큰 값으로 설정합니다. 이는 C 구조체가 보통 하는 방식과 같습니다. 반면 오프셋이나 itemsize를 직접 제공했다면 `align=True`는 모든 필드가 “true” 정렬인지, 그리고 전체 itemsize가 가장 큰 필드 정렬의 배수인지 확인하기만 합니다. 어느 경우든 [`dtype.isalignedstruct`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.isalignedstruct.html#numpy.dtype.isalignedstruct "(numpyref에서)")도 True로 설정됩니다.
- `IsUintAligned`는 `IsAligned`가 true 정렬을 확인하는 것과 비슷한 방식으로 ndarray가 “uint 정렬”인지 판단하는 데 사용됩니다.

## 정렬의 결과

위의 변수는 다음과 같이 사용됩니다.

1. 정렬된 구조체 만들기: `align=True`일 때 필드의 오프셋을 얼마로 할지 알기 위해 NumPy는 `field.dtype.alignment`를 조회합니다. 중첩된 구조화된 배열인 필드도 포함됩니다.
2. ufunc: 배열의 `ALIGNED` 플래그가 False이면 ufunc는 평가하기 전에 배열을 버퍼링/캐스팅합니다. ufunc 내부 루프는 원시 요소에 직접 접근하는데, 일부 아키텍처에서는 요소가 true 정렬이 아니면 실패할 수 있기 때문에 이 과정이 필요합니다.
3. Getitem/setitem/copyswap 함수: ufunc와 비슷하게 이 함수들은 일반적으로 두 가지 코드 경로를 가집니다. `ALIGNED`가 False이면 인수가 true 정렬이 되도록 버퍼링하는 코드 경로를 사용합니다.
4. 스트라이드 복사 코드: 여기서는 “uint 정렬”을 대신 사용합니다. 배열의 itemsize가 1, 2, 4, 8, 16바이트 중 하나이고 배열이 uint 정렬이면 NumPy는 적절한 N에 대해 `*(uintN*)dst = *(uintN*)src`를 수행합니다. 그렇지 않으면 `memcpy(dst, src, N)`으로 복사합니다.
5. Nditer 코드: 스트라이드 복사 코드를 자주 호출하므로 “uint 정렬”을 확인해야 합니다.
6. 캐스팅 코드: 정렬되어 있으면 `*dst = CASTFUNC(*src)`를 수행하므로 “true” 정렬을 확인합니다. 그렇지 않으면 `memmove(srcval, src); dstval = CASTFUNC(srcval); memmove(dst, dstval)`을 수행하며, 여기서 dstval/srcval은 정렬되어 있습니다.

스트라이드 복사 코드와 스트라이드 캐스팅 코드는 깊이 얽혀 있으므로, 복사 코드에는 uint 정렬만, 캐스팅 코드에는 true 정렬만 필요하더라도 이 코드가 처리하는 모든 배열은 uint 정렬이면서 동시에 true 정렬이어야 합니다. 언젠가 이 코드를 크게 다시 작성한다면 서로 다른 정렬을 사용할 수 있게 하는 것이 좋을 것입니다.
