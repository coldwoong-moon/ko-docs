<!-- 원문: https://docs.astral.sh/ruff/rules/verbose-decimal-constructor/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# verbose-decimal-constructor (FURB157)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.12.0">0.12.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27verbose-decimal-constructor%27%20OR%20FURB157)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Fverbose_decimal_constructor.rs#L55" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`Decimal` 생성자에서 불필요한 문자열 리터럴이나 float 변환을 검사합니다.

## 왜 나쁜가요?

`Decimal` 생성자는 정수, 부동소수점 수, 문자열을 포함한 다양한 인수를 받습니다. 그러나 정수 리터럴을 `Decimal`에 전달할 때 문자열로 변환할 필요는 없습니다.

마찬가지로 `Decimal`은 `inf`, `-inf`, `nan`을 문자열 리터럴로 받으므로, 이러한 값을 `Decimal` 생성자에 전달할 때 `float` 호출로 감쌀 필요가 없습니다.

더 읽기 쉽고 관용적이므로 `Decimal` 생성자에는 더 간결한 형식으로 인수를 전달하는 것이 좋습니다.

이 규칙은 `Decimal("0.1")`처럼 따옴표로 감싼 float 리터럴은 지적하지 않습니다. 이는 따옴표가 없는 `Decimal(0.1)`보다 더 정확한 `Decimal` 값을 만들기 때문입니다.

## 예제

```python
from decimal import Decimal

Decimal("0")
Decimal(float("Infinity"))
```

다음과 같이 고칩니다.

```python
from decimal import Decimal

Decimal(0)
Decimal("Infinity")
```

## 수정 안전성

표현식에 주석이 포함되어 있지 않으면 이 규칙의 수정은 안전한 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `decimal`](https://docs.python.org/3/library/decimal.html)
