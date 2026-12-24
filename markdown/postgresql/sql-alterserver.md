<!-- 원문: https://www.postgresql.org/docs/19/sql-alterserver.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER SERVER {#SQL-ALTERSERVER}

ALTER SERVER: 외부 서버의 정의를 변경합니다

## 개요

```text
ALTER SERVER name [ VERSION 'new_version' ]
    [ OPTIONS ( [ ADD | SET | DROP ] option ['value'] [, ... ] ) ]
ALTER SERVER name OWNER TO { new_owner | CURRENT_ROLE | CURRENT_USER | SESSION_USER }
ALTER SERVER name RENAME TO new_name
```

## 설명

`ALTER SERVER`는 외부 서버의 정의를 변경합니다. 첫 번째 형식은 서버 버전 문자열이나 서버의 일반 옵션을 변경합니다(절이 적어도 하나 필요합니다). 두 번째 형식은 서버의 소유자를 변경합니다.

서버를 변경하려면 서버의 소유자여야 합니다. 또한 소유자를 변경하려면 새 소유 역할로 `SET ROLE`을 할 수 있어야 하며, 서버의 외부 데이터 래퍼에 대한 `USAGE` 권한을 가지고 있어야 합니다. (슈퍼유저는 이 모든 기준을 자동으로 충족한다는 점에 유의하세요.)

## 매개변수

`name`
:   기존 서버의 이름입니다.

`new_version`
:   새 서버 버전입니다.

`OPTIONS ( [ ADD | SET | DROP ] option ['value'] [, ... ] )`
:   서버의 옵션을 변경합니다. `ADD`, `SET`, `DROP`은 수행할 동작을 지정합니다. 작업을 명시적으로 지정하지 않으면 `ADD`로 간주합니다. 옵션 이름은 고유해야 합니다. 이름과 값은 서버의 외부 데이터 래퍼 라이브러리로도 검증합니다.

`new_owner`
:   외부 서버의 새 소유자의 사용자 이름입니다.

`new_name`
:   외부 서버의 새 이름입니다.

## 예제

서버 `foo`를 변경하여 연결 옵션을 추가합니다.

```sql
ALTER SERVER foo OPTIONS (host 'foo', dbname 'foodb');
```

서버 `foo`를 변경하여 버전을 변경하고 `host` 옵션을 변경합니다.

```sql
ALTER SERVER foo VERSION '8.4' OPTIONS (SET host 'baz');
```

## 호환성

`ALTER SERVER`는 ISO/IEC 9075-9(SQL/MED)를 따릅니다. `OWNER TO`와 `RENAME` 형식은 PostgreSQL 확장입니다.

## 함께 보기

-   [CREATE SERVER](sql-createserver.md)
-   [DROP SERVER](sql-dropserver.md)
