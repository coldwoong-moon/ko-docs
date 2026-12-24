<!-- 원문: https://www.postgresql.org/docs/19/sql-droptablespace.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP TABLESPACE {#SQL-DROPTABLESPACE}

DROP TABLESPACE: 테이블스페이스를 제거합니다

## 개요

```text
DROP TABLESPACE [ IF EXISTS ] name
```

## 설명

`DROP TABLESPACE`는 시스템에서 테이블스페이스를 제거합니다.

테이블스페이스는 소유자나 슈퍼유저만 삭제할 수 있습니다. 테이블스페이스를 삭제하려면 먼저 모든 데이터베이스 객체가 비워져 있어야 합니다. 현재 데이터베이스의 어떤 객체도 테이블스페이스를 사용하고 있지 않더라도 다른 데이터베이스의 객체가 여전히 테이블스페이스에 있을 수 있습니다. 또한 활성 세션의 [temp_tablespaces](runtime-config-client.md#GUC-TEMP-TABLESPACES) 설정에 테이블스페이스가 나열되어 있으면, 테이블스페이스에 있는 임시 파일 때문에 `DROP`이 실패할 수 있습니다.

## 매개변수

`IF EXISTS`
:   테이블스페이스가 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   테이블스페이스의 이름입니다.

## 참고

`DROP TABLESPACE`는 트랜잭션 블록 안에서 실행할 수 없습니다.

## 예제

시스템에서 테이블스페이스 `mystuff`를 제거하려면 다음과 같이 합니다.

```sql
DROP TABLESPACE mystuff;
```

## 호환성

`DROP TABLESPACE`는 PostgreSQL 확장입니다.

## 함께 보기

-   [CREATE TABLESPACE](sql-createtablespace.md)
-   [ALTER TABLESPACE](sql-altertablespace.md)
