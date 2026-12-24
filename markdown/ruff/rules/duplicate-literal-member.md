<!-- 원문: https://docs.astral.sh/ruff/rules/duplicate-literal-member/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# duplicate-literal-member (PYI062)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.6.0">0.6.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27duplicate-literal-member%27%20OR%20PYI062)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fduplicate_literal_member.rs#L43" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`typing.Literal[]` 슬라이스에서 중복된 멤버를 검사합니다.

## 왜 나쁜가요?

중복된 리터럴 멤버는 불필요하므로 제거해야 합니다.

## 예제

```python
from typing import Literal

foo: Literal["a", "b", "a"]
```

다음과 같이 고칩니다.

```python
from typing import Literal

foo: Literal["a", "b"]
```

## 수정 안전성

타입 어노테이션에 주석이 포함되어 있지 않으면 이 규칙의 수정은 안전한 것으로 표시됩니다.

수정이 중첩된 리터럴을 하나의 최상위 리터럴로 평탄화할 수 있지만 어노테이션의 의미는 변하지 않는다는 점에 유의하세요.

## 참고 자료

- [Python 문서: `typing.Literal`](https://docs.python.org/3/library/typing.html#typing.Literal)
