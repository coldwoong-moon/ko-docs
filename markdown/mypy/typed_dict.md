<!-- 원문: https://mypy.readthedocs.io/en/stable/typed_dict.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# TypedDict

Python 프로그램은 객체를 나타내기 위해 문자열 키를 가진 딕셔너리를 자주 사용합니다. `TypedDict`를 사용하면 `{'id': 1, 'items': ['x']}`처럼 고정된 스키마를 가진 객체를 나타내는 딕셔너리에 정밀한 타입을 부여할 수 있습니다.

전형적인 예는 다음과 같습니다.

```python
movie = {'name': 'Blade Runner', 'year': 1982}
```

고정된 문자열 키 집합(위의 `'name'`과 `'year'`)만 예상되며, 각 키는 독립적인 값 타입을 가집니다(위에서 `'name'`은 `str`, `'year'`는 `int`). 앞서 살펴본 `dict[K, V]` 타입은 모든 값의 타입이 같고 임의의 키를 지원하는 균일한 딕셔너리 타입을 선언합니다. 이는 위의 `movie`에 분명히 잘 맞지 않습니다. 대신 각 딕셔너리 값의 타입이 키에 따라 달라지는 `movie` 같은 객체에는 `TypedDict`로 정밀한 타입을 부여할 수 있습니다.

```python
from typing import TypedDict

Movie = TypedDict('Movie', {'name': str, 'year': int})

movie: Movie = {'name': 'Blade Runner', 'year': 1982}
```

`Movie`는 두 항목 `'name'`(`str` 타입)과 `'year'`(`int` 타입)를 가진 `TypedDict` 타입입니다. `movie` 변수에 명시적 타입 어노테이션을 사용했다는 점에 유의하세요. 이 타입 어노테이션은 중요합니다. 없으면 mypy가 `movie`에 대해 일반적이고 균일한 [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)") 타입을 추론하려고 하는데, 이는 여기서 원하는 바가 아닙니다.

참고

`TypedDict` 객체를 함수에 인자로 넘길 때는 선언된 인자 타입을 바탕으로 mypy가 원하는 타입을 추론할 수 있으므로 보통 타입 어노테이션이 필요하지 않습니다. 또한 할당 대상이 이미 정의되어 있고 `TypedDict` 타입이라면, mypy는 할당된 값을 [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)")가 아니라 `TypedDict`로 취급합니다.

이제 mypy는 다음을 유효한 것으로 인식합니다.

```python
name = movie['name']  # Okay; type of name is str
year = movie['year']  # Okay; type of year is int
```

Mypy는 유효하지 않은 키를 오류로 탐지합니다.

```python
director = movie['director']  # Error: 'director' is not a valid key
```

Mypy는 런타임에 계산되는 표현식을 키로 사용하는 것도 거부합니다. 유효한 키인지 검증할 수 없기 때문입니다. `TypedDict` 키로는 문자열 리터럴만 사용할 수 있습니다.

`TypedDict` 타입 객체는 생성자로도 사용할 수 있습니다. 런타임에는 일반 [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)") 객체를 반환합니다. `TypedDict`는 새로운 런타임 타입을 정의하지 않습니다.

```python
toy_story = Movie(name='Toy Story', year=1995)
```

이는 `{ ... }`나 `dict(key=value, ...)`로 딕셔너리를 직접 만드는 것과 동등합니다. 생성자 형태는 타입 어노테이션 없이 사용할 수 있고 객체의 타입을 명시적으로 만들어 주므로 편리할 때가 있습니다.

모든 타입과 마찬가지로 `TypedDict`는 임의로 복잡한 타입을 만드는 구성 요소로 사용할 수 있습니다. 예를 들어 중첩된 `TypedDict`나 `TypedDict` 항목을 담은 컨테이너를 정의할 수 있습니다. 대부분의 다른 타입과 달리 mypy는 `TypedDict`에 구조적 호환성 검사(또는 구조적 서브타이핑)를 사용합니다. 항목 타입이 호환된다면, 추가 항목이 있는 `TypedDict` 객체는 더 좁은 `TypedDict`와 호환될(즉, 그 서브타입일) 수 있습니다(아래에서 설명하듯이 *전체성(totality)*과 *닫기(closing)*도 서브타이핑에 영향을 줍니다).

`TypedDict` 객체는 일반 `dict[...]` 타입의 서브타입이 아닙니다(그 반대도 마찬가지입니다). `TypedDict`와 달리 [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)")에서는 임의의 키를 추가하고 제거할 수 있기 때문입니다. 그러나 모든 `TypedDict` 객체는 `Mapping[str, object]`의 서브타입입니다(즉, 호환됩니다). [`Mapping`](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)")은 딕셔너리 항목에 대한 읽기 전용 접근만 제공하기 때문입니다.

