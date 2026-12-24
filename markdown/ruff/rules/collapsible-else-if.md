<!-- 원문: https://docs.astral.sh/ruff/rules/collapsible-else-if/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# collapsible-else-if (PLR5501)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.253">v0.0.253</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27collapsible-else-if%27%20OR%20PLR5501)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fcollapsible_else_if.rs#L54" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

단일 `if` 문으로 이루어진 `else` 블록을 검사합니다.

## 왜 나쁜가요?

`else` 블록에 단일 `if` 문이 들어 있으면 `elif`로 합쳐 들여쓰기 수준을 줄일 수 있습니다.

## 예제

```python
def check_sign(value: int) -> None:
    if value > 0:
        print("Number is positive.")
    else:
        if value < 0:
            print("Number is negative.")
        else:
            print("Number is zero.")
```

다음과 같이 고칩니다.

```python
def check_sign(value: int) -> None:
    if value > 0:
        print("Number is positive.")
    elif value < 0:
        print("Number is negative.")
    else:
        print("Number is zero.")
```

## 수정 안전성

`else` 줄에 후행 주석(예: `else:  # comment`)이 있으면 수정이 그 주석을 삭제하므로 이 수정은 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `if` 문](https://docs.python.org/3/tutorial/controlflow.html#if-statements)
