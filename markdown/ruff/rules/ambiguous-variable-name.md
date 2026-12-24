<!-- 원문: https://docs.astral.sh/ruff/rules/ambiguous-variable-name/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# ambiguous-variable-name (E741)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.34">v0.0.34</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27ambiguous-variable-name%27%20OR%20E741)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Fambiguous_variable_name.rs#L36" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

## 하는 일

문자 'l', 'O', 'I'를 변수 이름으로 사용하는지 검사합니다.

참고: 이 규칙은 모든 스텁 파일(`.pyi` 확장자를 가진 파일)에서 자동으로 비활성화됩니다. 이 규칙은 스텁 작성자와 거의 관련이 없습니다. 잘 작성된 스텁은 런타임 모듈에서 모호한 이름을 가진 변수를 포함하여, 런타임에 존재하는 그대로 해당 .py 파일의 인터페이스를 충실하게 표현하는 것을 목표로 해야 하기 때문입니다.

## 왜 나쁜가요?

일부 글꼴에서는 이 문자들을 숫자 1과 0과 구별할 수 없습니다. 'l'을 사용하고 싶다면 대신 'L'을 사용하세요.

## 예제

```python
l = 0
O = 123
I = 42
```

다음과 같이 고칩니다.

```python
L = 0
o = 123
i = 42
```
