<!-- 원문: https://docs.astral.sh/ruff/rules/unconventional-import-alias/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unconventional-import-alias (ICN001)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.166">v0.0.166</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unconventional-import-alias%27%20OR%20ICN001)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_import_conventions%2Frules%2Funconventional_import_alias.rs#L38" target="_blank">소스 보기</a>
</small>

**[flake8-import-conventions](../rules.md#flake8-import-conventions-icn)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`import pandas as pd`처럼 일반적으로 공통 관례에 따라 임포트하는 항목을 검사하고 해당 관례를 강제합니다.

## 왜 나쁜가요?

일관성은 좋은 것입니다. 임포트에 공통된 관례를 사용하여 코드를 더 읽기 쉽고 관용적으로 만드세요.

예를 들어 `import pandas as pd`는 `pandas` 라이브러리를 임포트할 때의 일반적인 관례이며, 사용자는 대개 Pandas에 `pd`라는 별칭이 지정되어 있을 것으로 기대합니다.

## 예제

```python
import pandas
```

다음과 같이 고칩니다.

```python
import pandas as pd
```

## 옵션

- [`lint.flake8-import-conventions.aliases`][lint.flake8-import-conventions.aliases]
- [`lint.flake8-import-conventions.extend-aliases`][lint.flake8-import-conventions.extend-aliases]

[lint.flake8-import-conventions.aliases]: ../settings.md#lint_flake8-import-conventions_aliases
[lint.flake8-import-conventions.extend-aliases]: ../settings.md#lint_flake8-import-conventions_extend-aliases
