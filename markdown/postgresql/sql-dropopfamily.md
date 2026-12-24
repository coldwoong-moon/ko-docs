<!-- 원문: https://www.postgresql.org/docs/19/sql-dropopfamily.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP OPERATOR FAMILY {#SQL-DROPOPFAMILY}

DROP OPERATOR FAMILY: 연산자 패밀리를 제거합니다

## 개요

```text
DROP OPERATOR FAMILY [ IF EXISTS ] name USING index_method [ CASCADE | RESTRICT ]
```

## 설명

`DROP OPERATOR FAMILY`는 기존 연산자 패밀리를 삭제합니다. 이 명령을 실행하려면 연산자 패밀리의 소유자여야 합니다.

`DROP OPERATOR FAMILY`는 패밀리에 들어 있는 연산자 클래스도 함께 삭제하지만, 패밀리가 참조하는 연산자나 함수는 삭제하지 않습니다. 패밀리 안의 연산자 클래스에 의존하는 인덱스가 있으면 삭제를 완료하기 위해 `CASCADE`를 지정해야 합니다.

## 매개변수

`IF EXISTS`
:   연산자 패밀리가 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   기존 연산자 패밀리의 이름(선택적으로 스키마로 한정)입니다.

`index_method`
:   연산자 패밀리가 대상으로 하는 인덱스 접근 메서드의 이름입니다.

`CASCADE`
:   연산자 패밀리에 의존하는 객체를 자동으로 삭제하고, 다시 그 객체에 의존하는 모든 객체를 삭제합니다([5.16절](ddl-depend.md) 참고).

`RESTRICT`
:   의존하는 객체가 있으면 연산자 패밀리의 삭제를 거부합니다. 이것이 기본값입니다.

## 예제

B-tree 연산자 패밀리 `float_ops`를 제거하려면 다음과 같이 합니다.

```sql
DROP OPERATOR FAMILY float_ops USING btree;
```

패밀리 안의 연산자 클래스를 사용하는 기존 인덱스가 있으면 이 명령은 성공하지 않습니다. 그러한 인덱스를 연산자 패밀리와 함께 삭제하려면 `CASCADE`를 추가하세요.

## 호환성

SQL 표준에는 `DROP OPERATOR FAMILY` 문이 없습니다.

## 함께 보기

-   [ALTER OPERATOR FAMILY](sql-alteropfamily.md)
-   [CREATE OPERATOR FAMILY](sql-createopfamily.md)
-   [ALTER OPERATOR CLASS](sql-alteropclass.md)
-   [CREATE OPERATOR CLASS](sql-createopclass.md)
-   [DROP OPERATOR CLASS](sql-dropopclass.md)
