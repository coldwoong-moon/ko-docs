<!-- 원문: https://docs.astral.sh/ruff/rules/invalid-formatter-suppression-comment/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# invalid-formatter-suppression-comment (RUF028)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.12.0">0.12.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27invalid-formatter-suppression-comment%27%20OR%20RUF028)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Finvalid_formatter_suppression_comment.rs#L58" target="_blank">소스 보기</a>
</small>

항상 자동으로 수정할 수 있습니다.

## 하는 일

효과가 없거나 Ruff의 포매터와 호환되지 않는 포매터 억제 주석을 검사합니다.

## 왜 나쁜가요?

실제로 서식 지정을 막지 못하는 억제 주석이 있으면 포매터를 실행할 때 의도하지 않은 변경이 발생할 수 있습니다.

## 예제

다음 예에서는 모든 억제 주석이 규칙 위반을 일으킵니다.

```python
def decorator():
    pass


@decorator
# fmt: off
def example():
    if True:
        # fmt: skip
        expression = [
            # fmt: off
            1,
            2,
        ]
        # yapf: disable
    # fmt: on
    # yapf: enable
```

## 수정 안전성

이 수정은 유효하지 않은 억제 주석을 사용자가 의도했을 가능성이 더 높은 유효한 위치로 옮기려고 하지 않고 삭제하므로 항상 안전하지 않은 것으로 표시됩니다.
