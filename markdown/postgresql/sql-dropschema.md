<!-- 원문: https://www.postgresql.org/docs/19/sql-dropschema.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP SCHEMA {#SQL-DROPSCHEMA}

DROP SCHEMA: 스키마를 제거합니다

## 개요

```text
DROP SCHEMA [ IF EXISTS ] name [, ...] [ CASCADE | RESTRICT ]
```

## 설명

`DROP SCHEMA`는 데이터베이스에서 스키마를 제거합니다.

스키마는 소유자나 슈퍼유저만 삭제할 수 있습니다. 소유자는 스키마 안의 일부 객체를 소유하지 않더라도 스키마를(그리고 그에 따라 거기에 들어 있는 모든 객체를) 삭제할 수 있다는 점에 유의하세요.

## 매개변수

`IF EXISTS`
:   스키마가 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   스키마의 이름입니다.

`CASCADE`
:   스키마에 들어 있는 객체(테이블, 함수 등)를 자동으로 삭제하고, 다시 그 객체에 의존하는 모든 객체를 삭제합니다([5.16절](ddl-depend.md) 참고).

`RESTRICT`
:   스키마에 객체가 하나라도 들어 있으면 스키마의 삭제를 거부합니다. 이것이 기본값입니다.

## 참고

`CASCADE` 옵션을 사용하면 명령이 이름을 지정한 스키마 외에 다른 스키마에 있는 객체를 제거할 수 있습니다.

## 예제

스키마 `mystuff`와 거기에 들어 있는 모든 것을 데이터베이스에서 제거하려면 다음과 같이 합니다.

```sql
DROP SCHEMA mystuff CASCADE;
```

## 호환성

`DROP SCHEMA`는 SQL 표준을 완전히 따르지만, 표준은 명령당 스키마 하나만 삭제할 수 있게 한다는 점과 PostgreSQL 확장인 `IF EXISTS` 옵션은 예외입니다.

## 함께 보기

-   [ALTER SCHEMA](sql-alterschema.md)
-   [CREATE SCHEMA](sql-createschema.md)
