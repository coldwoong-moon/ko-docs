<!-- 원문: https://www.postgresql.org/docs/19/sql-dropusermapping.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP USER MAPPING {#SQL-DROPUSERMAPPING}

DROP USER MAPPING: 외부 서버의 사용자 매핑을 제거합니다

## 개요

```text
DROP USER MAPPING [ IF EXISTS ] FOR { user_name | USER | CURRENT_ROLE | CURRENT_USER | PUBLIC } SERVER server_name
```

## 설명

`DROP USER MAPPING`은 외부 서버에서 기존 사용자 매핑을 제거합니다.

외부 서버의 소유자는 모든 사용자에 대해 그 서버의 사용자 매핑을 삭제할 수 있습니다. 또한 사용자는 서버에 대한 `USAGE` 권한을 부여받았으면 자신의 사용자 이름에 대한 사용자 매핑을 삭제할 수 있습니다.

## 매개변수

`IF EXISTS`
:   사용자 매핑이 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`user_name`
:   매핑의 사용자 이름입니다. `CURRENT_ROLE`, `CURRENT_USER`, `USER`는 현재 사용자의 이름과 일치합니다. `PUBLIC`은 시스템의 현재와 미래의 모든 사용자 이름과 일치시키는 데 사용됩니다.

`server_name`
:   사용자 매핑의 서버 이름입니다.

## 예제

사용자 매핑 `bob`, 서버 `foo`가 존재하면 삭제하려면 다음과 같이 합니다.

```sql
DROP USER MAPPING IF EXISTS FOR bob SERVER foo;
```

## 호환성

`DROP USER MAPPING`은 ISO/IEC 9075-9(SQL/MED)를 따릅니다. `IF EXISTS` 절은 PostgreSQL 확장입니다.

## 함께 보기

-   [CREATE USER MAPPING](sql-createusermapping.md)
-   [ALTER USER MAPPING](sql-alterusermapping.md)
