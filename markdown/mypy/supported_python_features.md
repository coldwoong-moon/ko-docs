<!-- 원문: https://mypy.readthedocs.io/en/stable/supported_python_features.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 지원되는 Python 기능

지원되지 않는 Python 기능의 목록은 mypy 위키에서 관리합니다.

- [Unsupported Python features](https://github.com/python/mypy/wiki/Unsupported-Python-Features)

## 메서드와 함수의 런타임 정의

기본적으로 mypy는 클래스나 모듈의 정의 밖에서 함수를 추가하면 불평하지만, 이는 타입 검사기가 볼 수 있을 때만 그렇습니다. mypy는 런타임에 추가 타입 검사를 수행하지 않으므로 정적 검사에만 영향을 줍니다. 이는 쉽게 우회할 수 있습니다. 예를 들어 동적 타입 코드나 `Any` 타입의 값을 사용하거나, [`setattr()`](../python/builtins/functions.md#setattr "(in Python v3.15)") 또는 다른 내부 검사 기능을 사용할 수 있습니다. 그러나 이렇게 하기로 했다면 주의해야 합니다. 타입 검사기는 런타임에 정의된 함수를 볼 수 없으므로, 무분별하게 사용하면 정적 타이핑을 효과적으로 활용하기 어려울 수 있습니다.
