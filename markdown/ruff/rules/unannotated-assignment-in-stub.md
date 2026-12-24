<!-- 원문: https://docs.astral.sh/ruff/rules/unannotated-assignment-in-stub/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unannotated-assignment-in-stub (PYI052)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.269">v0.0.269</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unannotated-assignment-in-stub%27%20OR%20PYI052)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fsimple_defaults.rs#L157" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

## 하는 일

스텁(`.pyi`) 파일에서 어노테이션이 없는 대입을 검사합니다.

## 왜 나쁜가요?

스텁 파일은 타입 힌트를 제공하기 위해 존재하며 실행되지 않습니다. 따라서 스텁 파일의 모든 대입에는 타입 어노테이션이 있어야 합니다.
