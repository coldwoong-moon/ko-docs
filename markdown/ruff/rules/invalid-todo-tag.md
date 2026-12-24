<!-- 원문: https://docs.astral.sh/ruff/rules/invalid-todo-tag/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# invalid-todo-tag (TD001)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.269">v0.0.269</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27invalid-todo-tag%27%20OR%20TD001)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_todos%2Frules%2Ftodos.rs#L34" target="_blank">소스 보기</a>
</small>

**[flake8-todos](../rules.md#flake8-todos-td)** 린터에서 가져온 규칙입니다.

## 하는 일

TODO 주석에 "TODO" 표시가 붙어 있는지 검사합니다.

## 왜 나쁜가요?

모호한 태그는 코드의 가시성을 떨어뜨리고 방치된 TODO로 이어질 수 있습니다. 예를 들어 주석에 "TODO"가 아닌 "FIXME" 태그가 붙어 있으면 나중에 읽는 사람이 놓칠 수 있습니다.

이 규칙은 "FIXME"와 "XXX" 태그만 잘못된 것으로 표시한다는 점에 유의하세요.

## 예제

```python
# FIXME(ruff): this should get fixed!
```

다음과 같이 고칩니다.

```python
# TODO(ruff): this is now fixed!
```
