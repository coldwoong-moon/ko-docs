<!-- 원문: https://docs.astral.sh/ruff/rules/any-eq-ne-annotation/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# any-eq-ne-annotation (PYI032)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.271">v0.0.271</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27any-eq-ne-annotation%27%20OR%20PYI032)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fany_eq_ne_annotation.rs#L47" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

두 번째 매개변수의 타입 어노테이션으로 `typing.Any`를 사용하는 `__eq__`와 `__ne__` 구현을 검사합니다.

## 왜 나쁜가요?

Python 문서는 "타입 안전한 방식으로 값이 어떤 타입이든 될 수 있음을 나타내기" 위해 `object`를 사용할 것을 권장합니다. 반면 `Any`는 "동적 타입 코드와 정적 타입 코드를 섞어야 할 때의 비상구"로 보아야 합니다. `Any`를 사용하면 매우 안전하지 않은 코드를 작성할 수 있으므로, 일반적으로 달리 코드의 의미를 타입 검사기에 표현할 수 없는 경우에만 `Any`를 사용해야 합니다.

Python에서는 `==`나 `!=`로 임의의 두 객체를 비교할 때 결코 예외가 발생하지 않을 것으로 기대합니다. 이 계약은 타입 시스템에서 온전히 표현할 수 있으며 타입 검사기에 건전하지 않은 동작을 요청할 필요가 없습니다. 따라서 이러한 비교 연산자를 구현하는 메서드인 `__eq__`와 `__ne__`의 두 번째 매개변수에는 `Any`보다 `object`가 더 적절한 어노테이션입니다.

## 예제

```pyi
from typing import Any

class Foo:
    def __eq__(self, obj: Any) -> bool: ...
```

다음과 같이 고칩니다.

```pyi
class Foo:
    def __eq__(self, obj: object) -> bool: ...
```

## 참고 자료

- [Python 문서: `Any` 타입](https://docs.python.org/3/library/typing.html#the-any-type)
- [Mypy 문서: Any와 object 비교](https://mypy.readthedocs.io/en/latest/dynamic_typing.html#any-vs-object)
