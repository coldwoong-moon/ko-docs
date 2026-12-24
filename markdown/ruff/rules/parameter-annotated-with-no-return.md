<!-- 원문: https://docs.astral.sh/ruff/rules/parameter-annotated-with-no-return/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# parameter-annotated-with-no-return (PYI050)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.272">v0.0.272</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27parameter-annotated-with-no-return%27%20OR%20PYI050)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fparameter_annotated_with_no_return.rs#L44" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

## 하는 일

매개변수 어노테이션에 `typing.NoReturn`(및 `typing_extensions.NoReturn`)을 사용하는 것을 검사합니다.

## 왜 나쁜가요?

매개변수 어노테이션에는 `NoReturn`보다 `Never`를 사용하세요. 매개변수 어노테이션이 "반환하지 않는다"고 말하는 것은 별로 의미가 없으므로, 이런 맥락에서는 `Never`라는 이름이 더 명확합니다.

이는 순전히 스타일에 관한 린트이며, 두 타입은 타입 검사기에서 의미가 동일합니다. 둘 다 Python의 "[바닥 타입][bottom type]"(멤버가 없는 타입)을 나타냅니다.

## 예제

```pyi
from typing import NoReturn

def foo(x: NoReturn): ...
```

다음과 같이 고칩니다.

```pyi
from typing import Never

def foo(x: Never): ...
```

## 참고 자료

- [Python 문서: `typing.Never`](https://docs.python.org/3/library/typing.html#typing.Never)
- [Python 문서: `typing.NoReturn`](https://docs.python.org/3/library/typing.html#typing.NoReturn)

[bottom type]: https://en.wikipedia.org/wiki/Bottom_type
