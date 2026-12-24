<!-- 원문: https://docs.astral.sh/ruff/rules/future-required-type-annotation/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# future-required-type-annotation (FA102)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.271">v0.0.271</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27future-required-type-annotation%27%20OR%20FA102)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_future_annotations%2Frules%2Ffuture_required_type_annotation.rs#L52" target="_blank">소스 보기</a>
</small>

**[flake8-future-annotations](../rules.md#flake8-future-annotations-fa)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

이전 Python 버전과의 호환성에 필요한 `from __future__ import annotations` 임포트가 없는 Python 모듈에서 PEP 585 및 PEP 604 스타일 타입 어노테이션을 사용하는 것을 검사합니다.

## 왜 나쁜가요?

`from __future__ import annotations` 임포트 없이 PEP 585와 PEP 604 스타일 어노테이션을 사용하면 각각 3.9 이전과 3.10 이전의 Python 버전에서 런타임 오류가 발생합니다.

`__future__` 임포트를 추가하면 인터프리터가 더 이상 평가 시점에 어노테이션을 해석하지 않으므로, 코드가 과거와 미래의 Python 버전 모두와 호환됩니다.

이 규칙은 [`target-version`][target-version] 설정을 따릅니다. 예를 들어 프로젝트가 Python 3.10 이상을 대상으로 한다면, `from __future__ import annotations`를 추가하더라도 PEP 604 스타일 유니온을 활용할 수 있는지(예: `Optional[str]`을 `str | None`으로 변환)에는 영향이 없습니다. 따라서 이 규칙은 프로젝트가 Python 3.9 이하를 대상으로 할 때만 이런 사용을 표시합니다.

## 예제

```python
def func(obj: dict[str, int | None]) -> None: ...
```

다음과 같이 고칩니다.

```python
from __future__ import annotations


def func(obj: dict[str, int | None]) -> None: ...
```

## 수정 안전성

`from __future__ import annotations`를 추가하면 프로그램의 의미가 바뀔 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

## 옵션

- [`target-version`][target-version]

[target-version]: ../settings.md#target-version
