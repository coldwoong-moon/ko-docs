<!-- 원문: https://docs.astral.sh/ruff/rules/builtin-lambda-parameter-shadowing/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# builtin-lambda-parameter-shadowing (A006)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.9.0">0.9.0</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27builtin-lambda-parameter-shadowing%27%20OR%20A006)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_builtins%2Frules%2Fbuiltin_lambda_parameter_shadowing.rs#L24" target="_blank">소스 보기</a>
</small>

**[flake8-builtins](../rules.md#flake8-builtins-a)** 린터에서 가져온 규칙입니다.

## 하는 일

Python 내장 이름과 같은 이름을 사용하는 람다 매개변수를 검사합니다.

## 왜 나쁜가요?

람다 매개변수 이름에 내장 이름을 재사용하면 코드를 읽고 유지 관리하기가 더 어려워지고 알아차리기 어려운 오류가 발생할 수 있습니다. 읽는 사람이 변수를 내장 이름으로 또는 그 반대로 착각할 수 있습니다.

[`lint.flake8-builtins.ignorelist`][lint.flake8-builtins.ignorelist] 구성 옵션을 통해 내장 이름을 이 규칙의 예외로 표시할 수 있습니다.

## 옵션

- [`lint.flake8-builtins.ignorelist`][lint.flake8-builtins.ignorelist]

[lint.flake8-builtins.ignorelist]: ../settings.md#lint_flake8-builtins_ignorelist
