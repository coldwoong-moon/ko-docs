<!-- 원문: https://docs.astral.sh/ruff/rules/redundant-bool-literal/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# redundant-bool-literal (RUF038)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.8.0">0.8.0</a>부터) ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27redundant-bool-literal%27%20OR%20RUF038)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fredundant_bool_literal.rs#L58" target="_blank">소스 보기</a>
</small>

경우에 따라 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`Literal[True, False]` 타입 어노테이션을 검사합니다.

## 왜 나쁜가요?

타입 어노테이션에서 `Literal[True, False]`는 `bool`로 바꿀 수 있습니다. 의미는 같으면서 더 간결하고 읽기 쉽습니다.

`bool` 타입에는 정확히 두 개의 상수 인스턴스 `True`와 `False`가 있습니다. [mypy] 같은 정적 타입 검사기는 타입 어노테이션에서 `Literal[True, False]`를 `bool`과 동등하게 취급합니다.

## 예제

```python
from typing import Literal

x: Literal[True, False]
y: Literal[True, False, "hello", "world"]
```

다음과 같이 고칩니다.

```python
from typing import Literal

x: bool
y: Literal["hello", "world"] | bool
```

## 수정 안전성

이 규칙의 수정은 코드의 의미를 바꿀 수 있으므로 안전하지 않은 것으로 표시됩니다. 구체적으로는 다음과 같습니다.

- 불리언 인수를 `Literal[True]`와 `Literal[False]`로 오버로드할 때 타입 검사기가 `bool`을 동등하게 취급하지 않을 수 있습니다(예: [#14764] 및 [#5421] 참고).
- `bool`은 `Literal[True, False]`와 엄밀하게 동등하지 않습니다. `bool`은 `int`의 서브클래스이며, 타입 어노테이션을 숫자 컨텍스트에서 사용하는 경우에는 이 규칙이 적용되지 않을 수 있습니다.

또한 `Literal` 슬라이스에 줄 끝 주석이 포함되어 있을 수 있으며, 수정하면 이 주석이 제거됩니다.

## 참고 자료

- [Typing 문서: Legal parameters for `Literal` at type check time](https://typing.python.org/en/latest/spec/literal.html#legal-parameters-for-literal-at-type-check-time)
- [Python 문서: 불리언 타입 - `bool`](https://docs.python.org/3/library/stdtypes.html#boolean-type-bool)

[#14764]: https://github.com/python/mypy/issues/14764
[#5421]: https://github.com/microsoft/pyright/issues/5421
[mypy]: https://github.com/python/mypy/blob/master/mypy/typeops.py#L985
