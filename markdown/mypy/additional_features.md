<!-- 원문: https://mypy.readthedocs.io/en/stable/additional_features.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 추가 기능

이 절에서는 앞의 어느 절에도 자연스럽게 들어맞지 않는 여러 기능을 설명합니다.

## 데이터 클래스

[`dataclasses`](../python/library/dataclasses.md#module-dataclasses "(in Python v3.15)") 모듈을 사용하면 상용구 코드 없이 간단한 클래스를 정의하고 사용자 정의할 수 있습니다. [`@dataclasses.dataclass`](../python/library/dataclasses.md#dataclasses.dataclass "(in Python v3.15)") 데코레이터를 사용하여 정의합니다.

```python
from dataclasses import dataclass, field

@dataclass
class Application:
    name: str
    plugins: list[str] = field(default_factory=list)

test = Application("Testing...")  # OK
bad = Application("Testing...", "with plugin")  # Error: list[str] expected
```

Mypy는 데이터 클래스를 정의할 때 사용한 플래그에 따라 특수 메서드([`__lt__`](../python/reference/datamodel.md#object.__lt__ "(in Python v3.15)") 등)를 탐지합니다. 예를 들면 다음과 같습니다.

```python
from dataclasses import dataclass

@dataclass(order=True)
class OrderedPoint:
    x: int
    y: int

@dataclass(order=False)
class UnorderedPoint:
    x: int
    y: int

OrderedPoint(1, 2) < OrderedPoint(3, 4)  # OK
UnorderedPoint(1, 2) < UnorderedPoint(3, 4)  # Error: Unsupported operand types
```

데이터 클래스는 제네릭일 수 있으며, 일반 클래스를 사용하는 다른 모든 방식으로 사용할 수 있습니다(Python 3.12 구문).

```python
from dataclasses import dataclass

@dataclass
class BoxedData[T]:
    data: T
    label: str

def unbox[T](bd: BoxedData[T]) -> T:
    ...

val = unbox(BoxedData(42, "<important>"))  # OK, inferred type is int
```

자세한 내용은 [공식 문서](../python/library/dataclasses.md "(in Python v3.15)")와 [**PEP 557**](https://peps.python.org/pep-0557/)을 참고하세요.

### 주의 사항/알려진 문제

[`asdict()`](../python/library/dataclasses.md#dataclasses.asdict "(in Python v3.15)") 같은 [`dataclasses`](../python/library/dataclasses.md#module-dataclasses "(in Python v3.15)") 모듈의 일부 함수는 타입이 부정확합니다(지나치게 허용적입니다). 이는 앞으로의 릴리스에서 수정될 예정입니다.

Mypy는 아직 [`dataclasses.dataclass`](../python/library/dataclasses.md#dataclasses.dataclass "(in Python v3.15)")의 별칭을 인식하지 못하며, 동적으로 계산되는 데코레이터는 아마 앞으로도 인식하지 못할 것입니다. 다음 예제는 작동하지 **않습니다**.

```python
from dataclasses import dataclass

dataclass_alias = dataclass
def dataclass_wrapper(cls):
  return dataclass(cls)

@dataclass_alias
class AliasDecorated:
  """
  Mypy doesn't recognize this as a dataclass because it is decorated by an
  alias of `dataclass` rather than by `dataclass` itself.
  """
  attribute: int

AliasDecorated(attribute=1) # error: Unexpected keyword argument
```

Mypy가 [`dataclasses.dataclass`](../python/library/dataclasses.md#dataclasses.dataclass "(in Python v3.15)")의 래퍼를 데이터 클래스 데코레이터로 인식하게 하려면 [`dataclass_transform()`](../python/library/typing.md#typing.dataclass_transform "(in Python v3.15)") 데코레이터를 사용하는 것을 고려하세요(예제는 Python 3.12 구문을 사용합니다).

```python
from dataclasses import dataclass, Field
from typing import dataclass_transform

@dataclass_transform(field_specifiers=(Field,))
def my_dataclass[T](cls: type[T]) -> type[T]:
    ...
    return dataclass(cls)
```

## 데이터 클래스 변환

Mypy는 [PEP 681](https://www.python.org/dev/peps/pep-0681/#the-dataclass-transform-decorator) 에 기술된 [`dataclass_transform()`](../python/library/typing.md#typing.dataclass_transform "(in Python v3.15)") 데코레이터를 지원합니다.

참고

실용적인 이유로 mypy는 그런 클래스에 내부 어트리뷰트 `__dataclass_fields__`가 있다고 가정하고(런타임에는 없을 수 있더라도), [`dataclasses.is_dataclass()`](../python/library/dataclasses.md#dataclasses.is_dataclass "(in Python v3.15)")와 [`dataclasses.fields()`](../python/library/dataclasses.md#dataclasses.fields "(in Python v3.15)") 같은 함수가 그런 클래스를 데이터 클래스인 것처럼 취급한다고 가정합니다(런타임에는 실패할 수 있더라도).

## attrs 패키지

[attrs](index.md "(attrs에서)")는 상용구 코드를 작성하지 않고 클래스를 정의할 수 있게 해 주는 패키지입니다. Mypy는 이 패키지의 사용을 탐지하고, 발견한 타입 어노테이션을 사용하여 데코레이트된 클래스에 필요한 메서드 정의를 생성합니다. 타입 어노테이션은 다음과 같이 추가할 수 있습니다.

```python
import attrs

@attrs.define
class A:
    one: int
    two: int = 7
    three: int = attrs.field(8)
```

`auto_attribs=False`를 사용한다면 `attrs.field`를 사용해야 합니다.

```python
import attrs

@attrs.define
class A:
    one: int = attrs.field()          # Variable annotation (Python 3.6+)
    two = attrs.field()  # type: int  # Type comment
    three = attrs.field(type=int)     # type= argument
```

Typeshed에는 타입 검사를 쉽게 하기 위한 “선의의 거짓말” 어노테이션이 몇 가지 있습니다. `attrs.field()`와 `attrs.Factory`는 실제로는 객체를 반환하지만, 어노테이션에는 할당될 것으로 예상하는 타입을 반환한다고 되어 있습니다. 덕분에 다음이 작동합니다.

```python
import attrs

@attrs.define
class A:
    one: int = attrs.field(8)
    two: dict[str, str] = attrs.Factory(dict)
    bad: str = attrs.field(16)   # Error: can't assign int to str
```

### 주의 사항/알려진 문제

- attr 클래스와 어트리뷰트의 탐지는 함수 이름으로만 이루어집니다. 따라서 예를 들어 `return attrs.field()`를 하는 자체 도우미 함수가 있다면 mypy는 이를 알아보지 못합니다.
- mypy가 신경 쓰는 모든 불리언 인자는 리터럴 `True` 또는 `False`여야 합니다. 예를 들어 다음은 작동하지 않습니다.

  ```python
  import attrs
  YES = True
  @attrs.define(init=YES)
  class A:
      ...
  ```
- 현재 `converter`는 이름이 있는 함수만 지원합니다. mypy가 다른 것을 발견하면 인자를 이해할 수 없다고 불평하고, [`__init__`](../python/reference/datamodel.md#object.__init__ "(in Python v3.15)")의 타입 어노테이션이 `Any`로 대체됩니다.
- [검증기 데코레이터](https://www.attrs.org/en/stable/examples.html#examples-validators "(attrs에서)")와 [기본값 데코레이터](https://www.attrs.org/en/stable/examples.html#defaults) 는 설정하거나 검증하는 어트리뷰트와 비교하여 타입 검사하지 않습니다.
- 현재 mypy가 추가한 메서드 정의는 기존 메서드 정의를 모두 덮어씁니다.

## 원격 캐시로 mypy 실행 속도 높이기

Mypy는 이전 실행의 결과를 재사용하여 이후 실행의 속도를 높이는 *증분* 방식으로 타입 검사를 수행합니다. 그래도 큰 코드 베이스를 타입 검사한다면 mypy가 원하는 것보다 느릴 때가 있습니다. 예를 들어 이전 mypy 실행의 대상보다 훨씬 더 최근의 커밋을 바탕으로 새 브랜치를 만들면, 소스 파일의 상당 부분이 바뀌었을 수 있으므로 mypy가 거의 모든 파일을 처리해야 할 수 있습니다. 로컬 브랜치를 리베이스한 뒤에도 이런 일이 생길 수 있습니다.

Mypy는 위와 같은 경우에 성능을 높이기 위해 *원격 캐시*를 사용하는 것을 지원합니다. 큰 코드 베이스에서는 원격 캐싱으로 mypy 실행 속도가 10배 이상 빨라질 때도 있습니다.

Mypy에는 이를 설정하는 데 필요한 모든 구성 요소가 포함되어 있지 않습니다. 일반적으로 원격 캐시를 사용하도록 mypy를 설정하려면 지속적 통합(CI) 시스템이나 빌드 시스템과의 간단한 통합 작업을 해야 합니다. 여기서는 속도를 높이려는 mypy 빌드를 위한 CI 시스템이 설정되어 있고, 중앙 git 저장소를 사용한다고 가정합니다. 다른 환경으로 일반화하는 것은 어렵지 않을 것입니다.

필요한 주요 구성 요소는 다음과 같습니다.

- 반영된 모든 커밋의 mypy 캐시 파일을 저장하는 공유 저장소.
- CI 빌드가 실행되는 각 커밋의 mypy 증분 캐시 파일을 공유 저장소에 업로드하는 CI 빌드.
- 개발자가 원격 캐싱을 활성화하여 mypy를 실행할 때 사용하는 mypy 래퍼 스크립트.

아래에서 각 구성 요소를 어느 정도 자세히 설명합니다.

### 캐시 파일을 위한 공유 저장소

CI 빌드에서 mypy 캐시 파일을 업로드하고, 커밋 ID를 기준으로 캐시 파일을 다운로드할 수 있게 하는 저장소가 필요합니다. 간단한 접근법은 (CI 시스템의 기능에 따라) `.mypy_cache` 디렉터리(mypy 캐시 데이터가 들어 있습니다)의 아카이브를 CI 빌드에서 다운로드할 수 있는 *빌드 아티팩트*로 만드는 것입니다. 또는 예를 들어 웹 서버나 S3에 데이터를 업로드할 수도 있습니다.

### 지속적 통합 빌드

CI 빌드는 일반적인 mypy 빌드를 실행하고, 빌드가 만든 `.mypy_cache` 디렉터리가 들어 있는 아카이브를 만듭니다. 마지막으로 캐시를 빌드 아티팩트로 만들거나, mypy 래퍼 스크립트가 접근할 수 있는 저장소에 업로드합니다.

CI 스크립트는 다음과 같이 작동할 수 있습니다.

- mypy를 정상적으로 실행합니다. 그러면 `.mypy_cache` 디렉터리 아래에 캐시 데이터가 생성됩니다.
- `.mypy_cache` 디렉터리로 타르볼을 만듭니다.
- 현재 git master 브랜치의 커밋 ID를 알아냅니다(예: `git rev-parse HEAD` 사용).
- 커밋 ID에서 파생한 이름으로 타르볼을 공유 저장소에 업로드합니다.

### Mypy 래퍼 스크립트

래퍼 스크립트는 개발자가 개발 중에 mypy를 직접 호출하는 대신 로컬에서 mypy를 실행할 때 사용합니다. 래퍼는 먼저 공유 저장소에서 가져온 데이터로 로컬 `.mypy_cache` 디렉터리를 채운 다음 일반적인 증분 빌드를 실행합니다.

래퍼 스크립트에는 로컬 개발 브랜치의 바탕이 되는 가장 최근의 중앙 저장소 커밋(관례상 git의 `origin/master` 브랜치)을 알아내는 로직이 필요합니다. 일반적인 git 설정에서는 다음과 같이 할 수 있습니다.

```python
git merge-base HEAD origin/master
```

다음 단계는 위의 git 명령이 만든 병합 기준의 커밋 ID를 바탕으로 공유 저장소에서 캐시 데이터(`.mypy_cache` 디렉터리의 내용)를 다운로드하는 것입니다. 스크립트는 mypy가 새로운 `.mypy_cache`로 시작하도록 데이터의 압축을 풉니다. 마지막으로 스크립트가 mypy를 정상적으로 실행합니다. 이것이 전부입니다!

### mypy 데몬에서의 캐싱

[mypy 데몬](mypy_daemon.md#mypy-daemon)에서도 원격 캐싱을 사용할 수 있습니다. 원격 캐시는 데몬을 시작하거나 다시 시작한 뒤의 첫 번째 `dmypy check` 실행을 크게 빠르게 합니다.

mypy 데몬에는 기본적으로 포함되지 않는 추가적인 세밀한 의존성 데이터가 캐시 파일에 있어야 합니다. mypy 데몬에서 캐싱을 사용하려면 CI 빌드에서 [`--cache-fine-grained`](command_line.md#cmdoption-mypy-cache-fine-grained) 옵션을 사용하세요.

```python
$ mypy --cache-fine-grained <args...>
```

이 플래그는 데몬을 위한 추가 정보를 캐시에 더합니다. 이 추가 정보를 사용하려면 `dmypy start`나 `dmypy restart`에 `--use-fine-grained-cache` 옵션도 사용해야 합니다. 예는 다음과 같습니다.

```python
$ dmypy start -- --use-fine-grained-cache <options...>
```

이제 첫 번째 `dmypy check` 실행은 캐시 정보를 사용하여 전체 프로그램을 처리하지 않아도 되므로 훨씬 빨라질 것입니다.

### 개선 사항

적어도 코드 베이스가 수십만 줄 이상이라면 상황을 더 개선할 수 있는 선택적 개선 사항이 몇 가지 있습니다.

- 래퍼 스크립트가 병합 기준이 이전 실행과 달라지지 않았다고 판단하면 캐시 데이터를 다운로드할 필요가 없으며, 대신 기존 로컬 캐시 데이터를 재사용하는 것이 좋습니다.
- mypy 데몬을 사용한다면, 병합 기준이나 로컬 브랜치가 바뀔 때마다 데몬을 다시 시작하여 증분 빌드에서 많은 변경 사항을 처리하는 일을 피하는 것이 좋습니다. 그렇게 처리하는 것은 캐시 데이터를 다운로드하고 데몬을 다시 시작하는 것보다 훨씬 느릴 수 있기 때문입니다.
- 현재 로컬 브랜치가 아주 최근의 master 커밋을 바탕으로 한다면, 캐시 파일을 빌드하는 데 어쩔 수 없이 지연이 있으므로 그 커밋의 원격 캐시 데이터를 아직 사용하지 못할 수 있습니다. 예를 들어 최근 master 커밋 5개의 캐시 데이터를 찾아보고 사용할 수 있는 가장 최근 데이터를 사용하는 것이 좋을 수 있습니다.
- 어떤 이유로 원격 캐시에 접근할 수 없더라도(예: 공용 네트워크에서) 스크립트는 일반적인 증분 빌드로 대체할 수 있습니다.
- [`--cache-dir`](command_line.md#cmdoption-mypy-cache-dir) 옵션을 사용하여 로컬 브랜치마다 서로 다른 로컬 캐시 디렉터리를 둘 수 있습니다. 사용자가 다운로드한 캐시 데이터가 이미 있는 기존 브랜치로 전환하면, 데이터를 다시 다운로드하는 대신 기존 캐시 데이터를 계속 사용할 수 있습니다.
- CI 빌드의 속도를 높이기 위해 CI 빌드도 원격 캐시를 사용하도록 설정할 수 있습니다. 각 CI 빌드가 이전 빌드의 캐시 파일에 접근하지 못하고 새로운 상태에서 시작한다면 특히 유용합니다. 그래도 캐시 데이터를 만들 때는 증분이 아닌 전체 mypy 빌드를 실행하는 것을 권장합니다. 캐시 데이터를 반복해서 증분으로 갱신하면 (아마도 mypy 캐싱 문제 때문에) 오랜 기간에 걸쳐 어긋날 수 있기 때문입니다.

## 확장된 Callable 타입

참고

이 기능은 사용 중단되었습니다. 대신 [콜백 프로토콜](protocols.md#callback-protocols)을 사용할 수 있습니다.

실험적인 mypy 확장으로, 키워드 인자, 선택적 인자 등을 지원하는 [`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)") 타입을 지정할 수 있습니다. [`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")의 인자를 지정할 때 이름 없는 위치 인자의 타입만 제공하거나, 더 복잡한 형태의 인자를 나타내는 “인자 지정자(argument specifier)”를 제공할 수 있습니다. 이를 통해 Python의 `def` 문이 제공하는 모든 가능성을 더 비슷하게 흉내 낼 수 있습니다.

예로, 복잡한 함수 정의와 이에 대응하는 [`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")은 다음과 같습니다.

```python
from collections.abc import Callable
from mypy_extensions import (Arg, DefaultArg, NamedArg,
                             DefaultNamedArg, VarArg, KwArg)

def func(__a: int,  # This convention is for nameless arguments
         b: int,
         c: int = 0,
         *args: int,
         d: int,
         e: int = 0,
         **kwargs: int) -> int:
    ...

F = Callable[[int,  # Or Arg(int)
              Arg(int, 'b'),
              DefaultArg(int, 'c'),
              VarArg(int),
              NamedArg(int, 'd'),
              DefaultNamedArg(int, 'e'),
              KwArg(int)],
             int]

f: F = func
```

인자 지정자는 인자의 다음 측면을 지정할 수 있는 특별한 함수 호출입니다.

- 타입(기본 형식이 지원하는 유일한 것)
- 이름(있는 경우)
- 생략할 수 있는지 여부
- 키워드로 전달할 수 있는지 또는 반드시 키워드로 전달해야 하는지 여부
- `*args` 인자(나머지 위치 인자를 나타냄)인지 여부
- `**kwargs` 인자(나머지 키워드 인자를 나타냄)인지 여부

이 목적을 위해 `mypy_extensions`에서 다음 함수를 사용할 수 있습니다.

```python
def Arg(type=Any, name=None):
    # A normal, mandatory, positional argument.
    # If the name is specified it may be passed as a keyword.

def DefaultArg(type=Any, name=None):
    # An optional positional argument (i.e. with a default value).
    # If the name is specified it may be passed as a keyword.

def NamedArg(type=Any, name=None):
    # A mandatory keyword-only argument.

def DefaultNamedArg(type=Any, name=None):
    # An optional keyword-only argument (i.e. with a default value).

def VarArg(type=Any):
    # A *args-style variadic positional argument.
    # A single VarArg() specifier represents all remaining
    # positional arguments.

def KwArg(type=Any):
    # A **kwargs-style variadic keyword argument.
    # A single KwArg() specifier represents all remaining
    # keyword arguments.
```

모든 경우에 `type` 인자의 기본값은 `Any`이며, `name` 인자를 생략하면 인자에 이름이 없습니다(`NamedArg`와 `DefaultNamedArg`에는 이름이 필수입니다). 다음과 같은 기본적인 [`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")은

```python
MyFunc = Callable[[int, str, int], float]
```

다음과 동등합니다.

```python
MyFunc = Callable[[Arg(int), Arg(str), Arg(int)], float]
```

다음과 같이 인자 타입을 지정하지 않은 [`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")은

```python
MyOtherFunc = Callable[..., int]
```

다음과 (대략) 동등합니다

```python
MyOtherFunc = Callable[[VarArg(), KwArg()], int]
```

참고

위의 각 함수는 현재 런타임에 `type` 인자를 그대로 반환하기만 하므로, 인자 지정자에 담긴 정보는 런타임에 사용할 수 없습니다. 이 제한은 Python 3.5 이상의 표준 라이브러리에 있고 PyPI로 배포되는 기존 `typing.py` 모듈과의 하위 호환성을 위해 필요합니다.
