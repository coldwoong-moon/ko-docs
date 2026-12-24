<!-- 원문: https://docs.python.org/3.15/library/enum.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `enum` — 열거형 지원

버전 3.4에 추가.

**소스 코드:** [Lib/enum.py](https://github.com/python/cpython/tree/3.15/Lib/enum.py)

중요

이 페이지는 API 레퍼런스 정보를 담고 있습니다. 자습서 정보 및 고급 주제에 대한 설명은 다음을 참조하십시오.

- [기초 자습서](../howto/enum.md#enum-basic-tutorial)
- [고급 자습서](../howto/enum.md#enum-advanced-tutorial)
- [Enum 요리책](../howto/enum.md#enum-cookbook)

---

열거형은:

- 고윳값에 연결된 기호 이름(멤버)의 집합입니다
- 이터레이트 하여 정규(즉 에일리어스가 아닌) 멤버를 정의 순서대로 반환할 수 있습니다
- *호출* 문법을 사용하여 값으로 멤버를 반환합니다
- *인덱스* 문법을 사용하여 이름으로 멤버를 반환합니다

열거형은 [`class`](../reference/compound_stmts.md#class) 문법을 사용하거나 함수 호출 문법을 사용하여 만듭니다:

```python
>>> from enum import Enum

>>> # 클래스 문법
>>> class Color(Enum):
...     RED = 1
...     GREEN = 2
...     BLUE = 3

>>> # 함수형 문법
>>> Color = Enum('Color', [('RED', 1), ('GREEN', 2), ('BLUE', 3)])
```

[`class`](../reference/compound_stmts.md#class) 문법을 사용하여 Enum을 만들 수 있기는 하지만, Enum은 일반적인 파이썬 클래스가 아닙니다. 자세한 내용은 [열거형은 어떻게 다릅니까?](../howto/enum.md#enum-class-differences) 를 참조하십시오.

참고

명명법

- `Color` 클래스는 *열거형(enumeration)* (또는 *enum*) 입니다.
- `Color.RED`, `Color.GREEN` 등의 어트리뷰트는 *열거형 멤버(enumeration members)*(또는 *members*)이며 기능상 상수입니다.
- 열거형 멤버에는 *이름(names)*과 *값(values)*이 있습니다 (`Color.RED`의 이름은 `RED`, `Color.BLUE`의 값은 `3`, 등)

---

## 모듈 내용

> [`EnumType`](#enum.EnumType "enum.EnumType")
>
> > Enum과 그 서브 클래스의 `type`.
>
> [`Enum`](#enum.Enum "enum.Enum")
>
> > 열거형 상수를 만들기 위한 베이스 클래스.
>
> [`IntEnum`](#enum.IntEnum "enum.IntEnum")
>
> > [`int`](../builtins/functions.md#int "int")의 서브 클래스이기도 한 열거형 상수를 만들기 위한 베이스 클래스. ([Notes](#notes))
>
> [`StrEnum`](#enum.StrEnum "enum.StrEnum")
>
> > [`str`](../builtins/stdtypes.md#str "str")의 서브 클래스이기도 한 열거형 상수를 만들기 위한 베이스 클래스. ([Notes](#notes))
>
> [`Flag`](#enum.Flag "enum.Flag")
>
> > [`Flag`](#enum.Flag "enum.Flag") 멤버십을 잃지 않고 비트 연산을 사용하여 결합할 수 있는 열거형 상수를 만들기 위한 베이스 클래스.
>
> [`IntFlag`](#enum.IntFlag "enum.IntFlag")
>
> > [`IntFlag`](#enum.IntFlag "enum.IntFlag") 멤버십을 잃지 않고 비트 연산자를 사용하여 결합할 수 있는 열거형 상수를 만들기 위한 베이스 클래스. `IntFlag` 멤버도 [`int`](../builtins/functions.md#int "int")의 서브 클래스입니다. ([Notes](#notes))
>
> [`ReprEnum`](#enum.ReprEnum "enum.ReprEnum")
>
> > [`IntEnum`](#enum.IntEnum "enum.IntEnum"), [`StrEnum`](#enum.StrEnum "enum.StrEnum"), [`IntFlag`](#enum.IntFlag "enum.IntFlag")에서 혼합된 형의 [`str()`](../builtins/stdtypes.md#str "str")을 유지하기 위해 사용됩니다.
>
> [`EnumCheck`](#enum.EnumCheck "enum.EnumCheck")
>
> > 주어진 열거형이 다양한 제약 조건을 충족하는지 확인하기 위해 [`verify()`](#enum.verify "enum.verify")와 함께 사용하는, `CONTINUOUS`, `NAMED_FLAGS`, `UNIQUE` 값을 가진 열거형.
>
> [`FlagBoundary`](#enum.FlagBoundary "enum.FlagBoundary")
>
> > 열거형에서 유효하지 않은 값을 처리하는 방법을 더 세밀하게 제어할 수 있게 하는, `STRICT`, `CONFORM`, `EJECT`, `KEEP` 값을 가진 열거형.
>
> [`EnumDict`](#enum.EnumDict "enum.EnumDict")
>
> > [`EnumType`](#enum.EnumType "enum.EnumType")을 서브 클래싱할 때 사용하기 위한 [`dict`](../builtins/stdtypes.md#dict "dict")의 서브 클래스.
>
> [`auto`](#enum.auto "enum.auto")
>
> > 인스턴스는 Enum 멤버에 적절한 값으로 대체됩니다. [`StrEnum`](#enum.StrEnum "enum.StrEnum")의 기본값은 멤버 이름의 소문자 버전이고, 다른 Enum의 기본값은 1이며 거기서부터 증가합니다.
>
> [`@property`](#enum.property "enum.property")
>
> > [`Enum`](#enum.Enum "enum.Enum") 멤버가 멤버 이름과 충돌하지 않고 어트리뷰트를 가질 수 있게 합니다. `value`와 `name` 어트리뷰트는 이 방식으로 구현됩니다.
>
> [`@unique`](#enum.unique "enum.unique")
>
> > 한 값에 하나의 이름 만 연결되도록 하는 Enum 클래스 데코레이터.
>
> [`@verify`](#enum.verify "enum.verify")
>
> > 열거형에 대해 사용자가 선택할 수 있는 제약 조건을 확인하는 Enum 클래스 데코레이터.
>
> [`@member`](#enum.member "enum.member")
>
> > `obj`를 멤버로 만듭니다. 데코레이터로 사용할 수 있습니다.
>
> [`@nonmember`](#enum.nonmember "enum.nonmember")
>
> > `obj`를 멤버로 만들지 않습니다. 데코레이터로 사용할 수 있습니다.
>
> [`@global_enum`](#enum.global_enum "enum.global_enum")
>
> > 열거형의 [`str()`](../builtins/stdtypes.md#str "str")과 [`repr()`](../builtins/functions.md#repr "repr")을 수정하여 멤버를 클래스 대신 모듈에 속하는 것으로 표시하고, 열거형 멤버를 전역 이름 공간으로 내보냅니다.
>
> [`show_flag_values()`](#enum.show_flag_values "enum.show_flag_values")
>
> > 플래그에 포함된 모든 2의 거듭제곱 정수의 리스트를 반환합니다.
>
> [`enum.bin()`](#enum.bin "enum.bin")
>
> > 내장 [`bin()`](../builtins/functions.md#bin "bin")과 비슷하지만, 음수 값은 2의 보수로 표현되고, 선행 비트는 항상 부호를 나타냅니다 (`0`은 양수, `1`은 음수를 의미합니다).

버전 3.6에 추가: `Flag`, `IntFlag`, `auto`

버전 3.11에 추가: `StrEnum`, `EnumCheck`, `ReprEnum`, `FlagBoundary`, `property`, `member`, `nonmember`, `global_enum`, `show_flag_values`

버전 3.13에 추가: `EnumDict`

---

## 데이터형

**class enum.EnumType**
  *EnumType*은 *enum* 열거형의 [메타 클래스](../glossary.md#term-metaclass)입니다. *EnumType*을 서브 클래싱할 수 있습니다 – 자세한 내용은 [EnumType 서브 클래싱하기](../howto/enum.md#enumtype-examples)를 참조하세요.

  `EnumType`은 최종 *enum*에 올바른 `__repr__()`, `__str__()`, `__format__()`, `__reduce__()` 메서드를 설정하고, 열거형 멤버를 만들고, 중복을 올바르게 처리하고, 열거형 클래스에 대한 이터레이션을 제공하는 등의 역할을 합니다.

  버전 3.11에 추가: 3.11 이전에는 `EnumType`이 `EnumMeta`라고 불렸으며, 이는 여전히 에일리어스로 사용할 수 있습니다.

  **__call__(*cls*, *value*, *names=None*, *, *module=None*, *qualname=None*, *type=None*, *start=1*, *boundary=None*)**
    이 메서드는 두 가지 다른 방식으로 호출됩니다:

    - 기존 멤버를 조회하기:

      > **cls:**
      >   호출되는 열거형 클래스.
      >
      > **value:**
      >   조회할 값.
    - `cls` 열거형을 사용하여 새 열거형을 만들기 (기존 열거형에 멤버가 없는 경우에만):

      > **cls:**
      >   호출되는 열거형 클래스.
      >
      > **value:**
      >   만들 새 Enum의 이름.
      >
      > **names:**
      >   새 Enum의 멤버 이름/값.
      >
      > **module:**
      >   새로운 Enum 이 만들어지는 모듈의 이름.
      >
      > **qualname:**
      >   이 Enum 이 모듈에서 실제로 위치한 곳.
      >
      > **type:**
      >   새 Enum의 믹스인 형.
      >
      > **start:**
      >   Enum의 첫 번째 정숫값 ([`auto`](#enum.auto "enum.auto")에서 사용됩니다).
      >
      > **boundary:**
      >   비트 연산에서 범위를 벗어난 값을 처리하는 방법 ([`Flag`](#enum.Flag "enum.Flag") 전용).

  **__contains__(*cls*, *member*)**
    멤버가 `cls`에 속하면 `True`를 반환합니다:

    ```python
    >>> some_var = Color.RED
    >>> some_var in Color
    True
    >>> Color.RED.value in Color
    True
    ```

    버전 3.12에서 변경: 파이썬 3.12 이전에는, Enum 멤버가 아닌 것이 포함 검사에 사용되면 `TypeError`가 발생합니다.

  **__dir__(*cls*)**
    `['__class__', '__doc__', '__members__', '__module__']`과 *cls*에 있는 멤버의 이름을 반환합니다:

    ```python
    >>> dir(Color)
    ['BLUE', 'GREEN', 'RED', '__class__', '__contains__', '__doc__', '__getitem__', '__init_subclass__', '__iter__', '__len__', '__members__', '__module__', '__name__', '__qualname__']
    ```

  **__getitem__(*cls*, *name*)**
    *cls*에서 *name*과 일치하는 Enum 멤버를 반환하거나, [`KeyError`](../builtins/exceptions.md#KeyError "KeyError")를 발생시킵니다:

    ```python
    >>> Color['BLUE']
    <Color.BLUE: 3>
    ```

  **__iter__(*cls*)**
    *cls* 의 각 멤버를 정의 순서로 반환합니다:

    ```python
    >>> list(Color)
    [<Color.RED: 1>, <Color.GREEN: 2>, <Color.BLUE: 3>]
    ```

  **__len__(*cls*)**
    *cls*의 멤버 수를 반환합니다:

    ```python
    >>> len(Color)
    3
    ```

  **__members__**
    에일리어스를 포함하여, 모든 열거형 이름에서 멤버로의 매핑을 반환합니다

  **__reversed__(*cls*)**
    *cls*의 각 멤버를 정의 순서의 역순으로 반환합니다:

    ```python
    >>> list(reversed(Color))
    [<Color.BLUE: 3>, <Color.GREEN: 2>, <Color.RED: 1>]
    ```

**class enum.Enum**
  *Enum*은 모든 *enum* 열거형의 베이스 클래스입니다.

  **name**
    `Enum` 멤버를 정의하는 데 사용된 이름:

    ```python
    >>> Color.BLUE.name
    'BLUE'
    ```

  **value**
    `Enum` 멤버에 주어진 값:

    ```python
    >>> Color.RED.value
    1
    ```

    멤버의 값, [`__new__()`](#enum.Enum.__new__ "enum.Enum.__new__")에서 설정할 수 있습니다.

    참고

    Enum 멤버 값

    멤버 값은 아무것이나 될 수 있습니다: [`int`](../builtins/functions.md#int "int"), [`str`](../builtins/stdtypes.md#str "str") 등. 정확한 값이 중요하지 않다면, [`auto`](#enum.auto "enum.auto") 인스턴스를 사용할 수 있으며 적절한 값이 선택됩니다. 자세한 내용은 `auto`를 참조하세요.

    [`dict`](../builtins/stdtypes.md#dict "dict"), [`list`](../builtins/stdtypes.md#list "list") 또는 가변 [`dataclass`](dataclasses.md#dataclasses.dataclass "dataclasses.dataclass")와 같은 가변/해시 불가능한 값을 사용할 수 있지만, 만들 때 열거형의 가변/해시 불가능한 값의 총수에 대해 2차 함수적인 성능 영향을 미칩니다.

  **_name_**
    멤버의 이름.

  **_value_**
    멤버의 값, [`__new__()`](#enum.Enum.__new__ "enum.Enum.__new__")에서 설정할 수 있습니다.

  **_order_**
    더는 사용되지 않습니다, 하위 호환성을 위해 유지됩니다. (클래스 생성 중 제거되는 클래스 어트리뷰트)

    [`_order_`](#enum.Enum._order_ "enum.Enum._order_") 어트리뷰트는 파이썬 2 / 파이썬 3 코드를 동기화된 상태로 유지하는 데 도움을 주기 위해 제공할 수 있습니다. 열거형의 실제 순서와 비교하여 둘이 일치하지 않으면 에러를 발생시킵니다:

    ```python
    >>> class Color(Enum):
    ...     _order_ = 'RED GREEN BLUE'
    ...     RED = 1
    ...     BLUE = 3
    ...     GREEN = 2
    ...
    Traceback (most recent call last):
    ...
    TypeError: member order does not match _order_:
       ['RED', 'BLUE', 'GREEN']
       ['RED', 'GREEN', 'BLUE']
    ```

    참고

    파이썬 2 코드에서는 정의 순서가 기록되기 전에 손실되므로 [`_order_`](#enum.Enum._order_ "enum.Enum._order_") 어트리뷰트가 필요합니다.

    버전 3.6에 추가.

  **_ignore_**
    `_ignore_`는 만드는 동안에만 사용되며 만들기가 완료되면 열거형에서 제거됩니다.

    `_ignore_`는 멤버가 되지 않으며, 완성된 열거형에서도 제거될 이름의 리스트입니다. 예는 [TimePeriod](../howto/enum.md#enum-time-period)를 참조하세요.

    버전 3.7에 추가.

  **__dir__(*self*)**
    `['__class__', '__doc__', '__module__', 'name', 'value']`와 *self.__class__*에 정의된 모든 공용 메서드를 반환합니다:

    ```python
    >>> from enum import Enum
    >>> import datetime as dt
    >>> class Weekday(Enum):
    ...     MONDAY = 1
    ...     TUESDAY = 2
    ...     WEDNESDAY = 3
    ...     THURSDAY = 4
    ...     FRIDAY = 5
    ...     SATURDAY = 6
    ...     SUNDAY = 7
    ...     @classmethod
    ...     def today(cls):
    ...         print(f'today is {cls(dt.date.today().isoweekday()).name}')
    ...
    >>> dir(Weekday.SATURDAY)
    ['__class__', '__doc__', '__eq__', '__hash__', '__module__', 'name', 'today', 'value']
    ```

  **_generate_next_value_(*name*, *start*, *count*, *last_values*)**
    > **name:**
    >   정의되는 멤버의 이름 (예: ‘RED’).
    >
    > **start:**
    >   Enum의 시작 값; 기본값은 1입니다.
    >
    > **count:**
    >   이 멤버를 제외하고 현재 정의된 멤버의 수.
    >
    > **last_values:**
    >   이전 값의 리스트.

    [`auto`](#enum.auto "enum.auto")가 반환하는 다음 값을 결정하는 데 사용되는 *정적 메서드*.

    참고

    표준 [`Enum`](#enum.Enum "enum.Enum") 클래스의 경우 선택되는 다음 값은 지금까지의 최댓값을 1만큼 증가시킨 것입니다.

    [`Flag`](#enum.Flag "enum.Flag") 클래스의 경우 선택되는 다음 값은 그다음으로 큰 2의 거듭제곱입니다.

    이 메서드는 재정의할 수 있습니다, 예를 들어:

    ```python
    >>> from enum import auto, Enum
    >>> class PowersOfThree(Enum):
    ...     @staticmethod
    ...     def _generate_next_value_(name, start, count, last_values):
    ...         return 3 ** (count + 1)
    ...     FIRST = auto()
    ...     SECOND = auto()
    ...
    >>> PowersOfThree.SECOND.value
    9
    ```

    버전 3.6에 추가.

    버전 3.13에서 변경: 이전 버전은 최댓값 대신 마지막으로 본 값을 사용했습니다.

  **__init__(*self*, args*, *kwds*)**
    기본적으로, 아무 일도 하지 않습니다. 멤버 대입에 여러 값이 주어지면, 그 값들은 `__init__`에 대한 별도의 인자가 됩니다; 예를 들어

    ```python
    >>> from enum import Enum
    >>> class Weekday(Enum):
    ...     MONDAY = 1, 'Mon'
    ```

    `Weekday.__init__()`은 `Weekday.__init__(self, 1, 'Mon')`으로 호출됩니다

  **__init_subclass__(*cls*, *kwds*)**
    이후의 서브 클래스를 추가로 구성하는 데 사용되는 *클래스 메서드*. 기본적으로, 아무 일도 하지 않습니다.

  **_missing_(*cls*, *value*)**
    *cls*에서 찾을 수 없는 값을 조회하기 위한 *클래스 메서드*. 기본적으로 아무 일도 하지 않지만, 사용자 정의 검색 동작을 구현하기 위해 재정의할 수 있습니다:

    ```python
    >>> from enum import auto, StrEnum
    >>> class Build(StrEnum):
    ...     DEBUG = auto()
    ...     OPTIMIZED = auto()
    ...     @classmethod
    ...     def _missing_(cls, value):
    ...         value = value.lower()
    ...         for member in cls:
    ...             if member.value == value:
    ...                 return member
    ...         return None
    ...
    >>> Build.DEBUG.value
    'debug'
    >>> Build('deBUG')
    <Build.DEBUG: 'debug'>
    ```

    버전 3.6에 추가.

  **__new__(*cls*, args*, *kwds*)**
    기본적으로, 존재하지 않습니다. 열거형 클래스 정의나 믹스인 클래스(가령 `int`)에 지정되면, 멤버 대입에 주어진 모든 값이 전달됩니다; 예를 들어

    ```python
    >>> from enum import Enum
    >>> class MyIntEnum(int, Enum):
    ...     TWENTYSIX = '1a', 16
    ```

    는 `int('1a', 16)` 호출이 되고 멤버의 값은 `26`이 됩니다.

    참고

    사용자 정의 `__new__`를 작성할 때, `super().__new__`를 사용하지 마세요 – 대신 적절한 `__new__`를 호출하세요.

  **__repr__(*self*)**
    *repr()* 호출에 사용되는 문자열을 반환합니다. 기본적으로, *Enum* 이름, 멤버 이름 및 값을 반환하지만, 재정의할 수 있습니다:

    ```python
    >>> from enum import auto, Enum
    >>> class OtherStyle(Enum):
    ...     ALTERNATE = auto()
    ...     OTHER = auto()
    ...     SOMETHING_ELSE = auto()
    ...     def __repr__(self):
    ...         cls_name = self.__class__.__name__
    ...         return f'{cls_name}.{self.name}'
    ...
    >>> OtherStyle.ALTERNATE, str(OtherStyle.ALTERNATE), f"{OtherStyle.ALTERNATE}"
    (OtherStyle.ALTERNATE, 'OtherStyle.ALTERNATE', 'OtherStyle.ALTERNATE')
    ```

  **__str__(*self*)**
    *str()* 호출에 사용되는 문자열을 반환합니다. 기본적으로, *Enum* 이름과 멤버 이름을 반환하지만, 재정의할 수 있습니다:

    ```python
    >>> from enum import auto, Enum
    >>> class OtherStyle(Enum):
    ...     ALTERNATE = auto()
    ...     OTHER = auto()
    ...     SOMETHING_ELSE = auto()
    ...     def __str__(self):
    ...         return f'{self.name}'
    ...
    >>> OtherStyle.ALTERNATE, str(OtherStyle.ALTERNATE), f"{OtherStyle.ALTERNATE}"
    (<OtherStyle.ALTERNATE: 1>, 'ALTERNATE', 'ALTERNATE')
    ```

  **__format__(*self*)**
    *format()*과 *f-string* 호출에 사용되는 문자열을 반환합니다. 기본적으로, [`__str__()`](#enum.Enum.__str__ "enum.Enum.__str__") 반환 값을 반환하지만, 재정의할 수 있습니다:

    ```python
    >>> from enum import auto, Enum
    >>> class OtherStyle(Enum):
    ...     ALTERNATE = auto()
    ...     OTHER = auto()
    ...     SOMETHING_ELSE = auto()
    ...     def __format__(self, spec):
    ...         return f'{self.name}'
    ...
    >>> OtherStyle.ALTERNATE, str(OtherStyle.ALTERNATE), f"{OtherStyle.ALTERNATE}"
    (<OtherStyle.ALTERNATE: 1>, 'OtherStyle.ALTERNATE', 'ALTERNATE')
    ```

  참고

  [`Enum`](#enum.Enum "enum.Enum")과 함께 [`auto`](#enum.auto "enum.auto")를 사용하면 `1`부터 시작하여 증가하는 값의 정수가 됩니다.

  버전 3.12에서 변경: [데이터 클래스 지원](../howto/enum.md#enum-dataclass-support)가 추가되었습니다.

  **_add_alias_()**
    기존 멤버에 새 이름을 에일리어스로 추가합니다:

    ```python
    >>> Color.RED._add_alias_("ERROR")
    >>> Color.ERROR
    <Color.RED: 1>
    ```

    이름이 이미 다른 멤버에 대입되어 있으면 [`NameError`](../builtins/exceptions.md#NameError "NameError")를 발생시킵니다.

    버전 3.13에 추가.

  **_add_value_alias_()**
    기존 멤버에 새 값을 에일리어스로 추가합니다:

    ```python
    >>> Color.RED._add_value_alias_(42)
    >>> Color(42)
    <Color.RED: 1>
    ```

    값이 이미 다른 멤버에 연결되어 있으면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다.

    예는 [MultiValueEnum](../howto/enum.md#multi-value-enum)을 참조하세요.

    버전 3.13에 추가.

**class enum.IntEnum**
  *IntEnum*은 [`Enum`](#enum.Enum "enum.Enum")과 같지만, 멤버가 정수이기도 하며 정수를 사용할 수 있는 모든 곳에서 사용할 수 있습니다. *IntEnum* 멤버로 정수 연산을 수행하면, 결괏값은 열거형 상태를 잃게 됩니다.

  ```python
  >>> from enum import IntEnum
  >>> class Number(IntEnum):
  ...     ONE = 1
  ...     TWO = 2
  ...     THREE = 3
  ...
  >>> Number.THREE
  <Number.THREE: 3>
  >>> Number.ONE + Number.TWO
  3
  >>> Number.THREE + 5
  8
  >>> Number.THREE == 3
  True
  ```

  참고

  [`IntEnum`](#enum.IntEnum "enum.IntEnum")과 함께 [`auto`](#enum.auto "enum.auto")를 사용하면 `1`부터 시작하여 증가하는 값의 정수가 됩니다.

  버전 3.11에서 변경: *기존 상수의 대체* 사용 사례를 더 잘 지원하기 위해 [`__str__()`](../reference/datamodel.md#object.__str__ "object.__str__")은 이제 `int.__str__()`입니다. 같은 이유로 [`__format__()`](../reference/datamodel.md#object.__format__ "object.__format__")은 이미 `int.__format__()`이었습니다.

**class enum.StrEnum**
  *StrEnum*은 [`Enum`](#enum.Enum "enum.Enum")과 같지만, 멤버가 문자열이기도 하며 문자열을 사용할 수 있는 대부분의 같은 곳에서 사용할 수 있습니다. *StrEnum* 멤버에 대해 또는 멤버를 사용하여 수행한 문자열 연산의 결과는 열거형의 일부가 아닙니다.

  ```python
  >>> from enum import StrEnum, auto
  >>> class Color(StrEnum):
  ...     RED = 'r'
  ...     GREEN = 'g'
  ...     BLUE = 'b'
  ...     UNKNOWN = auto()
  ...
  >>> Color.RED
  <Color.RED: 'r'>
  >>> Color.UNKNOWN
  <Color.UNKNOWN: 'unknown'>
  >>> str(Color.UNKNOWN)
  'unknown'
  ```

  참고

  표준 라이브러리에는 [`str`](../builtins/stdtypes.md#str "str") 서브 클래스 대신 정확한 `str`을 확인하는 곳(즉 `isinstance(unknown, str)` 대신 `type(unknown) == str`)이 있으며, 그러한 위치에서는 `str(MyStrEnum.MY_MEMBER)`를 사용해야 합니다.

  참고

  [`StrEnum`](#enum.StrEnum "enum.StrEnum")과 함께 [`auto`](#enum.auto "enum.auto")를 사용하면 소문자로 된 멤버 이름이 값이 됩니다.

  참고

  *기존 상수의 대체* 사용 사례를 더 잘 지원하기 위해 [`__str__()`](../reference/datamodel.md#object.__str__ "object.__str__")은 `str.__str__()`입니다. 같은 이유로 [`__format__()`](../reference/datamodel.md#object.__format__ "object.__format__")도 `str.__format__()`입니다.

  버전 3.11에 추가.

**class enum.Flag**
  `Flag`는 [`Enum`](#enum.Enum "enum.Enum")과 같지만, 멤버가 비트 연산자 `&` (*AND*), `|` (*OR*), `^` (*XOR*), `~` (*INVERT*)를 지원합니다; 이러한 연산의 결과는 열거형의 멤버(의 에일리어스)입니다.

  **__contains__(*self*, *value*)**
    값이 self에 있으면 *True*를 반환합니다:

    ```python
    >>> from enum import Flag, auto
    >>> class Color(Flag):
    ...     RED = auto()
    ...     GREEN = auto()
    ...     BLUE = auto()
    ...
    >>> purple = Color.RED | Color.BLUE
    >>> white = Color.RED | Color.GREEN | Color.BLUE
    >>> Color.GREEN in purple
    False
    >>> Color.GREEN in white
    True
    >>> purple in white
    True
    >>> white in purple
    False
    ```

  **__iter__(*self*)**
    포함된 에일리어스가 아닌 모든 멤버를 반환합니다:

    ```python
    >>> list(Color.RED)
    [<Color.RED: 1>]
    >>> list(purple)
    [<Color.RED: 1>, <Color.BLUE: 4>]
    ```

    버전 3.11에 추가.

  **__len__(*self*)**
    플래그의 멤버 수를 반환합니다:

    ```python
    >>> len(Color.GREEN)
    1
    >>> len(white)
    3
    ```

    버전 3.11에 추가.

  **__bool__(*self*)**
    플래그에 멤버가 있으면 *True*를, 그렇지 않으면 *False*를 반환합니다:

    ```python
    >>> bool(Color.GREEN)
    True
    >>> bool(white)
    True
    >>> black = Color(0)
    >>> bool(black)
    False
    ```

  **__or__(*self*, *other*)**
    현재 플래그와 other를 이진 or한 것을 반환합니다:

    ```python
    >>> Color.RED | Color.GREEN
    <Color.RED|GREEN: 3>
    ```

  **__and__(*self*, *other*)**
    현재 플래그와 other를 이진 and한 것을 반환합니다:

    ```python
    >>> purple & white
    <Color.RED|BLUE: 5>
    >>> purple & Color.GREEN
    <Color: 0>
    ```

  **__xor__(*self*, *other*)**
    현재 플래그와 other를 이진 xor한 것을 반환합니다:

    ```python
    >>> purple ^ white
    <Color.GREEN: 2>
    >>> purple ^ Color.GREEN
    <Color.RED|GREEN|BLUE: 7>
    ```

  **__invert__(*self*)**
    *self*에 없는 *type(self)*의 모든 플래그를 반환합니다:

    ```python
    >>> ~white
    <Color: 0>
    >>> ~purple
    <Color.GREEN: 2>
    >>> ~Color.RED
    <Color.GREEN|BLUE: 6>
    ```

  **_numeric_repr_()**
    이름이 없는 나머지 숫자 값을 포맷하는 데 사용되는 함수. 기본값은 값의 repr입니다; 일반적인 선택은 [`hex()`](../builtins/functions.md#hex "hex")와 [`oct()`](../builtins/functions.md#oct "oct")입니다.

  참고

  [`Flag`](#enum.Flag "enum.Flag")와 함께 [`auto`](#enum.auto "enum.auto")를 사용하면 `1`부터 시작하는 2의 거듭제곱인 정수가 됩니다.

  버전 3.11에서 변경: 값이 0인 플래그의 *repr()*이 변경되었습니다. 이제 다음과 같습니다:

  ```python
  >>> Color(0)
  <Color: 0>
  ```

**class enum.IntFlag**
  `IntFlag`는 [`Flag`](#enum.Flag "enum.Flag")와 같지만, 멤버가 정수이기도 하며 정수를 사용할 수 있는 모든 곳에서 사용할 수 있습니다.

  ```python
  >>> from enum import IntFlag, auto
  >>> class Color(IntFlag):
  ...     RED = auto()
  ...     GREEN = auto()
  ...     BLUE = auto()
  ...
  >>> Color.RED & 2
  <Color: 0>
  >>> Color.RED | 2
  <Color.RED|GREEN: 3>
  ```

  *IntFlag* 멤버로 정수 연산을 수행하면, 결과는 *IntFlag*가 아닙니다:

  ```python
  >>> Color.RED + 2
  3
  ```

  *IntFlag* 멤버로 [`Flag`](#enum.Flag "enum.Flag") 연산을 수행하고:

  - 결과가 유효한 *IntFlag*이면: *IntFlag*가 반환됩니다
  - 결과가 유효한 *IntFlag*가 아니면: 결과는 [`FlagBoundary`](#enum.FlagBoundary "enum.FlagBoundary") 설정에 따라 다릅니다

  이름이 없는 값이 0인 플래그의 [`repr()`](../builtins/functions.md#repr "repr")이 변경되었습니다. 이제 다음과 같습니다:

  ```python
  >>> Color(0)
  <Color: 0>
  ```

  참고

  [`IntFlag`](#enum.IntFlag "enum.IntFlag")와 함께 [`auto`](#enum.auto "enum.auto")를 사용하면 `1`부터 시작하는 2의 거듭제곱인 정수가 됩니다.

  버전 3.11에서 변경: *기존 상수의 대체* 사용 사례를 더 잘 지원하기 위해 [`__str__()`](../reference/datamodel.md#object.__str__ "object.__str__")은 이제 `int.__str__()`입니다. 같은 이유로 [`__format__()`](../reference/datamodel.md#object.__format__ "object.__format__")은 이미 `int.__format__()`이었습니다.

  `IntFlag`의 반전은 이제 음수 값이 아니라 주어진 플래그에 없는 모든 플래그의 합집합인 양수 값을 반환합니다. 이는 기존 [`Flag`](#enum.Flag "enum.Flag") 동작과 일치합니다.

**class enum.ReprEnum**
  `ReprEnum`은 [`Enum`](#enum.Enum "enum.Enum")의 [`repr()`](#enum.Enum.__repr__ "enum.Enum.__repr__")을 사용하지만, 혼합된 데이터형의 [`str()`](../builtins/stdtypes.md#str "str")을 사용합니다:

  - [`IntEnum`](#enum.IntEnum "enum.IntEnum")과 [`IntFlag`](#enum.IntFlag "enum.IntFlag")의 경우 `int.__str__()`
  - [`StrEnum`](#enum.StrEnum "enum.StrEnum")의 경우 `str.__str__()`

  [`Enum`](#enum.Enum "enum.Enum") 기본 [`str()`](#enum.Enum.__str__ "enum.Enum.__str__")을 사용하는 대신 혼합된 데이터형의 [`str()`](../builtins/stdtypes.md#str "str") / [`format()`](../builtins/functions.md#format "format")을 유지하려면 `ReprEnum`을 상속하세요.

  버전 3.11에 추가.

**class enum.EnumCheck**
  *EnumCheck*에는 다양한 제약 조건을 보장하기 위해 [`verify()`](#enum.verify "enum.verify") 데코레이터가 사용하는 옵션이 포함되어 있습니다; 실패한 제약 조건은 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 일으킵니다.

  **UNIQUE**
    각 값에 이름이 하나만 있는지 확인합니다:

    ```python
    >>> from enum import Enum, verify, UNIQUE
    >>> @verify(UNIQUE)
    ... class Color(Enum):
    ...     RED = 1
    ...     GREEN = 2
    ...     BLUE = 3
    ...     CRIMSON = 1
    Traceback (most recent call last):
    ...
    ValueError: aliases found in <enum 'Color'>: CRIMSON -> RED
    ```

  **CONTINUOUS**
    최저 값 멤버와 최고 값 멤버 사이에 누락된 값이 없는지 확인합니다:

    ```python
    >>> from enum import Enum, verify, CONTINUOUS
    >>> @verify(CONTINUOUS)
    ... class Color(Enum):
    ...     RED = 1
    ...     GREEN = 2
    ...     BLUE = 5
    Traceback (most recent call last):
    ...
    ValueError: invalid enum 'Color': missing values 3, 4
    ```

  **NAMED_FLAGS**
    모든 플래그 그룹/마스크에 이름이 있는 플래그만 포함되어 있는지 확인합니다 – 값이 [`auto()`](#enum.auto "enum.auto")로 생성되지 않고 지정될 때 유용합니다:

    ```python
    >>> from enum import Flag, verify, NAMED_FLAGS
    >>> @verify(NAMED_FLAGS)
    ... class Color(Flag):
    ...     RED = 1
    ...     GREEN = 2
    ...     BLUE = 4
    ...     WHITE = 15
    ...     NEON = 31
    Traceback (most recent call last):
    ...
    ValueError: invalid Flag 'Color': aliases WHITE and NEON are missing combined values of 0x18 [use enum.show_flag_values(value) for details]
    ```

  참고

  CONTINUOUS와 NAMED_FLAGS는 정숫값 멤버와 함께 작동하도록 설계되었습니다.

  버전 3.11에 추가.

**class enum.FlagBoundary**
  `FlagBoundary`는 [`Flag`](#enum.Flag "enum.Flag")와 그 서브 클래스에서 범위를 벗어난 값을 처리하는 방법을 제어합니다.

  **STRICT**
    범위를 벗어난 값은 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다. 이것은 [`Flag`](#enum.Flag "enum.Flag")의 기본값입니다:

    ```python
    >>> from enum import Flag, STRICT, auto
    >>> class StrictFlag(Flag, boundary=STRICT):
    ...     RED = auto()
    ...     GREEN = auto()
    ...     BLUE = auto()
    ...
    >>> StrictFlag(2**2 + 2**4)
    Traceback (most recent call last):
    ...
    ValueError: <flag 'StrictFlag'> invalid value 20
        given 0b0 10100
      allowed 0b0 00111
    ```

  **CONFORM**
    범위를 벗어난 값은 유효하지 않은 값이 제거되고, 유효한 [`Flag`](#enum.Flag "enum.Flag") 값이 남습니다:

    ```python
    >>> from enum import Flag, CONFORM, auto
    >>> class ConformFlag(Flag, boundary=CONFORM):
    ...     RED = auto()
    ...     GREEN = auto()
    ...     BLUE = auto()
    ...
    >>> ConformFlag(2**2 + 2**4)
    <ConformFlag.BLUE: 4>
    ```

  **EJECT**
    범위를 벗어난 값은 [`Flag`](#enum.Flag "enum.Flag") 멤버십을 잃고 [`int`](../builtins/functions.md#int "int")로 되돌아갑니다.

    ```python
    >>> from enum import Flag, EJECT, auto
    >>> class EjectFlag(Flag, boundary=EJECT):
    ...     RED = auto()
    ...     GREEN = auto()
    ...     BLUE = auto()
    ...
    >>> EjectFlag(2**2 + 2**4)
    20
    ```

  **KEEP**
    범위를 벗어난 값은 유지되고, [`Flag`](#enum.Flag "enum.Flag") 멤버십도 유지됩니다. 이것은 [`IntFlag`](#enum.IntFlag "enum.IntFlag")의 기본값입니다:

    ```python
    >>> from enum import Flag, KEEP, auto
    >>> class KeepFlag(Flag, boundary=KEEP):
    ...     RED = auto()
    ...     GREEN = auto()
    ...     BLUE = auto()
    ...
    >>> KeepFlag(2**2 + 2**4)
    <KeepFlag.BLUE|16: 20>
    ```

  버전 3.11에 추가.

**class enum.EnumDict**
  *EnumDict*는 열거형 클래스를 정의하기 위한 이름 공간으로 사용되는 [`dict`](../builtins/stdtypes.md#dict "dict")의 서브 클래스입니다 ([클래스 이름 공간 준비하기](../reference/datamodel.md#prepare)를 참조하세요). 멤버마다 여러 값을 갖는 것과 같은 고급 동작을 가진 [`EnumType`](#enum.EnumType "enum.EnumType")의 서브 클래스를 허용하기 위해 노출됩니다. 만들어지는 열거형 클래스의 이름으로 호출해야 하며, 그렇지 않으면 비공개 이름과 내부 클래스가 올바르게 처리되지 않습니다.

  [`MutableMapping`](collections.abc.md#collections.abc.MutableMapping "collections.abc.MutableMapping") 인터페이스([`__setitem__()`](../reference/datamodel.md#object.__setitem__ "object.__setitem__")과 [`update()`](../builtins/stdtypes.md#dict.update "dict.update"))만 재정의됨에 유의하세요. [`|=`](../reference/datamodel.md#object.__ior__ "object.__ior__")와 같은 다른 `dict` 연산을 사용하여 검사를 우회하는 것이 가능할 수 있습니다.

  **member_names**
    멤버 이름의 리스트.

  버전 3.13에 추가.

---

### 지원되는 `__dunder__` 이름

[`__members__`](#enum.EnumType.__members__ "enum.EnumType.__members__")는 `member_name`:`member` 항목의 읽기 전용 순서 있는 매핑입니다. 클래스에서만 이용할 수 있습니다.

[`__new__()`](#enum.Enum.__new__ "enum.Enum.__new__")가 지정되면, 열거형 멤버를 만들고 반환해야 합니다; 멤버의 [`_value_`](#enum.Enum._value_ "enum.Enum._value_")를 적절하게 설정하는 것도 매우 좋은 생각입니다. 모든 멤버가 만들어지면 더는 사용되지 않습니다.

### 지원되는 `_sunder_` 이름

- [`_name_`](#enum.Enum._name_ "enum.Enum._name_") – 멤버의 이름
- [`_value_`](#enum.Enum._value_ "enum.Enum._value_") – 멤버의 값; `__new__`에서 설정할 수 있습니다
- [`_missing_()`](#enum.Enum._missing_ "enum.Enum._missing_") – 값을 찾을 수 없을 때 사용되는 조회 함수; 재정의할 수 있습니다
- [`_ignore_`](#enum.Enum._ignore_ "enum.Enum._ignore_") – 멤버로 변환되지 않고 최종 클래스에서 제거될 [`list`](../builtins/stdtypes.md#list "list")나 [`str`](../builtins/stdtypes.md#str "str") 형의 이름 목록
- [`_order_`](#enum.Enum._order_ "enum.Enum._order_") – 더는 사용되지 않습니다, 하위 호환성을 위해 유지됩니다 (클래스 생성 중 제거되는 클래스 어트리뷰트)
- [`_generate_next_value_()`](#enum.Enum._generate_next_value_ "enum.Enum._generate_next_value_") – 열거형 멤버에 대한 적절한 값을 얻기 위해 사용합니다; 재정의할 수 있습니다
- [`_add_alias_()`](#enum.Enum._add_alias_ "enum.Enum._add_alias_") – 기존 멤버에 새 이름을 에일리어스로 추가합니다.
- [`_add_value_alias_()`](#enum.Enum._add_value_alias_ "enum.Enum._add_value_alias_") – 기존 멤버에 새 값을 에일리어스로 추가합니다.
- `_sunder_` 이름은 일반적으로 [`Enum`](#enum.Enum "enum.Enum") 클래스의 추가 개발을 위해 예약되어 있어 사용할 수 없지만, 일부는 명시적으로 허용됩니다:

  - [IPython’s rich display](https://ipython.readthedocs.io/en/stable/config/integrating.html#rich-display)에서 사용되는 `_repr_*`(예: `_repr_html_`)

버전 3.6에 추가: `_missing_`, `_order_`, `_generate_next_value_`

버전 3.7에 추가: `_ignore_`

버전 3.13에 추가: `_add_alias_`, `_add_value_alias_`, `_repr_*`

---

## 유틸리티와 데코레이터

**class enum.auto**
  값 대신 *auto*를 사용할 수 있습니다. 사용하면, *Enum* 절차는 적절한 값을 얻기 위해 [`Enum`](#enum.Enum "enum.Enum")의 [`_generate_next_value_()`](#enum.Enum._generate_next_value_ "enum.Enum._generate_next_value_")를 호출합니다. `Enum`과 [`IntEnum`](#enum.IntEnum "enum.IntEnum")의 경우 그 적절한 값은 지금까지의 최댓값에 1을 더한 것입니다; [`Flag`](#enum.Flag "enum.Flag")와 [`IntFlag`](#enum.IntFlag "enum.IntFlag")의 경우 지금까지의 최댓값보다 큰 첫 번째 2의 거듭제곱입니다; [`StrEnum`](#enum.StrEnum "enum.StrEnum")의 경우 멤버 이름의 소문자 버전입니다. *auto()*와 수동으로 지정한 값을 섞어 쓸 때는 주의해야 합니다.

  *auto* 인스턴스는 단독으로든 튜플의 일부로든 대입의 최상위 수준에 있을 때만 해석됩니다:

  - `FIRST = auto()`는 작동합니다 (auto()가 `1`로 대체됩니다);
  - `SECOND = auto(), -2`는 작동합니다 (auto가 `2`로 대체되므로, `2, -2`가 `SECOND` 열거형 멤버를 만드는 데 사용됩니다);
  - `THIRD = [auto(), -3]`은 작동하지 *않습니다* (`[<auto instance>, -3]`이 `THIRD` 열거형 멤버를 만드는 데 사용됩니다)

  버전 3.11.1에서 변경: 이전 버전에서는, `auto()`가 제대로 작동하려면 대입 줄에 있는 유일한 것이어야 했습니다.

  `_generate_next_value_`를 재정의하여 *auto*가 사용하는 값을 사용자 정의할 수 있습니다.

  참고

  버전 3.13에서 기본 `_generate_next_value_`는 항상 가장 높은 멤버 값을 1만큼 증가시켜 반환하고, 멤버 중 하나라도 호환되지 않는 형이면 실패합니다.

**@enum.property**
  내장 [`@property`](../builtins/functions.md#property "property")와 비슷하지만, 열거형을 위한 데코레이터. 멤버 어트리뷰트가 멤버 자체와 같은 이름을 가질 수 있게 합니다.

  참고

  *property*와 멤버는 별도의 클래스에 정의되어야 합니다; 예를 들어, *value*와 *name* 어트리뷰트는 *Enum* 클래스에 정의되어 있고, *Enum* 서브 클래스는 `value`와 `name`이라는 이름의 멤버를 정의할 수 있습니다.

  버전 3.11에 추가.

**@enum.unique**
  열거형 용 [`class`](../reference/compound_stmts.md#class) 데코레이터입니다. 열거형의 [`__members__`](#enum.EnumType.__members__ "enum.EnumType.__members__")를 검색하여, 별칭을 수집합니다; 발견되면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 세부 정보와 함께 발생합니다:

  ```python
  >>> from enum import Enum, unique
  >>> @unique
  ... class Mistake(Enum):
  ...     ONE = 1
  ...     TWO = 2
  ...     THREE = 3
  ...     FOUR = 3
  ...
  Traceback (most recent call last):
  ...
  ValueError: duplicate values found in <enum 'Mistake'>: FOUR -> THREE
  ```

**@enum.verify**
  열거형을 위한 [`class`](../reference/compound_stmts.md#class) 데코레이터. [`EnumCheck`](#enum.EnumCheck "enum.EnumCheck")의 멤버는 데코레이트 된 열거형에서 어떤 제약 조건을 검사해야 하는지 지정하는 데 사용됩니다.

  버전 3.11에 추가.

**@enum.member**
  열거형에서 사용하는 데코레이터: 대상이 멤버가 됩니다.

  버전 3.11에 추가.

**@enum.nonmember**
  열거형에서 사용하는 데코레이터: 대상이 멤버가 되지 않습니다.

  버전 3.11에 추가.

**@enum.global_enum**
  열거형의 [`str()`](../builtins/stdtypes.md#str "str")과 [`repr()`](../builtins/functions.md#repr "repr")을 변경하여 멤버를 클래스 대신 모듈에 속하는 것으로 표시하는 데코레이터. 열거형 멤버를 모듈 전역 이름 공간으로 내보낼 때만 사용해야 합니다 (예는 [`re.RegexFlag`](re.md#re.RegexFlag "re.RegexFlag")를 참조하세요).

  버전 3.11에 추가.

**enum.show_flag_values(*value*)**
  플래그 *value*에 포함된 모든 2의 거듭제곱 정수의 리스트를 반환합니다.

  버전 3.11에 추가.

**enum.bin(*num*, *max_bits=None*)**
  내장 [`bin()`](../builtins/functions.md#bin "bin")과 비슷하지만, 음수 값은 2의 보수로 표현되고, 선행 비트는 항상 부호를 나타냅니다 (`0`은 양수, `1`은 음수를 의미합니다).

  ```python
  >>> import enum
  >>> enum.bin(10)
  '0b0 1010'
  >>> enum.bin(~10)   # ~10 is -11
  '0b1 0101'
  ```

  버전 3.11에 추가.

---

## 참고 사항

[`IntEnum`](#enum.IntEnum "enum.IntEnum"), [`StrEnum`](#enum.StrEnum "enum.StrEnum"), 및 [`IntFlag`](#enum.IntFlag "enum.IntFlag")

> 이 세 열거형은 기존의 정수 및 문자열 기반 값을 그대로 대체할 수 있도록 설계되었습니다; 따라서, 추가적인 제한이 있습니다:
>
> - `__str__`은 열거형 멤버의 이름이 아니라 값을 사용합니다
> - `__format__`은 `__str__`을 사용하므로, 이름 대신 열거형 멤버의 값을 사용합니다
>
> 이러한 제한이 필요하지 않거나 원하지 않으면, 직접 `int`나 `str` 형을 혼합하여 자체 베이스 클래스를 만들거나:
>
> ```python
> >>> from enum import Enum
> >>> class MyIntEnum(int, Enum):
> ...     pass
> ```
>
> 열거형에서 적절한 [`str()`](../builtins/stdtypes.md#str "str") 등을 다시 대입할 수 있습니다:
>
> ```python
> >>> from enum import Enum, IntEnum
> >>> class MyIntEnum(IntEnum):
> ...     __str__ = Enum.__str__
> ```
