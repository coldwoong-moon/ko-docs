<!-- 원문: https://www.postgresql.org/docs/19/sql-createtsconfig.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE TEXT SEARCH CONFIGURATION {#SQL-CREATETSCONFIG}

CREATE TEXT SEARCH CONFIGURATION: 새 텍스트 검색 구성을 정의합니다

## 개요

```text
CREATE TEXT SEARCH CONFIGURATION name (
    PARSER = parser_name |
    COPY = source_config
)
```

## 설명

`CREATE TEXT SEARCH CONFIGURATION`은 새 텍스트 검색 구성을 만듭니다. 텍스트 검색 구성은 문자열을 토큰으로 나눌 수 있는 텍스트 검색 파서와, 검색에서 어떤 토큰이 관심 대상인지 결정하는 데 사용할 수 있는 사전을 지정합니다.

파서만 지정하면 새 텍스트 검색 구성에는 처음에 토큰 타입에서 사전으로의 매핑이 없으므로 모든 단어를 무시합니다. 구성을 유용하게 만들려면 이후에 `ALTER TEXT SEARCH CONFIGURATION` 명령을 사용하여 매핑을 만들어야 합니다. 또는 기존 텍스트 검색 구성을 복사할 수 있습니다.

스키마 이름을 지정하면 텍스트 검색 구성이 지정한 스키마에 만들어집니다. 그렇지 않으면 현재 스키마에 만들어집니다.

텍스트 검색 구성을 정의한 사용자가 그 소유자가 됩니다.

자세한 정보는 [12장](textsearch.md)을 참고하세요.

## 매개변수

`name`
:   만들 텍스트 검색 구성의 이름입니다. 이름은 스키마로 한정할 수 있습니다.

`parser_name`
:   이 구성에 사용할 텍스트 검색 파서의 이름입니다.

`source_config`
:   복사할 기존 텍스트 검색 구성의 이름입니다.

## 참고

기존 구성을 복사하면 파서 선택도 복사되므로 `PARSER`와 `COPY` 옵션은 함께 사용할 수 없습니다.

## 호환성

SQL 표준에는 `CREATE TEXT SEARCH CONFIGURATION` 문이 없습니다.

## 함께 보기

-   [ALTER TEXT SEARCH CONFIGURATION](sql-altertsconfig.md)
-   [DROP TEXT SEARCH CONFIGURATION](sql-droptsconfig.md)
