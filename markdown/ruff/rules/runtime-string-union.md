<!-- 원문: https://docs.astral.sh/ruff/rules/runtime-string-union/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# runtime-string-union (TC010)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.8.0">0.8.0</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27runtime-string-union%27%20OR%20TC010)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_type_checking%2Frules%2Fruntime_string_union.rs#L68" target="_blank">소스 보기</a>
</small>

**[flake8-type-checking](../rules.md#flake8-type-checking-tc)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`X | Y` 스타일의 유니온 타입에 문자열 리터럴이 있는지 검사합니다.

## 왜 나쁜가요?

[PEP 604]에서는 `|` 연산자를 기반으로 한 새로운 유니온 타입 어노테이션 문법을 도입했습니다.

일반적으로 Python의 타입 어노테이션은 런타임 평가를 피하기 위해 문자열로 감쌀 수 있지만, `X | Y` 스타일의 유니온 타입 안에서 문자열 멤버를 사용하면 런타임 오류가 발생합니다.

대신 따옴표를 제거하거나, 유니온 *전체*를 따옴표로 감싸거나, `from __future__ import annotations`를 사용하여 어노테이션의 런타임 평가를 완전히 비활성화하세요.

## 예제

```python
var: "Foo" | None


class Foo: ...
```

다음과 같이 고칩니다.

```python
from __future__ import annotations

var: Foo | None


class Foo: ...
```

또는 따옴표를 확장하여 유니온 전체를 포함하세요.

```python
var: "Foo | None"


class Foo: ...
```

## 미리 보기

미리 보기 모드에서는 이 규칙에 수정이 제공됩니다.

## 수정 안전성

이 수정은 주석을 제거하지 않는 한 안전합니다. 유니온이 여러 줄에 걸쳐 있으면 주석이 제거될 수 있습니다.

## 참고 자료

- [PEP 563 - Postponed Evaluation of Annotations](https://peps.python.org/pep-0563/)
- [PEP 604 – Allow writing union types as `X | Y`](https://peps.python.org/pep-0604/)

[pep 604]: https://peps.python.org/pep-0604/
