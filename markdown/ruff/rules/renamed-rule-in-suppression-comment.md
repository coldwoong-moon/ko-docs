<!-- 원문: https://docs.astral.sh/ruff/rules/renamed-rule-in-suppression-comment/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# renamed-rule-in-suppression-comment (RUF101)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.6.0">0.6.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27renamed-rule-in-suppression-comment%27%20OR%20RUF101)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Frenamed_rule_in_suppression_comment.rs#L34" target="_blank">소스 보기</a>
</small>

항상 자동으로 수정할 수 있습니다.

## 하는 일

리디렉션된 규칙 코드를 사용하는 `noqa` 지시문을 검사합니다.

[`preview`][preview] 모드에서는 `ruff: ignore`, `ruff: file-ignore`, `ruff: disable`, `ruff: enable` 주석에 있는 리디렉션된 규칙 코드와 이름도 검사합니다.

## 왜 나쁜가요?

Ruff의 규칙 코드나 이름이 리디렉션되었다는 것은 해당 규칙이 다른 규칙, 코드, 이름으로 대체되어 사용 중단되었다는 뜻입니다. 코드베이스를 일관되고 최신 상태로 유지하려면 사용 중단된 규칙 코드나 이름 대신 정식 규칙 코드나 이름을 사용하는 것이 좋습니다.

## 수정 안전성

범위 억제의 경우 리디렉션된 코드나 이름을 바꾸면 `ruff: disable` 지시문과 짝이 되는 `ruff: enable` 지시문이 달라질 수 있으므로 수정이 안전하지 않은 것으로 표시됩니다.

## 예제

```python
x = eval(command)  # noqa: PGH001
```

다음과 같이 고칩니다.

```python
x = eval(command)  # noqa: S307
```

[preview]: ../settings.md#preview
