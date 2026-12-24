<!-- 원문: https://docs.astral.sh/ruff/rules/manual-from-import/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# manual-from-import (PLR0402)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.155">v0.0.155</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27manual-from-import%27%20OR%20PLR0402)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fmanual_import_from.rs#L36" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

서브모듈 이름으로 별칭을 붙인 서브모듈 임포트를 검사합니다.

## 왜 나쁜가요?

`from` 키워드를 사용하여 서브모듈을 임포트하는 것이 더 간결하고 읽기 쉽습니다.

## 예제

```python
import concurrent.futures as futures
```

다음과 같이 고칩니다.

```python
from concurrent import futures
```

## 옵션

이 규칙은 `isort` 구성에서 요구하는 임포트에는 적용되지 않습니다.

- [`lint.isort.required-imports`][lint.isort.required-imports]

## 참고 자료

- [Python 문서: 서브모듈](https://docs.python.org/3/reference/import.html#submodules)

[lint.isort.required-imports]: ../settings.md#lint_isort_required-imports
