<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-from-float/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-from-float (FURB164)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.16.0">0.16.0</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-from-float%27%20OR%20FURB164)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Funnecessary_from_float.rs#L64" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`Decimal` 및 `Fraction` 인스턴스를 만들기 위해 `from_float`와 `from_decimal`을 불필요하게 사용하는지 검사합니다.

## 왜 나쁜가요?

Python 3.2부터 `Fraction`과 `Decimal` 클래스는 float 또는 decimal 인스턴스를 생성자에 직접 전달하여 만들 수 있습니다. 따라서 `from_float`와 `from_decimal` 메서드를 사용하는 것은 불필요하며, 더 간결한 생성자 문법을 사용하고 이러한 메서드는 피해야 합니다.

그러나 `from_*` 메서드와 생성자 사이에는 다음과 같은 중요한 동작 차이가 있습니다.

- `from_*` 메서드는 인수 타입을 검증하고 유효하지 않은 타입에 대해 `TypeError`를 발생시킵니다.
- 생성자는 검증 없이 더 다양한 인수 타입을 받아들입니다.
- `from_*` 메서드는 생성자와 매개변수 이름이 다릅니다.

## 예제

```python
from decimal import Decimal
from fractions import Fraction

Decimal.from_float(4.2)
Decimal.from_float(float("inf"))
Fraction.from_float(4.2)
Fraction.from_decimal(Decimal("4.2"))
```

다음과 같이 고칩니다.

```python
from decimal import Decimal
from fractions import Fraction

Decimal(4.2)
Decimal("inf")
Fraction(4.2)
Fraction(Decimal("4.2"))
```

## 수정 안전성

이 규칙의 수정은 다음과 같은 이유로 기본적으로 안전하지 않은 것으로 표시됩니다.

- `from_*` 메서드는 생성자가 제공하지 않는 타입 검증을 제공합니다.
- 타입 검증을 제거하면 프로그램의 동작이 바뀔 수 있습니다.
- 메서드와 생성자의 매개변수 이름이 다릅니다.
- 수정이 원래 표현식에 붙은 주석을 제거할 수 있습니다.

다음 경우에만 수정이 안전한 것으로 표시됩니다.

- 인수 타입이 대상 생성자에 유효한 것으로 알려져 있는 경우
- 키워드 인수를 사용하지 않거나, 키워드 인수가 생성자의 매개변수와 일치하는 경우

## 참고 자료

- [Python 문서: `decimal`](https://docs.python.org/3/library/decimal.html)
- [Python 문서: `fractions`](https://docs.python.org/3/library/fractions.html)
