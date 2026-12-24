<!-- 원문: https://www.postgresql.org/docs/19/sql-droppolicy.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP POLICY {#SQL-DROPPOLICY}

DROP POLICY: 테이블에서 행 수준 보안 정책을 제거합니다

## 개요

```text
DROP POLICY [ IF EXISTS ] name ON table_name [ CASCADE | RESTRICT ]
```

## 설명

`DROP POLICY`는 테이블에서 지정한 정책을 제거합니다. 테이블의 마지막 정책을 제거했는데 `ALTER TABLE`을 통해 테이블의 행 수준 보안이 여전히 활성화되어 있으면, 기본 거부 정책이 사용된다는 점에 유의하세요. 테이블에 정책이 존재하는지와 관계없이 `ALTER TABLE ... DISABLE ROW LEVEL SECURITY`를 사용하여 테이블의 행 수준 보안을 비활성화할 수 있습니다.

## 매개변수

`IF EXISTS`
:   정책이 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   삭제할 정책의 이름입니다.

`table_name`
:   정책이 있는 테이블의 이름(선택적으로 스키마로 한정)입니다.

`CASCADE`
`RESTRICT`
:   정책에 대한 의존성은 없으므로 이 키워드들은 아무런 효과가 없습니다.

## 예제

`my_table`이라는 이름의 테이블에서 `p1`이라는 정책을 삭제하려면 다음과 같이 합니다.

```sql
DROP POLICY p1 ON my_table;
```

## 호환성

`DROP POLICY`는 PostgreSQL 확장입니다.

## 함께 보기

-   [CREATE POLICY](sql-createpolicy.md)
-   [ALTER POLICY](sql-alterpolicy.md)
