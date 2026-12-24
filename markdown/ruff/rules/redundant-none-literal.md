<!-- 원문: https://docs.astral.sh/ruff/rules/redundant-none-literal/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# redundant-none-literal (PYI061)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.13.0">0.13.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27redundant-none-literal%27%20OR%20PYI061)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fredundant_none_literal.rs#L56" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

중복된 `Literal[None]` 어노테이션을 검사합니다.

## 왜 나쁜가요?

`Literal[None]`은 유효한 타입 어노테이션이지만 의미상 `None`과 동등합니다. 일관성과 가독성을 위해 `Literal[None]`보다 `None`을 사용하세요.

## 예제

```python
from typing import Literal

Literal[None]
Literal[1, 2, 3, "foo", 5, None]
```

다음과 같이 고칩니다.

```python
from typing import Literal

None
Literal[1, 2, 3, "foo", 5] | None
```

## 수정의 안전성과 제공 여부

Python 파일에서 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. `Literal[...]`을 바꾸면 `typing.get_args`의 결과처럼 런타임에 보이는 어노테이션 객체가 달라질 수 있기 때문입니다.

스텁 파일에서는 리터럴에 주석이 포함된 경우를 제외하고 수정이 안전한 것으로 표시됩니다.

수정을 적용하면 `None | None` 형태의 표현식에서 `TypeError`가 발생하는 경우, 또는 `typing.Optional` 심벌을 임포트할 수 없고 Python 버전이 3.9 이하인 경우에는 현재 수정이 제공되지 않습니다.

## 참고 자료

- [Typing 문서: Legal parameters for `Literal` at type check time](https://typing.python.org/en/latest/spec/literal.html#legal-parameters-for-literal-at-type-check-time)
