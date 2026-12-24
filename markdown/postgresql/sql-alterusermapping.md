<!-- 원문: https://www.postgresql.org/docs/19/sql-alterusermapping.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER USER MAPPING {#SQL-ALTERUSERMAPPING}

ALTER USER MAPPING: 사용자 매핑의 정의를 변경합니다

## 개요

```text
ALTER USER MAPPING FOR { user_name | USER | CURRENT_ROLE | CURRENT_USER | SESSION_USER | PUBLIC }
    SERVER server_name
    OPTIONS ( [ ADD | SET | DROP ] option ['value'] [, ... ] )
```

## 설명

`ALTER USER MAPPING`은 사용자 매핑의 정의를 변경합니다.

외부 서버의 소유자는 그 서버에 대한 모든 사용자의 사용자 매핑을 변경할 수 있습니다. 또한 서버에 대한 `USAGE` 권한을 부여받은 사용자는 자신의 사용자 이름에 대한 사용자 매핑을 변경할 수 있습니다.

## 매개변수

`user_name`
:   매핑의 사용자 이름입니다. `CURRENT_ROLE`, `CURRENT_USER`, `USER`는 현재 사용자의 이름과 일치합니다. `PUBLIC`은 시스템의 현재와 미래의 모든 사용자 이름과 일치시키는 데 사용됩니다.

`server_name`
:   사용자 매핑의 서버 이름입니다.

`OPTIONS ( [ ADD | SET | DROP ] option ['value'] [, ... ] )`
:   사용자 매핑의 옵션을 변경합니다. 새 옵션은 이전에 지정한 옵션을 재정의합니다. `ADD`, `SET`, `DROP`은 수행할 동작을 지정합니다. 작업을 명시적으로 지정하지 않으면 `ADD`로 간주합니다. 옵션 이름은 고유해야 합니다. 옵션은 서버의 외부 데이터 래퍼로도 검증합니다.

## 예제

사용자 매핑 `bob`, 서버 `foo`의 비밀번호를 변경합니다.

```sql
ALTER USER MAPPING FOR bob SERVER foo OPTIONS (SET password 'public');
```

## 호환성

`ALTER USER MAPPING`은 ISO/IEC 9075-9(SQL/MED)를 따릅니다. 미묘한 구문 문제가 하나 있습니다. 표준에서는 `FOR` 키워드를 생략합니다. `CREATE USER MAPPING`과 `DROP USER MAPPING`이 모두 비슷한 위치에 `FOR`를 사용하고, (SQL/MED의 또 다른 주요 구현인) IBM DB2도 `ALTER USER MAPPING`에 이를 요구하므로, PostgreSQL은 일관성과 상호 운용성을 위해 여기서 표준과 다르게 동작합니다.

## 함께 보기

-   [CREATE USER MAPPING](sql-createusermapping.md)
-   [DROP USER MAPPING](sql-dropusermapping.md)
