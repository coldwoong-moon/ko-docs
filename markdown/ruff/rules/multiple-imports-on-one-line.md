<!-- 원문: https://docs.astral.sh/ruff/rules/multiple-imports-on-one-line/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# multiple-imports-on-one-line (E401)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.191">v0.0.191</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27multiple-imports-on-one-line%27%20OR%20E401)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Fmultiple_imports_on_one_line.rs#L34" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

한 줄에 있는 여러 임포트를 검사합니다.

## 왜 나쁜가요?

[PEP 8]에 따르면 "임포트는 보통 별도의 줄에 있어야 합니다."

## 예제

```python
import sys, os
```

다음과 같이 고칩니다.

```python
import os
import sys
```

[pep 8]: https://peps.python.org/pep-0008/#imports
