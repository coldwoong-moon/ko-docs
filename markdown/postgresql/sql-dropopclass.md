<!-- 원문: https://www.postgresql.org/docs/19/sql-dropopclass.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP OPERATOR CLASS {#SQL-DROPOPCLASS}

DROP OPERATOR CLASS: 연산자 클래스를 제거합니다

## 개요

```text
DROP OPERATOR CLASS [ IF EXISTS ] name USING index_method [ CASCADE | RESTRICT ]
```

## 설명

`DROP OPERATOR CLASS`는 기존 연산자 클래스를 삭제합니다. 이 명령을 실행하려면 연산자 클래스의 소유자여야 합니다.

`DROP OPERATOR CLASS`는 클래스가 참조하는 연산자나 함수를 삭제하지 않습니다. 연산자 클래스에 의존하는 인덱스가 있으면 삭제를 완료하기 위해 `CASCADE`를 지정해야 합니다.

## 매개변수

`IF EXISTS`
:   연산자 클래스가 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   기존 연산자 클래스의 이름(선택적으로 스키마로 한정)입니다.

`index_method`
:   연산자 클래스가 대상으로 하는 인덱스 접근 메서드의 이름입니다.

`CASCADE`
:   연산자 클래스에 의존하는 객체(예: 인덱스)를 자동으로 삭제하고, 다시 그 객체에 의존하는 모든 객체를 삭제합니다([5.16절](ddl-depend.md) 참고).

`RESTRICT`
:   의존하는 객체가 있으면 연산자 클래스의 삭제를 거부합니다. 이것이 기본값입니다.

## 참고

`DROP OPERATOR CLASS`는 클래스가 들어 있는 연산자 패밀리에 다른 것이 아무것도 남아 있지 않더라도(특히 `CREATE OPERATOR CLASS`가 패밀리를 암시적으로 만든 경우) 그 패밀리를 삭제하지 않습니다. 빈 연산자 패밀리는 해롭지 않지만, 깔끔하게 정리하기 위해 `DROP OPERATOR FAMILY`로 패밀리를 제거하고 싶을 수 있습니다. 또는 처음부터 `DROP OPERATOR FAMILY`를 사용하는 것이 더 좋을 수도 있습니다.

## 예제

B-tree 연산자 클래스 `widget_ops`를 제거하려면 다음과 같이 합니다.

```sql
DROP OPERATOR CLASS widget_ops USING btree;
```

연산자 클래스를 사용하는 기존 인덱스가 있으면 이 명령은 성공하지 않습니다. 그러한 인덱스를 연산자 클래스와 함께 삭제하려면 `CASCADE`를 추가하세요.

## 호환성

SQL 표준에는 `DROP OPERATOR CLASS` 문이 없습니다.

## 함께 보기

-   [ALTER OPERATOR CLASS](sql-alteropclass.md)
-   [CREATE OPERATOR CLASS](sql-createopclass.md)
-   [DROP OPERATOR FAMILY](sql-dropopfamily.md)
