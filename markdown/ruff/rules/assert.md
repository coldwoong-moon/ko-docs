<!-- 원문: https://docs.astral.sh/ruff/rules/assert/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# assert (S101)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.116">v0.0.116</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27assert%27%20OR%20S101)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fassert_used.rs#L39" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

`assert` 키워드의 사용을 검사합니다.

## 왜 나쁜가요?

단언은 최적화를 요청하여 Python을 실행할 때(즉 `-O` 플래그가 있을 때) 제거되며, 이는 프로덕션 환경에서 흔한 관행입니다. 따라서 사용자 입력의 런타임 유효성 검사나 인터페이스 제약 조건의 강제에 단언을 사용해서는 안 됩니다.

`assert`를 사용하는 대신 의미 있는 오류를 발생시키는 것을 고려하세요.

이 규칙은 `TYPE_CHECKING` 블록 안의 단언은 타입 검사기를 만족시키는 데 필요하다고 가정하여 예외로 둡니다.

## 예제

```python
assert x > 0, "Expected positive value."
```

다음과 같이 고칩니다.

```python
if not x > 0:
    raise ValueError("Expected positive value.")

# or even better:
if x <= 0:
    raise ValueError("Expected positive value.")
```
