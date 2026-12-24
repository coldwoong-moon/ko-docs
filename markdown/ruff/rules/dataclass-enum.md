<!-- 원문: https://docs.astral.sh/ruff/rules/dataclass-enum/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# dataclass-enum (RUF049)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.12.0">0.12.0</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27dataclass-enum%27%20OR%20RUF049)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fdataclass_enum.rs#L48" target="_blank">소스 보기</a>
</small>

## 하는 일

`@dataclass`로도 데코레이트된 enum 클래스를 검사합니다.

## 왜 나쁜가요?

enum을 `@dataclass()`로 데코레이트해도 런타임에 오류가 발생하지는 않지만 잘못된 결과가 나올 수 있습니다.

```python
@dataclass
class E(Enum):
    A = 1
    B = 2

print(E.A == E.B)  # True
```

## 예제

```python
from dataclasses import dataclass
from enum import Enum


@dataclass
class E(Enum): ...
```

다음과 같이 고칩니다.

```python
from enum import Enum


class E(Enum): ...
```

## 참고 자료

- [Python 문서: Enum HOWTO § Dataclass 지원](https://docs.python.org/3/howto/enum.html#dataclass-support)
