<!-- 원문: https://numpy.org/doc/stable/reference/arrays.nditer.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 배열 순회하기

참고

배열은 이터레이터 프로토콜을 지원하며 Python 리스트처럼 이터레이션할 수 있습니다. 기본적인 사용법과 예는 빠른 시작 가이드의 [인덱싱, 슬라이싱, 순회](../user/quickstart.md#quickstart-indexing-slicing-and-iterating) 절을 참고하세요. 이 문서의 나머지 부분에서는 [`nditer`](https://numpy.org/doc/2.5/reference/generated/numpy.nditer.html#numpy.nditer "(numpyref에서)") 객체를 소개하고 더 고급 사용법을 다룹니다.

NumPy 1.6에서 도입된 이터레이터 객체 [`nditer`](https://numpy.org/doc/2.5/reference/generated/numpy.nditer.html#numpy.nditer "(numpyref에서)")는 하나 이상의 배열의 모든 요소를 체계적인 방식으로 방문하는 유연한 방법을 많이 제공합니다. 이 페이지에서는 Python에서 배열에 대한 계산에 이 객체를 사용하는 몇 가지 기본적인 방법을 소개한 다음, Cython에서 안쪽 루프를 가속하는 방법으로 마무리합니다. [`nditer`](https://numpy.org/doc/2.5/reference/generated/numpy.nditer.html#numpy.nditer "(numpyref에서)")의 Python 노출은 C 배열 이터레이터 API를 비교적 그대로 매핑한 것이므로, 이 개념들은 C나 C++에서 배열 이터레이션을 다루는 데도 도움이 됩니다.

## 단일 배열 이터레이션

[`nditer`](https://numpy.org/doc/2.5/reference/generated/numpy.nditer.html#numpy.nditer "(numpyref에서)")로 할 수 있는 가장 기본적인 작업은 배열의 모든 요소를 방문하는 것입니다. 표준 Python 이터레이터 인터페이스를 사용하여 각 요소가 하나씩 제공됩니다.

예

```python
>>> import numpy as np
```

```python
>>> a = np.arange(6).reshape(2,3)
>>> for x in np.nditer(a):
...     print(x, end=' ')
...
0 1 2 3 4 5
```

이 이터레이션에서 알아 두어야 할 중요한 점은 표준 C 또는 Fortran 순서를 사용하는 대신 배열의 메모리 레이아웃과 일치하도록 순서가 선택된다는 것입니다. 이는 접근 효율을 위한 것으로, 기본적으로는 특정 순서에 신경 쓰지 않고 단지 각 요소를 방문하고자 한다는 생각을 반영합니다. 앞의 배열의 전치를 이터레이션한 것과 그 전치를 C 순서로 복사한 사본을 비교해 보면 이를 알 수 있습니다.

예

```python
>>> import numpy as np
```

```python
>>> a = np.arange(6).reshape(2,3)
>>> for x in np.nditer(a.T):
...     print(x, end=' ')
...
0 1 2 3 4 5
```

```python
>>> for x in np.nditer(a.T.copy(order='C')):
...     print(x, end=' ')
...
0 3 1 4 2 5
```

*a*와 *a.T*의 요소는 모두 같은 순서, 즉 메모리에 저장된 순서로 순회되지만, *a.T.copy(order=’C’)*의 요소는 다른 메모리 레이아웃에 놓였으므로 다른 순서로 방문됩니다.

### 이터레이션 순서 제어하기

메모리에서 요소가 배치된 방식과 관계없이 배열의 요소를 특정 순서로 방문하는 것이 중요할 때가 있습니다. [`nditer`](https://numpy.org/doc/2.5/reference/generated/numpy.nditer.html#numpy.nditer "(numpyref에서)") 객체는 이터레이션의 이러한 측면을 제어하기 위한 *order* 매개변수를 제공합니다. 위에서 설명한 동작을 하는 기본값은 기존 순서를 유지하는 order=’K’입니다. C 순서의 경우 order=’C’로, Fortran 순서의 경우 order=’F’로 재정의할 수 있습니다.

예

```python
>>> import numpy as np
```

```python
>>> a = np.arange(6).reshape(2,3)
>>> for x in np.nditer(a, order='F'):
...     print(x, end=' ')
...
0 3 1 4 2 5
>>> for x in np.nditer(a.T, order='C'):
...     print(x, end=' ')
...
0 3 1 4 2 5
```

### 배열 값 수정하기

기본적으로 [`nditer`](https://numpy.org/doc/2.5/reference/generated/numpy.nditer.html#numpy.nditer "(numpyref에서)")는 입력 피연산자를 읽기 전용 객체로 취급합니다. 배열 요소를 수정할 수 있으려면 피연산자별 플래그 *‘readwrite’* 또는 *‘writeonly’*를 사용하여 읽기-쓰기 모드나 쓰기 전용 모드를 지정해야 합니다.

그러면 nditer는 수정할 수 있는 쓰기 가능한 버퍼 배열을 산출합니다. 그러나 이터레이션이 끝나면 nditer가 이 버퍼 데이터를 원래 배열로 다시 복사해야 하므로, 다음 두 가지 방법 중 하나로 이터레이션이 끝났음을 알려야 합니다.

- [`with`](../../python/reference/compound_stmts.md#with "(in Python v3.15)") 문을 사용하여 nditer를 컨텍스트 관리자로 사용합니다. 컨텍스트를 빠져나갈 때 임시 데이터가 다시 기록됩니다.
- 이터레이션이 끝나면 이터레이터의 `close` 메서드를 호출합니다. 그러면 다시 쓰기(write-back)가 일어납니다.

`close`가 호출되거나 컨텍스트를 빠져나가면 nditer는 더 이상 이터레이션할 수 없습니다.

예

```python
>>> import numpy as np
```

```python
>>> a = np.arange(6).reshape(2,3)
>>> a
array([[0, 1, 2],
       [3, 4, 5]])
>>> with np.nditer(a, op_flags=['readwrite']) as it:
...    for x in it:
...        x[...] = 2 * x
...
>>> a
array([[ 0,  2,  4],
       [ 6,  8, 10]])
```

이전 버전의 numpy를 지원해야 하는 코드를 작성한다면, 1.15 이전에는 [`nditer`](https://numpy.org/doc/2.5/reference/generated/numpy.nditer.html#numpy.nditer "(numpyref에서)")가 컨텍스트 관리자가 아니었고 `close` 메서드도 없었다는 점에 유의하세요. 대신 소멸자에 의존하여 버퍼의 다시 쓰기를 시작했습니다.

### 외부 루프 사용하기

지금까지의 모든 예에서는 루프 로직이 모두 이터레이터 내부에 있으므로 이터레이터가 *a*의 요소를 한 번에 하나씩 제공했습니다. 이는 간단하고 편리하지만 그다지 효율적이지는 않습니다. 더 나은 방법은 1차원의 가장 안쪽 루프를 이터레이터 외부인 여러분의 코드로 옮기는 것입니다. 이렇게 하면 방문하는 요소들의 더 큰 덩어리에 NumPy의 벡터화된 연산을 사용할 수 있습니다.

[`nditer`](https://numpy.org/doc/2.5/reference/generated/numpy.nditer.html#numpy.nditer "(numpyref에서)")는 안쪽 루프에 가능한 한 큰 덩어리를 제공하려고 합니다. ‘C’와 ‘F’ 순서를 강제하면 외부 루프의 크기가 달라집니다. 이 모드는 이터레이터 플래그를 지정하여 활성화합니다.

네이티브 메모리 순서를 유지하는 기본값에서는 이터레이터가 하나의 1차원 덩어리를 제공할 수 있지만, Fortran 순서를 강제하면 요소가 두 개씩인 덩어리 세 개를 제공해야 한다는 점을 살펴보세요.

예

```python
>>> import numpy as np
```

```python
>>> a = np.arange(6).reshape(2,3)
>>> for x in np.nditer(a, flags=['external_loop']):
...     print(x, end=' ')
...
[0 1 2 3 4 5]
```

```python
>>> for x in np.nditer(a, flags=['external_loop'], order='F'):
...     print(x, end=' ')
...
[0 3] [1 4] [2 5]
```

### 인덱스 또는 다중 인덱스 추적하기

이터레이션하는 동안 현재 요소의 인덱스를 계산에 사용하고 싶을 수 있습니다. 예를 들어 배열의 요소를 메모리 순서로 방문하되, C 순서, Fortran 순서 또는 다차원 인덱스를 사용하여 다른 배열의 값을 조회하고 싶을 수 있습니다.

인덱스는 이터레이터 객체 자체가 추적하며, 요청한 것에 따라 *index* 또는 *multi_index* 프로퍼티를 통해 접근할 수 있습니다. 아래 예는 인덱스의 진행을 보여 주는 출력입니다.

예

```python
>>> import numpy as np
```

```python
>>> a = np.arange(6).reshape(2,3)
>>> it = np.nditer(a, flags=['f_index'])
>>> for x in it:
...     print("%d <%d>" % (x, it.index), end=' ')
...
0 <0> 1 <2> 2 <4> 3 <1> 4 <3> 5 <5>
```

```python
>>> it = np.nditer(a, flags=['multi_index'])
>>> for x in it:
...     print("%d <%s>" % (x, it.multi_index), end=' ')
...
0 <(0, 0)> 1 <(0, 1)> 2 <(0, 2)> 3 <(1, 0)> 4 <(1, 1)> 5 <(1, 2)>
```

```python
>>> with np.nditer(a, flags=['multi_index'], op_flags=['writeonly']) as it:
...     for x in it:
...         x[...] = it.multi_index[1] - it.multi_index[0]
...
>>> a
array([[ 0,  1,  2],
       [-1,  0,  1]])
```

인덱스나 다중 인덱스를 추적하는 것은 요소마다 다른 인덱스 값이 필요하므로 외부 루프를 사용하는 것과 호환되지 않습니다. 이 플래그들을 함께 사용하려고 하면 [`nditer`](https://numpy.org/doc/2.5/reference/generated/numpy.nditer.html#numpy.nditer "(numpyref에서)") 객체가 예외를 발생시킵니다.

예

```python
>>> import numpy as np
```

```python
>>> a = np.zeros((2,3))
>>> it = np.nditer(a, flags=['c_index', 'external_loop'])
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
ValueError: Iterator flag EXTERNAL_LOOP cannot be used if an index or multi-index is being tracked
```

### 다른 방식의 루프와 요소 접근

이터레이션하는 동안 프로퍼티에 더 쉽게 접근할 수 있도록 [`nditer`](https://numpy.org/doc/2.5/reference/generated/numpy.nditer.html#numpy.nditer "(numpyref에서)")에는 이터레이터 객체 자체를 명시적으로 다루는 다른 이터레이션 구문이 있습니다. 이 루프 구조에서는 이터레이터를 인덱싱하여 현재 값에 접근할 수 있습니다. 추적되는 인덱스와 같은 다른 프로퍼티는 이전과 같습니다. 아래 예는 앞 절의 예와 동일한 결과를 만듭니다.

예

```python
>>> import numpy as np
```

```python
>>> a = np.arange(6).reshape(2,3)
>>> it = np.nditer(a, flags=['f_index'])
>>> while not it.finished:
...     print("%d <%d>" % (it[0], it.index), end=' ')
...     is_not_finished = it.iternext()
...
0 <0> 1 <2> 2 <4> 3 <1> 4 <3> 5 <5>
```

```python
>>> it = np.nditer(a, flags=['multi_index'])
>>> while not it.finished:
...     print("%d <%s>" % (it[0], it.multi_index), end=' ')
...     is_not_finished = it.iternext()
...
0 <(0, 0)> 1 <(0, 1)> 2 <(0, 2)> 3 <(1, 0)> 4 <(1, 1)> 5 <(1, 2)>
```

```python
>>> with np.nditer(a, flags=['multi_index'], op_flags=['writeonly']) as it:
...     while not it.finished:
...         it[0] = it.multi_index[1] - it.multi_index[0]
...         is_not_finished = it.iternext()
...
>>> a
array([[ 0,  1,  2],
       [-1,  0,  1]])
```

### 배열 요소 버퍼링하기

이터레이션 순서를 강제할 때, 일정한 스트라이드로는 적절한 순서로 요소를 방문할 수 없으므로 외부 루프 옵션이 요소를 더 작은 덩어리로 제공할 수 있다는 것을 살펴보았습니다. C 코드를 작성할 때는 일반적으로 괜찮지만, 순수 Python 코드에서는 성능이 크게 저하될 수 있습니다.

버퍼링 모드를 활성화하면 이터레이터가 안쪽 루프에 제공하는 덩어리를 더 크게 만들 수 있어 Python 인터프리터의 오버헤드가 크게 줄어듭니다. Fortran 이터레이션 순서를 강제하는 예에서 버퍼링을 활성화하면 안쪽 루프가 모든 요소를 한 번에 볼 수 있습니다.

예

```python
>>> import numpy as np
```

```python
>>> a = np.arange(6).reshape(2,3)
>>> for x in np.nditer(a, flags=['external_loop'], order='F'):
...     print(x, end=' ')
...
[0 3] [1 4] [2 5]
```

```python
>>> for x in np.nditer(a, flags=['external_loop','buffered'], order='F'):
...     print(x, end=' ')
...
[0 3 1 4 2 5]
```

### 특정 데이터 타입으로 이터레이션하기

배열을 저장된 것과 다른 데이터 타입으로 취급해야 할 때가 있습니다. 예를 들어 다루는 배열이 32비트 부동소수점이더라도 모든 계산을 64비트 부동소수점으로 하고 싶을 수 있습니다. 저수준 C 코드를 작성하는 경우를 제외하면, 일반적으로 안쪽 루프에서 직접 데이터 타입을 캐스팅하는 대신 이터레이터가 복사나 버퍼링을 처리하게 하는 것이 좋습니다.

이를 가능하게 하는 메커니즘은 임시 사본과 버퍼링 모드 두 가지입니다. 임시 사본을 사용하면 새 데이터 타입으로 배열 전체의 사본을 만든 다음 그 사본에서 이터레이션합니다. 쓰기 접근은 모든 이터레이션이 완료된 후 원래 배열을 갱신하는 모드를 통해 허용됩니다. 임시 사본의 주요 단점은, 특히 이터레이션 데이터 타입의 항목 크기가 원래 것보다 큰 경우 임시 사본이 많은 양의 메모리를 사용할 수 있다는 것입니다.

버퍼링 모드는 메모리 사용 문제를 완화하며 임시 사본을 만드는 것보다 캐시 친화적입니다. 이터레이터 외부에서 배열 전체가 한꺼번에 필요한 특수한 경우를 제외하면 임시 복사보다 버퍼링을 권장합니다. NumPy 내부에서는 ufunc와 다른 함수들이 최소한의 메모리 오버헤드로 유연한 입력을 지원하기 위해 버퍼링을 사용합니다.

이 예에서는 음수의 제곱근을 구할 수 있도록 입력 배열을 복소수 데이터 타입으로 취급합니다. 사본이나 버퍼링 모드를 활성화하지 않으면 데이터 타입이 정확히 일치하지 않을 때 이터레이터가 예외를 발생시킵니다.

예

```python
>>> import numpy as np
```

```python
>>> a = np.arange(6).reshape(2,3) - 3
>>> for x in np.nditer(a, op_dtypes=['complex128']):
...     print(np.sqrt(x), end=' ')
...
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
TypeError: Iterator operand required copying or buffering, but neither copying nor buffering was enabled
```

복사 모드에서는 ‘copy’를 피연산자별 플래그로 지정합니다. 이는 피연산자별로 제어할 수 있게 하기 위한 것입니다. 버퍼링 모드는 이터레이터 플래그로 지정합니다.

예

```python
>>> import numpy as np
```

```python
>>> a = np.arange(6).reshape(2,3) - 3
>>> for x in np.nditer(a, op_flags=['readonly','copy'],
...                 op_dtypes=['complex128']):
...     print(np.sqrt(x), end=' ')
...
1.7320508075688772j 1.4142135623730951j 1j 0j (1+0j) (1.4142135623730951+0j)
```

```python
>>> for x in np.nditer(a, flags=['buffered'], op_dtypes=['complex128']):
...     print(np.sqrt(x), end=' ')
...
1.7320508075688772j 1.4142135623730951j 1j 0j (1+0j) (1.4142135623730951+0j)
```

이터레이터는 NumPy의 캐스팅 규칙을 사용하여 특정 변환이 허용되는지 결정합니다. 기본적으로 ‘safe’ 캐스팅을 강제합니다. 예를 들어 이는 64비트 부동소수점 배열을 32비트 부동소수점 배열로 취급하려고 하면 예외가 발생한다는 뜻입니다. 많은 경우 ‘same_kind’ 규칙이 사용하기에 가장 합리적입니다. 이 규칙은 64비트에서 32비트 부동소수점으로의 변환은 허용하지만 부동소수점에서 정수로, 또는 복소수에서 부동소수점으로의 변환은 허용하지 않기 때문입니다.

예

```python
>>> import numpy as np
```

```python
>>> a = np.arange(6.)
>>> for x in np.nditer(a, flags=['buffered'], op_dtypes=['float32']):
...     print(x, end=' ')
...
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
TypeError: Iterator operand 0 dtype could not be cast from dtype('float64') to dtype('float32') according to the rule 'safe'
```

```python
>>> for x in np.nditer(a, flags=['buffered'], op_dtypes=['float32'],
...                 casting='same_kind'):
...     print(x, end=' ')
...
0.0 1.0 2.0 3.0 4.0 5.0
```

```python
>>> for x in np.nditer(a, flags=['buffered'], op_dtypes=['int32'], casting='same_kind'):
...     print(x, end=' ')
...
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
TypeError: Iterator operand 0 dtype could not be cast from dtype('float64') to dtype('int32') according to the rule 'same_kind'
```

읽기-쓰기 또는 쓰기 전용 피연산자를 사용할 때는 원래 데이터 타입으로 되돌리는 변환에 주의해야 합니다. 흔한 경우는 안쪽 루프를 64비트 부동소수점으로 구현하고 ‘same_kind’ 캐스팅을 사용하여 다른 부동소수점 타입도 처리할 수 있게 하는 것입니다. 읽기 전용 모드에서는 정수 배열을 제공할 수 있지만, 읽기-쓰기 모드에서는 배열로 되돌리는 변환이 캐스팅 규칙을 위반하므로 예외가 발생합니다.

예

```python
>>> import numpy as np
```

```python
>>> a = np.arange(6)
>>> for x in np.nditer(a, flags=['buffered'], op_flags=['readwrite'],
...                 op_dtypes=['float64'], casting='same_kind'):
...     x[...] = x / 2.0
...
Traceback (most recent call last):
  File "<stdin>", line 2, in <module>
TypeError: Iterator requested dtype could not be cast from dtype('float64') to dtype('int64'), the operand 0 dtype, according to the rule 'same_kind'
```

## 브로드캐스팅 배열 이터레이션

NumPy에는 형상이 다른 배열을 다루기 위한 규칙이 있으며, 함수가 요소별로 결합되는 여러 피연산자를 받을 때마다 적용됩니다. 이를 [브로드캐스팅](../user/basics.ufuncs.md#ufuncs-broadcasting)이라고 합니다. 이러한 함수를 작성해야 할 때 [`nditer`](https://numpy.org/doc/2.5/reference/generated/numpy.nditer.html#numpy.nditer "(numpyref에서)") 객체가 이 규칙을 대신 적용해 줄 수 있습니다.

예로서 1차원 배열과 2차원 배열을 함께 브로드캐스팅한 결과를 출력합니다.

예

```python
>>> import numpy as np
```

```python
>>> a = np.arange(3)
>>> b = np.arange(6).reshape(2,3)
>>> for x, y in np.nditer([a,b]):
...     print("%d:%d" % (x,y), end=' ')
...
0:0 1:1 2:2 0:3 1:4 2:5
```

브로드캐스팅 오류가 발생하면 이터레이터는 문제를 진단하는 데 도움이 되도록 입력 형상이 포함된 예외를 발생시킵니다.

예

```python
>>> import numpy as np
```

```python
>>> a = np.arange(2)
>>> b = np.arange(6).reshape(2,3)
>>> for x, y in np.nditer([a,b]):
...     print("%d:%d" % (x,y), end=' ')
...
Traceback (most recent call last):
...
ValueError: operands could not be broadcast together with shapes (2,) (2,3)
```

### 이터레이터가 할당하는 출력 배열

NumPy 함수에서 흔한 경우는 입력의 브로드캐스팅을 기반으로 출력을 할당하고, 추가로 제공되면 결과가 저장되는 ‘out’이라는 선택적 매개변수를 두는 것입니다. [`nditer`](https://numpy.org/doc/2.5/reference/generated/numpy.nditer.html#numpy.nditer "(numpyref에서)") 객체는 이 메커니즘을 매우 쉽게 지원할 수 있는 편리한 관용구를 제공합니다.

입력을 제곱하는 [`square`](https://numpy.org/doc/2.5/reference/generated/numpy.square.html#numpy.square "(numpyref에서)") 함수를 만들어 이것이 어떻게 동작하는지 보여 드리겠습니다. ‘out’ 매개변수 지원을 제외한 최소한의 함수 정의부터 시작합시다.

예

```python
>>> import numpy as np
```

```python
>>> def square(a):
...     with np.nditer([a, None]) as it:
...         for x, y in it:
...             y[...] = x*x
...         return it.operands[1]
...
>>> square([1,2,3])
array([1, 4, 9])
```

기본적으로 [`nditer`](https://numpy.org/doc/2.5/reference/generated/numpy.nditer.html#numpy.nditer "(numpyref에서)")는 None으로 전달된 피연산자에 대해 ‘allocate’와 ‘writeonly’ 플래그를 사용합니다. 따라서 이터레이터에 두 개의 피연산자만 제공하면 나머지는 이터레이터가 처리했습니다.

‘out’ 매개변수를 추가할 때는 이 플래그들을 명시적으로 제공해야 합니다. 누군가 ‘out’으로 배열을 전달하면 이터레이터의 기본값이 ‘readonly’가 되어 안쪽 루프가 실패하기 때문입니다. 입력 배열의 기본값이 ‘readonly’인 이유는 의도치 않게 축약 연산을 일으키는 혼란을 막기 위해서입니다. 기본값이 ‘readwrite’라면 모든 브로드캐스팅 연산이 축약도 일으키게 되는데, 이 주제는 이 문서의 뒷부분에서 다룹니다.

이 김에 출력이 브로드캐스팅되는 것을 막는 ‘no_broadcast’ 플래그도 도입합시다. 각 출력에 대해 입력 값이 하나만 필요하므로 이는 중요합니다. 둘 이상의 입력 값을 집계하는 것은 특별한 처리가 필요한 축약 연산입니다. 축약은 이터레이터 플래그에서 명시적으로 활성화해야 하므로 이미 오류가 발생하기는 하지만, 브로드캐스팅을 비활성화했을 때 나오는 오류 메시지가 최종 사용자에게 훨씬 더 이해하기 쉽습니다. square 함수를 축약으로 일반화하는 방법을 보려면 Cython에 관한 절의 제곱합 함수를 살펴보세요.

완전성을 위해 ‘external_loop’와 ‘buffered’ 플래그도 추가합니다. 성능상의 이유로 일반적으로 이 플래그들이 필요하기 때문입니다.

예

```python
>>> import numpy as np
```

```python
>>> def square(a, out=None):
...     it = np.nditer([a, out],
...             flags = ['external_loop', 'buffered'],
...             op_flags = [['readonly'],
...                         ['writeonly', 'allocate', 'no_broadcast']])
...     with it:
...         for x, y in it:
...             y[...] = x*x
...         return it.operands[1]
...
```

```python
>>> square([1,2,3])
array([1, 4, 9])
```

```python
>>> b = np.zeros((3,))
>>> square([1,2,3], out=b)
array([1.,  4.,  9.])
>>> b
array([1.,  4.,  9.])
```

```python
>>> square(np.arange(6).reshape(2,3), out=b)
Traceback (most recent call last):
  ...
ValueError: non-broadcastable output operand with shape (3,) doesn't
match the broadcast shape (2,3)
```

### 외적 이터레이션

모든 이항 연산은 [`outer`](https://numpy.org/doc/2.5/reference/generated/numpy.outer.html#numpy.outer "(numpyref에서)")에서처럼 외적 방식의 배열 연산으로 확장할 수 있으며, [`nditer`](https://numpy.org/doc/2.5/reference/generated/numpy.nditer.html#numpy.nditer "(numpyref에서)") 객체는 피연산자의 축을 명시적으로 매핑하여 이를 수행하는 방법을 제공합니다. [`newaxis`](constants.md#numpy.newaxis "numpy.newaxis") 인덱싱으로도 할 수 있지만, 여기서는 중간 뷰 없이 nditer의 *op_axes* 매개변수를 직접 사용하여 수행하는 방법을 보여 드리겠습니다.

첫 번째 피연산자의 차원을 두 번째 피연산자의 차원 앞에 놓는 간단한 외적을 수행합니다. *op_axes* 매개변수에는 피연산자마다 축의 리스트가 하나씩 필요하며, 이터레이터의 축에서 피연산자의 축으로의 매핑을 제공합니다.

첫 번째 피연산자가 1차원이고 두 번째 피연산자가 2차원이라고 합시다. 이터레이터는 3차원이 되므로 *op_axes*에는 요소가 3개인 리스트가 두 개 있게 됩니다. 첫 번째 리스트는 첫 번째 피연산자의 유일한 축을 선택하고 나머지 이터레이터 축에 대해서는 -1이므로 최종 결과는 [0, -1, -1]입니다. 두 번째 리스트는 두 번째 피연산자의 두 축을 선택하지만, 첫 번째 피연산자에서 선택한 축과 겹치지 않아야 합니다. 이 리스트는 [-1, 0, 1]입니다. 출력 피연산자는 표준 방식으로 이터레이터 축에 매핑되므로 또 다른 리스트를 구성하는 대신 None을 제공할 수 있습니다.

안쪽 루프의 연산은 간단한 곱셈입니다. 외적과 관련된 모든 것은 이터레이터 설정에서 처리됩니다.

예

```python
>>> import numpy as np
```

```python
>>> a = np.arange(3)
>>> b = np.arange(8).reshape(2,4)
>>> it = np.nditer([a, b, None], flags=['external_loop'],
...             op_axes=[[0, -1, -1], [-1, 0, 1], None])
>>> with it:
...     for x, y, z in it:
...         z[...] = x*y
...     result = it.operands[2]  # same as z
...
>>> result
array([[[ 0,  0,  0,  0],
        [ 0,  0,  0,  0]],
        [[ 0,  1,  2,  3],
        [ 4,  5,  6,  7]],
        [[ 0,  2,  4,  6],
        [ 8, 10, 12, 14]]])
```

이터레이터가 닫히면 `operands`에 접근할 수 없으므로 컨텍스트 관리자 안에서 만든 참조를 사용해야 합니다.

### 축약 이터레이션

쓰기 가능한 피연산자의 요소가 전체 이터레이션 공간보다 적을 때마다 그 피연산자는 축약되고 있는 것입니다. [`nditer`](https://numpy.org/doc/2.5/reference/generated/numpy.nditer.html#numpy.nditer "(numpyref에서)") 객체는 모든 축약 피연산자를 읽기-쓰기로 표시할 것을 요구하며, ‘reduce_ok’가 이터레이터 플래그로 제공된 경우에만 축약을 허용합니다.

간단한 예로 배열의 모든 요소의 합을 구하는 경우를 생각해 봅시다.

예

```python
>>> import numpy as np
```

```python
>>> a = np.arange(24).reshape(2,3,4)
>>> b = np.array(0)
>>> with np.nditer([a, b], flags=['reduce_ok'],
...                     op_flags=[['readonly'], ['readwrite']]) as it:
...     for x,y in it:
...         y[...] += x
...
>>> b
array(276)
>>> np.sum(a)
276
```

축약과 할당된 피연산자를 결합할 때는 조금 더 까다롭습니다. 이터레이션을 시작하기 전에 모든 축약 피연산자를 시작 값으로 초기화해야 합니다. 다음은 *a*의 마지막 축을 따라 합을 구하면서 이를 수행하는 방법입니다.

예

```python
>>> import numpy as np
```

```python
>>> a = np.arange(24).reshape(2,3,4)
>>> it = np.nditer([a, None], flags=['reduce_ok'],
...             op_flags=[['readonly'], ['readwrite', 'allocate']],
...             op_axes=[None, [0,1,-1]])
>>> with it:
...     it.operands[1][...] = 0
...     for x, y in it:
...         y[...] += x
...     result = it.operands[1]
...
>>> result
array([[ 6, 22, 38],
       [54, 70, 86]])
>>> np.sum(a, axis=2)
array([[ 6, 22, 38],
       [54, 70, 86]])
```

버퍼링된 축약을 수행하려면 설정 중에 또 다른 조정이 필요합니다. 보통 이터레이터 구성에는 읽기 가능한 배열의 첫 번째 데이터 버퍼를 버퍼로 복사하는 작업이 포함됩니다. 모든 축약 피연산자는 읽기 가능하므로 버퍼로 읽혀 들어갈 수 있습니다. 안타깝게도 이 버퍼링 작업이 완료된 후에 피연산자를 초기화하면 이터레이션이 시작되는 버퍼에 반영되지 않아 쓰레기 결과가 만들어집니다.

이터레이터 플래그 “delay_bufalloc”은 이터레이터가 할당한 축약 피연산자가 버퍼링과 함께 존재할 수 있게 하기 위한 것입니다. 이 플래그가 설정되면 이터레이터는 리셋을 받을 때까지 버퍼를 초기화하지 않은 상태로 두며, 리셋을 받은 후에는 일반적인 이터레이션을 할 준비가 됩니다. 버퍼링도 활성화하면 앞의 예는 다음과 같습니다.

예

```python
>>> import numpy as np
```

```python
>>> a = np.arange(24).reshape(2,3,4)
>>> it = np.nditer([a, None], flags=['reduce_ok',
...                                  'buffered', 'delay_bufalloc'],
...             op_flags=[['readonly'], ['readwrite', 'allocate']],
...             op_axes=[None, [0,1,-1]])
>>> with it:
...     it.operands[1][...] = 0
...     it.reset()
...     for x, y in it:
...         y[...] += x
...     result = it.operands[1]
...
>>> result
array([[ 6, 22, 38],
       [54, 70, 86]])
```

## 안쪽 루프를 Cython으로 옮기기

저수준 연산에서 정말 좋은 성능을 원한다면 C에서 제공되는 이터레이션 API를 직접 사용하는 것을 적극적으로 고려해야 하지만, C나 C++에 익숙하지 않은 사람에게는 Cython이 합리적인 성능 절충을 제공하는 좋은 중간 지점입니다. [`nditer`](https://numpy.org/doc/2.5/reference/generated/numpy.nditer.html#numpy.nditer "(numpyref에서)") 객체의 경우, 이는 브로드캐스팅, dtype 변환, 버퍼링은 이터레이터가 처리하게 하고 안쪽 루프는 Cython에 맡긴다는 뜻입니다.

예제로 제곱합 함수를 만들어 보겠습니다. 먼저 이 함수를 간단한 Python으로 구현해 봅시다. numpy [`sum`](../../python/builtins/functions.md#sum "(in Python v3.15)") 함수와 비슷한 ‘axis’ 매개변수를 지원하려고 하므로 *op_axes* 매개변수를 위한 리스트를 구성해야 합니다. 다음과 같은 모습입니다.

예

```python
>>> def axis_to_axeslist(axis, ndim):
...     if axis is None:
...         return [-1] * ndim
...     else:
...         if type(axis) is not tuple:
...             axis = (axis,)
...         axeslist = [1] * ndim
...         for i in axis:
...             axeslist[i] = -1
...         ax = 0
...         for i in range(ndim):
...             if axeslist[i] != -1:
...                 axeslist[i] = ax
...                 ax += 1
...         return axeslist
...
>>> def sum_squares_py(arr, axis=None, out=None):
...     axeslist = axis_to_axeslist(axis, arr.ndim)
...     it = np.nditer([arr, out], flags=['reduce_ok',
...                                       'buffered', 'delay_bufalloc'],
...                 op_flags=[['readonly'], ['readwrite', 'allocate']],
...                 op_axes=[None, axeslist],
...                 op_dtypes=['float64', 'float64'])
...     with it:
...         it.operands[1][...] = 0
...         it.reset()
...         for x, y in it:
...             y[...] += x*x
...         return it.operands[1]
...
>>> a = np.arange(6).reshape(2,3)
>>> sum_squares_py(a)
array(55.)
>>> sum_squares_py(a, axis=-1)
array([  5.,  50.])
```

이 함수를 Cython으로 바꾸기 위해 안쪽 루프(y[…] += x*x)를 float64 dtype에 특화된 Cython 코드로 교체합니다. ‘external_loop’ 플래그가 활성화되어 있으면 안쪽 루프에 제공되는 배열은 항상 1차원이므로 검사할 것이 거의 없습니다.

sum_squares.pyx의 코드는 다음과 같습니다:

```python
import numpy as np
cimport numpy as np
cimport cython

def axis_to_axeslist(axis, ndim):
    if axis is None:
        return [-1] * ndim
    else:
        if type(axis) is not tuple:
            axis = (axis,)
        axeslist = [1] * ndim
        for i in axis:
            axeslist[i] = -1
        ax = 0
        for i in range(ndim):
            if axeslist[i] != -1:
                axeslist[i] = ax
                ax += 1
        return axeslist

@cython.boundscheck(False)
def sum_squares_cy(arr, axis=None, out=None):
    cdef np.ndarray[double] x
    cdef np.ndarray[double] y
    cdef int size
    cdef double value

    axeslist = axis_to_axeslist(axis, arr.ndim)
    it = np.nditer([arr, out], flags=['reduce_ok', 'external_loop',
                                      'buffered', 'delay_bufalloc'],
                op_flags=[['readonly'], ['readwrite', 'allocate']],
                op_axes=[None, axeslist],
                op_dtypes=['float64', 'float64'])
    with it:
        it.operands[1][...] = 0
        it.reset()
        for xarr, yarr in it:
            x = xarr
            y = yarr
            size = x.shape[0]
            for i in range(size):
               value = x[i]
               y[i] = y[i] + value * value
        return it.operands[1]
```

이 컴퓨터에서는 .pyx 파일을 모듈로 빌드하는 과정이 다음과 같았지만, 시스템 구성에 맞는 세부 사항을 알려 주는 Cython 튜토리얼을 찾아야 할 수도 있습니다:

```python
$ cython sum_squares.pyx
$ gcc -shared -pthread -fPIC -fwrapv -O2 -Wall -I/usr/include/python2.7 -fno-strict-aliasing -o sum_squares.so sum_squares.c
```

이것을 Python 인터프리터에서 실행하면 네이티브 Python/NumPy 코드와 같은 답이 나옵니다.

예

```python
>>> from sum_squares import sum_squares_cy
>>> a = np.arange(6).reshape(2,3)
>>> sum_squares_cy(a)
array(55.0)
>>> sum_squares_cy(a, axis=-1)
array([  5.,  50.])
```

IPython에서 간단히 시간을 측정해 보면, Cython 안쪽 루프의 줄어든 오버헤드와 메모리 할당 덕분에 간단한 Python 코드와 NumPy의 내장 sum 함수를 사용한 표현식 모두에 비해 속도가 크게 향상되는 것을 볼 수 있습니다:

```python
>>> a = np.random.rand(1000,1000)

>>> timeit sum_squares_py(a, axis=-1)
10 loops, best of 3: 37.1 ms per loop

>>> timeit np.sum(a*a, axis=-1)
10 loops, best of 3: 20.9 ms per loop

>>> timeit sum_squares_cy(a, axis=-1)
100 loops, best of 3: 11.8 ms per loop

>>> np.all(sum_squares_cy(a, axis=-1) == np.sum(a*a, axis=-1))
True

>>> np.all(sum_squares_py(a, axis=-1) == np.sum(a*a, axis=-1))
True
```
