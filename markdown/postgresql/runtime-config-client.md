<!-- 원문: https://www.postgresql.org/docs/19/runtime-config-client.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 19.11. 클라이언트 연결 기본값 {#RUNTIME-CONFIG-CLIENT}

## 19.11.1. 문장 동작 {#RUNTIME-CONFIG-CLIENT-STATEMENT}

<a id="GUC-CLIENT-MIN-MESSAGES"></a>`client_min_messages` (`enum`)
:   클라이언트로 보낼 [메시지 수준](runtime-config-logging.md#RUNTIME-CONFIG-SEVERITY-LEVELS)을 제어합니다. 유효한 값은 `DEBUG5`, `DEBUG4`, `DEBUG3`, `DEBUG2`, `DEBUG1`, `LOG`, `NOTICE`, `WARNING`, `ERROR`입니다. 각 수준에는 그 뒤에 나오는 모든 수준이 포함됩니다. 뒤에 나오는 수준일수록 보내는 메시지가 적습니다. 기본값은 `NOTICE`입니다. 여기서 `LOG`의 순위는 [log_min_messages](runtime-config-logging.md#GUC-LOG-MIN-MESSAGES)에서와 다르다는 점에 유의하세요.

    `INFO` 수준의 메시지는 항상 클라이언트로 전송됩니다.

<a id="GUC-SEARCH-PATH"></a>`search_path` (`string`)
:   이 변수는 스키마를 지정하지 않은 단순한 이름으로 객체(테이블, 데이터 타입, 함수 등)를 참조할 때 스키마를 검색하는 순서를 지정합니다. 이름이 같은 객체가 서로 다른 스키마에 있으면 검색 경로에서 먼저 찾은 것을 사용합니다. 검색 경로의 어느 스키마에도 없는 객체는 한정된(점으로 구분된) 이름으로 그 객체가 속한 스키마를 지정해야만 참조할 수 있습니다.

    `search_path`의 값은 스키마 이름을 쉼표로 구분한 목록이어야 합니다. 존재하지 않는 스키마의 이름이나 사용자에게 `USAGE` 권한이 없는 스키마의 이름은 아무 알림 없이 무시됩니다.

    목록 항목 중 하나가 특수 이름 `$user`이면, `CURRENT_USER`가 반환하는 이름을 가진 스키마로 치환됩니다. 단, 그런 스키마가 있고 사용자에게 `USAGE` 권한이 있어야 합니다. (그렇지 않으면 `$user`는 무시됩니다.)

    시스템 카탈로그 스키마인 `pg_catalog`는 경로에 있든 없든 항상 검색됩니다. 경로에 있으면 지정한 순서대로 검색됩니다. `pg_catalog`가 경로에 없으면 경로의 다른 항목을 검색하기 *전에* 검색됩니다.

    마찬가지로 현재 세션의 임시 테이블 스키마인 `pg_temp_nnn`도 존재하면 항상 검색됩니다. 별칭 `pg_temp`를 사용하여 경로에 명시적으로 나열할 수 있습니다. 경로에 나열되어 있지 않으면 가장 먼저(심지어 `pg_catalog`보다도 먼저) 검색됩니다. 하지만 임시 스키마는 릴레이션(테이블, 뷰, 시퀀스 등)과 데이터 타입 이름에 대해서만 검색됩니다. 함수나 연산자 이름에 대해서는 절대 검색되지 않습니다.

    특정 대상 스키마를 지정하지 않고 객체를 생성하면 `search_path`에 이름이 있는 첫 번째 유효한 스키마에 놓입니다. 검색 경로가 비어 있으면 오류가 보고됩니다.

    이 매개변수의 기본값은 `"$user", public`입니다. 이 설정은 데이터베이스의 공유 사용(사용자에게 비공개 스키마가 없고 모두가 `public`을 공유), 사용자별 비공개 스키마, 그리고 이들의 조합을 지원합니다. 전역으로 또는 사용자별로 기본 검색 경로 설정을 변경하여 다른 효과를 얻을 수 있습니다.

    스키마 처리에 대한 자세한 내용은 [5.11절](ddl-schemas.md)을 참고하세요. 특히 기본 구성은 데이터베이스에 사용자가 한 명이거나 서로 신뢰하는 소수의 사용자만 있을 때만 적합합니다.

    검색 경로의 현재 유효한 값은 SQL 함수 `current_schemas`로 확인할 수 있습니다([9.28절](functions-info.md) 참고). `current_schemas`는 `search_path`에 나타나는 항목이 어떻게 해석되었는지 보여 주므로, `search_path`의 값을 확인하는 것과 똑같지는 않습니다.

<a id="GUC-ROW-SECURITY"></a>`row_security` (`boolean`)
:   이 변수는 행 보안 정책을 적용하는 대신 오류를 발생시킬지 제어합니다. `on`으로 설정하면 정책이 정상적으로 적용됩니다. `off`로 설정하면 그렇지 않았을 때 하나 이상의 정책이 적용되었을 쿼리가 실패합니다. 기본값은 `on`입니다. 행의 가시성이 제한되어 잘못된 결과가 나올 수 있는 경우에는 `off`로 변경하세요. 예를 들어 pg_dump는 기본적으로 그렇게 변경합니다. 이 변수는 모든 행 보안 정책을 우회하는 역할, 즉 슈퍼유저와 `BYPASSRLS` 속성을 가진 역할에는 영향을 주지 않습니다.

    행 보안 정책에 대한 자세한 내용은 [CREATE POLICY](sql-createpolicy.md)를 참고하세요.

<a id="GUC-DEFAULT-TABLE-ACCESS-METHOD"></a>`default_table_access_method` (`string`)
:   이 매개변수는 `CREATE` 명령에 접근 메서드를 명시적으로 지정하지 않았을 때, 또는 테이블 접근 메서드를 지정할 수 없는 `SELECT ... INTO`를 사용할 때, 테이블이나 구체화된 뷰를 생성하는 데 사용할 기본 테이블 접근 메서드를 지정합니다. 기본값은 `heap`입니다.

<a id="GUC-DEFAULT-TABLESPACE"></a>`default_tablespace` (`string`)
:   이 변수는 `CREATE` 명령에 테이블스페이스를 명시적으로 지정하지 않았을 때 객체(테이블과 인덱스)를 생성할 기본 테이블스페이스를 지정합니다.

    값은 테이블스페이스의 이름이거나, 현재 데이터베이스의 기본 테이블스페이스를 사용하도록 지정하는 빈 문자열입니다. 값이 기존 테이블스페이스의 이름과 일치하지 않으면 PostgreSQL은 자동으로 현재 데이터베이스의 기본 테이블스페이스를 사용합니다. 기본값이 아닌 테이블스페이스를 지정하면 사용자에게 그에 대한 `CREATE` 권한이 있어야 하며, 그렇지 않으면 생성 시도가 실패합니다.

    이 변수는 임시 테이블에는 사용되지 않습니다. 임시 테이블에는 대신 [temp_tablespaces](#GUC-TEMP-TABLESPACES)를 참조합니다.

    이 변수는 데이터베이스를 생성할 때도 사용되지 않습니다. 기본적으로 새 데이터베이스는 복사 원본인 템플릿 데이터베이스에서 테이블스페이스 설정을 상속합니다.

    파티션된 테이블을 생성할 때 이 매개변수가 빈 문자열이 아닌 값으로 설정되어 있으면, 파티션된 테이블의 테이블스페이스가 그 값으로 설정됩니다. 그 후 `default_tablespace`가 변경되더라도 앞으로 생성되는 파티션의 기본 테이블스페이스로 그 값이 사용됩니다.

    테이블스페이스에 대한 자세한 내용은 [22.6절](manage-ag-tablespaces.md)을 참고하세요.

<a id="GUC-DEFAULT-TOAST-COMPRESSION"></a>`default_toast_compression` (`enum`)
:   이 변수는 압축 가능한 열의 값에 대한 기본 [TOAST](https://www.postgresql.org/docs/19/storage-toast.html) 압축 방법을 설정합니다. (`CREATE TABLE`이나 `ALTER TABLE`에서 `COMPRESSION` 열 옵션을 설정하여 개별 열에 대해 재정의할 수 있습니다.) 지원되는 압축 방법은 `pglz`와 (PostgreSQL이 `--with-lz4`로 컴파일된 경우) `lz4`입니다. 기본값은 (사용할 수 있으면) `lz4`이고, 그렇지 않으면 `pglz`입니다.

<a id="GUC-TEMP-TABLESPACES"></a>`temp_tablespaces` (`string`)
:   이 변수는 `CREATE` 명령에 테이블스페이스를 명시적으로 지정하지 않았을 때 임시 객체(임시 테이블과 임시 테이블의 인덱스)를 생성할 테이블스페이스를 지정합니다. 큰 데이터 집합을 정렬하는 것 같은 목적의 임시 파일도 이 테이블스페이스에 만들어집니다.

    값은 테이블스페이스 이름의 목록입니다. 목록에 이름이 둘 이상 있으면, PostgreSQL은 임시 객체를 생성할 때마다 목록에서 무작위로 하나를 선택합니다. 단, 한 트랜잭션 안에서 연속으로 생성되는 임시 객체는 목록의 테이블스페이스에 차례로 놓입니다. 목록에서 선택된 요소가 빈 문자열이면 PostgreSQL은 자동으로 현재 데이터베이스의 기본 테이블스페이스를 대신 사용합니다.

    `temp_tablespaces`를 대화형으로 설정할 때, 존재하지 않는 테이블스페이스를 지정하거나 사용자에게 `CREATE` 권한이 없는 테이블스페이스를 지정하면 오류입니다. 하지만 이전에 설정한 값을 사용할 때는, 존재하지 않는 테이블스페이스와 사용자에게 `CREATE` 권한이 없는 테이블스페이스가 무시됩니다. 특히 이 규칙은 `postgresql.conf`에 설정된 값을 사용할 때 적용됩니다.

    기본값은 빈 문자열이며, 모든 임시 객체가 현재 데이터베이스의 기본 테이블스페이스에 생성됩니다.

    [default_tablespace](#GUC-DEFAULT-TABLESPACE)도 참고하세요.

<a id="GUC-CHECK-FUNCTION-BODIES"></a>`check_function_bodies` (`boolean`)
:   이 매개변수는 일반적으로 켜져 있습니다. `off`로 설정하면 [CREATE FUNCTION](sql-createfunction.md)과 [CREATE PROCEDURE](sql-createprocedure.md) 중에 루틴 본문 문자열의 검증을 비활성화합니다. 검증을 비활성화하면 검증 과정의 부작용을 피할 수 있으며, 특히 전방 참조 같은 문제로 인한 잘못된 오류를 막을 수 있습니다. 다른 사용자를 대신하여 함수를 로드하기 전에 이 매개변수를 `off`로 설정하세요. pg_dump는 자동으로 그렇게 합니다.

<a id="GUC-DEFAULT-TRANSACTION-ISOLATION"></a>`default_transaction_isolation` (`enum`)
:   각 SQL 트랜잭션에는 "read uncommitted", "read committed", "repeatable read", "serializable" 중 하나인 격리 수준이 있습니다. 이 매개변수는 새로운 각 트랜잭션의 기본 격리 수준을 제어합니다. 기본값은 "read committed"입니다.

    자세한 내용은 [13장](mvcc.md)과 [SET TRANSACTION](sql-set-transaction.md)을 참고하세요.

<a id="GUC-DEFAULT-TRANSACTION-READ-ONLY"></a>`default_transaction_read_only` (`boolean`)
:   읽기 전용 SQL 트랜잭션은 임시가 아닌 테이블을 변경할 수 없습니다. 이 매개변수는 새로운 각 트랜잭션의 기본 읽기 전용 상태를 제어합니다. 기본값은 `off`(읽기/쓰기)입니다.

    자세한 내용은 [SET TRANSACTION](sql-set-transaction.md)을 참고하세요.

<a id="GUC-DEFAULT-TRANSACTION-DEFERRABLE"></a>`default_transaction_deferrable` (`boolean`)
:   `serializable` 격리 수준으로 실행할 때, 지연 가능한 읽기 전용 SQL 트랜잭션은 진행이 허용되기 전에 지연될 수 있습니다. 하지만 일단 실행을 시작하면 직렬화 가능성을 보장하는 데 필요한 오버헤드가 전혀 발생하지 않습니다. 따라서 직렬화 코드가 동시 업데이트 때문에 이 트랜잭션을 강제로 중단시킬 이유가 없으므로, 이 옵션은 오래 실행되는 읽기 전용 트랜잭션에 적합합니다.

    이 매개변수는 새로운 각 트랜잭션의 기본 지연 가능 상태를 제어합니다. 현재 읽기-쓰기 트랜잭션이나 `serializable`보다 낮은 격리 수준에서 작동하는 트랜잭션에는 효과가 없습니다. 기본값은 `off`입니다.

    자세한 내용은 [SET TRANSACTION](sql-set-transaction.md)을 참고하세요.

<a id="GUC-TRANSACTION-ISOLATION"></a>`transaction_isolation` (`enum`)
:   이 매개변수는 현재 트랜잭션의 격리 수준을 반영합니다. 각 트랜잭션이 시작될 때 [default_transaction_isolation](#GUC-DEFAULT-TRANSACTION-ISOLATION)의 현재 값으로 설정됩니다. 이후에 이를 변경하려는 시도는 [SET TRANSACTION](sql-set-transaction.md) 명령과 같습니다.

<a id="GUC-TRANSACTION-READ-ONLY"></a>`transaction_read_only` (`boolean`)
:   이 매개변수는 현재 트랜잭션의 읽기 전용 상태를 반영합니다. 각 트랜잭션이 시작될 때 [default_transaction_read_only](#GUC-DEFAULT-TRANSACTION-READ-ONLY)의 현재 값으로 설정됩니다. 이후에 이를 변경하려는 시도는 [SET TRANSACTION](sql-set-transaction.md) 명령과 같습니다.

<a id="GUC-TRANSACTION-DEFERRABLE"></a>`transaction_deferrable` (`boolean`)
:   이 매개변수는 현재 트랜잭션의 지연 가능 상태를 반영합니다. 각 트랜잭션이 시작될 때 [default_transaction_deferrable](#GUC-DEFAULT-TRANSACTION-DEFERRABLE)의 현재 값으로 설정됩니다. 이후에 이를 변경하려는 시도는 [SET TRANSACTION](sql-set-transaction.md) 명령과 같습니다.

<a id="GUC-SESSION-REPLICATION-ROLE"></a>`session_replication_role` (`enum`)
:   현재 세션에서 복제 관련 트리거와 규칙의 실행을 제어합니다. 가능한 값은 `origin`(기본값), `replica`, `local`입니다. 이 매개변수를 설정하면 이전에 캐시된 쿼리 플랜이 모두 버려집니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

    이 설정의 의도된 용도는 논리적 복제 시스템이 복제된 변경 사항을 적용할 때 이를 `replica`로 설정하는 것입니다. 그러면 (기본 구성에서 변경하지 않은) 트리거와 규칙이 복제본에서 실행되지 않습니다. 자세한 내용은 [`ALTER TABLE`](sql-altertable.md)의 `ENABLE TRIGGER`와 `ENABLE RULE` 절을 참고하세요.

    PostgreSQL은 내부적으로 `origin`과 `local` 설정을 똑같이 취급합니다. 서드파티 복제 시스템은 이 두 값을 내부 목적으로 사용할 수 있습니다. 예를 들어 `local`을 사용하여 변경 사항을 복제해서는 안 되는 세션을 지정할 수 있습니다.

    외래 키는 트리거로 구현되므로, 이 매개변수를 `replica`로 설정하면 모든 외래 키 검사도 비활성화됩니다. 잘못 사용하면 데이터가 일관성 없는 상태로 남을 수 있습니다.

<a id="GUC-STATEMENT-TIMEOUT"></a>`statement_timeout` (`integer`)
:   지정한 시간보다 오래 걸리는 모든 문장을 중단합니다. `log_min_error_statement`가 `ERROR` 이하로 설정되어 있으면 시간이 초과된 문장도 로그에 남습니다. 단위 없이 값을 지정하면 밀리초로 간주합니다. 값 0(기본값)은 시간 초과를 비활성화합니다.

    시간 초과는 명령이 서버에 도착한 시점부터 서버가 완료할 때까지 측정됩니다. 하나의 단순 쿼리 메시지에 여러 SQL 문이 있으면 시간 초과는 각 문장에 별도로 적용됩니다. (13 이전의 PostgreSQL 버전은 보통 시간 초과가 전체 쿼리 문자열에 적용되는 것으로 취급했습니다.) 확장 쿼리 프로토콜에서는 쿼리 관련 메시지(Parse, Bind, Execute, Describe)가 도착하면 시간 측정이 시작되고, Execute 또는 Sync 메시지가 완료되면 취소됩니다.

    `postgresql.conf`에 `statement_timeout`을 설정하면 모든 세션에 영향을 주므로 권장하지 않습니다.

<a id="GUC-TRANSACTION-TIMEOUT"></a>`transaction_timeout` (`integer`)
:   한 트랜잭션에서 지정한 시간보다 오래 머무르는 모든 세션을 종료합니다. 제한은 명시적인 트랜잭션(`BEGIN`으로 시작)과 단일 문장에 해당하는 암시적으로 시작된 트랜잭션에 모두 적용됩니다. 단위 없이 값을 지정하면 밀리초로 간주합니다. 값 0(기본값)은 시간 초과를 비활성화합니다.

    `transaction_timeout`이 `idle_in_transaction_session_timeout`이나 `statement_timeout`보다 짧거나 같으면 더 긴 시간 초과는 무시됩니다.

    `postgresql.conf`에 `transaction_timeout`을 설정하면 모든 세션에 영향을 주므로 권장하지 않습니다.

    !!! note "Note"

        준비된 트랜잭션에는 이 시간 초과가 적용되지 않습니다.

<a id="GUC-LOCK-TIMEOUT"></a>`lock_timeout` (`integer`)
:   테이블, 인덱스, 행 또는 다른 데이터베이스 객체에 대한 잠금을 획득하려고 시도하면서 지정한 시간보다 오래 기다리는 모든 문장을 중단합니다. 시간 제한은 각 잠금 획득 시도에 별도로 적용됩니다. 제한은 명시적인 잠금 요청(예: `LOCK TABLE`, 또는 `NOWAIT`가 없는 `SELECT FOR UPDATE`)과 암시적으로 획득하는 잠금에 모두 적용됩니다. 단위 없이 값을 지정하면 밀리초로 간주합니다. 값 0(기본값)은 시간 초과를 비활성화합니다.

    `statement_timeout`과 달리 이 시간 초과는 잠금을 기다리는 동안에만 발생할 수 있습니다. `statement_timeout`이 0이 아니면 항상 문장 시간 초과가 먼저 작동하므로, `lock_timeout`을 같거나 더 큰 값으로 설정하는 것은 별 의미가 없다는 점에 유의하세요. `log_min_error_statement`가 `ERROR` 이하로 설정되어 있으면 시간이 초과된 문장이 로그에 남습니다.

    `postgresql.conf`에 `lock_timeout`을 설정하면 모든 세션에 영향을 주므로 권장하지 않습니다.

<a id="GUC-IDLE-IN-TRANSACTION-SESSION-TIMEOUT"></a>`idle_in_transaction_session_timeout` (`integer`)
:   열려 있는 트랜잭션 안에서 지정한 시간보다 오래 유휴 상태인(즉, 클라이언트 쿼리를 기다리는) 모든 세션을 종료합니다. 단위 없이 값을 지정하면 밀리초로 간주합니다. 값 0(기본값)은 시간 초과를 비활성화합니다.

    이 옵션을 사용하면 유휴 세션이 불합리하게 오랫동안 잠금을 보유하지 않도록 할 수 있습니다. 의미 있는 잠금을 보유하고 있지 않더라도, 열려 있는 트랜잭션은 이 트랜잭션에만 보일 수 있는 최근에 죽은 튜플을 vacuum으로 제거하지 못하게 합니다. 따라서 오랫동안 유휴 상태로 남아 있으면 테이블 비대화의 원인이 될 수 있습니다. 자세한 내용은 [24.1절](routine-vacuuming.md)을 참고하세요.

<a id="GUC-IDLE-SESSION-TIMEOUT"></a>`idle_session_timeout` (`integer`)
:   열려 있는 트랜잭션 안이 아닌 상태에서 지정한 시간보다 오래 유휴 상태인(즉, 클라이언트 쿼리를 기다리는) 모든 세션을 종료합니다. 단위 없이 값을 지정하면 밀리초로 간주합니다. 값 0(기본값)은 시간 초과를 비활성화합니다.

    열려 있는 트랜잭션이 있는 경우와 달리, 트랜잭션이 없는 유휴 세션은 서버에 큰 비용을 주지 않으므로 `idle_in_transaction_session_timeout`보다 이 시간 초과를 활성화할 필요성이 적습니다.

    연결 풀링 소프트웨어나 다른 미들웨어를 통해 맺은 연결에 이 시간 초과를 적용할 때는 주의하세요. 이런 계층은 예상치 못한 연결 종료에 제대로 대응하지 못할 수 있습니다. 특정 사용자에게만 적용하는 방법 등으로 대화형 세션에서만 이 시간 초과를 활성화하는 것이 도움이 될 수 있습니다.

<a id="GUC-BYTEA-OUTPUT"></a>`bytea_output` (`enum`)
:   `bytea` 타입 값의 출력 형식을 설정합니다. 유효한 값은 `hex`(기본값)와 `escape`(전통적인 PostgreSQL 형식)입니다. 자세한 내용은 [8.4절](datatype-binary.md)을 참고하세요. `bytea` 타입은 이 설정과 관계없이 입력에서 항상 두 형식을 모두 받아들입니다.

<a id="GUC-XMLBINARY"></a>`xmlbinary` (`enum`)
:   XML에서 바이너리 값을 인코딩하는 방법을 설정합니다. 예를 들어 `xmlelement`나 `xmlforest` 함수가 `bytea` 값을 XML로 변환할 때 적용됩니다. 가능한 값은 `base64`와 `hex`이며, 둘 다 XML Schema 표준에 정의되어 있습니다. 기본값은 `base64`입니다. XML 관련 함수에 대한 자세한 내용은 [9.16절](functions-xml.md)을 참고하세요.

    여기서의 실제 선택은 대체로 취향의 문제이며, 클라이언트 애플리케이션의 제한 사항에만 제약을 받습니다. 두 방법 모두 가능한 모든 값을 지원하지만, hex 인코딩이 base64 인코딩보다 다소 큽니다.

<a id="GUC-XMLOPTION"></a>`xmloption` (`enum`)
:   XML과 문자열 값 사이에서 변환할 때 `DOCUMENT`와 `CONTENT` 중 무엇이 암시적인지 설정합니다. 이에 대한 설명은 [8.13절](datatype-xml.md)을 참고하세요. 유효한 값은 `DOCUMENT`와 `CONTENT`입니다. 기본값은 `CONTENT`입니다.

    SQL 표준에 따르면 이 옵션을 설정하는 명령은 다음과 같습니다.

    ```text
    SET XML OPTION { DOCUMENT | CONTENT };
    ```

    이 구문은 PostgreSQL에서도 사용할 수 있습니다.

<a id="GUC-GIN-PENDING-LIST-LIMIT"></a>`gin_pending_list_limit` (`integer`)
:   `fastupdate`가 활성화되어 있을 때 사용되는 GIN 인덱스의 대기 목록의 최대 크기를 설정합니다. 목록이 이 최대 크기보다 커지면, 목록의 항목을 인덱스의 주 GIN 자료 구조로 한꺼번에 옮겨 정리합니다. 단위 없이 값을 지정하면 킬로바이트로 간주합니다. 기본값은 4메가바이트(`4MB`)입니다. 인덱스 저장소 매개변수를 변경하여 개별 GIN 인덱스에 대해 이 설정을 재정의할 수 있습니다. 자세한 내용은 [65.4.4.1절](https://www.postgresql.org/docs/19/gin.html#GIN-FAST-UPDATE)과 [65.4.5절](https://www.postgresql.org/docs/19/gin.html#GIN-TIPS)을 참고하세요.

<a id="GUC-CREATEROLE-SELF-GRANT"></a>`createrole_self_grant` (`string`)
:   `CREATEROLE`은 있지만 `SUPERUSER`는 없는 사용자가 역할을 생성할 때 이 매개변수가 비어 있지 않은 값으로 설정되어 있으면, 새로 생성된 역할이 지정한 옵션과 함께 생성한 사용자에게 부여됩니다. 값은 `set`, `inherit` 또는 이들을 쉼표로 구분한 목록이어야 합니다. 기본값은 빈 문자열이며, 이 기능을 비활성화합니다.

    이 옵션의 목적은 슈퍼유저가 아닌 `CREATEROLE` 사용자가 생성한 사용자를 자동으로 상속하거나, 그 사용자로 `SET ROLE`할 수 있는 능력을 자동으로 얻게 하는 것입니다. `CREATEROLE` 사용자에게는 생성한 역할에 대한 `ADMIN OPTION`이 항상 암시적으로 부여되므로, 그 사용자는 언제든지 이 설정과 같은 효과를 내는 `GRANT` 문을 실행할 수 있습니다. 하지만 부여가 자동으로 이루어지면 사용하기에 편리할 수 있습니다. 슈퍼유저는 자동으로 모든 역할의 권한을 상속하고 항상 어떤 역할로든 `SET ROLE`할 수 있으며, 이 설정을 사용하면 `CREATEROLE` 사용자가 생성한 사용자에 대해 비슷한 동작을 하게 할 수 있습니다.

<a id="GUC-EVENT-TRIGGERS"></a>`event_triggers` (`boolean`)
:   결함이 있는 이벤트 트리거의 문제를 해결하고 고치기 위해 이벤트 트리거의 실행을 일시적으로 비활성화할 수 있게 합니다. `false`로 설정하면 모든 이벤트 트리거가 비활성화됩니다. `true`로 설정하면 모든 이벤트 트리거가 실행될 수 있으며, 이것이 기본값입니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

<a id="GUC-RESTRICT-NONSYSTEM-RELATION-KIND"></a>`restrict_nonsystem_relation_kind` (`string`)
:   시스템 릴레이션이 아닌 릴레이션에 대한 접근을 금지할 릴레이션 종류를 설정합니다. 값은 릴레이션 종류를 쉼표로 구분한 목록의 형태입니다. 현재 지원되는 릴레이션 종류는 `view`와 `foreign-table`입니다.

## 19.11.2. 로캘과 서식 {#RUNTIME-CONFIG-CLIENT-FORMAT}

<a id="GUC-DATESTYLE"></a>`DateStyle` (`string`)
:   날짜와 시간 값의 표시 형식과, 모호한 날짜 입력 값을 해석하는 규칙을 설정합니다. 역사적인 이유로 이 변수에는 두 개의 독립적인 구성 요소가 있습니다. 출력 형식 지정(`ISO`, `Postgres`, `SQL`, `German`)과 연/월/일 순서에 대한 입력/출력 지정(`DMY`, `MDY`, `YMD`)입니다. 이들은 따로 또는 함께 설정할 수 있습니다. 키워드 `Euro`와 `European`은 `DMY`의 동의어이고, 키워드 `US`, `NonEuro`, `NonEuropean`은 `MDY`의 동의어입니다. 자세한 내용은 [8.5절](datatype-datetime.md)을 참고하세요. 내장 기본값은 `ISO, MDY`이지만, initdb는 선택한 `lc_time` 로캘의 동작에 해당하는 설정으로 구성 파일을 초기화합니다.

<a id="GUC-INTERVALSTYLE"></a>`IntervalStyle` (`enum`)
:   간격 값의 표시 형식을 설정합니다. 값 `sql_standard`는 SQL 표준 간격 리터럴과 일치하는 출력을 만듭니다. 값 `postgres`(기본값)는 [DateStyle](#GUC-DATESTYLE) 매개변수가 `ISO`로 설정되었을 때의 8.4 이전 PostgreSQL 릴리스와 일치하는 출력을 만듭니다. 값 `postgres_verbose`는 `DateStyle` 매개변수가 `ISO`가 아닌 출력으로 설정되었을 때의 8.4 이전 PostgreSQL 릴리스와 일치하는 출력을 만듭니다. 값 `iso_8601`은 ISO 8601의 4.4.3.2절에 정의된 시간 간격 "지정자가 있는 형식(format with designators)"과 일치하는 출력을 만듭니다.

    `IntervalStyle` 매개변수는 모호한 간격 입력의 해석에도 영향을 줍니다. 자세한 내용은 [8.5.4절](datatype-datetime.md#DATATYPE-INTERVAL-INPUT)을 참고하세요.

<a id="GUC-TIMEZONE"></a>`TimeZone` (`string`)
:   타임스탬프를 표시하고 해석하기 위한 시간대를 설정합니다. 내장 기본값은 `GMT`이지만 일반적으로 `postgresql.conf`에서 재정의됩니다. initdb가 시스템 환경에 해당하는 설정을 그곳에 넣습니다. 자세한 내용은 [8.5.3절](datatype-datetime.md#DATATYPE-TIMEZONES)을 참고하세요.

<a id="GUC-TIMEZONE-ABBREVIATIONS"></a>`timezone_abbreviations` (`string`)
:   (현재 `TimeZone` 설정이 정의하는 약어 외에) 날짜/시간 입력에서 서버가 받아들일 추가 시간대 약어의 모음을 설정합니다. 기본값은 `'Default'`이며, 세계 대부분의 지역에서 작동하는 모음입니다. `'Australia'`와 `'India'`도 있으며, 특정 설치를 위해 다른 모음을 정의할 수 있습니다. 자세한 내용은 [B.4절](https://www.postgresql.org/docs/19/datetime-config-files.html)을 참고하세요.

<a id="GUC-EXTRA-FLOAT-DIGITS"></a>`extra_float_digits` (`integer`)
:   이 매개변수는 `float4`, `float8`, 기하 데이터 타입을 포함한 부동 소수점 값의 텍스트 출력에 사용하는 자릿수를 조정합니다.

    값이 1(기본값) 이상이면 부동 소수점 값은 가장 짧은 정밀 형식으로 출력됩니다. [8.1.3절](datatype-numeric.md#DATATYPE-FLOAT)을 참고하세요. 실제로 생성되는 자릿수는 이 매개변수의 값이 아니라 출력되는 값에만 따라 달라집니다. `float8` 값에는 최대 17자리, `float4` 값에는 최대 9자리가 필요합니다. 이 형식은 빠르고 정밀하며, 올바르게 읽으면 원래의 이진 부동 소수점 값을 정확히 보존합니다. 과거 버전과의 호환성을 위해 3까지의 값이 허용됩니다.

    값이 0이거나 음수이면 출력은 주어진 10진 정밀도로 반올림됩니다. 사용되는 정밀도는 해당 타입의 표준 자릿수(`FLT_DIG` 또는 `DBL_DIG`)를 이 매개변수의 값에 따라 줄인 것입니다. (예를 들어 -1을 지정하면 `float4` 값은 유효 숫자 5자리로, `float8` 값은 14자리로 반올림되어 출력됩니다.) 이 형식은 더 느리고 이진 부동 소수점 값의 모든 비트를 보존하지 않지만, 사람이 읽기에는 더 편할 수 있습니다.

    !!! note "Note"

        이 매개변수의 의미와 기본값은 PostgreSQL 12에서 변경되었습니다. 자세한 논의는 [8.1.3절](datatype-numeric.md#DATATYPE-FLOAT)을 참고하세요.

<a id="GUC-CLIENT-ENCODING"></a>`client_encoding` (`string`)
:   클라이언트 측 인코딩(문자 집합)을 설정합니다. 기본값은 데이터베이스 인코딩을 사용하는 것입니다. PostgreSQL 서버가 지원하는 문자 집합은 [23.3.1절](multibyte.md#MULTIBYTE-CHARSET-SUPPORTED)에서 설명합니다.

<a id="GUC-LC-MESSAGES"></a>`lc_messages` (`string`)
:   메시지를 표시할 언어를 설정합니다. 허용되는 값은 시스템에 따라 다릅니다. 자세한 내용은 [23.1절](locale.md)을 참고하세요. 이 변수를 빈 문자열(기본값)로 설정하면 시스템에 따른 방식으로 서버의 실행 환경에서 값을 상속합니다.

    일부 시스템에는 이 로캘 범주가 없습니다. 이 변수를 설정하는 것은 여전히 가능하지만 효과가 없습니다. 또한 원하는 언어로 번역된 메시지가 없을 수도 있습니다. 그런 경우 계속 영어 메시지가 표시됩니다.

    슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

<a id="GUC-LC-MONETARY"></a>`lc_monetary` (`string`)
:   예를 들어 `to_char` 계열 함수에서 금액의 서식을 지정하는 데 사용할 로캘을 설정합니다. 허용되는 값은 시스템에 따라 다릅니다. 자세한 내용은 [23.1절](locale.md)을 참고하세요. 이 변수를 빈 문자열(기본값)로 설정하면 시스템에 따른 방식으로 서버의 실행 환경에서 값을 상속합니다.

<a id="GUC-LC-NUMERIC"></a>`lc_numeric` (`string`)
:   예를 들어 `to_char` 계열 함수에서 숫자의 서식을 지정하는 데 사용할 로캘을 설정합니다. 허용되는 값은 시스템에 따라 다릅니다. 자세한 내용은 [23.1절](locale.md)을 참고하세요. 이 변수를 빈 문자열(기본값)로 설정하면 시스템에 따른 방식으로 서버의 실행 환경에서 값을 상속합니다.

<a id="GUC-LC-TIME"></a>`lc_time` (`string`)
:   예를 들어 `to_char` 계열 함수에서 날짜와 시간의 서식을 지정하는 데 사용할 로캘을 설정합니다. 허용되는 값은 시스템에 따라 다릅니다. 자세한 내용은 [23.1절](locale.md)을 참고하세요. 이 변수를 빈 문자열(기본값)로 설정하면 시스템에 따른 방식으로 서버의 실행 환경에서 값을 상속합니다.

<a id="GUC-ICU-VALIDATION-LEVEL"></a>`icu_validation_level` (`enum`)
:   ICU 로캘 검증 문제가 발생했을 때 문제를 보고하는 데 사용할 [메시지 수준](runtime-config-logging.md#RUNTIME-CONFIG-SEVERITY-LEVELS)을 제어합니다. 유효한 값은 `DISABLED`, `DEBUG5`, `DEBUG4`, `DEBUG3`, `DEBUG2`, `DEBUG1`, `INFO`, `NOTICE`, `WARNING`, `ERROR`, `LOG`입니다.

    `DISABLED`로 설정하면 검증 문제를 전혀 보고하지 않습니다. 그렇지 않으면 주어진 메시지 수준으로 문제를 보고합니다. 기본값은 `WARNING`입니다.

<a id="GUC-DEFAULT-TEXT-SEARCH-CONFIG"></a>`default_text_search_config` (`string`)
:   구성을 지정하는 명시적 인수가 없는 텍스트 검색 함수의 변형에서 사용할 텍스트 검색 구성을 선택합니다. 자세한 내용은 [12장](textsearch.md)을 참고하세요. 내장 기본값은 `pg_catalog.simple`이지만, 선택한 `lc_ctype` 로캘과 일치하는 구성을 식별할 수 있으면 initdb는 그 로캘에 해당하는 설정으로 구성 파일을 초기화합니다.

## 19.11.3. 공유 라이브러리 미리 로드 {#RUNTIME-CONFIG-CLIENT-PRELOAD}

추가 기능을 로드하거나 성능상의 이점을 얻기 위해 서버에 공유 라이브러리를 미리 로드하는 여러 설정을 사용할 수 있습니다. 예를 들어 `'$libdir/mylib'`로 설정하면 설치의 표준 라이브러리 디렉터리에서 `mylib.so`(또는 일부 플랫폼에서는 `mylib.sl`)를 미리 로드합니다. 설정 간의 차이는 언제 적용되는지와 변경하는 데 어떤 권한이 필요한지입니다.

PostgreSQL 절차적 언어 라이브러리도 이 방법으로 미리 로드할 수 있으며, 일반적으로 `'$libdir/plXXX'` 구문을 사용합니다. 여기서 `XXX`는 `pgsql`, `perl`, `tcl`, `python`입니다.

PostgreSQL과 함께 사용하도록 특별히 만들어진 공유 라이브러리만 이 방법으로 로드할 수 있습니다. PostgreSQL이 지원하는 모든 라이브러리에는 호환성을 보장하기 위해 검사하는 "매직 블록"이 있습니다. 이런 이유로 PostgreSQL용이 아닌 라이브러리는 이 방법으로 로드할 수 없습니다. 그런 라이브러리에는 `LD_PRELOAD` 같은 운영 체제 기능을 사용할 수 있을 것입니다.

일반적으로 특정 모듈을 로드하는 권장 방법은 해당 모듈의 문서를 참고하세요.

<a id="GUC-LOCAL-PRELOAD-LIBRARIES"></a>`local_preload_libraries` (`string`)
:   이 변수는 연결을 시작할 때 미리 로드할 하나 이상의 공유 라이브러리를 지정합니다. 라이브러리 이름을 쉼표로 구분한 목록을 담으며, 각 이름은 [`LOAD`](sql-load.md) 명령에서와 같이 해석됩니다. 항목 사이의 공백은 무시되며, 라이브러리 이름에 공백이나 쉼표를 포함해야 한다면 이름을 큰따옴표로 감싸세요. 매개변수 값은 연결을 시작할 때만 적용됩니다. 이후의 변경은 효과가 없습니다. 지정한 라이브러리를 찾을 수 없으면 연결 시도가 실패합니다.

    이 옵션은 모든 사용자가 설정할 수 있습니다. 그 때문에 로드할 수 있는 라이브러리는 설치의 표준 라이브러리 디렉터리의 `plugins` 하위 디렉터리에 있는 것으로 제한됩니다. (그곳에 "안전한" 라이브러리만 설치되도록 하는 것은 데이터베이스 관리자의 책임입니다.) `local_preload_libraries`의 항목에는 `$libdir/plugins/mylib`처럼 이 디렉터리를 명시적으로 지정하거나 라이브러리 이름만 지정할 수 있습니다. `mylib`는 `$libdir/plugins/mylib`와 효과가 같습니다.

    이 기능의 의도는 권한이 없는 사용자가 명시적인 `LOAD` 명령 없이 특정 세션에 디버깅이나 성능 측정 라이브러리를 로드할 수 있게 하는 것입니다. 이를 위해 일반적으로 클라이언트에서 `PGOPTIONS` 환경 변수를 사용하거나 `ALTER ROLE SET`을 사용하여 이 매개변수를 설정합니다.

    하지만 모듈이 슈퍼유저가 아닌 사용자가 이 방법으로 사용하도록 특별히 설계된 것이 아니라면, 보통 이 설정은 사용하기에 적절하지 않습니다. 대신 [session_preload_libraries](#GUC-SESSION-PRELOAD-LIBRARIES)를 살펴보세요.

<a id="GUC-SESSION-PRELOAD-LIBRARIES"></a>`session_preload_libraries` (`string`)
:   이 변수는 연결을 시작할 때 미리 로드할 하나 이상의 공유 라이브러리를 지정합니다. 라이브러리 이름을 쉼표로 구분한 목록을 담으며, 각 이름은 [`LOAD`](sql-load.md) 명령에서와 같이 해석됩니다. 항목 사이의 공백은 무시되며, 라이브러리 이름에 공백이나 쉼표를 포함해야 한다면 이름을 큰따옴표로 감싸세요. 매개변수 값은 연결을 시작할 때만 적용됩니다. 이후의 변경은 효과가 없습니다. 지정한 라이브러리를 찾을 수 없으면 연결 시도가 실패합니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

    이 기능의 의도는 명시적인 `LOAD` 명령을 제공하지 않고 특정 세션에 디버깅이나 성능 측정 라이브러리를 로드할 수 있게 하는 것입니다. 예를 들어 `ALTER ROLE SET`으로 이 매개변수를 설정하면 특정 사용자 이름의 모든 세션에서 [auto_explain](auto-explain.md)을 활성화할 수 있습니다. 또한 이 매개변수는 서버를 다시 시작하지 않고 변경할 수 있으므로(변경 사항은 새 세션이 시작될 때만 적용됨), 모든 세션에 적용해야 하는 경우에도 이 방법으로 새 모듈을 추가하는 것이 더 쉽습니다.

    [shared_preload_libraries](#GUC-SHARED-PRELOAD-LIBRARIES)와 달리, 라이브러리를 처음 사용할 때가 아니라 세션을 시작할 때 로드하는 것에는 큰 성능상의 이점이 없습니다. 하지만 연결 풀링을 사용할 때는 약간의 이점이 있습니다.

<a id="GUC-SHARED-PRELOAD-LIBRARIES"></a>`shared_preload_libraries` (`string`)
:   이 변수는 서버를 시작할 때 미리 로드할 하나 이상의 공유 라이브러리를 지정합니다. 라이브러리 이름을 쉼표로 구분한 목록을 담으며, 각 이름은 [`LOAD`](sql-load.md) 명령에서와 같이 해석됩니다. 항목 사이의 공백은 무시되며, 라이브러리 이름에 공백이나 쉼표를 포함해야 한다면 이름을 큰따옴표로 감싸세요. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다. 지정한 라이브러리를 찾을 수 없으면 서버가 시작에 실패합니다.

    일부 라이브러리는 공유 메모리 할당, 경량 잠금 예약, 백그라운드 워커 시작처럼 postmaster가 시작할 때만 할 수 있는 특정 작업을 수행해야 합니다. 그런 라이브러리는 이 매개변수를 통해 서버를 시작할 때 로드해야 합니다. 자세한 내용은 각 라이브러리의 문서를 참고하세요.

    다른 라이브러리도 미리 로드할 수 있습니다. 공유 라이브러리를 미리 로드하면 라이브러리를 처음 사용할 때 라이브러리 시작 시간을 피할 수 있습니다. 하지만 새 서버 프로세스가 그 라이브러리를 전혀 사용하지 않더라도 각 프로세스를 시작하는 시간이 약간 늘어날 수 있습니다. 따라서 이 매개변수는 대부분의 세션에서 사용할 라이브러리에만 권장합니다. 또한 이 매개변수를 변경하려면 서버를 다시 시작해야 하므로, 예를 들어 단기적인 디버깅 작업에는 적절한 설정이 아닙니다. 그런 경우에는 대신 [session_preload_libraries](#GUC-SESSION-PRELOAD-LIBRARIES)를 사용하세요.

    !!! note "Note"

        Windows 호스트에서는 서버를 시작할 때 라이브러리를 미리 로드해도 각 새 서버 프로세스를 시작하는 데 필요한 시간이 줄지 않습니다. 각 서버 프로세스가 미리 로드할 모든 라이브러리를 다시 로드합니다. 하지만 postmaster가 시작할 때 작업을 수행해야 하는 라이브러리에는 Windows 호스트에서도 `shared_preload_libraries`가 여전히 유용합니다.

<a id="GUC-JIT-PROVIDER"></a>`jit_provider` (`string`)
:   이 변수는 사용할 JIT 공급자 라이브러리의 이름입니다([30.4.2절](jit-extensibility.md#JIT-PLUGGABLE) 참고). 기본값은 `llvmjit`입니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

    존재하지 않는 라이브러리로 설정하면 JIT를 사용할 수 없지만 오류는 발생하지 않습니다. 따라서 JIT 지원을 주 PostgreSQL 패키지와 별도로 설치할 수 있습니다.

## 19.11.4. 기타 기본값 {#RUNTIME-CONFIG-CLIENT-OTHER}

<a id="GUC-DYNAMIC-LIBRARY-PATH"></a>`dynamic_library_path` (`string`)
:   동적으로 로드할 수 있는 모듈을 열어야 하는데 `CREATE FUNCTION`이나 `LOAD` 명령에 지정한 파일 이름에 디렉터리 구성 요소가 없으면(즉, 이름에 슬래시가 없으면), 시스템은 이 경로에서 필요한 파일을 검색합니다.

    `dynamic_library_path`의 값은 콜론(Windows에서는 세미콜론)으로 구분된 절대 디렉터리 경로의 목록이어야 합니다. 목록 요소가 특수 문자열 `$libdir`로 시작하면, `$libdir`은 컴파일할 때 정해진 PostgreSQL 패키지 라이브러리 디렉터리로 치환됩니다. 표준 PostgreSQL 배포판이 제공하는 모듈이 이곳에 설치됩니다. (이 디렉터리의 이름을 알아내려면 `pg_config --pkglibdir`를 사용하세요.) 예를 들면 다음과 같습니다.

    ```text
    dynamic_library_path = '/usr/local/lib/postgresql:/home/my_project/lib:$libdir'
    ```

    Windows 환경에서는 다음과 같습니다.

    ```text
    dynamic_library_path = 'C:\tools\postgresql;H:\my_project\lib;$libdir'
    ```

    이 매개변수의 기본값은 `'$libdir'`입니다. 값을 빈 문자열로 설정하면 자동 경로 검색이 꺼집니다.

    이 매개변수는 슈퍼유저와 적절한 `SET` 권한이 있는 사용자가 런타임에 변경할 수 있지만, 그렇게 한 설정은 클라이언트 연결이 끝날 때까지만 유지되므로 이 방법은 개발 목적으로만 사용해야 합니다. 이 매개변수를 설정하는 권장 방법은 `postgresql.conf` 구성 파일에서 설정하는 것입니다.

<a id="GUC-EXTENSION-CONTROL-PATH"></a>`extension_control_path` (`string`)
:   확장, 구체적으로 확장 제어 파일(`name.control`)을 검색할 경로입니다. 나머지 확장 스크립트와 보조 제어 파일은 주 제어 파일을 찾은 것과 같은 디렉터리에서 로드됩니다. 자세한 내용은 [36.17.1절](extend-extensions.md#EXTEND-EXTENSIONS-FILES)을 참고하세요.

    `extension_control_path`의 값은 콜론(Windows에서는 세미콜론)으로 구분된 절대 디렉터리 경로의 목록이어야 합니다. 목록 요소가 특수 문자열 `$system`으로 시작하면, `$system`은 컴파일할 때 정해진 PostgreSQL 확장 디렉터리로 치환됩니다. 표준 PostgreSQL 배포판이 제공하는 확장이 이곳에 설치됩니다. (이 디렉터리의 이름을 알아내려면 `pg_config --sharedir`를 사용하세요.) 예를 들면 다음과 같습니다.

    ```text
    extension_control_path = '/usr/local/share/postgresql:/home/my_project/share:$system'
    ```

    Windows 환경에서는 다음과 같습니다.

    ```text
    extension_control_path = 'C:\tools\postgresql;H:\my_project\share;$system'
    ```

    지정한 경로 요소에는 `.control`과 `.sql` 파일이 들어 있는 `extension` 하위 디렉터리가 있어야 한다는 점에 유의하세요. `extension` 접미사는 각 경로 요소에 자동으로 붙습니다.

    이 매개변수의 기본값은 `'$system'`입니다. 값을 빈 문자열로 설정해도 기본값 `'$system'`으로 간주합니다.

    구성된 경로의 여러 디렉터리에 이름이 같은 확장이 있으면 경로에서 먼저 찾은 것만 사용됩니다.

    이 매개변수는 슈퍼유저와 적절한 `SET` 권한이 있는 사용자가 런타임에 변경할 수 있지만, 그렇게 한 설정은 클라이언트 연결이 끝날 때까지만 유지되므로 이 방법은 개발 목적으로만 사용해야 합니다. 이 매개변수를 설정하는 권장 방법은 `postgresql.conf` 구성 파일에서 설정하는 것입니다.

    비표준 위치에서 확장을 로드할 수 있도록 이 매개변수를 설정한다면, 대부분 [dynamic_library_path](#GUC-DYNAMIC-LIBRARY-PATH)도 그에 해당하는 위치로 설정해야 한다는 점에 유의하세요. 예를 들면 다음과 같습니다.

    ```text
    extension_control_path = '/usr/local/share/postgresql:$system'
    dynamic_library_path = '/usr/local/lib/postgresql:$libdir'
    ```

<a id="GUC-GIN-FUZZY-SEARCH-LIMIT"></a>`gin_fuzzy_search_limit` (`integer`)
:   GIN 인덱스 스캔이 반환하는 집합 크기의 소프트 상한입니다. 자세한 내용은 [65.4.5절](https://www.postgresql.org/docs/19/gin.html#GIN-TIPS)을 참고하세요.
