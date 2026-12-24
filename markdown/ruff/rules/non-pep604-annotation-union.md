<!-- 원문: https://docs.astral.sh/ruff/rules/non-pep604-annotation-union/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# non-pep604-annotation-union (UP007)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.155">v0.0.155</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27non-pep604-annotation-union%27%20OR%20UP007)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fuse_pep604_annotation.rs#L66" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

[PEP 604] 문법으로 다시 쓸 수 있는 타입 어노테이션을 검사합니다.

## 왜 나쁜가요?

[PEP 604]는 `|` 연산자를 기반으로 하는 새로운 유니온 타입 어노테이션 문법을 도입했습니다. 이 문법은 이전의 `typing.Union` 및 `typing.Optional` 문법보다 더 간결하고 읽기 쉽습니다.

이 규칙은 Python 3.10 이상을 대상으로 할 때 활성화됩니다([`target-version`][target-version] 참고). `__future__` 어노테이션은 런타임에 평가되지 않으므로, 기본적으로 `from __future__ import annotations`가 있으면 이전 Python 버전에서*도* 활성화됩니다. 코드가 (직접 또는 Pydantic과 같은 라이브러리를 통해) 런타임 타입 어노테이션에 의존한다면, [`lint.pyupgrade.keep-runtime-typing`][lint.pyupgrade.keep-runtime-typing]을 `true`로 설정하여 3.10 이전 Python 버전에서 이 동작을 비활성화할 수 있습니다.

## 예제

```python
from typing import Union

foo: Union[int, str] = 1
```

다음과 같이 고칩니다.

```python
foo: int | str = 1
```

이 규칙은 `typing.Union`의 사용만 검사하며, `typing.Optional`은 `UP045`가 검사한다는 점에 유의하세요.

## 수정 안전성

PEP-604 문법을 사용하면 Pydantic과 같이 런타임 타입 어노테이션에 의존하는 라이브러리에서, 또는 타입이 `|` 연산자를 지원하지 않는 특이하고 잘못되었을 가능성이 높은 타입 어노테이션에서 런타임 오류로 이어질 수 있으므로, 3.10 이전 Python 버전에서 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. 다시 쓰는 타입 어노테이션 안에 있는 주석이 제거되는 경우에도 수정이 안전하지 않은 것으로 표시됩니다.

[미리 보기][preview]에서는 [`lint.future-annotations`][lint.future-annotations] 설정이 활성화되어 있으면 이 규칙이 Python 3.9 이하에서 자체적으로 `__future__` 임포트를 추가할 수도 있습니다. 이 경우에도 수정은 안전하지 않게 됩니다.

## 옵션

- [`target-version`][target-version]
- [`lint.pyupgrade.keep-runtime-typing`][lint.pyupgrade.keep-runtime-typing]
- [`lint.future-annotations`][lint.future-annotations]

[lint.future-annotations]: ../settings.md#lint_future-annotations
[lint.pyupgrade.keep-runtime-typing]: ../settings.md#lint_pyupgrade_keep-runtime-typing
[pep 604]: https://peps.python.org/pep-0604/
[preview]: https://docs.astral.sh/ruff/preview/
[target-version]: ../settings.md#target-version
