<!-- 원문: https://docs.astral.sh/ruff/rules/invalid-module-name/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# invalid-module-name (N999)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.248">v0.0.248</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27invalid-module-name%27%20OR%20N999)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpep8_naming%2Frules%2Finvalid_module_name.rs#L45" target="_blank">소스 보기</a>
</small>

**[pep8-naming](../rules.md#pep8-naming-n)** 린터에서 가져온 규칙입니다.

## 하는 일

`snake_case` 이름 지정 규칙을 따르지 않거나 그 밖의 이유로 유효하지 않은 모듈 이름을 검사합니다.

## 왜 나쁜가요?

[PEP 8]은 모듈 이름에 `snake_case` 이름 지정 규칙을 사용하도록 권장합니다.

> 모듈은 모두 소문자로 된 짧은 이름을 가져야 합니다. 가독성이 좋아진다면 모듈 이름에 밑줄을
> 사용할 수 있습니다. Python 패키지도 모두 소문자로 된 짧은 이름을 가져야 하지만,
> 밑줄 사용은 권장되지 않습니다.
>
> C 또는 C++로 작성된 확장 모듈에 더 높은 수준의(예: 더 객체 지향적인) 인터페이스를
> 제공하는 Python 모듈이 딸려 있는 경우, C/C++ 모듈의 이름은
> 밑줄로 시작합니다(예: `_socket`).

또한 Python 모듈을 임포트할 수 있으려면 이름이 유효한 식별자여야 합니다. 따라서 숫자로 시작하거나 `import`, `class`와 같은 하드 키워드와 충돌할 수 없습니다.

## 예제

- `example-module-name`이나 `example module name` 대신 `example_module_name`을 사용합니다.
- `ExampleModule` 대신 `example_module`을 사용합니다.

## 옵션

- [`lint.pep8-naming.ignore-names`][lint.pep8-naming.ignore-names]

[lint.pep8-naming.ignore-names]: ../settings.md#lint_pep8-naming_ignore-names
[pep 8]: https://peps.python.org/pep-0008/#package-and-module-names
