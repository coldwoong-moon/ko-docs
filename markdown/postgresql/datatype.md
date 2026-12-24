<!-- 원문: https://www.postgresql.org/docs/19/datatype.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 8장. 데이터 타입 {#DATATYPE}

PostgreSQL에는 사용자가 사용할 수 있는 풍부한 기본 데이터 타입이 있습니다. 사용자는 [CREATE TYPE](sql-createtype.md) 명령을 사용하여 PostgreSQL에 새 타입을 추가할 수 있습니다.

[표 8.1](#DATATYPE-TABLE)에 내장된 모든 범용 데이터 타입이 나와 있습니다. "별칭" 열에 나열된 대체 이름의 대부분은 역사적인 이유로 PostgreSQL이 내부적으로 사용하는 이름입니다. 또한 내부적으로 사용하거나 더 이상 사용을 권장하지 않는 타입도 일부 있지만 여기에는 나열하지 않습니다.

<a id="DATATYPE-TABLE"></a>**표 8.1. 데이터 타입**

| 이름 | 별칭 | 설명 |
| --- | --- | --- |
| `bigint` | `int8` | 부호 있는 8바이트 정수 |
| `bigserial` | `serial8` | 자동으로 증가하는 8바이트 정수 |
| `bit [ (n) ]` |  | 고정 길이 비트 문자열 |
| `bit varying [ (n) ]` | `varbit [ (n) ]` | 가변 길이 비트 문자열 |
| `boolean` | `bool` | 논리 불리언(참/거짓) |
| `box` |  | 평면 위의 직사각형 상자 |
| `bytea` |  | 바이너리 데이터("바이트 배열") |
| `character [ (n) ]` | `char [ (n) ]` | 고정 길이 문자열 |
| `character varying [ (n) ]` | `varchar [ (n) ]` | 가변 길이 문자열 |
| `cidr` |  | IPv4 또는 IPv6 네트워크 주소 |
| `circle` |  | 평면 위의 원 |
| `date` |  | 달력 날짜(년, 월, 일) |
| `double precision` | `float`, `float8` | 배정밀도 부동소수점 수(8바이트) |
| `inet` |  | IPv4 또는 IPv6 호스트 주소 |
| `integer` | `int`, `int4` | 부호 있는 4바이트 정수 |
| `interval [ fields ] [ (p) ]` |  | 시간 간격 |
| `json` |  | 텍스트 JSON 데이터 |
| `jsonb` |  | 분해된 바이너리 JSON 데이터 |
| `line` |  | 평면 위의 무한한 직선 |
| `lseg` |  | 평면 위의 선분 |
| `macaddr` |  | MAC(Media Access Control) 주소 |
| `macaddr8` |  | MAC(Media Access Control) 주소(EUI-64 형식) |
| `money` |  | 통화 금액 |
| `numeric [ (p, s) ]` | `decimal [ (p, s) ]` | 정밀도를 선택할 수 있는 정확한 숫자 |
| `path` |  | 평면 위의 기하 경로 |
| `pg_lsn` |  | PostgreSQL 로그 시퀀스 번호(Log Sequence Number) |
| `pg_snapshot` |  | 사용자 수준 트랜잭션 ID 스냅숏 |
| `point` |  | 평면 위의 기하 점 |
| `polygon` |  | 평면 위의 닫힌 기하 경로 |
| `real` | `float4` | 단정밀도 부동소수점 수(4바이트) |
| `smallint` | `int2` | 부호 있는 2바이트 정수 |
| `smallserial` | `serial2` | 자동으로 증가하는 2바이트 정수 |
| `serial` | `serial4` | 자동으로 증가하는 4바이트 정수 |
| `text` |  | 가변 길이 문자열 |
| `time [ (p) ] [ without time zone ]` |  | 하루 중 시각(시간대 없음) |
| `time [ (p) ] with time zone` | `timetz` | 시간대를 포함한 하루 중 시각 |
| `timestamp [ (p) ] [ without time zone ]` |  | 날짜와 시각(시간대 변환 없음) |
| `timestamp [ (p) ] with time zone` | `timestamptz` | 시간대 변환을 포함한 날짜와 시각 |
| `tsquery` |  | 텍스트 검색 쿼리 |
| `tsvector` |  | 텍스트 검색 문서 |
| `txid_snapshot` |  | 사용자 수준 트랜잭션 ID 스냅숏(더 이상 사용을 권장하지 않음. `pg_snapshot` 참고) |
| `uuid` |  | 범용 고유 식별자 |
| `xml` |  | XML 데이터 |

!!! note "호환성"

    다음 타입(또는 그 표기)은 SQL에 지정되어 있습니다. `bigint`, `bit`, `bit varying`, `boolean`, `char`, `character varying`, `character`, `varchar`, `date`, `double precision`, `integer`, `interval`, `json`, `numeric`, `decimal`, `real`, `smallint`, `time`(시간대 있음 또는 없음), `timestamp`(시간대 있음 또는 없음), `xml`.

각 데이터 타입에는 입력 함수와 출력 함수로 결정되는 외부 표현이 있습니다. 많은 내장 타입에는 분명한 외부 형식이 있습니다. 하지만 일부 타입은 기하 경로처럼 PostgreSQL에만 있거나, 날짜와 시간 타입처럼 가능한 형식이 여러 가지입니다. 일부 입력 함수와 출력 함수는 역으로 되돌릴 수 없습니다. 즉 출력 함수의 결과는 원래 입력과 비교할 때 정확도를 잃을 수 있습니다.

**목차**

-   [8.1. 숫자 타입](datatype-numeric.md)
    -   [8.1.1. 정수 타입](datatype-numeric.md#DATATYPE-INT)
    -   [8.1.2. 임의 정밀도 숫자](datatype-numeric.md#DATATYPE-NUMERIC-DECIMAL)
    -   [8.1.3. 부동소수점 타입](datatype-numeric.md#DATATYPE-FLOAT)
    -   [8.1.4. serial 타입](datatype-numeric.md#DATATYPE-SERIAL)
-   [8.2. 화폐 타입](datatype-money.md)
-   [8.3. 문자 타입](datatype-character.md)
-   [8.4. 이진 데이터 타입](datatype-binary.md)
    -   [8.4.1. `bytea` hex 형식](datatype-binary.md#DATATYPE-BINARY-BYTEA-HEX-FORMAT)
    -   [8.4.2. `bytea` escape 형식](datatype-binary.md#DATATYPE-BINARY-BYTEA-ESCAPE-FORMAT)
-   [8.5. 날짜/시간 타입](datatype-datetime.md)
    -   [8.5.1. 날짜/시간 입력](datatype-datetime.md#DATATYPE-DATETIME-INPUT)
    -   [8.5.2. 날짜/시간 출력](datatype-datetime.md#DATATYPE-DATETIME-OUTPUT)
    -   [8.5.3. 시간대](datatype-datetime.md#DATATYPE-TIMEZONES)
    -   [8.5.4. 간격 입력](datatype-datetime.md#DATATYPE-INTERVAL-INPUT)
    -   [8.5.5. 간격 출력](datatype-datetime.md#DATATYPE-INTERVAL-OUTPUT)
-   [8.6. 불리언 타입](datatype-boolean.md)
-   [8.7. 열거형 타입](datatype-enum.md)
    -   [8.7.1. 열거형 타입의 선언](datatype-enum.md#DATATYPE-ENUM-DECLARATION)
    -   [8.7.2. 순서](datatype-enum.md#DATATYPE-ENUM-ORDERING)
    -   [8.7.3. 타입 안전성](datatype-enum.md#DATATYPE-ENUM-TYPE-SAFETY)
    -   [8.7.4. 구현 세부 사항](datatype-enum.md#DATATYPE-ENUM-IMPLEMENTATION-DETAILS)
-   [8.8. 기하 타입](datatype-geometric.md)
    -   [8.8.1. 점](datatype-geometric.md#DATATYPE-GEOMETRIC-POINTS)
    -   [8.8.2. 직선](datatype-geometric.md#DATATYPE-LINE)
    -   [8.8.3. 선분](datatype-geometric.md#DATATYPE-LSEG)
    -   [8.8.4. 상자](datatype-geometric.md#DATATYPE-GEOMETRIC-BOXES)
    -   [8.8.5. 경로](datatype-geometric.md#DATATYPE-GEOMETRIC-PATHS)
    -   [8.8.6. 다각형](datatype-geometric.md#DATATYPE-POLYGON)
    -   [8.8.7. 원](datatype-geometric.md#DATATYPE-CIRCLE)
-   [8.9. 네트워크 주소 타입](datatype-net-types.md)
    -   [8.9.1. `inet`](datatype-net-types.md#DATATYPE-INET)
    -   [8.9.2. `cidr`](datatype-net-types.md#DATATYPE-CIDR)
    -   [8.9.3. `inet`과 `cidr` 비교](datatype-net-types.md#DATATYPE-INET-VS-CIDR)
    -   [8.9.4. `macaddr`](datatype-net-types.md#DATATYPE-MACADDR)
    -   [8.9.5. `macaddr8`](datatype-net-types.md#DATATYPE-MACADDR8)
-   [8.10. 비트 문자열 타입](datatype-bit.md)
-   [8.11. 텍스트 검색 타입](datatype-textsearch.md)
    -   [8.11.1. `tsvector`](datatype-textsearch.md#DATATYPE-TSVECTOR)
    -   [8.11.2. `tsquery`](datatype-textsearch.md#DATATYPE-TSQUERY)
-   [8.12. UUID 타입](datatype-uuid.md)
-   [8.13. XML 타입](datatype-xml.md)
    -   [8.13.1. XML 값 생성](datatype-xml.md#DATATYPE-XML-CREATING)
    -   [8.13.2. 인코딩 처리](datatype-xml.md#DATATYPE-XML-ENCODING-HANDLING)
    -   [8.13.3. XML 값 접근](datatype-xml.md#DATATYPE-XML-ACCESSING-XML-VALUES)
-   [8.14. JSON 타입](datatype-json.md)
    -   [8.14.1. JSON 입력 및 출력 구문](datatype-json.md#JSON-KEYS-ELEMENTS)
    -   [8.14.2. JSON 문서 설계](datatype-json.md#JSON-DOC-DESIGN)
    -   [8.14.3. `jsonb` 포함과 존재](datatype-json.md#JSON-CONTAINMENT)
    -   [8.14.4. `jsonb` 인덱싱](datatype-json.md#JSON-INDEXING)
    -   [8.14.5. `jsonb` 첨자 접근](datatype-json.md#JSONB-SUBSCRIPTING)
    -   [8.14.6. 변환](datatype-json.md#DATATYPE-JSON-TRANSFORMS)
    -   [8.14.7. jsonpath 타입](datatype-json.md#DATATYPE-JSONPATH)
-   [8.15. 배열](arrays.md)
    -   [8.15.1. 배열 타입의 선언](arrays.md#ARRAYS-DECLARATION)
    -   [8.15.2. 배열 값 입력](arrays.md#ARRAYS-INPUT)
    -   [8.15.3. 배열 접근](arrays.md#ARRAYS-ACCESSING)
    -   [8.15.4. 배열 수정](arrays.md#ARRAYS-MODIFYING)
    -   [8.15.5. 배열 검색](arrays.md#ARRAYS-SEARCHING)
    -   [8.15.6. 배열 입력 및 출력 구문](arrays.md#ARRAYS-IO)
-   [8.16. 복합 타입](rowtypes.md)
    -   [8.16.1. 복합 타입의 선언](rowtypes.md#ROWTYPES-DECLARING)
    -   [8.16.2. 복합 값 구성](rowtypes.md#ROWTYPES-CONSTRUCTING)
    -   [8.16.3. 복합 타입 접근](rowtypes.md#ROWTYPES-ACCESSING)
    -   [8.16.4. 복합 타입 수정](rowtypes.md#ROWTYPES-MODIFYING)
    -   [8.16.5. 쿼리에서 복합 타입 사용하기](rowtypes.md#ROWTYPES-USAGE)
    -   [8.16.6. 복합 타입 입력 및 출력 구문](rowtypes.md#ROWTYPES-IO-SYNTAX)
-   [8.17. 범위 타입](rangetypes.md)
    -   [8.17.1. 내장 범위 및 다중 범위 타입](rangetypes.md#RANGETYPES-BUILTIN)
    -   [8.17.2. 예제](rangetypes.md#RANGETYPES-EXAMPLES)
    -   [8.17.3. 경계의 포함과 제외](rangetypes.md#RANGETYPES-INCLUSIVITY)
    -   [8.17.4. 무한한(경계 없는) 범위](rangetypes.md#RANGETYPES-INFINITE)
    -   [8.17.5. 범위 입력/출력](rangetypes.md#RANGETYPES-IO)
    -   [8.17.6. 범위와 다중 범위 구성](rangetypes.md#RANGETYPES-CONSTRUCT)
    -   [8.17.7. 이산 범위 타입](rangetypes.md#RANGETYPES-DISCRETE)
    -   [8.17.8. 새 범위 타입 정의](rangetypes.md#RANGETYPES-DEFINING)
    -   [8.17.9. 인덱싱](rangetypes.md#RANGETYPES-INDEXING)
    -   [8.17.10. 범위에 대한 제약 조건](rangetypes.md#RANGETYPES-CONSTRAINT)
-   [8.18. 도메인 타입](domains.md)
-   [8.19. 객체 식별자 타입](datatype-oid.md)
-   [8.20. `pg_lsn` 타입](datatype-pg-lsn.md)
-   [8.21. 의사 타입](datatype-pseudo.md)
