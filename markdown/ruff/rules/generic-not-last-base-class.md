<!-- 원문: https://docs.astral.sh/ruff/rules/generic-not-last-base-class/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# generic-not-last-base-class (PYI059)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.13.0">0.13.0</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27generic-not-last-base-class%27%20OR%20PYI059)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fgeneric_not_last_base_class.rs#L87" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`typing.Generic[]`을 상속하는 클래스 중 `Generic[]`이 기반 클래스 튜플의 마지막 기반 클래스가 아닌 클래스를 검사합니다.

## 왜 나쁜가요?

`Generic[]`이 기반 클래스 튜플의 마지막 클래스가 아니면 런타임에 예상치 못한 동작이 발생할 수 있습니다(예시는 [이 CPython 이슈][1]를 참고하세요).

이 규칙은 런타임에 문제를 일으키지 않는 스텁 파일에도 적용됩니다. 타입 검사기가 클래스의 정확한 [MRO]를 추론하지 못할 수 있고, 그 결과 코드를 분석할 때 예상치 못하거나 부정확한 결과가 나올 수 있기 때문입니다.

예를 들면 다음과 같습니다.

```python
from collections.abc import Container, Iterable, Sized
from typing import Generic, TypeVar


T = TypeVar("T")
K = TypeVar("K")
V = TypeVar("V")


class LinkedList(Generic[T], Sized):
    def push(self, item: T) -> None:
        self._items.append(item)


class MyMapping(
    Generic[K, V],
    Iterable[tuple[K, V]],
    Container[tuple[K, V]],
):
    ...
```

다음과 같이 고칩니다.

```python
from collections.abc import Container, Iterable, Sized
from typing import Generic, TypeVar


T = TypeVar("T")
K = TypeVar("K")
V = TypeVar("V")


class LinkedList(Sized, Generic[T]):
    def push(self, item: T) -> None:
        self._items.append(item)


class MyMapping(
    Iterable[tuple[K, V]],
    Container[tuple[K, V]],
    Generic[K, V],
):
    ...
```

## 수정 안전성

기반 클래스의 순서를 바꾸면 클래스의 MRO가 수정되어 코드의 동작이 바뀔 수 있으므로 이 규칙의 수정은 항상 안전하지 않습니다. 또한 여러 줄로 된 기반 클래스 목록에서 `Generic` 기반 클래스 뒤에 줄 끝 주석이 있으면 수정 시 삭제됩니다.

## 수정 제공 여부

이 규칙의 수정은 기반 클래스 목록에 `*args`가 없을 때만 사용할 수 있습니다.

## 참고 자료

- [`typing.Generic` 문서](https://docs.python.org/3/library/typing.html#typing.Generic)

[1]: https://github.com/python/cpython/issues/106102
[mro]: https://docs.python.org/3/glossary.html#term-method-resolution-order
