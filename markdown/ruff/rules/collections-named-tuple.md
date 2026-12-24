<!-- 원문: https://docs.astral.sh/ruff/rules/collections-named-tuple/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# collections-named-tuple (PYI024)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.271">v0.0.271</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27collections-named-tuple%27%20OR%20PYI024)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fcollections_named_tuple.rs#L39" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

## 하는 일

`collections.namedtuple`의 사용을 검사합니다.

## 왜 나쁜가요?

`typing.NamedTuple`은 `collections.namedtuple`의 "타입이 지정된 버전"입니다.

`typing.NamedTuple`을 상속하면 `collections.namedtuple` 팩토리 함수를 사용하는 것과 같은 방식으로 사용자 지정 `tuple` 하위 클래스가 만들어집니다. 그러나 `typing.NamedTuple`을 사용하면 클래스의 각 필드에 타입 어노테이션을 제공할 수 있습니다. 따라서 타입 검사기가 더 많은 정보를 활용하여 코드를 더 정밀하게 분석할 수 있습니다.

## 예제

```pyi
from collections import namedtuple

Person = namedtuple("Person", ["name", "age"])
```

다음과 같이 고칩니다.

```pyi
from typing import NamedTuple

class Person(NamedTuple):
    name: str
    age: int
```
