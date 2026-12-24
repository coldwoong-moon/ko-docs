<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-database.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.15. `pg_database` {#CATALOG-PG-DATABASE}

`pg_database` 카탈로그는 사용할 수 있는 데이터베이스에 대한 정보를 저장합니다. 데이터베이스는 [`CREATE DATABASE`](sql-createdatabase.md) 명령으로 생성합니다. 일부 매개변수의 의미에 대한 자세한 내용은 [22장](managing-databases.md)을 참고하세요.

대부분의 시스템 카탈로그와 달리 `pg_database`는 클러스터의 모든 데이터베이스가 공유합니다. 데이터베이스마다 하나씩이 아니라 클러스터마다 `pg_database` 사본이 하나만 있습니다.

**표 52.15. `pg_database` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `datname name`<br>데이터베이스 이름 |
| `datdba oid` ([`pg_authid`](catalog-pg-authid.md).`oid` 참조)<br>데이터베이스의 소유자이며, 보통 데이터베이스를 생성한 사용자입니다 |
| `encoding int4`<br>이 데이터베이스의 문자 인코딩입니다([`pg_encoding_to_char()`](functions-info.md#PG-ENCODING-TO-CHAR)로 이 번호를 인코딩 이름으로 변환할 수 있습니다) |
| `datlocprovider char`<br>이 데이터베이스의 로케일 제공자입니다. `b` = 내장, `c` = libc, `i` = icu입니다 |
| `datistemplate bool`<br>true이면 `CREATEDB` 권한이 있는 모든 사용자가 이 데이터베이스를 복제할 수 있습니다. false이면 슈퍼유저나 데이터베이스 소유자만 복제할 수 있습니다. |
| `datallowconn bool`<br>false이면 아무도 이 데이터베이스에 연결할 수 없습니다. 이는 `template0` 데이터베이스가 변경되지 않도록 보호하는 데 사용됩니다. |
| `dathasloginevt bool`<br>이 데이터베이스에 정의된 로그인 이벤트 트리거가 있음을 나타냅니다. 이 플래그는 각 백엔드 시작 중에 `pg_event_trigger` 테이블을 추가로 조회하는 것을 피하는 데 사용됩니다. PostgreSQL이 내부적으로 사용하는 플래그이므로 수동으로 변경하거나 모니터링 목적으로 읽어서는 안 됩니다. |
| `datconnlimit int4`<br>이 데이터베이스에 대해 맺을 수 있는 동시 연결의 최대 수를 설정합니다. -1은 제한이 없음을 의미하고, -2는 데이터베이스가 유효하지 않음을 나타냅니다. |
| `datfrozenxid xid`<br>이 값 이전의 모든 트랜잭션 ID는 이 데이터베이스에서 영구("동결된") 트랜잭션 ID로 대체되었습니다. 이는 트랜잭션 ID 랩어라운드를 막거나 `pg_xact`를 축소할 수 있도록 데이터베이스를 vacuum해야 하는지 추적하는 데 사용됩니다. 테이블별 [`pg_class`](catalog-pg-class.md).`relfrozenxid` 값의 최솟값입니다. |
| `datminmxid xid`<br>이 값 이전의 모든 멀티트랜잭션 ID는 이 데이터베이스에서 트랜잭션 ID로 대체되었습니다. 이는 멀티트랜잭션 ID 랩어라운드를 막거나 `pg_multixact`를 축소할 수 있도록 데이터베이스를 vacuum해야 하는지 추적하는 데 사용됩니다. 테이블별 [`pg_class`](catalog-pg-class.md).`relminmxid` 값의 최솟값입니다. |
| `dattablespace oid` ([`pg_tablespace`](catalog-pg-tablespace.md).`oid` 참조)<br>데이터베이스의 기본 테이블스페이스입니다. 이 데이터베이스 안에서 [`pg_class`](catalog-pg-class.md).`reltablespace`가 0인 모든 테이블은 이 테이블스페이스에 저장됩니다. 특히 공유되지 않는 모든 시스템 카탈로그가 여기에 있습니다. |
| `datcollate text`<br>이 데이터베이스의 LC_COLLATE입니다 |
| `datctype text`<br>이 데이터베이스의 LC_CTYPE입니다 |
| `datlocale text`<br>이 데이터베이스의 콜레이션 제공자 로케일 이름입니다. 제공자가 `libc`이면 `datlocale`은 `NULL`이고 대신 `datcollate`와 `datctype`을 사용합니다. |
| `daticurules text`<br>이 데이터베이스의 ICU 콜레이션 규칙입니다 |
| `datcollversion text`<br>콜레이션의 제공자별 버전입니다. 데이터베이스를 생성할 때 기록되며, 데이터 손상으로 이어질 수 있는 콜레이션 정의의 변경을 감지하기 위해 사용할 때 검사됩니다. |
| `datacl aclitem[]`<br>접근 권한입니다. 자세한 내용은 [5.9절](ddl-priv.md)을 참고하세요 |
