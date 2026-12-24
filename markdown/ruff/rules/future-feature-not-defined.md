<!-- 원문: https://docs.astral.sh/ruff/rules/future-feature-not-defined/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# future-feature-not-defined (F407)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.34">v0.0.34</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27future-feature-not-defined%27%20OR%20F407)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Ffuture_feature_not_defined.rs#L16" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

## 하는 일

현재 Python 버전에 정의되어 있지 않은 `__future__` 임포트를 검사합니다.

## 왜 나쁜가요?

`__future__` 모듈에서 정의되지 않았거나 지원되지 않는 멤버를 임포트하면 `SyntaxError`가 발생합니다.

## 참고 자료

- [Python 문서: `__future__`](https://docs.python.org/3/library/__future__.html)
