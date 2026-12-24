<!-- 원문: https://numpy.org/doc/stable/reference/arrays.classes.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 표준 배열 서브클래스

참고

`numpy.ndarray`를 서브클래싱하는 것은 가능하지만, 분산 계산을 위한 dask 배열이나 GPU 기반 계산을 위한 cupy 배열처럼 동작이 *수정된* 배열을 만드는 것이 목표라면 서브클래싱은 권장하지 않습니다. 대신 numpy의 [디스패치 메커니즘](../user/basics.dispatch.md#basics-dispatch)을 사용하는 것을 권장합니다.

필요하다면 (Python이나 C에서) [`ndarray`](generated/numpy.ndarray.md#numpy.ndarray "numpy.ndarray")를 상속할 수 있습니다. 따라서 ndarray는 여러 유용한 클래스의 토대가 될 수 있습니다. 배열 객체를 서브클래싱할지, 아니면 단순히 핵심 배열 구성 요소를 새 클래스의 내부 부품으로 사용할지는 어려운 결정인 경우가 많으며, 단순한 선택의 문제일 수도 있습니다. NumPy에는 새 객체가 다른 배열 객체와 상호 작용하는 방식을 단순하게 해 주는 여러 도구가 있으므로 결국 그 선택이 중요하지 않을 수도 있습니다. 이 문제를 단순화하는 한 가지 방법은 관심 있는 객체를 단일 배열로 대체할 수 있는지, 아니면 그 핵심에 실제로 둘 이상의 배열이 필요한지 자문해 보는 것입니다.

[`asarray`](generated/numpy.asarray.md#numpy.asarray "numpy.asarray")는 항상 기반 클래스 ndarray를 반환합니다. 배열 객체를 사용하는 방식이 ndarray의 어떤 서브클래스든 처리할 수 있다고 확신한다면, [`asanyarray`](https://numpy.org/doc/2.5/reference/generated/numpy.asanyarray.html#numpy.asanyarray "(numpyref에서)")를 사용하여 서브클래스가 서브루틴을 통해 더 깔끔하게 전파되도록 할 수 있습니다. 원칙적으로 서브클래스는 배열의 어떤 측면이든 재정의할 수 있으므로, 엄격한 지침에서는 [`asanyarray`](https://numpy.org/doc/2.5/reference/generated/numpy.asanyarray.html#numpy.asanyarray "(numpyref에서)")가 유용한 경우가 드물 것입니다. 그러나 배열 객체의 서브클래스 대부분은 버퍼 인터페이스나 배열의 어트리뷰트 같은 배열 객체의 특정 측면을 재정의하지 않습니다. 하지만 서브루틴이 배열의 임의의 서브클래스를 처리하지 못할 수 있는 이유를 보여 주는 중요한 예가 하나 있는데, 행렬(matrix)은 “*” 연산자를 요소별 곱셈이 아니라 행렬 곱셈으로 재정의합니다.

## 특수 어트리뷰트와 메서드

더 보기

[ndarray 서브클래싱](../user/basics.subclassing.md#basics-subclassing)

NumPy는 클래스가 사용자 정의할 수 있는 여러 훅을 제공합니다.

**class.__array_ufunc__(*ufunc*, *method*, inputs*, *kwargs*)**
  ndarray 서브클래스이든 아니든 어떤 클래스든 이 메서드를 정의하거나 None으로 설정하여 NumPy ufunc의 동작을 재정의할 수 있습니다. 이는 Python의 `__mul__`과 다른 이항 연산 루틴과 매우 비슷하게 동작합니다.

  - *ufunc*은 호출된 ufunc 객체입니다.
  - *method*는 어떤 Ufunc 메서드가 호출되었는지를 나타내는 문자열입니다(`"__call__"`, `"reduce"`, `"reduceat"`, `"accumulate"`, `"outer"`, `"inner"` 중 하나).
  - *inputs*는 `ufunc`에 대한 입력 인수의 튜플입니다.
  - *kwargs*는 ufunc의 선택적 입력 인수가 들어 있는 딕셔너리입니다. `out` 인수가 주어지면 위치 인수이든 키워드 인수이든 *kwargs*에 [`tuple`](../../python/builtins/stdtypes.md#tuple "(in Python v3.15)")로 전달됩니다. 자세한 내용은 [유니버설 함수(ufunc)](ufuncs.md#ufuncs)의 설명을 참고하세요.

  이 메서드는 연산의 결과를 반환하거나, 요청된 연산이 구현되어 있지 않으면 [`NotImplemented`](../../python/builtins/constants.md#NotImplemented "(in Python v3.15)")를 반환해야 합니다.

  입력, 출력, `where` 인수 중 하나에 [`__array_ufunc__`](#numpy.class.__array_ufunc__ "numpy.class.__array_ufunc__") 메서드가 있으면 ufunc *대신* 그 메서드가 실행됩니다. 둘 이상의 인수가 [`__array_ufunc__`](#numpy.class.__array_ufunc__ "numpy.class.__array_ufunc__")를 구현하면 슈퍼클래스보다 서브클래스, 출력보다 입력, `where`보다 출력을 먼저, 그 밖에는 왼쪽에서 오른쪽 순서로 시도합니다. [`NotImplemented`](../../python/builtins/constants.md#NotImplemented "(in Python v3.15)")가 아닌 것을 반환하는 첫 번째 루틴이 결과를 결정합니다. 모든 [`__array_ufunc__`](#numpy.class.__array_ufunc__ "numpy.class.__array_ufunc__") 연산이 [`NotImplemented`](../../python/builtins/constants.md#NotImplemented "(in Python v3.15)")를 반환하면 [`TypeError`](../../python/builtins/exceptions.md#TypeError "(in Python v3.15)")가 발생합니다.

  참고

  우리는 numpy 함수를 (일반화된) Ufunc로 다시 구현할 계획이며, 그렇게 되면 `__array_ufunc__` 메서드로 이 함수들을 재정의할 수 있게 됩니다. 가장 유력한 후보는 [`matmul`](generated/numpy.matmul.md#numpy.matmul "numpy.matmul")로, 현재는 Ufunc가 아니지만 일반화된 Ufunc(의 집합)로 비교적 쉽게 다시 작성할 수 있습니다. [`median`](generated/numpy.median.md#numpy.median "numpy.median"), [`amin`](https://numpy.org/doc/2.5/reference/generated/numpy.amin.html#numpy.amin "(numpyref에서)"), [`argsort`](generated/numpy.argsort.md#numpy.argsort "numpy.argsort")와 같은 함수도 마찬가지일 수 있습니다.

  `__hash__`와 `__iter__` 같은 Python의 다른 일부 특수 메서드와 마찬가지로, `__array_ufunc__ = None`으로 설정하여 클래스가 ufunc를 지원하지 *않는다*는 것을 나타낼 수 있습니다. `__array_ufunc__ = None`을 설정한 객체에 대해 ufunc를 호출하면 항상 [`TypeError`](../../python/builtins/exceptions.md#TypeError "(in Python v3.15)")가 발생합니다.

  [`__array_ufunc__`](#numpy.class.__array_ufunc__ "numpy.class.__array_ufunc__")의 존재는 `arr`이 [`ndarray`](generated/numpy.ndarray.md#numpy.ndarray "numpy.ndarray")이고 `obj`가 사용자 정의 클래스의 인스턴스일 때 [`ndarray`](generated/numpy.ndarray.md#numpy.ndarray "numpy.ndarray")가 `arr + obj`와 `arr < obj` 같은 이항 연산을 처리하는 방식에도 영향을 줍니다. 두 가지 가능성이 있습니다. `obj.__array_ufunc__`가 존재하고 None이 아니면 `ndarray.__add__`와 그 동류는 ufunc 장치에 위임합니다. 즉, `arr + obj`는 `np.add(arr, obj)`가 되고, 그다음 [`add`](generated/numpy.add.md#numpy.add "numpy.add")가 `obj.__array_ufunc__`를 호출합니다. 이는 배열처럼 동작하는 객체를 정의하려 할 때 유용합니다.

  반면 `obj.__array_ufunc__`가 None으로 설정되어 있으면 특수한 경우로서 `ndarray.__add__` 같은 특수 메서드가 이를 알아차리고 *무조건* [`TypeError`](../../python/builtins/exceptions.md#TypeError "(in Python v3.15)")를 발생시킵니다. 이는 이항 연산을 통해 배열과 상호 작용하지만 그 자체는 배열이 아닌 객체를 만들려 할 때 유용합니다. 예를 들어 단위 처리 시스템에 “미터” 단위를 나타내는 객체 `m`이 있고, 배열의 단위가 “미터”임을 나타내는 `arr * m` 구문은 지원하고 싶지만 ufunc나 그 밖의 방법으로 배열과 상호 작용하는 것은 원하지 않을 수 있습니다. 이는 `__array_ufunc__ = None`으로 설정하고 `__mul__`과 `__rmul__` 메서드를 정의하면 됩니다. (이는 항상 [`NotImplemented`](../../python/builtins/constants.md#NotImplemented "(in Python v3.15)")를 반환하는 `__array_ufunc__`를 작성하는 것이 `__array_ufunc__ = None`으로 설정하는 것과 똑같지는 않다는 뜻입니다. 전자의 경우 `arr + obj`는 [`TypeError`](../../python/builtins/exceptions.md#TypeError "(in Python v3.15)")를 발생시키지만, 후자의 경우에는 `__radd__` 메서드를 정의하여 이를 막을 수 있습니다.)

  위의 내용은 제자리 연산자에는 해당하지 않으며, 이 경우 [`ndarray`](generated/numpy.ndarray.md#numpy.ndarray "numpy.ndarray")는 절대로 [`NotImplemented`](../../python/builtins/constants.md#NotImplemented "(in Python v3.15)")를 반환하지 않습니다. 따라서 `arr += obj`는 항상 [`TypeError`](../../python/builtins/exceptions.md#TypeError "(in Python v3.15)")로 이어집니다. 이는 배열의 경우 제자리 연산을 일반적으로 단순한 역방향 연산으로 대체할 수 없기 때문입니다. (예를 들어 기본적으로 `arr += obj`는 `arr = arr + obj`로 변환되는데, 이렇게 되면 `arr`이 교체되어 제자리 배열 연산에서 기대하는 것과 어긋납니다.)

  참고

  `__array_ufunc__`를 정의하는 경우는 다음과 같습니다.

  - [`ndarray`](generated/numpy.ndarray.md#numpy.ndarray "numpy.ndarray")의 서브클래스가 아니라면, ndarray가 하는 것처럼 ufunc에 위임하는 `__add__`와 `__lt__` 같은 특수 메서드를 클래스에 정의하는 것을 권장합니다. 이렇게 하는 쉬운 방법은 `NDArrayOperatorsMixin`을 서브클래싱하는 것입니다.
  - [`ndarray`](generated/numpy.ndarray.md#numpy.ndarray "numpy.ndarray")를 서브클래싱한다면 모든 재정의 로직을 `__array_ufunc__`에 넣고 특수 메서드까지 재정의하지는 않는 것을 권장합니다. 이렇게 하면 클래스 계층이 ufunc 장치와 이항 연산 규칙에 의해 따로따로 결정되지 않고 한 곳에서만 결정됩니다. (이항 연산 규칙은 서브클래스의 특수 메서드를 우선합니다. 한 곳에서만 계층을 결정하도록 강제하는 다른 방법으로 [`__array_ufunc__`](#numpy.class.__array_ufunc__ "numpy.class.__array_ufunc__")를 None으로 설정하는 것이 있지만, 그러면 서브클래스가 ufunc와 전혀 동작하지 않게 되므로 매우 뜻밖이고 혼란스러울 것입니다.)
  - [`ndarray`](generated/numpy.ndarray.md#numpy.ndarray "numpy.ndarray")는 자체 [`__array_ufunc__`](#numpy.class.__array_ufunc__ "numpy.class.__array_ufunc__")를 정의하며, 이는 재정의가 있는 인수가 없으면 ufunc를 평가하고 그렇지 않으면 [`NotImplemented`](../../python/builtins/constants.md#NotImplemented "(in Python v3.15)")를 반환합니다. 이는 [`__array_ufunc__`](#numpy.class.__array_ufunc__ "numpy.class.__array_ufunc__")가 자기 클래스의 인스턴스를 [`ndarray`](generated/numpy.ndarray.md#numpy.ndarray "numpy.ndarray")로 변환하는 서브클래스에 유용할 수 있습니다. 그런 서브클래스는 `super().__array_ufunc__(*inputs, **kwargs)`를 사용하여 변환한 것을 슈퍼클래스에 넘기고, 필요하면 역변환한 뒤 최종적으로 결과를 반환할 수 있습니다. 이 방식의 장점은 동작을 확장하는 서브클래스의 계층을 만들 수 있도록 보장한다는 것입니다. 자세한 내용은 [ndarray 서브클래싱](../user/basics.subclassing.md#basics-subclassing)을 참고하세요.

**class.__array_function__(*func*, *types*, *args*, *kwargs*)**
  - `func`는 NumPy의 공개 API가 노출하는 임의의 콜러블이며, `func(*args, **kwargs)` 형태로 호출된 것입니다.
  - `types`는 원래의 NumPy 함수 호출에서 `__array_function__`을 구현하는 고유한 인수 타입의 컬렉션 [`collections.abc.Collection`](../../python/library/collections.abc.md#collections.abc.Collection "(in Python v3.15)")입니다.
  - 튜플 `args`와 딕셔너리 `kwargs`는 원래의 호출에서 그대로 전달됩니다.

  `__array_function__`을 구현하는 사람의 편의를 위해 `types`는 `'__array_function__'` 어트리뷰트가 있는 모든 인수 타입을 제공합니다. 이를 통해 다른 인수의 `__array_function__` 구현에 처리를 넘겨야 하는 경우를 빠르게 알아낼 수 있습니다. 구현은 `types`의 이터레이션 순서에 의존해서는 안 됩니다.

  `__array_function__` 구현의 대부분은 다음 두 가지 검사로 시작합니다.

  1. 주어진 함수가 오버로드하는 방법을 아는 함수인가?
  2. 모든 인수가 처리하는 방법을 아는 타입인가?

  이 조건이 성립하면 `__array_function__`은 `func(*args, **kwargs)`에 대한 자신의 구현을 호출한 결과를 반환해야 합니다. 그렇지 않으면 이 타입들이 함수를 구현하지 않는다는 것을 나타내는 센티널 값 `NotImplemented`를 반환해야 합니다.

  `__array_function__`의 반환값에 대한 일반적인 요구 사항은 없지만, 합리적인 구현이라면 대부분 함수의 인수 중 하나와 같은 타입의 배열을 반환해야 할 것입니다.

  `__array_function__` 구현을 등록하기 위한 사용자 정의 데코레이터(아래의 `implements`)를 정의하는 것도 편리할 수 있습니다.

  ```python
  HANDLED_FUNCTIONS = {}

  class MyArray:
      def __array_function__(self, func, types, args, kwargs):
          if func not in HANDLED_FUNCTIONS:
              return NotImplemented
          # Note: this allows subclasses that don't override
          # __array_function__ to handle MyArray objects
          if not all(issubclass(t, MyArray) for t in types):
              return NotImplemented
          return HANDLED_FUNCTIONS[func](*args, **kwargs)

  def implements(numpy_function):
      """Register an __array_function__ implementation for MyArray objects."""
      def decorator(func):
          HANDLED_FUNCTIONS[numpy_function] = func
          return func
      return decorator

  @implements(np.concatenate)
  def concatenate(arrays, axis=0, out=None):
      ...  # implementation of concatenate for MyArray objects

  @implements(np.broadcast_to)
  def broadcast_to(array, shape):
      ...  # implementation of broadcast_to for MyArray objects
  ```

  `__array_function__` 구현이 대응하는 NumPy 함수의 선택적 인수를 *모두* 포함할 필요는 없습니다(예를 들어 위의 `broadcast_to`는 관련 없는 `subok` 인수를 생략합니다). 선택적 인수는 NumPy 함수 호출에서 명시적으로 사용된 경우에만 `__array_function__`에 전달됩니다.

  `__add__` 같은 내장 특수 메서드의 경우와 마찬가지로, 올바르게 작성된 `__array_function__` 메서드는 알 수 없는 타입을 만나면 항상 `NotImplemented`를 반환해야 합니다. 그렇지 않으면 연산에 여러분의 객체도 포함되어 있을 때 다른 객체에서 NumPy 함수를 올바르게 재정의할 수 없게 됩니다.

  대체로 `__array_function__`을 사용한 디스패치 규칙은 `__array_ufunc__`의 규칙과 일치합니다. 구체적으로는 다음과 같습니다.

  - NumPy는 지정된 모든 입력에서 `__array_function__` 구현을 모아 순서대로 호출합니다. 슈퍼클래스보다 서브클래스를 먼저, 그 밖에는 왼쪽에서 오른쪽 순서로 호출합니다. 서브클래스가 관련된 일부 특수한 경우에는 Python의 [현재 동작](https://bugs.python.org/issue30140)과 약간 다릅니다.
  - `__array_function__` 구현은 `NotImplemented` 이외의 값을 반환하여 연산을 처리할 수 있음을 나타냅니다.
  - 모든 `__array_function__` 메서드가 `NotImplemented`를 반환하면 NumPy는 `TypeError`를 발생시킵니다.

  `__array_function__` 메서드가 존재하지 않으면 NumPy는 기본적으로 NumPy 배열에 사용하도록 만들어진 자체 구현을 호출합니다. 예를 들어 배열과 유사한 모든 인수가 Python 숫자나 리스트일 때 이런 경우가 생깁니다. (NumPy 배열에는 아래에 나오는 `__array_function__` 메서드가 있지만, NumPy 배열 서브클래스가 아닌 인수가 `__array_function__`을 구현하면 항상 `NotImplemented`를 반환합니다.)

  `__array_ufunc__`의 현재 동작과 한 가지 다른 점은 NumPy가 고유한 타입마다 *첫 번째* 인수에 대해서만 `__array_function__`을 호출한다는 것입니다. 이는 Python의 [반사된 메서드 호출 규칙](https://docs.python.org/3/reference/datamodel.html#object.__ror__)과 일치하며, 오버로드된 인수가 많을 때에도 오버로드 검사가 받아들일 만한 성능을 내도록 보장합니다.

**class.__array_finalize__(*obj*)**
  이 메서드는 시스템이 *obj*로부터 새 배열을 내부적으로 할당할 때마다 호출됩니다. 여기서 *obj*는 [`ndarray`](generated/numpy.ndarray.md#numpy.ndarray "numpy.ndarray")의 서브클래스(서브타입)입니다. 생성 후에 *self*의 어트리뷰트를 변경하거나(예를 들어 2차원 행렬임을 보장하기 위해) “부모”로부터 메타 정보를 갱신하는 데 사용할 수 있습니다. 서브클래스는 아무 일도 하지 않는 이 메서드의 기본 구현을 상속합니다.

**class.__array_wrap__(*array*, *context=None*, *return_scalar=False*)**
  모든 [ufunc](../user/basics.ufuncs.md#ufuncs-output-type)의 끝에서, 배열 우선순위가 가장 높은 입력 객체에 대해 또는 출력 객체가 지정된 경우 그 출력 객체에 대해 이 메서드가 호출됩니다. ufunc가 계산한 배열이 전달되고, 반환된 것이 무엇이든 사용자에게 전달됩니다. 서브클래스는 배열을 객체의 클래스의 새 인스턴스로 변환하는 이 메서드의 기본 구현을 상속합니다. 서브클래스는 이 메서드를 사용하여 배열을 사용자에게 반환하기 전에 출력 배열을 서브클래스의 인스턴스로 변환하고 메타데이터를 갱신할 수 있습니다.

  NumPy는 서브클래스 정보를 보존할 수 있도록 ufunc가 아닌 곳에서 컨텍스트 없이 이 함수를 호출할 수도 있습니다.

  버전 2.0에서 변경: 이제 `return_scalar`는 `False`(보통의 경우) 또는 NumPy가 스칼라를 반환할 것임을 나타내는 `True`로 전달됩니다. 서브클래스는 이 값을 무시하거나, NumPy와 더 비슷하게 동작하도록 `array[()]`를 반환할 수 있습니다.

  참고

  언젠가는 ufunc의 경우 [`__array_ufunc__`](#numpy.class.__array_ufunc__ "numpy.class.__array_ufunc__")를(그리고 [`numpy.squeeze`](generated/numpy.squeeze.md#numpy.squeeze "numpy.squeeze") 같은 다른 몇 가지 함수의 경우 [`__array_function__`](#numpy.class.__array_function__ "numpy.class.__array_function__")을) 사용하도록 하고 이 메서드를 사용 중단할 수 있기를 바랍니다.

**class.__array_priority__**
  이 어트리뷰트의 값은 반환할 객체의 Python 타입에 둘 이상의 가능성이 있는 상황에서 어떤 타입의 객체를 반환할지 결정하는 데 사용됩니다. 서브클래스는 이 어트리뷰트의 기본값 0.0을 상속합니다.

  참고

  ufunc의 경우 언젠가는 [`__array_ufunc__`](#numpy.class.__array_ufunc__ "numpy.class.__array_ufunc__")를 사용하도록 하고 이 메서드를 사용 중단할 수 있기를 바랍니다.

**class.__array__(*dtype=None*, *copy=None*)**
  객체에 정의된 경우 NumPy `ndarray`를 반환해야 합니다. 이 인터페이스를 구현하는 객체가 `np.array()` 같은 배열 강제 변환 함수에 전달되면 그 함수가 이 메서드를 호출합니다.

  서드파티의 `__array__` 구현은 `dtype`과 `copy` 인수를 받아야 합니다.

  버전 NumPy부터 폐지됨: 2.0 NumPy 2부터 `copy`와 `dtype`을 구현하지 않는 것은 사용 중단되었습니다. 이를 추가할 때는 `copy`가 올바르게 동작하도록 해야 합니다.

  - `dtype`은 반환되는 배열에 요청된 데이터 타입이며, (사용자가 요청한 경우에만) NumPy가 위치 인수로 전달합니다. NumPy가 결과를 확인하고 필요하면 `dtype`으로 캐스팅하므로 `dtype`을 무시해도 괜찮습니다. NumPy에 의존하지 않고 데이터를 요청된 dtype으로 강제 변환하는 것이 더 효율적이라면 라이브러리에서 처리해야 합니다.
  - `copy`는 키워드로 전달되는 불리언입니다. `copy=True`이면 *반드시* 사본을 반환해야 합니다. 기존 데이터에 대한 뷰를 반환하면 사용자 코드가 올바르지 않게 됩니다. `copy=False`이면 사용자가 절대로 사본을 만들지 말 것을 요청한 것이므로, 사본이 만들어지지 않고 반환되는 배열이 기존 데이터에 대한 뷰인 경우가 아니면 *반드시* 오류를 발생시켜야 합니다. `copy=False`에 대해 항상 오류를 발생시키는 것도 유효합니다. 기본값인 `copy=None`(전달되지 않음)은 결과가 뷰이거나 사본인 것을 모두 허용합니다. 그러나 가능하면 뷰를 반환하는 것을 우선해야 합니다.

  프로토콜 계층은 [NumPy와의 상호 운용성](../user/basics.interoperability.md#basics-interoperability)을 참고하세요. `__array__`는 그중 가장 오래되었고 가장 바람직하지 않은 것입니다.

  참고

  [`__array__`](#numpy.class.__array__ "numpy.class.__array__") 메서드가 있는 클래스(ndarray 서브클래스이든 아니든)를 [ufunc](../user/basics.ufuncs.md#ufuncs-output-type)의 출력 객체로 사용하면, 결과가 [`__array__`](#numpy.class.__array__ "numpy.class.__array__")가 반환하는 객체에 기록되지 *않습니다*. 이렇게 하면 `TypeError`가 반환됩니다.

  **예**

  `__array__`를 사용하여 고정된 크기와 값의 대각 배열을 만듭니다.

  ```python
  >>> import numpy as np
  >>> class DiagonalArray:
  ...     def __init__(self, N, value):
  ...         self._N = N
  ...         self._i = value
  ...     def __repr__(self):
  ...         return f"{self.__class__.__name__}(N={self._N}, value={self._i})"
  ...     def __array__(self, dtype=None, copy=None):
  ...         if copy is False:
  ...             raise ValueError(
  ...                 "`copy=False` isn't supported. A copy is always created."
  ...             )
  ...         return self._i * np.eye(self._N, dtype=dtype)
  ```

  이 사용자 정의 배열은 다음과 같이 인스턴스화할 수 있습니다.

  ```python
  >>> arr = DiagonalArray(5, 1)
  >>> arr
  DiagonalArray(N=5, value=1)
  ```

  [`numpy.array`](generated/numpy.array.md#numpy.array "numpy.array")나 [`numpy.asarray`](generated/numpy.asarray.md#numpy.asarray "numpy.asarray")를 사용하여 numpy 배열로 변환할 수 있으며, 이 함수들은 `__array__` 메서드를 호출하여 표준 `numpy.ndarray`를 얻습니다.

  ```python
  >>> np.asarray(arr)
  array([[1., 0., 0., 0., 0.],
         [0., 1., 0., 0., 0.],
         [0., 0., 1., 0., 0.],
         [0., 0., 0., 1., 0.],
         [0., 0., 0., 0., 1.]])
  ```

  `dtype`을 사용하면 적절한 ndarray를 반환하거나 오류를 발생시켜야 합니다.

  ```python
  >>> np.asarray(arr, dtype=np.float32)
  array([[1., 0., 0., 0., 0.],
         [0., 1., 0., 0., 0.],
         [0., 0., 1., 0., 0.],
         [0., 0., 0., 1., 0.],
         [0., 0., 0., 0., 1.]], dtype=float32)
  ```

  numpy 함수로 `arr`에 연산을 수행하면, numpy는 다시 `__array__` 인터페이스를 사용하여 배열로 변환한 다음 평소처럼 함수를 적용합니다.

  ```python
  >>> np.multiply(arr, 2)
  array([[2., 0., 0., 0., 0.],
         [0., 2., 0., 0., 0.],
         [0., 0., 2., 0., 0.],
         [0., 0., 0., 2., 0.],
         [0., 0., 0., 0., 2.]])
  ```

  반환 타입이 표준 `numpy.ndarray`라는 점에 주목하세요.

  ```python
  >>> type(np.multiply(arr, 2))
  <class 'numpy.ndarray'>
  ```

## 행렬 객체

참고

행렬 서브클래스는 사용하지 *않을* 것을 강력히 권고합니다. 아래에 설명하듯이 행렬 서브클래스는 행렬과 일반 배열을 일관되게 다루는 함수를 작성하는 것을 매우 어렵게 만듭니다. 현재 행렬은 주로 `scipy.sparse`와 상호 작용하는 데 사용됩니다. 그러나 우리는 이 용도에 대한 대안을 제공하고, 언젠가는 `matrix` 서브클래스를 제거할 수 있기를 바랍니다.

[`matrix`](https://numpy.org/doc/2.5/reference/generated/numpy.matrix.html#numpy.matrix "(numpyref에서)") 객체는 ndarray를 상속하므로 ndarray와 같은 어트리뷰트와 메서드를 가집니다. 그러나 행렬 객체에는 여섯 가지 중요한 차이점이 있어서, 행렬을 사용하면서 배열처럼 동작할 것으로 기대하면 뜻밖의 결과가 나올 수 있습니다.

1. 행렬 객체는 문자열 표기를 사용하여 만들 수 있으며, 공백이 열을 구분하고 세미콜론(‘;’)이 행을 구분하는 Matlab 스타일의 구문을 사용할 수 있습니다.
2. 행렬 객체는 항상 2차원입니다. 이는 광범위한 영향을 미칩니다. m.ravel()도 여전히 2차원이고(첫 번째 차원이 1입니다) 항목 선택은 2차원 객체를 반환하므로, 시퀀스 동작이 배열과 근본적으로 다릅니다.
3. 행렬 객체는 곱셈을 행렬 곱셈으로 재정의합니다. **행렬을 받을 수도 있는 함수를 작성할 때는 이 점을 반드시 이해해야 합니다. 특히 m이 행렬일 때 asanyarray(m)이 행렬을 반환한다는 사실에 비추어 보면 더욱 그렇습니다.**
4. 행렬 객체는 거듭제곱을 행렬의 거듭제곱으로 재정의합니다. asanyarray(…)를 사용하여 배열 객체를 얻는 함수 안에서 거듭제곱을 사용하는 것에 대한 같은 경고가 이 사실에도 적용됩니다.
5. 행렬 객체의 기본 __array_priority__는 10.0이므로, ndarray와의 혼합 연산은 항상 행렬을 만듭니다.
6. 행렬에는 계산을 더 쉽게 해 주는 특수 어트리뷰트가 있습니다. 다음과 같습니다.

   |  |  |
   | --- | --- |
   | [`matrix.T`](https://numpy.org/doc/2.5/reference/generated/numpy.matrix.T.html#numpy.matrix.T "(numpyref에서)") | 행렬의 전치를 반환합니다. |
   | [`matrix.H`](https://numpy.org/doc/2.5/reference/generated/numpy.matrix.H.html#numpy.matrix.H "(numpyref에서)") | *self*의 (복소) 켤레 전치를 반환합니다. |
   | [`matrix.I`](https://numpy.org/doc/2.5/reference/generated/numpy.matrix.I.html#numpy.matrix.I "(numpyref에서)") | 가역인 *self*의 (곱셈에 대한) 역행렬을 반환합니다. |
   | [`matrix.A`](https://numpy.org/doc/2.5/reference/generated/numpy.matrix.A.html#numpy.matrix.A "(numpyref에서)") | *self*를 [`ndarray`](generated/numpy.ndarray.md#numpy.ndarray "numpy.ndarray") 객체로 반환합니다. |

경고

행렬 객체는 곱셈 ‘*’와 거듭제곱 ‘**’를 각각 행렬 곱셈과 행렬 거듭제곱으로 재정의합니다. 서브루틴이 서브클래스를 받을 수 있고 기반 클래스 배열로 변환하지 않는다면, 모든 입력에 대해 올바른 연산을 수행하도록 ufunc인 multiply와 power를 사용해야 합니다.

행렬 클래스는 ndarray의 Python 서브클래스이며, 자신만의 ndarray 서브클래스를 구성하는 방법에 대한 참고 자료로 사용할 수 있습니다. 행렬은 다른 행렬, 문자열, 그리고 `ndarray`로 변환할 수 있는 그 밖의 모든 것에서 만들 수 있습니다. NumPy에서 “mat”이라는 이름은 “matrix”의 별칭입니다.

|  |  |
| --- | --- |
| [`matrix`](https://numpy.org/doc/2.5/reference/generated/numpy.matrix.html#numpy.matrix "(numpyref에서)")(data[, dtype, copy]) | 배열류 객체 또는 데이터 문자열에서 행렬을 반환합니다. |
| [`asmatrix`](https://numpy.org/doc/2.5/reference/generated/numpy.asmatrix.html#numpy.asmatrix "(numpyref에서)")(data[, dtype]) | 입력을 행렬로 해석합니다. |
| [`bmat`](https://numpy.org/doc/2.5/reference/generated/numpy.bmat.html#numpy.bmat "(numpyref에서)")(obj[, ldict, gdict]) | 문자열, 중첩 시퀀스 또는 배열에서 행렬 객체를 만듭니다. |

예 1: 문자열로 행렬 만들기

```python
>>> import numpy as np
>>> a = np.asmatrix('1 2 3; 4 5 3')
>>> print((a*a.T).I)
  [[ 0.29239766 -0.13450292]
  [-0.13450292  0.08187135]]
```

예 2: 중첩된 시퀀스로 행렬 만들기

```python
>>> import numpy as np
>>> np.asmatrix([[1,5,10],[1.0,3,4j]])
matrix([[  1.+0.j,   5.+0.j,  10.+0.j],
        [  1.+0.j,   3.+0.j,   0.+4.j]])
```

예 3: 배열로 행렬 만들기

```python
>>> import numpy as np
>>> np.asmatrix(np.random.rand(3,3)).T
matrix([[4.17022005e-01, 3.02332573e-01, 1.86260211e-01],
        [7.20324493e-01, 1.46755891e-01, 3.45560727e-01],
        [1.14374817e-04, 9.23385948e-02, 3.96767474e-01]])
```

## 메모리 맵 파일 배열

메모리 맵 파일은 레이아웃이 규칙적인 큰 파일의 작은 부분을, 전체 파일을 메모리로 읽지 않고 읽거나 수정하는 데 유용합니다. ndarray의 단순한 서브클래스가 배열의 데이터 버퍼로 메모리 맵 파일을 사용합니다. 작은 파일의 경우 전체 파일을 메모리로 읽는 오버헤드는 대체로 크지 않지만, 큰 파일의 경우 메모리 매핑을 사용하면 상당한 자원을 절약할 수 있습니다.

메모리 맵 파일 배열에는 (ndarray에서 상속한 것 외에) 메서드가 하나 더 있습니다. [`.flush()`](https://numpy.org/doc/2.5/reference/generated/numpy.memmap.flush.html)인데, 배열의 변경 사항이 실제로 디스크에 기록되도록 하려면 사용자가 직접 호출해야 합니다.

|  |  |
| --- | --- |
| [`memmap`](https://numpy.org/doc/2.5/reference/generated/numpy.memmap.html#numpy.memmap "(numpyref에서)")(filename[, dtype, mode, offset, ...]) | 디스크의 *바이너리* 파일에 저장된 배열에 대한 메모리 맵을 생성합니다. |
| [`memmap.flush`](https://numpy.org/doc/2.5/reference/generated/numpy.memmap.flush.html#numpy.memmap.flush "(numpyref에서)")() | 배열의 모든 변경 사항을 디스크의 파일에 기록합니다. |

예:

```python
>>> import numpy as np
```

```python
>>> a = np.memmap('newfile.dat', dtype=np.float64, mode='w+', shape=1000)
>>> a[10] = 10.0
>>> a[30] = 30.0
>>> del a
```

```python
>>> b = np.fromfile('newfile.dat', dtype=np.float64)
>>> print(b[10], b[30])
10.0 30.0
```

```python
>>> a = np.memmap('newfile.dat', dtype=np.float64)
>>> print(a[10], a[30])
10.0 30.0
```

## 문자 배열([`numpy.char`](routines.char.md#module-numpy.char "numpy.char"))

더 보기

[문자 배열 생성(numpy.char)](routines.array-creation.md#routines-array-creation-char)

참고

[`chararray`](https://numpy.org/doc/2.5/reference/generated/numpy.char.chararray.html#numpy.char.chararray "(numpyref에서)") 클래스는 Numarray와의 하위 호환성을 위해 존재하며, 새로운 개발에는 권장하지 않습니다. numpy 1.4부터 문자열 배열이 필요하다면 [`dtype`](generated/numpy.dtype.md#numpy.dtype "numpy.dtype")이 [`object_`](arrays.scalars.md#numpy.object_ "numpy.object_"), [`bytes_`](arrays.scalars.md#numpy.bytes_ "numpy.bytes_") 또는 [`str_`](arrays.scalars.md#numpy.str_ "numpy.str_")인 배열을 사용하고, 빠른 벡터화된 문자열 연산에는 [`numpy.char`](routines.char.md#module-numpy.char "numpy.char") 모듈의 자유 함수를 사용하는 것을 권장합니다.

버전 2.5부터 폐지됨: `numpy.char.chararray`는 사용 중단되었습니다. 대신 문자열 또는 바이트 dtype의 `ndarray`를 사용하세요.

이것은 [`str_`](arrays.scalars.md#numpy.str_ "numpy.str_") 타입 또는 [`bytes_`](arrays.scalars.md#numpy.bytes_ "numpy.bytes_") 타입의 향상된 배열입니다. 이 배열은 [`ndarray`](generated/numpy.ndarray.md#numpy.ndarray "numpy.ndarray")를 상속하지만, `+`, `*`, `%` 연산을 (브로드캐스팅되는) 요소별 연산으로 특별히 정의합니다. 이 연산들은 문자 타입의 표준 [`ndarray`](generated/numpy.ndarray.md#numpy.ndarray "numpy.ndarray")에서는 사용할 수 없습니다. 또한 [`chararray`](https://numpy.org/doc/2.5/reference/generated/numpy.char.chararray.html#numpy.char.chararray "(numpyref에서)")에는 모든 표준 [`str`](../../python/builtins/stdtypes.md#str "(in Python v3.15)")(및 [`bytes`](../../python/builtins/stdtypes.md#bytes "(in Python v3.15)")) 메서드가 있으며, 이를 요소별로 실행합니다. chararray를 만드는 가장 쉬운 방법은 아마도 [`self.view(chararray)`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.view.html#numpy.ndarray.view "(numpyref에서)")를 사용하는 것일 텐데, 여기서 *self*는 str 또는 유니코드 데이터 타입의 ndarray입니다. 그러나 [`chararray`](https://numpy.org/doc/2.5/reference/generated/numpy.char.chararray.html) 생성자를 사용하거나 [`numpy.char.array`](https://numpy.org/doc/2.5/reference/generated/numpy.char.array.html#numpy.char.array "(numpyref에서)") 함수를 통해서도 chararray를 만들 수 있습니다.

|  |  |
| --- | --- |
| [`char.chararray`](https://numpy.org/doc/2.5/reference/generated/numpy.char.chararray.html#numpy.char.chararray "(numpyref에서)")(shape[, itemsize, unicode, ...]) | 문자열 및 유니코드 값의 배열에 대한 편리한 뷰를 제공합니다. |
| [`char.array`](https://numpy.org/doc/2.5/reference/generated/numpy.char.array.html#numpy.char.array "(numpyref에서)")(obj[, itemsize, copy, unicode, order]) | [`chararray`](https://numpy.org/doc/2.5/reference/generated/numpy.char.chararray.html#numpy.char.chararray "(numpyref에서)")를 생성합니다. |

str 데이터 타입의 표준 ndarray와의 또 다른 차이점은, chararray가 Numarray에서 도입된 기능을 상속하여 배열의 모든 요소 끝에 있는 공백이 항목을 가져오거나 비교 연산을 할 때 무시된다는 것입니다.

## 레코드 배열

더 보기

[레코드 배열 생성](routines.array-creation.md#routines-array-creation-rec), [데이터 타입 루틴](routines.dtype.md#routines-dtype),
[데이터 타입 객체(dtype)](arrays.dtypes.md#arrays-dtypes).

NumPy는 구조화된 배열의 필드에 어트리뷰트로 접근할 수 있게 해 주는 [`recarray`](https://numpy.org/doc/2.5/reference/generated/numpy.recarray.html#numpy.recarray "(numpyref에서)") 클래스와 이에 대응하는 스칼라 데이터 타입 객체 [`record`](https://numpy.org/doc/2.5/reference/generated/numpy.record.html#numpy.record "(numpyref에서)")를 제공합니다.

|  |  |
| --- | --- |
| [`recarray`](https://numpy.org/doc/2.5/reference/generated/numpy.recarray.html#numpy.recarray "(numpyref에서)")(shape[, dtype, buf, offset, ...]) | 어트리뷰트를 사용하여 필드에 접근할 수 있는 ndarray를 구성합니다. |
| [`record`](https://numpy.org/doc/2.5/reference/generated/numpy.record.html#numpy.record "(numpyref에서)")(length_or_data, /[, dtype]) | 어트리뷰트 조회로 필드에 접근할 수 있는 데이터 타입 스칼라입니다. |

참고

pandas DataFrame은 레코드 배열보다 강력합니다. 가능하면 대신 pandas DataFrame을 사용하세요.

## 마스크 배열([`numpy.ma`](maskedarray.generic.md#module-numpy.ma "numpy.ma"))

더 보기

[마스크드 배열](maskedarray.md#maskedarray)

## 표준 컨테이너 클래스

하위 호환성을 위해, 그리고 표준 “컨테이너” 클래스로서 Numeric의 UserArray를 NumPy로 가져와 [`numpy.lib.user_array.container`](https://numpy.org/doc/2.5/reference/generated/numpy.lib.user_array.container.html)라는 이름을 붙였습니다. 컨테이너 클래스는 self.array 어트리뷰트가 ndarray인 Python 클래스입니다. 다중 상속은 ndarray 자체보다 numpy.lib.user_array.container를 사용하는 편이 아마도 더 쉬우므로 기본적으로 포함되어 있습니다. 가능하면 ndarray 클래스를 직접 사용할 것을 권장하므로, 여기서는 이 클래스가 있다는 것을 언급하는 것 이상으로는 문서화하지 않습니다.

|  |  |
| --- | --- |
| [`numpy.lib.user_array.container`](https://numpy.org/doc/2.5/reference/generated/numpy.lib.user_array.container.html#numpy.lib.user_array.container "(numpyref에서)")(data[, ...]) | 쉬운 다중 상속을 위한 표준 컨테이너 클래스입니다. |

## 배열 이터레이터

이터레이터는 배열 처리를 위한 강력한 개념입니다. 본질적으로 이터레이터는 일반화된 for 루프를 구현합니다. *myiter*가 이터레이터 객체라면 다음 Python 코드는:

```python
for val in myiter:
    ...
    some code involving val
    ...
```

이터레이터가 [`StopIteration`](../../python/builtins/exceptions.md#StopIteration "(in Python v3.15)")을 발생시킬 때까지 `val = next(myiter)`를 반복해서 호출합니다. 배열을 이터레이션하는 데 유용할 수 있는 방법이 여러 가지 있습니다. 기본 이터레이션, 플랫 이터레이션, \(N\)차원 열거입니다.

### 기본 이터레이션

ndarray 객체의 기본 이터레이터는 시퀀스 타입의 기본 Python 이터레이터입니다. 따라서 배열 객체 자체를 이터레이터로 사용하면 기본 동작은 다음과 동등합니다:

```python
for i in range(arr.shape[0]):
    val = arr[i]
```

이 기본 이터레이터는 배열에서 \(N-1\)차원의 부분 배열을 선택합니다. 이는 재귀 알고리즘을 정의하는 데 유용한 구조일 수 있습니다. 배열 전체를 순회하려면 \(N\)개의 for 루프가 필요합니다.

```python
>>> import numpy as np
>>> a = np.arange(24).reshape(3,2,4) + 10
>>> for val in a:
...     print('item:', val)
item: [[10 11 12 13]
[14 15 16 17]]
item: [[18 19 20 21]
[22 23 24 25]]
item: [[26 27 28 29]
[30 31 32 33]]
```

### 플랫 이터레이션

|  |  |
| --- | --- |
| [`ndarray.flat`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.flat.html#numpy.ndarray.flat "(numpyref에서)") | 배열에 대한 1차원 이터레이터입니다. |

앞에서 언급했듯이 ndarray 객체의 flat 어트리뷰트는 C 스타일의 연속적인 순서로 배열 전체를 순회하는 이터레이터를 반환합니다.

```python
>>> import numpy as np
>>> for i, val in enumerate(a.flat):
...     if i%5 == 0: print(i, val)
0 10
5 15
10 20
15 25
20 30
```

여기서는 내장 enumerate 이터레이터를 사용하여 값뿐만 아니라 이터레이터 인덱스도 반환했습니다.

### N차원 열거

|  |  |
| --- | --- |
| [`ndenumerate`](https://numpy.org/doc/2.5/reference/generated/numpy.ndenumerate.html#numpy.ndenumerate "(numpyref에서)")(arr) | 다차원 인덱스 이터레이터입니다. |

이터레이션하는 동안 N차원 인덱스를 얻는 것이 유용할 때가 있습니다. ndenumerate 이터레이터로 이를 할 수 있습니다.

```python
>>> import numpy as np
>>> for i, val in np.ndenumerate(a):
...     if sum(i)%5 == 0:
            print(i, val)
(0, 0, 0) 10
(1, 1, 3) 25
(2, 0, 3) 29
(2, 1, 2) 32
```

### 브로드캐스팅을 위한 이터레이터

|  |  |
| --- | --- |
| [`broadcast`](https://numpy.org/doc/2.5/reference/generated/numpy.broadcast.html#numpy.broadcast "(numpyref에서)")(*arrays) | 브로드캐스팅을 흉내 내는 객체를 만듭니다. |

브로드캐스팅의 일반적인 개념은 [`broadcast`](https://numpy.org/doc/2.5/reference/generated/numpy.broadcast.html#numpy.broadcast "(numpyref에서)") 이터레이터를 사용하여 Python에서도 이용할 수 있습니다. 이 객체는 \(N\)개의 객체를 입력으로 받아, 브로드캐스팅된 결과에서 각 입력 시퀀스 요소를 제공하는 튜플을 반환하는 이터레이터를 반환합니다.

```python
>>> import numpy as np
>>> for val in np.broadcast([[1, 0], [2, 3]], [0, 1]):
...     print(val)
(np.int64(1), np.int64(0))
(np.int64(0), np.int64(1))
(np.int64(2), np.int64(0))
(np.int64(3), np.int64(1))
```
