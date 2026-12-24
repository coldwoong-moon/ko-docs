<!-- 원문: https://www.postgresql.org/docs/19/sql-dropserver.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP SERVER {#SQL-DROPSERVER}

DROP SERVER: 외부 서버 디스크립터를 제거합니다

## 개요

```text
DROP SERVER [ IF EXISTS ] name [, ...] [ CASCADE | RESTRICT ]
```

## 설명

`DROP SERVER`는 기존 외부 서버 디스크립터를 제거합니다. 이 명령을 실행하려면 현재 사용자가 서버의 소유자여야 합니다.

## 매개변수

`IF EXISTS`
:   서버가 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   기존 서버의 이름입니다.

`CASCADE`
:   서버에 의존하는 객체(예: 사용자 매핑)를 자동으로 삭제하고, 다시 그 객체에 의존하는 모든 객체를 삭제합니다([5.16절](ddl-depend.md) 참고). 하지만 서버를 사용하는 구독은 결코 자동으로 삭제되지 않습니다. 서버를 삭제하기 전에 [`DROP SUBSCRIPTION`](sql-dropsubscription.md)으로 구독을 삭제해야 합니다.

`RESTRICT`
:   의존하는 객체가 있으면 서버의 삭제를 거부합니다. 이것이 기본값입니다.

## 예제

서버 `foo`가 존재하면 삭제하려면 다음과 같이 합니다.

```sql
DROP SERVER IF EXISTS foo;
```

## 호환성

`DROP SERVER`는 ISO/IEC 9075-9(SQL/MED)를 따릅니다. `IF EXISTS` 절은 PostgreSQL 확장입니다.

## 함께 보기

-   [CREATE SERVER](sql-createserver.md)
-   [ALTER SERVER](sql-alterserver.md)
