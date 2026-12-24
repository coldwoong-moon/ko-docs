<!-- 원문: https://docs.astral.sh/ruff/rules/missing-todo-description/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# missing-todo-description (TD005)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.269">v0.0.269</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27missing-todo-description%27%20OR%20TD005)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_todos%2Frules%2Ftodos.rs#L165" target="_blank">소스 보기</a>
</small>

**[flake8-todos](../rules.md#flake8-todos-td)** 린터에서 가져온 규칙입니다.

## 하는 일

"TODO" 태그 뒤에 문제에 대한 설명이 있는지 검사합니다.

## 왜 나쁜가요?

TODO 주석에는 나중에 읽는 사람에게 맥락을 제공할 수 있도록 문제에 대한 설명이 포함되어야 합니다.

## 예제

```python
# TODO(charlie)
```

다음과 같이 고칩니다.

```python
# TODO(charlie): fix some issue
```
