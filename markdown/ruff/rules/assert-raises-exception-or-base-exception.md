<!-- 원문: https://docs.astral.sh/ruff/rules/assert-raises-exception-or-base-exception/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# assert-raises-exception-or-base-exception (B017)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.83">v0.0.83</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27assert-raises-exception-or-base-exception%27%20OR%20B017)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fassert_raises_exception_or_base_exception.rs#L32" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

## 하는 일

`Exception`이나 `BaseException`을 잡는 `assertRaises` 및 `pytest.raises` 컨텍스트 관리자를 검사합니다.

## 왜 나쁜가요?

이러한 형태는 모든 `Exception`을 잡으므로, 예를 들어 검사 대상 코드가 `SyntaxError`나 `IndentationError`를 발생시키더라도 테스트가 통과할 수 있습니다.

더 구체적인 예외(내장 또는 사용자 정의)를 단언하거나, 각각 `assertRaisesRegex` 또는 `pytest.raises(..., match=<REGEX>)`를 사용하세요.

## 예제

```python
self.assertRaises(Exception, foo)
```

다음과 같이 고칩니다.

```python
self.assertRaises(SomeSpecificException, foo)
```
