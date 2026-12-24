<!-- 원문: https://docs.pydantic.dev/2.14/internals/resolving_annotations/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

!!! note
    이 섹션은 *내부 구조* 문서의 일부이며, 부분적으로 기여자를 대상으로 합니다.

Pydantic은 검증, 직렬화 등을 위한 스키마를 빌드하기 위해 런타임에 [타입 힌트](../../python/glossary.md#term-type-hint)에 크게 의존합니다.

타입 힌트는 주로 정적 타입 검사기([Mypy]나 [Pyright] 등)를 위해 도입되었지만, 런타임에 접근할 수 있으며
때로는 평가되기도 합니다. 즉 다음은 `Node`가 현재 모듈에 아직 정의되지 않았으므로
런타임에 실패합니다:

```python {test="skip" lint="skip"}
class Node:
    """Binary tree node."""

    # NameError: name 'Node' is not defined:
    def __init__(self, l: Node, r: Node) -> None:
        self.left = l
        self.right = r
```

이 문제를 우회하기 위해 (어노테이션을 따옴표로 감싸서) 전방 참조를 사용할 수 있습니다.

Python 3.7에서 [PEP 563]은 *어노테이션의 지연 평가* 개념을 도입했습니다. 즉
`from __future__ import annotations` [퓨처 문][future statement]을 사용하면 타입 힌트가 기본적으로 문자열화됩니다:

```python {requires="3.12" lint="skip"}
from __future__ import annotations

from pydantic import BaseModel


class Foo(BaseModel):
    f: MyType
    # Given the future import above, this is equivalent to:
    # f: 'MyType'


type MyType = int

print(Foo.__annotations__)
#> {'f': 'MyType'}
```

## 런타임 평가의 어려움

정적 타입 검사기는 <abbr title="Abstract Syntax Tree">AST</abbr>를 사용하여 정의된 어노테이션을 분석합니다.
앞의 예제와 관련하여, 이는 `MyType`이 런타임에 아직 정의되지 않았더라도 `Foo`의 클래스 정의를 분석할 때
`MyType`이 무엇을 가리키는지 이해할 수 있다는 장점이 있습니다.

그러나 Pydantic 같은 런타임 도구에서는 이러한 전방 어노테이션을 올바르게 해석하기가 더 어렵습니다.
Python 표준 라이브러리는 이를 위한 몇 가지 도구([`typing.get_type_hints()`](../../python/library/typing.md#typing.get_type_hints),
[`inspect.get_annotations()`](../../python/library/inspect.md#inspect.get_annotations))를 제공하지만, 일부 제한이 있습니다. 따라서 Pydantic에서는
예외적인 경우에 대한 지원을 개선하여 이를 다시 구현하고 있습니다.

Pydantic은 성장하면서 어노테이션 평가에 불규칙한 패턴이 필요한 많은 예외적인 경우를 지원하도록 조정되었습니다.
이러한 사용 사례 중 일부는 정적 타입 검사 관점에서 반드시 타당한 것은 아닙니다. v2.10에서는 어노테이션 평가를
단순화하고 표준화하기 위해 내부 로직을 리팩터링했습니다. 솔직히 하위 호환성 때문에 몇 가지 어려움이 있었으며,
이로 인해 코드베이스에는 아직 눈에 띄는 흉터가 남아 있습니다. (Python 3.14에서 도입된) [PEP 649]가, 특히 함수의
지역 변수를 다룰 때, 이 과정을 크게 단순화해 줄 것이라는 희망이
있습니다.

전방 참조를 평가하기 위해 Pydantic은 [`typing.get_type_hints()`](../../python/library/typing.md#typing.get_type_hints) 함수의 문서에 설명된 것과
대략 같은 로직을 따릅니다. 즉 전방 참조, 전역 네임스페이스, 지역 네임스페이스를 전달하여 내장 함수
[`eval()`](../../python/builtins/functions.md#eval)을 사용합니다. 네임스페이스를 가져오는 로직은 아래 섹션에
정의되어 있습니다.

## 클래스 정의 시점에 어노테이션 해석하기

이 섹션 전체에서 다음 예제를 기준으로 사용합니다:

```python {test="skip" lint="skip"}
# module1.py:
type MyType = int

class Base:
    f1: 'MyType'

# module2.py:
from pydantic import BaseModel

from module1 import Base

type MyType = str


def inner() -> None:
    type InnerType = bool

    class Model(BaseModel, Base):
        type LocalType = bytes

        f2: 'MyType'
        f3: 'InnerType'
        f4: 'LocalType'
        f5: 'UnknownType'

    type InnerType2 = complex
```

`Model` 클래스가 빌드될 때 여러 [네임스페이스](../../python/library/argparse.md#namespace)가 관여합니다. `Model`의
[MRO](../../python/glossary.md#term-method-resolution-order)에 있는 각 베이스 클래스에 대해 (역순으로, 즉 `Base`부터 시작하여)
다음 로직이 적용됩니다:

1. 현재 베이스 클래스의 `__dict__`에 `__annotations__` 키가 있으면 가져옵니다. `Base`의 경우 이는
   `{'f1': 'MyType'}`입니다.
2. `__annotations__` 항목을 순회하며, 내장 함수 [`eval()`](../../python/builtins/functions.md#eval)을 감싼 사용자 정의 래퍼를 사용하여 어노테이션[^1]의
   평가를 시도합니다. 이 함수는 두 개의 인자 `globals`와 `locals`를 받습니다:
     * 현재 모듈의 `__dict__`가 자연스럽게 `globals`로 사용됩니다. `Base`의 경우 이는
       `sys.modules['module1'].__dict__`입니다.
     * `locals` 인자의 경우, Pydantic은 우선순위가 높은 순서로 다음 네임스페이스에서 심볼을 해석하려고 합니다:
         * 현재 클래스 이름을 담아 즉석에서 만든 네임스페이스(`{cls.__name__: cls}`). 이는 재귀 참조를
           지원하기 위한 것입니다.
         * 현재 클래스의 지역 변수(즉 `cls.__dict__`). `Model`의 경우 여기에는 `LocalType`이 포함됩니다.
         * 위에서 설명한 전역과 다른 경우, 클래스의 부모 네임스페이스. 이는 클래스가 정의되는 프레임의
           [locals](../../python/reference/datamodel.md#frame.f_locals)입니다. `Base`의 경우 클래스가 모듈에 직접 정의되고 있으므로, 전역이 다시
           사용되는 결과가 되어 이 네임스페이스는 사용되지 않습니다.
           `Model`의 경우 부모 네임스페이스는 `inner()` 프레임의 지역 변수입니다.
3. 어노테이션 평가에 실패하면, 나중에 모델을 다시 빌드할 수 있도록 그대로 유지됩니다. `f5`가
   이 경우에 해당합니다.

다음 표는 `Model` 클래스가 만들어진 후 모든 필드의 해석된 타입 어노테이션을 나열합니다:

| 필드 이름  | 해석된 어노테이션   |
|------------|---------------------|
| `f1`       | [`int`](../../python/builtins/functions.md#int)           |
| `f2`       | [`str`](../../python/builtins/stdtypes.md#str)           |
| `f3`       | [`bool`](../../python/builtins/functions.md#bool)          |
| `f4`       | [`bytes`](../../python/builtins/stdtypes.md#bytes)         |
| `f5`       | `'UnknownType'`     |

### 제한 사항과 하위 호환성 문제

네임스페이스를 가져오는 로직은 가능한 한 정확하려고 하지만, 여전히 몇 가지 제한이 있습니다:

* 현재 클래스의 지역 변수(`cls.__dict__`)에는 관련 없는 항목이 포함될 수 있으며, 대부분은 던더 어트리뷰트입니다.
  즉 `f: '__doc__'`와 같은 어노테이션이 (예상과 달리) 성공적으로 해석됩니다.
* `Model` 클래스가 함수 안에서 만들어질 때, 프레임의 [locals](../../python/reference/datamodel.md#frame.f_locals)의 복사본을 유지합니다.
  이 복사본에는 `Model`이 정의될 때 지역 변수에 정의되어 있던 심볼만 포함되므로 `InnerType2`는 포함되지 않습니다
  (그리고 나중에 모델을 다시 빌드하더라도 **포함되지 않습니다**!).
    * 메모리 누수를 피하기 위해 함수의 지역 변수에 대한 [약한 참조](../../python/library/weakref.md#module-weakref)를 사용하므로, 일부 전방 참조는
    함수 밖에서 해석되지 않을 수 있습니다[^2].
    * 함수의 지역 변수는 Pydantic 모델에 대해서만 고려되며, 이 패턴은 데이터클래스, 타입이 지정된 딕셔너리,
    네임드 튜플에는 적용되지 않습니다.

하위 호환성을 위해, 그리고 모델을 다시 빌드하지 않고도 유효한 사용 사례를 지원할 수 있도록,
위에서 설명한 네임스페이스 로직은 코어 스키마 생성에서는 조금 다릅니다.
다음 예제를 살펴보세요:
{#backwards-compatibility-logic}

```python
from dataclasses import dataclass

from pydantic import BaseModel


@dataclass
class Foo:
    a: 'Bar | None' = None


class Bar(BaseModel):
    b: Foo
```

`Bar`의 필드가 수집되면(즉 어노테이션이 해석되면), `GenerateSchema` 클래스는 모든 필드를 코어 스키마로 변환합니다.
(데이터클래스 같은) 다른 클래스 형태의 필드 타입을 만나면, [위에서 설명한](#resolving-annotations-at-class-definition) 것과
대략 같은 로직에 따라 어노테이션 평가를 시도합니다.
그러나 `'Bar | None'` 어노테이션을 평가하려면 `Bar`가 전역이나 지역에 있어야 하는데, 일반적으로는 그렇지
*않습니다*. `Bar`는 만들어지는 중이므로 그 시점에는 현재 모듈의 `__dict__`에 "대입"되어 있지 않습니다.

`Bar`에서 [`model_rebuild()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.BaseModel.model_rebuild)를 호출하지 않아도 되도록, (`Bar`가 함수 안에 정의된 경우의)
부모 네임스페이스 및 [모델을 다시 빌드할 때 제공된 네임스페이스](#model-rebuild-semantics)와
`{Bar.__name__: Bar}` 네임스페이스가 모두 `Foo`의 어노테이션을 평가하는 동안
(가장 낮은 우선순위로) 지역에 포함됩니다 (1).
{ .annotate }

1. 이 하위 호환성 로직은 다음과 같은 일부 불일치를 초래할 수 있습니다:

    ```python {lint="skip"}
    from dataclasses import dataclass

    from pydantic import BaseModel


    @dataclass
    class Foo:
        # `a` and `b` shouldn't resolve:
        a: 'Model'
        b: 'Inner'


    def func():
        Inner = int

        class Model(BaseModel):
            foo: Foo

        Model.__pydantic_complete__
        #> True, should be False.
    ```

## 모델을 다시 빌드할 때 어노테이션 해석하기

전방 참조의 평가에 실패하면, Pydantic은 조용히 실패하고 코어 스키마 생성 과정을 중단합니다.
이는 모델 클래스의 `__pydantic_core_schema__`를 살펴보면 알 수 있습니다:

```python {lint="skip"}
from pydantic import BaseModel


class Foo(BaseModel):
    f: 'MyType'


Foo.__pydantic_core_schema__
#> <pydantic._internal._mock_val_ser.MockCoreSchema object at 0x73cd0d9e6d00>
```

그런 다음 `MyType`을 올바르게 정의하면 모델을 다시 빌드할 수 있습니다:

```python {test="skip" lint="skip"}
type MyType = int

Foo.model_rebuild()
Foo.__pydantic_core_schema__
#> {'type': 'model', 'schema': {...}, ...}
```

[`model_rebuild()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.BaseModel.model_rebuild) 메서드는 다음 의미론을 가진 *재빌드 네임스페이스*를 사용합니다:
{#model-rebuild-semantics}

* 명시적인 `_types_namespace` 인자가 제공되면 이를 재빌드 네임스페이스로 사용합니다.
* 네임스페이스가 제공되지 않으면 메서드가 호출된 네임스페이스를 재빌드 네임스페이스로 사용합니다.

이 *재빌드 네임스페이스*는 (함수 안에 정의된 경우) 모델의 부모 네임스페이스와 병합되어 그대로 사용됩니다
(위에서 설명한 [하위 호환성 로직](#backwards-compatibility-logic) 참조).

[Mypy]: https://www.mypy-lang.org/
[Pyright]: https://github.com/microsoft/pyright/
[PEP 563]: https://peps.python.org/pep-0563/
[PEP 649]: https://peps.python.org/pep-0649/
[future statement]: https://docs.python.org/3/reference/simple_stmts.html#future

[^1]: 이는 무조건 수행됩니다. [타이핑 명세](https://typing.readthedocs.io/en/latest/spec/annotations.html#string-annotations)에 따라
      전방 어노테이션은 타입 힌트의 *일부로만* 존재할 수 있기 때문입니다(예: `Optional['int']`).

[^2]: 다음은 예제입니다:

    ```python {test="skip" lint="skip"}
    def func():
        A = list[int]

        class Model(BaseModel):
            f: 'A | Forward'

        return Model


    Model = func()

    Model.model_rebuild(_types_namespace={'Forward': str})
    # pydantic.errors.PydanticUndefinedAnnotation: name 'A' is not defined
    ```
