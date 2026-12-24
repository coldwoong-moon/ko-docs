<!-- 원문: https://docs.astral.sh/ruff/rules/self-assigning-variable/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# self-assigning-variable (PLW0127)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.281">v0.0.281</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27self-assigning-variable%27%20OR%20PLW0127)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fself_assigning_variable.rs#L27" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

변수의 자기 대입을 검사합니다.

## 왜 나쁜가요?

변수를 자기 자신에게 대입하는 것은 중복이며 실수일 가능성이 높습니다.

## 예제

```python
country = "Poland"
country = country
```

다음과 같이 고칩니다.

```python
country = "Poland"
```
