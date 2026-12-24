<!-- 원문: https://numpy.org/doc/stable/reference/typing.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 타입 지정([`numpy.typing`](#module-numpy.typing "numpy.typing"))

버전 1.20에 추가.

NumPy API의 많은 부분에는 [**PEP 484**](https://peps.python.org/pep-0484/) 방식의 타입 어노테이션이 있습니다. 또한 사용자가 사용할 수 있는 여러 타입 별칭이 있으며, 가장 대표적인 것은 다음 두 가지입니다.

- [`ArrayLike`](#numpy.typing.ArrayLike "numpy.typing.ArrayLike"): 배열로 변환할 수 있는 객체
- [`DTypeLike`](#numpy.typing.DTypeLike "numpy.typing.DTypeLike"): dtype으로 변환할 수 있는 객체

## Mypy 플러그인

버전 1.21에 추가.

플랫폼별 어노테이션을 관리하기 위한 [mypy](https://mypy-lang.org/) 플러그인입니다. 그 기능은 서로 다른 세 부분으로 나눌 수 있습니다.

- [`int_`](arrays.scalars.md#numpy.int_ "numpy.int_"), [`intp`](arrays.scalars.md#numpy.intp "numpy.intp"), [`longlong`](arrays.scalars.md#numpy.longlong "numpy.longlong") 등을 포함한 특정 [`number`](arrays.scalars.md#numpy.number "numpy.number") 서브클래스의 (플랫폼에 따라 달라지는) 정밀도를 할당합니다. 영향을 받는 클래스에 대한 종합적인 개요는 [스칼라 타입](arrays.scalars.md#arrays-scalars-built-in) 문서를 참고하세요. 플러그인이 없으면 관련된 모든 클래스의 정밀도는 [`Any`](../../python/library/typing.md#typing.Any "(in Python v3.15)")로 추론됩니다.
- 해당 플랫폼에서 사용할 수 없는 확장 정밀도 [`number`](arrays.scalars.md#numpy.number "numpy.number") 서브클래스를 모두 제거합니다. 대표적으로 [`float128`](arrays.scalars.md#numpy.float128 "numpy.float128")과 [`complex256`](arrays.scalars.md#numpy.complex256 "numpy.complex256") 등이 포함됩니다. 플러그인이 없으면 mypy는 *모든* 확장 정밀도 타입을 모든 플랫폼에서 사용할 수 있는 것으로 봅니다.
- [`c_intp`](routines.ctypeslib.md#numpy.ctypeslib.c_intp "numpy.ctypeslib.c_intp")의 (플랫폼에 따라 달라지는) 정밀도를 할당합니다. 플러그인이 없으면 이 타입의 기본값은 [`ctypes.c_int64`](../../python/library/ctypes.md#ctypes.c_int64 "(in Python v3.15)")입니다.

  버전 1.22에 추가.

버전 2.3부터 폐지됨: [`numpy.typing.mypy_plugin`](#module-numpy.typing.mypy_plugin "numpy.typing.mypy_plugin") 진입점은 플랫폼에 의존하지 않는 정적 타입 추론을 위해 사용 중단되었습니다. mypy 구성의 `plugins` 부분에서 `numpy.typing.mypy_plugin`을 제거하세요. 이로 인해 새 오류가 나타나면 최소한의 재현 코드와 함께 이슈를 열어 주세요.

### 예제

플러그인을 활성화하려면 mypy [구성 파일](https://mypy.readthedocs.io/en/stable/config_file.html)에 플러그인을 추가해야 합니다.

```ini
[mypy]
plugins = numpy.typing.mypy_plugin
```

## 런타임 NumPy API와의 차이점

NumPy는 매우 유연합니다. 가능한 모든 범위를 정적으로 설명하려고 하면 그다지 도움이 되지 않는 타입이 만들어질 것입니다. 이런 이유로 타입이 지정된 NumPy API는 런타임 NumPy API보다 더 엄격한 경우가 많습니다. 이 절에서는 몇 가지 주목할 만한 차이점을 설명합니다.

### ArrayLike

[`ArrayLike`](#numpy.typing.ArrayLike "numpy.typing.ArrayLike") 타입은 객체 배열을 생성하지 않으려고 합니다. 예를 들어

```python
>>> np.array(x**2 for x in range(10))
array(<generator object <genexpr> at ...>, dtype=object)
```

위 코드는 0차원 객체 배열을 생성하는 유효한 NumPy 코드입니다. 그러나 NumPy 타입을 사용하면 타입 검사기는 위 예제에 대해 오류를 보고합니다. 정말로 위와 같이 하려고 했다면 `# type: ignore` 주석을 사용하거나

```python
>>> np.array(x**2 for x in range(10))  # type: ignore
```

배열과 비슷한 객체의 타입을 명시적으로 [`Any`](../../python/library/typing.md#typing.Any "(in Python v3.15)")로 지정할 수 있습니다.

```python
>>> from typing import Any
>>> array_like: Any = (x**2 for x in range(10))
>>> np.array(array_like)
array(<generator object <genexpr> at ...>, dtype=object)
```

### DTypeLike

[`DTypeLike`](#numpy.typing.DTypeLike "numpy.typing.DTypeLike") 타입은 다음과 같이 필드 딕셔너리를 사용해 dtype 객체를 생성하지 않으려고 합니다.

```python
>>> x = np.dtype({"field1": (float, 1), "field2": (int, 3)})
```

이것은 유효한 NumPy 코드이지만, 권장하지 않는 사용법이므로 타입 검사기는 오류를 보고합니다. [데이터 타입 객체](arrays.dtypes.md#arrays-dtypes)를 참고하세요

### 숫자 정밀도

[`numpy.number`](arrays.scalars.md#numpy.number "numpy.number") 서브클래스의 정밀도는 불변(invariant) 제네릭 매개변수로 취급되므로([`NBitBase`](#numpy.typing.NBitBase "numpy.typing.NBitBase") 참고), 정밀도 기반 캐스팅을 포함하는 과정에 어노테이션을 다는 일이 단순해집니다.

```python
>>> from typing import TypeVar
>>> import numpy as np
>>> import numpy.typing as npt

>>> T = TypeVar("T", bound=npt.NBitBase)
>>> def func(a: np.floating[T], b: np.floating[T]) -> np.floating[T]:
...     ...
```

따라서 [`float16`](arrays.scalars.md#numpy.float16 "numpy.float16"), [`float32`](arrays.scalars.md#numpy.float32 "numpy.float32"), [`float64`](arrays.scalars.md#numpy.float64 "numpy.float64") 등은 여전히 [`floating`](arrays.scalars.md#numpy.floating "numpy.floating")의 서브타입이지만, 런타임과 달리 반드시 서브클래스로 간주되지는 않습니다.

버전 2.3부터 폐지됨: [`NBitBase`](#numpy.typing.NBitBase "numpy.typing.NBitBase") 헬퍼는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 정밀도 관계는 `typing.overload`나, 구체적인 스칼라 클래스를 상한으로 하는 `TypeVar` 정의로 표현하는 것이 좋습니다. 예를 들면 다음과 같습니다.

> ```python
> from typing import TypeVar
> import numpy as np
>
> S = TypeVar("S", bound=np.floating)
>
> def func(a: S, b: S) -> S:
>     ...
> ```
>
> 또는 서로 다른 입력 타입이 서로 다른 출력 타입에 대응하는 경우에는 다음과 같습니다.

```python
from typing import overload
import numpy as np

@overload
def phase(x: np.complex64) -> np.float32: ...
@overload
def phase(x: np.complex128) -> np.float64: ...
@overload
def phase(x: np.clongdouble) -> np.longdouble: ...
def phase(x: np.complexfloating) -> np.floating:
    ...
```

### Timedelta64

정적 타입 검사에서 [`timedelta64`](arrays.scalars.md#numpy.timedelta64 "numpy.timedelta64") 클래스는 [`signedinteger`](arrays.scalars.md#numpy.signedinteger "numpy.signedinteger")의 서브클래스로 간주되지 않으며, [`generic`](arrays.scalars.md#numpy.generic "numpy.generic")에서만 상속합니다.

### 레코드 배열 dtype

[`numpy.recarray`](https://numpy.org/doc/2.5/reference/generated/numpy.recarray.html#numpy.recarray "(numpyref에서)")의 dtype과, 일반적으로 [레코드 배열 생성](routines.array-creation.md#routines-array-creation-rec) 함수의 dtype은 다음 두 가지 방법 중 하나로 지정할 수 있습니다.

- `dtype` 인수로 직접 지정합니다.
- [`numpy.rec.format_parser`](https://numpy.org/doc/2.5/reference/generated/numpy.rec.format_parser.html#numpy.rec.format_parser "(numpyref에서)")를 통해 동작하는 최대 다섯 개의 헬퍼 인수 `formats`, `names`, `titles`, `aligned`, `byteorder`로 지정합니다.

이 두 방식은 현재 상호 배타적인 것으로 타입이 지정되어 있습니다. *즉* `dtype`을 지정하면 `formats`를 지정할 수 없습니다. 이 상호 배타성은 런타임에 (엄격하게) 강제되지는 않지만, 두 dtype 지정자를 함께 사용하면 예상치 못한 동작이나 심지어 명백한 버그 동작으로 이어질 수 있습니다.

## API

ndarray

[`numpy.ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)") 클래스는 두 개의 타입 인수를 받는 [제네릭 타입](https://typing.python.org/en/latest/spec/generics.html)입니다.

1. [`numpy.ndarray.shape`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.shape.html#numpy.ndarray.shape "(numpyref에서)")의 타입. *int*의 *tuple*이어야 합니다. 예를 들면 `tuple[int, int]`(2차원 형상)나 `tuple[()]`(0차원 형상)입니다. 기본 형상은 `tuple[Any, ...]`이며, *임의의* 차원 수를 가진 알 수 없는 형상을 나타냅니다. 현재 `Literal` 정수나 그 밖의 더 구체적인 타입은 지원되지 않습니다.
2. [`numpy.ndarray.dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.dtype.html#numpy.ndarray.dtype "(numpyref에서)")의 타입. `numpy.dtype[numpy.float64]` 같은 [`numpy.dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.html#numpy.dtype "(numpyref에서)")의 서브타입이어야 합니다. 생략하면 기본값은 `numpy.dtype[Any]`입니다.

```python
>>> import numpy as np

>>> type ImageRGB = np.ndarray[tuple[int, int, int], np.dtype[np.uint8]]
>>> type Vector[S: np.generic] = np.ndarray[tuple[int], np.dtype[S]]
```

**numpy.typing.ArrayLike = typing.Union[...]**
  [`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")로 강제 변환할 수 있는 객체를 나타내는 [`Union`](../../python/library/typing.md#typing.Union "(in Python v3.15)")입니다.

  여기에는 다음과 같은 것이 포함됩니다.

  - 스칼라.
  - (중첩된) 시퀀스.
  - *__array__* 프로토콜을 구현하는 객체.

  버전 1.20에 추가.

  함께 보기

  **[array_like](../glossary.md#term-array_like):**
    ndarray로 해석할 수 있는 모든 스칼라나 시퀀스입니다.

  예제

  ```python
  >>> import numpy as np
  >>> import numpy.typing as npt

  >>> def as_array(a: npt.ArrayLike) -> np.ndarray:
  ...     return np.array(a)
  ```

**numpy.typing.DTypeLike = typing.Union[...]**
  [`dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.html#numpy.dtype "(numpyref에서)")으로 강제 변환할 수 있는 객체를 나타내는 [`Union`](../../python/library/typing.md#typing.Union "(in Python v3.15)")입니다.

  여기에는 다음과 같은 것이 포함됩니다.

  - [`type`](../../python/builtins/functions.md#type "(in Python v3.15)") 객체.
  - 문자 코드 또는 [`type`](../../python/builtins/functions.md#type "(in Python v3.15)") 객체의 이름.
  - `.dtype` 어트리뷰트가 있는 객체.

  버전 1.20에 추가.

  함께 보기

  **[데이터 타입 지정과 구성](arrays.dtypes.md#arrays-dtypes-constructing)**
    데이터 타입으로 강제 변환할 수 있는 모든 객체에 대한 종합적인 개요입니다.

  예제

  ```python
  >>> import numpy as np
  >>> import numpy.typing as npt

  >>> def as_dtype(d: npt.DTypeLike) -> np.dtype:
  ...     return np.dtype(d)
  ```

**numpy.typing.NDArray = NDArray**
  [`dtype.type`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.type.html#numpy.dtype.type "(numpyref에서)")에 대해 제네릭인 [`np.ndarray[tuple[Any, ...], np.dtype[ScalarT]]`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)") 타입 별칭입니다.

  런타임에 주어진 dtype과 지정되지 않은 형상을 가진 배열의 타입을 지정하는 데 사용할 수 있습니다.

  버전 1.21에 추가.

  예제

  ```python
  >>> import numpy as np
  >>> import numpy.typing as npt

  >>> print(npt.NDArray)
  NDArray

  >>> print(npt.NDArray[np.float64])
  NDArray[numpy.float64]

  >>> NDArrayInt = npt.NDArray[np.int_]
  >>> a: NDArrayInt = np.arange(10)

  >>> def func(a: npt.ArrayLike) -> npt.NDArray[Any]:
  ...     return np.array(a)
  ```

**class numpy.typing.NBitBase[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_typing/_nbit_base.py)**
  정적 타입 검사 중에 [`numpy.number`](arrays.scalars.md#numpy.number "numpy.number")의 정밀도를 나타내는 타입입니다.

  정적 타입 검사 목적으로만 사용되는 [`NBitBase`](#numpy.typing.NBitBase "numpy.typing.NBitBase")는 계층적 서브클래스 집합의 기반을 나타냅니다. 여기서 이어지는 각 서브클래스는 더 낮은 수준의 정밀도를 나타내는 데 사용됩니다. *예를 들면* `64Bit > 32Bit > 16Bit`입니다.

  버전 1.20에 추가.

  버전 2.3부터 폐지됨: 대신 `@typing.overload`나, 스칼라 타입을 상한으로 하는 `TypeVar`를 사용하세요.

  예제

  아래는 일반적인 사용 예입니다. 여기서 [`NBitBase`](#numpy.typing.NBitBase "numpy.typing.NBitBase")는 임의 정밀도의 부동소수점 수와 정수를 인수로 받아 둘 중 더 큰 정밀도의 새 부동소수점 수를 반환하는 함수에 어노테이션을 다는 데 사용됩니다(*예:* `np.float16 + np.int64 -> np.float64`).

  ```python
  >>> from typing import TYPE_CHECKING
  >>> import numpy as np
  >>> import numpy.typing as npt

  >>> def add[S: npt.NBitBase, T: npt.NBitBase](
  ...     a: np.floating[S], b: np.integer[T]
  ... ) -> np.floating[S | T]:
  ...     return a + b

  >>> a = np.float16()
  >>> b = np.int64()
  >>> out = add(a, b)

  >>> if TYPE_CHECKING:
  ...     reveal_locals()
  ...     # note: Revealed local types are:
  ...     # note:     a: numpy.floating[numpy.typing._16Bit*]
  ...     # note:     b: numpy.signedinteger[numpy.typing._64Bit*]
  ...     # note:     out: numpy.floating[numpy.typing._64Bit*]
  ```
