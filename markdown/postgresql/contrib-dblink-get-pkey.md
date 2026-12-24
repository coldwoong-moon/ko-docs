<!-- 원문: https://www.postgresql.org/docs/19/contrib-dblink-get-pkey.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# dblink_get_pkey {#CONTRIB-DBLINK-GET-PKEY}

dblink_get_pkey: 릴레이션의 기본 키 필드의 위치와 필드 이름을 반환합니다

## 개요

```text
dblink_get_pkey(text relname) returns setof dblink_pkey_results
```

## 설명

`dblink_get_pkey`는 로컬 데이터베이스에 있는 릴레이션의 기본 키에 관한 정보를 제공합니다. 이는 원격 데이터베이스로 보낼 쿼리를 생성할 때 유용한 경우가 있습니다.

## 인수

`relname`
:   로컬 릴레이션의 이름입니다. 예를 들면 `foo` 또는 `myschema.mytab`입니다. 이름에 대소문자가 섞여 있거나 특수 문자가 들어 있으면 `"FooBar"`처럼 큰따옴표를 포함하세요. 따옴표가 없으면 문자열이 소문자로 변환됩니다.

## 반환 값

기본 키 필드마다 행을 하나씩 반환하며, 릴레이션에 기본 키가 없으면 행을 반환하지 않습니다. 결과 행 타입은 다음과 같이 정의됩니다.

```sql
CREATE TYPE dblink_pkey_results AS (position int, colname text);
```

`position` 열은 단순히 1부터 `N`까지 이어집니다. 이는 테이블의 열 안에서의 번호가 아니라 기본 키 안에서의 필드 번호입니다.

## 예제

```text
CREATE TABLE foobar (
    f1 int,
    f2 int,
    f3 int,
    PRIMARY KEY (f1, f2, f3)
);
CREATE TABLE

SELECT * FROM dblink_get_pkey('foobar');
 position | colname
----------+---------
        1 | f1
        2 | f2
        3 | f3
(3 rows)
```
