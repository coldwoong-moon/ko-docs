<!-- 원문: https://docs.astral.sh/ruff/rules/star-import/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# star-import (F403)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.18">v0.0.18</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27star-import%27%20OR%20F403)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Fimports.rs#L130" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

## 하는 일

와일드카드 임포트 사용을 검사합니다.

## 왜 나쁜가요?

와일드카드 임포트(예: `from module import *`)를 사용하면 현재 네임스페이스에서 어떤 심벌을 사용할 수 있는지, 그리고 어느 모듈에서 임포트했는지 파악하기 어렵습니다. [PEP 8]에서도 사용을 권장하지 않습니다.

## 예제

```python
from math import *


def area(radius):
    return pi * radius**2
```

다음과 같이 고칩니다.

```python
from math import pi


def area(radius):
    return pi * radius**2
```

[pep 8]: https://peps.python.org/pep-0008/#imports
