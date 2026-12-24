<!-- 원문: https://docs.astral.sh/ruff/rules/possibly-undefined-name-with-star-import/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# possibly-undefined-name-with-star-import (F405)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.44">v0.0.44</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27possibly-undefined-name-with-star-import%27%20OR%20F405)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Fimports.rs#L214" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

## 하는 일

정의되지 않았을 수 있지만 와일드카드 임포트에서 정의되었을 수도 있는 이름을 검사합니다.

## 왜 나쁜가요?

와일드카드 임포트(예: `from module import *`)를 사용하면 현재 네임스페이스에서 어떤 심볼을 사용할 수 있는지 판단하기 어렵습니다. 모듈에 와일드카드 임포트가 있고 현재 네임스페이스의 이름이 명시적으로 정의되거나 임포트되지 않았다면, 그 이름이 정의되지 않은 것인지 와일드카드 임포트로 임포트된 것인지 불분명합니다.

이름이 와일드카드 임포트를 통해 정의된 것이 *맞다면*, 혼란을 피하기 위해 해당 멤버를 명시적으로 임포트해야 합니다.

이름이 와일드카드 임포트에 정의되어 있지 *않다면*, 이름을 정의하거나 임포트해야 합니다.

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
