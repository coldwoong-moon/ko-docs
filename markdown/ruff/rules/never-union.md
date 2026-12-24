<!-- 원문: https://docs.astral.sh/ruff/rules/never-union/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# never-union (RUF020)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.0">v0.2.0</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27never-union%27%20OR%20RUF020)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fnever_union.rs#L43" target="_blank">소스 보기</a>
</small>

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

유니온 타입에서 `typing.NoReturn`과 `typing.Never`의 사용을 검사합니다.

## 왜 나쁜가요?

`typing.NoReturn`과 `typing.Never`는 함수가 절대 반환하지 않거나 타입에 값이 없음을 나타내는 데 사용하는 특별한 타입입니다.

예를 들어 `typing.Never | T`는 `T`와 동등하므로, 유니온 타입에 `typing.NoReturn`이나 `typing.Never`를 포함하는 것은 중복입니다.

## 예제

```python
from typing import Never


def func() -> Never | int: ...
```

다음과 같이 고칩니다.

```python
def func() -> int: ...
```

## 수정 안전성

이 규칙의 수정은 유니온 타입에 주석이 포함된 경우를 제외하고 안전한 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `typing.Never`](https://docs.python.org/3/library/typing.html#typing.Never)
- [Python 문서: `typing.NoReturn`](https://docs.python.org/3/library/typing.html#typing.NoReturn)
