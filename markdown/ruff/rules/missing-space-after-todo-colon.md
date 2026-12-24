<!-- 원문: https://docs.astral.sh/ruff/rules/missing-space-after-todo-colon/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# missing-space-after-todo-colon (TD007)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.269">v0.0.269</a>에서 추가 ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27missing-space-after-todo-colon%27%20OR%20TD007)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_todos%2Frules%2Ftodos.rs#L231" target="_blank">소스 보기</a>
</small>

**[flake8-todos](../rules.md#flake8-todos-td)** 린터에서 가져온 규칙입니다.

## 하는 일

"TODO" 태그 뒤의 콜론 다음에 공백이 있는지 검사합니다.

## 왜 나쁜가요?

"TODO" 태그 뒤에는 보통 괄호로 묶은 작성자 이름, 콜론, 공백, 문제에 대한 설명이 이 순서대로 옵니다.

이 패턴에서 벗어나면 일관되지 않고 관용적이지 않은 주석이 될 수 있습니다.

## 예제

```python
# TODO(charlie):fix this
```

다음과 같이 고칩니다.

```python
# TODO(charlie): fix this
```
