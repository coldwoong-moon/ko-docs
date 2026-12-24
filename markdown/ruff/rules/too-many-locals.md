<!-- 원문: https://docs.astral.sh/ruff/rules/too-many-locals/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# too-many-locals (PLR0914)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.1.9">v0.1.9</a>부터) ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27too-many-locals%27%20OR%20PLR0914)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Ftoo_many_locals.rs#L23" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

지역 변수가 너무 많은 함수를 검사합니다.

기본적으로 이 규칙은 [`lint.pylint.max-locals`][lint.pylint.max-locals] 옵션의 구성에 따라 지역 변수를 최대 15개까지 허용합니다.

## 왜 나쁜가요?

지역 변수가 많은 함수는 이해하고 유지 관리하기 어렵습니다.

지역 변수가 많은 함수를 대입이 더 적은 작은 함수로 리팩터링하는 것을 고려하세요.

## 옵션

- [`lint.pylint.max-locals`][lint.pylint.max-locals]

[lint.pylint.max-locals]: ../settings.md#lint_pylint_max-locals
