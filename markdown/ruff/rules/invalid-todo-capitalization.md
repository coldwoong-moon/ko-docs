<!-- 원문: https://docs.astral.sh/ruff/rules/invalid-todo-capitalization/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# invalid-todo-capitalization (TD006)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.269">v0.0.269</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27invalid-todo-capitalization%27%20OR%20TD006)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_todos%2Frules%2Ftodos.rs#L193" target="_blank">소스 보기</a>
</small>

**[flake8-todos](../rules.md#flake8-todos-td)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

"TODO" 태그의 대소문자가 올바른지(즉 태그가 대문자인지) 검사합니다.

## 왜 나쁜가요?

TODO 주석에서 "TODO"를 대문자로 쓰는 것은 나중에 읽는 사람이 TODO를 더 쉽게 알아볼 수 있게 하는 관례입니다.

## 예제

```python
# todo(charlie): capitalize this
```

다음과 같이 고칩니다.

```python
# TODO(charlie): this is capitalized
```
