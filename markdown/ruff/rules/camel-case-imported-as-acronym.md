<!-- 원문: https://docs.astral.sh/ruff/rules/camel-case-imported-as-acronym/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# camel-case-imported-as-acronym (N817)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.82">v0.0.82</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27camel-case-imported-as-acronym%27%20OR%20N817)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpep8_naming%2Frules%2Fcamel_case_imported_as_acronym.rs#L45" target="_blank">소스 보기</a>
</small>

**[pep8-naming](../rules.md#pep8-naming-n)** 린터에서 가져온 규칙입니다.

## 하는 일

두문자어로 별칭을 지정한 `CamelCase` 임포트를 검사합니다.

## 왜 나쁜가요?

[PEP 8]은 클래스, 함수, 상수 등의 명명 규칙을 권장합니다. 임포트 이름과 별칭 이름의 명명 스타일이 일치하지 않으면 읽는 사람이 임포트를 다른 종류로 예상할 수 있습니다(예: Python 클래스를 상수로 혼동).

따라서 임포트 별칭은 임포트되는 멤버와 같은 명명 스타일을 따라야 합니다.

이 규칙은 선택적으로 적용할 수 있도록 `camel-case-imported-as-constant`와 별개라는 점에 유의하세요.

또한 [`lint.flake8-import-conventions.aliases`][lint.flake8-import-conventions.aliases] 옵션에 따른 임포트 관례를 따르는 임포트 별칭은 허용된다는 점에 유의하세요.

## 예제

```python
from example import MyClassName as MCN
```

다음과 같이 고칩니다.

```python
from example import MyClassName
```

## 옵션

- [`lint.flake8-import-conventions.aliases`][lint.flake8-import-conventions.aliases]
- [`lint.pep8-naming.ignore-names`][lint.pep8-naming.ignore-names]
- [`lint.pep8-naming.extend-ignore-names`][lint.pep8-naming.extend-ignore-names]

[lint.flake8-import-conventions.aliases]: ../settings.md#lint_flake8-import-conventions_aliases
[lint.pep8-naming.extend-ignore-names]: ../settings.md#lint_pep8-naming_extend-ignore-names
[lint.pep8-naming.ignore-names]: ../settings.md#lint_pep8-naming_ignore-names
[pep 8]: https://peps.python.org/pep-0008/
