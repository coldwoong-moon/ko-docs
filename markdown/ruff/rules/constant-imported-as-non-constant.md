<!-- 원문: https://docs.astral.sh/ruff/rules/constant-imported-as-non-constant/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# constant-imported-as-non-constant (N811)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.82">v0.0.82</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27constant-imported-as-non-constant%27%20OR%20N811)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpep8_naming%2Frules%2Fconstant_imported_as_non_constant.rs#L52" target="_blank">소스 보기</a>
</small>

**[pep8-naming](../rules.md#pep8-naming-n)** 린터에서 가져온 규칙입니다.

## 하는 일

상수 스타일이 아닌 이름으로 별칭을 지정한 상수 임포트를 검사합니다.

## 왜 나쁜가요?

[PEP 8]은 클래스, 함수, 상수 등의 명명 규칙을 권장합니다. 임포트 이름과 별칭 이름의 명명 스타일이 일치하지 않으면 읽는 사람이 임포트를 다른 종류로 예상할 수 있습니다(예: Python 클래스를 상수로 혼동).

따라서 임포트 별칭은 임포트되는 멤버와 같은 명명 스타일을 따라야 합니다.

## 예제

```python
from example import CONSTANT_VALUE as ConstantValue
```

다음과 같이 고칩니다.

```python
from example import CONSTANT_VALUE
```

## 참고

대문자 한 글자로 이루어진 식별자는 클래스에 `CamelCase`를, 상수에 `ALL_CAPS_SNAKE_CASE`를 지정하는 [PEP 8]의 규칙에서 모호합니다. 입력이 한 글자이면 두 규약이 같은 결과를 내므로, 두 번째 문자가 없으면 식별자가 클래스를 위한 `CamelCase` 문자열의 일부인지 상수를 위한 `ALL_CAPS_SNAKE_CASE` 문자열의 일부인지 확실하게 추측할 수 없습니다. 따라서 이 린트 규칙은 임포트된 식별자가 대문자 한 글자로 이루어진 경우에는 적용되지 않습니다.

대문자 한 글자를 클래스 이름으로 사용하는 일반적인 예는 Django의 `django.db.models.Q` 클래스입니다.

## 옵션

- [`lint.pep8-naming.ignore-names`][lint.pep8-naming.ignore-names]
- [`lint.pep8-naming.extend-ignore-names`][lint.pep8-naming.extend-ignore-names]

[lint.pep8-naming.extend-ignore-names]: ../settings.md#lint_pep8-naming_extend-ignore-names
[lint.pep8-naming.ignore-names]: ../settings.md#lint_pep8-naming_ignore-names
[pep 8]: https://peps.python.org/pep-0008/
