<!-- 원문: https://docs.astral.sh/ruff/rules/useless-import-alias/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# useless-import-alias (PLC0414)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.156">v0.0.156</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27useless-import-alias%27%20OR%20PLC0414)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fuseless_import_alias.rs#L44" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

원래 패키지의 이름을 바꾸지 않는 임포트 별칭을 검사합니다. 이 규칙은 `__init__.py` 파일에 적용되지 않습니다.

## 왜 나쁜가요?

이 임포트 별칭은 중복이며 혼란을 피하기 위해 제거해야 합니다.

## 수정 안전성

사용자가 의도적으로 임포트를 다시 내보내는 것일 수 있으므로 이 수정은 항상 안전하지 않은 것으로 표시됩니다. `import numpy as numpy` 같은 문은 중복으로 보이지만 특정 컨텍스트에서는 의미를 가질 수 있습니다.

## 예제

```python
import numpy as numpy
```

다음과 같이 고칩니다.

```python
import numpy as np
```

또는

```python
import numpy
```

## 옵션

`isort` 구성 옵션에서 해당 임포트를 요구하는 경우 이 규칙은 진단을 내보내지만 수정은 제공하지 않습니다.

- [`lint.isort.required-imports`][lint.isort.required-imports]

[lint.isort.required-imports]: ../settings.md#lint_isort_required-imports
