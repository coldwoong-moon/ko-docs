<!-- 원문: https://numpy.org/doc/stable/reference/swig.interface-file.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.i: NumPy를 위한 SWIG 인터페이스 파일

## 소개

Simple Wrapper and Interface Generator(또는 [SWIG](https://www.swig.org))는 다양한 스크립트 언어와 인터페이스하기 위한 래퍼 코드를 생성하는 강력한 도구입니다. [SWIG](https://www.swig.org)는 헤더 파일을 파싱해 코드 프로토타입만으로 대상 언어에 대한 인터페이스를 만들 수 있습니다. 그러나 [SWIG](https://www.swig.org)가 전능한 것은 아닙니다. 예를 들어 다음 프로토타입만으로는:

```python
double rms(double* seq, int n);
```

`seq`가 정확히 무엇인지 알 수 없습니다. 제자리에서 변경할 단일 값일까요? 배열일까요, 그렇다면 길이는 얼마일까요? 입력 전용일까요? 출력 전용일까요? 입출력 겸용일까요? [SWIG](https://www.swig.org)는 이러한 세부 사항을 판단할 수 없으며 판단하려고 시도하지도 않습니다.

`rms`를 설계한 사람이 우리라면, 아마도 `seq`라는 `double` 값들로 된 길이 `n`의 입력 전용 배열을 받아 제곱평균제곱근(root mean square)을 반환하는 루틴으로 만들었을 것입니다. 그러나 [SWIG](https://www.swig.org)의 기본 동작은 컴파일은 되지만 C 루틴이 의도한 방식으로 스크립트 언어에서 사용하기가 거의 불가능한 래퍼 함수를 만드는 것입니다.

Python에서 동종 데이터의 연속적인(또는 기술적으로는 *스트라이드 방식의*) 블록을 다루는 선호되는 방법은, 다차원 데이터 배열에 대한 완전한 객체 지향 접근을 제공하는 NumPy를 사용하는 것입니다. 따라서 `rms` 함수에 대한 가장 논리적인 Python 인터페이스는 다음과 같을 것입니다(문서 문자열 포함):

```python
def rms(seq):
    """
    rms: return the root mean square of a sequence
    rms(numpy.ndarray) -> double
    rms(list) -> double
    rms(tuple) -> double
    """
```

여기서 `seq`는 `double` 값들로 된 NumPy 배열이고, 그 길이 `n`은 C 루틴에 전달되기 전에 내부적으로 `seq`에서 추출됩니다. 더 좋은 점은, NumPy가 임의의 Python 시퀀스로 배열을 구성하는 것을 지원하므로 `seq` 자체가 거의 임의의 시퀀스일 수 있다는 것입니다(각 요소를 `double`로 변환할 수 있기만 하면 됩니다). 이 경우 래퍼 코드는 데이터와 길이를 추출하기 전에 이를 내부적으로 NumPy 배열로 변환합니다.

[SWIG](https://www.swig.org)에서는 *타입맵(typemap)*이라는 메커니즘으로 이러한 종류의 변환을 정의할 수 있습니다. 이 문서는 위에서 설명한 유형의 배열 관련 변환을 비교적 간단하게 구현할 수 있도록 일련의 타입맵을 정의한 [SWIG](https://www.swig.org) 인터페이스 파일인 `numpy.i`를 사용하는 방법을 설명합니다. 예를 들어 위에서 정의한 `rms` 함수 프로토타입이 `rms.h`라는 헤더 파일에 있다고 가정해 봅시다. 위에서 논의한 Python 인터페이스를 얻으려면 [SWIG](https://www.swig.org) 인터페이스 파일에 다음 내용이 필요합니다:

```python
%{
#define SWIG_FILE_WITH_INIT
#include "rms.h"
%}

%include "numpy.i"

%init %{
import_array();
%}

%apply (double* IN_ARRAY1, int DIM1) {(double* seq, int n)};
%include "rms.h"
```

타입맵은 하나 이상의 함수 인수 목록을 키로 삼으며, 타입만으로 또는 타입과 이름으로 일치시킵니다. 이러한 목록을 *시그니처*라고 부르겠습니다. `numpy.i`가 정의하는 많은 타입맵 중 하나가 위에서 사용되었으며, 그 시그니처는 `(double* IN_ARRAY1, int DIM1)`입니다. 인수 이름은 `double*` 인수가 1차원 입력 배열이고 `int`가 그 차원의 크기를 나타낸다는 것을 암시하도록 지어졌습니다. 이것이 정확히 `rms` 프로토타입의 패턴입니다.

래핑할 실제 프로토타입의 인수 이름이 `IN_ARRAY1`과 `DIM1`인 경우는 거의 없을 것입니다. [SWIG](https://www.swig.org) `%apply` 지시문을 사용해 `double` 타입의 1차원 입력 배열용 타입맵을 `rms`가 사용하는 실제 프로토타입에 적용합니다. 따라서 `numpy.i`를 효과적으로 사용하려면 어떤 타입맵을 사용할 수 있고 그것이 무엇을 하는지 알아야 합니다.

위의 [SWIG](https://www.swig.org) 지시문을 포함하는 [SWIG](https://www.swig.org) 인터페이스 파일은 다음과 비슷한 래퍼 코드를 생성합니다:

```python
 1 PyObject *_wrap_rms(PyObject *args) {
 2   PyObject *resultobj = 0;
 3   double *arg1 = (double *) 0 ;
 4   int arg2 ;
 5   double result;
 6   PyArrayObject *array1 = NULL ;
 7   int is_new_object1 = 0 ;
 8   PyObject * obj0 = 0 ;
 9
10   if (!PyArg_ParseTuple(args,(char *)"O:rms",&obj0)) SWIG_fail;
11   {
12     array1 = obj_to_array_contiguous_allow_conversion(
13                  obj0, NPY_DOUBLE, &is_new_object1);
14     npy_intp size[1] = {
15       -1
16     };
17     if (!array1 || !require_dimensions(array1, 1) ||
18         !require_size(array1, size, 1)) SWIG_fail;
19     arg1 = (double*) array1->data;
20     arg2 = (int) array1->dimensions[0];
21   }
22   result = (double)rms(arg1,arg2);
23   resultobj = SWIG_From_double((double)(result));
24   {
25     if (is_new_object1 && array1) Py_DECREF(array1);
26   }
27   return resultobj;
28 fail:
29   {
30     if (is_new_object1 && array1) Py_DECREF(array1);
31   }
32   return NULL;
33 }
```

`numpy.i`의 타입맵이 담당하는 코드 줄은 12–20, 25, 30번입니다. 10번 줄은 `rms` 함수에 대한 입력을 파싱합니다. 형식 문자열 `"O:rms"`에서, 인수 목록이 단일 Python 객체(콜론 앞의 `O`로 지정)로 예상되며 그 포인터가 `obj0`에 저장된다는 것을 알 수 있습니다. `numpy.i`가 제공하는 여러 함수가 호출되어 일반 Python 객체에서 NumPy 배열로의 (가능한) 변환을 수행하고 검사합니다. 이 함수들은 [헬퍼 함수](#helper-functions) 절에서 설명하지만, 이름만으로도 의미를 알 수 있기를 바랍니다. 12번 줄에서는 `obj0`을 사용해 NumPy 배열을 구성합니다. 17번 줄에서는 결과가 유효한지, 즉 null이 아니고 임의 길이의 단일 차원을 가지는지 확인합니다. 이 상태가 검증되면 19번 줄과 20번 줄에서 데이터 버퍼와 길이를 추출해 22번 줄에서 기반 C 함수를 호출할 수 있게 합니다. 25번 줄은 더 이상 필요하지 않은 새 배열을 생성한 경우의 메모리 관리를 수행합니다.

이 코드에는 상당한 양의 오류 처리가 있습니다. `SWIG_fail`은 28번 줄의 레이블을 가리키는 `goto fail`의 매크로입니다. 사용자가 잘못된 수의 인수를 제공하면 10번 줄에서 포착됩니다. NumPy 배열의 구성이 실패하거나 차원 수가 잘못된 배열이 만들어지면 이러한 오류는 17번 줄에서 포착됩니다. 마지막으로, 오류가 감지되더라도 30번 줄에서 메모리가 올바르게 관리됩니다.

C 함수 시그니처의 순서가 다음과 같이 달랐다면:

```python
double rms(int n, double* seq);
```

[SWIG](https://www.swig.org)는 위의 타입맵 시그니처를 `rms`의 인수 목록과 일치시키지 못합니다. 다행히 `numpy.i`에는 데이터 포인터가 마지막에 오는 타입맵 집합이 있습니다:

```python
%apply (int DIM1, double* IN_ARRAY1) {(int n, double* seq)};
```

이것은 단지 위에서 생성된 코드의 3번 줄과 4번 줄에 있는 `arg1`과 `arg2`의 정의, 그리고 19번 줄과 20번 줄에 있는 대입을 맞바꾸는 효과가 있습니다.

## numpy.i 사용하기

`numpy.i` 파일은 현재 `numpy` 설치 디렉터리 아래의 `tools/swig` 하위 디렉터리에 있습니다. 일반적으로 이 파일을 래퍼를 개발하는 디렉터리로 복사해 사용합니다.

단일 [SWIG](https://www.swig.org) 인터페이스 파일만 사용하는 간단한 모듈에는 다음 내용이 포함되어야 합니다:

```python
%{
#define SWIG_FILE_WITH_INIT
%}
%include "numpy.i"
%init %{
import_array();
%}
```

컴파일된 Python 모듈 안에서 `import_array()`는 한 번만 호출되어야 합니다. 이 호출은 직접 작성해 모듈에 링크한 C/C++ 파일에 있을 수 있습니다. 그런 경우에는 어떤 인터페이스 파일도 `#define SWIG_FILE_WITH_INIT`을 하거나 `import_array()`를 호출해서는 안 됩니다. 또는 이 초기화 호출이, 위와 같은 `%init` 블록이 있는 인터페이스 파일에서 [SWIG](https://www.swig.org)가 생성한 래퍼 파일에 있을 수 있습니다. 그런 경우 [SWIG](https://www.swig.org) 인터페이스 파일이 둘 이상이면 하나의 인터페이스 파일만 `#define SWIG_FILE_WITH_INIT`을 하고 `import_array()`를 호출해야 합니다.

## 사용 가능한 타입맵

`numpy.i`가 서로 다른 데이터 타입(예: `double`과 `int`)의 배열과 서로 다른 타입(예: `int`나 `long`)의 차원에 대해 제공하는 타입맵 지시문은 C 타입과 NumPy 타입 지정을 제외하면 서로 동일합니다. 따라서 타입맵은 (보통은 드러나지 않게) 다음 매크로를 통해 구현됩니다:

```python
%numpy_typemaps(DATA_TYPE, DATA_TYPECODE, DIM_TYPE)
```

이 매크로는 적절한 `(DATA_TYPE, DATA_TYPECODE, DIM_TYPE)` 세 값의 조합에 대해 호출할 수 있습니다. 예를 들면 다음과 같습니다:

```python
%numpy_typemaps(double, NPY_DOUBLE, int)
%numpy_typemaps(int,    NPY_INT   , int)
```

`numpy.i` 인터페이스 파일은 `%numpy_typemaps` 매크로를 사용해 다음 C 데이터 타입과 `int` 차원 타입에 대한 타입맵을 구현합니다.

- `signed char`
- `unsigned char`
- `short`
- `unsigned short`
- `int`
- `unsigned int`
- `long`
- `unsigned long`
- `long long`
- `unsigned long long`
- `float`
- `double`

이어지는 설명에서는 위에 나열한 C 데이터 타입 중 어느 것이든 될 수 있는 일반적인 `DATA_TYPE`과, 여러 정수 타입 중 하나여야 하는 `DIM_TYPE`을 사용합니다.

타입맵 시그니처는 대체로 버퍼 포인터에 주어진 이름으로 구별됩니다. `FARRAY`가 있는 이름은 Fortran 순서 배열용이고, `ARRAY`가 있는 이름은 C 순서 배열(또는 1차원 배열)용입니다.

### 입력 배열

입력 배열은 루틴에 전달되지만 제자리에서 변경되거나 사용자에게 반환되지 않는 데이터 배열로 정의됩니다. 따라서 Python 입력 배열은 요청된 타입의 배열로 변환할 수 있는 거의 모든 Python 시퀀스(예: 리스트)가 될 수 있습니다. 입력 배열 시그니처는 다음과 같습니다

1D:

- `(   DATA_TYPE IN_ARRAY1[ANY] )`
- `(   DATA_TYPE* IN_ARRAY1, int DIM1 )`
- `(   int DIM1, DATA_TYPE* IN_ARRAY1 )`

2D:

- `(   DATA_TYPE IN_ARRAY2[ANY][ANY] )`
- `(   DATA_TYPE* IN_ARRAY2, int DIM1, int DIM2 )`
- `(   int DIM1, int DIM2, DATA_TYPE* IN_ARRAY2 )`
- `(   DATA_TYPE* IN_FARRAY2, int DIM1, int DIM2 )`
- `(   int DIM1, int DIM2, DATA_TYPE* IN_FARRAY2 )`

3D:

- `(   DATA_TYPE IN_ARRAY3[ANY][ANY][ANY] )`
- `(   DATA_TYPE* IN_ARRAY3, int DIM1, int DIM2, int DIM3 )`
- `(   int DIM1, int DIM2, int DIM3, DATA_TYPE* IN_ARRAY3 )`
- `(   DATA_TYPE* IN_FARRAY3, int DIM1, int DIM2, int DIM3 )`
- `(   int DIM1, int DIM2, int DIM3, DATA_TYPE* IN_FARRAY3 )`

4D:

- `(DATA_TYPE IN_ARRAY4[ANY][ANY][ANY][ANY])`
- `(DATA_TYPE* IN_ARRAY4, DIM_TYPE DIM1, DIM_TYPE DIM2, DIM_TYPE DIM3, DIM_TYPE DIM4)`
- `(DIM_TYPE DIM1, DIM_TYPE DIM2, DIM_TYPE DIM3, , DIM_TYPE DIM4, DATA_TYPE* IN_ARRAY4)`
- `(DATA_TYPE* IN_FARRAY4, DIM_TYPE DIM1, DIM_TYPE DIM2, DIM_TYPE DIM3, DIM_TYPE DIM4)`
- `(DIM_TYPE DIM1, DIM_TYPE DIM2, DIM_TYPE DIM3, DIM_TYPE DIM4, DATA_TYPE* IN_FARRAY4)`

목록의 첫 번째 시그니처 `( DATA_TYPE IN_ARRAY[ANY] )`는 차원이 하드코딩된 1차원 배열용입니다. 마찬가지로 `( DATA_TYPE IN_ARRAY2[ANY][ANY] )`는 차원이 하드코딩된 2차원 배열용이며, 3차원도 비슷합니다.

### 제자리 배열

제자리(in-place) 배열은 제자리에서 수정되는 배열로 정의됩니다. 입력 값은 사용될 수도 있고 사용되지 않을 수도 있지만, 함수가 반환될 때의 값은 의미가 있습니다. 따라서 제공되는 Python 인수는 필요한 타입의 NumPy 배열이어야 합니다. 제자리 배열 시그니처는 다음과 같습니다

1D:

- `(   DATA_TYPE INPLACE_ARRAY1[ANY] )`
- `(   DATA_TYPE* INPLACE_ARRAY1, int DIM1 )`
- `(   int DIM1, DATA_TYPE* INPLACE_ARRAY1 )`

2D:

- `(   DATA_TYPE INPLACE_ARRAY2[ANY][ANY] )`
- `(   DATA_TYPE* INPLACE_ARRAY2, int DIM1, int DIM2 )`
- `(   int DIM1, int DIM2, DATA_TYPE* INPLACE_ARRAY2 )`
- `(   DATA_TYPE* INPLACE_FARRAY2, int DIM1, int DIM2 )`
- `(   int DIM1, int DIM2, DATA_TYPE* INPLACE_FARRAY2 )`

3D:

- `(   DATA_TYPE INPLACE_ARRAY3[ANY][ANY][ANY] )`
- `(   DATA_TYPE* INPLACE_ARRAY3, int DIM1, int DIM2, int DIM3 )`
- `(   int DIM1, int DIM2, int DIM3, DATA_TYPE* INPLACE_ARRAY3 )`
- `(   DATA_TYPE* INPLACE_FARRAY3, int DIM1, int DIM2, int DIM3 )`
- `(   int DIM1, int DIM2, int DIM3, DATA_TYPE* INPLACE_FARRAY3 )`

4D:

- `(DATA_TYPE INPLACE_ARRAY4[ANY][ANY][ANY][ANY])`
- `(DATA_TYPE* INPLACE_ARRAY4, DIM_TYPE DIM1, DIM_TYPE DIM2, DIM_TYPE DIM3, DIM_TYPE DIM4)`
- `(DIM_TYPE DIM1, DIM_TYPE DIM2, DIM_TYPE DIM3, , DIM_TYPE DIM4, DATA_TYPE* INPLACE_ARRAY4)`
- `(DATA_TYPE* INPLACE_FARRAY4, DIM_TYPE DIM1, DIM_TYPE DIM2, DIM_TYPE DIM3, DIM_TYPE DIM4)`
- `(DIM_TYPE DIM1, DIM_TYPE DIM2, DIM_TYPE DIM3, DIM_TYPE DIM4, DATA_TYPE* INPLACE_FARRAY4)`

이 타입맵들은 이제 `INPLACE_ARRAY` 인수가 네이티브 바이트 순서를 사용하는지 확인합니다. 그렇지 않으면 예외가 발생합니다.

차원 수와 관계없이 각 요소를 수정하거나 처리하려는 상황을 위한 “flat” 제자리 배열도 있습니다. 한 가지 예는 1차원이든 2차원이든 무엇이든 배열의 각 요소를 제자리에서 양자화하는 “quantization” 함수입니다. 이 형태는 연속성을 검사하지만 C 순서와 Fortran 순서를 모두 허용합니다.

ND(N차원):

- `(DATA_TYPE* INPLACE_ARRAY_FLAT, DIM_TYPE DIM_FLAT)`

### Argout 배열

Argout 배열은 C에서는 입력 인수에 나타나지만 실제로는 출력 배열인 배열입니다. 이 패턴은 출력 변수가 둘 이상이어서 단일 반환 인수로는 충분하지 않을 때 자주 나타납니다. Python에서 여러 인수를 반환하는 관례적인 방법은 이를 시퀀스(튜플, 리스트 등)로 묶어 그 시퀀스를 반환하는 것입니다. argout 타입맵이 하는 일이 바로 이것입니다. 이러한 argout 타입맵을 사용하는 래핑된 함수의 반환 인수가 둘 이상이면, Python 버전에 따라 튜플이나 리스트로 묶입니다. Python 사용자는 이 배열을 전달하지 않으며, 배열은 그저 반환됩니다. 차원이 지정되는 경우에는 Python 사용자가 그 차원을 인수로 제공해야 합니다. argout 시그니처는 다음과 같습니다

1D:

- `(   DATA_TYPE ARGOUT_ARRAY1[ANY] )`
- `(   DATA_TYPE* ARGOUT_ARRAY1, int DIM1 )`
- `(   int DIM1, DATA_TYPE* ARGOUT_ARRAY1 )`

2D:

- `(   DATA_TYPE ARGOUT_ARRAY2[ANY][ANY] )`

3D:

- `(   DATA_TYPE ARGOUT_ARRAY3[ANY][ANY][ANY] )`

4D:

- `(   DATA_TYPE ARGOUT_ARRAY4[ANY][ANY][ANY][ANY] )`

이것은 일반적으로 C/C++에서라면 힙에 배열을 할당하고 함수를 호출해 배열의 값을 채우는 상황에서 사용됩니다. Python에서는 배열이 자동으로 할당되어 새 배열 객체로 반환됩니다.

`DATA_TYPE*` argout 타입맵은 1차원에서는 지원하지만 2차원이나 3차원에서는 지원하지 않습니다. 이것은 [SWIG](https://www.swig.org) 타입맵 구문의 특이한 점 때문이며 피할 수 없습니다. 이러한 종류의 1차원 타입맵에서는 Python 함수가 `DIM1`을 나타내는 단일 인수를 받는다는 점에 유의하세요.

### Argout 뷰 배열

Argoutview 배열은 C 코드가 내부 데이터의 뷰를 제공하고 사용자가 메모리를 할당할 필요가 없는 경우에 사용합니다. 이것은 위험할 수 있습니다. C 코드의 내부 데이터가 이를 감싸는 NumPy 배열의 전체 수명 동안 계속 존재한다고 보장할 방법이 거의 없습니다. 사용자가 NumPy 배열을 파괴하기 전에 데이터의 뷰를 제공하는 객체를 파괴하면, 그 배열을 사용할 때 잘못된 메모리 참조나 세그멘테이션 오류가 발생할 수 있습니다. 그럼에도 불구하고 큰 데이터 세트를 다룰 때는 다른 선택지가 아예 없는 상황이 있습니다.

argoutview 배열을 위해 래핑할 C 코드의 특징은 포인터입니다. 즉 차원에 대한 포인터와 데이터에 대한 이중 포인터를 사용해 이 값들을 사용자에게 돌려줄 수 있게 합니다. 따라서 argoutview 타입맵 시그니처는 다음과 같습니다

1D:

- `( DATA_TYPE** ARGOUTVIEW_ARRAY1, DIM_TYPE* DIM1 )`
- `( DIM_TYPE* DIM1, DATA_TYPE** ARGOUTVIEW_ARRAY1 )`

2D:

- `( DATA_TYPE** ARGOUTVIEW_ARRAY2, DIM_TYPE* DIM1, DIM_TYPE* DIM2 )`
- `( DIM_TYPE* DIM1, DIM_TYPE* DIM2, DATA_TYPE** ARGOUTVIEW_ARRAY2 )`
- `( DATA_TYPE** ARGOUTVIEW_FARRAY2, DIM_TYPE* DIM1, DIM_TYPE* DIM2 )`
- `( DIM_TYPE* DIM1, DIM_TYPE* DIM2, DATA_TYPE** ARGOUTVIEW_FARRAY2 )`

3D:

- `( DATA_TYPE** ARGOUTVIEW_ARRAY3, DIM_TYPE* DIM1, DIM_TYPE* DIM2, DIM_TYPE* DIM3)`
- `( DIM_TYPE* DIM1, DIM_TYPE* DIM2, DIM_TYPE* DIM3, DATA_TYPE** ARGOUTVIEW_ARRAY3)`
- `( DATA_TYPE** ARGOUTVIEW_FARRAY3, DIM_TYPE* DIM1, DIM_TYPE* DIM2, DIM_TYPE* DIM3)`
- `( DIM_TYPE* DIM1, DIM_TYPE* DIM2, DIM_TYPE* DIM3, DATA_TYPE** ARGOUTVIEW_FARRAY3)`

4D:

- `(DATA_TYPE** ARGOUTVIEW_ARRAY4, DIM_TYPE* DIM1, DIM_TYPE* DIM2, DIM_TYPE* DIM3, DIM_TYPE* DIM4)`
- `(DIM_TYPE* DIM1, DIM_TYPE* DIM2, DIM_TYPE* DIM3, DIM_TYPE* DIM4, DATA_TYPE** ARGOUTVIEW_ARRAY4)`
- `(DATA_TYPE** ARGOUTVIEW_FARRAY4, DIM_TYPE* DIM1, DIM_TYPE* DIM2, DIM_TYPE* DIM3, DIM_TYPE* DIM4)`
- `(DIM_TYPE* DIM1, DIM_TYPE* DIM2, DIM_TYPE* DIM3, DIM_TYPE* DIM4, DATA_TYPE** ARGOUTVIEW_FARRAY4)`

차원이 하드코딩된 배열은 지원되지 않습니다. 이러한 배열은 이 타입맵의 이중 포인터 시그니처를 따를 수 없습니다.

### 메모리 관리 Argout 뷰 배열

`numpy.i`에 최근 추가된 것으로, 관리되는 메모리에 대한 뷰를 가진 argout 배열을 허용하는 타입맵이 있습니다.

1D:

- `(DATA_TYPE** ARGOUTVIEWM_ARRAY1, DIM_TYPE* DIM1)`
- `(DIM_TYPE* DIM1, DATA_TYPE** ARGOUTVIEWM_ARRAY1)`

2D:

- `(DATA_TYPE** ARGOUTVIEWM_ARRAY2, DIM_TYPE* DIM1, DIM_TYPE* DIM2)`
- `(DIM_TYPE* DIM1, DIM_TYPE* DIM2, DATA_TYPE** ARGOUTVIEWM_ARRAY2)`
- `(DATA_TYPE** ARGOUTVIEWM_FARRAY2, DIM_TYPE* DIM1, DIM_TYPE* DIM2)`
- `(DIM_TYPE* DIM1, DIM_TYPE* DIM2, DATA_TYPE** ARGOUTVIEWM_FARRAY2)`

3D:

- `(DATA_TYPE** ARGOUTVIEWM_ARRAY3, DIM_TYPE* DIM1, DIM_TYPE* DIM2, DIM_TYPE* DIM3)`
- `(DIM_TYPE* DIM1, DIM_TYPE* DIM2, DIM_TYPE* DIM3, DATA_TYPE** ARGOUTVIEWM_ARRAY3)`
- `(DATA_TYPE** ARGOUTVIEWM_FARRAY3, DIM_TYPE* DIM1, DIM_TYPE* DIM2, DIM_TYPE* DIM3)`
- `(DIM_TYPE* DIM1, DIM_TYPE* DIM2, DIM_TYPE* DIM3, DATA_TYPE** ARGOUTVIEWM_FARRAY3)`

4D:

- `(DATA_TYPE** ARGOUTVIEWM_ARRAY4, DIM_TYPE* DIM1, DIM_TYPE* DIM2, DIM_TYPE* DIM3, DIM_TYPE* DIM4)`
- `(DIM_TYPE* DIM1, DIM_TYPE* DIM2, DIM_TYPE* DIM3, DIM_TYPE* DIM4, DATA_TYPE** ARGOUTVIEWM_ARRAY4)`
- `(DATA_TYPE** ARGOUTVIEWM_FARRAY4, DIM_TYPE* DIM1, DIM_TYPE* DIM2, DIM_TYPE* DIM3, DIM_TYPE* DIM4)`
- `(DIM_TYPE* DIM1, DIM_TYPE* DIM2, DIM_TYPE* DIM3, DIM_TYPE* DIM4, DATA_TYPE** ARGOUTVIEWM_FARRAY4)`

### 출력 배열

`numpy.i` 인터페이스 파일은 여러 가지 이유로 출력 배열에 대한 타입맵을 지원하지 않습니다. 첫째, C/C++ 반환 인수는 단일 값으로 제한됩니다. 이 때문에 일반적인 방법으로 차원 정보를 얻을 수 없습니다. 둘째, 길이가 하드코딩된 배열은 반환 인수로 허용되지 않습니다. 다시 말해 다음은:

```python
double[3] newVector(double x, double y, double z);
```

올바른 C/C++ 구문이 아닙니다. 따라서 다음 형태의 타입맵은 제공할 수 없습니다:

```python
%typemap(out) (TYPE[ANY]);
```

함수나 메서드가 배열에 대한 포인터를 반환하는 상황을 만나면, 가장 좋은 방법은 래핑할 함수의 자체 버전을 작성하는 것입니다. 클래스 메서드의 경우에는 `%extend`를, 함수의 경우에는 `%ignore`와 `%rename`을 사용합니다.

### 그 밖의 일반적인 타입: bool

C++ 타입 `bool`은 [사용 가능한 타입맵](#available-typemaps) 절의 목록에서 지원되지 않습니다. NumPy bool은 1바이트이지만 C++ `bool`은 4바이트입니다(적어도 제 시스템에서는 그렇습니다). 따라서 다음은:

```python
%numpy_typemaps(bool, NPY_BOOL, int)
```

잘못된 데이터 길이를 참조하는 코드를 생성하는 타입맵을 만들어 냅니다. 다음과 같은 매크로 확장을 구현하면:

```python
%numpy_typemaps(bool, NPY_UINT, int)
```

데이터 길이 문제를 해결할 수 있으며, [입력 배열](#input-arrays)는 잘 동작하지만 [제자리 배열](#in-place-arrays)는 타입 검사에 실패할 수 있습니다.

### 그 밖의 일반적인 타입: complex

복소수 부동소수점 타입에 대한 타입맵 변환도 자동으로 지원되지 않습니다. Python과 NumPy는 네이티브 복소수 타입이 없는 C로 작성되었기 때문입니다. Python과 NumPy는 모두 복소수 변수를 위한 자체 `struct` 정의(본질적으로 동등함)를 구현합니다:

```python
/* Python */
typedef struct {double real; double imag;} Py_complex;

/* NumPy */
typedef struct {float  real, imag;} npy_cfloat;
typedef struct {double real, imag;} npy_cdouble;
```

다음과 같이 구현할 수도 있었습니다:

```python
%numpy_typemaps(Py_complex , NPY_CDOUBLE, int)
%numpy_typemaps(npy_cfloat , NPY_CFLOAT , int)
%numpy_typemaps(npy_cdouble, NPY_CDOUBLE, int)
```

이렇게 했다면 `Py_complex`, `npy_cfloat`, `npy_cdouble` 타입의 배열에 대한 자동 타입 변환이 제공되었을 것입니다. 그러나 사람들이 [SWIG](https://www.swig.org)로 Python 인터페이스를 생성하려는 독립적인(Python도 NumPy도 아닌) 응용 코드가 이러한 정의까지 복소수 타입에 사용할 가능성은 낮아 보였습니다. 그런 응용 코드는 자체 복소수 타입을 정의하거나, C++의 경우 `std::complex`를 사용할 가능성이 더 높습니다. 이러한 데이터 구조가 Python과 NumPy의 복소수 타입과 호환된다고 가정하면, 위와 같은 `%numpy_typemap` 확장(첫 번째 인수를 사용자의 복소수 타입으로 대체)이 동작해야 합니다.

## NumPy 배열 스칼라와 SWIG

[SWIG](https://www.swig.org)에는 숫자 타입에 대한 정교한 타입 검사가 있습니다. 예를 들어 C/C++ 루틴이 정수를 입력으로 기대하면, [SWIG](https://www.swig.org)가 생성한 코드는 Python 정수와 Python long 정수를 모두 검사하고, 제공된 Python 정수가 너무 커서 C 정수로 캐스팅할 수 없으면 오버플로 오류를 발생시킵니다. Python 코드에 NumPy 스칼라 배열을 도입하면, NumPy 배열에서 정수를 추출해 `int`를 기대하는 [SWIG](https://www.swig.org) 래핑 C/C++ 함수에 전달하려고 할 수 있지만, [SWIG](https://www.swig.org) 타입 검사는 NumPy 배열 스칼라를 정수로 인식하지 못합니다. (사실 이것이 동작하는 경우도 많습니다. 사용 중인 정수 타입을 NumPy가 사용 중인 플랫폼의 Python 정수 타입에서 상속받은 것으로 인식하는지에 달려 있습니다. 이 때문에 32비트 머신에서 동작하는 코드가 64비트 머신에서는 실패하는 경우가 있습니다.)

다음과 같은 Python 오류가 발생하고:

```python
TypeError: in method 'MyClass_MyMethod', argument 2 of type 'int'
```

전달하는 인수가 NumPy 배열에서 추출한 정수라면 바로 이 문제를 만난 것입니다. 해결책은 표준 정수 타입 외에 NumPy 배열 스칼라도 받아들이도록 [SWIG](https://www.swig.org) 타입 변환 시스템을 수정하는 것입니다. 다행히 이 기능은 이미 제공되어 있습니다. 다음 파일을:

```python
pyfragments.swg
```

프로젝트의 작업 빌드 디렉터리에 복사하기만 하면 이 문제가 해결됩니다. 이렇게 하면 Python 인터페이스의 기능이 늘어나기만 하므로 어쨌든 이렇게 하는 것이 좋습니다.

### 왜 두 번째 파일이 있나요?

[SWIG](https://www.swig.org) 타입 검사 및 변환 시스템은 C 매크로, [SWIG](https://www.swig.org) 매크로, [SWIG](https://www.swig.org) 타입맵, [SWIG](https://www.swig.org) 프래그먼트(fragment)의 복잡한 조합입니다. 프래그먼트는 필요하면 래퍼 파일에 코드를 삽입하고 필요하지 않으면 삽입하지 않는, 조건부 코드 삽입 방법입니다. 여러 타입맵에 같은 프래그먼트가 필요하면 그 프래그먼트는 래퍼 코드에 한 번만 삽입됩니다.

Python 정수를 C `long`으로 변환하는 프래그먼트가 있습니다. 그리고 `long` 프래그먼트에 정의된 루틴을 호출해 Python 정수를 C `int`로 변환하는 다른 프래그먼트가 있습니다. `long` 프래그먼트의 정의를 변경하면 여기서 원하는 변경을 할 수 있습니다. [SWIG](https://www.swig.org)는 “선착순” 방식으로 프래그먼트의 활성 정의를 결정합니다. 즉 [SWIG](https://www.swig.org)가 내부적으로 정의하기 전에 `long` 변환용 프래그먼트를 먼저 정의해야 합니다. [SWIG](https://www.swig.org)에서는 프래그먼트 정의를 `pyfragments.swg` 파일에 넣으면 이렇게 할 수 있습니다. 새 프래그먼트 정의를 `numpy.i`에 넣으면 무시됩니다.

## 헬퍼 함수

`numpy.i` 파일에는 타입맵을 만들기 위해 내부적으로 사용하는 여러 매크로와 루틴이 들어 있습니다. 하지만 이 함수들은 인터페이스 파일의 다른 곳에서도 유용할 수 있습니다. 이 매크로와 루틴은 이전 절에서 간략히 설명한 프래그먼트로 구현되어 있습니다. 다음 매크로나 함수를 하나 이상 사용하려고 하는데 컴파일러가 해당 심볼을 인식하지 못한다고 하면, 다음을 사용해:

```python
%fragment("NumPy_Fragments");
```

[SWIG](https://www.swig.org) 인터페이스 파일에서 이 프래그먼트들이 코드에 나타나도록 강제해야 합니다.

### 매크로

**is_array(a)**
  `a`가 `NULL`이 아니고 `PyArrayObject*`로 캐스팅할 수 있으면 참으로 평가됩니다.

**array_type(a)**
  `a`를 `PyArrayObject*`로 캐스팅할 수 있다고 가정하고, `a`의 정수 데이터 타입 코드로 평가됩니다.

**array_numdims(a)**
  `a`를 `PyArrayObject*`로 캐스팅할 수 있다고 가정하고, `a`의 정수 차원 수로 평가됩니다.

**array_dimensions(a)**
  `a`를 `PyArrayObject*`로 캐스팅할 수 있다고 가정하고, `a`의 모든 차원의 길이를 담은 `npy_intp` 타입의 길이 `array_numdims(a)` 배열로 평가됩니다.

**array_size(a,i)**
  `a`를 `PyArrayObject*`로 캐스팅할 수 있다고 가정하고, `a`의 `i`번째 차원 크기로 평가됩니다.

**array_strides(a)**
  `a`를 `PyArrayObject*`로 캐스팅할 수 있다고 가정하고, `a`의 모든 차원의 스트라이드를 담은 `npy_intp` 타입의 길이 `array_numdims(a)` 배열로 평가됩니다. 스트라이드는 한 요소와 같은 축에서 바로 이웃한 요소 사이의 바이트 단위 거리입니다.

**array_stride(a,i)**
  `a`를 `PyArrayObject*`로 캐스팅할 수 있다고 가정하고, `a`의 `i`번째 스트라이드로 평가됩니다.

**array_data(a)**
  `a`를 `PyArrayObject*`로 캐스팅할 수 있다고 가정하고, `a`의 데이터 버퍼를 가리키는 `void*` 타입의 포인터로 평가됩니다.

**array_descr(a)**
  `a`를 `PyArrayObject*`로 캐스팅할 수 있다고 가정하고, `a`의 dtype 프로퍼티(`PyArray_Descr*`)에 대한 빌린 참조(borrowed reference)를 반환합니다.

**array_flags(a)**
  `a`를 `PyArrayObject*`로 캐스팅할 수 있다고 가정하고, `a`의 플래그를 나타내는 정수를 반환합니다.

**array_enableflags(a,f)**
  `a`를 `PyArrayObject*`로 캐스팅할 수 있다고 가정하고, `a`에서 `f`가 나타내는 플래그를 설정합니다.

**array_is_contiguous(a)**
  `a`가 연속 배열이면 참으로 평가됩니다. `(PyArray_ISCONTIGUOUS(a))`와 동등합니다.

**array_is_native(a)**
  `a`의 데이터 버퍼가 네이티브 바이트 순서를 사용하면 참으로 평가됩니다. `(PyArray_ISNOTSWAPPED(a))`와 동등합니다.

**array_is_fortran(a)**
  `a`가 FORTRAN 순서이면 참으로 평가됩니다.

### 루틴

**pytype_string()**
  반환 타입: `const char*`

  인수:

  - `PyObject* py_obj`, 일반 Python 객체입니다.

  `py_obj`의 타입을 설명하는 문자열을 반환합니다.

**typecode_string()**
  반환 타입: `const char*`

  인수:

  - `int typecode`, NumPy 정수 타입 코드입니다.

  NumPy `typecode`에 해당하는 타입을 설명하는 문자열을 반환합니다.

**type_match()**
  반환 타입: `int`

  인수:

  - `int actual_type`, NumPy 배열의 NumPy 타입 코드입니다.
  - `int desired_type`, 원하는 NumPy 타입 코드입니다.

  `actual_type`이 `desired_type`과 호환되는지 확인합니다. 예를 들어 character와 byte 타입, 또는 int와 long 타입이 일치하는 것을 허용합니다. 이제 `PyArray_EquivTypenums()`와 동등합니다.

**obj_to_array_no_conversion()**
  반환 타입: `PyArrayObject*`

  인수:

  - `PyObject* input`, 일반 Python 객체입니다.
  - `int typecode`, 원하는 NumPy 타입 코드입니다.

  적법하면 `input`을 `PyArrayObject*`로 캐스팅하고, 타입이 `typecode`인지 확인합니다. `input`을 캐스팅할 수 없거나 `typecode`가 잘못되었으면 Python 오류를 설정하고 `NULL`을 반환합니다.

**obj_to_array_allow_conversion()**
  반환 타입: `PyArrayObject*`

  인수:

  - `PyObject* input`, 일반 Python 객체입니다.
  - `int typecode`, 결과 배열의 원하는 NumPy 타입 코드입니다.
  - `int* is_new_object`, 변환이 수행되지 않았으면 0, 그렇지 않으면 1을 반환합니다.

  `input`을 주어진 `typecode`의 NumPy 배열로 변환합니다. 성공하면 올바른 타입의 유효한 `PyArrayObject*`를 반환합니다. 실패하면 Python 오류 문자열이 설정되고 루틴은 `NULL`을 반환합니다.

**make_contiguous()**
  반환 타입: `PyArrayObject*`

  인수:

  - `PyArrayObject* ary`, NumPy 배열입니다.
  - `int* is_new_object`, 변환이 수행되지 않았으면 0, 그렇지 않으면 1을 반환합니다.
  - `int min_dims`, 허용되는 최소 차원 수입니다.
  - `int max_dims`, 허용되는 최대 차원 수입니다.

  `ary`가 연속적인지 확인합니다. 그렇다면 입력 포인터를 반환하고 새 객체가 아니라고 표시합니다. 연속적이지 않으면 원본 데이터를 사용해 새 `PyArrayObject*`를 생성하고, 새 객체라고 표시한 뒤 그 포인터를 반환합니다.

**make_fortran()**
  반환 타입: `PyArrayObject*`

  인수

  - `PyArrayObject* ary`, NumPy 배열입니다.
  - `int* is_new_object`, 변환이 수행되지 않았으면 0, 그렇지 않으면 1을 반환합니다.

  `ary`가 Fortran 연속인지 확인합니다. 그렇다면 입력 포인터를 반환하고 새 객체가 아니라고 표시합니다. Fortran 연속이 아니면 원본 데이터를 사용해 새 `PyArrayObject*`를 생성하고, 새 객체라고 표시한 뒤 그 포인터를 반환합니다.

**obj_to_array_contiguous_allow_conversion()**
  반환 타입: `PyArrayObject*`

  인수:

  - `PyObject* input`, 일반 Python 객체입니다.
  - `int typecode`, 결과 배열의 원하는 NumPy 타입 코드입니다.
  - `int* is_new_object`, 변환이 수행되지 않았으면 0, 그렇지 않으면 1을 반환합니다.

  `input`을 지정한 타입의 연속 `PyArrayObject*`로 변환합니다. 입력 객체가 연속 `PyArrayObject*`가 아니면 새 객체가 생성되고 새 객체 플래그가 설정됩니다.

**obj_to_array_fortran_allow_conversion()**
  반환 타입: `PyArrayObject*`

  인수:

  - `PyObject* input`, 일반 Python 객체입니다.
  - `int typecode`, 결과 배열의 원하는 NumPy 타입 코드입니다.
  - `int* is_new_object`, 변환이 수행되지 않았으면 0, 그렇지 않으면 1을 반환합니다.

  `input`을 지정한 타입의 Fortran 연속 `PyArrayObject*`로 변환합니다. 입력 객체가 Fortran 연속 `PyArrayObject*`가 아니면 새 객체가 생성되고 새 객체 플래그가 설정됩니다.

**require_contiguous()**
  반환 타입: `int`

  인수:

  - `PyArrayObject* ary`, NumPy 배열입니다.

  `ary`가 연속적인지 검사합니다. 그렇다면 1을 반환합니다. 그렇지 않으면 Python 오류를 설정하고 0을 반환합니다.

**require_native()**
  반환 타입: `int`

  인수:

  - `PyArray_Object* ary`, NumPy 배열입니다.

  `ary`의 바이트 순서가 바뀌어 있지 않을 것을 요구합니다. 배열의 바이트 순서가 바뀌어 있지 않으면 1을 반환합니다. 그렇지 않으면 Python 오류를 설정하고 0을 반환합니다.

**require_dimensions()**
  반환 타입: `int`

  인수:

  - `PyArrayObject* ary`, NumPy 배열입니다.
  - `int exact_dimensions`, 원하는 차원 수입니다.

  `ary`가 지정한 차원 수를 가질 것을 요구합니다. 배열이 지정한 차원 수를 가지면 1을 반환합니다. 그렇지 않으면 Python 오류를 설정하고 0을 반환합니다.

**require_dimensions_n()**
  반환 타입: `int`

  인수:

  - `PyArrayObject* ary`, NumPy 배열입니다.
  - `int* exact_dimensions`, 허용되는 차원 수를 나타내는 정수 배열입니다.
  - `int n`, `exact_dimensions`의 길이입니다.

  `ary`가 지정한 차원 수 목록 중 하나를 가질 것을 요구합니다. 배열이 지정한 차원 수 중 하나를 가지면 1을 반환합니다. 그렇지 않으면 Python 오류 문자열을 설정하고 0을 반환합니다.

**require_size()**
  반환 타입: `int`

  인수:

  - `PyArrayObject* ary`, NumPy 배열입니다.
  - `npy_int* size`, 각 차원의 원하는 길이를 나타내는 배열입니다.
  - `int n`, `size`의 길이입니다.

  `ary`가 지정한 형상을 가질 것을 요구합니다. 배열이 지정한 형상을 가지면 1을 반환합니다. 그렇지 않으면 Python 오류 문자열을 설정하고 0을 반환합니다.

**require_fortran()**
  반환 타입: `int`

  인수:

  - `PyArrayObject* ary`, NumPy 배열입니다.

  주어진 `PyArrayObject`가 Fortran 순서일 것을 요구합니다. `PyArrayObject`가 이미 Fortran 순서이면 아무것도 하지 않습니다. 그렇지 않으면 Fortran 순서 플래그를 설정하고 스트라이드를 다시 계산합니다.

## 제공되는 타입맵을 넘어서

단순한 `%include "numpy.i"`와 그 뒤의 `%apply` 지시문으로는 다룰 수 없는 C 또는 C++ 배열/NumPy 배열 상황이 많이 있습니다.

### 일반적인 예

내적 함수에 대한 합리적인 프로토타입을 생각해 봅시다:

```python
double dot(int len, double* vec1, double* vec2);
```

원하는 Python 인터페이스는 다음과 같습니다:

```python
def dot(vec1, vec2):
    """
    dot(PyObject,PyObject) -> double
    """
```

여기서 문제는 차원 인수가 하나이고 배열 인수가 두 개인데, 타입맵은 단일 배열에 적용되는 차원에 맞추어 설정되어 있다는 것입니다(사실 [SWIG](https://www.swig.org)는 두 개의 Python 입력 인수를 받으면서 `len`을 `vec2`와 연결하는 메커니즘을 제공하지 않습니다). 권장하는 해결책은 다음과 같습니다:

```python
%apply (int DIM1, double* IN_ARRAY1) {(int len1, double* vec1),
                                      (int len2, double* vec2)}
%rename (dot) my_dot;
%exception my_dot {
    $action
    if (PyErr_Occurred()) SWIG_fail;
}
%inline %{
double my_dot(int len1, double* vec1, int len2, double* vec2) {
    if (len1 != len2) {
        PyErr_Format(PyExc_ValueError,
                     "Arrays of lengths (%d,%d) given",
                     len1, len2);
        return 0.0;
    }
    return dot(len1, vec1, vec2);
}
%}
```

`double dot()`의 프로토타입이 들어 있는 헤더 파일에 래핑하려는 다른 프로토타입도 있어서 이 헤더 파일을 `%include`해야 한다면, `%rename` 지시문 뒤와 `%include` 지시문 앞에 `%ignore dot;` 지시문도 필요합니다. 또는 해당 함수가 클래스 메서드라면 `%ignore`에 더해 `%inline` 대신 `%extend`를 사용하는 것이 좋습니다.

**오류 처리에 관한 참고:** `my_dot`은 `double`을 반환하지만 Python 오류도 발생시킬 수 있습니다. 결과 래퍼 함수는 벡터 길이가 일치하지 않으면 0.0의 Python float 표현을 반환합니다. 이것은 `NULL`이 아니므로 Python 인터프리터는 오류를 확인해야 한다는 것을 알지 못합니다. 이런 이유로 원하는 동작을 얻기 위해 위에서 `my_dot`에 대한 `%exception` 지시문을 추가했습니다(`$action`은 `my_dot`에 대한 유효한 호출로 확장되는 매크로입니다). 일반적으로는 이 작업을 수행하는 [SWIG](https://www.swig.org) 매크로를 작성하는 것이 좋을 것입니다.

### 그 밖의 상황

`numpy.i`가 도움이 될 수 있는 다른 래핑 상황도 있습니다.

- 어떤 상황에서는 `%numpy_typemaps` 매크로를 사용해 자체 타입에 대한 타입맵을 구현할 수 있습니다. 예는 [그 밖의 일반적인 타입: bool](#other-common-types-bool) 절이나 [그 밖의 일반적인 타입: complex](#other-common-types-complex) 절을 참고하세요. 또 다른 상황은 차원이 `int`가 아닌 다른 타입(예: `long`)인 경우입니다:

  ```python
  %numpy_typemaps(double, NPY_DOUBLE, long)
  ```
- `numpy.i`의 코드를 사용해 자체 타입맵을 작성할 수 있습니다. 예를 들어 함수 인수로 5차원 배열이 있다면, 적절한 4차원 타입맵을 잘라내어 인터페이스 파일에 붙여넣을 수 있습니다. 네 번째 차원을 위한 수정은 간단할 것입니다.
- 때로는 `%extend` 지시문을 사용해, 버퍼에 대한 포인터 대신 `PyObject*`(`PyArrayObject*`이거나 그것으로 변환할 수 있는 것)를 받는 새 메서드를 클래스에 정의하거나 기존 메서드를 오버로드하는 것이 가장 좋은 방법입니다. 이 경우 `numpy.i`의 헬퍼 루틴이 매우 유용할 수 있습니다.
- 타입맵 작성은 다소 직관적이지 않을 수 있습니다. NumPy용 [SWIG](https://www.swig.org) 타입맵 작성에 관한 구체적인 질문이 있으면, `numpy.i`의 개발자들이 [Numpy-discussion](mailto:Numpy-discussion%40python.org) 메일링 리스트와 [Swig-user](mailto:Swig-user%40lists.sourceforge.net) 메일링 리스트를 살펴보고 있습니다.

### 마지막 참고 사항

`numpy.i`를 사용할 때 보통 필요한 `%apply` 지시문을 사용하면, [SWIG](https://www.swig.org)에 그만 적용하라고 알릴 때까지 계속 효력이 유지됩니다. 래핑하는 함수나 메서드의 인수에 `length`나 `vector` 같은 흔한 이름이 있으면, 이 타입맵이 예상하지 못하거나 원하지 않는 상황에 적용될 수 있습니다. 따라서 특정 타입맵을 다 사용한 뒤에는 항상 `%clear` 지시문을 추가하는 것이 좋습니다:

```python
%apply (double* IN_ARRAY1, int DIM1) {(double* vector, int length)}
%include "my_header.h"
%clear (double* vector, int length);
```

일반적으로 이러한 타입맵 시그니처는 원하는 곳에만 구체적으로 적용하고, 사용이 끝나면 해제해야 합니다.

## 요약

`numpy.i`는 기본적으로 NumPy 배열과 C 배열 사이의 변환을 지원하는 타입맵을 제공합니다.

- 12가지 스칼라 타입 중 하나일 수 있습니다: `signed char`, `unsigned char`, `short`, `unsigned short`, `int`, `unsigned int`, `long`, `unsigned long`, `long long`, `unsigned long long`, `float`, `double`.
- 각 데이터 타입에 대해 다음을 포함한 74가지 인수 시그니처를 지원합니다.

  - 1차원, 2차원, 3차원, 4차원 배열.
  - 입력 전용, 제자리, argout, argoutview, 메모리 관리 argoutview 동작.
  - 하드코딩된 차원, 데이터 버퍼 다음에 차원을 지정하는 방식, 차원 다음에 데이터 버퍼를 지정하는 방식.
  - 2차원, 3차원, 4차원 배열에 대한 C 순서(“마지막 차원이 가장 빠름”)와 Fortran 순서(“첫 번째 차원이 가장 빠름”) 지원.

`numpy.i` 인터페이스 파일은 래퍼 개발자를 위한 다음과 같은 추가 도구도 제공합니다.

- 사용자가 선택한 (1) C 데이터 타입, (2) NumPy 데이터 타입(서로 일치한다고 가정), (3) 차원 타입에 대해 74가지 인수 시그니처를 구현하는, 인수가 세 개인 [SWIG](https://www.swig.org) 매크로(`%numpy_typemaps`).
- 제공되는 타입맵으로 다룰 수 없는 경우를 처리하는 특수 타입맵, 확장, 인라인 함수를 작성하는 데 사용할 수 있는 14개의 C 매크로와 15개의 C 함수. 이 매크로와 함수는 버전 1.6 이후 API의 일부가 사용 중단되기 전과 후를 모두 포함해, NumPy 버전 번호와 관계없이 NumPy C/API와 함께 동작하도록 특별히 작성되었습니다.
