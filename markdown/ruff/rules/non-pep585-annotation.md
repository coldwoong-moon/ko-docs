<!-- 원문: https://docs.astral.sh/ruff/rules/non-pep585-annotation/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# non-pep585-annotation (UP006)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.155">v0.0.155</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27non-pep585-annotation%27%20OR%20UP006)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fuse_pep585_annotation.rs#L65" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

[PEP 585]에 따라 표준 라이브러리의 대응 항목으로 바꿀 수 있는 제네릭의 사용을 검사합니다.

## 왜 나쁜가요?

[PEP 585]는 `typing` 모듈에서 대응하는 멤버(예: `typing.List`)를 임포트하는 대신, Python 표준 라이브러리의 컬렉션(예: `list`)을 제네릭으로 직접 사용할 수 있게 했습니다.

사용할 수 있다면 `typing` 모듈에서 멤버를 임포트하는 대신 더 간결하고 읽기 쉬운 [PEP 585] 문법을 사용해야 합니다. [PEP 585][pep 585]부터 `typing`에서 이런 멤버를 임포트하는 것은 사용 중단된 것으로 간주됩니다.

이 규칙은 Python 3.9 이상을 대상으로 할 때 활성화됩니다([`target-version`][target-version] 참고). `__future__` 어노테이션은 런타임에 평가되지 않으므로, 기본적으로 `from __future__ import annotations`가 있으면 이전 Python 버전에서*도* 활성화됩니다. 코드가 (직접 또는 Pydantic과 같은 라이브러리를 통해) 런타임 타입 어노테이션에 의존한다면, [`lint.pyupgrade.keep-runtime-typing`][lint.pyupgrade.keep-runtime-typing]을 `true`로 설정하여 3.9 이전 Python 버전에서 이 동작을 비활성화할 수 있습니다.

## 예제

```python
from typing import List

foo: List[int] = [1, 2, 3]
```

다음과 같이 고칩니다.

```python
foo: list[int] = [1, 2, 3]
```

## 수정 안전성

새로운 문법은 Pydantic과 같이 런타임 타입 어노테이션에 의존하는 라이브러리에서 런타임 오류로 이어질 수 있으므로, Python 3.9 이전 버전에서 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

[미리 보기][preview]에서는 [`lint.future-annotations`][lint.future-annotations] 설정이 활성화되어 있으면 이 규칙이 Python 3.9 이하에서 자체적으로 `__future__` 임포트를 추가할 수도 있습니다. 이 경우에도 수정은 안전하지 않게 됩니다.

## 옵션

- [`target-version`][target-version]
- [`lint.pyupgrade.keep-runtime-typing`][lint.pyupgrade.keep-runtime-typing]
- [`lint.future-annotations`][lint.future-annotations]

[lint.future-annotations]: ../settings.md#lint_future-annotations
[lint.pyupgrade.keep-runtime-typing]: ../settings.md#lint_pyupgrade_keep-runtime-typing
[pep 585]: https://peps.python.org/pep-0585/
[preview]: https://docs.astral.sh/ruff/preview/
[target-version]: ../settings.md#target-version
