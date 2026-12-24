<!-- 원문: https://www.postgresql.org/docs/19/sql-dropindex.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP INDEX {#SQL-DROPINDEX}

DROP INDEX: 인덱스를 제거합니다

## 개요

```text
DROP INDEX [ CONCURRENTLY ] [ IF EXISTS ] name [, ...] [ CASCADE | RESTRICT ]
```

## 설명

`DROP INDEX`는 데이터베이스 시스템에서 기존 인덱스를 삭제합니다. 이 명령을 실행하려면 인덱스의 소유자여야 합니다.

## 매개변수

`CONCURRENTLY`
:   인덱스의 테이블에 대한 동시 select, insert, update, delete를 차단하지 않고 인덱스를 삭제합니다. 일반적인 `DROP INDEX`는 테이블에 대한 `ACCESS EXCLUSIVE` 잠금을 획득하여, 인덱스 삭제를 완료할 수 있을 때까지 다른 접근을 차단합니다. 이 옵션을 사용하면 명령은 대신 충돌하는 트랜잭션이 완료될 때까지 기다립니다.

    이 옵션을 사용할 때 알아야 할 몇 가지 주의 사항이 있습니다. 인덱스 이름을 하나만 지정할 수 있으며 `CASCADE` 옵션은 지원되지 않습니다. (따라서 `UNIQUE`나 `PRIMARY KEY` 제약 조건을 지원하는 인덱스는 이 방법으로 삭제할 수 없습니다.) 또한 일반적인 `DROP INDEX` 명령은 트랜잭션 블록 안에서 수행할 수 있지만 `DROP INDEX CONCURRENTLY`는 그렇게 할 수 없습니다. 마지막으로, 파티션된 테이블의 인덱스는 이 옵션을 사용하여 삭제할 수 없습니다.

    임시 테이블의 경우 다른 세션이 접근할 수 없고 비동시 인덱스 삭제가 더 저렴하므로, `DROP INDEX`는 항상 비동시적으로 수행됩니다.

`IF EXISTS`
:   인덱스가 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   제거할 인덱스의 이름(선택적으로 스키마로 한정)입니다.

`CASCADE`
:   인덱스에 의존하는 객체를 자동으로 삭제하고, 다시 그 객체에 의존하는 모든 객체를 삭제합니다([5.16절](ddl-depend.md) 참고).

`RESTRICT`
:   의존하는 객체가 있으면 인덱스의 삭제를 거부합니다. 이것이 기본값입니다.

## 예제

다음 명령은 인덱스 `title_idx`를 제거합니다.

```sql
DROP INDEX title_idx;
```

## 호환성

`DROP INDEX`는 PostgreSQL 언어 확장입니다. SQL 표준에는 인덱스에 관한 규정이 없습니다.

## 함께 보기

-   [CREATE INDEX](sql-createindex.md)
