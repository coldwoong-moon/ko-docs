<!-- 원문: https://www.postgresql.org/docs/19/sql-dropstatistics.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP STATISTICS {#SQL-DROPSTATISTICS}

DROP STATISTICS: 확장 통계를 제거합니다

## 개요

```text
DROP STATISTICS [ IF EXISTS ] name [, ...] [ CASCADE | RESTRICT ]
```

## 설명

`DROP STATISTICS`는 데이터베이스에서 통계 객체를 제거합니다. 통계 객체의 소유자, 스키마 소유자, 슈퍼유저만 통계 객체를 삭제할 수 있습니다.

## 매개변수

`IF EXISTS`
:   통계 객체가 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   삭제할 통계 객체의 이름(선택적으로 스키마로 한정)입니다.

`CASCADE`
`RESTRICT`
:   통계에 대한 의존성은 없으므로 이 키워드들은 아무런 효과가 없습니다.

## 예제

서로 다른 스키마에 있는 두 통계 객체를, 존재하지 않더라도 실패하지 않고 파괴하려면 다음과 같이 합니다.

```sql
DROP STATISTICS IF EXISTS
    accounting.users_uid_creation,
    public.grants_user_role;
```

## 호환성

SQL 표준에는 `DROP STATISTICS` 명령이 없습니다.

## 함께 보기

-   [ALTER STATISTICS](sql-alterstatistics.md)
-   [CREATE STATISTICS](sql-createstatistics.md)
