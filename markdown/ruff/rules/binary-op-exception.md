<!-- 원문: https://docs.astral.sh/ruff/rules/binary-op-exception/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# binary-op-exception (PLW0711)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.258">v0.0.258</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27binary-op-exception%27%20OR%20PLW0711)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fbinary_op_exception.rs#L50" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

이항 연산(`and` 또는 `or`)으로 여러 예외를 잡으려고 하는 `except` 절을 검사합니다.

## 왜 나쁜가요?

이항 연산은 여러 예외를 잡지 않습니다. 대신 이항 연산이 먼저 평가되고 *그* 연산의 결과가 잡힙니다(`or` 연산의 경우 보통 목록의 첫 번째 예외입니다). 이는 원하는 동작인 경우가 거의 없습니다.

## 예제

```python
try:
    pass
except A or B:
    pass
```

다음과 같이 고칩니다.

```python
try:
    pass
except (A, B):
    pass
```
