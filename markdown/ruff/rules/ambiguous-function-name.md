<!-- 원문: https://docs.astral.sh/ruff/rules/ambiguous-function-name/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# ambiguous-function-name (E743)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.35">v0.0.35</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27ambiguous-function-name%27%20OR%20E743)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Fambiguous_function_name.rs#L29" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

## 하는 일

문자 'l', 'O', 'I'를 함수 이름으로 사용하는지 검사합니다.

## 왜 나쁜가요?

일부 글꼴에서는 이 문자들을 숫자 1과 0과 구별할 수 없습니다. 'l'을 사용하고 싶다면 대신 'L'을 사용하세요.

## 예제

```python
def l(x): ...
```

다음과 같이 고칩니다.

```python
def long_name(x): ...
```
