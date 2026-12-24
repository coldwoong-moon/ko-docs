<!-- 원문: https://docs.astral.sh/ruff/rules/too-many-nested-blocks/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# too-many-nested-blocks (PLR1702)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.1.15">v0.1.15</a>부터) ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27too-many-nested-blocks%27%20OR%20PLR1702)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Ftoo_many_nested_blocks.rs#L22" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

중첩된 블록이 너무 많은 함수나 메서드를 검사합니다.

기본적으로 이 규칙은 중첩된 블록을 최대 5개까지 허용합니다. [`lint.pylint.max-nested-blocks`][lint.pylint.max-nested-blocks] 옵션으로 구성할 수 있습니다.

## 왜 나쁜가요?

중첩된 블록이 너무 많은 함수나 메서드는 이해하고 유지 관리하기 어렵습니다.

## 옵션

- [`lint.pylint.max-nested-blocks`][lint.pylint.max-nested-blocks]

[lint.pylint.max-nested-blocks]: ../settings.md#lint_pylint_max-nested-blocks
