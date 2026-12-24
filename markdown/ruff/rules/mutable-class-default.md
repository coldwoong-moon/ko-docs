<!-- 원문: https://docs.astral.sh/ruff/rules/mutable-class-default/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# mutable-class-default (RUF012)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.273">v0.0.273</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27mutable-class-default%27%20OR%20RUF012)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fmutable_class_default.rs#L88" target="_blank">소스 보기</a>
</small>

## 하는 일

클래스 어트리뷰트의 가변 기본값을 검사합니다.

## 왜 나쁜가요?

가변 기본값은 클래스의 모든 인스턴스에서 상태를 공유하지만 그 사실이 분명하게 드러나지 않습니다. 한 인스턴스에서 어트리뷰트를 변경하면 그 변경이 예상치 못하게 다른 모든 인스턴스에 영향을 미치므로 버그로 이어질 수 있습니다.

일반적으로는 클래스 본문에 가변 기본값을 아예 두지 않는 것이 좋으며, 이런 변수는 보통 `__init__`에서 초기화해야 합니다. 하지만 다음과 같은 다른 방법으로 문제를 고칠 수도 있습니다.

- 변수에 [`typing.ClassVar`][classvar] 어노테이션을 명시적으로 붙여
    모든 인스턴스가 공유하도록 의도한 것임을 나타냅니다.
- 기본값에 불변 데이터 타입(예: 리스트 대신 튜플)을
    사용합니다.

## 예제

```python
class A:
    variable_1: list[int] = []
    variable_2: set[int] = set()
    variable_3: dict[str, int] = {}
```

다음과 같이 고칩니다.

```python
class A:
    def __init__(self) -> None:
        self.variable_1: list[int] = []
        self.variable_2: set[int] = set()
        self.variable_3: dict[str, int] = {}
```

또는:

```python
from typing import ClassVar


class A:
    variable_1: ClassVar[list[int]] = []
    variable_2: ClassVar[set[int]] = set()
    variable_3: ClassVar[dict[str, int]] = {}
```

또는:

```python
class A:
    variable_1: list[int] | None = None
    variable_2: set[int] | None = None
    variable_3: dict[str, int] | None = None
```

또는:

```python
from collections.abc import Sequence, Mapping, Set as AbstractSet
from types import MappingProxyType


class A:
    variable_1: Sequence[int] = ()
    variable_2: AbstractSet[int] = frozenset()
    variable_3: Mapping[str, int] = MappingProxyType({})
```

[classvar]: https://docs.python.org/3/library/typing.html#typing.ClassVar
