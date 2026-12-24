<!-- 원문: https://docs.pydantic.dev/2.14/concepts/conversion_table/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

다음 표는 엄격 모드와 느슨한 모드 모두에서 Pydantic이 검증 중에 데이터를 변환하는 방식에 대한 세부 정보를 제공합니다.

"엄격" 열에는 [엄격 모드](strict_mode.md)에서 검증할 때 허용되는 타입 변환에 체크 표시가
있습니다.

=== "전체"
| 필드 타입 | 입력 | 엄격 | 입력 소스 | 조건 |
    | - | - | - | - | - |
    | <span style="white-space: nowrap;">`bool`</span> | <span style="white-space: nowrap;">`bool`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`bool`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> | `str`과 같은 값이 허용됩니다. UTF-8로 가정합니다. |
    | <span style="white-space: nowrap;">`bool`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 허용되는 값: `0.0, 1.0`. |
    | <span style="white-space: nowrap;">`bool`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 허용되는 값: `0, 1`. |
    | <span style="white-space: nowrap;">`bool`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 대소문자를 구분하지 않습니다. 허용되는 값: `'0'`, `'off'`, `'f'`, `'false'`, `'n'`, `'no'`, `'1'`, `'on'`, `'t'`, `'true'`, `'y'`, `'yes'`. |
    | <span style="white-space: nowrap;">`bool`</span> | <span style="white-space: nowrap;">`Decimal`</span> |  | <span style="white-space: nowrap;">Python</span> | 허용되는 값: `Decimal(0), Decimal(1)`. |
    | <span style="white-space: nowrap;">`bytes`</span> | <span style="white-space: nowrap;">`bytearray`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`bytes`</span> | <span style="white-space: nowrap;">`bytes`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`bytes`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | `val_json_bytes` 설정(기본값 UTF-8)에 따라 디코딩됩니다. |
    | <span style="white-space: nowrap;">`bytes`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python</span> | `val_json_bytes` 설정(기본값 UTF-8)에 따라 디코딩됩니다. |
    | <span style="white-space: nowrap;">`callable`</span> | <span style="white-space: nowrap;">`-`</span> |  | <span style="white-space: nowrap;">JSON</span> | 절대 유효하지 않습니다. |
    | <span style="white-space: nowrap;">`callable`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | `callable()` 검사가 `True`를 반환해야 합니다. |
    | <span style="white-space: nowrap;">`complex`</span> | <span style="white-space: nowrap;">`complex`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`complex`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`complex`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`complex`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 유효한 복소수 문자열이어야 합니다. 예: `1+2j`. |
    | <span style="white-space: nowrap;">`complex`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python</span> | 유효한 복소수 문자열이어야 합니다. 예: `1+2j`. |
    | <span style="white-space: nowrap;">`complex`</span> | <span style="white-space: nowrap;">`Decimal`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`date`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> | 형식: `YYYY-MM-DD`, 시간 구성 요소가 0인 datetime 또는 유닉스 타임스탬프. 정확한 날짜여야 합니다. [speedate](https://docs.rs/speedate/latest/speedate/)를 참조하세요. UTF-8로 가정합니다. |
    | <span style="white-space: nowrap;">`date`</span> | <span style="white-space: nowrap;">`date`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`date`</span> | <span style="white-space: nowrap;">`datetime`</span> |  | <span style="white-space: nowrap;">Python</span> | 정확한 날짜여야 합니다. 예: `H`, `M`, `S`, `f`가 없어야 합니다. |
    | <span style="white-space: nowrap;">`date`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | `val_temporal_unit` 설정에 따라 에포크로부터의 초 또는 밀리초로 해석됩니다. 정확한 날짜여야 합니다. |
    | <span style="white-space: nowrap;">`date`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | `val_temporal_unit` 설정에 따라 에포크로부터의 초 또는 밀리초로 해석됩니다. 정확한 날짜여야 합니다. |
    | <span style="white-space: nowrap;">`date`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 형식: `YYYY-MM-DD` 또는 유닉스 타임스탬프. 정확한 날짜여야 합니다. |
    | <span style="white-space: nowrap;">`date`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 형식: `YYYY-MM-DD`, 시간 구성 요소가 0인 datetime 또는 유닉스 타임스탬프. 정확한 날짜여야 합니다. [speedate](https://docs.rs/speedate/latest/speedate/)를 참조하세요. |
    | <span style="white-space: nowrap;">`date`</span> | <span style="white-space: nowrap;">`Decimal`</span> |  | <span style="white-space: nowrap;">Python</span> | `val_temporal_unit` 설정에 따라 에포크로부터의 초 또는 밀리초로 해석됩니다. 정확한 날짜여야 합니다. |
    | <span style="white-space: nowrap;">`datetime`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> | 형식: `YYYY-MM-DDTHH:MM:SS.f`, `YYYY-MM-DD` 또는 유닉스 타임스탬프. [speedate](https://docs.rs/speedate/latest/speedate/)를 참조하세요. UTF-8로 가정합니다. |
    | <span style="white-space: nowrap;">`datetime`</span> | <span style="white-space: nowrap;">`date`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`datetime`</span> | <span style="white-space: nowrap;">`datetime`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`datetime`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | `val_temporal_unit` 설정에 따라 에포크로부터의 초 또는 밀리초로 해석됩니다. |
    | <span style="white-space: nowrap;">`datetime`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | `val_temporal_unit` 설정에 따라 에포크로부터의 초 또는 밀리초로 해석됩니다. |
    | <span style="white-space: nowrap;">`datetime`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 형식: `YYYY-MM-DDTHH:MM:SS.f` 또는 유닉스 타임스탬프. [speedate](https://docs.rs/speedate/latest/speedate/)를 참조하세요. |
    | <span style="white-space: nowrap;">`datetime`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 형식: `YYYY-MM-DDTHH:MM:SS.f`, `YYYY-MM-DD` 또는 유닉스 타임스탬프. [speedate](https://docs.rs/speedate/latest/speedate/)를 참조하세요. |
    | <span style="white-space: nowrap;">`datetime`</span> | <span style="white-space: nowrap;">`Decimal`</span> |  | <span style="white-space: nowrap;">Python</span> | `val_temporal_unit` 설정에 따라 에포크로부터의 초 또는 밀리초로 해석됩니다. |
    | <span style="white-space: nowrap;">`deque`</span> | <span style="white-space: nowrap;">`deque`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`deque`</span> | <span style="white-space: nowrap;">`frozenset`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`deque`</span> | <span style="white-space: nowrap;">`list`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`deque`</span> | <span style="white-space: nowrap;">`set`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`deque`</span> | <span style="white-space: nowrap;">`tuple`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`deque`</span> | <span style="white-space: nowrap;">`Array`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`deque`</span> | <span style="white-space: nowrap;">`Iterable`</span> |  | <span style="white-space: nowrap;">Python</span> | `str`, `bytes`, `bytearray`, `dict`, 매핑을 제외한 모든 이터러블. 예: 제너레이터. |
    | <span style="white-space: nowrap;">`dict`</span> | <span style="white-space: nowrap;">`dict`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`dict`</span> | <span style="white-space: nowrap;">`Mapping`</span> |  | <span style="white-space: nowrap;">Python</span> | 매핑 인터페이스를 구현하고 `items()` 메서드가 있어야 합니다. |
    | <span style="white-space: nowrap;">`dict`</span> | <span style="white-space: nowrap;">`Object`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`float`</span> | <span style="white-space: nowrap;">`bool`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`float`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> | 유효한 float이어야 합니다. 예: `3.141`, `1e3` 또는 `inf`. 앞뒤 공백과 밑줄이 허용됩니다. UTF-8로 가정합니다. |
    | <span style="white-space: nowrap;">`float`</span> | <span style="white-space: nowrap;">`float`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> | `bool`은 명시적으로 금지됩니다. |
    | <span style="white-space: nowrap;">`float`</span> | <span style="white-space: nowrap;">`int`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`float`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 유효한 float이어야 합니다. 예: `3.141`, `1e3` 또는 `inf`. 앞뒤 공백과 밑줄이 허용됩니다. |
    | <span style="white-space: nowrap;">`float`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | `__float__()` 또는 `__index__()`를 구현해야 합니다. |
    | <span style="white-space: nowrap;">`float`</span> | <span style="white-space: nowrap;">`Decimal`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`float`</span> | <span style="white-space: nowrap;">`Fraction`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`frozendict`</span> | <span style="white-space: nowrap;">`dict`</span> |  | <span style="white-space: nowrap;">Python</span> | `frozendict`는 Python 3.15 이상에서만 사용할 수 있습니다. |
    | <span style="white-space: nowrap;">`frozendict`</span> | <span style="white-space: nowrap;">`frozendict`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | `frozendict`는 Python 3.15 이상에서만 사용할 수 있습니다. |
    | <span style="white-space: nowrap;">`frozendict`</span> | <span style="white-space: nowrap;">`Mapping`</span> |  | <span style="white-space: nowrap;">Python</span> | `frozendict`는 Python 3.15 이상에서만 사용할 수 있습니다. 입력은 매핑 인터페이스를 구현하고 `items()` 메서드가 있어야 합니다. |
    | <span style="white-space: nowrap;">`frozendict`</span> | <span style="white-space: nowrap;">`Object`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | `frozendict`는 Python 3.15 이상에서만 사용할 수 있습니다. |
    | <span style="white-space: nowrap;">`frozenset`</span> | <span style="white-space: nowrap;">`deque`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`frozenset`</span> | <span style="white-space: nowrap;">`dict_keys`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`frozenset`</span> | <span style="white-space: nowrap;">`dict_values`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`frozenset`</span> | <span style="white-space: nowrap;">`frozenset`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`frozenset`</span> | <span style="white-space: nowrap;">`list`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`frozenset`</span> | <span style="white-space: nowrap;">`set`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`frozenset`</span> | <span style="white-space: nowrap;">`tuple`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`frozenset`</span> | <span style="white-space: nowrap;">`Array`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`frozenset`</span> | <span style="white-space: nowrap;">`Iterable`</span> |  | <span style="white-space: nowrap;">Python</span> | `str`, `bytes`, `bytearray`, `dict`, 매핑을 제외한 모든 이터러블. 예: 제너레이터. |
    | <span style="white-space: nowrap;">`int`</span> | <span style="white-space: nowrap;">`bool`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`int`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> | 유효한 정수여야 합니다. 예: `123`. 앞뒤 공백, 밑줄, 0인 소수부(예: `1.0`)가 허용됩니다. UTF-8로 가정합니다. |
    | <span style="white-space: nowrap;">`int`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 정확한 int여야 합니다. 예: `val % 1 == 0`. `nan`, `inf`에는 에러가 발생합니다. |
    | <span style="white-space: nowrap;">`int`</span> | <span style="white-space: nowrap;">`int`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> | `bool`은 명시적으로 금지됩니다. |
    | <span style="white-space: nowrap;">`int`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 유효한 정수여야 합니다. 예: `123`. 앞뒤 공백, 밑줄, 0인 소수부(예: `1.0`)가 허용됩니다. |
    | <span style="white-space: nowrap;">`int`</span> | <span style="white-space: nowrap;">`Decimal`</span> |  | <span style="white-space: nowrap;">Python</span> | 정확한 int여야 합니다. 예: `val % 1 == 0`. |
    | <span style="white-space: nowrap;">`int`</span> | <span style="white-space: nowrap;">`Enum`</span> |  | <span style="white-space: nowrap;">Python</span> | 열거형 멤버의 값을 사용합니다. |
    | <span style="white-space: nowrap;">`int`</span> | <span style="white-space: nowrap;">`Fraction`</span> |  | <span style="white-space: nowrap;">Python</span> | 정확한 int여야 합니다. 예: `val % 1 == 0`. |
    | <span style="white-space: nowrap;">`list`</span> | <span style="white-space: nowrap;">`deque`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`list`</span> | <span style="white-space: nowrap;">`dict_keys`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`list`</span> | <span style="white-space: nowrap;">`dict_values`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`list`</span> | <span style="white-space: nowrap;">`frozenset`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`list`</span> | <span style="white-space: nowrap;">`list`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`list`</span> | <span style="white-space: nowrap;">`set`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`list`</span> | <span style="white-space: nowrap;">`tuple`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`list`</span> | <span style="white-space: nowrap;">`Array`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`list`</span> | <span style="white-space: nowrap;">`Iterable`</span> |  | <span style="white-space: nowrap;">Python</span> | `str`, `bytes`, `bytearray`, `dict`, 매핑을 제외한 모든 이터러블. 예: 제너레이터. |
    | <span style="white-space: nowrap;">`namedtuple`</span> | <span style="white-space: nowrap;">`dict`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`namedtuple`</span> | <span style="white-space: nowrap;">`list`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`namedtuple`</span> | <span style="white-space: nowrap;">`namedtuple`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`namedtuple`</span> | <span style="white-space: nowrap;">`tuple`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`namedtuple`</span> | <span style="white-space: nowrap;">`Array`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`namedtuple`</span> | <span style="white-space: nowrap;">`Iterable`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | `str`, `bytes`, `bytearray`, `dict`, 매핑을 제외한 모든 이터러블. 예: 제너레이터. |
    | <span style="white-space: nowrap;">`namedtuple`</span> | <span style="white-space: nowrap;">`Mapping`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | 매핑 인터페이스를 구현하고 `items()` 메서드가 있어야 합니다. |
    | <span style="white-space: nowrap;">`namedtuple`</span> | <span style="white-space: nowrap;">`NamedTuple`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`namedtuple`</span> | <span style="white-space: nowrap;">`Object`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`set`</span> | <span style="white-space: nowrap;">`deque`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`set`</span> | <span style="white-space: nowrap;">`dict_keys`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`set`</span> | <span style="white-space: nowrap;">`dict_values`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`set`</span> | <span style="white-space: nowrap;">`frozenset`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`set`</span> | <span style="white-space: nowrap;">`list`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`set`</span> | <span style="white-space: nowrap;">`set`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`set`</span> | <span style="white-space: nowrap;">`tuple`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`set`</span> | <span style="white-space: nowrap;">`Array`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`set`</span> | <span style="white-space: nowrap;">`Iterable`</span> |  | <span style="white-space: nowrap;">Python</span> | `str`, `bytes`, `bytearray`, `dict`, 매핑을 제외한 모든 이터러블. 예: 제너레이터. |
    | <span style="white-space: nowrap;">`str`</span> | <span style="white-space: nowrap;">`bytearray`</span> |  | <span style="white-space: nowrap;">Python</span> | UTF-8로 가정하며, 유니코드 디코딩 에러 시 에러가 발생합니다. |
    | <span style="white-space: nowrap;">`str`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> | UTF-8로 가정하며, 유니코드 디코딩 에러 시 에러가 발생합니다. |
    | <span style="white-space: nowrap;">`str`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | `coerce_numbers_to_str`이 활성화된 경우에만 해당합니다. |
    | <span style="white-space: nowrap;">`str`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | `coerce_numbers_to_str`이 활성화된 경우에만 해당합니다. |
    | <span style="white-space: nowrap;">`str`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`str`</span> | <span style="white-space: nowrap;">`Decimal`</span> |  | <span style="white-space: nowrap;">Python</span> | `coerce_numbers_to_str`이 활성화된 경우에만 해당합니다. |
    | <span style="white-space: nowrap;">`str`</span> | <span style="white-space: nowrap;">`Enum`</span> |  | <span style="white-space: nowrap;">Python</span> | 열거형 멤버의 값을 사용합니다. |
    | <span style="white-space: nowrap;">`time`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> | 형식: `HH:MM[:SS[.FFFFFF]]`, 선택적으로 시간대 오프셋 포함. [speedate](https://docs.rs/speedate/latest/speedate/)를 참조하세요. UTF-8로 가정합니다. |
    | <span style="white-space: nowrap;">`time`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 초로 해석됩니다. 범위 `0 - 86399.9*`. |
    | <span style="white-space: nowrap;">`time`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 초로 해석됩니다. 범위 `0 - 86399`. |
    | <span style="white-space: nowrap;">`time`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 형식: `HH:MM[:SS[.FFFFFF]]`, 선택적으로 시간대 오프셋 포함. [speedate](https://docs.rs/speedate/latest/speedate/)를 참조하세요. |
    | <span style="white-space: nowrap;">`time`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 형식: `HH:MM[:SS[.FFFFFF]]`, 선택적으로 시간대 오프셋 포함. [speedate](https://docs.rs/speedate/latest/speedate/)를 참조하세요. |
    | <span style="white-space: nowrap;">`time`</span> | <span style="white-space: nowrap;">`time`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`time`</span> | <span style="white-space: nowrap;">`Decimal`</span> |  | <span style="white-space: nowrap;">Python</span> | 초로 해석됩니다. 범위 `0 - 86399.9*`. |
    | <span style="white-space: nowrap;">`timedelta`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> | 형식: `ISO8601`. [speedate](https://docs.rs/speedate/latest/speedate/)를 참조하세요(UTF-8). |
    | <span style="white-space: nowrap;">`timedelta`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 초로 해석됩니다. |
    | <span style="white-space: nowrap;">`timedelta`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 초로 해석됩니다. |
    | <span style="white-space: nowrap;">`timedelta`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 형식: `ISO8601`. [speedate](https://docs.rs/speedate/latest/speedate/)를 참조하세요. |
    | <span style="white-space: nowrap;">`timedelta`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 형식: `ISO8601`. [speedate](https://docs.rs/speedate/latest/speedate/)를 참조하세요. |
    | <span style="white-space: nowrap;">`timedelta`</span> | <span style="white-space: nowrap;">`timedelta`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`timedelta`</span> | <span style="white-space: nowrap;">`Decimal`</span> |  | <span style="white-space: nowrap;">Python</span> | 초로 해석됩니다. |
    | <span style="white-space: nowrap;">`tuple`</span> | <span style="white-space: nowrap;">`deque`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`tuple`</span> | <span style="white-space: nowrap;">`dict_keys`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`tuple`</span> | <span style="white-space: nowrap;">`dict_values`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`tuple`</span> | <span style="white-space: nowrap;">`frozenset`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`tuple`</span> | <span style="white-space: nowrap;">`list`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`tuple`</span> | <span style="white-space: nowrap;">`set`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`tuple`</span> | <span style="white-space: nowrap;">`tuple`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`tuple`</span> | <span style="white-space: nowrap;">`Array`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`tuple`</span> | <span style="white-space: nowrap;">`Iterable`</span> |  | <span style="white-space: nowrap;">Python</span> | `str`, `bytes`, `bytearray`, `dict`, 매핑을 제외한 모든 이터러블. 예: 제너레이터. |
    | <span style="white-space: nowrap;">`type`</span> | <span style="white-space: nowrap;">`-`</span> |  | <span style="white-space: nowrap;">JSON</span> | 절대 유효하지 않습니다. |
    | <span style="white-space: nowrap;">`type`</span> | <span style="white-space: nowrap;">`type`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Any`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`ByteSize`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 정확한 int여야 합니다. 예: `val % 1 == 0`. |
    | <span style="white-space: nowrap;">`ByteSize`</span> | <span style="white-space: nowrap;">`int`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`ByteSize`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`ByteSize`</span> | <span style="white-space: nowrap;">`Decimal`</span> |  | <span style="white-space: nowrap;">Python</span> | 정확한 int여야 합니다. 예: `val % 1 == 0`. |
    | <span style="white-space: nowrap;">`Counter`</span> | <span style="white-space: nowrap;">`dict`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Counter`</span> | <span style="white-space: nowrap;">`Counter`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Counter`</span> | <span style="white-space: nowrap;">`Mapping`</span> |  | <span style="white-space: nowrap;">Python</span> | 매핑 인터페이스를 구현하고 `items()` 메서드가 있어야 합니다. |
    | <span style="white-space: nowrap;">`Counter`</span> | <span style="white-space: nowrap;">`Object`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`Decimal`</span> | <span style="white-space: nowrap;">`float`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`Decimal`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`Decimal`</span> | <span style="white-space: nowrap;">`int`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`Decimal`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`Decimal`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`Decimal`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 유효한 십진수여야 합니다. 예: `3.141` 또는 `1e3`. 앞뒤 공백과 밑줄이 허용됩니다. |
    | <span style="white-space: nowrap;">`Decimal`</span> | <span style="white-space: nowrap;">`tuple`</span> |  | <span style="white-space: nowrap;">Python</span> | Decimal 튜플 형식. 예: `(0, (1, 4, 1), -2)`. |
    | <span style="white-space: nowrap;">`Decimal`</span> | <span style="white-space: nowrap;">`Decimal`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Enum`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 입력값은 열거형 값으로 변환할 수 있어야 합니다. |
    | <span style="white-space: nowrap;">`Enum`</span> | <span style="white-space: nowrap;">`Any`</span> |  | <span style="white-space: nowrap;">Python</span> | 입력값은 열거형 값으로 변환할 수 있어야 합니다. |
    | <span style="white-space: nowrap;">`Enum`</span> | <span style="white-space: nowrap;">`Enum`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Fraction`</span> | <span style="white-space: nowrap;">`float`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`Fraction`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Fraction`</span> | <span style="white-space: nowrap;">`int`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`Fraction`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Fraction`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 유효한 분수여야 합니다. 예: `1/3` 또는 `0.5`. |
    | <span style="white-space: nowrap;">`Fraction`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python</span> | 유효한 분수여야 합니다. 예: `1/3` 또는 `0.5`. |
    | <span style="white-space: nowrap;">`Fraction`</span> | <span style="white-space: nowrap;">`Decimal`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Fraction`</span> | <span style="white-space: nowrap;">`Fraction`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Hashable`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> | `Hashable`에 대한 `isinstance()` 검사가 `True`를 반환해야 합니다. |
    | <span style="white-space: nowrap;">`IPv4Address`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv4Address`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | IP 주소를 나타내는 정수로, `2**32`보다 작아야 합니다 |
    | <span style="white-space: nowrap;">`IPv4Address`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`IPv4Address`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`IPv4Address`</span> | <span style="white-space: nowrap;">`IPv4Address`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv4Address`</span> | <span style="white-space: nowrap;">`IPv4Interface`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv4Interface`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv4Interface`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | IP 주소를 나타내는 정수로, `2**32`보다 작아야 합니다 |
    | <span style="white-space: nowrap;">`IPv4Interface`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`IPv4Interface`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`IPv4Interface`</span> | <span style="white-space: nowrap;">`tuple`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv4Interface`</span> | <span style="white-space: nowrap;">`IPv4Address`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv4Interface`</span> | <span style="white-space: nowrap;">`IPv4Interface`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv4Interface`</span> | <span style="white-space: nowrap;">`IPv4Network`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv4Network`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv4Network`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | IP 네트워크를 나타내는 정수로, `2**32`보다 작아야 합니다 |
    | <span style="white-space: nowrap;">`IPv4Network`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 호스트 비트는 0이어야 합니다. |
    | <span style="white-space: nowrap;">`IPv4Network`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 호스트 비트는 0이어야 합니다. |
    | <span style="white-space: nowrap;">`IPv4Network`</span> | <span style="white-space: nowrap;">`tuple`</span> |  | <span style="white-space: nowrap;">Python</span> | 호스트 비트는 0이어야 합니다. |
    | <span style="white-space: nowrap;">`IPv4Network`</span> | <span style="white-space: nowrap;">`IPv4Address`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv4Network`</span> | <span style="white-space: nowrap;">`IPv4Interface`</span> |  | <span style="white-space: nowrap;">Python</span> | 호스트 비트는 0이어야 합니다. |
    | <span style="white-space: nowrap;">`IPv4Network`</span> | <span style="white-space: nowrap;">`IPv4Network`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv6Address`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv6Address`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | IP 주소를 나타내는 정수로, `2**128`보다 작아야 합니다 |
    | <span style="white-space: nowrap;">`IPv6Address`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`IPv6Address`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`IPv6Address`</span> | <span style="white-space: nowrap;">`IPv6Address`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv6Address`</span> | <span style="white-space: nowrap;">`IPv6Interface`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv6Interface`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv6Interface`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | IP 주소를 나타내는 정수로, `2**128`보다 작아야 합니다 |
    | <span style="white-space: nowrap;">`IPv6Interface`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`IPv6Interface`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`IPv6Interface`</span> | <span style="white-space: nowrap;">`tuple`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv6Interface`</span> | <span style="white-space: nowrap;">`IPv6Address`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv6Interface`</span> | <span style="white-space: nowrap;">`IPv6Interface`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv6Interface`</span> | <span style="white-space: nowrap;">`IPv6Network`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv6Network`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv6Network`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | IP 주소를 나타내는 정수로, `2**128`보다 작아야 합니다 |
    | <span style="white-space: nowrap;">`IPv6Network`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 호스트 비트는 0이어야 합니다. |
    | <span style="white-space: nowrap;">`IPv6Network`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 호스트 비트는 0이어야 합니다. |
    | <span style="white-space: nowrap;">`IPv6Network`</span> | <span style="white-space: nowrap;">`tuple`</span> |  | <span style="white-space: nowrap;">Python</span> | 호스트 비트는 0이어야 합니다. |
    | <span style="white-space: nowrap;">`IPv6Network`</span> | <span style="white-space: nowrap;">`IPv6Address`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv6Network`</span> | <span style="white-space: nowrap;">`IPv6Interface`</span> |  | <span style="white-space: nowrap;">Python</span> | 호스트 비트는 0이어야 합니다. |
    | <span style="white-space: nowrap;">`IPv6Network`</span> | <span style="white-space: nowrap;">`IPv6Network`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`InstanceOf`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 감싸진 타입으로 검증됩니다. |
    | <span style="white-space: nowrap;">`InstanceOf`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | `isinstance()` 검사가 `True`를 반환해야 합니다. |
    | <span style="white-space: nowrap;">`IntEnum`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 입력값은 타입 강제 변환 없이 열거형 값 중 하나여야 합니다. |
    | <span style="white-space: nowrap;">`IntEnum`</span> | <span style="white-space: nowrap;">`Any`</span> |  | <span style="white-space: nowrap;">Python</span> | 입력값은 열거형 값으로 변환할 수 있어야 합니다. |
    | <span style="white-space: nowrap;">`IntEnum`</span> | <span style="white-space: nowrap;">`IntEnum`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Iterable`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | `iter()`가 성공하는 모든 객체. 항목은 지연 검증됩니다. |
    | <span style="white-space: nowrap;">`Iterable`</span> | <span style="white-space: nowrap;">`Array`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`Literal`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> | 입력은 리터럴 값 중 하나와 같아야 합니다. |
    | <span style="white-space: nowrap;">`NamedTuple`</span> | <span style="white-space: nowrap;">`dict`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`NamedTuple`</span> | <span style="white-space: nowrap;">`list`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`NamedTuple`</span> | <span style="white-space: nowrap;">`namedtuple`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`NamedTuple`</span> | <span style="white-space: nowrap;">`tuple`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`NamedTuple`</span> | <span style="white-space: nowrap;">`Array`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`NamedTuple`</span> | <span style="white-space: nowrap;">`Iterable`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | `str`, `bytes`, `bytearray`, `dict`, 매핑을 제외한 모든 이터러블. 예: 제너레이터. |
    | <span style="white-space: nowrap;">`NamedTuple`</span> | <span style="white-space: nowrap;">`Mapping`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | 매핑 인터페이스를 구현하고 `items()` 메서드가 있어야 합니다. |
    | <span style="white-space: nowrap;">`NamedTuple`</span> | <span style="white-space: nowrap;">`NamedTuple`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`NamedTuple`</span> | <span style="white-space: nowrap;">`Object`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`None`</span> | <span style="white-space: nowrap;">`None`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`OrderedDict`</span> | <span style="white-space: nowrap;">`dict`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`OrderedDict`</span> | <span style="white-space: nowrap;">`Mapping`</span> |  | <span style="white-space: nowrap;">Python</span> | 매핑 인터페이스를 구현하고 `items()` 메서드가 있어야 합니다. |
    | <span style="white-space: nowrap;">`OrderedDict`</span> | <span style="white-space: nowrap;">`Object`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`OrderedDict`</span> | <span style="white-space: nowrap;">`OrderedDict`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Path`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`Path`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Path`</span> | <span style="white-space: nowrap;">`Path`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Pattern`</span> | <span style="white-space: nowrap;">`bytes`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | 입력은 유효한 패턴이어야 합니다. `Pattern[str]`에는 유효하지 않습니다. |
    | <span style="white-space: nowrap;">`Pattern`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> | 입력은 유효한 패턴이어야 합니다. `Pattern[bytes]`에는 유효하지 않습니다. |
    | <span style="white-space: nowrap;">`Pattern`</span> | <span style="white-space: nowrap;">`Pattern`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | 패턴 타입(`str` 또는 `bytes`)이 일치해야 합니다. |
    | <span style="white-space: nowrap;">`Sequence`</span> | <span style="white-space: nowrap;">`deque`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Sequence`</span> | <span style="white-space: nowrap;">`list`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Sequence`</span> | <span style="white-space: nowrap;">`tuple`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Sequence`</span> | <span style="white-space: nowrap;">`Array`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`TypedDict`</span> | <span style="white-space: nowrap;">`dict`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`TypedDict`</span> | <span style="white-space: nowrap;">`Mapping`</span> |  | <span style="white-space: nowrap;">Python</span> | 매핑 인터페이스를 구현하고 `items()` 메서드가 있어야 합니다. |
    | <span style="white-space: nowrap;">`TypedDict`</span> | <span style="white-space: nowrap;">`Object`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`UUID`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> | 16개의 원시 바이트 또는 UTF-8로 인코딩된 UUID 문자열. |
    | <span style="white-space: nowrap;">`UUID`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`UUID`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`UUID`</span> | <span style="white-space: nowrap;">`UUID`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |

=== "JSON"
| 필드 타입 | 입력 | 엄격 | 입력 소스 | 조건 |
    | - | - | - | - | - |
    | <span style="white-space: nowrap;">`bool`</span> | <span style="white-space: nowrap;">`bool`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`bool`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 허용되는 값: `0.0, 1.0`. |
    | <span style="white-space: nowrap;">`bool`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 허용되는 값: `0, 1`. |
    | <span style="white-space: nowrap;">`bool`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 대소문자를 구분하지 않습니다. 허용되는 값: `'0'`, `'off'`, `'f'`, `'false'`, `'n'`, `'no'`, `'1'`, `'on'`, `'t'`, `'true'`, `'y'`, `'yes'`. |
    | <span style="white-space: nowrap;">`bytes`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | `val_json_bytes` 설정(기본값 UTF-8)에 따라 디코딩됩니다. |
    | <span style="white-space: nowrap;">`callable`</span> | <span style="white-space: nowrap;">`-`</span> |  | <span style="white-space: nowrap;">JSON</span> | 절대 유효하지 않습니다. |
    | <span style="white-space: nowrap;">`complex`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`complex`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`complex`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 유효한 복소수 문자열이어야 합니다. 예: `1+2j`. |
    | <span style="white-space: nowrap;">`date`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | `val_temporal_unit` 설정에 따라 에포크로부터의 초 또는 밀리초로 해석됩니다. 정확한 날짜여야 합니다. |
    | <span style="white-space: nowrap;">`date`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | `val_temporal_unit` 설정에 따라 에포크로부터의 초 또는 밀리초로 해석됩니다. 정확한 날짜여야 합니다. |
    | <span style="white-space: nowrap;">`date`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 형식: `YYYY-MM-DD` 또는 유닉스 타임스탬프. 정확한 날짜여야 합니다. |
    | <span style="white-space: nowrap;">`date`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 형식: `YYYY-MM-DD`, 시간 구성 요소가 0인 datetime 또는 유닉스 타임스탬프. 정확한 날짜여야 합니다. [speedate](https://docs.rs/speedate/latest/speedate/)를 참조하세요. |
    | <span style="white-space: nowrap;">`datetime`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | `val_temporal_unit` 설정에 따라 에포크로부터의 초 또는 밀리초로 해석됩니다. |
    | <span style="white-space: nowrap;">`datetime`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | `val_temporal_unit` 설정에 따라 에포크로부터의 초 또는 밀리초로 해석됩니다. |
    | <span style="white-space: nowrap;">`datetime`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 형식: `YYYY-MM-DDTHH:MM:SS.f` 또는 유닉스 타임스탬프. [speedate](https://docs.rs/speedate/latest/speedate/)를 참조하세요. |
    | <span style="white-space: nowrap;">`datetime`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 형식: `YYYY-MM-DDTHH:MM:SS.f`, `YYYY-MM-DD` 또는 유닉스 타임스탬프. [speedate](https://docs.rs/speedate/latest/speedate/)를 참조하세요. |
    | <span style="white-space: nowrap;">`deque`</span> | <span style="white-space: nowrap;">`Array`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`dict`</span> | <span style="white-space: nowrap;">`Object`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`float`</span> | <span style="white-space: nowrap;">`bool`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`float`</span> | <span style="white-space: nowrap;">`float`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> | `bool`은 명시적으로 금지됩니다. |
    | <span style="white-space: nowrap;">`float`</span> | <span style="white-space: nowrap;">`int`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`float`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 유효한 float이어야 합니다. 예: `3.141`, `1e3` 또는 `inf`. 앞뒤 공백과 밑줄이 허용됩니다. |
    | <span style="white-space: nowrap;">`frozendict`</span> | <span style="white-space: nowrap;">`Object`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | `frozendict`는 Python 3.15 이상에서만 사용할 수 있습니다. |
    | <span style="white-space: nowrap;">`frozenset`</span> | <span style="white-space: nowrap;">`Array`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`int`</span> | <span style="white-space: nowrap;">`bool`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`int`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 정확한 int여야 합니다. 예: `val % 1 == 0`. `nan`, `inf`에는 에러가 발생합니다. |
    | <span style="white-space: nowrap;">`int`</span> | <span style="white-space: nowrap;">`int`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> | `bool`은 명시적으로 금지됩니다. |
    | <span style="white-space: nowrap;">`int`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 유효한 정수여야 합니다. 예: `123`. 앞뒤 공백, 밑줄, 0인 소수부(예: `1.0`)가 허용됩니다. |
    | <span style="white-space: nowrap;">`list`</span> | <span style="white-space: nowrap;">`Array`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`namedtuple`</span> | <span style="white-space: nowrap;">`Array`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`namedtuple`</span> | <span style="white-space: nowrap;">`Object`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`set`</span> | <span style="white-space: nowrap;">`Array`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`str`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | `coerce_numbers_to_str`이 활성화된 경우에만 해당합니다. |
    | <span style="white-space: nowrap;">`str`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | `coerce_numbers_to_str`이 활성화된 경우에만 해당합니다. |
    | <span style="white-space: nowrap;">`str`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`time`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 초로 해석됩니다. 범위 `0 - 86399.9*`. |
    | <span style="white-space: nowrap;">`time`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 초로 해석됩니다. 범위 `0 - 86399`. |
    | <span style="white-space: nowrap;">`time`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 형식: `HH:MM[:SS[.FFFFFF]]`, 선택적으로 시간대 오프셋 포함. [speedate](https://docs.rs/speedate/latest/speedate/)를 참조하세요. |
    | <span style="white-space: nowrap;">`time`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 형식: `HH:MM[:SS[.FFFFFF]]`, 선택적으로 시간대 오프셋 포함. [speedate](https://docs.rs/speedate/latest/speedate/)를 참조하세요. |
    | <span style="white-space: nowrap;">`timedelta`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 초로 해석됩니다. |
    | <span style="white-space: nowrap;">`timedelta`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 초로 해석됩니다. |
    | <span style="white-space: nowrap;">`timedelta`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 형식: `ISO8601`. [speedate](https://docs.rs/speedate/latest/speedate/)를 참조하세요. |
    | <span style="white-space: nowrap;">`timedelta`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 형식: `ISO8601`. [speedate](https://docs.rs/speedate/latest/speedate/)를 참조하세요. |
    | <span style="white-space: nowrap;">`tuple`</span> | <span style="white-space: nowrap;">`Array`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`type`</span> | <span style="white-space: nowrap;">`-`</span> |  | <span style="white-space: nowrap;">JSON</span> | 절대 유효하지 않습니다. |
    | <span style="white-space: nowrap;">`Any`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`ByteSize`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 정확한 int여야 합니다. 예: `val % 1 == 0`. |
    | <span style="white-space: nowrap;">`ByteSize`</span> | <span style="white-space: nowrap;">`int`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`ByteSize`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`Counter`</span> | <span style="white-space: nowrap;">`Object`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`Decimal`</span> | <span style="white-space: nowrap;">`float`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`Decimal`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`Decimal`</span> | <span style="white-space: nowrap;">`int`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`Decimal`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`Decimal`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`Decimal`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 유효한 십진수여야 합니다. 예: `3.141` 또는 `1e3`. 앞뒤 공백과 밑줄이 허용됩니다. |
    | <span style="white-space: nowrap;">`Enum`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 입력값은 열거형 값으로 변환할 수 있어야 합니다. |
    | <span style="white-space: nowrap;">`Fraction`</span> | <span style="white-space: nowrap;">`float`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`Fraction`</span> | <span style="white-space: nowrap;">`int`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`Fraction`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 유효한 분수여야 합니다. 예: `1/3` 또는 `0.5`. |
    | <span style="white-space: nowrap;">`Hashable`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> | `Hashable`에 대한 `isinstance()` 검사가 `True`를 반환해야 합니다. |
    | <span style="white-space: nowrap;">`IPv4Address`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | IP 주소를 나타내는 정수로, `2**32`보다 작아야 합니다 |
    | <span style="white-space: nowrap;">`IPv4Address`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`IPv4Address`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`IPv4Interface`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | IP 주소를 나타내는 정수로, `2**32`보다 작아야 합니다 |
    | <span style="white-space: nowrap;">`IPv4Interface`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`IPv4Interface`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`IPv4Network`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | IP 네트워크를 나타내는 정수로, `2**32`보다 작아야 합니다 |
    | <span style="white-space: nowrap;">`IPv4Network`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 호스트 비트는 0이어야 합니다. |
    | <span style="white-space: nowrap;">`IPv4Network`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 호스트 비트는 0이어야 합니다. |
    | <span style="white-space: nowrap;">`IPv6Address`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | IP 주소를 나타내는 정수로, `2**128`보다 작아야 합니다 |
    | <span style="white-space: nowrap;">`IPv6Address`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`IPv6Address`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`IPv6Interface`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | IP 주소를 나타내는 정수로, `2**128`보다 작아야 합니다 |
    | <span style="white-space: nowrap;">`IPv6Interface`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`IPv6Interface`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`IPv6Network`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | IP 주소를 나타내는 정수로, `2**128`보다 작아야 합니다 |
    | <span style="white-space: nowrap;">`IPv6Network`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 호스트 비트는 0이어야 합니다. |
    | <span style="white-space: nowrap;">`IPv6Network`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 호스트 비트는 0이어야 합니다. |
    | <span style="white-space: nowrap;">`InstanceOf`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 감싸진 타입으로 검증됩니다. |
    | <span style="white-space: nowrap;">`IntEnum`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 입력값은 타입 강제 변환 없이 열거형 값 중 하나여야 합니다. |
    | <span style="white-space: nowrap;">`Iterable`</span> | <span style="white-space: nowrap;">`Array`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`Literal`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> | 입력은 리터럴 값 중 하나와 같아야 합니다. |
    | <span style="white-space: nowrap;">`NamedTuple`</span> | <span style="white-space: nowrap;">`Array`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`NamedTuple`</span> | <span style="white-space: nowrap;">`Object`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`None`</span> | <span style="white-space: nowrap;">`None`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`OrderedDict`</span> | <span style="white-space: nowrap;">`Object`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`Path`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`Pattern`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> | 입력은 유효한 패턴이어야 합니다. `Pattern[bytes]`에는 유효하지 않습니다. |
    | <span style="white-space: nowrap;">`Sequence`</span> | <span style="white-space: nowrap;">`Array`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`TypedDict`</span> | <span style="white-space: nowrap;">`Object`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`UUID`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |

=== "JSON - 엄격"
| 필드 타입 | 입력 | 엄격 | 입력 소스 | 조건 |
    | - | - | - | - | - |
    | <span style="white-space: nowrap;">`bool`</span> | <span style="white-space: nowrap;">`bool`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`bytes`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | `val_json_bytes` 설정(기본값 UTF-8)에 따라 디코딩됩니다. |
    | <span style="white-space: nowrap;">`complex`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 유효한 복소수 문자열이어야 합니다. 예: `1+2j`. |
    | <span style="white-space: nowrap;">`date`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 형식: `YYYY-MM-DD` 또는 유닉스 타임스탬프. 정확한 날짜여야 합니다. |
    | <span style="white-space: nowrap;">`datetime`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 형식: `YYYY-MM-DDTHH:MM:SS.f` 또는 유닉스 타임스탬프. [speedate](https://docs.rs/speedate/latest/speedate/)를 참조하세요. |
    | <span style="white-space: nowrap;">`deque`</span> | <span style="white-space: nowrap;">`Array`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`dict`</span> | <span style="white-space: nowrap;">`Object`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`float`</span> | <span style="white-space: nowrap;">`float`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> | `bool`은 명시적으로 금지됩니다. |
    | <span style="white-space: nowrap;">`float`</span> | <span style="white-space: nowrap;">`int`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`frozendict`</span> | <span style="white-space: nowrap;">`Object`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | `frozendict`는 Python 3.15 이상에서만 사용할 수 있습니다. |
    | <span style="white-space: nowrap;">`frozenset`</span> | <span style="white-space: nowrap;">`Array`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`int`</span> | <span style="white-space: nowrap;">`int`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> | `bool`은 명시적으로 금지됩니다. |
    | <span style="white-space: nowrap;">`list`</span> | <span style="white-space: nowrap;">`Array`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`namedtuple`</span> | <span style="white-space: nowrap;">`Array`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`namedtuple`</span> | <span style="white-space: nowrap;">`Object`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`set`</span> | <span style="white-space: nowrap;">`Array`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`str`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`time`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 형식: `HH:MM[:SS[.FFFFFF]]`, 선택적으로 시간대 오프셋 포함. [speedate](https://docs.rs/speedate/latest/speedate/)를 참조하세요. |
    | <span style="white-space: nowrap;">`timedelta`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 형식: `ISO8601`. [speedate](https://docs.rs/speedate/latest/speedate/)를 참조하세요. |
    | <span style="white-space: nowrap;">`tuple`</span> | <span style="white-space: nowrap;">`Array`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`Any`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`ByteSize`</span> | <span style="white-space: nowrap;">`int`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`ByteSize`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`Counter`</span> | <span style="white-space: nowrap;">`Object`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`Decimal`</span> | <span style="white-space: nowrap;">`float`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`Decimal`</span> | <span style="white-space: nowrap;">`int`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`Decimal`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`Enum`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 입력값은 열거형 값으로 변환할 수 있어야 합니다. |
    | <span style="white-space: nowrap;">`Fraction`</span> | <span style="white-space: nowrap;">`float`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`Fraction`</span> | <span style="white-space: nowrap;">`int`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`Fraction`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 유효한 분수여야 합니다. 예: `1/3` 또는 `0.5`. |
    | <span style="white-space: nowrap;">`Hashable`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> | `Hashable`에 대한 `isinstance()` 검사가 `True`를 반환해야 합니다. |
    | <span style="white-space: nowrap;">`IPv4Address`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`IPv4Interface`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`IPv4Network`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 호스트 비트는 0이어야 합니다. |
    | <span style="white-space: nowrap;">`IPv6Address`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`IPv6Interface`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`IPv6Network`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 호스트 비트는 0이어야 합니다. |
    | <span style="white-space: nowrap;">`InstanceOf`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 감싸진 타입으로 검증됩니다. |
    | <span style="white-space: nowrap;">`IntEnum`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> | 입력값은 타입 강제 변환 없이 열거형 값 중 하나여야 합니다. |
    | <span style="white-space: nowrap;">`Iterable`</span> | <span style="white-space: nowrap;">`Array`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`Literal`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> | 입력은 리터럴 값 중 하나와 같아야 합니다. |
    | <span style="white-space: nowrap;">`NamedTuple`</span> | <span style="white-space: nowrap;">`Array`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`NamedTuple`</span> | <span style="white-space: nowrap;">`Object`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`None`</span> | <span style="white-space: nowrap;">`None`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`OrderedDict`</span> | <span style="white-space: nowrap;">`Object`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`Path`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`Pattern`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> | 입력은 유효한 패턴이어야 합니다. `Pattern[bytes]`에는 유효하지 않습니다. |
    | <span style="white-space: nowrap;">`Sequence`</span> | <span style="white-space: nowrap;">`Array`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`TypedDict`</span> | <span style="white-space: nowrap;">`Object`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |
    | <span style="white-space: nowrap;">`UUID`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">JSON</span> |  |

=== "Python"
| 필드 타입 | 입력 | 엄격 | 입력 소스 | 조건 |
    | - | - | - | - | - |
    | <span style="white-space: nowrap;">`bool`</span> | <span style="white-space: nowrap;">`bool`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`bool`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> | `str`과 같은 값이 허용됩니다. UTF-8로 가정합니다. |
    | <span style="white-space: nowrap;">`bool`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 허용되는 값: `0.0, 1.0`. |
    | <span style="white-space: nowrap;">`bool`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 허용되는 값: `0, 1`. |
    | <span style="white-space: nowrap;">`bool`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 대소문자를 구분하지 않습니다. 허용되는 값: `'0'`, `'off'`, `'f'`, `'false'`, `'n'`, `'no'`, `'1'`, `'on'`, `'t'`, `'true'`, `'y'`, `'yes'`. |
    | <span style="white-space: nowrap;">`bool`</span> | <span style="white-space: nowrap;">`Decimal`</span> |  | <span style="white-space: nowrap;">Python</span> | 허용되는 값: `Decimal(0), Decimal(1)`. |
    | <span style="white-space: nowrap;">`bytes`</span> | <span style="white-space: nowrap;">`bytearray`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`bytes`</span> | <span style="white-space: nowrap;">`bytes`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`bytes`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python</span> | `val_json_bytes` 설정(기본값 UTF-8)에 따라 디코딩됩니다. |
    | <span style="white-space: nowrap;">`callable`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | `callable()` 검사가 `True`를 반환해야 합니다. |
    | <span style="white-space: nowrap;">`complex`</span> | <span style="white-space: nowrap;">`complex`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`complex`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`complex`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`complex`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python</span> | 유효한 복소수 문자열이어야 합니다. 예: `1+2j`. |
    | <span style="white-space: nowrap;">`complex`</span> | <span style="white-space: nowrap;">`Decimal`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`date`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> | 형식: `YYYY-MM-DD`, 시간 구성 요소가 0인 datetime 또는 유닉스 타임스탬프. 정확한 날짜여야 합니다. [speedate](https://docs.rs/speedate/latest/speedate/)를 참조하세요. UTF-8로 가정합니다. |
    | <span style="white-space: nowrap;">`date`</span> | <span style="white-space: nowrap;">`date`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`date`</span> | <span style="white-space: nowrap;">`datetime`</span> |  | <span style="white-space: nowrap;">Python</span> | 정확한 날짜여야 합니다. 예: `H`, `M`, `S`, `f`가 없어야 합니다. |
    | <span style="white-space: nowrap;">`date`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | `val_temporal_unit` 설정에 따라 에포크로부터의 초 또는 밀리초로 해석됩니다. 정확한 날짜여야 합니다. |
    | <span style="white-space: nowrap;">`date`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | `val_temporal_unit` 설정에 따라 에포크로부터의 초 또는 밀리초로 해석됩니다. 정확한 날짜여야 합니다. |
    | <span style="white-space: nowrap;">`date`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 형식: `YYYY-MM-DD`, 시간 구성 요소가 0인 datetime 또는 유닉스 타임스탬프. 정확한 날짜여야 합니다. [speedate](https://docs.rs/speedate/latest/speedate/)를 참조하세요. |
    | <span style="white-space: nowrap;">`date`</span> | <span style="white-space: nowrap;">`Decimal`</span> |  | <span style="white-space: nowrap;">Python</span> | `val_temporal_unit` 설정에 따라 에포크로부터의 초 또는 밀리초로 해석됩니다. 정확한 날짜여야 합니다. |
    | <span style="white-space: nowrap;">`datetime`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> | 형식: `YYYY-MM-DDTHH:MM:SS.f`, `YYYY-MM-DD` 또는 유닉스 타임스탬프. [speedate](https://docs.rs/speedate/latest/speedate/)를 참조하세요. UTF-8로 가정합니다. |
    | <span style="white-space: nowrap;">`datetime`</span> | <span style="white-space: nowrap;">`date`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`datetime`</span> | <span style="white-space: nowrap;">`datetime`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`datetime`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | `val_temporal_unit` 설정에 따라 에포크로부터의 초 또는 밀리초로 해석됩니다. |
    | <span style="white-space: nowrap;">`datetime`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | `val_temporal_unit` 설정에 따라 에포크로부터의 초 또는 밀리초로 해석됩니다. |
    | <span style="white-space: nowrap;">`datetime`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 형식: `YYYY-MM-DDTHH:MM:SS.f`, `YYYY-MM-DD` 또는 유닉스 타임스탬프. [speedate](https://docs.rs/speedate/latest/speedate/)를 참조하세요. |
    | <span style="white-space: nowrap;">`datetime`</span> | <span style="white-space: nowrap;">`Decimal`</span> |  | <span style="white-space: nowrap;">Python</span> | `val_temporal_unit` 설정에 따라 에포크로부터의 초 또는 밀리초로 해석됩니다. |
    | <span style="white-space: nowrap;">`deque`</span> | <span style="white-space: nowrap;">`deque`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`deque`</span> | <span style="white-space: nowrap;">`frozenset`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`deque`</span> | <span style="white-space: nowrap;">`list`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`deque`</span> | <span style="white-space: nowrap;">`set`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`deque`</span> | <span style="white-space: nowrap;">`tuple`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`deque`</span> | <span style="white-space: nowrap;">`Iterable`</span> |  | <span style="white-space: nowrap;">Python</span> | `str`, `bytes`, `bytearray`, `dict`, 매핑을 제외한 모든 이터러블. 예: 제너레이터. |
    | <span style="white-space: nowrap;">`dict`</span> | <span style="white-space: nowrap;">`dict`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`dict`</span> | <span style="white-space: nowrap;">`Mapping`</span> |  | <span style="white-space: nowrap;">Python</span> | 매핑 인터페이스를 구현하고 `items()` 메서드가 있어야 합니다. |
    | <span style="white-space: nowrap;">`float`</span> | <span style="white-space: nowrap;">`bool`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`float`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> | 유효한 float이어야 합니다. 예: `3.141`, `1e3` 또는 `inf`. 앞뒤 공백과 밑줄이 허용됩니다. UTF-8로 가정합니다. |
    | <span style="white-space: nowrap;">`float`</span> | <span style="white-space: nowrap;">`float`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> | `bool`은 명시적으로 금지됩니다. |
    | <span style="white-space: nowrap;">`float`</span> | <span style="white-space: nowrap;">`int`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`float`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 유효한 float이어야 합니다. 예: `3.141`, `1e3` 또는 `inf`. 앞뒤 공백과 밑줄이 허용됩니다. |
    | <span style="white-space: nowrap;">`float`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | `__float__()` 또는 `__index__()`를 구현해야 합니다. |
    | <span style="white-space: nowrap;">`float`</span> | <span style="white-space: nowrap;">`Decimal`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`float`</span> | <span style="white-space: nowrap;">`Fraction`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`frozendict`</span> | <span style="white-space: nowrap;">`dict`</span> |  | <span style="white-space: nowrap;">Python</span> | `frozendict`는 Python 3.15 이상에서만 사용할 수 있습니다. |
    | <span style="white-space: nowrap;">`frozendict`</span> | <span style="white-space: nowrap;">`frozendict`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | `frozendict`는 Python 3.15 이상에서만 사용할 수 있습니다. |
    | <span style="white-space: nowrap;">`frozendict`</span> | <span style="white-space: nowrap;">`Mapping`</span> |  | <span style="white-space: nowrap;">Python</span> | `frozendict`는 Python 3.15 이상에서만 사용할 수 있습니다. 입력은 매핑 인터페이스를 구현하고 `items()` 메서드가 있어야 합니다. |
    | <span style="white-space: nowrap;">`frozenset`</span> | <span style="white-space: nowrap;">`deque`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`frozenset`</span> | <span style="white-space: nowrap;">`dict_keys`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`frozenset`</span> | <span style="white-space: nowrap;">`dict_values`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`frozenset`</span> | <span style="white-space: nowrap;">`frozenset`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`frozenset`</span> | <span style="white-space: nowrap;">`list`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`frozenset`</span> | <span style="white-space: nowrap;">`set`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`frozenset`</span> | <span style="white-space: nowrap;">`tuple`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`frozenset`</span> | <span style="white-space: nowrap;">`Iterable`</span> |  | <span style="white-space: nowrap;">Python</span> | `str`, `bytes`, `bytearray`, `dict`, 매핑을 제외한 모든 이터러블. 예: 제너레이터. |
    | <span style="white-space: nowrap;">`int`</span> | <span style="white-space: nowrap;">`bool`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`int`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> | 유효한 정수여야 합니다. 예: `123`. 앞뒤 공백, 밑줄, 0인 소수부(예: `1.0`)가 허용됩니다. UTF-8로 가정합니다. |
    | <span style="white-space: nowrap;">`int`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 정확한 int여야 합니다. 예: `val % 1 == 0`. `nan`, `inf`에는 에러가 발생합니다. |
    | <span style="white-space: nowrap;">`int`</span> | <span style="white-space: nowrap;">`int`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> | `bool`은 명시적으로 금지됩니다. |
    | <span style="white-space: nowrap;">`int`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 유효한 정수여야 합니다. 예: `123`. 앞뒤 공백, 밑줄, 0인 소수부(예: `1.0`)가 허용됩니다. |
    | <span style="white-space: nowrap;">`int`</span> | <span style="white-space: nowrap;">`Decimal`</span> |  | <span style="white-space: nowrap;">Python</span> | 정확한 int여야 합니다. 예: `val % 1 == 0`. |
    | <span style="white-space: nowrap;">`int`</span> | <span style="white-space: nowrap;">`Enum`</span> |  | <span style="white-space: nowrap;">Python</span> | 열거형 멤버의 값을 사용합니다. |
    | <span style="white-space: nowrap;">`int`</span> | <span style="white-space: nowrap;">`Fraction`</span> |  | <span style="white-space: nowrap;">Python</span> | 정확한 int여야 합니다. 예: `val % 1 == 0`. |
    | <span style="white-space: nowrap;">`list`</span> | <span style="white-space: nowrap;">`deque`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`list`</span> | <span style="white-space: nowrap;">`dict_keys`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`list`</span> | <span style="white-space: nowrap;">`dict_values`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`list`</span> | <span style="white-space: nowrap;">`frozenset`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`list`</span> | <span style="white-space: nowrap;">`list`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`list`</span> | <span style="white-space: nowrap;">`set`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`list`</span> | <span style="white-space: nowrap;">`tuple`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`list`</span> | <span style="white-space: nowrap;">`Iterable`</span> |  | <span style="white-space: nowrap;">Python</span> | `str`, `bytes`, `bytearray`, `dict`, 매핑을 제외한 모든 이터러블. 예: 제너레이터. |
    | <span style="white-space: nowrap;">`namedtuple`</span> | <span style="white-space: nowrap;">`dict`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`namedtuple`</span> | <span style="white-space: nowrap;">`list`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`namedtuple`</span> | <span style="white-space: nowrap;">`namedtuple`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`namedtuple`</span> | <span style="white-space: nowrap;">`tuple`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`namedtuple`</span> | <span style="white-space: nowrap;">`Iterable`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | `str`, `bytes`, `bytearray`, `dict`, 매핑을 제외한 모든 이터러블. 예: 제너레이터. |
    | <span style="white-space: nowrap;">`namedtuple`</span> | <span style="white-space: nowrap;">`Mapping`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | 매핑 인터페이스를 구현하고 `items()` 메서드가 있어야 합니다. |
    | <span style="white-space: nowrap;">`namedtuple`</span> | <span style="white-space: nowrap;">`NamedTuple`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`set`</span> | <span style="white-space: nowrap;">`deque`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`set`</span> | <span style="white-space: nowrap;">`dict_keys`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`set`</span> | <span style="white-space: nowrap;">`dict_values`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`set`</span> | <span style="white-space: nowrap;">`frozenset`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`set`</span> | <span style="white-space: nowrap;">`list`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`set`</span> | <span style="white-space: nowrap;">`set`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`set`</span> | <span style="white-space: nowrap;">`tuple`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`set`</span> | <span style="white-space: nowrap;">`Iterable`</span> |  | <span style="white-space: nowrap;">Python</span> | `str`, `bytes`, `bytearray`, `dict`, 매핑을 제외한 모든 이터러블. 예: 제너레이터. |
    | <span style="white-space: nowrap;">`str`</span> | <span style="white-space: nowrap;">`bytearray`</span> |  | <span style="white-space: nowrap;">Python</span> | UTF-8로 가정하며, 유니코드 디코딩 에러 시 에러가 발생합니다. |
    | <span style="white-space: nowrap;">`str`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> | UTF-8로 가정하며, 유니코드 디코딩 에러 시 에러가 발생합니다. |
    | <span style="white-space: nowrap;">`str`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | `coerce_numbers_to_str`이 활성화된 경우에만 해당합니다. |
    | <span style="white-space: nowrap;">`str`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | `coerce_numbers_to_str`이 활성화된 경우에만 해당합니다. |
    | <span style="white-space: nowrap;">`str`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`str`</span> | <span style="white-space: nowrap;">`Decimal`</span> |  | <span style="white-space: nowrap;">Python</span> | `coerce_numbers_to_str`이 활성화된 경우에만 해당합니다. |
    | <span style="white-space: nowrap;">`str`</span> | <span style="white-space: nowrap;">`Enum`</span> |  | <span style="white-space: nowrap;">Python</span> | 열거형 멤버의 값을 사용합니다. |
    | <span style="white-space: nowrap;">`time`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> | 형식: `HH:MM[:SS[.FFFFFF]]`, 선택적으로 시간대 오프셋 포함. [speedate](https://docs.rs/speedate/latest/speedate/)를 참조하세요. UTF-8로 가정합니다. |
    | <span style="white-space: nowrap;">`time`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 초로 해석됩니다. 범위 `0 - 86399.9*`. |
    | <span style="white-space: nowrap;">`time`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 초로 해석됩니다. 범위 `0 - 86399`. |
    | <span style="white-space: nowrap;">`time`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 형식: `HH:MM[:SS[.FFFFFF]]`, 선택적으로 시간대 오프셋 포함. [speedate](https://docs.rs/speedate/latest/speedate/)를 참조하세요. |
    | <span style="white-space: nowrap;">`time`</span> | <span style="white-space: nowrap;">`time`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`time`</span> | <span style="white-space: nowrap;">`Decimal`</span> |  | <span style="white-space: nowrap;">Python</span> | 초로 해석됩니다. 범위 `0 - 86399.9*`. |
    | <span style="white-space: nowrap;">`timedelta`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> | 형식: `ISO8601`. [speedate](https://docs.rs/speedate/latest/speedate/)를 참조하세요(UTF-8). |
    | <span style="white-space: nowrap;">`timedelta`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 초로 해석됩니다. |
    | <span style="white-space: nowrap;">`timedelta`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 초로 해석됩니다. |
    | <span style="white-space: nowrap;">`timedelta`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 형식: `ISO8601`. [speedate](https://docs.rs/speedate/latest/speedate/)를 참조하세요. |
    | <span style="white-space: nowrap;">`timedelta`</span> | <span style="white-space: nowrap;">`timedelta`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`timedelta`</span> | <span style="white-space: nowrap;">`Decimal`</span> |  | <span style="white-space: nowrap;">Python</span> | 초로 해석됩니다. |
    | <span style="white-space: nowrap;">`tuple`</span> | <span style="white-space: nowrap;">`deque`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`tuple`</span> | <span style="white-space: nowrap;">`dict_keys`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`tuple`</span> | <span style="white-space: nowrap;">`dict_values`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`tuple`</span> | <span style="white-space: nowrap;">`frozenset`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`tuple`</span> | <span style="white-space: nowrap;">`list`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`tuple`</span> | <span style="white-space: nowrap;">`set`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`tuple`</span> | <span style="white-space: nowrap;">`tuple`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`tuple`</span> | <span style="white-space: nowrap;">`Iterable`</span> |  | <span style="white-space: nowrap;">Python</span> | `str`, `bytes`, `bytearray`, `dict`, 매핑을 제외한 모든 이터러블. 예: 제너레이터. |
    | <span style="white-space: nowrap;">`type`</span> | <span style="white-space: nowrap;">`type`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Any`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`ByteSize`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 정확한 int여야 합니다. 예: `val % 1 == 0`. |
    | <span style="white-space: nowrap;">`ByteSize`</span> | <span style="white-space: nowrap;">`int`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`ByteSize`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`ByteSize`</span> | <span style="white-space: nowrap;">`Decimal`</span> |  | <span style="white-space: nowrap;">Python</span> | 정확한 int여야 합니다. 예: `val % 1 == 0`. |
    | <span style="white-space: nowrap;">`Counter`</span> | <span style="white-space: nowrap;">`dict`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Counter`</span> | <span style="white-space: nowrap;">`Counter`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Counter`</span> | <span style="white-space: nowrap;">`Mapping`</span> |  | <span style="white-space: nowrap;">Python</span> | 매핑 인터페이스를 구현하고 `items()` 메서드가 있어야 합니다. |
    | <span style="white-space: nowrap;">`Decimal`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`Decimal`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`Decimal`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 유효한 십진수여야 합니다. 예: `3.141` 또는 `1e3`. 앞뒤 공백과 밑줄이 허용됩니다. |
    | <span style="white-space: nowrap;">`Decimal`</span> | <span style="white-space: nowrap;">`tuple`</span> |  | <span style="white-space: nowrap;">Python</span> | Decimal 튜플 형식. 예: `(0, (1, 4, 1), -2)`. |
    | <span style="white-space: nowrap;">`Decimal`</span> | <span style="white-space: nowrap;">`Decimal`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Enum`</span> | <span style="white-space: nowrap;">`Any`</span> |  | <span style="white-space: nowrap;">Python</span> | 입력값은 열거형 값으로 변환할 수 있어야 합니다. |
    | <span style="white-space: nowrap;">`Enum`</span> | <span style="white-space: nowrap;">`Enum`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Fraction`</span> | <span style="white-space: nowrap;">`float`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Fraction`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Fraction`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python</span> | 유효한 분수여야 합니다. 예: `1/3` 또는 `0.5`. |
    | <span style="white-space: nowrap;">`Fraction`</span> | <span style="white-space: nowrap;">`Decimal`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Fraction`</span> | <span style="white-space: nowrap;">`Fraction`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Hashable`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> | `Hashable`에 대한 `isinstance()` 검사가 `True`를 반환해야 합니다. |
    | <span style="white-space: nowrap;">`IPv4Address`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv4Address`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | IP 주소를 나타내는 정수로, `2**32`보다 작아야 합니다 |
    | <span style="white-space: nowrap;">`IPv4Address`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`IPv4Address`</span> | <span style="white-space: nowrap;">`IPv4Address`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv4Address`</span> | <span style="white-space: nowrap;">`IPv4Interface`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv4Interface`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv4Interface`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | IP 주소를 나타내는 정수로, `2**32`보다 작아야 합니다 |
    | <span style="white-space: nowrap;">`IPv4Interface`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`IPv4Interface`</span> | <span style="white-space: nowrap;">`tuple`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv4Interface`</span> | <span style="white-space: nowrap;">`IPv4Address`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv4Interface`</span> | <span style="white-space: nowrap;">`IPv4Interface`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv4Interface`</span> | <span style="white-space: nowrap;">`IPv4Network`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv4Network`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv4Network`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | IP 네트워크를 나타내는 정수로, `2**32`보다 작아야 합니다 |
    | <span style="white-space: nowrap;">`IPv4Network`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 호스트 비트는 0이어야 합니다. |
    | <span style="white-space: nowrap;">`IPv4Network`</span> | <span style="white-space: nowrap;">`tuple`</span> |  | <span style="white-space: nowrap;">Python</span> | 호스트 비트는 0이어야 합니다. |
    | <span style="white-space: nowrap;">`IPv4Network`</span> | <span style="white-space: nowrap;">`IPv4Address`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv4Network`</span> | <span style="white-space: nowrap;">`IPv4Interface`</span> |  | <span style="white-space: nowrap;">Python</span> | 호스트 비트는 0이어야 합니다. |
    | <span style="white-space: nowrap;">`IPv4Network`</span> | <span style="white-space: nowrap;">`IPv4Network`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv6Address`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv6Address`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | IP 주소를 나타내는 정수로, `2**128`보다 작아야 합니다 |
    | <span style="white-space: nowrap;">`IPv6Address`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`IPv6Address`</span> | <span style="white-space: nowrap;">`IPv6Address`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv6Address`</span> | <span style="white-space: nowrap;">`IPv6Interface`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv6Interface`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv6Interface`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | IP 주소를 나타내는 정수로, `2**128`보다 작아야 합니다 |
    | <span style="white-space: nowrap;">`IPv6Interface`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`IPv6Interface`</span> | <span style="white-space: nowrap;">`tuple`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv6Interface`</span> | <span style="white-space: nowrap;">`IPv6Address`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv6Interface`</span> | <span style="white-space: nowrap;">`IPv6Interface`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv6Interface`</span> | <span style="white-space: nowrap;">`IPv6Network`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv6Network`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv6Network`</span> | <span style="white-space: nowrap;">`int`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | IP 주소를 나타내는 정수로, `2**128`보다 작아야 합니다 |
    | <span style="white-space: nowrap;">`IPv6Network`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python & JSON</span> | 호스트 비트는 0이어야 합니다. |
    | <span style="white-space: nowrap;">`IPv6Network`</span> | <span style="white-space: nowrap;">`tuple`</span> |  | <span style="white-space: nowrap;">Python</span> | 호스트 비트는 0이어야 합니다. |
    | <span style="white-space: nowrap;">`IPv6Network`</span> | <span style="white-space: nowrap;">`IPv6Address`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv6Network`</span> | <span style="white-space: nowrap;">`IPv6Interface`</span> |  | <span style="white-space: nowrap;">Python</span> | 호스트 비트는 0이어야 합니다. |
    | <span style="white-space: nowrap;">`IPv6Network`</span> | <span style="white-space: nowrap;">`IPv6Network`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`InstanceOf`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | `isinstance()` 검사가 `True`를 반환해야 합니다. |
    | <span style="white-space: nowrap;">`IntEnum`</span> | <span style="white-space: nowrap;">`Any`</span> |  | <span style="white-space: nowrap;">Python</span> | 입력값은 열거형 값으로 변환할 수 있어야 합니다. |
    | <span style="white-space: nowrap;">`IntEnum`</span> | <span style="white-space: nowrap;">`IntEnum`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Iterable`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | `iter()`가 성공하는 모든 객체. 항목은 지연 검증됩니다. |
    | <span style="white-space: nowrap;">`Literal`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> | 입력은 리터럴 값 중 하나와 같아야 합니다. |
    | <span style="white-space: nowrap;">`NamedTuple`</span> | <span style="white-space: nowrap;">`dict`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`NamedTuple`</span> | <span style="white-space: nowrap;">`list`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`NamedTuple`</span> | <span style="white-space: nowrap;">`namedtuple`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`NamedTuple`</span> | <span style="white-space: nowrap;">`tuple`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`NamedTuple`</span> | <span style="white-space: nowrap;">`Iterable`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | `str`, `bytes`, `bytearray`, `dict`, 매핑을 제외한 모든 이터러블. 예: 제너레이터. |
    | <span style="white-space: nowrap;">`NamedTuple`</span> | <span style="white-space: nowrap;">`Mapping`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | 매핑 인터페이스를 구현하고 `items()` 메서드가 있어야 합니다. |
    | <span style="white-space: nowrap;">`NamedTuple`</span> | <span style="white-space: nowrap;">`NamedTuple`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`None`</span> | <span style="white-space: nowrap;">`None`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`OrderedDict`</span> | <span style="white-space: nowrap;">`dict`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`OrderedDict`</span> | <span style="white-space: nowrap;">`Mapping`</span> |  | <span style="white-space: nowrap;">Python</span> | 매핑 인터페이스를 구현하고 `items()` 메서드가 있어야 합니다. |
    | <span style="white-space: nowrap;">`OrderedDict`</span> | <span style="white-space: nowrap;">`OrderedDict`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Path`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Path`</span> | <span style="white-space: nowrap;">`Path`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Pattern`</span> | <span style="white-space: nowrap;">`bytes`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | 입력은 유효한 패턴이어야 합니다. `Pattern[str]`에는 유효하지 않습니다. |
    | <span style="white-space: nowrap;">`Pattern`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> | 입력은 유효한 패턴이어야 합니다. `Pattern[bytes]`에는 유효하지 않습니다. |
    | <span style="white-space: nowrap;">`Pattern`</span> | <span style="white-space: nowrap;">`Pattern`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | 패턴 타입(`str` 또는 `bytes`)이 일치해야 합니다. |
    | <span style="white-space: nowrap;">`Sequence`</span> | <span style="white-space: nowrap;">`deque`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Sequence`</span> | <span style="white-space: nowrap;">`list`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Sequence`</span> | <span style="white-space: nowrap;">`tuple`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`TypedDict`</span> | <span style="white-space: nowrap;">`dict`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`TypedDict`</span> | <span style="white-space: nowrap;">`Mapping`</span> |  | <span style="white-space: nowrap;">Python</span> | 매핑 인터페이스를 구현하고 `items()` 메서드가 있어야 합니다. |
    | <span style="white-space: nowrap;">`UUID`</span> | <span style="white-space: nowrap;">`bytes`</span> |  | <span style="white-space: nowrap;">Python</span> | 16개의 원시 바이트 또는 UTF-8로 인코딩된 UUID 문자열. |
    | <span style="white-space: nowrap;">`UUID`</span> | <span style="white-space: nowrap;">`str`</span> |  | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`UUID`</span> | <span style="white-space: nowrap;">`UUID`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |

=== "Python - 엄격"
| 필드 타입 | 입력 | 엄격 | 입력 소스 | 조건 |
    | - | - | - | - | - |
    | <span style="white-space: nowrap;">`bool`</span> | <span style="white-space: nowrap;">`bool`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`bytes`</span> | <span style="white-space: nowrap;">`bytes`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`callable`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | `callable()` 검사가 `True`를 반환해야 합니다. |
    | <span style="white-space: nowrap;">`complex`</span> | <span style="white-space: nowrap;">`complex`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`date`</span> | <span style="white-space: nowrap;">`date`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`datetime`</span> | <span style="white-space: nowrap;">`datetime`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`deque`</span> | <span style="white-space: nowrap;">`deque`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`dict`</span> | <span style="white-space: nowrap;">`dict`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`float`</span> | <span style="white-space: nowrap;">`float`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> | `bool`은 명시적으로 금지됩니다. |
    | <span style="white-space: nowrap;">`float`</span> | <span style="white-space: nowrap;">`int`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`float`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | `__float__()` 또는 `__index__()`를 구현해야 합니다. |
    | <span style="white-space: nowrap;">`float`</span> | <span style="white-space: nowrap;">`Decimal`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`float`</span> | <span style="white-space: nowrap;">`Fraction`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`frozendict`</span> | <span style="white-space: nowrap;">`frozendict`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | `frozendict`는 Python 3.15 이상에서만 사용할 수 있습니다. |
    | <span style="white-space: nowrap;">`frozenset`</span> | <span style="white-space: nowrap;">`frozenset`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`int`</span> | <span style="white-space: nowrap;">`int`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> | `bool`은 명시적으로 금지됩니다. |
    | <span style="white-space: nowrap;">`list`</span> | <span style="white-space: nowrap;">`list`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`namedtuple`</span> | <span style="white-space: nowrap;">`dict`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`namedtuple`</span> | <span style="white-space: nowrap;">`list`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`namedtuple`</span> | <span style="white-space: nowrap;">`namedtuple`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`namedtuple`</span> | <span style="white-space: nowrap;">`tuple`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`namedtuple`</span> | <span style="white-space: nowrap;">`Iterable`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | `str`, `bytes`, `bytearray`, `dict`, 매핑을 제외한 모든 이터러블. 예: 제너레이터. |
    | <span style="white-space: nowrap;">`namedtuple`</span> | <span style="white-space: nowrap;">`Mapping`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | 매핑 인터페이스를 구현하고 `items()` 메서드가 있어야 합니다. |
    | <span style="white-space: nowrap;">`namedtuple`</span> | <span style="white-space: nowrap;">`NamedTuple`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`set`</span> | <span style="white-space: nowrap;">`set`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`str`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`time`</span> | <span style="white-space: nowrap;">`time`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`timedelta`</span> | <span style="white-space: nowrap;">`timedelta`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`tuple`</span> | <span style="white-space: nowrap;">`tuple`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`type`</span> | <span style="white-space: nowrap;">`type`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Any`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`ByteSize`</span> | <span style="white-space: nowrap;">`int`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`ByteSize`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`Counter`</span> | <span style="white-space: nowrap;">`Counter`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Decimal`</span> | <span style="white-space: nowrap;">`Decimal`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Enum`</span> | <span style="white-space: nowrap;">`Enum`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Fraction`</span> | <span style="white-space: nowrap;">`Fraction`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Hashable`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> | `Hashable`에 대한 `isinstance()` 검사가 `True`를 반환해야 합니다. |
    | <span style="white-space: nowrap;">`IPv4Address`</span> | <span style="white-space: nowrap;">`IPv4Address`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv4Address`</span> | <span style="white-space: nowrap;">`IPv4Interface`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv4Interface`</span> | <span style="white-space: nowrap;">`IPv4Interface`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv4Network`</span> | <span style="white-space: nowrap;">`IPv4Network`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv6Address`</span> | <span style="white-space: nowrap;">`IPv6Address`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv6Address`</span> | <span style="white-space: nowrap;">`IPv6Interface`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv6Interface`</span> | <span style="white-space: nowrap;">`IPv6Interface`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`IPv6Network`</span> | <span style="white-space: nowrap;">`IPv6Network`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`InstanceOf`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | `isinstance()` 검사가 `True`를 반환해야 합니다. |
    | <span style="white-space: nowrap;">`IntEnum`</span> | <span style="white-space: nowrap;">`IntEnum`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Iterable`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | `iter()`가 성공하는 모든 객체. 항목은 지연 검증됩니다. |
    | <span style="white-space: nowrap;">`Literal`</span> | <span style="white-space: nowrap;">`Any`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> | 입력은 리터럴 값 중 하나와 같아야 합니다. |
    | <span style="white-space: nowrap;">`NamedTuple`</span> | <span style="white-space: nowrap;">`dict`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`NamedTuple`</span> | <span style="white-space: nowrap;">`list`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`NamedTuple`</span> | <span style="white-space: nowrap;">`namedtuple`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`NamedTuple`</span> | <span style="white-space: nowrap;">`tuple`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`NamedTuple`</span> | <span style="white-space: nowrap;">`Iterable`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | `str`, `bytes`, `bytearray`, `dict`, 매핑을 제외한 모든 이터러블. 예: 제너레이터. |
    | <span style="white-space: nowrap;">`NamedTuple`</span> | <span style="white-space: nowrap;">`Mapping`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | 매핑 인터페이스를 구현하고 `items()` 메서드가 있어야 합니다. |
    | <span style="white-space: nowrap;">`NamedTuple`</span> | <span style="white-space: nowrap;">`NamedTuple`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`None`</span> | <span style="white-space: nowrap;">`None`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> |  |
    | <span style="white-space: nowrap;">`OrderedDict`</span> | <span style="white-space: nowrap;">`OrderedDict`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Path`</span> | <span style="white-space: nowrap;">`Path`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Pattern`</span> | <span style="white-space: nowrap;">`bytes`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | 입력은 유효한 패턴이어야 합니다. `Pattern[str]`에는 유효하지 않습니다. |
    | <span style="white-space: nowrap;">`Pattern`</span> | <span style="white-space: nowrap;">`str`</span> | ✓ | <span style="white-space: nowrap;">Python & JSON</span> | 입력은 유효한 패턴이어야 합니다. `Pattern[bytes]`에는 유효하지 않습니다. |
    | <span style="white-space: nowrap;">`Pattern`</span> | <span style="white-space: nowrap;">`Pattern`</span> | ✓ | <span style="white-space: nowrap;">Python</span> | 패턴 타입(`str` 또는 `bytes`)이 일치해야 합니다. |
    | <span style="white-space: nowrap;">`Sequence`</span> | <span style="white-space: nowrap;">`list`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`Sequence`</span> | <span style="white-space: nowrap;">`tuple`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`TypedDict`</span> | <span style="white-space: nowrap;">`dict`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
    | <span style="white-space: nowrap;">`UUID`</span> | <span style="white-space: nowrap;">`UUID`</span> | ✓ | <span style="white-space: nowrap;">Python</span> |  |
