<!-- 원문: https://www.postgresql.org/docs/19/sql-createserver.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE SERVER {#SQL-CREATESERVER}

CREATE SERVER: 새 외부 서버를 정의합니다

## 개요

```text
CREATE SERVER [ IF NOT EXISTS ] server_name [ TYPE 'server_type' ] [ VERSION 'server_version' ]
    FOREIGN DATA WRAPPER fdw_name
    [ OPTIONS ( option 'value' [, ... ] ) ]
```

## 설명

`CREATE SERVER`는 새 외부 서버를 정의합니다. 서버를 정의한 사용자가 그 소유자가 됩니다.

외부 서버는 일반적으로 외부 데이터 래퍼가 외부 데이터 자원에 접근하는 데 사용하는 연결 정보를 캡슐화합니다. 사용자별 추가 연결 정보는 사용자 매핑을 통해 지정할 수 있습니다.

외부 데이터 래퍼 `fdw_name`이 `CONNECTION` 절로 지정되어 있으면 [CREATE SUBSCRIPTION](sql-createsubscription.md)이 이 외부 서버를 연결 정보로 사용할 수 있습니다.

서버 이름은 데이터베이스 안에서 고유해야 합니다.

서버를 만들려면 사용하는 외부 데이터 래퍼에 대한 `USAGE` 권한이 필요합니다.

## 매개변수

`IF NOT EXISTS`
:   같은 이름의 서버가 이미 존재하더라도 오류를 발생시키지 않습니다. 이 경우 알림이 표시됩니다. 기존 서버가 새로 만들어졌을 서버와 비슷하다는 보장은 없다는 점에 유의하세요.

`server_name`
:   만들 외부 서버의 이름입니다.

`server_type`
:   선택적 서버 유형으로, 외부 데이터 래퍼에 유용할 수 있습니다.

`server_version`
:   선택적 서버 버전으로, 외부 데이터 래퍼에 유용할 수 있습니다.

`fdw_name`
:   서버를 관리하는 외부 데이터 래퍼의 이름입니다.

`OPTIONS ( option 'value' [, ... ] )`
:   이 절은 서버의 옵션을 지정합니다. 옵션은 일반적으로 서버의 연결 세부 정보를 정의하지만, 실제 이름과 값은 서버의 외부 데이터 래퍼에 따라 다릅니다.

## 참고

[dblink](https://www.postgresql.org/docs/19/dblink.html) 모듈을 사용할 때 외부 서버의 이름을 [dblink_connect](https://www.postgresql.org/docs/19/contrib-dblink-connect.html) 함수의 인수로 사용하여 연결 매개변수를 나타낼 수 있습니다. 이런 방식으로 사용하려면 외부 서버에 대한 `USAGE` 권한이 있어야 합니다.

외부 서버가 정렬 푸시다운을 지원하면 로컬 서버와 정렬 순서가 같아야 합니다.

## 예제

외부 데이터 래퍼 `postgres_fdw`를 사용하는 서버 `myserver`를 만듭니다.

```sql
CREATE SERVER myserver FOREIGN DATA WRAPPER postgres_fdw OPTIONS (host 'foo', dbname 'foodb', port '5432');
```

자세한 내용은 [postgres_fdw](postgres-fdw.md)를 참고하세요.

## 호환성

`CREATE SERVER`는 ISO/IEC 9075-9(SQL/MED)를 따릅니다.

## 함께 보기

-   [ALTER SERVER](sql-alterserver.md)
-   [DROP SERVER](sql-dropserver.md)
-   [CREATE FOREIGN DATA WRAPPER](sql-createforeigndatawrapper.md)
-   [CREATE FOREIGN TABLE](sql-createforeigntable.md)
-   [CREATE USER MAPPING](sql-createusermapping.md)
