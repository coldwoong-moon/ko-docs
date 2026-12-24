<!-- 원문: https://docs.astral.sh/ruff/rules/future-rewritable-type-annotation/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# future-rewritable-type-annotation (FA100)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.269">v0.0.269</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27future-rewritable-type-annotation%27%20OR%20FA100)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_future_annotations%2Frules%2Ffuture_rewritable_type_annotation.rs#L71" target="_blank">소스 보기</a>
</small>

**[flake8-future-annotations](../rules.md#flake8-future-annotations-fa)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

PEP 563을 적용하면 더 간결하게 작성할 수 있는 타입 어노테이션이 탐지되었을 때 `from __future__ import annotations` 임포트가 누락되었는지 검사합니다.

## 왜 나쁜가요?

PEP 585는 `List[str]` 대신 `list[str]`을 쓰는 것과 같은 여러 편리한 타입 어노테이션을 사용할 수 있게 했습니다. 하지만 이런 어노테이션은 `from __future__ import annotations` 임포트가 *없는 한* Python 3.9 이상에서만 사용할 수 있습니다.

마찬가지로 PEP 604는 `Optional[str]` 대신 `str | None`을 쓰는 것과 같이 유니온에 `|` 연산자를 사용할 수 있게 했습니다. 하지만 이런 어노테이션은 `from __future__ import annotations` 임포트가 *없는 한* Python 3.10 이상에서만 사용할 수 있습니다.

`__future__` 임포트를 추가하면 pyupgrade 규칙이 이전 Python 버전에서도 기존 코드를 새 문법으로 자동 마이그레이션할 수 있습니다. 따라서 이 규칙은 pyupgrade 및 Ruff의 pyupgrade 규칙과 함께 쓰기에 좋습니다.

이 규칙은 [`target-version`][target-version] 설정을 따릅니다. 예를 들어 프로젝트가 Python 3.10 이상을 대상으로 한다면, `from __future__ import annotations`를 추가하더라도 PEP 604 스타일 유니온을 활용할 수 있는지(예: `Optional[str]`을 `str | None`으로 변환)에는 영향이 없습니다. 따라서 이 규칙은 프로젝트가 Python 3.9 이하를 대상으로 할 때만 이런 사용을 표시합니다.

## 예제

```python
from typing import List, Dict, Optional


def func(obj: Dict[str, Optional[int]]) -> None: ...
```

다음과 같이 고칩니다.

```python
from __future__ import annotations

from typing import List, Dict, Optional


def func(obj: Dict[str, Optional[int]]) -> None: ...
```

추가로 pyupgrade 규칙을 실행한 후에는 다음과 같습니다.

```python
from __future__ import annotations


def func(obj: dict[str, int | None]) -> None: ...
```

## 수정 안전성

`from __future__ import annotations`를 추가하면 프로그램의 의미가 바뀔 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

## 옵션

- [`target-version`][target-version]

[target-version]: ../settings.md#target-version
