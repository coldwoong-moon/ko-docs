<!-- 원문: https://www.postgresql.org/docs/19/sql-altertablespace.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER TABLESPACE {#SQL-ALTERTABLESPACE}

ALTER TABLESPACE: 테이블스페이스의 정의를 변경합니다

## 개요

```text
ALTER TABLESPACE name RENAME TO new_name
ALTER TABLESPACE name OWNER TO { new_owner | CURRENT_ROLE | CURRENT_USER | SESSION_USER }
ALTER TABLESPACE name SET ( tablespace_option = value [, ... ] )
ALTER TABLESPACE name RESET ( tablespace_option [, ... ] )
```

## 설명

`ALTER TABLESPACE`를 사용하여 테이블스페이스의 정의를 변경할 수 있습니다.

테이블스페이스의 정의를 변경하려면 테이블스페이스를 소유해야 합니다. 소유자를 변경하려면 새 소유 역할로 `SET ROLE`도 할 수 있어야 합니다. (슈퍼유저는 이러한 권한을 자동으로 가진다는 점에 유의하세요.)

## 매개변수

`name`
:   기존 테이블스페이스의 이름입니다.

`new_name`
:   테이블스페이스의 새 이름입니다. 새 이름은 `pg_`로 시작할 수 없습니다. 그러한 이름은 시스템 테이블스페이스용으로 예약되어 있기 때문입니다.

`new_owner`
:   테이블스페이스의 새 소유자입니다.

`tablespace_option`
:   설정하거나 재설정할 테이블스페이스 매개변수입니다. 현재 사용할 수 있는 매개변수는 `seq_page_cost`, `random_page_cost`, `effective_io_concurrency`, `maintenance_io_concurrency`뿐입니다. 특정 테이블스페이스에 이 값들을 설정하면, 같은 이름의 구성 매개변수([seq_page_cost](runtime-config-query.md#GUC-SEQ-PAGE-COST), [random_page_cost](runtime-config-query.md#GUC-RANDOM-PAGE-COST), [effective_io_concurrency](runtime-config-resource.md#GUC-EFFECTIVE-IO-CONCURRENCY), [maintenance_io_concurrency](runtime-config-resource.md#GUC-MAINTENANCE-IO-CONCURRENCY) 참고)로 정해지는, 그 테이블스페이스의 테이블에서 페이지를 읽는 비용에 대한 플래너의 평소 추정과 동시에 실행하는 I/O의 수를 재정의합니다. 이는 한 테이블스페이스가 나머지 I/O 하위 시스템보다 빠르거나 느린 디스크에 있는 경우에 유용할 수 있습니다.

## 예제

테이블스페이스 `index_space`의 이름을 `fast_raid`로 바꾸려면 다음과 같이 합니다.

```sql
ALTER TABLESPACE index_space RENAME TO fast_raid;
```

테이블스페이스 `index_space`의 소유자를 변경하려면 다음과 같이 합니다.

```sql
ALTER TABLESPACE index_space OWNER TO mary;
```

## 호환성

SQL 표준에는 `ALTER TABLESPACE` 문이 없습니다.

## 함께 보기

-   [CREATE TABLESPACE](sql-createtablespace.md)
-   [DROP TABLESPACE](sql-droptablespace.md)
