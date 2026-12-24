<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-builtin-import/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-builtin-import (UP029)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.211">v0.0.211</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-builtin-import%27%20OR%20UP029)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Funnecessary_builtin_import.rs#L44" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`python-future`와 `six` 같은 Python 2 호환성 심(shim)에서 Python 3 내장 항목을 임포트하는지 검사합니다.

## 왜 나쁜가요?

이러한 심은 Python 2에서도 실행되는 코드에서 Python 3 내장 항목에 접근하기 위해 존재했습니다. Python 3 전용 코드에서는 이 임포트가 중복됩니다.

## 예제

```python
from builtins import str

str(1)
```

다음과 같이 고칩니다.

```python
str(1)
```

## 수정 안전성

이 수정은 사용되지 않는 임포트에 붙은 주석을 제거하므로 안전하지 않은 것으로 표시됩니다.

## 옵션

이 규칙은 `isort` 구성에서 요구하는 임포트에는 적용되지 않습니다.

- [`lint.isort.required-imports`][lint.isort.required-imports]

## 참고 자료

- [Python 문서: Python 표준 라이브러리](https://docs.python.org/3/library/index.html)

[lint.isort.required-imports]: ../settings.md#lint_isort_required-imports
