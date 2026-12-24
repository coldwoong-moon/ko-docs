<!-- 원문: https://www.postgresql.org/docs/19/datatype-pseudo.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 8.21. 의사 타입 {#DATATYPE-PSEUDO}

PostgreSQL 타입 시스템에는 통틀어 *의사 타입*(pseudo-type)이라고 하는 여러 특수 목적 항목이 있습니다. 의사 타입은 열 데이터 타입으로 사용할 수 없지만 함수의 인수나 결과 타입을 선언하는 데는 사용할 수 있습니다. 사용 가능한 각 의사 타입은 함수의 동작이 특정 SQL 데이터 타입의 값을 단순히 받거나 반환하는 것에 해당하지 않는 상황에서 유용합니다. [표 8.27](#DATATYPE-PSEUDOTYPES-TABLE)에 기존 의사 타입이 나열되어 있습니다.

<a id="DATATYPE-PSEUDOTYPES-TABLE"></a>**표 8.27. 의사 타입**

| 이름 | 설명 |
| --- | --- |
| `any` | 함수가 모든 입력 데이터 타입을 받아들임을 나타냅니다. |
| `anyelement` | 함수가 모든 데이터 타입을 받아들임을 나타냅니다([36.2.5절](extend-type-system.md#EXTEND-TYPES-POLYMORPHIC) 참고). |
| `anyarray` | 함수가 모든 배열 데이터 타입을 받아들임을 나타냅니다([36.2.5절](extend-type-system.md#EXTEND-TYPES-POLYMORPHIC) 참고). |
| `anynonarray` | 함수가 배열이 아닌 모든 데이터 타입을 받아들임을 나타냅니다([36.2.5절](extend-type-system.md#EXTEND-TYPES-POLYMORPHIC) 참고). |
| `anyenum` | 함수가 모든 열거형 데이터 타입을 받아들임을 나타냅니다([36.2.5절](extend-type-system.md#EXTEND-TYPES-POLYMORPHIC)과 [8.7절](datatype-enum.md) 참고). |
| `anyrange` | 함수가 모든 범위 데이터 타입을 받아들임을 나타냅니다([36.2.5절](extend-type-system.md#EXTEND-TYPES-POLYMORPHIC)과 [8.17절](rangetypes.md) 참고). |
| `anymultirange` | 함수가 모든 다중 범위 데이터 타입을 받아들임을 나타냅니다([36.2.5절](extend-type-system.md#EXTEND-TYPES-POLYMORPHIC)과 [8.17절](rangetypes.md) 참고). |
| `anycompatible` | 함수가 모든 데이터 타입을 받아들이며, 여러 인수를 공통 데이터 타입으로 자동 승격함을 나타냅니다([36.2.5절](extend-type-system.md#EXTEND-TYPES-POLYMORPHIC) 참고). |
| `anycompatiblearray` | 함수가 모든 배열 데이터 타입을 받아들이며, 여러 인수를 공통 데이터 타입으로 자동 승격함을 나타냅니다([36.2.5절](extend-type-system.md#EXTEND-TYPES-POLYMORPHIC) 참고). |
| `anycompatiblenonarray` | 함수가 배열이 아닌 모든 데이터 타입을 받아들이며, 여러 인수를 공통 데이터 타입으로 자동 승격함을 나타냅니다([36.2.5절](extend-type-system.md#EXTEND-TYPES-POLYMORPHIC) 참고). |
| `anycompatiblerange` | 함수가 모든 범위 데이터 타입을 받아들이며, 여러 인수를 공통 데이터 타입으로 자동 승격함을 나타냅니다([36.2.5절](extend-type-system.md#EXTEND-TYPES-POLYMORPHIC)과 [8.17절](rangetypes.md) 참고). |
| `anycompatiblemultirange` | 함수가 모든 다중 범위 데이터 타입을 받아들이며, 여러 인수를 공통 데이터 타입으로 자동 승격함을 나타냅니다([36.2.5절](extend-type-system.md#EXTEND-TYPES-POLYMORPHIC)과 [8.17절](rangetypes.md) 참고). |
| `cstring` | 함수가 null로 끝나는 C 문자열을 받아들이거나 반환함을 나타냅니다. |
| `internal` | 함수가 서버 내부 데이터 타입을 받아들이거나 반환함을 나타냅니다. |
| `language_handler` | 절차적 언어 호출 핸들러는 `language_handler`를 반환하도록 선언합니다. |
| `fdw_handler` | 외부 데이터 래퍼 핸들러는 `fdw_handler`를 반환하도록 선언합니다. |
| `table_am_handler` | 테이블 접근 메서드 핸들러는 `table_am_handler`를 반환하도록 선언합니다. |
| `index_am_handler` | 인덱스 접근 메서드 핸들러는 `index_am_handler`를 반환하도록 선언합니다. |
| `tsm_handler` | 테이블 샘플링 메서드 핸들러는 `tsm_handler`를 반환하도록 선언합니다. |
| `record` | 지정되지 않은 행 타입을 받거나 반환하는 함수를 식별합니다. |
| `trigger` | 트리거 함수는 `trigger.`를 반환하도록 선언합니다. |
| `event_trigger` | 이벤트 트리거 함수는 `event_trigger.`를 반환하도록 선언합니다. |
| `pg_ddl_command` | 이벤트 트리거에서 사용할 수 있는 DDL 명령의 표현을 식별합니다. |
| `void` | 함수가 값을 반환하지 않음을 나타냅니다. |
| `unknown` | 아직 해석되지 않은 타입을 식별합니다. 예를 들면 아무 장식 없는 문자열 리터럴의 타입입니다. |

(내장되었든 동적으로 적재되었든) C로 작성한 함수는 이 의사 타입 가운데 어느 것이든 받아들이거나 반환하도록 선언할 수 있습니다. 의사 타입을 인수 타입으로 사용할 때 함수가 안전하게 동작하도록 보장하는 것은 함수 작성자의 책임입니다.

절차적 언어로 작성한 함수는 구현 언어가 허용하는 대로만 의사 타입을 사용할 수 있습니다. 현재 대부분의 절차적 언어는 의사 타입을 인수 타입으로 사용하는 것을 금지하고, 결과 타입으로 `void`와 `record`만 허용합니다(함수를 트리거나 이벤트 트리거로 사용할 때는 `trigger`나 `event_trigger`도 허용). 일부 언어는 위에 나온 다형성 의사 타입을 사용하는 다형성 함수도 지원하며, 이에 관해서는 [36.2.5절](extend-type-system.md#EXTEND-TYPES-POLYMORPHIC)에서 자세히 설명합니다.

`internal` 의사 타입은 SQL 쿼리에서 직접 호출하지 않고 데이터베이스 시스템이 내부적으로만 호출하도록 의도한 함수를 선언하는 데 사용합니다. 함수에 `internal` 타입 인수가 하나 이상 있으면 SQL에서 호출할 수 없습니다. 이 제한의 타입 안전성을 유지하려면 다음 코딩 규칙을 따르는 것이 중요합니다. `internal` 인수가 하나 이상 있지 않은 한, `internal`을 반환하도록 선언된 함수를 생성하지 마세요.
