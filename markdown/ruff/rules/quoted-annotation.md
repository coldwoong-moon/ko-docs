<!-- 원문: https://docs.astral.sh/ruff/rules/quoted-annotation/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# quoted-annotation (UP037)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.242">v0.0.242</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27quoted-annotation%27%20OR%20UP037)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fquoted_annotation.rs#L90" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

타입 어노테이션에 불필요한 따옴표가 있는지 검사합니다.

## 왜 나쁜가요?

Python에서는 전방 참조를 피하기 위해 타입 어노테이션을 따옴표로 감쌀 수 있습니다.

그러나 `from __future__ import annotations`가 있으면 Python은 항상 타입 어노테이션을 지연 방식으로 평가하므로 따옴표가 필요 없습니다.

마찬가지로 어노테이션이 타입 지정 전용 컨텍스트에 있어 런타임에 Python이 평가하지 않는 경우에도 따옴표가 불필요한 것으로 간주합니다. 예를 들어 Python은 함수 본문 안의 대입에 붙은 타입 어노테이션을 평가하지 않습니다.

## 예제

다음 코드가 있다고 합시다.

```python
from __future__ import annotations


def foo(bar: "Bar") -> "Bar": ...
```

다음과 같이 고칩니다.

```python
from __future__ import annotations


def foo(bar: Bar) -> Bar: ...
```

다음 코드가 있다고 합시다.

```python
def foo() -> None:
    bar: "Bar"
```

다음과 같이 고칩니다.

```python
def foo() -> None:
    bar: Bar
```

## 미리 보기

[미리 보기][preview]를 활성화하고 [`lint.future-annotations`][lint.future-annotations]를 `true`로 설정한 경우, `from __future__ import annotations`를 추가하여 어노테이션의 따옴표를 제거할 수 있으면 이 임포트를 추가합니다.

## 수정 안전성

이 규칙의 수정은 안전한 것으로 표시됩니다. 단, [미리 보기][preview]와 [`lint.future-annotations`][lint.future-annotations]가 활성화되어 있고 `from __future__ import annotations` 임포트가 추가되는 경우는 예외입니다. 이러한 임포트는 파일에 있는 모든 어노테이션의 동작을 바꿀 수 있습니다.

## 옵션

- [`lint.future-annotations`][lint.future-annotations]

## 함께 보기

- [`quoted-annotation-in-stub`][pyi020]: 스텁 파일에서 따옴표로 감싼 모든 어노테이션의 따옴표를 제거하는 규칙
- [`quoted-type-alias`][tc008]: 타입 별칭에서 불필요한 따옴표를 제거하는 규칙

## 참고 자료

- [PEP 563 – Postponed Evaluation of Annotations](https://peps.python.org/pep-0563/)
- [Python 문서: `__future__`](https://docs.python.org/3/library/__future__.html#module-__future__)

[lint.future-annotations]: ../settings.md#lint_future-annotations
[preview]: https://docs.astral.sh/ruff/preview/
[pyi020]: https://docs.astral.sh/ruff/rules/quoted-annotation-in-stub/
[tc008]: https://docs.astral.sh/ruff/rules/quoted-type-alias/
