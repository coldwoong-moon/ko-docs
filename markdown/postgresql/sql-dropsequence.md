<!-- 원문: https://www.postgresql.org/docs/19/sql-dropsequence.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP SEQUENCE {#SQL-DROPSEQUENCE}

DROP SEQUENCE: 시퀀스를 제거합니다

## 개요

```text
DROP SEQUENCE [ IF EXISTS ] name [, ...] [ CASCADE | RESTRICT ]
```

## 설명

`DROP SEQUENCE`는 시퀀스 번호 생성기를 제거합니다. 시퀀스는 소유자나 슈퍼유저만 삭제할 수 있습니다.

## 매개변수

`IF EXISTS`
:   시퀀스가 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   시퀀스의 이름(선택적으로 스키마로 한정)입니다.

`CASCADE`
:   시퀀스에 의존하는 객체를 자동으로 삭제하고, 다시 그 객체에 의존하는 모든 객체를 삭제합니다([5.16절](ddl-depend.md) 참고).

`RESTRICT`
:   의존하는 객체가 있으면 시퀀스의 삭제를 거부합니다. 이것이 기본값입니다.

## 예제

시퀀스 `serial`을 제거하려면 다음과 같이 합니다.

```sql
DROP SEQUENCE serial;
```

## 호환성

`DROP SEQUENCE`는 SQL 표준을 따르지만, 표준은 명령당 시퀀스 하나만 삭제할 수 있게 한다는 점과 PostgreSQL 확장인 `IF EXISTS` 옵션은 예외입니다.

## 함께 보기

-   [CREATE SEQUENCE](sql-createsequence.md)
-   [ALTER SEQUENCE](sql-altersequence.md)
