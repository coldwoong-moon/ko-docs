<!-- 원문: https://docs.astral.sh/ruff/rules/magic-value-comparison/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# magic-value-comparison (PLR2004)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.221">v0.0.221</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27magic-value-comparison%27%20OR%20PLR2004)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fmagic_value_comparison.rs#L55" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

비교에서 이름 없이 하드코딩된("매직") 값을 사용하는 것을 검사합니다.

## 왜 나쁜가요?

매직 값을 사용하면 독자가 맥락에서 값의 의미를 추론해야 하므로 코드를 읽고 유지 관리하기가 더 어려워질 수 있습니다. 이런 값은 [PEP 8]에서 권장되지 않으며, 변수나 이름 있는 상수로 바꿔야 합니다.

기본적으로 이 규칙은 흔히 쓰이는 여러 값, 즉 `0`, `1`, `-1`, `0.0`, `1.0`, `-1.0`, `""`, `"__main__"`을 매직 값의 정의에서 제외합니다. 또한 `sys.version`, `sys.version_info`, `sys.implementation.version`에 대한 비교도 예외로 합니다.

## 예제

```python
def apply_discount(price: float) -> float:
    if price <= 100:
        return price / 2
    else:
        return price
```

다음과 같이 고칩니다.

```python
MAX_DISCOUNT = 100


def apply_discount(price: float) -> float:
    if price <= MAX_DISCOUNT:
        return price / 2
    else:
        return price
```

## 옵션

- [`lint.pylint.allow-magic-value-types`][lint.pylint.allow-magic-value-types]
- [`lint.pylint.allow-magic-values`][lint.pylint.allow-magic-values]
- [`lint.pylint.extend-allow-magic-values`][lint.pylint.extend-allow-magic-values]

[lint.pylint.allow-magic-value-types]: ../settings.md#lint_pylint_allow-magic-value-types
[lint.pylint.allow-magic-values]: ../settings.md#lint_pylint_allow-magic-values
[lint.pylint.extend-allow-magic-values]: ../settings.md#lint_pylint_extend-allow-magic-values
[pep 8]: https://peps.python.org/pep-0008/#constants
