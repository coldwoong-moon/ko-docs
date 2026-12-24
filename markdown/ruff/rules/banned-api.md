<!-- 원문: https://docs.astral.sh/ruff/rules/banned-api/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# banned-api (TID251)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.201">v0.0.201</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27banned-api%27%20OR%20TID251)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_tidy_imports%2Frules%2Fbanned_api.rs#L29" target="_blank">소스 보기</a>
</small>

**[flake8-tidy-imports](../rules.md#flake8-tidy-imports-tid)** 린터에서 가져온 규칙입니다.

## 하는 일

금지된 임포트를 검사합니다.

## 왜 나쁜가요?

프로젝트에서 특정 모듈이나 모듈 멤버를 임포트하거나 접근하지 못하게 하고 싶을 수 있습니다.

보안이나 기타 회사 정책이 외부 Python 라이브러리 임포트에 제한을 두는 이유가 될 수 있습니다. 어떤 프로젝트에서는 언어 자체로는 강제할 수 없는, 특정 모듈이나 모듈 멤버의 사용에 관한 관례를 채택할 수도 있습니다.

이 규칙은 특정 임포트 관례를 프로젝트 전체에 자동으로 강제합니다.

## 옵션

- [`lint.flake8-tidy-imports.banned-api`][lint.flake8-tidy-imports.banned-api]
- [`lint.flake8-tidy-imports.extend-banned-api`][lint.flake8-tidy-imports.extend-banned-api]

[lint.flake8-tidy-imports.banned-api]: ../settings.md#lint_flake8-tidy-imports_banned-api
[lint.flake8-tidy-imports.extend-banned-api]: ../settings.md#lint_flake8-tidy-imports_extend-banned-api
