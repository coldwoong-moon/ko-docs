<!-- 원문: https://docs.astral.sh/ruff/rules/non-empty-stub-body/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# non-empty-stub-body (PYI010)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.253">v0.0.253</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27non-empty-stub-body%27%20OR%20PYI010)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fnon_empty_stub_body.rs#L31" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

비어 있지 않은 함수 스텁 본문을 검사합니다.

## 왜 나쁜가요?

스텁 파일은 런타임에 실행되지 않으며, 타입 검사기나 IDE를 위한 "데이터 파일"로 생각해야 합니다. 이런 목적에서 함수 본문은 불필요합니다.

## 예제

```pyi
def double(x: int) -> int:
    return x * 2
```

다음과 같이 고칩니다.

```pyi
def double(x: int) -> int: ...
```

## 참고 자료

- [Typing 문서 - Writing and Maintaining Stub Files](https://typing.python.org/en/latest/guides/writing_stubs.html)
