<!-- 원문: https://docs.astral.sh/ruff/rules/non-module-level-star-import/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# non-module-level-star-import (F406)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.37">v0.0.37</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27non-module-level-star-import%27%20OR%20F406)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Fimports.rs#L256" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

## 하는 일

모듈 네임스페이스 밖에서 와일드카드 임포트를 사용하는 것을 검사합니다.

## 왜 나쁜가요?

모듈 네임스페이스 밖(예: 함수 안)에서 와일드카드 임포트를 사용하면 임포트가 지역 변수를 가릴 수 있으므로 혼란으로 이어질 수 있습니다.

와일드카드 임포트는 [PEP 8]에서 권장되지 않지만, 필요한 경우에는 모듈 네임스페이스(즉 모듈의 최상위 수준)에 두어야 합니다.

## 예제

```python
def foo():
    from math import *
```

다음과 같이 고칩니다.

```python
from math import *


def foo(): ...
```

[pep 8]: https://peps.python.org/pep-0008/#imports
