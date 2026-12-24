<!-- 원문: https://docs.astral.sh/ruff/rules/decimal-from-float-literal/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# decimal-from-float-literal (RUF032)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.9.0">0.9.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27decimal-from-float-literal%27%20OR%20RUF032)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fdecimal_from_float_literal.rs#L41" target="_blank">소스 보기</a>
</small>

항상 자동으로 수정할 수 있습니다.

## 하는 일

float 리터럴을 전달하는 `Decimal` 호출을 검사합니다.

## 왜 나쁜가요?

float 리터럴은 정밀도가 제한되어 있어 예기치 않은 결과로 이어질 수 있습니다. `Decimal` 클래스는 고정 소수점 정밀도로 숫자를 처리하도록 설계되었으므로 대신 문자열 리터럴을 사용해야 합니다.

## 예제

```python
from decimal import Decimal

num = Decimal(1.2345)
```

다음과 같이 고칩니다.

```python
from decimal import Decimal

num = Decimal("1.2345")
```

## 수정 안전성

이 규칙의 수정은 생성되는 `Decimal` 인스턴스의 실제 값을 변경하므로 안전하지 않은 것으로 표시됩니다. 프로그램이 (의도적이든 아니든) 이전 값에 의존한다면 예기치 않은 동작으로 이어질 수 있습니다.
