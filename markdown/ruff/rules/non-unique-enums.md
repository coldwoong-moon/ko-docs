<!-- 원문: https://docs.astral.sh/ruff/rules/non-unique-enums/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# non-unique-enums (PIE796)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.224">v0.0.224</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27non-unique-enums%27%20OR%20PIE796)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pie%2Frules%2Fnon_unique_enums.rs#L44" target="_blank">소스 보기</a>
</small>

**[flake8-pie](../rules.md#flake8-pie-pie)** 린터에서 가져온 규칙입니다.

## 하는 일

중복된 값이 있는 열거형을 검사합니다.

## 왜 나쁜가요?

열거형의 값은 고유해야 합니다. 고유하지 않은 값은 불필요하며 실수일 가능성이 높습니다.

## 예제

```python
from enum import Enum


class Foo(Enum):
    A = 1
    B = 2
    C = 1
```

다음과 같이 고칩니다.

```python
from enum import Enum


class Foo(Enum):
    A = 1
    B = 2
    C = 3
```

## 참고 자료

- [Python 문서: `enum.Enum`](https://docs.python.org/3/library/enum.html#enum.Enum)
