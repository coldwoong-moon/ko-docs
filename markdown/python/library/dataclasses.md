<!-- 원문: https://docs.python.org/3.15/library/dataclasses.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `dataclasses` — 데이터 클래스

**소스 코드:** [Lib/dataclasses.py](https://github.com/python/cpython/tree/3.15/Lib/dataclasses.py)

---

이 모듈은 [`__init__()`](../reference/datamodel.md#object.__init__ "object.__init__") 나 [`__repr__()`](../reference/datamodel.md#object.__repr__ "object.__repr__") 과 같은 생성된 [특수 메서드](../glossary.md#term-special-method) 를 사용자 정의 클래스에 자동으로 추가하는 데코레이터와 함수를 제공합니다. 원래 [**PEP 557**](https://peps.python.org/pep-0557/) 에 설명되어 있습니다.

생성된 메서드에서 사용할 멤버 변수는 [**PEP 526**](https://peps.python.org/pep-0526/) 형 어노테이션을 사용하여 정의됩니다. 예를 들어, 이 코드는:

```python
from dataclasses import dataclass

@dataclass
class InventoryItem:
    """인벤토리에 있는 항목을 추적하는 클래스."""
    name: str
    unit_price: float
    quantity_on_hand: int = 0

    def total_cost(self) -> float:
        return self.unit_price * self.quantity_on_hand
```

다른 것 중에서도, 다음과 같은 `__init__()` 를 추가합니다:

```python
def __init__(self, name: str, unit_price: float, quantity_on_hand: int = 0):
    self.name = name
    self.unit_price = unit_price
    self.quantity_on_hand = quantity_on_hand
```

이 메서드는 클래스에 자동으로 추가됩니다: 위의 `InventoryItem` 정의에서 직접 지정되지는 않았습니다.

버전 3.7에 추가.

## 모듈 내용

**@dataclasses.dataclass(*, *init=True*, *repr=True*, *eq=True*, *order=False*, *unsafe_hash=False*, *frozen=False*, *match_args=True*, *kw_only=False*, *slots=False*, *weakref_slot=False*)**
  이 함수는 (아래에서 설명하는) 생성된 [특수 메서드](../glossary.md#term-special-method)를 클래스에 추가하는데 사용되는 [데코레이터](../glossary.md#term-decorator) 입니다.

  `@dataclass` 데코레이터는 클래스를 검사하여 필드를 찾습니다. 필드는 [형 어노테이션](../glossary.md#term-variable-annotation)을 가진 클래스 변수로 정의됩니다. 아래에 설명된 두 가지 예외를 제외하고는, `@dataclass` 는 변수 어노테이션에 지정된 형을 검사하지 않습니다.

  생성된 모든 메서드의 필드 순서는 클래스 정의에 나타나는 순서입니다.

  `@dataclass` 데코레이터는 여러 “던더(dunder)” 메서드들을 클래스에 추가하는데, 아래에서 설명합니다. 추가할 메서드가 클래스에 이미 존재하면, 동작은 아래에 설명된 대로 매개변수에 따라 다릅니다. 데코레이터는 호출된 클래스와 같은 클래스를 반환합니다; 새 클래스가 만들어지지 않습니다.

  `@dataclass` 가 매개변수 없는 단순한 데코레이터로 사용되면, 이 서명에 문서화 된 기본값들이 제공된 것처럼 행동합니다. 즉, 다음 `@dataclass` 의 세 가지 용법은 동등합니다:

  ```python
  @dataclass
  class C:
      ...

  @dataclass()
  class C:
      ...

  @dataclass(init=True, repr=True, eq=True, order=False, unsafe_hash=False, frozen=False,
             match_args=True, kw_only=False, slots=False, weakref_slot=False)
  class C:
      ...
  ```

  `@dataclass` 의 매개변수는 다음과 같습니다:

  - *init*: 참(기본값)이면, [`__init__()`](../reference/datamodel.md#object.__init__ "object.__init__") 메서드가 생성됩니다.

    클래스가 이미 `__init__()` 를 정의했으면, 이 매개변수는 무시됩니다.
  - *repr*: 참(기본값)이면, [`__repr__()`](../reference/datamodel.md#object.__repr__ "object.__repr__") 메서드가 생성됩니다. 생성된 repr 문자열은 클래스 이름과 각 필드의 이름과 repr 을 갖습니다. 각 필드는 클래스에 정의된 순서대로 표시됩니다. repr에서 제외하도록 표시된 필드는 포함되지 않습니다. 예를 들어: 예 :`InventoryItem(name='widget', unit_price=3.0, quantity_on_hand=10)`.

    클래스가 이미 `__repr__()` 을 정의했으면, 이 매개변수는 무시됩니다.
  - *eq*: 참(기본값)이면, [`__eq__()`](../reference/datamodel.md#object.__eq__ "object.__eq__") 메서드가 생성됩니다.

    이 메서드는 각 필드를 순서대로 비교하여 클래스를 비교합니다. 비교되는 두 인스턴스는 같은 형이어야 합니다.

    클래스가 이미 `__eq__()` 를 정의했으면, 이 매개변수는 무시됩니다.

    버전 3.13에서 변경: 생성된 `__eq__` 메서드는 이제 이전 버전에서처럼 필드의 튜플을 비교하는 대신 각 필드를 개별적으로 비교합니다 (예를 들어, `self.a == other.a and self.b == other.b`).

    이 변경으로 비교가 더 빨라지지만, 어트리뷰트가 아이덴티티로는 같지만 값으로는 같지 않은 경우(가령 `float('nan')`)에는 결과가 달라질 수 있습니다.

    파이썬 3.12와 이전 버전에서는, 필드의 튜플을 만들고 이를 비교하여 비교가 수행되었습니다 (예를 들어, `(self.a, self.b) == (other.a, other.b)`).
  - *order*: 참이면 (기본값은 `False`), [`__lt__()`](../reference/datamodel.md#object.__lt__ "object.__lt__"), [`__le__()`](../reference/datamodel.md#object.__le__ "object.__le__"), [`__gt__()`](../reference/datamodel.md#object.__gt__ "object.__gt__"), [`__ge__()`](../reference/datamodel.md#object.__ge__ "object.__ge__") 메서드가 생성됩니다. 이것들은 클래스를 필드의 튜플인 것처럼 순서대로 비교합니다. 비교되는 두 인스턴스는 같은 형이어야 합니다. *order* 가 참이고 *eq* 가 거짓이면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError") 가 발생합니다.

    클래스가 이미 `__lt__()`, `__le__()`, `__gt__()`, `__ge__()` 중 하나를 정의하고 있다면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError") 가 발생합니다.
  - *unsafe_hash*: 참이면, 안전하지 않을 수 있더라도 `dataclasses`가 [`__hash__()`](../reference/datamodel.md#object.__hash__ "object.__hash__") 메서드를 만들도록 강제합니다. 그렇지 않으면, *eq*와 *frozen*이 어떻게 설정되었는지에 따라 `__hash__()` 메서드를 생성합니다. 기본값은 `False`입니다.

    `__hash__()` 는 내장 [`hash()`](../builtins/functions.md#hash "hash") 에 의해 사용되며, 딕셔너리와 집합 같은 해시 컬렉션에 객체가 추가될 때 사용됩니다. `__hash__()` 를 갖는다는 것은 클래스의 인스턴스가 불변이라는 것을 의미합니다. 가변성은 프로그래머의 의도, `__eq__()` 의 존재와 행동, `@dataclass` 데코레이터의 *eq* 와 *frozen* 플래그의 값에 의존하는 복잡한 성질입니다.

    기본적으로, `@dataclass` 는 안전하지 않다면 [`__hash__()`](../reference/datamodel.md#object.__hash__ "object.__hash__") 메서드를 묵시적으로 추가하지 않습니다. 기존에 명시적으로 정의된 `__hash__()` 메서드를 추가하거나 변경하지도 않습니다. `__hash__()` 문서에서 설명된 대로, 클래스 어트리뷰트를 `__hash__ = None` 로 설정하는 것은 파이썬에 특별한 의미가 있습니다.

    `__hash__()` 가 명시적으로 정의되어 있지 않거나 `None` 으로 설정된 경우, `@dataclass` 는 묵시적 `__hash__()` 메서드를 *추가할 수 있습니다*. 권장하지는 않지만, `unsafe_hash=True` 로 `@dataclass` 가 `__hash__()` 메서드를 만들도록 강제할 수 있습니다. 이것은 당신의 클래스가 논리적으로 불변이지만, 여전히 변경될 수 있는 경우 일 수 있습니다. 이는 특수한 사용 사례이므로 신중하게 고려해야 합니다.

    다음은 `__hash__()` 메서드의 묵시적 생성을 관장하는 규칙입니다. 데이터 클래스에 명시적 `__hash__()` 메서드를 가지면서 `unsafe_hash=True` 를 설정할 수는 없습니다; 그러면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError") 가 발생합니다.

    *eq* 와 *frozen* 이 모두 참이면, 기본적으로 `@dataclass` 는 `__hash__()` 메서드를 만듭니다. *eq* 가 참이고 *frozen* 이 거짓이면, `__hash__()` 가 `None` 으로 설정되어 해시 불가능하다고 표시됩니다(가변이기 때문입니다). 만약 *eq* 가 거짓이면, `__hash__()` 를 건드리지 않는데, 슈퍼 클래스의 `__hash__()` 가 사용된다는 뜻이 됩니다 (슈퍼 클래스가 [`object`](../builtins/functions.md#object "object") 라면, id 기반 해싱으로 돌아간다는 뜻입니다).
  - *frozen*: 참이면 (기본값은 `False`입니다), 필드에 대입하면 예외가 발생합니다. 이는 읽기 전용 고정 인스턴스를 흉내 냅니다. 아래의 [논의](#dataclasses-frozen)를 참조하세요.

    [`__setattr__()`](../reference/datamodel.md#object.__setattr__ "object.__setattr__")이나 [`__delattr__()`](../reference/datamodel.md#object.__delattr__ "object.__delattr__")이 클래스에 정의되어 있고 *frozen*이 참이면, [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다.
  - *match_args*: 참이면 (기본값은 `True`입니다), 생성된 [`__init__()`](../reference/datamodel.md#object.__init__ "object.__init__") 메서드에 대한 키워드 전용이 아닌 매개 변수 목록에서 [`__match_args__`](../reference/datamodel.md#object.__match_args__ "object.__match_args__") 튜플이 만들어집니다 (`__init__()`이 생성되지 않더라도, 위를 참조하세요). 거짓이거나, `__match_args__`가 이미 클래스에 정의되어 있으면, `__match_args__`는 생성되지 않습니다.

  > 버전 3.10에 추가.

  - *kw_only*: 참이면 (기본값은 `False`입니다), 모든 필드가 키워드 전용으로 표시됩니다. 필드가 키워드 전용으로 표시되면, 유일한 효과는 키워드 전용 필드에서 생성된 [`__init__()`](../reference/datamodel.md#object.__init__ "object.__init__") 매개 변수가 `__init__()`이 호출될 때 키워드로 지정되어야 한다는 것입니다. 자세한 내용은 [매개 변수](../glossary.md#term-parameter) 용어집 항목을 참조하세요. [`KW_ONLY`](#dataclasses.KW_ONLY "dataclasses.KW_ONLY") 섹션도 참조하세요.

    키워드 전용 필드는 `__match_args__`에 포함되지 않습니다.

  > 버전 3.10에 추가.

  - *slots*: 참이면 (기본값은 `False`), [`__slots__`](../reference/datamodel.md#object.__slots__ "object.__slots__") 어트리뷰트가 만들어지고 원래 클래스 대신 새 클래스가 반환됩니다. `__slots__` 이 클래스에 이미 정의되어 있다면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError") 가 발생합니다.

  > 경고
  >
  > `slots=True`를 사용할 때 베이스 클래스 [`__init_subclass__()`](../reference/datamodel.md#object.__init_subclass__ "object.__init_subclass__")에 매개 변수를 전달하면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다. 해결 방법으로 매개 변수가 없는 `__init_subclass__`를 사용하거나 기본값을 사용하세요. 자세한 내용은 [gh-91126](https://github.com/python/cpython/issues/91126)을 참조하세요.
  >
  > 버전 3.10에 추가.
  >
  > 버전 3.11에서 변경: 필드 이름이 이미 베이스 클래스의 `__slots__`에 포함되어 있으면, [그것을 재정의하는 것](../reference/datamodel.md#datamodel-note-slots)을 방지하기 위해 생성된 `__slots__`에 포함되지 않습니다. 따라서, 데이터 클래스의 필드 이름을 가져오기 위해 `__slots__`를 사용하지 마세요. 대신 [`fields()`](#dataclasses.fields "dataclasses.fields")를 사용하세요. 상속된 슬롯을 판단할 수 있도록, 베이스 클래스 `__slots__`는 모든 이터러블일 수 있지만, 이터레이터는 *아니어야* 합니다.

  - *weakref_slot*: 참이면 (기본값은 `False`입니다), 인스턴스를 [`약한 참조 가능`](weakref.md#weakref.ref "weakref.ref")하게 만드는 데 필요한 “__weakref__”라는 이름의 슬롯을 추가합니다. `slots=True`를 지정하지 않고 `weakref_slot=True`를 지정하는 것은 에러입니다.

  > 버전 3.11에 추가.

  필드는 선택적으로 일반적인 파이썬 문법을 사용하여 기본값을 지정할 수 있습니다:

  ```python
  @dataclass
  class C:
      a: int       # 'a' 에는 기본값이 없습니다
      b: int = 0   # 'b' 에 기본값을 대입합니다
  ```

  이 예제에서, `a` 와 `b` 모두 추가된 [`__init__()`](../reference/datamodel.md#object.__init__ "object.__init__") 메서드에 포함되는데, 이런 식으로 정의됩니다:

  ```python
  def __init__(self, a: int, b: int = 0):
  ```

  기본값이 없는 필드가 기본값이 있는 필드 뒤에 오는 경우 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError") 가 발생합니다. 이것은 단일 클래스 내에서 발생하든, 클래스 상속의 결과로 발생하든 마찬가지입니다.

**dataclasses.field(*, *default=MISSING*, *default_factory=MISSING*, *init=True*, *repr=True*, *hash=None*, *compare=True*, *metadata=None*, *kw_only=MISSING*, *doc=None*)**
  일반적이고 간단한 사용 사례의 경우 다른 기능은 필요하지 않습니다. 그러나 필드별로 추가 정보가 필요한 일부 데이터 클래스 기능이 있습니다. 추가 정보에 대한 필요성을 충족시키기 위해, 기본 필드 값을 제공된 `field()` 함수 호출로 바꿀 수 있습니다. 예를 들면:

  ```python
  @dataclass
  class C:
      mylist: list[int] = field(default_factory=list)

  c = C()
  c.mylist += [1, 2, 3]
  ```

  위에서 보인 것처럼, [`MISSING`](#dataclasses.MISSING "dataclasses.MISSING") 값은 일부 매개 변수가 사용자에 의해 제공되었는지 감지하는 데 사용되는 [`sentinel`](../builtins/functions.md#sentinel "sentinel") 객체입니다. 이 센티널은 `None`이 일부 매개 변수에서 구별되는 의미를 가진 유효한 값이기 때문에 사용됩니다. 어떤 코드도 `MISSING` 값을 직접 사용해서는 안 됩니다.

  `field()` 의 매개변수는 다음과 같습니다:

  - *default*: 제공되면, 이 필드의 기본값이 됩니다. 이것은 `field()` 호출 자체가 기본값의 정상 위치를 대체하기 때문에 필요합니다.
  - *default_factory*: 제공되면, 이 필드의 기본값이 필요할 때 호출되는 인자가 없는 콜러블이어야 합니다. 여러 용도 중에서도, 이것은 아래에서 논의되는 것처럼 가변 기본값을 가진 필드를 지정하는 데 사용될 수 있습니다. *default* 와 *default_factory* 를 모두 지정하는 것은 에러입니다.
  - *init*: 참(기본값)이면, 이 필드는 생성된 [`__init__()`](../reference/datamodel.md#object.__init__ "object.__init__") 메서드의 매개변수로 포함됩니다.
  - *repr*: 참(기본값)이면, 이 필드는 생성된 [`__repr__()`](../reference/datamodel.md#object.__repr__ "object.__repr__") 메서드가 돌려주는 문자열에 포함됩니다.
  - *hash*: 이것은 bool 또는 `None` 일 수 있습니다. 참이면, 이 필드는 생성된 [`__hash__()`](../reference/datamodel.md#object.__hash__ "object.__hash__") 메서드에 포함됩니다. 거짓이면, 이 필드는 생성된 `__hash__()`에서 제외됩니다. `None` (기본값) 이면, *compare* 의 값을 사용합니다: 필드가 비교에 사용되면 해시에 포함되어야 하기 때문에, 이것은 일반적으로 기대되는 행동입니다. 이 값을 `None` 이외의 값으로 설정하는 것은 권장하지 않습니다.

    `hash=False` 이지만 `compare=True` 로 설정하는 한 가지 가능한 이유는, 동등 비교에 포함되는 필드가 해시값을 계산하는 데 비용이 많이 들고, 형의 해시값에 이바지하는 다른 필드가 있는 경우입니다. 필드가 해시에서 제외된 경우에도 비교에는 계속 사용됩니다.
  - *compare*: 참(기본값)이면, 이 필드는 생성된 같음 및 비교 메서드([`__eq__()`](../reference/datamodel.md#object.__eq__ "object.__eq__"), [`__gt__()`](../reference/datamodel.md#object.__gt__ "object.__gt__") 등)에 포함됩니다.
  - *metadata*: 매핑이나 `None`이 될 수 있습니다. `None`은 빈 딕셔너리로 취급됩니다. 이 값은 [`MappingProxyType()`](types.md#types.MappingProxyType "types.MappingProxyType") 로 감싸져서 읽기 전용으로 만들어지고, [`Field`](#dataclasses.Field "dataclasses.Field") 객체에 노출됩니다. 데이터 클래스에서는 전혀 사용되지 않으며, 제삼자 확장 메커니즘으로 제공됩니다. 여러 제삼자는 이름 공간으로 사용할 자신만의 키를 가질 수 있습니다.
  - *kw_only*: 참이면, 이 필드는 키워드 전용으로 표시됩니다. 이는 생성된 [`__init__()`](../reference/datamodel.md#object.__init__ "object.__init__") 메서드의 매개 변수가 계산될 때 사용됩니다.

    키워드 전용 필드는 `__match_args__`에도 포함되지 않습니다.

  > 버전 3.10에 추가.

  - *doc*: 이 필드에 대한 선택적 독스트링.

  > 버전 3.14에 추가.

  필드의 기본값이 `field()` 호출로 지정되면, 이 필드의 클래스 어트리뷰트는 지정된 *default* 값으로 대체됩니다. *default*가 제공되지 않으면, 클래스 어트리뷰트는 삭제됩니다. 의도는 [`@dataclass`](#dataclasses.dataclass "dataclasses.dataclass") 데코레이터가 실행된 후에, 마치 기본값 자체가 지정된 것처럼 클래스 어트리뷰트가 모두 필드의 기본값을 포함하도록 하는 것입니다. 예를 들어, 이렇게 하면:

  ```python
  @dataclass
  class C:
      x: int
      y: int = field(repr=False)
      z: int = field(repr=False, default=10)
      t: int = 20
  ```

  클래스 어트리뷰트 `C.z` 는 `10` 이 되고, 클래스 어트리뷰트 `C.t` 는 `20` 이 되고, 클래스 어트리뷰트 `C.x` 와 `C.y` 는 설정되지 않게 됩니다.

  버전 3.15에서 변경: *metadata*가 `None`이면, 빈 [`dict`](../builtins/stdtypes.md#dict "dict")의 [`MappingProxyType()`](types.md#types.MappingProxyType "types.MappingProxyType") 대신 빈 [`frozendict`](../builtins/stdtypes.md#frozendict "frozendict")를 사용합니다.

**class dataclasses.Field**
  `Field` 객체는 정의된 각 필드를 설명합니다. 이 객체는 내부적으로 생성되며 [`fields()`](#dataclasses.fields "dataclasses.fields") 모듈 수준 메서드(아래 참조)가 돌려줍니다. 사용자는 직접 `Field` 인스턴스 객체를 만들어서는 안 됩니다. 문서화 된 어트리뷰트는 다음과 같습니다:

  - `name`: 필드의 이름.
  - `type`: 필드의 형.
  - `default`, `default_factory`, `init`, `repr`, `hash`, `compare`, `metadata` 및 `kw_only` 는 [`field()`](#dataclasses.field "dataclasses.field") 함수에서와 같은 의미와 값을 가지고 있습니다.

  다른 어트리뷰트도 있을 수 있지만, 내부적인 것이므로 검사하거나 의존해서는 안 됩니다.

**class dataclasses.InitVar**
  `InitVar[T]` 형 어노테이션은 [초기화 전용](#dataclasses-init-only-variables)인 변수를 기술합니다. `InitVar`로 어노테이트 된 필드는 의사 필드로 간주하므로, [`fields()`](#dataclasses.fields "dataclasses.fields") 함수에서 반환되지 않으며 [`__init__()`](../reference/datamodel.md#object.__init__ "object.__init__")과 선택적 [`__post_init__()`](#dataclasses.__post_init__ "dataclasses.__post_init__")에 매개 변수로 추가되는 것을 제외하고는 어떤 식으로도 사용되지 않습니다.

**dataclasses.fields(*class_or_instance*)**
  데이터 클래스의 필드들을 정의하는 [`Field`](#dataclasses.Field "dataclasses.Field") 객체들의 튜플을 돌려줍니다. 데이터 클래스나 데이터 클래스의 인스턴스를 받아들입니다. 데이터 클래스 나 데이터 클래스의 인스턴스를 전달하지 않으면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError") 를 돌려줍니다. `ClassVar` 또는 `InitVar` 인 의사 필드는 반환하지 않습니다.

**dataclasses.asdict(*obj*, *, *dict_factory=dict*)**
  데이터 클래스 *obj*를 딕셔너리로 변환합니다 (팩토리 함수 *dict_factory*를 사용합니다). 각 데이터 클래스는 `name: value` 쌍으로 된 필드의 딕셔너리로 변환됩니다. 데이터 클래스, 딕셔너리, frozendict, 리스트 및 튜플은 재귀적으로 처리됩니다. 다른 객체는 [`copy.deepcopy()`](copy.md#copy.deepcopy "copy.deepcopy")로 복사됩니다.

  중첩된 데이터 클래스에 `asdict()`를 사용하는 예:

  ```python
  @dataclass
  class Point:
       x: int
       y: int

  @dataclass
  class C:
       mylist: list[Point]

  p = Point(10, 20)
  assert asdict(p) == {'x': 10, 'y': 20}

  c = C([Point(0, 0), Point(10, 4)])
  assert asdict(c) == {'mylist': [{'x': 0, 'y': 0}, {'x': 10, 'y': 4}]}
  ```

  얕은 사본을 만들려면, 다음 해결 방법을 사용할 수 있습니다:

  ```python
  {field.name: getattr(obj, field.name) for field in fields(obj)}
  ```

  `asdict()`는 *obj* 가 데이터 클래스 인스턴스가 아닌 경우 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError") 를 일으킵니다.

**dataclasses.astuple(*obj*, *, *tuple_factory=tuple*)**
  데이터 클래스 *obj*를 튜플로 변환합니다 (팩토리 함수 *tuple_factory*를 사용합니다). 각 데이터 클래스는 필드 값들의 튜플로 변환됩니다. 데이터 클래스, 딕셔너리, frozendict, 리스트 및 튜플은 재귀적으로 처리됩니다. 다른 객체는 [`copy.deepcopy()`](copy.md#copy.deepcopy "copy.deepcopy")로 복사됩니다.

  이전 예에서 계속하면:

  ```python
  assert astuple(p) == (10, 20)
  assert astuple(c) == ([(0, 0), (10, 4)],)
  ```

  얕은 사본을 만들려면, 다음 해결 방법을 사용할 수 있습니다:

  ```python
  tuple(getattr(obj, field.name) for field in dataclasses.fields(obj))
  ```

  `astuple()`은 *obj* 가 데이터 클래스 인스턴스가 아닌 경우 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError") 를 일으킵니다.

**dataclasses.make_dataclass(*cls_name*, *fields*, *, *bases=()*, *namespace=None*, *init=True*, *repr=True*, *eq=True*, *order=False*, *unsafe_hash=False*, *frozen=False*, *match_args=True*, *kw_only=False*, *slots=False*, *weakref_slot=False*, *module=None*, *decorator=dataclass*)**
  이름이 *cls_name*이고, *fields*에 정의된 필드, *bases*에 주어진 베이스 클래스를 갖고 *namespace*에 주어진 이름 공간으로 초기화된 새 데이터 클래스를 만듭니다. *fields*는 요소가 각각 `name`, `\ (name, type)` 또는 `\ (name, type, Field)`인 이터러블입니다. `name`만 제공되면, [`typing.Any`](typing.md#typing.Any "typing.Any")가 `type`에 사용됩니다. *init*, *repr*, *eq*, *order*, *unsafe_hash*, *frozen*, *match_args*, *kw_only*, *slots*, *weakref_slot* 값은 [`@dataclass`](#dataclasses.dataclass "dataclasses.dataclass")에서와 같은 의미입니다.

  *module*이 정의되면, 데이터 클래스의 `__module__` 어트리뷰트가 그 값으로 설정됩니다. 기본적으로, 호출자의 모듈 이름으로 설정됩니다.

  *decorator* 매개 변수는 데이터 클래스를 만드는 데 사용될 콜러블입니다. 첫 번째 인자로 클래스 객체를 받고 [`@dataclass`](#dataclasses.dataclass "dataclasses.dataclass")와 같은 키워드 인자를 받아야 합니다. 기본적으로, `@dataclass` 함수가 사용됩니다.

  [`__annotations__`](../reference/datamodel.md#object.__annotations__ "object.__annotations__")를 가진 새 클래스를 만드는 모든 파이썬 메커니즘이 [`@dataclass`](#dataclasses.dataclass "dataclasses.dataclass") 함수를 적용하여 그 클래스를 데이터 클래스로 변환할 수 있으므로, 이 함수가 꼭 필요한 것은 아닙니다. 이 함수는 편의를 위해 제공됩니다. 예를 들어:

  ```python
  C = make_dataclass('C',
                     [('x', int),
                       'y',
                      ('z', int, field(default=5))],
                     namespace={'add_one': lambda self: self.x + 1})
  ```

  는 다음과 동등합니다:

  ```python
  @dataclass
  class C:
      x: int
      y: 'typing.Any'
      z: int = 5

      def add_one(self):
          return self.x + 1
  ```

  버전 3.14에 추가: *decorator* 매개 변수가 추가되었습니다.

**dataclasses.replace(*obj*, */*, *changes*)**
  *obj* 와 같은 형의 새 객체를 만드는데, 필드를 *changes* 의 값들로 대체합니다. *obj* 가 데이터 클래스가 아니라면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError") 를 발생시킵니다. *changes* 의 키가 주어진 데이터 클래스의 필드 이름이 아니면, `TypeError` 를 발생시킵니다.

  새로 반환된 객체는 데이터 클래스의 [`__init__()`](../reference/datamodel.md#object.__init__ "object.__init__") 메서드를 호출하여 생성됩니다. 이렇게 함으로써 (있는 경우) [`__post_init__()`](#dataclasses.__post_init__ "dataclasses.__post_init__") 의 호출을 보장합니다.

  기본값을 가지지 않는 초기화 전용 변수가 존재한다면, `replace()` 호출에 반드시 지정해서 `__init__()` 와 [`__post_init__()`](#dataclasses.__post_init__ "dataclasses.__post_init__") 에 전달 될 수 있도록 해야 합니다.

  *changes* 가 `init=False` 를 갖는 것으로 정의된 필드를 포함하는 것은 에러입니다. 이 경우 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError") 가 발생합니다.

  `replace()`를 호출하는 동안 `init=False` 필드가 어떻게 작동하는지 미리 경고합니다. 그것들은 소스 객체로부터 복사되는 것이 아니라, (초기화되기는 한다면) [`__post_init__()`](#dataclasses.__post_init__ "dataclasses.__post_init__") 에서 초기화됩니다. `init=False` 필드는 거의 사용되지 않으리라고 예상합니다. 사용된다면, 대체 클래스 생성자를 사용하거나, 인스턴스 복사를 처리하는 사용자 정의 `replace()` (또는 비슷하게 이름 지어진) 메서드를 사용하는 것이 좋을 것입니다.

  데이터 클래스 인스턴스는 제네릭 함수 [`copy.replace()`](copy.md#copy.replace "copy.replace")에서도 지원됩니다.

**dataclasses.is_dataclass(*obj*)**
  매개 변수가 데이터 클래스(데이터 클래스의 서브 클래스를 포함하지만, [제네릭 에일리어스](../builtins/stdtypes.md#types-genericalias)는 포함하지 않습니다)이거나 그 인스턴스이면 `True`를 반환하고, 그렇지 않으면 `False`를 반환합니다.

  (데이터 클래스 자체가 아니라) 데이터 클래스의 인스턴스인지 알아야 한다면 `not isinstance(obj, type)` 검사를 추가하십시오:

  ```python
  def is_dataclass_instance(obj):
      return is_dataclass(obj) and not isinstance(obj, type)
  ```

**dataclasses.MISSING**
  default나 *default_factory*가 누락되었음을 나타내는 [`sentinel`](../builtins/functions.md#sentinel "sentinel") 객체.

  버전 3.15에서 변경: `MISSING`은 이제 [`sentinel`](../builtins/functions.md#sentinel "sentinel") 객체입니다.

**dataclasses.KW_ONLY**
  형 어노테이션으로 사용되는 [`sentinel`](../builtins/functions.md#sentinel "sentinel") 객체. 형이 `KW_ONLY`인 의사 필드 뒤의 모든 필드는 키워드 전용 필드로 표시됩니다. 그 외에는 `KW_ONLY` 형의 의사 필드가 완전히 무시된다는 점에 유의하세요. 여기에는 그러한 필드의 이름도 포함됩니다. 관례상, `KW_ONLY` 필드에는 `_` 이름이 사용됩니다. 키워드 전용 필드는 클래스가 인스턴스화될 때 키워드로 지정해야 하는 [`__init__()`](../reference/datamodel.md#object.__init__ "object.__init__") 매개 변수를 나타냅니다.

  이 예에서, 필드 `y`와 `z`는 키워드 전용 필드로 표시됩니다:

  ```python
  @dataclass
  class Point:
      x: float
      _: KW_ONLY
      y: float
      z: float

  p = Point(0, y=1.5, z=2.0)
  ```

  단일 데이터 클래스에서, 형이 `KW_ONLY`인 필드를 두 개 이상 지정하는 것은 에러입니다.

  버전 3.10에 추가.

  버전 3.15에서 변경: `KW_ONLY`는 이제 [`sentinel`](../builtins/functions.md#sentinel "sentinel") 객체입니다.

**exception dataclasses.FrozenInstanceError**
  `frozen=True` 로 정의된 데이터 클래스에서 묵시적으로 정의된 [`__setattr__()`](../reference/datamodel.md#object.__setattr__ "object.__setattr__") 또는 [`__delattr__()`](../reference/datamodel.md#object.__delattr__ "object.__delattr__") 이 호출 될 때 발생합니다. [`AttributeError`](../builtins/exceptions.md#AttributeError "AttributeError")의 서브 클래스입니다.

## 초기화 후처리

**dataclasses.__post_init__()**
  클래스에 정의된 경우, 생성된 [`__init__()`](../reference/datamodel.md#object.__init__ "object.__init__")에 의해 호출되며, 일반적으로 `self.__post_init__()` 형태로 호출됩니다. 그러나, `InitVar` 필드가 정의되어 있으면, 클래스에 정의된 순서대로 `__post_init__()` 로 전달됩니다. `__init__()` 메서드가 생성되지 않으면, `__post_init__()` 가 자동으로 호출되지 않습니다.

  다른 용도 중에서도, 하나나 그 이상의 다른 필드에 의존하는 필드 값을 초기화하는데 사용할 수 있습니다. 예를 들면:

  ```python
  @dataclass
  class C:
      a: float
      b: float
      c: float = field(init=False)

      def __post_init__(self):
          self.c = self.a + self.b
  ```

[`@dataclass`](#dataclasses.dataclass "dataclasses.dataclass")가 생성한 [`__init__()`](../reference/datamodel.md#object.__init__ "object.__init__") 메서드는 베이스 클래스 `__init__()` 메서드를 호출하지 않습니다. 베이스 클래스에 호출해야 하는 `__init__()` 메서드가 있으면, [`__post_init__()`](#dataclasses.__post_init__ "dataclasses.__post_init__") 메서드에서 이 메서드를 호출하는 것이 일반적입니다:

```python
class Rectangle:
    def __init__(self, height, width):
        self.height = height
        self.width = width

@dataclass
class Square(Rectangle):
    side: float

    def __post_init__(self):
        super().__init__(self.side, self.side)
```

그러나, 일반적으로 데이터 클래스가 생성한 `__init__()` 메서드는 호출할 필요가 없음에 유의하세요. 파생된 데이터 클래스가 자체가 데이터 클래스인 모든 베이스 클래스의 모든 필드를 초기화하기 때문입니다.

매개변수를 `__post_init__()` 에 전달하는 방법은 초기화 전용 변수에 대한 아래 섹션을 참조하십시오. 또한 [`replace()`](#dataclasses.replace "dataclasses.replace") 가 `init=False` 필드를 처리하는 방식에 관한 경고를 보십시오.

## 클래스 변수

[`@dataclass`](#dataclasses.dataclass "dataclasses.dataclass")가 실제로 필드의 형을 검사하는 몇 안 되는 곳 중 하나는 필드가 [**PEP 526**](https://peps.python.org/pep-0526/)에 정의된 클래스 변수인지 판단하는 것입니다. 필드의 형이 [`typing.ClassVar`](typing.md#typing.ClassVar "typing.ClassVar")인지 확인하여 이를 수행합니다. 필드가 `ClassVar`이면, 필드로 고려되지 않고 데이터 클래스 메커니즘에서 무시됩니다. 이러한 `ClassVar` 의사 필드는 모듈 수준 [`fields()`](#dataclasses.fields "dataclasses.fields") 함수에서 반환되지 않습니다.

## 초기화 전용 변수

[`@dataclass`](#dataclasses.dataclass "dataclasses.dataclass")가 형 어노테이션을 검사하는 또 다른 곳은 필드가 초기화 전용 변수인지 판단하는 것입니다. 필드의 형이 [`InitVar`](#dataclasses.InitVar "dataclasses.InitVar") 형인지 확인하여 이를 수행합니다. 필드가 `InitVar`이면, 초기화 전용 필드라고 하는 의사 필드로 간주합니다. 진정한 필드가 아니므로, 모듈 수준 [`fields()`](#dataclasses.fields "dataclasses.fields") 함수에서 반환되지 않습니다. 초기화 전용 필드는 생성된 [`__init__()`](../reference/datamodel.md#object.__init__ "object.__init__") 메서드에 매개 변수로 추가되며, 선택적 [`__post_init__()`](#dataclasses.__post_init__ "dataclasses.__post_init__") 메서드에 전달됩니다. 그 외에는 데이터 클래스에서 사용되지 않습니다.

예를 들어, 클래스를 만들 때 값이 제공되지 않으면, 필드가 데이터베이스로부터 초기화된다고 가정합시다:

```python
@dataclass
class C:
    i: int
    j: int | None = None
    database: InitVar[DatabaseType | None] = None

    def __post_init__(self, database):
        if self.j is None and database is not None:
            self.j = database.lookup('j')

c = C(10, database=my_database)
```

이 경우, [`fields()`](#dataclasses.fields "dataclasses.fields") 는 `i` 와 `j` 를 위한 [`Field`](#dataclasses.Field "dataclasses.Field") 객체를 반환하지만, `database` 는 반환하지 않습니다.

## 고정 인스턴스

진정한 불변 파이썬 객체를 만드는 것은 불가능합니다. 그러나, [`@dataclass`](#dataclasses.dataclass "dataclasses.dataclass") 데코레이터에 `frozen=True`를 전달하여 불변성을 흉내 낼 수 있습니다. 이 경우, 데이터 클래스는 [`__setattr__()`](../reference/datamodel.md#object.__setattr__ "object.__setattr__")과 [`__delattr__()`](../reference/datamodel.md#object.__delattr__ "object.__delattr__") 메서드를 클래스에 추가합니다. 이 메서드들은 호출될 때 [`FrozenInstanceError`](#dataclasses.FrozenInstanceError "dataclasses.FrozenInstanceError")를 발생시킵니다.

`frozen=True` 를 사용할 때 약간의 성능 저하가 있습니다: [`__init__()`](../reference/datamodel.md#object.__init__ "object.__init__") 는 필드를 초기화하는데 간단한 대입을 사용할 수 없고, `object.__setattr__()` 을 사용해야 합니다.

## 계승

[`@dataclass`](#dataclasses.dataclass "dataclasses.dataclass") 데코레이터가 데이터 클래스를 만들 때, 클래스의 모든 베이스 클래스를 MRO의 역순(즉, [`object`](../builtins/functions.md#object "object")에서 시작합니다)으로 살펴보고, 발견한 각 데이터 클래스에 대해 그 베이스 클래스의 필드를 필드의 순서 있는 매핑에 추가합니다. 모든 베이스 클래스 필드가 추가된 후에, 자체 필드를 순서 있는 매핑에 추가합니다. 생성된 모든 메서드는 이 결합하고 계산된 필드의 순서 있는 매핑을 사용합니다. 필드가 삽입 순서로 되어 있으므로, 파생 클래스는 베이스 클래스를 재정의합니다. 예:

```python
@dataclass
class Base:
    x: Any = 15.0
    y: int = 0

@dataclass
class C(Base):
    z: int = 10
    x: int = 15
```

필드의 최종 목록은 순서대로 `x`, `y`, `z` 입니다. `x` 의 최종 형은 클래스 `C` 에서 지정된 [`int`](../builtins/functions.md#int "int") 입니다.

생성된 `C` 의 [`__init__()`](../reference/datamodel.md#object.__init__ "object.__init__") 메서드는 이렇게 됩니다:

```python
def __init__(self, x: int = 15, y: int = 0, z: int = 10):
```

## `__init__()`에서 키워드 전용 매개 변수의 재정렬

[`__init__()`](../reference/datamodel.md#object.__init__ "object.__init__")에 필요한 매개 변수가 계산된 후에, 모든 키워드 전용 매개 변수는 모든 일반 (키워드 전용이 아닌) 매개 변수 뒤로 이동합니다. 이는 파이썬에서 키워드 전용 매개 변수가 구현된 방식의 요구 사항입니다: 키워드 전용이 아닌 매개 변수 뒤에 와야 합니다.

이 예에서, `Base.y`, `Base.w`, `D.t`는 키워드 전용 필드이고, `Base.x`와 `D.z`는 일반 필드입니다:

```python
@dataclass
class Base:
    x: Any = 15.0
    _: KW_ONLY
    y: int = 0
    w: int = 1

@dataclass
class D(Base):
    z: int = 10
    t: int = field(kw_only=True, default=0)
```

생성된 `D` 의 `__init__()` 메서드는 이렇게 됩니다:

```python
def __init__(self, x: Any = 15.0, z: int = 10, *, y: int = 0, w: int = 1, t: int = 0):
```

매개 변수가 필드 목록에 나타나는 순서에서 재정렬되었음에 유의하세요: 일반 필드에서 파생된 매개 변수 뒤에 키워드 전용 필드에서 파생된 매개 변수가 옵니다.

키워드 전용 매개 변수의 상대적 순서는 재정렬된 `__init__()` 매개 변수 목록에서 유지됩니다.

## 기본 팩토리 함수

[`field()`](#dataclasses.field "dataclasses.field") 가 *default_factory* 를 지정하면, 필드의 기본값이 필요할 때 인자 없이 호출됩니다. 예를 들어, 리스트의 새 인스턴스를 만들려면, 이렇게 하세요:

```python
mylist: list = field(default_factory=list)
```

필드가 (`init=False` 를 사용해서) [`__init__()`](../reference/datamodel.md#object.__init__ "object.__init__") 에서 제외되고, 그 필드가 *default_factory* 를 지정하면, 생성된 `__init__()` 함수는 항상 기본 팩토리 함수를 호출합니다. 이는 필드에 초기화 값을 제공할 수 있는 다른 방법이 없기 때문입니다.

## 가변 기본값

파이썬은 기본 멤버 변숫값을 클래스 어트리뷰트에 저장합니다. 데이터 클래스를 사용하지 않는 이 예제를 생각해보세요:

```python
class C:
    x = []
    def add(self, element):
        self.x.append(element)

o1 = C()
o2 = C()
o1.add(1)
o2.add(2)
assert o1.x == [1, 2]
assert o1.x is o2.x
```

클래스 `C` 의 두 인스턴스는 예상대로 같은 클래스 변수 `x` 를 공유합니다.

데이터 클래스를 사용해서, *만약* 이 코드가 올바르다면:

```python
@dataclass
class D:
    x: list = []      # 이 코드는 ValueError 를 발생시킵니다
    def add(self, element):
        self.x.append(element)
```

비슷한 코드를 생성합니다:

```python
class D:
    x = []
    def __init__(self, x=x):
        self.x = x
    def add(self, element):
        self.x.append(element)

assert D().x is D().x
```

이는 클래스 `C`를 사용하는 원래 예와 같은 문제가 있습니다. 즉, 클래스 인스턴스를 만들 때 `x`에 대한 값을 지정하지 않는 클래스 `D`의 두 인스턴스는 `x`의 같은 사본을 공유합니다. 데이터 클래스는 단지 일반적인 파이썬 클래스 생성을 사용하므로 이 동작도 공유합니다. 데이터 클래스가 이 조건을 감지하는 일반적인 방법은 없습니다. 대신, [`@dataclass`](#dataclasses.dataclass "dataclasses.dataclass") 데코레이터는 해시 불가능한 기본 매개 변수를 감지하면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다. 값이 해시 불가능하면 가변이라고 가정합니다. 이는 부분적인 해결책이지만, 많은 일반적인 에러로부터 보호해 줍니다.

기본 팩토리 함수를 사용하면 필드의 기본값으로 가변형의 새 인스턴스를 만들 수 있습니다:

```python
@dataclass
class D:
    x: list = field(default_factory=list)

assert D().x is not D().x
```

버전 3.11에서 변경: [`list`](../builtins/stdtypes.md#list "list"), [`dict`](../builtins/stdtypes.md#dict "dict") 또는 [`set`](../builtins/stdtypes.md#set "set") 형의 객체를 찾아 금지하는 대신, 이제 해시 불가능한 객체가 기본값으로 허용되지 않습니다. 해시 불가능성은 가변성을 근사하는 데 사용됩니다.

## 디스크립터형 필드

기본값으로 [디스크립터 객체](../reference/datamodel.md#descriptors)가 대입된 필드에는 다음과 같은 특수한 동작이 있습니다:

- 데이터 클래스의 [`__init__()`](../reference/datamodel.md#object.__init__ "object.__init__") 메서드에 전달된 필드의 값은 디스크립터 객체를 덮어쓰는 대신 디스크립터의 [`__set__()`](../reference/datamodel.md#object.__set__ "object.__set__") 메서드에 전달됩니다.
- 마찬가지로, 필드를 가져오거나 설정할 때, 디스크립터 객체를 반환하거나 덮어쓰는 대신 디스크립터의 [`__get__()`](../reference/datamodel.md#object.__get__ "object.__get__")이나 `__set__()` 메서드가 호출됩니다.
- 필드에 기본값이 있는지 판단하기 위해, [`@dataclass`](#dataclasses.dataclass "dataclasses.dataclass")는 클래스 액세스 형식 `descriptor.__get__(obj=None, type=cls)`를 사용하여 디스크립터의 `__get__()` 메서드를 호출합니다. 이 경우 디스크립터가 값을 반환하면, 필드의 기본값으로 사용됩니다. 반면에, 이 상황에서 디스크립터가 [`AttributeError`](../builtins/exceptions.md#AttributeError "AttributeError")를 발생시키면, 필드에 기본값이 제공되지 않습니다.

```python
class IntConversionDescriptor:
    def __init__(self, *, default):
        self._default = default

    def __set_name__(self, owner, name):
        self._name = "_" + name

    def __get__(self, obj, type):
        if obj is None:
            return self._default

        return getattr(obj, self._name, self._default)

    def __set__(self, obj, value):
        setattr(obj, self._name, int(value))

@dataclass
class InventoryItem:
    quantity_on_hand: IntConversionDescriptor = IntConversionDescriptor(default=100)

i = InventoryItem()
print(i.quantity_on_hand)   # 100
i.quantity_on_hand = 2.5    # __set__ 을 2.5 로 호출합니다
print(i.quantity_on_hand)   # 2
```

필드가 디스크립터 형으로 어노테이트 되었지만 기본값으로 디스크립터 객체가 대입되지 않으면, 필드는 일반 필드처럼 작동함에 유의하세요.