```python
def print_typed_dict(obj: Mapping[str, object]) -> None:
    for key, value in obj.items():
        print(f'{key}: {value}')

print_typed_dict(Movie(name='Toy Story', year=1995))  # OK
```

참고

표준 라이브러리 [`typing`](../python/library/typing.md#module-typing "(in Python v3.15)") 모듈에서 `TypedDict`를 사용할 수 있는 Python 3.8 이상이 아니라면, `TypedDict`를 사용하기 위해 pip로 `typing_extensions`를 설치해야 합니다.

```text
python3 -m pip install --upgrade typing-extensions
```

## 전체성

기본적으로 mypy는 `TypedDict` 객체에 지정된 모든 키가 있도록 보장합니다. 다음은 오류로 표시됩니다.

```python
# Error: 'year' missing
toy_story: Movie = {'name': 'Toy Story'}
```

때로는 `TypedDict` 객체를 만들 때 일부 키를 빠뜨릴 수 있게 하고 싶을 수 있습니다. `TypedDict(...)`에 `total=False` 인자를 제공하면 됩니다.

```python
GuiOptions = TypedDict(
    'GuiOptions', {'language': str, 'color': str}, total=False)
options: GuiOptions = {}  # Okay
options['language'] = 'en'
```

`[]`를 사용한 인덱싱은 런타임에 실패할 수 있으므로, 부분적인(전체적이지 않은) `TypedDict`의 항목에 접근하려면 [`get()`](../python/builtins/stdtypes.md#dict.get "(in Python v3.15)")을 사용해야 할 수 있습니다. 그러나 mypy는 부분적인 `TypedDict`에도 `[]`를 사용할 수 있게 합니다. 다만 [`KeyError`](../python/builtins/exceptions.md#KeyError "(in Python v3.15)")가 발생할 수 있으므로 주의해야 합니다. 모든 곳에서 [`get()`](../python/builtins/stdtypes.md#dict.get "(in Python v3.15)")을 요구하면 너무 번거로울 것입니다. (전체적인 `TypedDict`에도 [`get()`](../python/builtins/stdtypes.md#dict.get "(in Python v3.15)")을 자유롭게 사용할 수 있습니다.)

필수가 아닌 키는 오류 메시지에서 `?`와 함께 표시됩니다.

```python
# Revealed type is "TypedDict('GuiOptions', {'language'?: builtins.str,
#                                            'color'?: builtins.str})"
reveal_type(options)
```

전체성은 구조적 호환성에도 영향을 줍니다. 전체적인 `TypedDict`가 필요한 곳에 부분적인 것을 사용할 수 없습니다. 또한 부분적인 `TypedDict`가 필요한 곳에 전체적인 것도 유효하지 않습니다.

## 지원되는 연산

`TypedDict` 객체는 딕셔너리 연산과 메서드의 일부를 지원합니다. 대부분의 메서드를 호출할 때는 키로 문자열 리터럴을 사용해야 합니다. 그러지 않으면 mypy가 키가 유효한지 검사할 수 없습니다. 지원되는 연산 목록은 다음과 같습니다.

- [`Mapping`](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)")에 포함된 모든 것:

  - `d[key]`
  - `key in d`
  - `len(d)`
  - `for key in d`(이터레이션)
  - [`d.get(key[, default])`](../python/builtins/stdtypes.md#dict.get "(in Python v3.15)")
  - [`d.keys()`](../python/builtins/stdtypes.md#dict.keys "(in Python v3.15)")
  - [`d.values()`](../python/builtins/stdtypes.md#dict.values "(in Python v3.15)")
  - [`d.items()`](../python/builtins/stdtypes.md#dict.items "(in Python v3.15)")
- [`d.copy()`](../python/builtins/stdtypes.md#dict.copy "(in Python v3.15)")
- [`d.setdefault(key, default)`](../python/builtins/stdtypes.md#dict.setdefault "(in Python v3.15)")
- [`d1.update(d2)`](../python/builtins/stdtypes.md#dict.update "(in Python v3.15)")
- [`d.pop(key[, default])`](../python/builtins/stdtypes.md#dict.pop "(in Python v3.15)")(부분적인 `TypedDict`만)
- `del d[key]`(부분적인 `TypedDict`만)

참고

[`clear()`](../python/builtins/stdtypes.md#dict.clear "(in Python v3.15)")와 [`popitem()`](../python/builtins/stdtypes.md#dict.popitem "(in Python v3.15)")은 안전하지 않으므로 지원하지 않습니다. 구조적 서브타이핑 때문에 mypy에 보이지 않는 필수 `TypedDict` 항목을 삭제할 수 있기 때문입니다.

## 클래스 기반 구문

Python 3.6 이상에서는 `TypedDict`를 정의하는 클래스 기반의 대체 구문을 지원합니다.

```python
from typing import TypedDict  # "from typing_extensions" in Python 3.7 and earlier

class Movie(TypedDict):
    name: str
    year: int
```

위 정의는 원래의 `Movie` 정의와 동등합니다. 실제로 진짜 클래스를 정의하는 것은 아닙니다. 이 구문은 일종의 상속도 지원합니다. 즉, 서브클래스에서 추가 항목을 정의할 수 있습니다. 그러나 이는 주로 표기상의 지름길입니다. mypy는 `TypedDict`에 구조적 호환성을 사용하므로 호환성을 위해 상속이 필요하지는 않습니다. 다음은 상속의 예입니다.

```python
class Movie(TypedDict):
    name: str
    year: int

class BookBasedMovie(Movie):
    based_on: str
```

이제 `BookBasedMovie`에는 `name`, `year`, `based_on` 키가 있습니다.

## 필수 항목과 필수가 아닌 항목 섞기

상속을 사용하면 여러 `TypedDict` 타입에서 재사용할 수 있을 뿐 아니라, 단일 `TypedDict`에 필수 항목과 필수가 아닌 항목(`total=False` 사용)을 섞을 수도 있습니다. 예는 다음과 같습니다.

```python
class MovieBase(TypedDict):
    name: str
    year: int

class Movie(MovieBase, total=False):
    based_on: str
```

이제 `Movie`에는 필수 키 `name`과 `year`가 있으며, `based_on`은 객체를 만들 때 생략할 수 있습니다. 위의 `Movie`처럼 필수 키와 필수가 아닌 키가 섞인 `TypedDict`는, 다른 `TypedDict`의 모든 필수 키가 첫 번째 `TypedDict`에서도 필수 키이고 다른 `TypedDict`의 필수가 아닌 모든 키가 첫 번째 `TypedDict`에서도 필수가 아닌 키일 때만 그 다른 `TypedDict`와 호환됩니다.

## 읽기 전용 항목

Python 3.13에서 도입된 `typing.ReadOnly`나 `typing_extensions.ReadOnly`를 사용하여 TypedDict 항목을 읽기 전용으로 표시할 수 있습니다([**PEP 705**](https://peps.python.org/pep-0705/)).

```python
from typing import TypedDict

# Or "from typing ..." on Python 3.13+
from typing_extensions import ReadOnly

class Movie(TypedDict):
    name: ReadOnly[str]
    num_watched: int

m: Movie = {"name": "Jaws", "num_watched": 1}
m["name"] = "The Godfather"  # Error: "name" is read-only
m["num_watched"] += 1  # OK
```

가변 항목이 있는 TypedDict는 대응하는 항목이 읽기 전용인 TypedDict에 할당할 수 있으며, 항목의 타입은 [공변적으로](generics.md#variance-of-generics) 달라질 수 있습니다.

```python
class Entry(TypedDict):
    name: ReadOnly[str | None]
    year: ReadOnly[int]

class Movie(TypedDict):
    name: str
    year: int

def process_entry(i: Entry) -> None: ...

m: Movie = {"name": "Jaws", "year": 1975}
process_entry(m)  # OK
```

읽기 전용 항목을 호환되는 서브타입으로 재정의하거나, 읽기 전용 항목을 가변으로 만들거나, 정의가 호환되는 여러 부모를 상속할 수 있습니다.

```python
from collections.abc import Collection, Sequence

class Competition(TypedDict):
    hosts: ReadOnly[Collection[str]]
    entries: ReadOnly[Sequence[Entry]]

class MovieShow(TypedDict):
    entries: list[Movie]

class Oscars(Competition, MovieShow):
    hosts: set[str]
```

`hosts`를 가변 `set[str]` 항목으로 정의하는 것은 `Competition`의 읽기 전용 `Collection[str]` 정의와 호환되므로 작동합니다. `entries`는 `MovieShow` 타입에서 가져온 `list[Movie]` 타입이 됩니다. 이것이 읽기 전용이 아닌 유일한 정의이고 `Competition`의 정의와 호환되기 때문입니다.

항목이 슈퍼타입에서만 정의되고 항상 읽기 전용이면, mypy는 상속 순서에서 첫 번째 부모의 정의를 사용하고, 다른 부모의 정의가 호환되지 않으면 오류를 냅니다.

```python
class NameIds(TypedDict):
    ids: ReadOnly[Collection[str]]

class OrderedIds(TypedDict):
    ids: ReadOnly[Sequence[int | str]]

class OrderedNameIds(NameIds, OrderedIds):
    pass  # Error! Parent definitions incompatible
```

이 예제에서 `ids`의 정의는 `NameIds`에서 가져오는데, 이는 `OrderedIds`의 정의와 호환되지 않습니다. 부모의 순서를 바꾸어도 문제가 해결되지 않습니다. 대신 호환되는 정의를 명시적으로 작성해야 합니다.

```python
class OrderedNameIds(NameIds, OrderedIds):
    ids: ReadOnly[Sequence[str]]
```

## 닫기

Python 3.15에서 `TypedDict`에 도입된 `closed` 키워드(이전 버전에서는 `typing_extensions.TypedDict`로 사용 가능)를 사용하면 구조적 서브타입이 타입에 추가 키를 더하는 것을 막을 수 있습니다([**PEP 728**](https://peps.python.org/pep-0728/)).

```python
HasName = TypedDict("HasName", {"name": str})
HasOnlyName = TypedDict("HasOnlyName", {"name": str}, closed=True)
Movie = TypedDict("Movie", {"name": str, "year": int})

movie: Movie = {"name": "Nimona", "year": 2023}
has_name: HasName = movie  # OK: type is open
has_only_name: HasOnlyName = movie  # Error: type is closed
```

이를 통해 타입 검사기는 알 수 없는 키가 있을 가능성 때문에 그러지 않으면 안전하지 않았을 특정 연산이 안전하다고 판단할 수 있습니다.

`closed` 키워드는 클래스 기반 구문에서도 사용할 수 있습니다.

```python
class HasOnlyName(TypedDict, closed=True):
    name: str
```

## TypedDict의 유니언

TypedDict는 런타임에 사실 일반 dict일 뿐이므로, 일반 객체에서 하듯이 `isinstance` 검사로 TypedDict 유니언의 여러 변형을 구별할 수는 없습니다.

대신 [태그된 유니언 패턴](literal_types.md#tagged-unions)을 사용할 수 있습니다. 문서의 해당 절에 예제와 함께 전체 설명이 있지만, 간단히 말하면 각 TypedDict에 같은 키를 주고 각 값이 고유한 [리터럴 타입](literal_types.md#literal-types)을 갖게 해야 합니다. 그런 다음 그 키를 검사하여 TypedDict를 구별합니다.

또는 키가 하나인 래퍼 딕셔너리로 태그된 유니언을 구현할 수 있습니다.

```python
class Book(TypedDict):
    name: str
    length: int
    ...

class DVD(TypedDict):
    name: str
    length: int
    ...

TaggedBook = TypedDict('TaggedBook', {'book': Book}, closed=True)
TaggedDVD = TypedDict('TaggedDVD', {'dvd': DVD}, closed=True)
type Inventory = TaggedBook | TaggedDVD

def print_length(inventory: Inventory) -> None:
    if "book" in inventory:
        print(inventory["book"]["length"], 'pages')
    else:
        print(inventory["dvd"]["length"], 'minutes')
```

여기서 `if` 가드가 타입을 안전하게 좁힐 수 있으려면 `closed` 키워드가 필요합니다. 이 키워드가 없으면 임의 타입의 `book` 필드를 포함하는 `TaggedDVD`의 구조적 서브타입이 있을 수 있기 때문입니다.

참고

TypedDict에 `@final`을 적용하는 것은 타입 좁히기를 위해 닫힌 것으로 표시하는 레거시 방식입니다. 이 방식은 완전히 구현된 적이 없고 이제 대체되었으며, 앞으로 제거될 수 있습니다.

## 인라인 TypedDict 타입

참고

이것은 실험적인(비표준) 기능입니다. 활성화하려면 `--enable-incomplete-feature=InlineTypedDict`를 사용하세요.

때로는 복잡하게 중첩된 JSON 스키마를 정의하거나, TypedDict를 반환하는 일회성 함수에 어노테이션을 추가하고 싶을 수 있습니다. 그런 경우 인라인 TypedDict 구문을 사용하면 편리할 수 있습니다. 예를 들면 다음과 같습니다.

```python
def test_values() -> {"width": int, "description": str}:
    return {"width": 42, "description": "test"}

class Response(TypedDict):
    status: int
    msg: str
    # Using inline syntax here avoids defining two additional TypedDicts.
    content: {"items": list[{"key": str, "value": str}]}
```

인라인 TypedDict는 타입 별칭의 대상으로도 사용할 수 있지만, 일반 변수와의 모호성 때문에 (더 새로운) 명시적 타입 별칭 형태에서만 허용됩니다.

```python
from typing import TypeAlias

X = {"a": int, "b": int}  # creates a variable with type dict[str, type[int]]
Y: TypeAlias = {"a": int, "b": int}  # creates a type alias
type Z = {"a": int, "b": int}  # same as above (Python 3.12+ only)
```

또한 런타임 타입 검사와 호환되지 않으므로, 유니언 타입에서는 인라인 구문을 사용하지 *않기*를 강력히 권장합니다.
