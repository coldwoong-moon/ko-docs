<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-incorrect-pytest-import/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-incorrect-pytest-import (PT013)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.208">v0.0.208</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-incorrect-pytest-import%27%20OR%20PT013)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pytest_style%2Frules%2Fimports.rs#L26" target="_blank">소스 보기</a>
</small>

**[flake8-pytest-style](../rules.md#flake8-pytest-style-pt)** 린터에서 가져온 규칙입니다.

## 하는 일

pytest의 잘못된 임포트를 검사합니다.

## 왜 나쁜가요?

일관성을 위해 `pytest`는 `import pytest`로 임포트하고 그 멤버는 `pytest.xxx.yyy` 형태로 접근해야 합니다

## 예제

```python
import pytest as pt
from pytest import fixture
```

다음과 같이 고칩니다.

```python
import pytest
```
