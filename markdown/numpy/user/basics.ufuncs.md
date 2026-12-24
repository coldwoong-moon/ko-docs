<!-- 원문: https://numpy.org/doc/stable/user/basics.ufuncs.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 유니버설 함수([`ufunc`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.html)) 기초

더 보기

[유니버설 함수(ufunc)](../reference/ufuncs.md#ufuncs)

유니버설 함수(universal function, 줄여서 [ufunc](../glossary.md#term-ufunc))는 [`ndarray`](../reference/generated/numpy.ndarray.md#numpy.ndarray "numpy.ndarray")에 요소별로 동작하는 함수로, [배열 브로드캐스팅](#ufuncs-broadcasting), [타입 캐스팅](#ufuncs-casting) 및 그 밖의 여러 표준 기능을 지원합니다. 즉 ufunc은 고정된 수의 특정 입력을 받아 고정된 수의 특정 출력을 만드는 함수를 “[벡터화](../glossary.md#term-vectorization)”한 래퍼입니다.

단일 요소 스칼라 대신 벡터(또는 배열)에 대한 함수인 [일반화된 ufunc](../reference/c-api/generalized-ufuncs.md#c-api-generalized-ufuncs)도 있습니다. 예를 들어 [`numpy.add`](../reference/generated/numpy.add.md#numpy.add "numpy.add")는 요소별로 동작하는 ufunc이고, [`numpy.matmul`](../reference/generated/numpy.matmul.md#numpy.matmul "numpy.matmul")은 벡터/행렬에 동작하는 gufunc입니다:

```python
>>> a = np.arange(6).reshape(3, 2)
>>> a
array([[0, 1],
       [2, 3],
       [4, 5]])
>>> np.add(a, a)  # element-wise addition
array([[ 0,  2],
       [ 4,  6],
       [ 8, 10]])
>>> np.matmul(a, a.T)  # matrix multiplication (3x2) @ (2x3) -> (3x3)
array([[ 1,  3,  5],
       [ 3, 13, 23],
       [ 5, 23, 41]])
```

NumPy에서 유니버설 함수는 [`numpy.ufunc`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.html#numpy.ufunc "(numpyref에서)") 클래스의 인스턴스입니다. 많은 내장 함수가 컴파일된 C 코드로 구현되어 있습니다. 기본 ufunc은 스칼라에 동작하지만, 기본 요소가 부분 배열(벡터, 행렬 등)이고 다른 차원에 걸쳐 브로드캐스팅이 이루어지는 일반화된 종류도 있습니다. 가장 단순한 예는 덧셈 연산자입니다:

```python
>>> np.array([0,2,3,4]) + np.array([1,1,-1,2])
array([1, 3, 2, 6])
```

[`numpy.frompyfunc`](https://numpy.org/doc/2.5/reference/generated/numpy.frompyfunc.html#numpy.frompyfunc "(numpyref에서)") 팩토리 함수를 사용해 사용자 정의 [`numpy.ufunc`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.html#numpy.ufunc "(numpyref에서)") 인스턴스를 만들 수도 있습니다.

## ufunc 메서드

모든 ufunc에는 5개의 메서드가 있습니다. 4개는 축소(reduce) 계열 메서드([`reduce`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduce.html#numpy.ufunc.reduce "(numpyref에서)"), [`accumulate`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.accumulate.html#numpy.ufunc.accumulate "(numpyref에서)"), [`reduceat`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduceat.html#numpy.ufunc.reduceat "(numpyref에서)"), [`outer`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.outer.html#numpy.ufunc.outer "(numpyref에서)"))이고, 하나는 제자리 연산을 위한 메서드([`at`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.at.html#numpy.ufunc.at "(numpyref에서)"))입니다. 자세한 내용은 [메서드](../reference/ufuncs.md#ufuncs-methods)를 참고하세요. 그러나 이 메서드들은 입력 인수 두 개를 받아 출력 인수 하나를 반환하는 ufunc(내부 루프가 단일 스칼라 값에 동작하므로 이른바 “스칼라” ufunc)에서만 의미가 있습니다. 다른 ufunc에서 이 메서드를 호출하려고 하면 [`ValueError`](../../python/builtins/exceptions.md#ValueError "(in Python v3.15)")가 발생합니다.

예를 들어 [`numpy.add`](../reference/generated/numpy.add.md#numpy.add "numpy.add")는 입력 두 개를 받아 출력 하나를 반환하므로 메서드가 동작합니다:

```python
>>> np.add.reduce([1, 2, 3])
6
```

그러나 [`numpy.divmod`](../reference/generated/numpy.divmod.md#numpy.divmod "numpy.divmod")는 출력 두 개(몫과 나머지)를 반환하므로 메서드를 호출하면 오류가 발생합니다:

```python
>>> np.divmod.reduce([1, 2, 3])
Traceback (most recent call last):
    ...
ValueError: reduce only supported for functions returning a single value
```

축소 계열 메서드는 모두 *axis* 키워드, *dtype* 키워드, *out* 키워드를 받으며, 배열의 차원은 모두 1 이상이어야 합니다. *axis* 키워드는 축소가 이루어질 배열의 축을 지정합니다(음수 값은 뒤에서부터 셉니다). 일반적으로는 정수이지만, [`numpy.ufunc.reduce`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduce.html#numpy.ufunc.reduce "(numpyref에서)")의 경우 한 번에 여러 축에 대해 축소하기 위한 `int`의 튜플이거나 모든 축에 대해 축소하기 위한 `None`일 수도 있습니다. 예를 들면 다음과 같습니다:

```python
>>> x = np.arange(9).reshape(3,3)
>>> x
array([[0, 1, 2],
      [3, 4, 5],
      [6, 7, 8]])
>>> np.add.reduce(x, 1)
array([ 3, 12, 21])
>>> np.add.reduce(x, (0, 1))
36
```

*dtype* 키워드를 사용하면 [`ufunc.reduce`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduce.html)를 단순하게 사용할 때 발생하는 매우 흔한 문제를 관리할 수 있습니다. 특정 데이터 타입의 배열이 있고 모든 요소를 더하고 싶지만 결과가 배열의 데이터 타입에 들어가지 않는 경우가 있습니다. 이는 1바이트 정수의 배열이 있을 때 흔히 발생합니다. *dtype* 키워드를 사용하면 축소가 이루어지는 데이터 타입을(따라서 출력의 타입을) 변경할 수 있습니다. 따라서 출력이 결과를 다루기에 충분히 큰 정밀도의 데이터 타입이 되도록 할 수 있습니다. 축소 타입을 변경할 책임은 대부분 사용자에게 있습니다. 한 가지 예외가 있습니다. “add”나 “multiply” 연산의 축소에 *dtype*이 주어지지 않은 경우, 입력 타입이 정수(또는 불리언) 데이터 타입이고 [`numpy.int_`](../reference/arrays.scalars.md#numpy.int_ "numpy.int_") 데이터 타입의 크기보다 작으면 내부적으로 [`int_`](../reference/arrays.scalars.md#numpy.int_ "numpy.int_")(또는 [`numpy.uint`](../reference/arrays.scalars.md#numpy.uint "numpy.uint")) 데이터 타입으로 업캐스트됩니다. 앞의 예제에서는 다음과 같습니다:

```python
>>> x.dtype
dtype('int64')
>>> np.multiply.reduce(x, dtype=np.float64)
array([ 0., 28., 80.])
```

마지막으로 *out* 키워드를 사용하면 출력 배열(또는 출력이 여러 개인 ufunc의 경우 출력 배열의 튜플)을 제공할 수 있습니다. *out*이 주어지면 *dtype* 인수는 내부 계산에만 사용됩니다. 앞의 예제의 `x`를 사용하면 다음과 같습니다:

```python
>>> y = np.zeros(3, dtype=np.int_)
>>> y
array([0, 0, 0])
>>> np.multiply.reduce(x, dtype=np.float64, out=y)
array([ 0, 28, 80])
```

ufunc에는 고급 인덱싱을 사용해 제자리 연산을 수행할 수 있는 다섯 번째 메서드 [`numpy.ufunc.at`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.at.html)도 있습니다. 고급 인덱싱이 사용되는 차원에는 [버퍼링](#use-of-internal-buffers)이 사용되지 않으므로, 고급 인덱스에 한 항목을 여러 번 나열할 수 있으며 연산은 그 항목에 대한 이전 연산의 결과에 수행됩니다.

## 출력 타입 결정

ufunc(또는 그 메서드)의 입력 인수가 [`ndarray`](../reference/generated/numpy.ndarray.md#numpy.ndarray "numpy.ndarray")이면 출력도 마찬가지로 ndarray입니다. 예외는 결과가 0차원일 때로, 이 경우 출력은 *배열 스칼라*로 변환됩니다. `out=...`이나 `out=Ellipsis`를 전달하면 이를 피할 수 있습니다.

입력 인수의 일부 또는 전부가 [`ndarray`](../reference/generated/numpy.ndarray.md#numpy.ndarray "numpy.ndarray")가 아니면 출력도 [`ndarray`](../reference/generated/numpy.ndarray.md#numpy.ndarray "numpy.ndarray")가 아닐 수 있습니다. 실제로 입력 중 하나라도 [`__array_ufunc__`](../reference/arrays.classes.md#numpy.class.__array_ufunc__ "numpy.class.__array_ufunc__") 메서드를 정의하면 제어가 그 함수로 완전히 넘어갑니다. 즉 ufunc이 [재정의](#ufuncs-overrides)됩니다.

어떤 입력도 ufunc을 재정의하지 않으면, 모든 출력 배열은 ([`ndarray`](../reference/generated/numpy.ndarray.md#numpy.ndarray "numpy.ndarray")와 스칼라를 제외하고) [`__array_wrap__`](../reference/arrays.classes.md#numpy.class.__array_wrap__ "numpy.class.__array_wrap__") 메서드를 정의하고 **동시에** 유니버설 함수의 다른 모든 입력 중 [`__array_priority__`](../reference/arrays.classes.md#numpy.class.__array_priority__ "numpy.class.__array_priority__")가 가장 높은 입력의 해당 메서드로 전달됩니다. ndarray의 기본 [`__array_priority__`](../reference/arrays.classes.md#numpy.class.__array_priority__ "numpy.class.__array_priority__")는 0.0이고, 하위 타입의 기본 [`__array_priority__`](../reference/arrays.classes.md#numpy.class.__array_priority__ "numpy.class.__array_priority__")도 0.0입니다. 행렬의 [`__array_priority__`](../reference/arrays.classes.md#numpy.class.__array_priority__ "numpy.class.__array_priority__")는 10.0입니다.

모든 ufunc은 출력 인수도 받을 수 있으며, 출력 인수는 배열이나 서브클래스여야 합니다. 필요하면 결과는 제공된 출력 배열의 데이터 타입으로 캐스팅됩니다. 출력에 [`__array_wrap__`](../reference/arrays.classes.md#numpy.class.__array_wrap__ "numpy.class.__array_wrap__") 메서드가 있으면 입력에서 찾은 것 대신 그 메서드가 호출됩니다.

## 브로드캐스팅

더 보기

[브로드캐스팅 기초](basics.broadcasting.md)

각 유니버설 함수는 배열 입력을 받아 입력에 핵심 함수를 요소별로 수행하여 배열 출력을 만듭니다(여기서 요소는 일반적으로 스칼라이지만, 일반화된 ufunc에서는 벡터나 더 높은 차수의 부분 배열일 수 있습니다). 형상이 정확히 같지 않은 입력에도 유용하게 연산할 수 있도록 표준 [브로드캐스팅 규칙](basics.broadcasting.md#general-broadcasting-rules)이 적용됩니다.

이 규칙에 따라 입력의 형상에 크기가 1인 차원이 있으면, 그 차원의 첫 번째 데이터 항목이 해당 차원을 따라 이루어지는 모든 계산에 사용됩니다. 다시 말해 [ufunc](../glossary.md#term-ufunc)의 이동 장치는 그 차원을 따라 이동하지 않습니다(그 차원의 [스트라이드](../reference/arrays.ndarray.md#memory-layout)는 0이 됩니다).

## 타입 캐스팅 규칙

참고

NumPy 1.6.0에서는 출력 타입을 결정하는 메커니즘을 캡슐화하기 위해 타입 승격 API가 만들어졌습니다. 자세한 내용은 [`numpy.result_type`](../reference/generated/numpy.result_type.md#numpy.result_type "numpy.result_type"), [`numpy.promote_types`](https://numpy.org/doc/2.5/reference/generated/numpy.promote_types.html#numpy.promote_types "(numpyref에서)"), [`numpy.min_scalar_type`](https://numpy.org/doc/2.5/reference/generated/numpy.min_scalar_type.html#numpy.min_scalar_type "(numpyref에서)") 함수를 참고하세요.

모든 ufunc의 중심에는 특정 타입 조합에 대한 실제 함수를 구현하는 1차원 스트라이드 루프가 있습니다. ufunc을 만들 때는 내부 루프의 정적 목록과, ufunc이 동작하는 대응하는 타입 시그니처의 목록이 주어집니다. ufunc 장치는 이 목록을 사용해 특정 경우에 어떤 내부 루프를 사용할지 결정합니다. 특정 ufunc의 [`.types`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.types.html) 어트리뷰트를 살펴보면 어떤 타입 조합에 내부 루프가 정의되어 있고 어떤 출력 타입을 만드는지 볼 수 있습니다(해당 출력에서는 간결함을 위해 [문자 코드](../reference/arrays.scalars.md#arrays-scalars-character-codes)가 사용됩니다).

제공된 입력 타입에 대한 핵심 루프 구현이 ufunc에 없으면 하나 이상의 입력에 캐스팅을 해야 합니다. 입력 타입에 대한 구현을 찾을 수 없으면, 알고리즘은 모든 입력을 “안전하게” 캐스팅할 수 있는 타입 시그니처를 가진 구현을 검색합니다. 내부 루프 목록에서 처음 찾은 것이 선택되고, 필요한 모든 타입 캐스팅을 한 다음 수행됩니다. ufunc 중의 내부 사본은 (캐스팅을 위한 것이라도) (사용자가 설정할 수 있는) 내부 버퍼의 크기로 제한된다는 점을 기억하세요.

참고

NumPy의 유니버설 함수는 혼합된 타입 시그니처를 가질 수 있을 만큼 유연합니다. 따라서 예를 들어 부동소수점 값과 정수 값으로 동작하는 유니버설 함수를 정의할 수 있습니다. 예는 [`numpy.ldexp`](https://numpy.org/doc/2.5/reference/generated/numpy.ldexp.html#numpy.ldexp "(numpyref에서)")를 참고하세요.

위의 설명에 따르면, 캐스팅 규칙은 본질적으로 한 데이터 타입을 다른 데이터 타입으로 “안전하게” 캐스팅할 수 있는 때가 언제인가 하는 문제로 구현됩니다. 이 질문의 답은 Python에서 [`can_cast(fromtype, totype)`](../reference/generated/numpy.can_cast.md#numpy.can_cast "numpy.can_cast") 함수 호출로 알아낼 수 있습니다. 아래 예제는 저자의 64비트 시스템에서 내부적으로 지원되는 24개 타입에 대한 이 호출의 결과를 보여 줍니다. 예제에 있는 코드로 여러분의 시스템에 대한 이 표를 생성할 수 있습니다.

예

64비트 시스템의 “안전하게 캐스팅할 수 있음” 표를 보여 주는 코드 조각입니다. 일반적으로 출력은 시스템에 따라 다르며, 여러분의 시스템에서는 다른 표가 나올 수 있습니다.

```python
>>> mark = {False: ' -', True: ' Y'}
>>> def print_table(ntypes):
...     print('X ' + ' '.join(ntypes))
...     for row in ntypes:
...         print(row, end='')
...         for col in ntypes:
...             print(mark[np.can_cast(row, col)], end='')
...         print()
...
>>> print_table(np.typecodes['All'])
X ? b h i l q n p B H I L Q N P e f d g F D G S U V O M m
? Y Y Y Y Y Y Y Y Y Y Y Y Y Y Y Y Y Y Y Y Y Y Y Y Y Y - Y
b - Y Y Y Y Y Y Y - - - - - - - Y Y Y Y Y Y Y Y Y Y Y - Y
h - - Y Y Y Y Y Y - - - - - - - - Y Y Y Y Y Y Y Y Y Y - Y
i - - - Y Y Y Y Y - - - - - - - - - Y Y - Y Y Y Y Y Y - Y
l - - - - Y Y Y Y - - - - - - - - - Y Y - Y Y Y Y Y Y - Y
q - - - - Y Y Y Y - - - - - - - - - Y Y - Y Y Y Y Y Y - Y
n - - - - Y Y Y Y - - - - - - - - - Y Y - Y Y Y Y Y Y - Y
p - - - - Y Y Y Y - - - - - - - - - Y Y - Y Y Y Y Y Y - Y
B - - Y Y Y Y Y Y Y Y Y Y Y Y Y Y Y Y Y Y Y Y Y Y Y Y - Y
H - - - Y Y Y Y Y - Y Y Y Y Y Y - Y Y Y Y Y Y Y Y Y Y - Y
I - - - - Y Y Y Y - - Y Y Y Y Y - - Y Y - Y Y Y Y Y Y - Y
L - - - - - - - - - - - Y Y Y Y - - Y Y - Y Y Y Y Y Y - -
Q - - - - - - - - - - - Y Y Y Y - - Y Y - Y Y Y Y Y Y - -
N - - - - - - - - - - - Y Y Y Y - - Y Y - Y Y Y Y Y Y - -
P - - - - - - - - - - - Y Y Y Y - - Y Y - Y Y Y Y Y Y - -
e - - - - - - - - - - - - - - - Y Y Y Y Y Y Y Y Y Y Y - -
f - - - - - - - - - - - - - - - - Y Y Y Y Y Y Y Y Y Y - -
d - - - - - - - - - - - - - - - - - Y Y - Y Y Y Y Y Y - -
g - - - - - - - - - - - - - - - - - - Y - - Y Y Y Y Y - -
F - - - - - - - - - - - - - - - - - - - Y Y Y Y Y Y Y - -
D - - - - - - - - - - - - - - - - - - - - Y Y Y Y Y Y - -
G - - - - - - - - - - - - - - - - - - - - - Y Y Y Y Y - -
S - - - - - - - - - - - - - - - - - - - - - - Y Y Y Y - -
U - - - - - - - - - - - - - - - - - - - - - - - Y Y Y - -
V - - - - - - - - - - - - - - - - - - - - - - - - Y Y - -
O - - - - - - - - - - - - - - - - - - - - - - - - - Y - -
M - - - - - - - - - - - - - - - - - - - - - - - - Y Y Y -
m - - - - - - - - - - - - - - - - - - - - - - - - Y Y - Y
```

완전성을 위해 표에 포함되어 있지만 ‘S’, ‘U’, ‘V’ 타입은 ufunc으로 연산할 수 없다는 점에 유의하세요. 또한 32비트 시스템에서는 정수 타입의 크기가 달라 표가 약간 달라질 수 있다는 점에도 유의하세요.

스칼라와 배열이 혼합된 연산은 다른 캐스팅 규칙을 사용합니다. 이 규칙은 스칼라가 배열과 근본적으로 다른 종류의 데이터(즉 데이터 타입 계층 구조에서 다른 계층에 속하는 데이터)가 아닌 한 배열을 “업캐스트”할 수 없도록 합니다. 이 규칙 덕분에 스칼라 상수의 정밀도가 크기가 큰 (정밀도가 낮은) 배열의 업캐스팅을 일으킬지 걱정하지 않고 코드에서 스칼라 상수(Python 타입으로서 ufunc에서 그에 맞게 해석됨)를 사용할 수 있습니다.

## 내부 버퍼 사용

내부적으로 버퍼는 정렬되지 않은 데이터, 바이트 순서가 바뀐 데이터, 한 데이터 타입에서 다른 데이터 타입으로 변환해야 하는 데이터에 사용됩니다. 내부 버퍼의 크기는 스레드별로 설정할 수 있습니다. ufunc의 모든 입력과 출력의 데이터를 처리하기 위해 지정한 크기의 버퍼가 최대 \(2 (n_{\mathrm{inputs}} + n_{\mathrm{outputs}})\)개 만들어질 수 있습니다. 버퍼의 기본 크기는 요소 10,000개입니다. 버퍼 기반 계산이 필요하지만 모든 입력 배열이 버퍼 크기보다 작으면, 올바르게 동작하지 않거나 타입이 맞지 않는 배열은 계산을 진행하기 전에 복사됩니다. 따라서 버퍼의 크기를 조정하면 여러 종류의 ufunc 계산이 완료되는 속도가 달라질 수 있습니다. 이 변수를 설정하는 간단한 인터페이스는 함수 [`numpy.setbufsize`](https://numpy.org/doc/2.5/reference/generated/numpy.setbufsize.html#numpy.setbufsize "(numpyref에서)")로 사용할 수 있습니다.

## 오류 처리

유니버설 함수는 하드웨어의 특수 부동소수점 상태 레지스터(예: 0으로 나누기)를 작동시킬 수 있습니다. 플랫폼에서 사용할 수 있으면 계산 중에 이 레지스터를 정기적으로 확인합니다. 오류 처리는 스레드별로 제어되며, [`numpy.seterr`](https://numpy.org/doc/2.5/reference/generated/numpy.seterr.html#numpy.seterr "(numpyref에서)")와 [`numpy.seterrcall`](https://numpy.org/doc/2.5/reference/generated/numpy.seterrcall.html#numpy.seterrcall "(numpyref에서)") 함수를 사용해 구성할 수 있습니다.

## ufunc 동작 재정의

클래스(ndarray 서브클래스 포함)는 특정 특수 메서드를 정의하여 ufunc이 자신에게 동작하는 방식을 재정의할 수 있습니다. 자세한 내용은 [표준 배열 서브클래스](../reference/arrays.classes.md#arrays-classes)를 참고하세요.
