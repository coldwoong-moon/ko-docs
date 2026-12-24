<!-- 원문: https://docs.astral.sh/ruff/rules/deprecated-mock-import/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# deprecated-mock-import (UP026)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.206">v0.0.206</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27deprecated-mock-import%27%20OR%20UP026)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fdeprecated_mock_import.rs#L58" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`unittest.mock`으로 바꿔야 하는 `mock` 모듈의 임포트를 검사합니다.

## 왜 나쁜가요?

Python 3.3부터 `mock`은 `unittest.mock`이라는 이름으로 표준 라이브러리에 포함되어 있습니다. `mock` 패키지는 사용 중단되었으므로 대신 `unittest.mock`을 사용하세요.

## 예제

```python
import mock
```

다음과 같이 고칩니다.

```python
from unittest import mock
```

## 옵션

`isort` 구성에서 `mock` 임포트를 요구하는 경우에는 이 규칙이 발생하지 않습니다.

- [`lint.isort.required-imports`][lint.isort.required-imports]

## 참고 자료

- [Python 문서: `unittest.mock`](https://docs.python.org/3/library/unittest.mock.html)
- [PyPI: `mock`](https://pypi.org/project/mock/)

[lint.isort.required-imports]: ../settings.md#lint_isort_required-imports
