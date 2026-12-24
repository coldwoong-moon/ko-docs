<!-- 원문: https://docs.astral.sh/ruff/rules/unannotated-type-alias-in-stub/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unannotated-type-alias-in-stub (PYI026)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.279">v0.0.279</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unannotated-type-alias-in-stub%27%20OR%20PYI026)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fsimple_defaults.rs#L238" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

스텁 파일에서 `typing.TypeAlias`로 어노테이션되지 않은 타입 별칭 정의를 검사합니다.

## 왜 나쁜가요?

Python에서 타입 별칭은 변수에 타입을 대입하여 정의합니다(예: `Vector = list[float]`).

해당 문이 일반 변수 대입이 아니라 타입 별칭 선언임을 분명히 하려면 타입 별칭에 `typing.TypeAlias` 타입으로 어노테이션을 붙이는 것이 가장 좋습니다.

## 예제

```pyi
Vector = list[float]
```

다음과 같이 고칩니다.

```pyi
from typing import TypeAlias

Vector: TypeAlias = list[float]
```

## 사용 가능 여부

이 규칙은 3.10 이전의 Python 버전에서 서드파티 `typing_extensions` 모듈에 의존하므로, [`lint.typing-extensions`][lint.typing-extensions] 린터 옵션으로 `typing_extensions` 임포트를 비활성화한 경우 진단을 내보내지 않고 수정도 제공하지 않습니다.

## 옵션

- [`lint.typing-extensions`][lint.typing-extensions]

[lint.typing-extensions]: ../settings.md#lint_typing-extensions
