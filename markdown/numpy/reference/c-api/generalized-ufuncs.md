<!-- 원문: https://numpy.org/doc/stable/reference/c-api/generalized-ufuncs.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 일반화된 유니버설 함수 API

더 보기

[유니버설 함수(ufunc)](../ufuncs.md#ufuncs)

스칼라에 대한 함수뿐 아니라 벡터(또는 배열)에 대한 함수도 반복 적용해야 할 필요가 흔히 있습니다. NumPy에서는 유니버설 함수(ufunc)를 일반화하여 이 개념을 실현합니다. 일반 ufunc에서는 기본 함수(elementary function)가 요소별 연산으로 제한되지만, 일반화된 버전(gufunc)은 “부분 배열”별 연산을 지원합니다. Perl 벡터 라이브러리 PDL이 비슷한 기능을 제공하며, 아래에서는 그 용어를 다시 사용합니다.

일반화된 ufunc에는 입력의 “핵심(core)” 차원 수와 이에 대응하는 출력의 차원 수를 나타내는 정보가 연결되어 있습니다(요소별 ufunc의 핵심 차원은 0개입니다). 모든 인수의 핵심 차원 목록을 ufunc의 “시그니처”라고 합니다. 예를 들어 ufunc `numpy.add`의 시그니처는 `(),()->()`이며, 스칼라 입력 두 개와 스칼라 출력 하나를 정의합니다.

또 다른 예는 시그니처가 `(i),(i)->()`인 함수 `inner1d(a, b)`입니다. 이 함수는 각 입력의 마지막 축을 따라 내적을 적용하지만 나머지 인덱스는 그대로 유지합니다. 예를 들어 `a`의 형상이 `(3, 5, N)`이고 `b`의 형상이 `(5, N)`이면 형상이 `(3,5)`인 출력을 반환합니다. 하위의 기본 함수는 `3 * 5`번 호출됩니다. 이 함수는 1차원 배열 두 개를 받아 스칼라를 반환하므로, 시그니처에서 각 입력에는 핵심 차원 하나 `(i)`를, 출력에는 핵심 차원 0개 `()`를 지정합니다. 같은 이름 `i`를 사용하여 대응하는 두 차원의 크기가 같아야 함을 지정합니다.

핵심 차원 이외의 차원을 “루프” 차원이라고 합니다. 위의 예에서는 `(3, 5)`가 이에 해당합니다.

시그니처는 각 입력/출력 배열의 차원을 핵심 차원과 루프 차원으로 어떻게 나눌지 결정합니다.

1. 시그니처의 각 차원은 전달된 대응 배열의 차원과, 형상 튜플의 끝에서부터 맞추어집니다. 이것이 핵심 차원이며, 배열에 반드시 있어야 하고 없으면 오류가 발생합니다.
2. 시그니처에서 같은 레이블에 할당된 핵심 차원(예: `inner1d`의 `(i),(i)->()`에 있는 `i`)은 크기가 정확히 일치해야 하며, 브로드캐스팅은 수행되지 않습니다.
3. 모든 입력에서 핵심 차원을 제거하고, 남은 차원을 함께 브로드캐스팅하여 루프 차원을 정의합니다.
4. 각 출력의 형상은 루프 차원에 출력의 핵심 차원을 더하여 결정됩니다.

보통 출력에 있는 모든 핵심 차원의 크기는 입력 배열에서 같은 레이블을 가진 핵심 차원의 크기로 결정됩니다. 이는 필수 조건이 아니며, 레이블이 출력에서 처음 나타나는 시그니처를 정의할 수도 있습니다. 다만 그런 함수를 호출할 때는 몇 가지 주의가 필요합니다. 예로 시그니처가 `(n,d)->(p)`인 함수 `euclidean_pdist(a)`를 들 수 있습니다. 이 함수는 `d`차원 벡터 `n`개의 배열이 주어지면 벡터들 사이의 모든 고유한 쌍별 유클리드 거리를 계산합니다. 따라서 출력 차원 `p`는 `n * (n - 1) / 2`와 같아야 하지만, 기본적으로 올바른 크기의 출력 배열을 전달하는 것은 호출자의 책임입니다. 출력의 핵심 차원 크기를 전달된 입력 또는 출력 배열로부터 결정할 수 없으면 오류가 발생합니다. 이 동작은 `PyUFunc_ProcessCoreDimsFunc` 함수를 정의하고 `PyUFuncObject` 구조체의 `process_core_dims_func` 필드에 할당하여 바꿀 수 있습니다. 자세한 내용은 아래를 참고하세요.

참고: NumPy 1.10.0 이전에는 덜 엄격한 검사가 적용되었습니다. 누락된 핵심 차원은 필요에 따라 형상 앞에 1을 붙여 만들었고, 레이블이 같은 핵심 차원은 함께 브로드캐스팅했으며, 결정되지 않은 차원은 크기 1로 만들었습니다.

## 정의

**기본 함수(Elementary Function)**
  각 ufunc은 배열 인수의 가장 작은 부분에 가장 기본적인 연산을 수행하는 기본 함수로 이루어집니다(예를 들어 두 수를 더하는 것은 두 배열을 더할 때의 가장 기본적인 연산입니다). ufunc은 배열의 서로 다른 부분에 기본 함수를 여러 번 적용합니다. 기본 함수의 입력/출력은 벡터일 수 있습니다. 예를 들어 `inner1d`의 기본 함수는 두 벡터를 입력으로 받습니다.

**시그니처(Signature)**
  시그니처는 ufunc의 기본 함수의 입력/출력 차원을 설명하는 문자열입니다. 자세한 내용은 아래 절을 참고하세요.

**핵심 차원(Core Dimension)**
  기본 함수의 각 입력/출력의 차원 수는 핵심 차원으로 정의됩니다(핵심 차원이 0개이면 스칼라 입력/출력에 해당합니다). 핵심 차원은 입력/출력 배열의 마지막 차원들에 대응됩니다.

**차원 이름(Dimension Name)**
  차원 이름은 시그니처에서 핵심 차원을 나타냅니다. 서로 다른 차원이 이름을 공유할 수 있으며, 이는 크기가 같음을 나타냅니다.

**차원 인덱스(Dimension Index)**
  차원 인덱스는 차원 이름을 나타내는 정수입니다. 시그니처에서 각 이름이 처음 나타나는 순서에 따라 차원 이름에 번호를 매깁니다.

## 시그니처의 세부 사항

시그니처는 입력 및 출력 변수의 “핵심” 차원 수를 정의하며, 그에 따라 차원의 축약도 정의합니다. 시그니처는 다음 형식의 문자열로 표현됩니다.

- 각 입력 또는 출력 배열의 핵심 차원은 괄호로 묶은 차원 이름 목록 `(i_1,...,i_N)`으로 나타내며, 스칼라 입력/출력은 `()`로 표시합니다. `i_1`, `i_2` 등 대신 유효한 Python 변수 이름이라면 무엇이든 사용할 수 있습니다.
- 서로 다른 인수의 차원 목록은 `","`로 구분합니다. 입력 인수와 출력 인수는 `"->"`로 구분합니다.
- 여러 위치에서 같은 차원 이름을 사용하면 대응하는 차원의 크기가 같아야 합니다.

시그니처의 형식 문법은 다음과 같습니다:

```python
<Signature>            ::= <Input arguments> "->" <Output arguments>
<Input arguments>      ::= <Argument list>
<Output arguments>     ::= <Argument list>
<Argument list>        ::= nil | <Argument> | <Argument> "," <Argument list>
<Argument>             ::= "(" <Core dimension list> ")"
<Core dimension list>  ::= nil | <Core dimension> |
                           <Core dimension> "," <Core dimension list>
<Core dimension>       ::= <Dimension name> <Dimension modifier>
<Dimension name>       ::= valid Python variable name | valid integer
<Dimension modifier>   ::= nil | "?"
```

참고:

1. 모든 따옴표는 명확하게 하기 위한 것입니다.
2. 수정자가 없고 이름이 같은 핵심 차원은 크기가 같아야 합니다. 각 차원 이름은 보통 기본 함수 구현에서 한 단계의 루프에 대응합니다.
3. 공백은 무시됩니다.
4. 차원 이름으로 정수를 쓰면 그 차원이 해당 값으로 고정됩니다.
5. 이름에 “?” 수정자가 접미사로 붙어 있으면, 그 차원은 이를 공유하는 모든 입력과 출력에 존재하는 경우에만 핵심 차원입니다. 그렇지 않으면 무시되며 기본 함수에서는 크기가 1인 차원으로 대체됩니다.

다음은 시그니처의 몇 가지 예입니다.

| 이름 | 시그니처 | 일반적인 용도 |
| --- | --- | --- |
| add | `(),()->()` | 이항 ufunc |
| sum1d | `(i)->()` | 축소 |
| inner1d | `(i),(i)->()` | 벡터-벡터 곱 |
| matmat | `(m,n),(n,p)->(m,p)` | 행렬 곱 |
| vecmat | `(n),(n,p)->(p)` | 벡터-행렬 곱 |
| matvec | `(m,n),(n)->(m)` | 행렬-벡터 곱 |
| matmul | `(m?,n),(n,p?)->(m?,p?)` | 위 네 가지의 조합 |
| outer_inner | `(i,t),(j,t)->(i,j)` | 마지막 차원에 대한 내적, 끝에서 두 번째 차원에 대한 외적, 나머지에 대한 루프/브로드캐스팅입니다. |
| cross1d | `(3),(3)->(3)` | 마지막 차원이 고정되어 있고 반드시 3이어야 하는 외적(cross product) |

마지막은 핵심 차원을 고정하는 예이며, ufunc의 성능을 높이는 데 사용할 수 있습니다.

## 기본 함수를 구현하기 위한 C-API

현재 인터페이스는 바뀌지 않으며, 스칼라 기본 함수로 이루어진 (특수화된) ufunc을 구현하는 데 여전히 `PyUFunc_FromFuncAndData`를 사용할 수 있습니다.

더 일반적인 ufunc을 선언하려면 `PyUFunc_FromFuncAndDataAndSignature`를 사용할 수 있습니다. 인수 목록은 `PyUFunc_FromFuncAndData`와 같으며, 시그니처를 C 문자열로 지정하는 인수가 하나 더 있습니다.

또한 콜백 함수는 이전과 같은 타입인 `void (*foo)(char **args, intp *dimensions, intp *steps, void *func)`입니다. 호출될 때 `args`는 모든 입력/출력 인수의 데이터를 담은, 길이가 `nargs`인 목록입니다. 스칼라 기본 함수의 경우 `steps`의 길이도 `nargs`이며, 인수에 사용되는 스트라이드를 나타냅니다. `dimensions`는 순회할 축의 크기를 정의하는 단일 정수에 대한 포인터입니다.

자명하지 않은 시그니처의 경우 `dimensions`에는 두 번째 항목부터 핵심 차원의 크기도 들어 있습니다. 고유한 차원 이름마다 크기가 하나씩만 제공되며, 크기는 시그니처에서 차원 이름이 처음 나타나는 순서대로 주어집니다.

`steps`의 처음 `nargs`개 요소는 스칼라 ufunc의 경우와 같습니다. 그 뒤의 요소에는 모든 인수의 모든 핵심 차원의 스트라이드가 순서대로 들어 있습니다.

예를 들어 시그니처가 `(i,j),(i)->()`인 ufunc을 생각해 봅시다. 이 경우 `args`에는 입력/출력 배열 `a`, `b`, `c`의 데이터에 대한 포인터 세 개가 들어 있습니다. 또한 `dimensions`는 `[N, I, J]`이며, 루프의 크기 `N`과 핵심 차원 `i`, `j`의 크기 `I`, `J`를 정의합니다. 마지막으로 `steps`는 `[a_N, b_N, c_N, a_i, a_j, b_i]`이며, 필요한 모든 스트라이드를 담고 있습니다.

## 핵심 차원 크기 처리 사용자 지정하기

ufunc의 `process_core_dims_func` 어트리뷰트에 저장되는 `PyUFunc_ProcessCoreDimsFunc` 타입의 선택적 함수는, ufunc에 전달된 배열의 핵심 차원 처리에 개입할 수 있는 “훅”을 ufunc 작성자에게 제공합니다. 이 “훅”의 두 가지 주요 용도는 다음과 같습니다.

- ufunc이 요구하는 핵심 차원의 제약 조건이 충족되는지 확인합니다(충족되지 않으면 예외를 설정합니다).
- 입력 배열로 결정되지 않은 출력 핵심 차원에 대한 출력 형상을 계산합니다.

첫 번째 용도의 예로, 시퀀스의 최솟값과 최댓값을 동시에 계산하는, 시그니처가 `(n)->(2)`인 일반화된 ufunc `minmax`를 생각해 봅시다. 길이가 0인 시퀀스의 최솟값과 최댓값은 의미가 없으므로 `n > 0`을 요구해야 합니다. 이 경우 ufunc 작성자는 함수를 다음과 같이 정의할 수 있습니다.

> ```c
> int minmax_process_core_dims(PyUFuncObject *ufunc,
>                              npy_intp *core_dim_sizes)
> {
>     npy_intp n = core_dim_sizes[0];
>     if (n == 0) {
>         PyErr_SetString(PyExc_ValueError,
>                         "minmax requires the core dimension to "
>                         "be at least 1.");
>         return -1;
>     }
>     return 0;
> }
> ```

이 경우 배열 `core_dim_sizes`의 길이는 2입니다. 배열의 두 번째 값은 항상 2이므로 함수에서 검사할 필요가 없습니다. 핵심 차원 `n`은 첫 번째 요소에 저장됩니다. 함수는 `n`이 0인 것을 발견하면 예외를 설정하고 -1을 반환합니다.

“훅”의 두 번째 용도는, 호출자가 출력 배열을 제공하지 않았고 출력의 핵심 차원 중 하나 이상이 입력 핵심 차원이 아닌 경우에 출력 배열의 크기를 계산하는 것입니다. ufunc의 `process_core_dims_func` 어트리뷰트에 정의된 함수가 없으면, 지정되지 않은 출력 핵심 차원 크기 때문에 예외가 발생합니다. `process_core_dims_func`가 제공하는 “훅”을 사용하면 ufunc 작성자가 출력 크기를 ufunc에 적절한 값으로 설정할 수 있습니다.

“훅” 함수에 전달되는 배열에서, 입력으로 결정되지 않은 핵심 차원은 `core_dim_sizes` 배열에서 값 -1로 표시됩니다. 함수는 입력 배열에 나타난 핵심 차원을 바탕으로 -1을 ufunc에 적절한 값으로 바꿀 수 있습니다.

경고

함수는 입력 시 -1이 아닌 `core_dim_sizes`의 값을 절대 변경해서는 안 됩니다. -1이 아니었던 값을 변경하면 일반적으로 ufunc이 잘못된 출력을 내며, Python 인터프리터가 비정상 종료될 수도 있습니다.

예를 들어, 길이가 각각 `m`과 `n`인 1차원 배열 `x`와 `y`의 “완전한(full)” 합성곱을 기본 함수가 계산하는 일반화된 ufunc `conv1d`를 생각해 봅시다. 이 합성곱의 출력 길이는 `m + n - 1`입니다. 이를 일반화된 ufunc으로 구현하려면 시그니처를 `(m),(n)->(p)`로 설정하고, “훅” 함수에서 핵심 차원 `p`가 -1인 것이 확인되면 `m + n - 1`로 바꿉니다. `p`가 -1이 *아니면* 주어진 값이 `m + n - 1`과 같은지 검증해야 합니다. 같지 않으면 함수는 예외를 설정하고 -1을 반환해야 합니다. 의미 있는 결과를 얻으려면 이 연산에서 `m + n`이 1 이상이어야 합니다. 즉 두 입력의 길이가 모두 0일 수는 없습니다.

코드로는 다음과 같을 수 있습니다.

> ```c
> int conv1d_process_core_dims(PyUFuncObject *ufunc,
>                              npy_intp *core_dim_sizes)
> {
>     // core_dim_sizes will hold the core dimensions [m, n, p].
>     // p will be -1 if the caller did not provide the out argument.
>     npy_intp m = core_dim_sizes[0];
>     npy_intp n = core_dim_sizes[1];
>     npy_intp p = core_dim_sizes[2];
>     npy_intp required_p = m + n - 1;
>
>     if (m == 0 && n == 0) {
>         // Disallow both inputs having length 0.
>         PyErr_SetString(PyExc_ValueError,
>             "conv1d: both inputs have core dimension 0; the function "
>             "requires that at least one input has size greater than 0.");
>         return -1;
>     }
>     if (p == -1) {
>         // Output array was not given in the call of the ufunc.
>         // Set the correct output size here.
>         core_dim_sizes[2] = required_p;
>         return 0;
>     }
>     // An output array *was* given.  Validate its core dimension.
>     if (p != required_p) {
>         PyErr_Format(PyExc_ValueError,
>                 "conv1d: the core dimension p of the out parameter "
>                 "does not equal m + n - 1, where m and n are the "
>                 "core dimensions of the inputs x and y; got m=%zd "
>                 "and n=%zd so p must be %zd, but got p=%zd.",
>                 m, n, required_p, p);
>         return -1;
>     }
>     return 0;
> }
> ```
