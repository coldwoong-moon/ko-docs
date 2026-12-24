<!-- 원문: https://numpy.org/doc/stable/dev/internals.code-explanations.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NumPy C 코드 설명

> 광신이란 목표를 잊었을 때 노력을 배로 늘리는 것이다. — *George Santayana*
>
> 권위자란 당신이 정말로 알고 싶은 것보다 더 많이 말해 줄 수 있는 사람이다. — *작자 미상*

이 페이지는 새로운 코드 일부의 논리를 설명하려고 합니다. 이러한 설명의 목적은 누군가가 코드를 그저 들여다보는 것보다 조금 더 쉽게 구현의 바탕이 되는 아이디어를 이해할 수 있게 하는 것입니다. 이렇게 하면 더 많은 사람이 알고리즘을 개선하고, 빌려 쓰고, 최적화할 수 있을지도 모릅니다.

## 메모리 모델

[`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")의 근본적인 측면 하나는 배열을 어떤 위치에서 시작하는 메모리 “덩어리”로 본다는 것입니다. 이 메모리의 해석은 [stride](../glossary.md#term-stride) 정보에 따라 달라집니다. \(N\)차원 배열의 각 차원에서, 정수([stride](../glossary.md#term-stride))는 그 차원의 다음 요소에 도달하기 위해 건너뛰어야 하는 바이트 수를 지정합니다. 단일 세그먼트 배열이 아닌 한 배열을 순회할 때 이 [stride](../glossary.md#term-stride) 정보를 참조해야 합니다. 스트라이드를 받아들이는 코드를 작성하는 것은 어렵지 않으며, 스트라이드의 단위가 바이트이므로 `char*` 포인터를 사용하기만 하면 됩니다. 스트라이드가 요소 크기의 정수배일 필요는 없다는 점도 염두에 두세요. 또한 배열의 차원 수가 0이면(`rank-0` 배열이라고도 함) [스트라이드](../glossary.md#term-stride)와 [차원](../glossary.md#term-dimension) 변수가 `NULL`이라는 점을 기억하세요.

[`PyArrayObject`](../reference/c-api/types-and-structures.md#c.PyArrayObject "PyArrayObject")의 strides 및 dimensions 멤버에 담긴 구조 정보 외에, 플래그에는 데이터에 접근하는 방법에 대한 중요한 정보가 들어 있습니다. 특히 [`NPY_ARRAY_ALIGNED`](../reference/c-api/array.md#c.NPY_ARRAY_ALIGNED "NPY_ARRAY_ALIGNED") 플래그는 메모리가 데이터 타입 배열에 따른 적절한 경계에 있을 때 설정됩니다. [연속된](../glossary.md#term-contiguous) 메모리 덩어리가 있더라도 요소에 대한 데이터 타입별 포인터를 역참조하는 것이 안전하다고 단순히 가정할 수 없습니다. [`NPY_ARRAY_ALIGNED`](../reference/c-api/array.md#c.NPY_ARRAY_ALIGNED "NPY_ARRAY_ALIGNED") 플래그가 설정된 경우에만 이 연산이 안전합니다. 일부 플랫폼에서는 동작하지만 Solaris 같은 다른 플랫폼에서는 버스 오류가 발생합니다. 배열의 메모리 영역에 쓰려고 한다면 [`NPY_ARRAY_WRITEABLE`](../reference/c-api/array.md#c.NPY_ARRAY_WRITEABLE "NPY_ARRAY_WRITEABLE")도 확인해야 합니다. 쓸 수 없는 메모리 영역에 대한 포인터를 얻는 것도 가능합니다. 때로는 [`NPY_ARRAY_WRITEABLE`](../reference/c-api/array.md#c.NPY_ARRAY_WRITEABLE "NPY_ARRAY_WRITEABLE") 플래그가 설정되지 않았을 때 메모리 영역에 쓰는 것이 단지 무례한 일에 그칩니다. 다른 때에는 프로그램 크래시를 일으킬 수 있습니다(*예*: 데이터 영역이 읽기 전용 메모리 매핑 파일인 경우).

## 데이터 타입 캡슐화

더 보기

[데이터 타입 객체(dtype)](../reference/arrays.dtypes.md#arrays-dtypes)

[데이터 타입](../reference/arrays.dtypes.md#arrays-dtypes)은 [`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")의 중요한 추상화입니다. 연산은 배열에 대해 동작하는 데 필요한 핵심 기능을 데이터 타입에서 찾습니다. 이 기능은 [`PyArray_Descr`](../reference/c-api/types-and-structures.md#c.PyArray_Descr "PyArray_Descr") 구조체의 `f` 멤버가 가리키는 함수 포인터 목록에서 제공됩니다. 이렇게 하면 `f` 멤버에 적절한 함수 포인터를 가진 [`PyArray_Descr`](../reference/c-api/types-and-structures.md#c.PyArray_Descr "PyArray_Descr") 구조체를 제공하는 것만으로 데이터 타입의 수를 확장할 수 있습니다. 내장 타입에는 이 메커니즘을 우회하는 최적화가 일부 있지만, 데이터 타입 추상화의 핵심은 새 데이터 타입을 추가할 수 있게 하는 것입니다.

내장 데이터 타입 중 하나인 [`void`](../reference/arrays.scalars.md#numpy.void "numpy.void") 데이터 타입을 사용하면 필드를 1개 이상 포함하는 임의의 [구조화된 타입](../glossary.md#term-structured-data-type)을 배열의 요소로 사용할 수 있습니다. [필드](../glossary.md#term-field)는 단순히 또 다른 데이터 타입 객체와 현재 구조화된 타입 안에서의 오프셋입니다. 임의로 중첩된 필드를 지원하기 위해 void 타입에 대한 데이터 타입 접근의 여러 재귀적 구현이 있습니다. 흔한 관용구는 딕셔너리의 요소를 순회하면서 주어진 오프셋에 저장된 데이터 타입 객체에 따라 특정 연산을 수행하는 것입니다. 이러한 오프셋은 임의의 숫자일 수 있습니다. 따라서 정렬되지 않은 데이터를 만날 가능성을 인식하고 필요하면 고려해야 합니다.

## N차원 이터레이터

더 보기

[배열 순회하기](../reference/arrays.nditer.md#arrays-nditer)

많은 NumPy 코드에서 매우 흔한 연산은 스트라이드가 있는 일반적인 N차원 배열의 모든 요소를 순회하는 것입니다. 이 범용 N차원 루프 연산은 이터레이터 객체라는 개념으로 추상화되어 있습니다. N차원 루프를 작성하려면 ndarray에서 이터레이터 객체를 만들고, 이터레이터 객체 구조체의 [`dataptr`](../reference/c-api/types-and-structures.md#c.PyArrayIterObject.dataptr "PyArrayIterObject.dataptr") 멤버로 작업하고, 이터레이터 객체에 [`PyArray_ITER_NEXT`](../reference/c-api/array.md#c.PyArray_ITER_NEXT "PyArray_ITER_NEXT") 매크로를 호출해 다음 요소로 이동하기만 하면 됩니다. `next` 요소는 항상 C 연속 순서입니다. 이 매크로는 먼저 매우 간단하게 동작하는 C 연속, 1차원, 2차원의 경우를 특별히 처리하는 방식으로 동작합니다.

일반적인 경우 순회는 이터레이터 객체에 있는 좌표 카운터 목록을 추적하는 방식으로 동작합니다. 매 반복에서 마지막 좌표 카운터가 (0부터 시작해) 증가합니다. 이 카운터가 해당 차원의 배열 크기에서 1을 뺀 값(미리 계산해 저장된 값)보다 작으면 카운터가 증가하고, [`dataptr`](../reference/c-api/types-and-structures.md#c.PyArrayIterObject.dataptr "PyArrayIterObject.dataptr") 멤버가 그 차원의 스트라이드만큼 증가하며, 매크로가 끝납니다. 차원의 끝에 도달하면 마지막 차원의 카운터가 0으로 재설정되고, 스트라이드 값에 그 차원의 요소 수보다 1 작은 값을 곱한 값(이 역시 미리 계산해 이터레이터 객체의 [`backstrides`](../reference/c-api/types-and-structures.md#c.PyArrayIterObject.backstrides "PyArrayIterObject.backstrides") 멤버에 저장됨)을 빼서 [`dataptr`](../reference/c-api/types-and-structures.md#c.PyArrayIterObject.dataptr "PyArrayIterObject.dataptr")을 그 차원의 시작으로 되돌립니다. 이 경우 매크로는 끝나지 않고 로컬 차원 카운터가 감소하여, 마지막에서 두 번째 차원이 마지막 차원이 하던 역할을 대신하고 앞에서 설명한 검사가 마지막에서 두 번째 차원에 대해 다시 실행됩니다. 이렇게 해서 [`dataptr`](../reference/c-api/types-and-structures.md#c.PyArrayIterObject.dataptr "PyArrayIterObject.dataptr")이 임의의 스트라이드에 맞게 적절히 조정됩니다.

[`PyArrayIterObject`](../reference/c-api/types-and-structures.md#c.PyArrayIterObject "PyArrayIterObject") 구조체의 [`coordinates`](../reference/c-api/types-and-structures.md#c.PyArrayIterObject.coordinates "PyArrayIterObject.coordinates") 멤버는 현재 N차원 카운터를 유지합니다. 다만 기반 배열이 C 연속이면 좌표 계산을 우회합니다. [`PyArrayIterObject`](../reference/c-api/types-and-structures.md#c.PyArrayIterObject "PyArrayIterObject")의 [`index`](../reference/c-api/types-and-structures.md#c.PyArrayIterObject.index "PyArrayIterObject.index") 멤버는 이터레이터의 현재 평탄 인덱스를 추적합니다. 이 값은 [`PyArray_ITER_NEXT`](../reference/c-api/array.md#c.PyArray_ITER_NEXT "PyArray_ITER_NEXT") 매크로가 갱신합니다.

## 브로드캐스팅

더 보기

[브로드캐스팅](../user/basics.broadcasting.md#basics-broadcasting)

NumPy의 조상인 Numeric에서는 브로드캐스팅이 `ufuncobject.c` 깊숙이 묻힌 여러 줄의 코드로 구현되었습니다. NumPy에서는 브로드캐스팅 개념이 추상화되어 여러 곳에서 수행할 수 있습니다. 브로드캐스팅은 [`PyArray_Broadcast`](../reference/c-api/array.md#c.PyArray_Broadcast "PyArray_Broadcast") 함수가 처리합니다. 이 함수에는 [`PyArrayMultiIterObject`](../reference/c-api/types-and-structures.md#c.PyArrayMultiIterObject "PyArrayMultiIterObject")(또는 바이너리 수준에서 동등한 것)를 전달해야 합니다. [`PyArrayMultiIterObject`](../reference/c-api/types-and-structures.md#c.PyArrayMultiIterObject "PyArrayMultiIterObject")는 브로드캐스트된 차원 수와 각 차원의 크기, 그리고 브로드캐스트 결과의 전체 크기를 추적합니다. 또한 브로드캐스트되는 배열의 수와 브로드캐스트되는 각 배열의 이터레이터에 대한 포인터도 추적합니다.

[`PyArray_Broadcast`](../reference/c-api/array.md#c.PyArray_Broadcast "PyArray_Broadcast") 함수는 이미 정의된 이터레이터를 받아 각 차원의 브로드캐스트 형상을 결정하는 데 사용합니다(브로드캐스팅이 일어나는 동시에 이터레이터를 만들려면 [`PyArray_MultiIterNew`](../reference/c-api/array.md#c.PyArray_MultiIterNew "PyArray_MultiIterNew") 함수를 사용하세요). 그런 다음 각 이터레이터가 브로드캐스트된 크기의 배열을 순회한다고 여기도록 이터레이터를 조정합니다. 이는 이터레이터의 차원 수와 각 차원의 [형상](../glossary.md#term-shape)을 조정해 이루어집니다. 이터레이터의 스트라이드도 함께 조정되므로 이 방법이 동작합니다. 브로드캐스팅은 길이가 1인 차원만 조정(또는 추가)합니다. 이러한 차원에서는 strides 변수를 단순히 0으로 설정하므로, 브로드캐스팅 연산이 확장된 차원에 대해 동작하는 동안 그 배열에 대한 이터레이터의 데이터 포인터가 움직이지 않습니다.

Numeric에서 브로드캐스팅은 항상 확장된 차원에 0 값 스트라이드를 사용해 구현되었습니다. NumPy에서도 정확히 같은 방식으로 이루어집니다. 큰 차이는 이제 스트라이드 배열이 [`PyArrayIterObject`](../reference/c-api/types-and-structures.md#c.PyArrayIterObject "PyArrayIterObject")에서 추적되고, 브로드캐스트 결과에 관여하는 이터레이터가 [`PyArrayMultiIterObject`](../reference/c-api/types-and-structures.md#c.PyArrayMultiIterObject "PyArrayMultiIterObject")에서 추적되며, [`PyArray_Broadcast`](../reference/c-api/array.md#c.PyArray_Broadcast "PyArray_Broadcast") 호출이 [일반 브로드캐스팅 규칙](../user/basics.broadcasting.md#general-broadcasting-rules)를 구현한다는 것입니다.

## 배열 스칼라

더 보기

[스칼라](../reference/arrays.scalars.md#arrays-scalars)

배열 스칼라는 배열에 저장된 데이터 타입과 배열에서 요소를 추출할 때 반환되는 Python 타입이 일대일로 대응하도록 하는 Python 타입의 계층을 제공합니다. 객체 배열은 이 규칙의 예외입니다. 객체 배열은 임의의 Python 객체로 이루어진 이종 모음입니다. 객체 배열에서 항목을 선택하면 원래의 Python 객체를 돌려받습니다(객체 배열 스칼라가 아니며, 이는 존재하지만 실용적인 목적으로는 거의 사용되지 않습니다).

배열 스칼라는 같은 코드로 임의의 차원(0차원 포함)을 지원할 수 있도록 배열과 같은 메서드와 어트리뷰트도 제공합니다. 배열 스칼라는 읽기 전용(불변)이며, void 스칼라는 예외입니다. void 스칼라에는 쓰기도 가능하므로 구조화된 배열의 필드 설정이 더 자연스럽게 동작합니다(`a[0]['f1'] = value`).

## 인덱싱

더 보기

[ndarray 인덱싱](../user/basics.indexing.md#basics-indexing), [인덱싱 루틴](../reference/routines.indexing.md#arrays-indexing)

모든 Python 인덱싱 연산 `arr[index]`는 먼저 인덱스를 준비하고 인덱스 타입을 찾는 방식으로 구성되어 있습니다. 지원되는 인덱스 타입은 다음과 같습니다.

- 정수
- [`newaxis`](../reference/constants.md#numpy.newaxis "numpy.newaxis")
- [slice](../../python/glossary.md#term-slice "(in Python v3.15)")
- [`Ellipsis`](../../python/builtins/constants.md#Ellipsis "(in Python v3.15)")
- 정수 배열/유사 배열(고급)
- 불리언(단일 불리언 배열). 인덱스로 불리언 배열이 둘 이상 있거나 형상이 정확히 일치하지 않으면 불리언 배열이 대신 정수 배열로 변환됩니다.
- 0차원 불리언(그리고 정수). 0차원 불리언 배열은 고급 인덱싱 코드에서 처리해야 하는 특별한 경우입니다. 이는 0차원 불리언 배열을 정수 배열로 해석해야 했음을 알립니다.

정수 배열이 정수 인덱스로 해석되었음을 알리는 스칼라 배열 특수 경우도 있습니다. 정수 배열 인덱스는 사본을 강제하지만 스칼라가 반환되면(전체 정수 인덱스) 무시되므로 이는 중요합니다. 준비된 인덱스는 고급 인덱싱의 범위를 벗어난 값과 브로드캐스팅 오류를 제외하고는 유효함이 보장됩니다. 여기에는 불완전한 인덱스에 [`Ellipsis`](../../python/builtins/constants.md#Ellipsis "(in Python v3.15)")를 추가하는 것도 포함됩니다. 예를 들어 2차원 배열을 정수 하나로 인덱싱하는 경우입니다.

다음 단계는 찾은 인덱스 타입에 따라 달라집니다. 모든 차원이 정수로 인덱싱되면 스칼라가 반환되거나 설정됩니다. 불리언 인덱싱 배열이 하나이면 전용 불리언 함수를 호출합니다. [`Ellipsis`](../../python/builtins/constants.md#Ellipsis "(in Python v3.15)")나 [slice](../../python/glossary.md#term-slice "(in Python v3.15)")를 포함하지만 고급 인덱싱은 없는 인덱스는 항상 새 스트라이드와 메모리 오프셋을 계산해 이전 배열에 대한 뷰를 만듭니다. 이 뷰는 반환되거나, 대입의 경우 `PyArray_CopyObject`로 채워집니다. 배열이 객체 [`dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.html#numpy.dtype "(numpyref에서)")일 때 복잡한 대입을 지원하기 위해 다른 분기에서도 임시 배열에 `PyArray_CopyObject`를 호출할 수 있다는 점에 유의하세요.

### 고급 인덱싱

단연 가장 복잡한 경우는 고급 인덱싱이며, 일반적인 뷰 기반 인덱싱과 결합될 수도 있고 아닐 수도 있습니다. 여기서 정수 인덱스는 뷰 기반으로 해석됩니다. 이를 이해하려고 하기 전에 그 미묘한 점에 익숙해지는 것이 좋습니다. 고급 인덱싱 코드에는 세 가지 서로 다른 분기와 한 가지 특수한 경우가 있습니다.

- 인덱싱 배열이 하나 있고, 그 배열과 대입 배열을 단순하게 순회할 수 있는 경우입니다. 예를 들어 연속일 수 있습니다. 또한 인덱싱 배열은 [`intp`](../reference/arrays.scalars.md#numpy.intp "numpy.intp") 타입이어야 하고, 대입의 값 배열은 올바른 타입이어야 합니다. 이는 순전히 빠른 경로입니다.
- 정수 배열 인덱스만 있어서 부분 배열이 존재하지 않는 경우입니다.
- 뷰 기반 인덱싱과 고급 인덱싱이 섞인 경우입니다. 이때 뷰 기반 인덱싱은 고급 인덱싱이 결합하는 부분 배열의 모음을 정의합니다. 예를 들어 `arr[[1, 2, 3], :]`는 부분 배열 `arr[1, :]`, `arr[2, :]`, `arr[3, :]`을 수직으로 쌓아 만듭니다.
- 부분 배열이 있지만 요소가 정확히 하나인 경우입니다. 이 경우는 부분 배열이 없는 것처럼 처리할 수 있지만 설정하는 동안 약간의 주의가 필요합니다.

어떤 경우가 적용되는지 결정하고, 브로드캐스팅을 확인하고, 필요한 전치의 종류를 결정하는 일은 모두 `PyArray_MapIterNew`에서 이루어집니다. 설정한 뒤에는 두 가지 경우가 있습니다. 부분 배열이 없거나 요소가 하나뿐이면 부분 배열 순회가 필요하지 않으며, 모든 인덱싱 배열은 물론 결과 또는 값 배열도 *함께* 순회하는 이터레이터를 준비합니다. 부분 배열이 있으면 이터레이터 세 개를 준비합니다. 하나는 인덱싱 배열용, 하나는 결과 또는 값 배열(부분 배열 제외)용, 하나는 원본과 결과/대입 배열의 부분 배열용입니다. 처음 두 이터레이터는 부분 배열의 시작을 가리키는 포인터를 제공하거나 계산할 수 있게 하며, 이를 통해 부분 배열 순회를 다시 시작할 수 있습니다.

고급 인덱스가 서로 이웃해 있으면 전치가 필요할 수 있습니다. 필요한 모든 전치는 `PyArray_MapIterSwapAxes`가 처리하며, `PyArray_MapIterNew`에 결과를 할당하도록 요청하지 않는 한 호출자가 처리해야 합니다.

준비한 뒤에는 서로 다른 순회 모드를 고려해야 하지만 가져오기와 설정은 비교적 간단합니다. 항목을 가져올 때 인덱싱 배열이 하나뿐인 경우가 아니라면 인덱스의 유효성을 미리 확인합니다. 그렇지 않으면 최적화를 위해 내부 루프 자체에서 처리합니다.

## 유니버설 함수

더 보기

[유니버설 함수(ufunc)](../reference/ufuncs.md#ufuncs), [유니버설 함수(ufunc) 기초](../user/basics.ufuncs.md#ufuncs-basics)

유니버설 함수는 요소별로 동작하는 기본 1차원 루프를 감싸, [브로드캐스팅](../user/basics.broadcasting.md#basics-broadcasting), [타입 검사](../user/basics.ufuncs.md#ufuncs-casting), [버퍼링된 강제 변환](../user/basics.ufuncs.md#use-of-internal-buffers), [출력 인수 처리](../user/basics.ufuncs.md#ufuncs-output-type)를 매끄럽게 구현하는 완전하고 사용하기 쉬운 함수로 만들어, 입력 \(N\)개를 받고 출력 \(M\)개를 만드는 콜러블 객체입니다. 새 유니버설 함수는 보통 C로 만들지만, Python 함수에서 ufunc를 만드는 메커니즘([`frompyfunc`](https://numpy.org/doc/2.5/reference/generated/numpy.frompyfunc.html#numpy.frompyfunc "(numpyref에서)"))도 있습니다. 사용자는 구현에서 설명한 대로 입력 스칼라 값을 받아 결과 스칼라를 적절한 출력 슬롯에 넣는 기본 함수를 구현하는 1차원 루프를 제공해야 합니다.

### 설정

모든 [`ufunc`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.html#numpy.ufunc "(numpyref에서)") 계산에는 계산 설정과 관련된 약간의 오버헤드가 있습니다. 이 오버헤드의 실질적인 의미는, ufunc의 실제 계산은 매우 빠르지만 작은 배열에서는 ufunc보다 빠르게 동작하는 배열 및 타입 전용 코드를 작성할 수 있다는 것입니다. 특히 ufunc를 사용해 0차원 배열에 대한 계산을 많이 수행하면 다른 Python 기반 해결책보다 느립니다(조용히 임포트되는 `scalarmath` 모듈은 바로 오버헤드를 크게 줄이면서 배열 스칼라에 ufunc 기반 계산의 모양과 느낌을 주기 위해 존재합니다).

[`ufunc`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.html#numpy.ufunc "(numpyref에서)")를 호출하면 많은 일을 해야 합니다. 이러한 설정 작업에서 수집한 정보는 루프 객체에 저장됩니다. 이 루프 객체는 C 구조체입니다(Python 객체가 될 수도 있지만 내부에서만 사용되므로 그렇게 초기화되지 않습니다). 이 루프 객체는 [`PyArray_Broadcast`](../reference/c-api/array.md#c.PyArray_Broadcast "PyArray_Broadcast")와 함께 사용하는 데 필요한 레이아웃을 가지므로, 코드의 다른 부분에서 처리하는 것과 같은 방식으로 브로드캐스팅을 처리할 수 있습니다.

가장 먼저 하는 일은 스레드별 전역 딕셔너리에서 버퍼 크기, 오류 마스크, 관련 오류 객체의 현재 값을 조회하는 것입니다. 오류 마스크의 상태는 오류 조건이 발견되었을 때 일어나는 일을 제어합니다. 하드웨어 오류 플래그 확인은 각 1차원 루프를 실행한 뒤에만 수행된다는 점에 유의해야 합니다. 즉 입력 배열과 출력 배열이 연속이고 올바른 타입이어서 1차원 루프가 한 번만 수행되면, 배열의 모든 요소를 계산할 때까지 플래그를 확인하지 않을 수 있습니다. 스레드별 딕셔너리에서 이러한 값을 조회하는 데는 시간이 걸리지만, 매우 작은 배열을 제외하면 쉽게 무시할 수 있습니다.

스레드별 전역 변수를 확인한 뒤, ufunc가 어떻게 진행해야 하는지 결정하기 위해 입력을 평가하고, 필요하면 입력 배열과 출력 배열을 구성합니다. 배열이 아닌 입력은 모두 배열로 변환합니다(필요하면 context를 사용). 어떤 입력이 스칼라인지(따라서 0차원 배열로 변환되는지) 기록해 둡니다.

다음으로 입력 배열 타입에 따라 [`ufunc`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.html#numpy.ufunc "(numpyref에서)")가 사용할 수 있는 1차원 루프 중에서 적절한 1차원 루프를 선택합니다. 이 1차원 루프는 입력의 데이터 타입 시그니처를 사용할 수 있는 시그니처와 대조해 선택합니다. 내장 타입에 해당하는 시그니처는 ufunc 구조체의 [`ufunc.types`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.types.html#numpy.ufunc.types "(numpyref에서)") 멤버에 저장됩니다. 사용자 정의 타입에 해당하는 시그니처는 함수 정보의 연결 리스트에 저장되며, 그 머리 요소는 데이터 타입 번호를 키로 하는 `userloops` 딕셔너리에 `CObject`로 저장됩니다(인수 목록의 첫 번째 사용자 정의 타입이 키로 사용됩니다). 모든 입력 배열을 안전하게 캐스팅할 수 있는 시그니처를 찾을 때까지 시그니처를 검색합니다(결과의 타입을 결정하는 것이 허용되지 않는 스칼라 인수는 무시). 이 검색 절차가 의미하는 바는, 시그니처를 저장할 때 “더 작은 타입”을 “더 큰 타입”보다 아래에 두어야 한다는 것입니다. 1차원 루프를 찾지 못하면 오류를 보고합니다. 찾으면 캐스팅이 필요한 경우에 대비하고 1차원 루프가 가정하는 출력 타입을 확정하기 위해 `argument_list`를 저장된 시그니처로 갱신합니다.

ufunc의 입력이 2개이고 출력이 1개이며 두 번째 입력이 `Object` 배열이면 특수한 경우의 검사를 수행합니다. 두 번째 입력이 ndarray가 아니고, [`__array_priority__`](../reference/arrays.classes.md#numpy.class.__array_priority__ "numpy.class.__array_priority__") 어트리뷰트가 있으며, `__r{op}__` 특수 메서드가 있으면 `NotImplemented`를 반환합니다. 이렇게 해서 일반적인 객체 배열 계산을 사용하는 대신 다른 객체에 연산을 완료할 기회를 주도록 Python에 알립니다. 이를 통해 (예를 들어) 희소 행렬이 곱셈 연산자 1차원 루프를 재정의할 수 있습니다.

지정된 버퍼 크기보다 작은 입력 배열의 경우, 작은 배열에서 단일 루프가 사용되도록 연속이 아니거나, 정렬되지 않았거나, 바이트 순서가 맞지 않는 모든 배열의 사본을 만듭니다. 그런 다음 모든 입력 배열에 대해 배열 이터레이터를 만들고, 그 결과로 나온 이터레이터 모음을 하나의 형상으로 브로드캐스트합니다.

그런 다음 (있다면) 출력 인수를 처리하고 누락된 반환 배열을 구성합니다. 제공된 출력 배열의 타입이 올바르지 않거나(또는 정렬되지 않았고) 버퍼 크기보다 작으면, 특수한 [`NPY_ARRAY_WRITEBACKIFCOPY`](../reference/c-api/array.md#c.NPY_ARRAY_WRITEBACKIFCOPY "NPY_ARRAY_WRITEBACKIFCOPY") 플래그를 설정한 새 출력 배열을 구성합니다. 함수가 끝날 때 [`PyArray_ResolveWritebackIfCopy`](../reference/c-api/array.md#c.PyArray_ResolveWritebackIfCopy "PyArray_ResolveWritebackIfCopy")를 호출해 그 내용을 출력 배열에 다시 복사합니다. 그런 다음 출력 인수의 이터레이터를 처리합니다.

마지막으로 입력 배열의 모든 요소를 결합해 올바른 타입의 출력 배열을 만들도록 루프 메커니즘을 어떻게 실행할지 결정합니다. 루프 실행 옵션은 단일 루프([연속](../glossary.md#term-contiguous)이고 정렬되어 있으며 데이터 타입이 올바른 경우), 스트라이드 루프(연속은 아니지만 여전히 정렬되어 있고 데이터 타입이 올바른 경우), 버퍼링된 루프(정렬되지 않았거나 데이터 타입이 올바르지 않은 경우)입니다. 어떤 실행 방법이 필요한지에 따라 루프를 설정하고 계산합니다.

### 함수 호출

이 절에서는 세 가지 서로 다른 실행 종류 각각에 대해 기본 유니버설 함수 계산 루프가 어떻게 설정되고 실행되는지 설명합니다. 컴파일할 때 [`NPY_ALLOW_THREADS`](../reference/c-api/array.md#c.NPY_ALLOW_THREADS "NPY_ALLOW_THREADS")가 정의되어 있으면, 객체 배열이 관여하지 않는 한 루프를 호출하기 전에 Python 전역 인터프리터 잠금(GIL)을 해제합니다. 오류 조건을 처리하는 데 필요하면 다시 획득합니다. 하드웨어 오류 플래그는 1차원 루프가 완료된 뒤에만 확인합니다.

#### 단일 루프

가장 간단한 경우입니다. 기반 1차원 루프를 정확히 한 번 호출해 ufunc를 실행합니다. 이는 입력과 출력 모두 (바이트 순서를 포함해) 타입이 올바르고 정렬된 데이터를 가지며 모든 배열의 스트라이드가 균일할 때([연속](../glossary.md#term-contiguous), 0차원 또는 1차원)만 가능합니다. 이 경우 전체 배열을 계산하기 위해 1차원 계산 루프를 한 번 호출합니다. 하드웨어 오류 플래그는 전체 계산이 완료된 뒤에만 확인한다는 점에 유의하세요.

#### 스트라이드 루프

입력 배열과 출력 배열이 정렬되어 있고 타입이 올바르지만 스트라이드가 균일하지 않으면(연속이 아니고 2차원 이상) 계산에 두 번째 루프 구조를 사용합니다. 이 방식은 입력 인수와 출력 인수의 모든 이터레이터를 가장 큰 차원을 제외한 모든 차원을 순회하도록 변환합니다. 그런 다음 내부 루프는 기반 1차원 계산 루프가 처리합니다. 외부 루프는 변환된 이터레이터에 대한 표준 이터레이터 루프입니다. 하드웨어 오류 플래그는 각 1차원 루프가 완료된 뒤에 확인합니다.

#### 버퍼링된 루프

이 코드는 입력 배열이나 출력 배열이 정렬되지 않았거나, 데이터 타입이 기반 1차원 루프가 기대하는 것과 다른(바이트가 교환된 경우 포함) 상황을 처리합니다. 배열이 연속이 아니라고도 가정합니다. 이 코드는 스트라이드 루프와 매우 비슷하게 동작하지만, 내부 1차원 루프가 수정되어 `bufsize` 청크 단위로 입력에 대한 전처리와 출력에 대한 후처리를 수행합니다(`bufsize`는 사용자가 설정할 수 있는 매개변수). 기반 1차원 계산 루프는 (필요하다면) 복사된 데이터에 대해 호출됩니다. 이 경우 설정 코드와 루프 코드가 훨씬 더 복잡한데, 다음을 처리해야 하기 때문입니다.

- 임시 버퍼의 메모리 할당
- 입력 데이터와 출력 데이터에 버퍼를 사용할지 결정(정렬되지 않았거나 데이터 타입이 잘못된 경우)
- 버퍼가 필요한 입력이나 출력의 데이터 복사와 경우에 따른 캐스팅.
- 사본이나 캐스팅이 필요할 때 참조 카운트가 제대로 처리되도록 `Object` 배열을 특별히 처리.
- 내부 1차원 루프를 `bufsize` 청크로 나누기(나머지가 있을 수 있음).

여기서도 하드웨어 오류 플래그는 각 1차원 루프가 끝날 때 확인합니다.

### 최종 출력 조작

ufunc는 특정 클래스의 입력이 같은 클래스의 출력을 이끌어 낸다는 점에서 다른 유사 배열 클래스를 인터페이스를 통해 매끄럽게 전달할 수 있게 합니다. 이것이 동작하는 메커니즘은 다음과 같습니다. 입력 중 하나라도 ndarray가 아니고 [`__array_wrap__`](../reference/arrays.classes.md#numpy.class.__array_wrap__ "numpy.class.__array_wrap__") 메서드를 정의하면, [`__array_priority__`](../reference/arrays.classes.md#numpy.class.__array_priority__ "numpy.class.__array_priority__") 어트리뷰트가 가장 큰 클래스가 모든 출력의 타입을 결정합니다(전달된 출력 배열은 제외). ufunc에서 반환되는 ndarray를 입력으로 하여 입력 배열의 [`__array_wrap__`](../reference/arrays.classes.md#numpy.class.__array_wrap__ "numpy.class.__array_wrap__") 메서드를 호출합니다. 지원되는 [`__array_wrap__`](../reference/arrays.classes.md#numpy.class.__array_wrap__ "numpy.class.__array_wrap__") 함수의 호출 방식은 두 가지입니다. 첫 번째는 ndarray를 첫 번째 인수로, “context” 튜플을 두 번째 인수로 받습니다. context는 (ufunc, 인수, 출력 인수 번호)입니다. 이 호출을 먼저 시도합니다. `TypeError`가 발생하면 ndarray만 첫 번째 인수로 하여 함수를 호출합니다.

### 메서드

범용 ufunc와 비슷한 계산이 필요한 ufunc 메서드는 세 가지입니다. [`ufunc.reduce`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduce.html#numpy.ufunc.reduce "(numpyref에서)"), [`ufunc.accumulate`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.accumulate.html#numpy.ufunc.accumulate "(numpyref에서)"), [`ufunc.reduceat`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduceat.html#numpy.ufunc.reduceat "(numpyref에서)")입니다. 이러한 메서드는 각각 설정 명령과 그 뒤에 오는 루프가 필요합니다. 메서드에는 요소 없음, 요소 하나, 스트라이드 루프, 버퍼링된 루프에 해당하는 네 가지 루프 방식이 가능합니다. 이는 범용 함수 호출에 구현된 것과 같은 기본 루프 방식이며, 요소 없음과 요소 하나의 경우만 예외입니다. 이 두 가지는 각각 입력 배열 객체의 요소가 0개와 1개일 때 발생하는 특수한 경우입니다.

#### 설정

세 메서드 모두의 설정 함수는 `construct_reduce`입니다. 이 함수는 축소 루프 객체를 만들고 루프를 완료하는 데 필요한 매개변수로 채웁니다. 이 메서드는 모두 입력 2개를 받고 출력 1개를 반환하는 ufunc에서만 동작합니다. 따라서 기반 1차원 루프는 `[otype, otype, otype]` 시그니처를 가정하고 선택되며, 여기서 `otype`은 요청된 축소 데이터 타입입니다. 그런 다음 버퍼 크기와 오류 처리를 (스레드별) 전역 저장소에서 가져옵니다. 정렬되지 않았거나 데이터 타입이 올바르지 않은 작은 배열은 버퍼링되지 않은 코드 부분이 사용되도록 사본을 만듭니다. 그런 다음 루프 전략을 선택합니다. 배열의 요소가 1개 또는 0개이면 간단한 루프 방법을 선택합니다. 배열이 정렬되어 있고 데이터 타입이 올바르면 스트라이드 루프를 선택합니다. 그렇지 않으면 버퍼링된 루프를 수행해야 합니다. 그런 다음 루프 매개변수를 정하고 반환 배열을 구성합니다. 출력 배열의 [형상](../glossary.md#term-shape)은 메서드가 [`reduce`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduce.html#numpy.ufunc.reduce "(numpyref에서)"), [`accumulate`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.accumulate.html#numpy.ufunc.accumulate "(numpyref에서)"), [`reduceat`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduceat.html#numpy.ufunc.reduceat "(numpyref에서)") 중 무엇인지에 따라 다릅니다. 출력 배열이 이미 제공되었다면 그 형상을 확인합니다. 출력 배열이 C 연속이 아니거나, 정렬되지 않았거나, 데이터 타입이 올바르지 않으면 [`NPY_ARRAY_WRITEBACKIFCOPY`](../reference/c-api/array.md#c.NPY_ARRAY_WRITEBACKIFCOPY "NPY_ARRAY_WRITEBACKIFCOPY") 플래그를 설정한 임시 사본을 만듭니다. 이렇게 하면 메서드가 올바르게 동작하는 출력 배열로 작업할 수 있으면서도, 함수가 완료될 때 [`PyArray_ResolveWritebackIfCopy`](../reference/c-api/array.md#c.PyArray_ResolveWritebackIfCopy "PyArray_ResolveWritebackIfCopy")가 호출되면 결과가 실제 출력 배열에 다시 복사됩니다. 마지막으로 (메서드에 제공된 axis 값에 따라) 올바른 [축](../glossary.md#term-axis)에 대해 루프를 돌도록 이터레이터를 설정하고, 설정 루틴은 실제 계산 루틴으로 돌아갑니다.

#### [`Reduce`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduce.html#numpy.ufunc.reduce "(numpyref에서)")

모든 ufunc 메서드는 적절한 축소가 일어나도록 입력 인수와 출력 인수를 조정한 같은 기반 1차원 계산 루프를 사용합니다. 예를 들어 [`reduce`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduce.html#numpy.ufunc.reduce "(numpyref에서)") 동작의 핵심은 출력과 두 번째 입력이 메모리의 같은 위치를 가리키고 둘 다 스텝 크기가 0인 상태로 1차원 루프가 호출된다는 것입니다. 첫 번째 입력은 선택한 축의 적절한 스트라이드를 스텝 크기로 하여 입력 배열을 가리킵니다. 이렇게 해서 수행되는 연산은 다음과 같습니다.

\begin{align*} o & = & i[0] \\ o & = & i[k]\textrm{<op>}o\quad k=1\ldots N \end{align*}

여기서 \(N+1\)은 입력 \(i\)의 요소 수이고, \(o\)는 출력이며, \(i[k]\)는 선택한 축을 따라 \(i\)의 \(k^{\textrm{th}}\) 번째 요소입니다. 이 기본 연산은 1차원보다 큰 배열에 대해 반복되므로, 선택한 축을 따라 모든 1차원 부분 배열에 대해 축소가 일어납니다. 선택한 차원을 제거한 이터레이터가 이 루프를 처리합니다.

버퍼링된 루프의 경우, 기반 루프는 (바이트 순서를 포함해) 올바른 데이터 타입의 정렬된 데이터를 기대하므로 루프 함수를 호출하기 전에 데이터를 복사하고 캐스팅하도록 주의해야 합니다. 버퍼링된 루프는 사용자가 지정한 `bufsize`보다 크지 않은 청크에 대해 루프 함수를 호출하기 전에 이 복사와 캐스팅을 처리해야 합니다.

#### [`Accumulate`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.accumulate.html#numpy.ufunc.accumulate "(numpyref에서)")

[`accumulate`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.accumulate.html#numpy.ufunc.accumulate "(numpyref에서)") 메서드는 출력과 두 번째 입력이 모두 출력을 가리킨다는 점에서 [`reduce`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduce.html#numpy.ufunc.reduce "(numpyref에서)") 메서드와 매우 비슷합니다. 차이는 두 번째 입력이 현재 출력 포인터보다 한 스트라이드 뒤의 메모리를 가리킨다는 것입니다. 따라서 수행되는 연산은 다음과 같습니다.

\begin{align*} o[0] & = & i[0] \\ o[k] & = & i[k]\textrm{<op>}o[k-1]\quad k=1\ldots N. \end{align*}

출력의 형상은 입력과 같으며, 선택한 축의 형상이 \(N+1\)일 때 각 1차원 루프는 \(N\)개의 요소에 대해 동작합니다. 여기서도 버퍼링된 루프는 기반 1차원 계산 루프를 호출하기 전에 데이터를 복사하고 캐스팅하도록 처리합니다.

#### [`Reduceat`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduceat.html#numpy.ufunc.reduceat "(numpyref에서)")

[`reduceat`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduceat.html#numpy.ufunc.reduceat "(numpyref에서)") 함수는 [`reduce`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduce.html#numpy.ufunc.reduce "(numpyref에서)")와 [`accumulate`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.accumulate.html#numpy.ufunc.accumulate "(numpyref에서)") 함수를 모두 일반화한 것입니다. 인덱스로 지정한 입력 배열의 범위에 대해 [`reduce`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduce.html#numpy.ufunc.reduce "(numpyref에서)")를 구현합니다. 루프 계산이 일어나기 전에 추가 인덱스 인수를 검사해, 모든 입력이 선택한 차원에서 입력 배열에 비해 너무 크지 않은지 확인합니다. 루프 구현은 [`reduce`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduce.html#numpy.ufunc.reduce "(numpyref에서)") 코드와 매우 비슷한 코드를 인덱스 입력의 요소 수만큼 반복해 처리합니다. 구체적으로, 기반 1차원 계산 루프에 전달되는 첫 번째 입력 포인터는 인덱스 배열이 나타내는 올바른 위치에서 입력 배열을 가리킵니다. 또한 기반 1차원 루프에 전달되는 출력 포인터와 두 번째 입력 포인터는 메모리의 같은 위치를 가리킵니다. 1차원 계산 루프의 크기는 현재 인덱스와 다음 인덱스의 차이로 고정됩니다(현재 인덱스가 마지막 인덱스이면 다음 인덱스는 선택한 차원의 배열 길이로 가정합니다). 이렇게 해서 1차원 루프가 지정된 인덱스에 대해 [`reduce`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduce.html#numpy.ufunc.reduce "(numpyref에서)")를 구현합니다.

정렬되지 않았거나 루프 데이터 타입이 입력이나 출력 데이터 타입과 일치하지 않는 경우는 버퍼링된 코드를 사용해 처리합니다. 이 코드에서는 기반 1차원 함수를 호출하기 전에 데이터를 임시 버퍼에 복사하고 필요하면 올바른 데이터 타입으로 캐스팅합니다. 임시 버퍼는 사용자가 설정할 수 있는 버퍼 크기 값보다 크지 않은 (요소) 크기로 만들어집니다. 따라서 루프는 버퍼 크기보다 크지 않은 청크로 전체 계산을 완료할 수 있을 만큼 기반 1차원 계산 루프를 여러 번 호출할 수 있도록 충분히 유연해야 합니다.
