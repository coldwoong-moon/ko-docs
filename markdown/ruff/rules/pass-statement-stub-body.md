<!-- 원문: https://docs.astral.sh/ruff/rules/pass-statement-stub-body/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pass-statement-stub-body (PYI009)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.253">v0.0.253</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pass-statement-stub-body%27%20OR%20PYI009)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fpass_statement_stub_body.rs#L28" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

빈 스텁 본문에 있는 `pass` 문을 검사합니다.

## 왜 나쁜가요?

스타일의 일관성을 위해 스텁 파일에서는 항상 `pass`가 아니라 `...`을 사용해야 합니다.

## 예제

```pyi
def foo(bar: int) -> list[int]: pass
```

다음과 같이 고칩니다.

```pyi
def foo(bar: int) -> list[int]: ...
```

## 참고 자료

- [Typing 문서 - Writing and Maintaining Stub Files](https://typing.python.org/en/latest/guides/writing_stubs.html)
