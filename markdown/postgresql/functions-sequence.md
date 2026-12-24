<!-- 원문: https://www.postgresql.org/docs/19/functions-sequence.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9.18. 시퀀스 조작 함수 {#FUNCTIONS-SEQUENCE}

이 절에서는 시퀀스 생성기 또는 단순히 시퀀스라고도 하는 *시퀀스 객체*를 다루는 함수를 설명합니다. 시퀀스 객체는 [CREATE SEQUENCE](sql-createsequence.md)로 만든 특수한 단일 행 테이블입니다. 시퀀스 객체는 보통 테이블의 행에 대한 고유 식별자를 생성하는 데 사용합니다. [표 9.56](#FUNCTIONS-SEQUENCE-TABLE)에 나열된 시퀀스 함수는 시퀀스 객체에서 연속된 시퀀스 값을 얻는, 여러 사용자 환경에서도 안전한 간단한 방법을 제공합니다.

<a id="FUNCTIONS-SEQUENCE-TABLE"></a>**표 9.56. 시퀀스 함수**

| 함수<br>설명 |
| --- |
| `nextval ( regclass )` → `bigint`<br>시퀀스 객체를 다음 값으로 진행시키고 그 값을 반환합니다. 이 작업은 원자적으로 수행됩니다. 여러 세션이 `nextval`을 동시에 실행하더라도 각각 서로 다른 시퀀스 값을 안전하게 받습니다. 시퀀스 객체를 기본 매개변수로 만들었다면 연속된 `nextval` 호출은 1부터 시작하는 연속된 값을 반환합니다. [CREATE SEQUENCE](sql-createsequence.md) 명령에서 적절한 매개변수를 사용하여 다른 동작을 얻을 수 있습니다.<br>이 함수를 사용하려면 시퀀스에 대한 `USAGE` 또는 `UPDATE` 권한이 필요합니다. |
| `setval ( regclass, bigint [, boolean ] )` → `bigint`<br>시퀀스 객체의 현재 값과, 선택적으로 `is_called` 플래그를 설정합니다. 매개변수가 두 개인 형식은 시퀀스의 `last_value` 필드를 지정한 값으로 설정하고 `is_called` 필드를 `true`로 설정합니다. 이는 다음 `nextval`이 값을 반환하기 전에 시퀀스를 진행시킨다는 의미입니다. `currval`이 보고할 값도 지정한 값으로 설정됩니다. 매개변수가 세 개인 형식에서는 `is_called`를 `true`나 `false`로 설정할 수 있습니다. `true`는 매개변수가 두 개인 형식과 효과가 같습니다. `false`로 설정하면 다음 `nextval`은 정확히 지정한 값을 반환하고, 그다음 `nextval`부터 시퀀스가 진행됩니다. 또한 이 경우 `currval`이 보고하는 값은 바뀌지 않습니다. 예를 들면 다음과 같습니다.<br>`SELECT setval('myseq', 42);           Next nextval will return 43`<br>`SELECT setval('myseq', 42, true);     Same as above`<br>`SELECT setval('myseq', 42, false);    Next nextval will return 42`<br>`setval`이 반환하는 결과는 단지 두 번째 인수의 값입니다.<br>이 함수를 사용하려면 시퀀스에 대한 `UPDATE` 권한이 필요합니다. |
| `currval ( regclass )` → `bigint`<br>현재 세션에서 이 시퀀스에 대해 `nextval`로 가장 최근에 얻은 값을 반환합니다. (이 세션에서 이 시퀀스에 대해 `nextval`을 한 번도 호출하지 않았으면 오류가 보고됩니다.) 세션 지역 값을 반환하므로, 현재 세션 이후에 다른 세션이 `nextval`을 실행했는지에 관계없이 예측 가능한 답을 제공합니다.<br>이 함수를 사용하려면 시퀀스에 대한 `USAGE` 또는 `SELECT` 권한이 필요합니다. |
| `lastval ()` → `bigint`<br>현재 세션에서 `nextval`이 가장 최근에 반환한 값을 반환합니다. 이 함수는 시퀀스 이름을 인수로 받는 대신 현재 세션에서 `nextval`이 가장 최근에 적용된 시퀀스를 참조한다는 점을 제외하면 `currval`과 동일합니다. 현재 세션에서 `nextval`을 아직 호출하지 않았는데 `lastval`을 호출하면 오류입니다.<br>이 함수를 사용하려면 마지막으로 사용한 시퀀스에 대한 `USAGE` 또는 `SELECT` 권한이 필요합니다. |
| <a id="FUNC-PG-GET-SEQUENCE-DATA"></a><br>`pg_get_sequence_data ( regclass )` → `record ( last_value bigint, is_called bool, page_lsn pg_lsn )`<br>시퀀스에 관한 정보를 반환합니다. `last_value`는 디스크에 기록된 마지막 시퀀스 값입니다. 캐싱을 사용하면 이 값이 시퀀스에서 마지막으로 내준 값보다 클 수 있습니다. `is_called`는 시퀀스가 사용된 적이 있는지 나타냅니다. `page_lsn`은 이 시퀀스 릴레이션을 수정한 가장 최근의 WAL 레코드에 해당하는 LSN입니다. 이 함수는 지정한 릴레이션 OID가 존재하지 않거나, 시퀀스가 아니거나, 현재 사용자에게 시퀀스에 대한 `SELECT` 권한이 없거나, 시퀀스가 다른 세션의 임시 시퀀스이거나, 대기 서버의 로그를 남기지 않는 시퀀스이면 NULL 값으로 된 행을 반환합니다.<br>이 함수는 주로 pg_dump와, 시퀀스를 동기화하는 논리 복제가 내부적으로 사용하기 위한 것입니다. |

!!! caution "Caution"

    같은 시퀀스에서 번호를 얻는 동시 트랜잭션을 차단하지 않기 위해, `nextval`로 얻은 값은 호출한 트랜잭션이 나중에 중단되더라도 재사용을 위해 회수되지 않습니다. 이는 트랜잭션 중단이나 데이터베이스 충돌로 할당된 값의 시퀀스에 빈틈이 생길 수 있다는 의미입니다. 트랜잭션이 중단되지 않아도 그럴 수 있습니다. 예를 들어 `ON CONFLICT` 절이 있는 `INSERT`는 `ON CONFLICT` 규칙을 대신 따르게 하는 충돌을 감지하기 전에, 필요한 `nextval` 호출을 포함하여 삽입할 튜플을 계산합니다. 따라서 PostgreSQL 시퀀스 객체는 *"빈틈없는" 시퀀스를 얻는 데 사용할 수 없습니다*.

    마찬가지로 `setval`로 변경한 시퀀스 상태는 다른 트랜잭션에 즉시 보이며, 호출한 트랜잭션이 롤백되어도 취소되지 않습니다.

    `nextval`이나 `setval` 호출이 들어 있는 트랜잭션을 커밋하기 전에 데이터베이스 클러스터가 충돌하면, 시퀀스 상태 변경이 영구 저장소에 도달하지 못했을 수 있으므로 클러스터가 다시 시작된 뒤 시퀀스가 원래 상태일지 갱신된 상태일지 확실하지 않습니다. 커밋되지 않은 트랜잭션의 다른 효과도 보이지 않으므로 데이터베이스 안에서 시퀀스를 사용하는 데는 해가 없습니다. 하지만 시퀀스 값을 데이터베이스 외부의 영구적인 목적으로 사용하려면, 그렇게 하기 전에 `nextval` 호출이 커밋되었는지 확인하세요.

시퀀스 함수가 작용할 시퀀스는 `regclass` 인수로 지정하며, 이는 단지 `pg_class` 시스템 카탈로그에 있는 시퀀스의 OID입니다. 하지만 `regclass` 데이터 타입의 입력 변환기가 대신 처리해 주므로 OID를 직접 찾아볼 필요는 없습니다. 자세한 내용은 [8.19절](datatype-oid.md)을 참고하세요.
