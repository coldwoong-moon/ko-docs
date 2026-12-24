<!-- 원문: https://docs.astral.sh/ruff/rules/banned-import-from/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# banned-import-from (ICN003)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.263">v0.0.263</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27banned-import-from%27%20OR%20ICN003)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_import_conventions%2Frules%2Fbanned_import_from.rs#L36" target="_blank">소스 보기</a>
</small>

**[flake8-import-conventions](../rules.md#flake8-import-conventions-icn)** 린터에서 가져온 규칙입니다.

## 하는 일

멤버를 임포트하는 대신 모듈을 임포트하여 접근해야 하는 멤버 임포트를 검사합니다.

## 왜 나쁜가요?

일관성은 좋은 것입니다. 임포트에 공통된 관례를 사용하여 코드를 더 읽기 쉽고 관용적으로 만드세요.

예를 들어 `Series`를 직접 임포트하기보다는 `pandas`를 `pd`로 임포트한 다음 `pd.Series`로 `Series` 같은 멤버에 접근하는 것이 일반적입니다.

## 예제

```python
from pandas import Series
```

다음과 같이 고칩니다.

```python
import pandas as pd

pd.Series
```

## 옵션

- [`lint.flake8-import-conventions.banned-from`][lint.flake8-import-conventions.banned-from]

[lint.flake8-import-conventions.banned-from]: ../settings.md#lint_flake8-import-conventions_banned-from
