<!-- 원문: https://docs.astral.sh/ruff/rules/useless-contextlib-suppress/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# useless-contextlib-suppress (B022)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.118">v0.0.118</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27useless-contextlib-suppress%27%20OR%20B022)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fuseless_contextlib_suppress.rs#L41" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

## 하는 일

인수가 없는 `contextlib.suppress`를 검사합니다.

## 왜 나쁜가요?

`contextlib.suppress`는 예외를 억제하는 컨텍스트 관리자입니다. 둘러싼 블록 안에서 억제할 예외를 인수로 받습니다. 예외를 지정하지 않으면 컨텍스트 관리자가 어떤 예외도 억제하지 않으므로 중복입니다.

`contextlib.suppress` 호출에 예외를 추가하거나 컨텍스트 관리자를 완전히 제거하는 것을 고려하세요.

## 예제

```python
import contextlib

with contextlib.suppress():
    foo()
```

다음과 같이 고칩니다.

```python
import contextlib

with contextlib.suppress(Exception):
    foo()
```

## 참고 자료

- [Python 문서: `contextlib.suppress`](https://docs.python.org/3/library/contextlib.html#contextlib.suppress)
