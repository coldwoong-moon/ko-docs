<!-- 원문: https://docs.astral.sh/ruff/rules/global-at-module-level/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# global-at-module-level (PLW0604)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27global-at-module-level%27%20OR%20PLW0604)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fglobal_at_module_level.rs#L18" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

모듈 수준에서 `global` 키워드를 사용하는 것을 검사합니다.

## 왜 나쁜가요?

`global` 키워드는 함수 안에서 이름이 지역 변수가 아닌 전역 변수를 가리킨다는 것을 나타내는 데 사용합니다.

모듈 수준에서는 모든 이름이 기본적으로 전역이므로 `global` 키워드는 불필요합니다.
