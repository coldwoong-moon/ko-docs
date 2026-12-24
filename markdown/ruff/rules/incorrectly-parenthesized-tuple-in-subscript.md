<!-- 원문: https://docs.astral.sh/ruff/rules/incorrectly-parenthesized-tuple-in-subscript/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# incorrectly-parenthesized-tuple-in-subscript (RUF031)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.7">0.5.7</a>부터) ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27incorrectly-parenthesized-tuple-in-subscript%27%20OR%20RUF031)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fincorrectly_parenthesized_tuple_in_subscript.rs#L41" target="_blank">소스 보기</a>
</small>

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

첨자 안의 비어 있지 않은 튜플을 괄호로 묶을지에 대해 스타일이 일관되는지 검사합니다.

이 위반의 정확한 성격은 [`lint.ruff.parenthesize-tuple-in-subscript`][lint.ruff.parenthesize-tuple-in-subscript] 설정에 따라 달라집니다. 기본적으로는 괄호를 사용하는 것이 위반으로 간주됩니다.

"타입 지정 맥락"(타입 어노테이션, 타입 별칭, 첨자가 붙은 기반 클래스) 안에는 자체적인 관례가 있으므로 이 규칙이 적용되지 않습니다.

## 왜 나쁜가요?

일관성을 유지하는 것이 좋으며, 코드베이스에 따라 어느 한쪽 관례가 선호될 수 있습니다.

## 예제

```python
directions = {(0, 1): "North", (1, 0): "East", (0, -1): "South", (-1, 0): "West"}
directions[(0, 1)]
```

다음과 같이 고칩니다(기본 설정 기준).

```python
directions = {(0, 1): "North", (1, 0): "East", (0, -1): "South", (-1, 0): "West"}
directions[0, 1]
```

## 옵션

- [`lint.ruff.parenthesize-tuple-in-subscript`][lint.ruff.parenthesize-tuple-in-subscript]

[lint.ruff.parenthesize-tuple-in-subscript]: ../settings.md#lint_ruff_parenthesize-tuple-in-subscript
