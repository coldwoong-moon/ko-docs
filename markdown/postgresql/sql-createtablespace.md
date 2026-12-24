<!-- 원문: https://www.postgresql.org/docs/19/sql-createtablespace.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE TABLESPACE {#SQL-CREATETABLESPACE}

CREATE TABLESPACE: 새 테이블스페이스를 정의합니다

## 개요

```text
CREATE TABLESPACE tablespace_name
    [ OWNER { new_owner | CURRENT_ROLE | CURRENT_USER | SESSION_USER } ]
    LOCATION 'directory'
    [ WITH ( tablespace_option = value [, ... ] ) ]
```

## 설명

`CREATE TABLESPACE`는 새로운 클러스터 전체 테이블스페이스를 등록합니다. 테이블스페이스 이름은 데이터베이스 클러스터에 있는 기존 테이블스페이스의 이름과 달라야 합니다.

테이블스페이스를 사용하면 슈퍼유저가 데이터베이스 객체(예: 테이블과 인덱스)가 들어 있는 데이터 파일을 둘 수 있는 파일 시스템의 대체 위치를 정의할 수 있습니다.

적절한 권한이 있는 사용자는 `CREATE DATABASE`, `CREATE TABLE`, `CREATE INDEX`, `ADD CONSTRAINT`에 `tablespace_name`을 전달하여 이러한 객체의 데이터 파일을 지정한 테이블스페이스 안에 저장할 수 있습니다.

!!! warning "Warning"

    테이블스페이스는 정의된 클러스터와 독립적으로 사용할 수 없습니다. [22.6절](manage-ag-tablespaces.md)을 참고하세요.

## 매개변수

`tablespace_name`
:   만들 테이블스페이스의 이름입니다. `pg_`로 시작하는 이름은 시스템 테이블스페이스용으로 예약되어 있으므로 이름은 `pg_`로 시작할 수 없습니다.

`user_name`
:   테이블스페이스를 소유할 사용자의 이름입니다. 생략하면 기본값은 명령을 실행하는 사용자입니다. 슈퍼유저만 테이블스페이스를 만들 수 있지만, 테이블스페이스의 소유권을 슈퍼유저가 아닌 사용자에게 할당할 수 있습니다.

`directory`
:   테이블스페이스에 사용할 디렉터리입니다. 디렉터리는 존재해야 하고(`CREATE TABLESPACE`가 만들지 않습니다), 비어 있어야 하며, PostgreSQL 시스템 사용자가 소유해야 합니다. 디렉터리는 절대 경로 이름으로 지정해야 합니다.

`tablespace_option`
:   설정하거나 재설정할 테이블스페이스 매개변수입니다. 현재 사용할 수 있는 매개변수는 `seq_page_cost`, `random_page_cost`, `effective_io_concurrency`, `maintenance_io_concurrency`뿐입니다. 특정 테이블스페이스에 이 값들을 설정하면, 같은 이름의 구성 매개변수([seq_page_cost](runtime-config-query.md#GUC-SEQ-PAGE-COST), [random_page_cost](runtime-config-query.md#GUC-RANDOM-PAGE-COST), [effective_io_concurrency](runtime-config-resource.md#GUC-EFFECTIVE-IO-CONCURRENCY), [maintenance_io_concurrency](runtime-config-resource.md#GUC-MAINTENANCE-IO-CONCURRENCY) 참고)로 정해지는, 그 테이블스페이스의 테이블에서 페이지를 읽는 비용에 대한 플래너의 평소 추정과 동시에 실행하는 I/O의 수를 재정의합니다. 이는 한 테이블스페이스가 나머지 I/O 하위 시스템보다 빠르거나 느린 디스크에 있는 경우에 유용할 수 있습니다.

## 참고

`CREATE TABLESPACE`는 트랜잭션 블록 안에서 실행할 수 없습니다.

## 예제

파일 시스템 위치 `/data/dbs`에 테이블스페이스 `dbspace`를 만들려면, 먼저 운영 체제 기능을 사용하여 디렉터리를 만들고 올바른 소유권을 설정합니다.

```text
mkdir /data/dbs
chown postgres:postgres /data/dbs
```

그런 다음 PostgreSQL 안에서 테이블스페이스 생성 명령을 실행합니다.

```sql
CREATE TABLESPACE dbspace LOCATION '/data/dbs';
```

다른 데이터베이스 사용자가 소유하는 테이블스페이스를 만들려면 다음과 같은 명령을 사용합니다.

```sql
CREATE TABLESPACE indexspace OWNER genevieve LOCATION '/data/indexes';
```

## 호환성

`CREATE TABLESPACE`는 PostgreSQL 확장입니다.

## 함께 보기

-   [CREATE DATABASE](sql-createdatabase.md)
-   [CREATE TABLE](sql-createtable.md)
-   [CREATE INDEX](sql-createindex.md)
-   [DROP TABLESPACE](sql-droptablespace.md)
-   [ALTER TABLESPACE](sql-altertablespace.md)
