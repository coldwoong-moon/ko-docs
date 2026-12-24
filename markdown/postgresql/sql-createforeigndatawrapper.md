<!-- 원문: https://www.postgresql.org/docs/19/sql-createforeigndatawrapper.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE FOREIGN DATA WRAPPER {#SQL-CREATEFOREIGNDATAWRAPPER}

CREATE FOREIGN DATA WRAPPER: 새 외부 데이터 래퍼를 정의합니다

## 개요

```text
CREATE FOREIGN DATA WRAPPER name
    [ HANDLER handler_function | NO HANDLER ]
    [ VALIDATOR validator_function | NO VALIDATOR ]
    [ CONNECTION connection_function | NO CONNECTION ]
    [ OPTIONS ( option 'value' [, ... ] ) ]
```

## 설명

`CREATE FOREIGN DATA WRAPPER`는 새 외부 데이터 래퍼를 만듭니다. 외부 데이터 래퍼를 정의한 사용자가 그 소유자가 됩니다.

외부 데이터 래퍼 이름은 데이터베이스 안에서 고유해야 합니다.

슈퍼유저만 외부 데이터 래퍼를 만들 수 있습니다.

## 매개변수

`name`
:   만들 외부 데이터 래퍼의 이름입니다.

`HANDLER handler_function`
:   `handler_function`은 외부 테이블의 실행 함수를 가져오기 위해 호출할, 이전에 등록된 함수의 이름입니다. 핸들러 함수는 인수를 받지 않아야 하며 반환 타입은 `fdw_handler`여야 합니다.

    핸들러 함수가 없는 외부 데이터 래퍼를 만들 수도 있지만, 그러한 래퍼를 사용하는 외부 테이블은 선언만 할 수 있고 접근할 수는 없습니다.

`VALIDATOR validator_function`
:   `validator_function`은 외부 데이터 래퍼에 지정한 일반 옵션과, 외부 데이터 래퍼를 사용하는 외부 서버, 사용자 매핑, 외부 테이블의 옵션을 검사하기 위해 호출할, 이전에 등록된 함수의 이름입니다. 검증기 함수를 지정하지 않거나 `NO VALIDATOR`를 지정하면 만들 때 옵션을 검사하지 않습니다. (외부 데이터 래퍼는 구현에 따라 런타임에 유효하지 않은 옵션 지정을 무시하거나 거부할 수 있습니다.) 검증기 함수는 두 개의 인수를 받아야 합니다. 하나는 시스템 카탈로그에 저장된 옵션의 배열이 들어가는 `text[]` 타입이고, 다른 하나는 옵션이 들어 있는 시스템 카탈로그의 OID가 되는 `oid` 타입입니다. 반환 타입은 무시됩니다. 함수는 `ereport(ERROR)` 함수를 사용하여 유효하지 않은 옵션을 보고해야 합니다.

`CONNECTION connection_function`
:   `connection_function`은 외부 서버가 [CREATE SUBSCRIPTION](sql-createsubscription.md)의 일부로 사용될 때 postgres 연결 문자열을 생성하기 위해 호출할, 이전에 등록된 함수의 이름입니다. 연결 함수를 지정하지 않거나 `NO CONNECTION`을 지정하면 이 외부 데이터 래퍼를 사용하는 서버는 `CREATE SUBSCRIPTION`에 사용할 수 없습니다. 연결 함수는 세 개의 인수를 받아야 합니다. 하나는 사용자에 대한 `oid` 타입, 하나는 서버에 대한 `oid` 타입, 그리고 사용되지 않는 세 번째 인수는 (다른 컨텍스트에서 함수를 호출하지 못하게 하는) `internal` 타입입니다.

`OPTIONS ( option 'value' [, ... ] )`
:   이 절은 새 외부 데이터 래퍼의 옵션을 지정합니다. 허용되는 옵션 이름과 값은 외부 데이터 래퍼마다 다르며 외부 데이터 래퍼의 검증기 함수를 사용하여 검증합니다. 옵션 이름은 고유해야 합니다.

## 참고

PostgreSQL의 외부 데이터 기능은 아직 활발하게 개발되고 있습니다. 쿼리 최적화는 원시적인 수준입니다(대부분 래퍼에 맡겨져 있기도 합니다). 따라서 향후 성능이 개선될 여지가 상당히 많습니다.

## 예제

쓸모없는 외부 데이터 래퍼 `dummy`를 만듭니다.

```sql
CREATE FOREIGN DATA WRAPPER dummy;
```

핸들러 함수 `file_fdw_handler`를 사용하는 외부 데이터 래퍼 `file`을 만듭니다.

```sql
CREATE FOREIGN DATA WRAPPER file HANDLER file_fdw_handler;
```

몇 가지 옵션을 지정하여 외부 데이터 래퍼 `mywrapper`를 만듭니다.

```sql
CREATE FOREIGN DATA WRAPPER mywrapper
    OPTIONS (debug 'true');
```

## 호환성

`CREATE FOREIGN DATA WRAPPER`는 ISO/IEC 9075-9(SQL/MED)를 따르지만, `HANDLER`와 `VALIDATOR` 절은 확장이고 표준 절인 `LIBRARY`와 `LANGUAGE`는 PostgreSQL에 구현되어 있지 않습니다.

하지만 SQL/MED 기능 전체는 아직 표준을 따르지 않는다는 점에 유의하세요.

## 함께 보기

-   [ALTER FOREIGN DATA WRAPPER](sql-alterforeigndatawrapper.md)
-   [DROP FOREIGN DATA WRAPPER](sql-dropforeigndatawrapper.md)
-   [CREATE SERVER](sql-createserver.md)
-   [CREATE USER MAPPING](sql-createusermapping.md)
-   [CREATE FOREIGN TABLE](sql-createforeigntable.md)
