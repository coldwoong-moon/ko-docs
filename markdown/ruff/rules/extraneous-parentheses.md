<!-- 원문: https://docs.astral.sh/ruff/rules/extraneous-parentheses/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# extraneous-parentheses (UP034)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.228">v0.0.228</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27extraneous-parentheses%27%20OR%20UP034)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fextraneous_parentheses.rs#L28" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

불필요한 괄호를 검사합니다.

## 왜 나쁜가요?

불필요한 괄호는 군더더기이므로, 의미를 동일하게 유지하면서 가독성을 높이기 위해 제거할 수 있습니다.

## 예제

```python
print(("Hello, world"))
```

다음과 같이 고칩니다.

```python
print("Hello, world")
```
