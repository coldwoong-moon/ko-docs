<!-- 원문: https://www.postgresql.org/docs/19/sql-droptype.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP TYPE {#SQL-DROPTYPE}

DROP TYPE: 데이터 타입을 제거합니다

## 개요

```text
DROP TYPE [ IF EXISTS ] name [, ...] [ CASCADE | RESTRICT ]
```

## 설명

`DROP TYPE`은 사용자 정의 데이터 타입을 제거합니다. 타입의 소유자만 타입을 제거할 수 있습니다.

## 매개변수

`IF EXISTS`
:   타입이 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   제거할 데이터 타입의 이름(선택적으로 스키마로 한정)입니다.

`CASCADE`
:   타입에 의존하는 객체(예: 테이블 열, 함수, 연산자)를 자동으로 삭제하고, 다시 그 객체에 의존하는 모든 객체를 삭제합니다([5.16절](ddl-depend.md) 참고).

`RESTRICT`
:   의존하는 객체가 있으면 타입의 삭제를 거부합니다. 이것이 기본값입니다.

## 예제 {#SQL-DROPTYPE-EXAMPLES}

데이터 타입 `box`를 제거하려면 다음과 같이 합니다.

```sql
DROP TYPE box;
```

## 호환성 {#SQL-DROPTYPE-COMPATIBILITY}

이 명령은 PostgreSQL 확장인 `IF EXISTS` 옵션을 제외하면 SQL 표준의 해당 명령과 비슷합니다. 하지만 PostgreSQL의 `CREATE TYPE` 명령과 데이터 타입 확장 메커니즘의 상당 부분은 SQL 표준과 다르다는 점에 유의하세요.

## 함께 보기 {#SQL-DROPTYPE-SEE-ALSO}

-   [ALTER TYPE](sql-altertype.md)
-   [CREATE TYPE](sql-createtype.md)
