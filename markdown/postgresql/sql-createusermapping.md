<!-- 원문: https://www.postgresql.org/docs/19/sql-createusermapping.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE USER MAPPING {#SQL-CREATEUSERMAPPING}

CREATE USER MAPPING: 사용자와 외부 서버의 새 매핑을 정의합니다

## 개요

```text
CREATE USER MAPPING [ IF NOT EXISTS ] FOR { user_name | USER | CURRENT_ROLE | CURRENT_USER | PUBLIC }
    SERVER server_name
    [ OPTIONS ( option 'value' [ , ... ] ) ]
```

## 설명

`CREATE USER MAPPING`은 사용자와 외부 서버의 매핑을 정의합니다. 사용자 매핑은 일반적으로 외부 데이터 래퍼가 외부 서버에 캡슐화된 정보와 함께 외부 데이터 자원에 접근하는 데 사용하는 연결 정보를 캡슐화합니다.

외부 서버의 소유자는 그 서버에 대한 모든 사용자의 사용자 매핑을 만들 수 있습니다. 또한 서버에 대한 `USAGE` 권한을 부여받은 사용자는 자신의 사용자 이름에 대한 사용자 매핑을 만들 수 있습니다.

## 매개변수

`IF NOT EXISTS`
:   주어진 외부 서버에 대한 주어진 사용자의 매핑이 이미 존재하더라도 오류를 발생시키지 않습니다. 이 경우 알림이 표시됩니다. 기존 사용자 매핑이 새로 만들어졌을 매핑과 비슷하다는 보장은 없다는 점에 유의하세요.

`user_name`
:   외부 서버에 매핑되는 기존 사용자의 이름입니다. `CURRENT_ROLE`, `CURRENT_USER`, `USER`는 현재 사용자의 이름과 일치합니다. `PUBLIC`을 지정하면 사용자별 매핑을 적용할 수 없을 때 사용되는 이른바 공용 매핑이 만들어집니다.

`server_name`
:   사용자 매핑을 만들 기존 서버의 이름입니다.

`OPTIONS ( option 'value' [, ... ] )`
:   이 절은 사용자 매핑의 옵션을 지정합니다. 옵션은 일반적으로 매핑의 실제 사용자 이름과 비밀번호를 정의합니다. 옵션 이름은 고유해야 합니다. 허용되는 옵션 이름과 값은 서버의 외부 데이터 래퍼에 따라 다릅니다.

## 예제

사용자 `bob`, 서버 `foo`에 대한 사용자 매핑을 만듭니다.

```sql
CREATE USER MAPPING FOR bob SERVER foo OPTIONS (user 'bob', password 'secret');
```

## 호환성

`CREATE USER MAPPING`은 ISO/IEC 9075-9(SQL/MED)를 따릅니다.

## 함께 보기

-   [ALTER USER MAPPING](sql-alterusermapping.md)
-   [DROP USER MAPPING](sql-dropusermapping.md)
-   [CREATE FOREIGN DATA WRAPPER](sql-createforeigndatawrapper.md)
-   [CREATE SERVER](sql-createserver.md)
