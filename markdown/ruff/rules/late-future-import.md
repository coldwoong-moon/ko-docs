<!-- 원문: https://docs.astral.sh/ruff/rules/late-future-import/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# late-future-import (F404)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.34">v0.0.34</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27late-future-import%27%20OR%20F404)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Fimports.rs#L169" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

## 하는 일

파일의 시작 부분에 있지 않은 `__future__` 임포트를 검사합니다.

## 왜 나쁜가요?

`__future__`에서의 임포트는 파일의 시작 부분에서 (docstring을 제외한) 다른 모든 문보다 앞에 있어야 합니다. 다른 곳에 `__future__` 임포트를 사용하는 것은 유효하지 않으며 `SyntaxError`가 발생합니다.

## 예제

```python
from pathlib import Path

from __future__ import annotations
```

다음과 같이 고칩니다.

```python
from __future__ import annotations

from pathlib import Path
```

## 참고 자료

- [Python 문서: future 문](https://docs.python.org/3/reference/simple_stmts.html#future)
