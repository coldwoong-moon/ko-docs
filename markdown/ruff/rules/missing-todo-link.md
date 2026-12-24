<!-- 원문: https://docs.astral.sh/ruff/rules/missing-todo-link/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# missing-todo-link (TD003)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.269">v0.0.269</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27missing-todo-link%27%20OR%20TD003)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_todos%2Frules%2Ftodos.rs#L107" target="_blank">소스 보기</a>
</small>

**[flake8-todos](../rules.md#flake8-todos-td)** 린터에서 가져온 규칙입니다.

## 하는 일

TODO 주석이 관련 이슈나 티켓의 링크와 연결되어 있는지 검사합니다.

## 왜 나쁜가요?

TODO 근처에 이슈 링크를 포함하면 해결하는 사람이 문제에 대한 맥락을 파악하기가 더 쉬워집니다.

## 예제

```python
# TODO: this link has no issue
```

다음 중 하나로 고칩니다.

```python
# TODO(charlie): this comment has an issue link
# https://github.com/astral-sh/ruff/issues/3870

# TODO(charlie): this comment has a 3-digit issue code
# 003

# TODO(charlie): https://github.com/astral-sh/ruff/issues/3870
# this comment has an issue link

# TODO(charlie): #003 this comment has a 3-digit issue code
# with leading character `#`

# TODO(charlie): this comment has an issue code (matches the regex `[A-Z]+\-?\d+`)
# SIXCHR-003
```
