<!-- 원문: https://www.postgresql.org/docs/19/sql-altertsconfig.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER TEXT SEARCH CONFIGURATION {#SQL-ALTERTSCONFIG}

ALTER TEXT SEARCH CONFIGURATION: 텍스트 검색 구성의 정의를 변경합니다

## 개요

```text
ALTER TEXT SEARCH CONFIGURATION name
    ADD MAPPING FOR token_type [, ... ] WITH dictionary_name [, ... ]
ALTER TEXT SEARCH CONFIGURATION name
    ALTER MAPPING FOR token_type [, ... ] WITH dictionary_name [, ... ]
ALTER TEXT SEARCH CONFIGURATION name
    ALTER MAPPING REPLACE old_dictionary WITH new_dictionary
ALTER TEXT SEARCH CONFIGURATION name
    ALTER MAPPING FOR token_type [, ... ] REPLACE old_dictionary WITH new_dictionary
ALTER TEXT SEARCH CONFIGURATION name
    DROP MAPPING [ IF EXISTS ] FOR token_type [, ... ]
ALTER TEXT SEARCH CONFIGURATION name RENAME TO new_name
ALTER TEXT SEARCH CONFIGURATION name OWNER TO { new_owner | CURRENT_ROLE | CURRENT_USER | SESSION_USER }
ALTER TEXT SEARCH CONFIGURATION name SET SCHEMA new_schema
```

## 설명

`ALTER TEXT SEARCH CONFIGURATION`은 텍스트 검색 구성의 정의를 변경합니다. 토큰 타입에서 사전으로의 매핑을 수정하거나, 구성의 이름이나 소유자를 변경할 수 있습니다.

`ALTER TEXT SEARCH CONFIGURATION`을 사용하려면 구성의 소유자여야 합니다.

## 매개변수

`name`
:   기존 텍스트 검색 구성의 이름(선택적으로 스키마로 한정)입니다.

`token_type`
:   구성의 파서가 내보내는 토큰 타입의 이름입니다.

`dictionary_name`
:   지정한 토큰 타입에 대해 참조할 텍스트 검색 사전의 이름입니다. 사전을 여러 개 나열하면 지정한 순서대로 참조합니다.

`old_dictionary`
:   매핑에서 대체될 텍스트 검색 사전의 이름입니다.

`new_dictionary`
:   `old_dictionary` 대신 사용할 텍스트 검색 사전의 이름입니다.

`new_name`
:   텍스트 검색 구성의 새 이름입니다.

`new_owner`
:   텍스트 검색 구성의 새 소유자입니다.

`new_schema`
:   텍스트 검색 구성의 새 스키마입니다.

`ADD MAPPING FOR` 형식은 지정한 토큰 타입에 대해 참조할 사전의 목록을 설치합니다. 토큰 타입 가운데 이미 매핑이 있는 것이 있으면 오류입니다. `ALTER MAPPING FOR` 형식도 같은 일을 하지만, 먼저 그 토큰 타입에 대한 기존 매핑을 모두 제거합니다. `ALTER MAPPING REPLACE` 형식은 `old_dictionary`가 나타나는 모든 곳에서 이를 `new_dictionary`로 대체합니다. `FOR`가 있으면 지정한 토큰 타입에 대해서만, 없으면 구성의 모든 매핑에 대해 수행합니다. `DROP MAPPING` 형식은 지정한 토큰 타입에 대한 모든 사전을 제거하여, 텍스트 검색 구성이 그 타입의 토큰을 무시하게 합니다. `IF EXISTS`가 없는 한, 토큰 타입에 대한 매핑이 없으면 오류입니다.

## 예제

다음 예제는 `my_config` 안에서 `english`가 사용되는 모든 곳에서 `english` 사전을 `swedish` 사전으로 대체합니다.

```sql
ALTER TEXT SEARCH CONFIGURATION my_config
  ALTER MAPPING REPLACE english WITH swedish;
```

## 호환성

SQL 표준에는 `ALTER TEXT SEARCH CONFIGURATION` 문이 없습니다.

## 함께 보기

-   [CREATE TEXT SEARCH CONFIGURATION](sql-createtsconfig.md)
-   [DROP TEXT SEARCH CONFIGURATION](sql-droptsconfig.md)
