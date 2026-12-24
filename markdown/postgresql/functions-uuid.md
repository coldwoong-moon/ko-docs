<!-- 원문: https://www.postgresql.org/docs/19/functions-uuid.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9.15. UUID 함수 {#FUNCTIONS-UUID}

[표 9.46](#FUNC_UUID_GEN_TABLE)에 UUID를 생성하는 데 사용할 수 있는 PostgreSQL 함수가 나와 있습니다.

<a id="FUNC_UUID_GEN_TABLE"></a>**표 9.46. UUID 생성 함수**

| 함수<br>설명<br>예 |
| --- |
| `gen_random_uuid ( )` → `uuid`<br>`uuidv4 ( )` → `uuid`<br>버전 4(무작위) UUID를 생성합니다<br>`gen_random_uuid()` → `5b30857f-0bfa-48b5-ac0b-5c64e28078d1`<br>`uuidv4()` → `b42410ee-132f-42ee-9e4f-09a6485c95b8` |
| `uuidv7 ( [ shift interval ] )` → `uuid`<br>버전 7(시간순) UUID를 생성합니다. 타임스탬프는 밀리초 정밀도의 UNIX 타임스탬프 + 밀리초 미만 타임스탬프 + 난수를 사용하여 계산됩니다. 선택적 매개변수 `shift`는 계산된 타임스탬프를 주어진 `interval`만큼 이동합니다. 무한 간격 값은 받아들이지 않습니다. 이동한 타임스탬프는 UUID 버전 7의 48비트 밀리초 타임스탬프 필드가 지원하는 범위, 즉 1970-01-01 00:00:00 UTC부터 대략 10889년까지에 속해야 합니다. 결과 타임스탬프가 이 범위를 벗어나면 오류가 발생합니다.<br>`uuidv7()` → `019535d9-3df7-79fb-b466-fa907fa17f9e` |

!!! note "Note"

    [uuid-ossp](uuid-ossp.md) 모듈은 UUID를 생성하는 다른 표준 알고리즘을 구현하는 추가 함수를 제공합니다.

[표 9.47](#FUNC_UUID_EXTRACT_TABLE)에 UUID에서 정보를 추출하는 데 사용할 수 있는 PostgreSQL 함수가 나와 있습니다.

<a id="FUNC_UUID_EXTRACT_TABLE"></a>**표 9.47. UUID 추출 함수**

| 함수<br>설명<br>예 |
| --- |
| `uuid_extract_timestamp ( uuid )` → `timestamp with time zone`<br>버전 1 또는 7의 UUID에서 `timestamp with time zone`을 추출합니다. 다른 버전의 경우 이 함수는 null을 반환합니다. 추출된 타임스탬프가 UUID가 생성된 시간과 반드시 정확히 같지는 않다는 점에 유의하세요. 이는 UUID를 생성한 구현에 따라 다릅니다.<br>`uuid_extract_timestamp('019535d9-3df7-79fb-b466-fa907fa17f9e' :: uuid)` → `2025-02-23 21:46:24.503-05` |
| `uuid_extract_version ( uuid )` → `smallint`<br>[RFC 9562](https://datatracker.ietf.org/doc/html/rfc9562)에서 설명하는 변형 가운데 하나인 UUID에서 버전을 추출합니다. 다른 변형의 경우 이 함수는 null을 반환합니다. 예를 들어 `gen_random_uuid()`로 생성한 UUID에 대해 이 함수는 4를 반환합니다.<br>`uuid_extract_version('41db1265-8bc1-4ab3-992f-885799a4af1d' :: uuid)` → `4`<br>`uuid_extract_version('019535d9-3df7-79fb-b466-fa907fa17f9e' :: uuid)` → `7` |

PostgreSQL은 UUID에 대해 [표 9.1](functions-comparison.md#FUNCTIONS-COMPARISON-OP-TABLE)에 나온 일반적인 비교 연산자도 제공합니다.

PostgreSQL의 데이터 타입 `uuid`에 관한 자세한 내용은 [8.12절](datatype-uuid.md)을 참고하세요.
