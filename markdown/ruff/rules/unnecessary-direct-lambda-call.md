<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-direct-lambda-call/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-direct-lambda-call (PLC3002)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.153">v0.0.153</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-direct-lambda-call%27%20OR%20PLC3002)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Funnecessary_direct_lambda_call.rs#L29" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

람다 표현식을 불필요하게 직접 호출하는지 검사합니다.

## 왜 나쁜가요?

람다 표현식을 직접 호출하는 것은 불필요합니다. 가독성을 높이기 위해 표현식을 인라인으로 실행할 수 있습니다.

## 예제

```python
area = (lambda r: 3.14 * r**2)(radius)
```

다음과 같이 고칩니다.

```python
area = 3.14 * radius**2
```

## 참고 자료

- [Python 문서: 람다](https://docs.python.org/3/reference/expressions.html#lambda)
