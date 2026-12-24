<!-- 원문: https://www.postgresql.org/docs/19/sql-importforeignschema.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# IMPORT FOREIGN SCHEMA {#SQL-IMPORTFOREIGNSCHEMA}

IMPORT FOREIGN SCHEMA: 외부 서버에서 테이블 정의를 가져옵니다

## 개요

```text
IMPORT FOREIGN SCHEMA remote_schema
    [ { LIMIT TO | EXCEPT } ( table_name [, ...] ) ]
    FROM SERVER server_name
    INTO local_schema
    [ OPTIONS ( option 'value' [, ... ] ) ]
```

## 설명 {#SQL-IMPORTFOREIGNSCHEMA-DESCRIPTION}

`IMPORT FOREIGN SCHEMA`는 외부 서버에 존재하는 테이블을 나타내는 외부 테이블을 만듭니다. 새 외부 테이블은 명령을 실행한 사용자가 소유하며, 원격 테이블과 일치하는 올바른 열 정의와 옵션으로 만들어집니다.

기본적으로 외부 서버의 특정 스키마에 존재하는 모든 테이블과 뷰를 가져옵니다. 선택적으로 테이블 목록을 지정한 부분 집합으로 제한하거나 특정 테이블을 제외할 수 있습니다. 새 외부 테이블은 모두 대상 스키마에 만들어지며, 대상 스키마는 이미 존재해야 합니다.

`IMPORT FOREIGN SCHEMA`를 사용하려면 외부 서버에 대한 `USAGE` 권한과 대상 스키마에 대한 `CREATE` 권한이 있어야 합니다.

## 매개변수

`remote_schema`
:   가져올 원격 스키마입니다. 원격 스키마의 구체적인 의미는 사용 중인 외부 데이터 래퍼에 따라 다릅니다.

`LIMIT TO ( table_name [, ...] )`
:   지정한 테이블 이름 가운데 하나와 일치하는 외부 테이블만 가져옵니다. 외부 스키마에 존재하는 다른 테이블은 무시됩니다.

`EXCEPT ( table_name [, ...] )`
:   지정한 외부 테이블을 가져오기에서 제외합니다. 여기에 나열된 것을 제외하고 외부 스키마에 존재하는 모든 테이블을 가져옵니다.

`server_name`
:   테이블을 가져올 외부 서버입니다.

`local_schema`
:   가져온 외부 테이블을 만들 스키마입니다.

`OPTIONS ( option 'value' [, ...] )`
:   가져오는 동안 사용할 옵션입니다. 허용되는 옵션 이름과 값은 외부 데이터 래퍼마다 다릅니다.

## 예제 {#SQL-IMPORTFOREIGNSCHEMA-EXAMPLES}

서버 `film_server`의 원격 스키마 `foreign_films`에서 테이블 정의를 가져와 로컬 스키마 `films`에 외부 테이블을 만듭니다.

```text
IMPORT FOREIGN SCHEMA foreign_films
    FROM SERVER film_server INTO films;
```

위와 같지만 두 테이블 `actors`와 `directors`만 (존재하면) 가져옵니다.

```text
IMPORT FOREIGN SCHEMA foreign_films LIMIT TO (actors, directors)
    FROM SERVER film_server INTO films;
```

## 호환성 {#SQL-IMPORTFOREIGNSCHEMA-COMPATIBILITY}

`IMPORT FOREIGN SCHEMA` 명령은 SQL 표준을 따르지만, `OPTIONS` 절은 PostgreSQL 확장입니다.

## 함께 보기

-   [CREATE FOREIGN TABLE](sql-createforeigntable.md)
-   [CREATE SERVER](sql-createserver.md)
