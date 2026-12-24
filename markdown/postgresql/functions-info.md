<!-- 원문: https://www.postgresql.org/docs/19/functions-info.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9.28. 시스템 정보 함수와 연산자 {#FUNCTIONS-INFO}

이 절에서 설명하는 함수는 PostgreSQL 설치에 관한 여러 정보를 얻는 데 사용합니다.

## 9.28.1. 세션 정보 함수 {#FUNCTIONS-INFO-SESSION}

[표 9.72](#FUNCTIONS-INFO-SESSION-TABLE)에 세션과 시스템 정보를 추출하는 몇 가지 함수가 나와 있습니다.

이 절에 나열된 함수 외에도 통계 시스템과 관련된 여러 함수가 시스템 정보를 제공합니다. 자세한 정보는 [27.2.29절](monitoring-stats.md#MONITORING-STATS-FUNCTIONS)을 참고하세요.

<a id="FUNCTIONS-INFO-SESSION-TABLE"></a>**표 9.72. 세션 정보 함수**

| 함수<br>설명 |
| --- |
| `current_catalog` → `name`<br>`current_database ()` → `name`<br>현재 데이터베이스의 이름을 반환합니다. (SQL 표준에서는 데이터베이스를 "카탈로그"라고 하므로 `current_catalog`가 표준 표기입니다.) |
| `current_query ()` → `text`<br>클라이언트가 제출한 그대로 현재 실행 중인 쿼리의 텍스트를 반환합니다(둘 이상의 문이 들어 있을 수 있습니다). |
| `current_role` → `name`<br>이는 `current_user`와 동등합니다. |
| `current_schema` → `name`<br>`current_schema ()` → `name`<br>검색 경로에서 첫 번째인 스키마의 이름을 반환합니다(검색 경로가 비어 있으면 null 값). 이는 대상 스키마를 지정하지 않고 만드는 테이블이나 다른 이름 있는 객체에 사용할 스키마입니다. |
| `current_schemas ( include_implicit boolean )` → `name[]`<br>현재 유효한 검색 경로에 있는 모든 스키마의 이름을 우선순위 순서로 담은 배열을 반환합니다. (현재 [search_path](runtime-config-client.md#GUC-SEARCH-PATH) 설정에서 존재하며 검색 가능한 스키마에 해당하지 않는 항목은 생략됩니다.) 불리언 인수가 `true`이면 `pg_catalog`처럼 암시적으로 검색되는 시스템 스키마도 결과에 포함됩니다. |
| `current_user` → `name`<br>현재 실행 컨텍스트의 사용자 이름을 반환합니다. |
| `inet_client_addr ()` → `inet`<br>현재 클라이언트의 IP 주소를 반환하고, 현재 연결이 Unix 도메인 소켓을 통한 것이면 `NULL`을 반환합니다. |
| `inet_client_port ()` → `integer`<br>현재 클라이언트의 IP 포트 번호를 반환하고, 현재 연결이 Unix 도메인 소켓을 통한 것이면 `NULL`을 반환합니다. |
| `inet_server_addr ()` → `inet`<br>서버가 현재 연결을 받아들인 IP 주소를 반환하고, 현재 연결이 Unix 도메인 소켓을 통한 것이면 `NULL`을 반환합니다. |
| `inet_server_port ()` → `integer`<br>서버가 현재 연결을 받아들인 IP 포트 번호를 반환하고, 현재 연결이 Unix 도메인 소켓을 통한 것이면 `NULL`을 반환합니다. |
| `pg_backend_pid ()` → `integer`<br>현재 세션에 연결된 서버 프로세스의 프로세스 ID를 반환합니다. |
| `pg_blocking_pids ( integer )` → `integer[]`<br>지정한 프로세스 ID의 서버 프로세스가 잠금을 획득하지 못하도록 차단하고 있는 세션들의 프로세스 ID를 배열로 반환합니다. 그런 서버 프로세스가 없거나 차단되지 않았으면 빈 배열을 반환합니다.<br>한 서버 프로세스는 차단된 프로세스의 잠금 요청과 충돌하는 잠금을 보유하고 있거나(강한 차단), 차단된 프로세스의 잠금 요청과 충돌할 잠금을 기다리면서 대기 큐에서 그보다 앞에 있으면(약한 차단) 다른 프로세스를 차단합니다. 충돌하는 잠금을 보유한 준비된 트랜잭션은 프로세스 ID 0으로 표현됩니다.<br>병렬 쿼리를 사용할 때는 실제 잠금을 자식 워커 프로세스가 보유하거나 기다리고 있더라도, 결과에는 항상 클라이언트가 볼 수 있는 프로세스 ID(즉, `pg_backend_pid`의 결과)가 나열됩니다. 그 결과 중복된 PID가 있을 수 있습니다. 병렬 쿼리의 프로세스들은 릴레이션 확장 잠금([`pg_locks`](https://www.postgresql.org/docs/19/view-pg-locks.html)의 잠금 유형 `extend`)에서 서로를 차단할 수 있으며, 이 경우 결과에 차단된 세션 자신의 프로세스 ID가 들어 있다는 점에 유의하세요.<br>이 함수를 자주 호출하면 데이터베이스 성능에 어느 정도 영향을 줄 수 있습니다. 잠깐 동안 잠금 관리자의 공유 상태에 배타적으로 접근해야 하기 때문입니다. |
| `pg_conf_load_time ()` → `timestamp with time zone`<br>서버 구성 파일을 마지막으로 불러온 시간을 반환합니다. 그때 현재 세션이 살아 있었으면 세션 자신이 구성 파일을 다시 읽은 시간입니다(따라서 세션마다 값이 조금씩 다릅니다). 그러지 않으면 postmaster 프로세스가 구성 파일을 다시 읽은 시간입니다. |
| `pg_current_logfile ( [ text ] )` → `text`<br>로깅 수집기가 현재 사용 중인 로그 파일의 경로 이름을 반환합니다. 경로에는 [log_directory](runtime-config-logging.md#GUC-LOG-DIRECTORY) 디렉터리와 개별 로그 파일 이름이 포함됩니다. 로깅 수집기가 비활성화되어 있으면 결과는 `NULL`입니다. 형식이 각각 다른 여러 로그 파일이 있으면, 인수 없는 `pg_current_logfile`은 순서 목록 `stderr`, `csvlog`, `jsonlog`에서 처음 발견한 형식의 파일 경로를 반환합니다. 이 형식 가운데 하나인 로그 파일이 없으면 `NULL`이 반환됩니다. 특정 로그 파일 형식에 관한 정보를 요청하려면 선택적 매개변수의 값으로 `csvlog`, `jsonlog` 또는 `stderr`를 제공하세요. 요청한 로그 형식이 [log_destination](runtime-config-logging.md#GUC-LOG-DESTINATION)에 구성되어 있지 않으면 결과는 `NULL`입니다. 결과는 `current_logfiles` 파일의 내용을 반영합니다.<br>이 함수는 기본적으로 슈퍼유저와 `pg_monitor` 역할의 권한을 가진 역할로 제한되지만, 다른 사용자에게 함수를 실행할 수 있도록 EXECUTE를 부여할 수 있습니다. |
| `pg_get_loaded_modules ()` → `setof record ( module_name text, version text, file_name text )`<br>현재 서버 세션에 로드된 로드 가능한 모듈의 목록을 반환합니다. 모듈 작성자가 `PG_MODULE_MAGIC_EXT` 매크로를 사용하여 값을 제공하지 않았으면 `module_name`과 `version` 필드는 NULL입니다. `file_name` 필드는 모듈(공유 라이브러리)의 파일 이름을 제공합니다. |
| `pg_my_temp_schema ()` → `oid`<br>현재 세션의 임시 스키마의 OID를 반환하고, (임시 테이블을 만들지 않아서) 없으면 0을 반환합니다. |
| `pg_is_other_temp_schema ( oid )` → `boolean`<br>주어진 OID가 다른 세션의 임시 스키마의 OID이면 참을 반환합니다. (예를 들어 카탈로그 표시에서 다른 세션의 임시 테이블을 제외하는 데 유용할 수 있습니다.) |
| `pg_jit_available ()` → `boolean`<br>JIT 컴파일러 확장을 사용할 수 있고([30장](jit.md) 참고) [jit](runtime-config-query.md#GUC-JIT) 구성 매개변수가 `on`으로 설정되어 있으면 참을 반환합니다. |
| `pg_numa_available ()` → `boolean`<br>서버가 NUMA 지원을 포함하여 컴파일되었으면 참을 반환합니다. |
| `pg_listening_channels ()` → `setof text`<br>현재 세션이 수신 대기 중인 비동기 알림 채널의 이름 집합을 반환합니다. |
| `pg_notification_queue_usage ()` → `double precision`<br>현재 처리되기를 기다리는 알림이 차지하고 있는, 비동기 알림 큐 최대 크기의 비율(0–1)을 반환합니다. 자세한 정보는 [LISTEN](sql-listen.md)과 [NOTIFY](sql-notify.md)를 참고하세요. |
| `pg_postmaster_start_time ()` → `timestamp with time zone`<br>서버가 시작된 시간을 반환합니다. |
| `pg_safe_snapshot_blocking_pids ( integer )` → `integer[]`<br>지정한 프로세스 ID의 서버 프로세스가 안전한 스냅숏을 획득하지 못하도록 차단하고 있는 세션들의 프로세스 ID를 배열로 반환합니다. 그런 서버 프로세스가 없거나 차단되지 않았으면 빈 배열을 반환합니다.<br>`SERIALIZABLE` 트랜잭션을 실행하는 세션은, `SERIALIZABLE READ ONLY DEFERRABLE` 트랜잭션이 술어 잠금을 획득하지 않아도 안전하다고 판단할 때까지 그 트랜잭션이 스냅숏을 획득하지 못하도록 차단합니다. 직렬화 가능한 트랜잭션과 지연 가능한 트랜잭션에 관한 자세한 정보는 [13.2.3절](transaction-iso.md#XACT-SERIALIZABLE)을 참고하세요.<br>이 함수를 자주 호출하면 데이터베이스 성능에 어느 정도 영향을 줄 수 있습니다. 잠깐 동안 술어 잠금 관리자의 공유 상태에 접근해야 하기 때문입니다. |
| `pg_trigger_depth ()` → `integer`<br>PostgreSQL 트리거의 현재 중첩 수준을 반환합니다(직접적으로든 간접적으로든 트리거 안에서 호출된 것이 아니면 0). |
| `session_user` → `name`<br>세션 사용자의 이름을 반환합니다. |
| `system_user` → `text`<br>사용자가 데이터베이스 역할을 할당받기 전 인증 과정에서 제시한 인증 방법과 (있으면) 신원을 반환합니다. `auth_method:identity`로 표현되며, 사용자가 인증되지 않았으면(예를 들어 [Trust 인증](auth-trust.md)을 사용한 경우) `NULL`입니다. |
| `user` → `name`<br>이는 `current_user`와 동등합니다. |

!!! note "Note"

    `current_catalog`, `current_role`, `current_schema`, `current_user`, `session_user`, `user`는 SQL에서 특별한 구문상 지위를 갖습니다. 뒤에 괄호를 붙이지 않고 호출해야 합니다. PostgreSQL에서 `current_schema`에는 선택적으로 괄호를 사용할 수 있지만 다른 것에는 사용할 수 없습니다.

`session_user`는 보통 현재 데이터베이스 연결을 시작한 사용자이지만, 슈퍼유저는 [SET SESSION AUTHORIZATION](sql-set-session-authorization.md)으로 이 설정을 바꿀 수 있습니다. `current_user`는 권한 검사에 적용되는 사용자 식별자입니다. 보통 세션 사용자와 같지만 [SET ROLE](sql-set-role.md)로 바꿀 수 있습니다. 또한 `SECURITY DEFINER` 속성이 있는 함수를 실행하는 동안에도 바뀝니다. Unix 용어로 말하면 세션 사용자는 "실제 사용자(real user)"이고 현재 사용자는 "유효 사용자(effective user)"입니다. `current_role`과 `user`는 `current_user`의 동의어입니다. (SQL 표준은 `current_role`과 `current_user`를 구별하지만, PostgreSQL은 사용자와 역할을 하나의 엔티티 종류로 통합하므로 구별하지 않습니다.)

## 9.28.2. 접근 권한 조회 함수 {#FUNCTIONS-INFO-ACCESS}

[표 9.73](#FUNCTIONS-INFO-ACCESS-TABLE)에 객체 접근 권한을 프로그래밍 방식으로 쿼리할 수 있게 하는 함수가 나열되어 있습니다. (권한에 관한 자세한 정보는 [5.9절](ddl-priv.md)을 참고하세요.) 이 함수들에서 권한을 조회할 사용자는 이름이나 OID(`pg_authid.oid`)로 지정할 수 있으며, 이름을 `public`으로 주면 PUBLIC 의사 역할의 권한을 검사합니다. 또한 `user` 인수는 완전히 생략할 수 있으며, 이 경우 `current_user`로 간주합니다. 조회할 객체도 이름이나 OID로 지정할 수 있습니다. 이름으로 지정할 때 관련이 있으면 스키마 이름을 포함할 수 있습니다. 관심 있는 접근 권한은 텍스트 문자열로 지정하며, 객체 타입에 적합한 권한 키워드 가운데 하나(예: `SELECT`)로 평가되어야 합니다. 선택적으로 권한 유형에 `WITH GRANT OPTION`을 추가하여 부여 옵션과 함께 권한을 보유하고 있는지 검사할 수 있습니다. 또한 여러 권한 유형을 쉼표로 구분하여 나열할 수 있으며, 이 경우 나열된 권한 가운데 하나라도 보유하고 있으면 결과가 참입니다. (권한 문자열의 대소문자는 중요하지 않으며, 권한 이름 사이에는 추가 공백이 허용되지만 이름 안에는 허용되지 않습니다.) 몇 가지 예는 다음과 같습니다.

```sql
SELECT has_table_privilege('myschema.mytable', 'select');
SELECT has_table_privilege('joe', 'mytable', 'INSERT, SELECT WITH GRANT OPTION');
```

<a id="FUNCTIONS-INFO-ACCESS-TABLE"></a>**표 9.73. 접근 권한 조회 함수**

| 함수<br>설명 |
| --- |
| `has_any_column_privilege` ( [ `user name` 또는 `oid`, ] `table text` 또는 `oid`, `privilege text` ) → `boolean`<br>사용자에게 테이블의 열 가운데 하나라도 권한이 있는가? 전체 테이블에 대한 권한을 보유하고 있거나 하나 이상의 열에 대해 열 수준의 권한이 부여되어 있으면 성공합니다. 허용되는 권한 유형은 `SELECT`, `INSERT`, `UPDATE`, `REFERENCES`입니다. |
| `has_column_privilege` ( [ `user name` 또는 `oid`, ] `table text` 또는 `oid`, `column text` 또는 `smallint`, `privilege text` ) → `boolean`<br>사용자에게 지정한 테이블 열에 대한 권한이 있는가? 전체 테이블에 대한 권한을 보유하고 있거나 그 열에 대해 열 수준의 권한이 부여되어 있으면 성공합니다. 열은 이름이나 속성 번호(`pg_attribute.attnum`)로 지정할 수 있습니다. 허용되는 권한 유형은 `SELECT`, `INSERT`, `UPDATE`, `REFERENCES`입니다. |
| `has_database_privilege` ( [ `user name` 또는 `oid`, ] `database text` 또는 `oid`, `privilege text` ) → `boolean`<br>사용자에게 데이터베이스에 대한 권한이 있는가? 허용되는 권한 유형은 `CREATE`, `CONNECT`, `TEMPORARY`, `TEMP`(`TEMPORARY`와 동등)입니다. |
| `has_foreign_data_wrapper_privilege` ( [ `user name` 또는 `oid`, ] `fdw text` 또는 `oid`, `privilege text` ) → `boolean`<br>사용자에게 외부 데이터 래퍼에 대한 권한이 있는가? 허용되는 유일한 권한 유형은 `USAGE`입니다. |
| `has_function_privilege` ( [ `user name` 또는 `oid`, ] `function text` 또는 `oid`, `privilege text` ) → `boolean`<br>사용자에게 함수에 대한 권한이 있는가? 허용되는 유일한 권한 유형은 `EXECUTE`입니다.<br>함수를 OID가 아니라 이름으로 지정할 때 허용되는 입력은 `regprocedure` 데이터 타입과 같습니다([8.19절](datatype-oid.md) 참고). 예를 들면 다음과 같습니다.<br>`SELECT has_function_privilege('joeuser', 'myfunc(int, text)', 'execute');` |
| `has_language_privilege` ( [ `user name` 또는 `oid`, ] `language text` 또는 `oid`, `privilege text` ) → `boolean`<br>사용자에게 언어에 대한 권한이 있는가? 허용되는 유일한 권한 유형은 `USAGE`입니다. |
| `has_largeobject_privilege ( [ user name or oid, ] largeobject oid, privilege text )` → `boolean`<br>사용자에게 대형 객체에 대한 권한이 있는가? 허용되는 권한 유형은 `SELECT`와 `UPDATE`입니다. |
| `has_parameter_privilege ( [ user name or oid, ] parameter text, privilege text )` → `boolean`<br>사용자에게 구성 매개변수에 대한 권한이 있는가? 매개변수 이름은 대소문자를 구분하지 않습니다. 허용되는 권한 유형은 `SET`과 `ALTER SYSTEM`입니다. |
| `has_schema_privilege` ( [ `user name` 또는 `oid`, ] `schema text` 또는 `oid`, `privilege text` ) → `boolean`<br>사용자에게 스키마에 대한 권한이 있는가? 허용되는 권한 유형은 `CREATE`와 `USAGE`입니다. |
| `has_sequence_privilege` ( [ `user name` 또는 `oid`, ] `sequence text` 또는 `oid`, `privilege text` ) → `boolean`<br>사용자에게 시퀀스에 대한 권한이 있는가? 허용되는 권한 유형은 `USAGE`, `SELECT`, `UPDATE`입니다. |
| `has_server_privilege` ( [ `user name` 또는 `oid`, ] `server text` 또는 `oid`, `privilege text` ) → `boolean`<br>사용자에게 외부 서버에 대한 권한이 있는가? 허용되는 유일한 권한 유형은 `USAGE`입니다. |
| `has_table_privilege` ( [ `user name` 또는 `oid`, ] `table text` 또는 `oid`, `privilege text` ) → `boolean`<br>사용자에게 테이블에 대한 권한이 있는가? 허용되는 권한 유형은 `SELECT`, `INSERT`, `UPDATE`, `DELETE`, `TRUNCATE`, `REFERENCES`, `TRIGGER`, `MAINTAIN`입니다. |
| `has_tablespace_privilege` ( [ `user name` 또는 `oid`, ] `tablespace text` 또는 `oid`, `privilege text` ) → `boolean`<br>사용자에게 테이블스페이스에 대한 권한이 있는가? 허용되는 유일한 권한 유형은 `CREATE`입니다. |
| `has_type_privilege` ( [ `user name` 또는 `oid`, ] `type text` 또는 `oid`, `privilege text` ) → `boolean`<br>사용자에게 데이터 타입에 대한 권한이 있는가? 허용되는 유일한 권한 유형은 `USAGE`입니다. 타입을 OID가 아니라 이름으로 지정할 때 허용되는 입력은 `regtype` 데이터 타입과 같습니다([8.19절](datatype-oid.md) 참고). |
| `pg_has_role` ( [ `user name` 또는 `oid`, ] `role text` 또는 `oid`, `privilege text` ) → `boolean`<br>사용자에게 역할에 대한 권한이 있는가? 허용되는 권한 유형은 `MEMBER`, `USAGE`, `SET`입니다. `MEMBER`는 어떤 구체적인 권한이 부여되는지에 관계없이 역할의 직접적 또는 간접적 멤버십을 나타냅니다. `USAGE`는 `SET ROLE`을 수행하지 않고도 역할의 권한을 즉시 사용할 수 있는지를 나타내고, `SET`은 `SET ROLE` 명령을 사용하여 그 역할로 바꿀 수 있는지를 나타냅니다. 이 권한 유형 가운데 어느 것에나 `WITH ADMIN OPTION`이나 `WITH GRANT OPTION`을 추가하여 `ADMIN` 권한을 보유하고 있는지 검사할 수 있습니다(여섯 가지 표기 모두 같은 것을 검사합니다). PUBLIC 의사 역할은 절대 실제 역할의 멤버가 될 수 없으므로, 이 함수는 `user`를 `public`으로 설정하는 특수한 경우를 허용하지 않습니다. |
| `row_security_active` ( `table text` 또는 `oid` ) → `boolean`<br>현재 사용자와 현재 환경의 맥락에서 지정한 테이블에 행 수준 보안이 활성화되어 있는가? |

[표 9.74](#FUNCTIONS-ACLITEM-OP-TABLE)에 접근 권한의 카탈로그 표현인 `aclitem` 타입에 사용할 수 있는 연산자가 나와 있습니다. 접근 권한 값을 읽는 방법에 관한 정보는 [5.9절](ddl-priv.md)을 참고하세요.

<a id="FUNCTIONS-ACLITEM-OP-TABLE"></a>**표 9.74. `aclitem` 연산자**

| 연산자<br>설명<br>예 |
| --- |
| `aclitem = aclitem` → `boolean`<br>`aclitem`들이 같은가? (`aclitem` 타입에는 일반적인 비교 연산자 집합이 없고 같음만 있다는 점에 주목하세요. 따라서 `aclitem` 배열도 같은지만 비교할 수 있습니다.)<br>`'calvin=r*w/hobbes'::aclitem = 'calvin=r*w*/hobbes'::aclitem` → `f` |
| `aclitem[] @> aclitem` → `boolean`<br>배열에 지정한 권한이 들어 있는가? (`aclitem`의 피부여자 및 부여자와 일치하고 적어도 지정한 권한 집합이 있는 배열 항목이 있으면 참입니다.)<br>`'{calvin=r*w/hobbes,hobbes=r*w*/postgres}'::aclitem[] @> 'calvin=r*/hobbes'::aclitem` → `t` |

[표 9.75](#FUNCTIONS-ACLITEM-FN-TABLE)에 `aclitem` 타입을 관리하는 몇 가지 추가 함수가 나와 있습니다.

<a id="FUNCTIONS-ACLITEM-FN-TABLE"></a>**표 9.75. `aclitem` 함수**

| 함수<br>설명 |
| --- |
| `acldefault ( type "char", ownerId oid )` → `aclitem[]`<br>OID가 `ownerId`인 역할에 속하는 `type` 타입의 객체에 대한 기본 접근 권한을 담은 `aclitem` 배열을 생성합니다. 이는 객체의 ACL 항목이 null일 때 가정하는 접근 권한을 나타냅니다. (기본 접근 권한은 [5.9절](ddl-priv.md)에서 설명합니다.) `type` 매개변수는 다음 가운데 하나여야 합니다. `COLUMN`은 'c', `TABLE`과 테이블 같은 객체는 'r', `SEQUENCE`는 's', `DATABASE`는 'd', `FUNCTION`이나 `PROCEDURE`는 'f', `LANGUAGE`는 'l', `LARGE OBJECT`는 'L', `SCHEMA`는 'n', `PARAMETER`는 'p', `TABLESPACE`는 't', `FOREIGN DATA WRAPPER`는 'F', `FOREIGN SERVER`는 'S', `TYPE`이나 `DOMAIN`은 'T'입니다. |
| `aclexplode ( aclitem[] )` → `setof record ( grantor oid, grantee oid, privilege_type text, is_grantable boolean )`<br>`aclitem` 배열을 행의 집합으로 반환합니다. 피부여자가 의사 역할 PUBLIC이면 `grantee` 열에 0으로 표현됩니다. 부여된 각 권한은 `SELECT`, `INSERT` 등으로 표현됩니다(전체 목록은 [표 5.1](ddl-priv.md#PRIVILEGE-ABBREVS-TABLE) 참고). 각 권한은 별도의 행으로 분리되므로 `privilege_type` 열에는 키워드가 하나만 나타난다는 점에 유의하세요. |
| `makeaclitem ( grantee oid, grantor oid, privileges text, is_grantable boolean )` → `aclitem`<br>주어진 속성으로 `aclitem`을 생성합니다. `privileges`는 `SELECT`, `INSERT` 등 권한 이름을 쉼표로 구분한 목록이며, 이들 모두가 결과에 설정됩니다. (권한 문자열의 대소문자는 중요하지 않으며, 권한 이름 사이에는 추가 공백이 허용되지만 이름 안에는 허용되지 않습니다.) |

## 9.28.3. 스키마 가시성 조회 함수 {#FUNCTIONS-INFO-SCHEMA}

[표 9.76](#FUNCTIONS-INFO-SCHEMA-TABLE)에 특정 객체가 현재 스키마 검색 경로에서 *보이는지* 확인하는 함수가 나와 있습니다. 예를 들어 테이블이 들어 있는 스키마가 검색 경로에 있고, 검색 경로에서 그보다 앞에 같은 이름의 테이블이 나타나지 않으면 그 테이블은 보인다고 합니다. 이는 명시적인 스키마 한정 없이 이름으로 테이블을 참조할 수 있다는 말과 같습니다. 따라서 보이는 모든 테이블의 이름을 나열하려면 다음과 같이 합니다.

```sql
SELECT relname FROM pg_class WHERE pg_table_is_visible(oid);
```

함수와 연산자의 경우, 경로에서 앞쪽에 이름*과 인수 데이터 타입*이 같은 객체가 없으면 검색 경로에 있는 객체가 보인다고 합니다. 연산자 클래스와 연산자 패밀리의 경우 이름과 연결된 인덱스 접근 메서드를 모두 고려합니다.

<a id="FUNCTIONS-INFO-SCHEMA-TABLE"></a>**표 9.76. 스키마 가시성 조회 함수**

| 함수<br>설명 |
| --- |
| `pg_collation_is_visible ( collation oid )` → `boolean`<br>콜레이션이 검색 경로에서 보이는가? |
| `pg_conversion_is_visible ( conversion oid )` → `boolean`<br>변환이 검색 경로에서 보이는가? |
| `pg_function_is_visible ( function oid )` → `boolean`<br>함수가 검색 경로에서 보이는가? (프로시저와 집계에도 작동합니다.) |
| `pg_opclass_is_visible ( opclass oid )` → `boolean`<br>연산자 클래스가 검색 경로에서 보이는가? |
| `pg_operator_is_visible ( operator oid )` → `boolean`<br>연산자가 검색 경로에서 보이는가? |
| `pg_opfamily_is_visible ( opclass oid )` → `boolean`<br>연산자 패밀리가 검색 경로에서 보이는가? |
| `pg_statistics_obj_is_visible ( stat oid )` → `boolean`<br>통계 객체가 검색 경로에서 보이는가? |
| `pg_table_is_visible ( table oid )` → `boolean`<br>테이블이 검색 경로에서 보이는가? (뷰, 구체화된 뷰, 인덱스, 시퀀스, 외부 테이블을 포함한 모든 유형의 릴레이션에 작동합니다.) |
| `pg_ts_config_is_visible ( config oid )` → `boolean`<br>텍스트 검색 구성이 검색 경로에서 보이는가? |
| `pg_ts_dict_is_visible ( dict oid )` → `boolean`<br>텍스트 검색 사전이 검색 경로에서 보이는가? |
| `pg_ts_parser_is_visible ( parser oid )` → `boolean`<br>텍스트 검색 파서가 검색 경로에서 보이는가? |
| `pg_ts_template_is_visible ( template oid )` → `boolean`<br>텍스트 검색 템플릿이 검색 경로에서 보이는가? |
| `pg_type_is_visible ( type oid )` → `boolean`<br>타입(또는 도메인)이 검색 경로에서 보이는가? |

이 함수들은 모두 검사할 객체를 식별하는 객체 OID가 필요합니다. 이름으로 객체를 검사하려면 OID 별칭 타입(`regclass`, `regtype`, `regprocedure`, `regoperator`, `regconfig`, `regdictionary`)을 사용하는 것이 편리합니다. 예를 들면 다음과 같습니다.

```sql
SELECT pg_type_is_visible('myschema.widget'::regtype);
```

스키마로 한정하지 않은 타입 이름을 이런 식으로 검사하는 것은 별로 의미가 없다는 점에 유의하세요. 이름을 인식할 수 있다면 반드시 보이기 때문입니다.

## 9.28.4. 시스템 카탈로그 정보 함수 {#FUNCTIONS-INFO-CATALOG}

[표 9.77](#FUNCTIONS-INFO-CATALOG-TABLE)에 시스템 카탈로그에서 정보를 추출하는 함수가 나열되어 있습니다.

<a id="FUNCTIONS-INFO-CATALOG-TABLE"></a>**표 9.77. 시스템 카탈로그 정보 함수**

| 함수<br>설명 |
| --- |
| <a id="FORMAT-TYPE"></a><br>`format_type ( type oid, typemod integer )` → `text`<br>타입 OID와 (있을 수 있는) 타입 수정자로 식별되는 데이터 타입의 SQL 이름을 반환합니다. 알려진 특정 수정자가 없으면 타입 수정자에 NULL을 전달하세요. |
| `pg_basetype ( regtype )` → `regtype`<br>타입 OID로 식별되는 도메인의 기반 타입의 OID를 반환합니다. 인수가 도메인이 아닌 타입의 OID이면 인수를 그대로 반환합니다. 인수가 유효한 타입 OID가 아니면 NULL을 반환합니다. 도메인 의존성이 연쇄되어 있으면 기반 타입을 찾을 때까지 재귀합니다.<br>`CREATE DOMAIN mytext AS text`를 가정하면 다음과 같습니다.<br>`pg_basetype('mytext'::regtype)` → `text` |
| <a id="PG-CHAR-TO-ENCODING"></a><br>`pg_char_to_encoding ( encoding name )` → `integer`<br>제공된 인코딩 이름을 일부 시스템 카탈로그 테이블에서 사용하는 내부 식별자를 나타내는 정수로 변환합니다. 알 수 없는 인코딩 이름을 제공하면 `-1`을 반환합니다. |
| <a id="PG-ENCODING-TO-CHAR"></a><br>`pg_encoding_to_char ( encoding integer )` → `name`<br>일부 시스템 카탈로그 테이블에서 인코딩의 내부 식별자로 사용하는 정수를 사람이 읽을 수 있는 문자열로 변환합니다. 유효하지 않은 인코딩 번호를 제공하면 빈 문자열을 반환합니다. |
| `pg_get_catalog_foreign_keys ()` → `setof record ( fktable regclass, fkcols text[], pktable regclass, pkcols text[], is_array boolean, is_opt boolean )`<br>PostgreSQL 시스템 카탈로그 안에 존재하는 외래 키 관계를 설명하는 레코드의 집합을 반환합니다. `fktable` 열에는 참조하는 카탈로그의 이름이, `fkcols` 열에는 참조하는 열의 이름이 들어 있습니다. 마찬가지로 `pktable` 열에는 참조되는 카탈로그의 이름이, `pkcols` 열에는 참조되는 열의 이름이 들어 있습니다. `is_array`가 참이면 참조하는 마지막 열은 배열이며, 그 각 요소가 참조되는 카탈로그의 어떤 항목과 일치해야 합니다. `is_opt`가 참이면 참조하는 열에 유효한 참조 대신 0이 들어 있을 수 있습니다. |
| `pg_get_constraintdef ( constraint oid [, pretty boolean ] )` → `text`<br>제약 조건의 생성 명령을 재구성합니다. (이는 역컴파일한 재구성이며 명령의 원본 텍스트가 아닙니다.) |
| `pg_get_expr ( expr pg_node_tree, relation oid [, pretty boolean ] )` → `text`<br>열의 기본값처럼 시스템 카탈로그에 저장된 표현식의 내부 형식을 역컴파일합니다. 표현식에 Var가 들어 있을 수 있으면 두 번째 매개변수로 그것이 참조하는 릴레이션의 OID를 지정하세요. Var가 예상되지 않으면 0을 전달하는 것으로 충분합니다. |
| `pg_get_functiondef ( func oid )` → `text`<br>함수나 프로시저의 생성 명령을 재구성합니다. (이는 역컴파일한 재구성이며 명령의 원본 텍스트가 아닙니다.) 결과는 완전한 `CREATE OR REPLACE FUNCTION`이나 `CREATE OR REPLACE PROCEDURE` 문입니다. |
| `pg_get_function_arguments ( func oid )` → `text`<br>함수나 프로시저의 인수 목록을 `CREATE FUNCTION` 안에 나타나야 하는 형식으로 재구성합니다(기본값 포함). |
| `pg_get_function_identity_arguments ( func oid )` → `text`<br>함수나 프로시저를 식별하는 데 필요한 인수 목록을 `ALTER FUNCTION` 같은 명령 안에 나타나야 하는 형식으로 재구성합니다. 이 형식에서는 기본값이 생략됩니다. |
| `pg_get_function_result ( func oid )` → `text`<br>함수의 `RETURNS` 절을 `CREATE FUNCTION` 안에 나타나야 하는 형식으로 재구성합니다. 프로시저의 경우 `NULL`을 반환합니다. |
| `pg_get_indexdef ( index oid [, column integer, pretty boolean ] )` → `text`<br>인덱스의 생성 명령을 재구성합니다. (이는 역컴파일한 재구성이며 명령의 원본 텍스트가 아닙니다.) `column`을 제공했고 0이 아니면 그 열의 정의만 재구성합니다. |
| `pg_get_keywords ()` → `setof record ( word text, catcode "char", barelabel boolean, catdesc text, baredesc text )`<br>서버가 인식하는 SQL 키워드를 설명하는 레코드의 집합을 반환합니다. `word` 열에는 키워드가 들어 있습니다. `catcode` 열에는 범주 코드가 들어 있습니다. `U`는 예약되지 않은 키워드, `C`는 열 이름이 될 수 있는 키워드, `T`는 타입이나 함수 이름이 될 수 있는 키워드, `R`은 완전히 예약된 키워드입니다. `barelabel` 열에는 키워드를 `SELECT` 목록에서 "단독" 열 레이블로 사용할 수 있으면 `true`가, `AS` 뒤에서만 사용할 수 있으면 `false`가 들어 있습니다. `catdesc` 열에는 키워드의 범주를 설명하는 (지역화되었을 수 있는) 문자열이 들어 있습니다. `baredesc` 열에는 키워드의 열 레이블 상태를 설명하는 (지역화되었을 수 있는) 문자열이 들어 있습니다. |
| `pg_get_partition_constraintdef ( table oid )` → `text`<br>파티션 제약 조건의 정의를 재구성합니다. (이는 역컴파일한 재구성이며 명령의 원본 텍스트가 아닙니다.) |
| `pg_get_partkeydef ( table oid )` → `text`<br>파티션된 테이블의 파티션 키 정의를 `CREATE TABLE`의 `PARTITION BY` 절에서 갖는 형식으로 재구성합니다. (이는 역컴파일한 재구성이며 명령의 원본 텍스트가 아닙니다.) |
| `pg_get_ruledef ( rule oid [, pretty boolean ] )` → `text`<br>규칙의 생성 명령을 재구성합니다. (이는 역컴파일한 재구성이며 명령의 원본 텍스트가 아닙니다.) |
| `pg_get_serial_sequence ( table text, column text )` → `text`<br>열과 연결된 시퀀스의 이름을 반환하고, 열과 연결된 시퀀스가 없으면 NULL을 반환합니다. 열이 식별 열이면 연결된 시퀀스는 그 열을 위해 내부적으로 만든 시퀀스입니다. serial 타입(`serial`, `smallserial`, `bigserial`) 가운데 하나를 사용하여 만든 열의 경우 그 serial 열 정의를 위해 만든 시퀀스입니다. 후자의 경우 `ALTER SEQUENCE OWNED BY`로 연결을 수정하거나 제거할 수 있습니다. (이 함수는 아마 `pg_get_owned_sequence`라고 했어야 합니다. 현재 이름은 역사적으로 serial 타입 열과 함께 사용되어 왔다는 사실을 반영합니다.) 첫 번째 매개변수는 선택적으로 스키마가 있는 테이블 이름이고 두 번째 매개변수는 열 이름입니다. 첫 번째 매개변수에는 스키마 이름과 테이블 이름이 모두 들어 있을 수 있으므로 일반적인 SQL 규칙에 따라 구문 분석됩니다. 즉, 기본적으로 소문자로 변환됩니다. 두 번째 매개변수는 단지 열 이름이므로 그대로 취급되어 대소문자가 보존됩니다. 결과는 시퀀스 함수에 전달하기에 적합한 형식으로 되어 있습니다([9.18절](functions-sequence.md) 참고).<br>일반적인 용도는 식별 열이나 serial 열에 대한 시퀀스의 현재 값을 읽는 것입니다. 예를 들면 다음과 같습니다.<br>`SELECT currval(pg_get_serial_sequence('sometable', 'id'));` |
| `pg_get_statisticsobjdef ( statobj oid )` → `text`<br>확장 통계 객체의 생성 명령을 재구성합니다. (이는 역컴파일한 재구성이며 명령의 원본 텍스트가 아닙니다.) |
| `pg_get_triggerdef ( trigger oid [, pretty boolean ] )` → `text`<br>트리거의 생성 명령을 재구성합니다. (이는 역컴파일한 재구성이며 명령의 원본 텍스트가 아닙니다.) |
| `pg_get_userbyid ( role oid )` → `name`<br>OID가 주어진 역할의 이름을 반환합니다. |
| `pg_get_viewdef ( view oid [, pretty boolean ] )` → `text`<br>뷰나 구체화된 뷰의 기반이 되는 `SELECT` 명령을 재구성합니다. (이는 역컴파일한 재구성이며 명령의 원본 텍스트가 아닙니다.) |
| `pg_get_viewdef ( view oid, wrap_column integer )` → `text`<br>뷰나 구체화된 뷰의 기반이 되는 `SELECT` 명령을 재구성합니다. (이는 역컴파일한 재구성이며 명령의 원본 텍스트가 아닙니다.) 이 형식의 함수에서는 보기 좋게 출력하기가 항상 활성화되며, 긴 줄은 지정한 칸 수보다 짧게 유지되도록 줄 바꿈됩니다. |
| `pg_get_viewdef ( view text [, pretty boolean ] )` → `text`<br>OID가 아니라 뷰의 텍스트 이름을 사용하여 뷰나 구체화된 뷰의 기반이 되는 `SELECT` 명령을 재구성합니다. (이는 더 이상 사용이 권장되지 않습니다. 대신 OID 변형을 사용하세요.) |
| `pg_index_column_has_property ( index regclass, column integer, property text )` → `boolean`<br>인덱스 열에 지정한 이름의 속성이 있는지 검사합니다. 일반적인 인덱스 열 속성은 [표 9.78](#FUNCTIONS-INFO-INDEX-COLUMN-PROPS)에 나열되어 있습니다. (확장 접근 메서드는 자신의 인덱스에 추가 속성 이름을 정의할 수 있다는 점에 유의하세요.) 속성 이름을 알 수 없거나 특정 객체에 적용되지 않는 경우, 또는 OID나 열 번호가 유효한 객체를 식별하지 않는 경우 `NULL`이 반환됩니다. |
| `pg_index_has_property ( index regclass, property text )` → `boolean`<br>인덱스에 지정한 이름의 속성이 있는지 검사합니다. 일반적인 인덱스 속성은 [표 9.79](#FUNCTIONS-INFO-INDEX-PROPS)에 나열되어 있습니다. (확장 접근 메서드는 자신의 인덱스에 추가 속성 이름을 정의할 수 있다는 점에 유의하세요.) 속성 이름을 알 수 없거나 특정 객체에 적용되지 않는 경우, 또는 OID가 유효한 객체를 식별하지 않는 경우 `NULL`이 반환됩니다. |
| `pg_indexam_has_property ( am oid, property text )` → `boolean`<br>인덱스 접근 메서드에 지정한 이름의 속성이 있는지 검사합니다. 접근 메서드 속성은 [표 9.80](#FUNCTIONS-INFO-INDEXAM-PROPS)에 나열되어 있습니다. 속성 이름을 알 수 없거나 특정 객체에 적용되지 않는 경우, 또는 OID가 유효한 객체를 식별하지 않는 경우 `NULL`이 반환됩니다. |
| `pg_options_to_table ( options_array text[] )` → `setof record ( option_name text, option_value text )`<br>`pg_class.reloptions`나 `pg_attribute.attoptions`의 값이 나타내는 저장소 옵션의 집합을 반환합니다. |
| `pg_settings_get_flags ( guc text )` → `text[]`<br>주어진 GUC와 연결된 플래그의 배열을 반환하고, 존재하지 않으면 `NULL`을 반환합니다. GUC가 존재하지만 표시할 플래그가 없으면 결과는 빈 배열입니다. [표 9.81](#FUNCTIONS-PG-SETTINGS-FLAGS)에 나열된 가장 유용한 플래그만 노출됩니다. |
| `pg_tablespace_databases ( tablespace oid )` → `setof oid`<br>지정한 테이블스페이스에 객체가 저장되어 있는 데이터베이스의 OID 집합을 반환합니다. 이 함수가 행을 반환하면 테이블스페이스가 비어 있지 않으며 삭제할 수 없습니다. 테이블스페이스를 채우고 있는 특정 객체를 식별하려면 `pg_tablespace_databases`가 식별한 데이터베이스에 연결하여 그 `pg_class` 카탈로그를 쿼리해야 합니다. |
| `pg_tablespace_location ( tablespace oid )` → `text`<br>이 테이블스페이스가 위치한 파일 시스템 경로를 반환합니다. |
| `pg_typeof ( "any" )` → `regtype`<br>전달된 값의 데이터 타입의 OID를 반환합니다. 문제를 해결하거나 SQL 쿼리를 동적으로 구성하는 데 도움이 될 수 있습니다. 이 함수는 OID 별칭 타입인 `regtype`([8.19절](datatype-oid.md) 참고)을 반환하도록 선언되어 있습니다. 즉, 비교 목적으로는 OID와 같지만 타입 이름으로 표시됩니다.<br>`pg_typeof(33)` → `integer` |
| `COLLATION FOR ( "any" )` → `text`<br>전달된 값의 콜레이션 이름을 반환합니다. 값은 필요하면 따옴표로 묶이고 스키마로 한정됩니다. 인수 표현식에 대해 도출된 콜레이션이 없으면 `NULL`이 반환됩니다. 인수가 콜레이션을 지원하는 데이터 타입이 아니면 오류가 발생합니다.<br>`COLLATION FOR ('foo'::text)` → `"default"`<br>`COLLATION FOR ('foo' COLLATE "de_DE")` → `"de_DE"` |
| `to_regclass ( text )` → `regclass`<br>텍스트로 된 릴레이션 이름을 OID로 변환합니다. 문자열을 `regclass` 타입으로 캐스트해도 비슷한 결과를 얻습니다([8.19절](datatype-oid.md) 참고). 하지만 이 함수는 이름을 찾지 못하면 오류를 발생시키지 않고 `NULL`을 반환합니다. |
| `to_regdatabase ( text )` → `regdatabase`<br>텍스트로 된 데이터베이스 이름을 OID로 변환합니다. 문자열을 `regdatabase` 타입으로 캐스트해도 비슷한 결과를 얻습니다([8.19절](datatype-oid.md) 참고). 하지만 이 함수는 이름을 찾지 못하면 오류를 발생시키지 않고 `NULL`을 반환합니다. |
| `to_regcollation ( text )` → `regcollation`<br>텍스트로 된 콜레이션 이름을 OID로 변환합니다. 문자열을 `regcollation` 타입으로 캐스트해도 비슷한 결과를 얻습니다([8.19절](datatype-oid.md) 참고). 하지만 이 함수는 이름을 찾지 못하면 오류를 발생시키지 않고 `NULL`을 반환합니다. |
| `to_regnamespace ( text )` → `regnamespace`<br>텍스트로 된 스키마 이름을 OID로 변환합니다. 문자열을 `regnamespace` 타입으로 캐스트해도 비슷한 결과를 얻습니다([8.19절](datatype-oid.md) 참고). 하지만 이 함수는 이름을 찾지 못하면 오류를 발생시키지 않고 `NULL`을 반환합니다. |
| `to_regoper ( text )` → `regoper`<br>텍스트로 된 연산자 이름을 OID로 변환합니다. 문자열을 `regoper` 타입으로 캐스트해도 비슷한 결과를 얻습니다([8.19절](datatype-oid.md) 참고). 하지만 이 함수는 이름을 찾지 못하거나 이름이 모호하면 오류를 발생시키지 않고 `NULL`을 반환합니다. |
| `to_regoperator ( text )` → `regoperator`<br>텍스트로 된 (매개변수 타입이 있는) 연산자 이름을 OID로 변환합니다. 문자열을 `regoperator` 타입으로 캐스트해도 비슷한 결과를 얻습니다([8.19절](datatype-oid.md) 참고). 하지만 이 함수는 이름을 찾지 못하면 오류를 발생시키지 않고 `NULL`을 반환합니다. |
| `to_regproc ( text )` → `regproc`<br>텍스트로 된 함수나 프로시저 이름을 OID로 변환합니다. 문자열을 `regproc` 타입으로 캐스트해도 비슷한 결과를 얻습니다([8.19절](datatype-oid.md) 참고). 하지만 이 함수는 이름을 찾지 못하거나 이름이 모호하면 오류를 발생시키지 않고 `NULL`을 반환합니다. |
| `to_regprocedure ( text )` → `regprocedure`<br>텍스트로 된 (인수 타입이 있는) 함수나 프로시저 이름을 OID로 변환합니다. 문자열을 `regprocedure` 타입으로 캐스트해도 비슷한 결과를 얻습니다([8.19절](datatype-oid.md) 참고). 하지만 이 함수는 이름을 찾지 못하면 오류를 발생시키지 않고 `NULL`을 반환합니다. |
| `to_regrole ( text )` → `regrole`<br>텍스트로 된 역할 이름을 OID로 변환합니다. 문자열을 `regrole` 타입으로 캐스트해도 비슷한 결과를 얻습니다([8.19절](datatype-oid.md) 참고). 하지만 이 함수는 이름을 찾지 못하면 오류를 발생시키지 않고 `NULL`을 반환합니다. |
| <a id="TO-REGTYPE"></a><br>`to_regtype ( text )` → `regtype`<br>텍스트 문자열을 구문 분석하여 타입 이름일 수 있는 것을 추출하고 그 이름을 타입 OID로 변환합니다. 문자열에 구문 오류가 있으면 오류가 발생하지만, 문자열이 구문상 유효한 타입 이름인데 카탈로그에 없으면 결과는 `NULL`입니다. 문자열을 `regtype` 타입으로 캐스트해도 비슷한 결과를 얻지만([8.19절](datatype-oid.md) 참고), 이름을 찾지 못하면 오류가 발생한다는 점이 다릅니다. |
| `to_regtypemod ( text )` → `integer`<br>텍스트 문자열을 구문 분석하여 타입 이름일 수 있는 것을 추출하고 타입 수정자가 있으면 변환합니다. 문자열에 구문 오류가 있으면 오류가 발생하지만, 문자열이 구문상 유효한 타입 이름인데 카탈로그에 없으면 결과는 `NULL`입니다. 타입 수정자가 없으면 결과는 `-1`입니다.<br>`to_regtypemod`를 [to_regtype](#TO-REGTYPE)과 결합하여 [format_type](#FORMAT-TYPE)에 적합한 입력을 생성하면, 타입 이름을 나타내는 문자열을 표준형으로 만들 수 있습니다.<br>`format_type(to_regtype('varchar(32)'), to_regtypemod('varchar(32)'))` → `character varying(32)` |

데이터베이스 객체를 재구성(역컴파일)하는 함수 대부분에는 선택적인 `pretty` 플래그가 있으며, 이 플래그가 `true`이면 결과가 "보기 좋게 출력"됩니다. 보기 좋게 출력하면 불필요한 괄호가 억제되고 가독성을 위한 공백이 추가됩니다. 보기 좋게 출력한 형식이 더 읽기 쉽지만, 기본 형식이 PostgreSQL의 향후 버전에서 같은 방식으로 해석될 가능성이 더 높으므로 덤프 목적으로는 보기 좋게 출력한 결과를 사용하지 마세요. `pretty` 매개변수에 `false`를 전달하면 매개변수를 생략한 것과 결과가 같습니다.

<a id="FUNCTIONS-INFO-INDEX-COLUMN-PROPS"></a>**표 9.78. 인덱스 열 속성**

| 이름 | 설명 |
| --- | --- |
| `asc` | 정방향 스캔에서 열이 오름차순으로 정렬되는가? |
| `desc` | 정방향 스캔에서 열이 내림차순으로 정렬되는가? |
| `nulls_first` | 정방향 스캔에서 null이 먼저 오도록 열이 정렬되는가? |
| `nulls_last` | 정방향 스캔에서 null이 마지막에 오도록 열이 정렬되는가? |
| `orderable` | 열에 정의된 정렬 순서가 있는가? |
| `distance_orderable` | "거리" 연산자로 열을 순서대로 스캔할 수 있는가? 예: `ORDER BY col <-> constant` |
| `returnable` | 인덱스 전용 스캔으로 열 값을 반환할 수 있는가? |
| `search_array` | 열이 `col = ANY(array)` 검색을 네이티브로 지원하는가? |
| `search_nulls` | 열이 `IS NULL`과 `IS NOT NULL` 검색을 지원하는가? |

<a id="FUNCTIONS-INFO-INDEX-PROPS"></a>**표 9.79. 인덱스 속성**

| 이름 | 설명 |
| --- | --- |
| `clusterable` | 인덱스를 `CLUSTER` 명령에 사용할 수 있는가? |
| `index_scan` | 인덱스가 일반(비트맵이 아닌) 스캔을 지원하는가? |
| `bitmap_scan` | 인덱스가 비트맵 스캔을 지원하는가? |
| `backward_scan` | 스캔 도중에 스캔 방향을 바꿀 수 있는가(구체화 없이 커서에서 `FETCH BACKWARD`를 지원하기 위해)? |

<a id="FUNCTIONS-INFO-INDEXAM-PROPS"></a>**표 9.80. 인덱스 접근 메서드 속성**

| 이름 | 설명 |
| --- | --- |
| `can_order` | 접근 메서드가 `CREATE INDEX`에서 `ASC`, `DESC`와 관련 키워드를 지원하는가? |
| `can_unique` | 접근 메서드가 고유 인덱스를 지원하는가? |
| `can_multi_col` | 접근 메서드가 여러 열이 있는 인덱스를 지원하는가? |
| `can_exclude` | 접근 메서드가 배제 제약 조건을 지원하는가? |
| `can_include` | 접근 메서드가 `CREATE INDEX`의 `INCLUDE` 절을 지원하는가? |

<a id="FUNCTIONS-PG-SETTINGS-FLAGS"></a>**표 9.81. GUC 플래그**

| 플래그 | 설명 |
| --- | --- |
| `EXPLAIN` | 이 플래그가 있는 매개변수는 `EXPLAIN (SETTINGS)` 명령에 포함됩니다. |
| `NO_SHOW_ALL` | 이 플래그가 있는 매개변수는 `SHOW ALL` 명령에서 제외됩니다. |
| `NO_RESET` | 이 플래그가 있는 매개변수는 `RESET` 명령을 지원하지 않습니다. |
| `NO_RESET_ALL` | 이 플래그가 있는 매개변수는 `RESET ALL` 명령에서 제외됩니다. |
| `NOT_IN_SAMPLE` | 이 플래그가 있는 매개변수는 기본적으로 `postgresql.conf`에 포함되지 않습니다. |
| `RUNTIME_COMPUTED` | 이 플래그가 있는 매개변수는 런타임에 계산되는 매개변수입니다. |

## 9.28.5. 객체 정보 및 주소 지정 함수 {#FUNCTIONS-INFO-OBJECT}

[표 9.82](#FUNCTIONS-INFO-OBJECT-TABLE)에 데이터베이스 객체 식별과 주소 지정에 관련된 함수가 나열되어 있습니다.

<a id="FUNCTIONS-INFO-OBJECT-TABLE"></a>**표 9.82. 객체 정보 및 주소 지정 함수**

| 함수<br>설명 |
| --- |
| `pg_get_acl ( classid oid, objid oid, objsubid integer )` → `aclitem[]`<br>카탈로그 OID, 객체 OID, 하위 객체 ID로 지정한 데이터베이스 객체의 ACL을 반환합니다. 이 함수는 정의되지 않은 객체에 대해 `NULL` 값을 반환합니다. |
| `pg_describe_object ( classid oid, objid oid, objsubid integer )` → `text`<br>카탈로그 OID, 객체 OID, 하위 객체 ID(예: 테이블 안의 열 번호. 전체 객체를 가리킬 때 하위 객체 ID는 0)로 식별되는 데이터베이스 객체의 텍스트 설명을 반환합니다. 이 설명은 사람이 읽을 수 있도록 의도된 것이며 서버 구성에 따라 번역될 수 있습니다. 특히 `pg_depend` 카탈로그에서 참조된 객체의 정체를 확인하는 데 유용합니다. 이 함수는 정의되지 않은 객체에 대해 `NULL` 값을 반환합니다. |
| `pg_identify_object ( classid oid, objid oid, objsubid integer )` → `record ( type text, schema text, name text, identity text )`<br>카탈로그 OID, 객체 OID, 하위 객체 ID로 지정한 데이터베이스 객체를 고유하게 식별하는 데 충분한 정보가 들어 있는 행을 반환합니다. 이 정보는 기계가 읽을 수 있도록 의도된 것이며 절대 번역되지 않습니다. `type`은 데이터베이스 객체의 타입을 식별합니다. `schema`는 객체가 속한 스키마 이름이며, 스키마에 속하지 않는 객체 타입의 경우 `NULL`입니다. `name`은 (관련이 있으면 스키마 이름과 함께) 이름만으로 객체를 고유하게 식별하기에 충분하면 필요에 따라 따옴표로 묶은 객체의 이름이고, 그러지 않으면 `NULL`입니다. `identity`는 완전한 객체 식별 정보이며, 정확한 형식은 객체 타입에 따라 다르고 형식 안의 각 이름은 필요에 따라 스키마로 한정되고 따옴표로 묶입니다. 정의되지 않은 객체는 `NULL` 값으로 식별됩니다. |
| `pg_identify_object_as_address ( classid oid, objid oid, objsubid integer )` → `record ( type text, object_names text[], object_args text[] )`<br>카탈로그 OID, 객체 OID, 하위 객체 ID로 지정한 데이터베이스 객체를 고유하게 식별하는 데 충분한 정보가 들어 있는 행을 반환합니다. 반환되는 정보는 현재 서버와 독립적입니다. 즉, 다른 서버에 있는 같은 이름의 객체를 식별하는 데 사용할 수 있습니다. `type`은 데이터베이스 객체의 타입을 식별합니다. `object_names`와 `object_args`는 함께 객체에 대한 참조를 이루는 텍스트 배열입니다. 이 세 값을 `pg_get_object_address`에 전달하여 객체의 내부 주소를 얻을 수 있습니다. |
| `pg_get_object_address ( type text, object_names text[], object_args text[] )` → `record ( classid oid, objid oid, objsubid integer )`<br>타입 코드와 객체 이름 및 인수 배열로 지정한 데이터베이스 객체를 고유하게 식별하는 데 충분한 정보가 들어 있는 행을 반환합니다. 반환되는 값은 `pg_depend` 같은 시스템 카탈로그에서 사용하는 값이며, `pg_describe_object`나 `pg_identify_object` 같은 다른 시스템 함수에 전달할 수 있습니다. `classid`는 객체가 들어 있는 시스템 카탈로그의 OID이고, `objid`는 객체 자체의 OID이며, `objsubid`는 하위 객체 ID이거나 없으면 0입니다. 이 함수는 `pg_identify_object_as_address`의 역함수입니다. 정의되지 않은 객체는 `NULL` 값으로 식별됩니다. |

`pg_get_acl`은 특정 카탈로그를 살펴보지 않고 데이터베이스 객체와 연결된 권한을 가져와 검사하는 데 유용합니다. 예를 들어 현재 데이터베이스의 객체에 부여된 모든 권한을 가져오려면 다음과 같이 합니다.

```text
postgres=# SELECT
    (pg_identify_object(s.classid,s.objid,s.objsubid)).*,
    pg_catalog.pg_get_acl(s.classid,s.objid,s.objsubid) AS acl
FROM pg_catalog.pg_shdepend AS s
JOIN pg_catalog.pg_database AS d
    ON d.datname = current_database() AND
       d.oid = s.dbid
JOIN pg_catalog.pg_authid AS a
    ON a.oid = s.refobjid AND
       s.refclassid = 'pg_authid'::regclass
WHERE s.deptype = 'a';
-[ RECORD 1 ]-----------------------------------------
type     | table
schema   | public
name     | testtab
identity | public.testtab
acl      | {postgres=arwdDxtm/postgres,foo=r/postgres}
```

## 9.28.6. 주석 정보 함수 {#FUNCTIONS-INFO-COMMENT}

[표 9.83](#FUNCTIONS-INFO-COMMENT-TABLE)에 나온 함수는 이전에 [COMMENT](sql-comment.md) 명령으로 저장한 주석을 추출합니다. 지정한 매개변수에 대한 주석을 찾을 수 없으면 null 값이 반환됩니다.

<a id="FUNCTIONS-INFO-COMMENT-TABLE"></a>**표 9.83. 주석 정보 함수**

| 함수<br>설명 |
| --- |
| `col_description ( table oid, column integer )` → `text`<br>테이블의 OID와 열 번호로 지정한 테이블 열의 주석을 반환합니다. (열에는 자체 OID가 없으므로 `obj_description`은 테이블 열에 사용할 수 없습니다.) |
| `obj_description ( object oid, catalog name )` → `text`<br>OID와 그 객체가 들어 있는 시스템 카탈로그의 이름으로 지정한 데이터베이스 객체의 주석을 반환합니다. 예를 들어 `obj_description(123456, 'pg_class')`는 OID가 123456인 테이블의 주석을 가져옵니다. |
| `obj_description ( object oid )` → `text`<br>OID만으로 지정한 데이터베이스 객체의 주석을 반환합니다. OID가 서로 다른 시스템 카탈로그에 걸쳐 고유하다는 보장이 없으므로 이 형식은 *더 이상 사용이 권장되지 않습니다*. 잘못된 주석이 반환될 수 있습니다. |
| `shobj_description ( object oid, catalog name )` → `text`<br>OID와 그 객체가 들어 있는 시스템 카탈로그의 이름으로 지정한 공유 데이터베이스 객체의 주석을 반환합니다. 공유 객체(즉, 데이터베이스, 역할, 테이블스페이스)의 주석을 가져오는 데 사용한다는 점을 제외하면 `obj_description`과 똑같습니다. 일부 시스템 카탈로그는 각 클러스터 안의 모든 데이터베이스에 대해 전역이며, 그 안에 있는 객체의 설명도 전역으로 저장됩니다. |

## 9.28.7. 데이터 유효성 검사 함수 {#FUNCTIONS-INFO-VALIDITY}

[표 9.84](#FUNCTIONS-INFO-VALIDITY-TABLE)에 나온 함수는 제안된 입력 데이터의 유효성을 검사하는 데 도움이 될 수 있습니다.

<a id="FUNCTIONS-INFO-VALIDITY-TABLE"></a>**표 9.84. 데이터 유효성 검사 함수**

| 함수<br>설명<br>예 |
| --- |
| `pg_input_is_valid ( string text, type text )` → `boolean`<br>주어진 `string`이 지정한 데이터 타입에 유효한 입력인지 검사하여 참이나 거짓을 반환합니다.<br>이 함수는 데이터 타입의 입력 함수가 유효하지 않은 입력을 "소프트" 오류로 보고하도록 갱신된 경우에만 원하는 대로 작동합니다. 그러지 않으면 유효하지 않은 입력은 문자열을 타입으로 직접 캐스트한 것과 똑같이 트랜잭션을 중단합니다.<br>`pg_input_is_valid('42', 'integer')` → `t`<br>`pg_input_is_valid('42000000000', 'integer')` → `f`<br>`pg_input_is_valid('1234.567', 'numeric(7,4)')` → `f` |
| `pg_input_error_info ( value text, type_name text )` → `record ( message text, detail text, hint text, sql_error_code text )`<br>주어진 `value`가 지정한 데이터 타입에 유효한 입력인지 검사하고, 그렇지 않으면 발생했을 오류의 세부 사항을 반환합니다. 입력이 유효하면 결과는 NULL입니다. 입력은 `pg_input_is_valid`와 같습니다.<br>이 함수는 데이터 타입의 입력 함수가 유효하지 않은 입력을 "소프트" 오류로 보고하도록 갱신된 경우에만 원하는 대로 작동합니다. 그러지 않으면 유효하지 않은 입력은 문자열을 타입으로 직접 캐스트한 것과 똑같이 트랜잭션을 중단합니다.<br>`SELECT * FROM pg_input_error_info('42000000000', 'integer')` →<br>`                       message                        | detail | hint | sql_error_code`<br>`------------------------------------------------------+--------+------+----------------`<br>` value "42000000000" is out of range for type integer |        |      | 22003` |

## 9.28.8. 트랜잭션 ID 및 스냅숏 정보 함수 {#FUNCTIONS-INFO-SNAPSHOT}

[표 9.85](#FUNCTIONS-PG-SNAPSHOT)에 나온 함수는 서버 트랜잭션 정보를 내보낼 수 있는 형식으로 제공합니다. 이 함수들의 주된 용도는 두 스냅숏 사이에 어떤 트랜잭션이 커밋되었는지 확인하는 것입니다.

<a id="FUNCTIONS-PG-SNAPSHOT"></a>**표 9.85. 트랜잭션 ID 및 스냅숏 정보 함수**

| 함수<br>설명 |
| --- |
| `age ( xid )` → `integer`<br>제공된 트랜잭션 ID와 현재 트랜잭션 카운터 사이의 트랜잭션 수를 반환합니다. |
| `mxid_age ( xid )` → `integer`<br>제공된 멀티트랜잭션 ID와 현재 멀티트랜잭션 카운터 사이의 멀티트랜잭션 ID 수를 반환합니다. |
| `pg_current_xact_id ()` → `xid8`<br>현재 트랜잭션의 ID를 반환합니다. (데이터베이스 갱신을 수행하지 않아서) 현재 트랜잭션에 아직 ID가 없으면 새로 할당합니다. 자세한 내용은 [67.1절](https://www.postgresql.org/docs/19/transaction-id.html)을 참고하세요. 서브트랜잭션에서 실행하면 최상위 트랜잭션 ID를 반환합니다. 자세한 내용은 [67.3절](https://www.postgresql.org/docs/19/subxacts.html)을 참고하세요. |
| `pg_current_xact_id_if_assigned ()` → `xid8`<br>현재 트랜잭션의 ID를 반환하고, 아직 ID가 할당되지 않았으면 `NULL`을 반환합니다. (트랜잭션이 그 밖에는 읽기 전용일 수 있다면 XID의 불필요한 소비를 피하기 위해 이 변형을 사용하는 것이 가장 좋습니다.) 서브트랜잭션에서 실행하면 최상위 트랜잭션 ID를 반환합니다. |
| `pg_xact_status ( xid8 )` → `text`<br>최근 트랜잭션의 커밋 상태를 보고합니다. 시스템이 그 트랜잭션의 커밋 상태를 유지하고 있을 만큼 최근의 트랜잭션이면 결과는 `in progress`, `committed`, `aborted` 가운데 하나입니다. 트랜잭션에 대한 참조가 시스템에 남아 있지 않고 커밋 상태 정보가 버려졌을 만큼 오래되었으면 결과는 `NULL`입니다. 예를 들어 애플리케이션은 `COMMIT`이 진행 중일 때 애플리케이션과 데이터베이스 서버의 연결이 끊어진 뒤, 트랜잭션이 커밋되었는지 중단되었는지 확인하는 데 이 함수를 사용할 수 있습니다. 준비된 트랜잭션은 `in progress`로 보고된다는 점에 유의하세요. 트랜잭션 ID가 준비된 트랜잭션에 속하는지 확인해야 하는 애플리케이션은 [`pg_prepared_xacts`](https://www.postgresql.org/docs/19/view-pg-prepared-xacts.html)를 확인해야 합니다. |
| `pg_current_snapshot ()` → `pg_snapshot`<br>현재 *스냅숏*, 즉 어떤 트랜잭션 ID가 지금 진행 중인지 보여 주는 데이터 구조를 반환합니다. 스냅숏에는 최상위 트랜잭션 ID만 포함되고 서브트랜잭션 ID는 표시되지 않습니다. 자세한 내용은 [67.3절](https://www.postgresql.org/docs/19/subxacts.html)을 참고하세요. |
| `pg_snapshot_xip ( pg_snapshot )` → `setof xid8`<br>스냅숏에 들어 있는 진행 중인 트랜잭션 ID의 집합을 반환합니다. |
| `pg_snapshot_xmax ( pg_snapshot )` → `xid8`<br>스냅숏의 `xmax`를 반환합니다. |
| `pg_snapshot_xmin ( pg_snapshot )` → `xid8`<br>스냅숏의 `xmin`을 반환합니다. |
| `pg_visible_in_snapshot ( xid8, pg_snapshot )` → `boolean`<br>주어진 트랜잭션 ID가 이 스냅숏에 따라 *보이는가*(즉, 스냅숏을 찍기 전에 완료되었는가)? 이 함수는 서브트랜잭션 ID(subxid)에 대해서는 올바른 답을 제공하지 않는다는 점에 유의하세요. 자세한 내용은 [67.3절](https://www.postgresql.org/docs/19/subxacts.html)을 참고하세요. |
| `pg_get_multixact_members ( multixid xid )` → `setof record ( xid xid, mode text )`<br>지정한 멀티트랜잭션 ID의 각 구성원에 대한 트랜잭션 ID와 잠금 모드를 반환합니다. 잠금 모드 `forupd`, `fornokeyupd`, `sh`, `keysh`는 각각 [13.3.2절](explicit-locking.md#LOCKING-ROWS)에서 설명하는 행 수준 잠금 `FOR UPDATE`, `FOR NO KEY UPDATE`, `FOR SHARE`, `FOR KEY SHARE`에 해당합니다. 멀티트랜잭션에만 있는 두 가지 추가 모드로, 키 열을 수정하지 않는 갱신이 사용하는 `nokeyupd`와, 키 열을 수정하는 갱신이나 삭제가 사용하는 `upd`가 있습니다. |
| `pg_get_multixact_stats ()` → `record ( num_mxids bigint, num_members bigint, members_size bigint, oldest_multixact xid )`<br>현재 멀티트랜잭션 사용에 관한 통계를 반환합니다. `num_mxids`는 현재 시스템에 있는 멀티트랜잭션 ID의 총 개수이고, `num_members`는 현재 시스템에 있는 멀티트랜잭션 구성원 항목의 총 개수이며, `members_size`는 `pg_multixact/members` 디렉터리에서 `num_members`가 차지하는 저장소 크기이고, `oldest_multixact`는 아직 사용 중인 가장 오래된 멀티트랜잭션 ID입니다.<br>이 함수는 호출된 시점의 통계를 보고합니다. 단일 트랜잭션 안에서도 호출마다 값이 달라질 수 있습니다.<br>기본적으로 사용자에게 `pg_read_all_stats` 역할의 권한이 없으면 모든 열이 `NULL`로 표시됩니다. |

내부 트랜잭션 ID 타입 `xid`는 32비트 너비이며 40억 개의 트랜잭션마다 순환합니다. 하지만 [표 9.85](#FUNCTIONS-PG-SNAPSHOT)에 나온 함수는 `age`, `mxid_age`, `pg_get_multixact_members`, `pg_get_multixact_stats`를 제외하면, 설치의 수명 동안 순환하지 않으며 필요하면 캐스트하여 `xid`로 변환할 수 있는 64비트 타입 `xid8`을 사용합니다. 자세한 내용은 [67.1절](https://www.postgresql.org/docs/19/transaction-id.html)을 참고하세요. 데이터 타입 `pg_snapshot`은 특정 순간의 트랜잭션 ID 가시성에 관한 정보를 저장합니다. 그 구성 요소는 [표 9.86](#FUNCTIONS-PG-SNAPSHOT-PARTS)에서 설명합니다. `pg_snapshot`의 텍스트 표현은 `xmin:xmax:xip_list`입니다. 예를 들어 `10:20:10,14,15`는 `xmin=10, xmax=20, xip_list=10, 14, 15`를 의미합니다.

<a id="FUNCTIONS-PG-SNAPSHOT-PARTS"></a>**표 9.86. 스냅숏 구성 요소**

| 이름 | 설명 |
| --- | --- |
| `xmin` | 아직 활성 상태였던 가장 낮은 트랜잭션 ID. `xmin`보다 작은 모든 트랜잭션 ID는 커밋되어 보이거나, 롤백되어 죽은 상태입니다. |
| `xmax` | 완료된 가장 높은 트랜잭션 ID의 다음 값. `xmax`보다 크거나 같은 모든 트랜잭션 ID는 스냅숏 시점에 아직 완료되지 않았으므로 보이지 않습니다. |
| `xip_list` | 스냅숏 시점에 진행 중인 트랜잭션. `xmin <= X < xmax`이면서 이 목록에 없는 트랜잭션 ID는 스냅숏 시점에 이미 완료된 것이므로, 커밋 상태에 따라 보이거나 죽은 상태입니다. 이 목록에는 서브트랜잭션의 트랜잭션 ID(subxid)가 포함되지 않습니다. |

13 이전의 PostgreSQL 릴리스에는 `xid8` 타입이 없었으므로, 64비트 XID를 나타내는 데 `bigint`를 사용하고 그에 따라 별도의 스냅숏 데이터 타입 `txid_snapshot`을 사용하는 변형 함수가 제공되었습니다. 이 오래된 함수들은 이름에 `txid`가 들어 있습니다. 하위 호환성을 위해 아직 지원되지만 향후 릴리스에서 제거될 수 있습니다. [표 9.87](#FUNCTIONS-TXID-SNAPSHOT)을 참고하세요.

<a id="FUNCTIONS-TXID-SNAPSHOT"></a>**표 9.87. 더 이상 사용이 권장되지 않는 트랜잭션 ID 및 스냅숏 정보 함수**

| 함수<br>설명 |
| --- |
| `txid_current ()` → `bigint`<br>`pg_current_xact_id()`를 참고하세요. |
| `txid_current_if_assigned ()` → `bigint`<br>`pg_current_xact_id_if_assigned()`를 참고하세요. |
| `txid_current_snapshot ()` → `txid_snapshot`<br>`pg_current_snapshot()`을 참고하세요. |
| `txid_snapshot_xip ( txid_snapshot )` → `setof bigint`<br>`pg_snapshot_xip()`를 참고하세요. |
| `txid_snapshot_xmax ( txid_snapshot )` → `bigint`<br>`pg_snapshot_xmax()`를 참고하세요. |
| `txid_snapshot_xmin ( txid_snapshot )` → `bigint`<br>`pg_snapshot_xmin()`을 참고하세요. |
| `txid_visible_in_snapshot ( bigint, txid_snapshot )` → `boolean`<br>`pg_visible_in_snapshot()`을 참고하세요. |
| `txid_status ( bigint )` → `text`<br>`pg_xact_status()`를 참고하세요. |

## 9.28.9. 커밋된 트랜잭션 정보 함수 {#FUNCTIONS-INFO-COMMIT-TIMESTAMP}

[표 9.88](#FUNCTIONS-COMMIT-TIMESTAMP)에 나온 함수는 과거 트랜잭션이 언제 커밋되었는지에 관한 정보를 제공합니다. [track_commit_timestamp](runtime-config-replication.md#GUC-TRACK-COMMIT-TIMESTAMP) 구성 옵션이 활성화되어 있을 때만, 그리고 활성화된 뒤에 커밋된 트랜잭션에 대해서만 유용한 데이터를 제공합니다. 커밋 타임스탬프 정보는 vacuum 중에 일상적으로 제거됩니다.

<a id="FUNCTIONS-COMMIT-TIMESTAMP"></a>**표 9.88. 커밋된 트랜잭션 정보 함수**

| 함수<br>설명 |
| --- |
| `pg_xact_commit_timestamp ( xid )` → `timestamp with time zone`<br>트랜잭션의 커밋 타임스탬프를 반환합니다. |
| `pg_xact_commit_timestamp_origin ( xid )` → `record ( timestamp timestamp with time zone, roident oid)`<br>트랜잭션의 커밋 타임스탬프와 복제 원본을 반환합니다. |
| `pg_last_committed_xact ()` → `record ( xid xid, timestamp timestamp with time zone, roident oid )`<br>가장 최근에 커밋된 트랜잭션의 트랜잭션 ID, 커밋 타임스탬프, 복제 원본을 반환합니다. |

## 9.28.10. 제어 데이터 함수 {#FUNCTIONS-INFO-CONTROLDATA}

[표 9.89](#FUNCTIONS-CONTROLDATA)에 나온 함수는 카탈로그 버전처럼 `initdb` 중에 초기화된 정보를 출력합니다. 미리 쓰기 로그와 체크포인트 처리에 관한 정보도 보여 줍니다. 이 정보는 클러스터 전체에 해당하며 특정 데이터베이스에 한정되지 않습니다. 이 함수들은 [pg_controldata](app-pgcontroldata.md) 애플리케이션과 같은 출처에서 얻은 같은 정보 대부분을 제공합니다.

<a id="FUNCTIONS-CONTROLDATA"></a>**표 9.89. 제어 데이터 함수**

| 함수<br>설명 |
| --- |
| `pg_control_checkpoint ()` → `record`<br>[표 9.90](#FUNCTIONS-PG-CONTROL-CHECKPOINT)에 나온 것처럼 현재 체크포인트 상태에 관한 정보를 반환합니다. |
| `pg_control_system ()` → `record`<br>[표 9.91](#FUNCTIONS-PG-CONTROL-SYSTEM)에 나온 것처럼 현재 제어 파일 상태에 관한 정보를 반환합니다. |
| `pg_control_init ()` → `record`<br>[표 9.92](#FUNCTIONS-PG-CONTROL-INIT)에 나온 것처럼 클러스터 초기화 상태에 관한 정보를 반환합니다. |
| `pg_control_recovery ()` → `record`<br>[표 9.93](#FUNCTIONS-PG-CONTROL-RECOVERY)에 나온 것처럼 복구 상태에 관한 정보를 반환합니다. |

<a id="FUNCTIONS-PG-CONTROL-CHECKPOINT"></a>**표 9.90. `pg_control_checkpoint` 출력 열**

| 열 이름 | 데이터 타입 |
| --- | --- |
| `checkpoint_lsn` | `pg_lsn` |
| `redo_lsn` | `pg_lsn` |
| `redo_wal_file` | `text` |
| `timeline_id` | `integer` |
| `prev_timeline_id` | `integer` |
| `full_page_writes` | `boolean` |
| `logical_decoding` | `boolean` |
| `next_xid` | `text` |
| `next_oid` | `oid` |
| `next_multixact_id` | `xid` |
| `next_multi_offset` | `bigint` |
| `oldest_xid` | `xid` |
| `oldest_xid_dbid` | `oid` |
| `oldest_active_xid` | `xid` |
| `oldest_multi_xid` | `xid` |
| `oldest_multi_dbid` | `oid` |
| `oldest_commit_ts_xid` | `xid` |
| `newest_commit_ts_xid` | `xid` |
| `checkpoint_time` | `timestamp with time zone` |

<a id="FUNCTIONS-PG-CONTROL-SYSTEM"></a>**표 9.91. `pg_control_system` 출력 열**

| 열 이름 | 데이터 타입 |
| --- | --- |
| `pg_control_version` | `integer` |
| `catalog_version_no` | `integer` |
| `system_identifier` | `bigint` |
| `pg_control_last_modified` | `timestamp with time zone` |

<a id="FUNCTIONS-PG-CONTROL-INIT"></a>**표 9.92. `pg_control_init` 출력 열**

| 열 이름 | 데이터 타입 |
| --- | --- |
| `max_data_alignment` | `integer` |
| `database_block_size` | `integer` |
| `blocks_per_segment` | `integer` |
| `wal_block_size` | `integer` |
| `bytes_per_wal_segment` | `integer` |
| `max_identifier_length` | `integer` |
| `max_index_columns` | `integer` |
| `max_toast_chunk_size` | `integer` |
| `large_object_chunk_size` | `integer` |
| `float8_pass_by_value` | `boolean` |
| `data_page_checksum_version` | `integer` |
| `default_char_signedness` | `boolean` |

<a id="FUNCTIONS-PG-CONTROL-RECOVERY"></a>**표 9.93. `pg_control_recovery` 출력 열**

| 열 이름 | 데이터 타입 |
| --- | --- |
| `min_recovery_end_lsn` | `pg_lsn` |
| `min_recovery_end_timeline` | `integer` |
| `backup_start_lsn` | `pg_lsn` |
| `backup_end_lsn` | `pg_lsn` |
| `end_of_backup_record_required` | `boolean` |

## 9.28.11. 버전 정보 함수 {#FUNCTIONS-INFO-VERSION}

[표 9.94](#FUNCTIONS-VERSION)에 나온 함수는 버전 정보를 출력합니다.

<a id="FUNCTIONS-VERSION"></a>**표 9.94. 버전 정보 함수**

| 함수<br>설명 |
| --- |
| `version ()` → `text`<br>PostgreSQL 서버의 버전을 설명하는 문자열을 반환합니다. 이 정보는 [server_version](runtime-config-preset.md#GUC-SERVER-VERSION)에서도 얻을 수 있으며, 기계가 읽을 수 있는 버전은 [server_version_num](runtime-config-preset.md#GUC-SERVER-VERSION-NUM)을 사용하세요. 소프트웨어 개발자는 텍스트 버전을 구문 분석하는 대신 (8.2부터 사용할 수 있는) `server_version_num`이나 [`PQserverVersion`](https://www.postgresql.org/docs/19/libpq-status.html#LIBPQ-PQSERVERVERSION)을 사용해야 합니다. |
| `unicode_version ()` → `text`<br>PostgreSQL이 사용하는 유니코드 버전을 나타내는 문자열을 반환합니다. |
| `icu_unicode_version ()` → `text`<br>서버가 ICU 지원을 포함하여 빌드되었으면 ICU가 사용하는 유니코드 버전을 나타내는 문자열을 반환하고, 그러지 않으면 `NULL`을 반환합니다 |

## 9.28.12. WAL 요약 정보 함수 {#FUNCTIONS-INFO-WAL-SUMMARY}

[표 9.95](#FUNCTIONS-WAL-SUMMARY)에 나온 함수는 WAL 요약의 상태에 관한 정보를 출력합니다. [summarize_wal](runtime-config-wal.md#GUC-SUMMARIZE-WAL)을 참고하세요.

<a id="FUNCTIONS-WAL-SUMMARY"></a>**표 9.95. WAL 요약 정보 함수**

| 함수<br>설명 |
| --- |
| `pg_available_wal_summaries ()` → `setof record ( tli bigint, start_lsn pg_lsn, end_lsn pg_lsn )`<br>데이터 디렉터리의 `pg_wal/summaries` 아래에 있는 WAL 요약 파일에 관한 정보를 반환합니다. WAL 요약 파일마다 한 행이 반환됩니다. 각 파일은 표시된 LSN 범위 안에서 표시된 TLI의 WAL을 요약합니다. 이 함수는 시작 LSN이 알려진 이전 백업을 기반으로 증분 백업을 수행하기에 충분한 WAL 요약이 서버에 있는지 확인하는 데 유용할 수 있습니다. |
| `pg_wal_summary_contents ( tli bigint, start_lsn pg_lsn, end_lsn pg_lsn )` → `setof record ( relfilenode oid, reltablespace oid, reldatabase oid, relforknumber smallint, relblocknumber bigint, is_limit_block boolean )`<br>TLI와 시작 및 끝 LSN으로 식별되는 단일 WAL 요약 파일의 내용에 관한 정보를 반환합니다. `is_limit_block`이 거짓인 각 행은 나머지 출력 열로 식별되는 블록이 이 파일이 요약하는 레코드 범위 안에서 하나 이상의 WAL 레코드에 의해 수정되었음을 나타냅니다. `is_limit_block`이 참인 각 행은 (a) 관련 WAL 레코드 범위 안에서 릴레이션 포크가 `relblocknumber`로 주어진 길이로 잘렸거나, (b) 관련 WAL 레코드 범위 안에서 릴레이션 포크가 생성되거나 삭제되었음을 나타냅니다. 후자의 경우 `relblocknumber`는 0입니다. |
| `pg_get_wal_summarizer_state ()` → `record ( summarized_tli bigint, summarized_lsn pg_lsn, pending_lsn pg_lsn, summarizer_pid int )`<br>WAL 요약기의 진행 상황에 관한 정보를 반환합니다. 인스턴스를 시작한 이후 WAL 요약기가 한 번도 실행되지 않았으면 `summarized_tli`와 `summarized_lsn`은 각각 `0`과 `0/00000000`입니다. 그러지 않으면 디스크에 기록된 마지막 WAL 요약 파일의 TLI와 끝 LSN입니다. WAL 요약기가 현재 실행 중이면 `pending_lsn`은 요약기가 소비한 마지막 레코드의 끝 LSN이며 항상 `summarized_lsn`보다 크거나 같아야 합니다. WAL 요약기가 실행 중이 아니면 `summarized_lsn`과 같습니다. `summarizer_pid`는 WAL 요약기 프로세스가 실행 중이면 그 PID이고, 그러지 않으면 NULL입니다.<br>특별한 예외로, WAL 요약기는 `wal_level=minimal`에서 생성된 WAL에 대해 실행되면 WAL 요약 파일을 생성하지 않습니다. 그런 요약을 증분 백업의 기반으로 사용하는 것은 안전하지 않기 때문입니다. 이 경우 위의 필드는 요약이 생성되고 있는 것처럼 계속 진행되지만 디스크에는 아무것도 기록되지 않습니다. 요약기가 `wal_level`을 `replica` 이상으로 설정한 동안 생성된 WAL에 도달하면 디스크에 요약을 기록하는 작업을 재개합니다. |
