<!-- 원문: https://docs.astral.sh/ruff/rules/missing-copyright-notice/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# missing-copyright-notice (CPY001)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.16.0">0.16.0</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27missing-copyright-notice%27%20OR%20CPY001)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_copyright%2Frules%2Fmissing_copyright_notice.rs#L23" target="_blank">소스 보기</a>
</small>

**[flake8-copyright](../rules.md#flake8-copyright-cpy)** 린터에서 가져온 규칙입니다.

## 하는 일

Python 파일에 저작권 고지가 없는 것을 검사합니다.

이 검사는 파일의 처음 4096바이트 안에서만 찾는다는 점에 유의하세요.

## 왜 나쁜가요?

일부 코드베이스에서는 모든 파일의 맨 위에 라이선스 헤더를 두는 것이 일반적입니다. 이 규칙은 라이선스 헤더가 있는지 확인합니다.

## 옵션

- [`lint.flake8-copyright.author`][lint.flake8-copyright.author]
- [`lint.flake8-copyright.min-file-size`][lint.flake8-copyright.min-file-size]
- [`lint.flake8-copyright.notice-rgx`][lint.flake8-copyright.notice-rgx]

[lint.flake8-copyright.author]: ../settings.md#lint_flake8-copyright_author
[lint.flake8-copyright.min-file-size]: ../settings.md#lint_flake8-copyright_min-file-size
[lint.flake8-copyright.notice-rgx]: ../settings.md#lint_flake8-copyright_notice-rgx
