<!-- 원문: https://docs.astral.sh/ruff/rules/future-annotations-in-stub/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# future-annotations-in-stub (PYI044)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.273">v0.0.273</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27future-annotations-in-stub%27%20OR%20PYI044)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Ffuture_annotations_in_stub.rs#L21" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

스텁 파일에 `from __future__ import annotations` 임포트 문이 있는지 검사합니다.

## 왜 나쁜가요?

스텁은 런타임에 실행되지 않으므로 스텁 파일은 모든 맥락에서 전방 참조를 기본적으로 지원합니다. (스텁 파일은 타입 검사기를 위한 "데이터 파일"로 생각해야 합니다.) 따라서 `from __future__ import annotations` 임포트 문은 아무 효과가 없으며 생략해야 합니다.

## 참고 자료

- [Typing Style Guide](https://typing.python.org/en/latest/guides/writing_stubs.html#language-features)
