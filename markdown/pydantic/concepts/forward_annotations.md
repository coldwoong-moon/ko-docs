<!-- 원문: https://docs.pydantic.dev/2.14/concepts/forward_annotations/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

## Python 3.14 이상

Python 3.14부터 Python은 더 이상 어노테이션을 *즉시* 평가하지 않으므로, 어노테이션을 지정할 때 아직 정의되지 않은
객체를 참조할 수 있습니다:

```python {requires="3.14" lint="skip"}
from typing import Any

from pydantic import BaseModel


def outer():
    def inner():
        class Model(BaseModel):
            ann: List[Dict[Any, int]]

        Dict = dict

        return Model

    List = list

    Model = inner()

    return Model


Model = outer()

Model(ann=[{'key': '1'}])
#> Model(ann=[{'key': 1}])
```

## Python 3.13 이하

3.14 이전의 Python 버전에서는 아직 정의되지 않은 객체에 대한 참조를 (따옴표로 감싼) 전방 어노테이션으로
정의하거나, ([PEP563](https://www.python.org/dev/peps/pep-0563/)에서 도입된) `from __future__ import annotations`
[퓨처 문][future statement]을 사용하여 정의해야 합니다:

```python
from __future__ import annotations

from pydantic import BaseModel


class Model(BaseModel):
    a: MyInt
    # Without the future import, equivalent to:
    # a: 'MyInt'


MyInt = int


print(Model(a='1'))
#> a=1
```

전방 어노테이션을 해석하는 내부 로직은 [이 섹션](../internals/resolving_annotations.md)에 자세히 설명되어 있습니다.

## 자기 참조(또는 "재귀") 모델

자기 자신을 참조하는 필드가 있는 모델도 지원됩니다. 이러한 어노테이션은 모델 생성 중에 해석됩니다.

=== "Python 3.10 이상"

    ```python
    from pydantic import BaseModel


    class Foo(BaseModel):
        a: int = 123
        sibling: 'Foo | None' = None  # (1)!


    print(Foo())
    #> a=123 sibling=None
    print(Foo(sibling={'a': '321'}))
    #> a=123 sibling=Foo(a=321, sibling=None)
    ```

    1. Python은 `Foo` 모델이 정의되는 동안 어노테이션을 처리합니다(따라서 아직 실제로 완전히 정의되지 않은 상태입니다). 그러므로
       `Foo` 어노테이션을 해석할 수 없으며, 전방 어노테이션으로 정의해야 합니다.

=== "Python 3.14 이상"

    ```python {requires="3.14" lint="skip"}
    from pydantic import BaseModel


    class Foo(BaseModel):
        a: int = 123
        sibling: Foo | None = None


    print(Foo())
    #> a=123 sibling=None
    print(Foo(sibling={'a': '321'}))
    #> a=123 sibling=Foo(a=321, sibling=None)
    ```

## 순환 임포트

서로를 참조하는 모델이 별도의 모듈에 정의되어 있으면, 한 모델을 다른 모듈에서 임포트할 때
순환 임포트가 발생합니다. 각 모듈은 다른 모듈이 먼저 완전히 임포트되어야 하기 때문입니다.

=== "Python 3.15 이상"

    Python 3.15는 [지연 임포트](https://docs.python.org/3.15/reference/simple_stmts.html#lazy)를 도입했으며,
    `lazy` 키워드는 임포트된 이름에 처음 접근할 때까지 실제 임포트를 미룹니다. 지연 임포트는
    Pydantic에서 지원되며, 순환을 끊는 데 사용할 수 있습니다:

    ```python {title="a.py" requires="3.15" test="skip" lint="skip"}
    lazy from .b import B

    from pydantic import BaseModel


    class A(BaseModel):
        b: B | None = None
    ```

    ```python {title="b.py" requires="3.15" test="skip" lint="skip"}
    lazy from .a import A

    from pydantic import BaseModel


    class B(BaseModel):
        a: A | None = None
    ```

=== "Python 3.14 이하"

    이전 버전에서 권장되는 접근 방식은 모델 중 하나만 [`if TYPE_CHECKING:`](../../python/library/typing.md#typing.TYPE_CHECKING) 블록에서
    임포트하고, 전방 어노테이션을 사용하여 참조하는 것입니다:

    ```python {title="a.py" test="skip"}
    from typing import TYPE_CHECKING

    from pydantic import BaseModel

    if TYPE_CHECKING:
        from .b import B


    class A(BaseModel):
        b: 'B | None' = None
    ```

    ```python {title="b.py" test="skip"}
    from pydantic import BaseModel

    from .a import A


    class B(BaseModel):
        a: A | None = None
    ```

    런타임에 `a.py`에서 `B`를 사용할 수 없으므로 `A` 모델은 불완전한 상태로 남습니다. 부모 모듈(예를 들어
    패키지의 `__init__.py`)에서 두 모델을 모두 임포트하고 불완전한 모델에서
    [`model_rebuild()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.BaseModel.model_rebuild)를 호출하세요. `B`가 호출하는 모듈의
    스코프 안에 있으므로 전방 어노테이션을 해석할 수 있습니다:

    ```python {title="__init__.py" test="skip"}
    from .a import A
    from .b import B

    __all__ = ('A', 'B')

    A.model_rebuild()
    ```

[future statement]: https://docs.python.org/3/reference/simple_stmts.html#future
