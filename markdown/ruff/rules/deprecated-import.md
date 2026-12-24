<!-- 원문: https://docs.astral.sh/ruff/rules/deprecated-import/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# deprecated-import (UP035)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.239">v0.0.239</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27deprecated-import%27%20OR%20UP035)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fdeprecated_import.rs#L71" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

지원하는 최소 Python 버전을 기준으로 사용 중단된 임포트의 사용을 검사합니다.

## 왜 나쁜가요?

사용 중단된 임포트는 향후 Python 버전에서 제거될 수 있으므로 새로운 대응 항목으로 바꿔야 합니다.

`typing_extensions`는 이후 Python 버전의 버그 수정과 최적화를 백포트할 수 있으므로, 멤버가 Python 표준 라이브러리에 추가된 뒤에도 `typing_extensions`에서 계속 임포트하는 편이 나은 경우가 있다는 점에 유의하세요. 따라서 이 규칙은 그러한 경우 `typing_extensions`로부터의 임포트를 표시하지 않습니다.

## 예제

```python
from collections import Sequence
```

다음과 같이 고칩니다.

```python
from collections.abc import Sequence
```

## 수정 안전성

임포트를 다시 쓰면 주석이 삭제될 수 있으므로, 임포트 문에 주석이 포함되어 있으면 이 수정은 안전하지 않은 것으로 표시됩니다.
