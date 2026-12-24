<!-- 원문: https://mypy.readthedocs.io/en/stable/duck_type_compatibility.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 덕 타입 호환성

Python에서는 서로 서브클래스 관계가 아닌데도 호환되는 타입이 있습니다. 예를 들어 `float` 객체가 필요한 곳에는 언제나 `int` 객체를 사용할 수 있습니다. Mypy는 *덕 타입 호환성(duck type compatibility)*을 통해 이 관용구를 지원합니다. 다음과 같은 소수의 내장 타입에 대해 지원합니다.

- `int`는 `float` 및 `complex`와 덕 타입 호환됩니다.
- `float`는 `complex`와 덕 타입 호환됩니다.

참고

mypy 2.0 이전에는 `bytearray`와 `memoryview`가 기본적으로 `bytes`와 덕 타입 호환되었습니다. [`--no-strict-bytes`](command_line.md#cmdoption-mypy-no-strict-bytes)를 사용하면 지금도 이를 활성화할 수 있습니다.

예를 들어 mypy는 `float` 객체가 필요한 곳에서 `int` 객체를 유효하다고 간주합니다. 따라서 다음과 같은 코드는 간결하고 깔끔하며 예상한 대로 동작하기도 합니다.

```python
import math

def degrees_to_radians(degrees: float) -> float:
    return math.pi * degrees / 180

n = 90  # Inferred type 'int'
print(degrees_to_radians(n))  # Okay!
```

[프로토콜과 구조적 서브타이핑](protocols.md#protocol-types)을 사용하면 더 원칙적이고 확장 가능한 방식으로 비슷한 효과를 얻을 수 있는 경우가 많습니다. `int`가 `float`와 호환되는 것과 같은 경우에는 프로토콜이 적용되지 않습니다. `float`는 프로토콜 클래스가 아니라 일반적인 구체 클래스이고, 많은 표준 라이브러리 함수가 `float`(또는 `int`)의 구체적인 인스턴스를 기대하기 때문입니다.
