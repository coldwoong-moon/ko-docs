<!-- 원문: https://www.postgresql.org/docs/19/sql-createtsdictionary.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE TEXT SEARCH DICTIONARY {#SQL-CREATETSDICTIONARY}

CREATE TEXT SEARCH DICTIONARY: 새 텍스트 검색 사전을 정의합니다

## 개요

```text
CREATE TEXT SEARCH DICTIONARY name (
    TEMPLATE = template
    [, option = value [, ... ]]
)
```

## 설명

`CREATE TEXT SEARCH DICTIONARY`는 새 텍스트 검색 사전을 만듭니다. 텍스트 검색 사전은 검색에서 관심 대상인 단어나 관심 대상이 아닌 단어를 인식하는 방법을 지정합니다. 사전은 실제로 작업을 수행하는 함수를 지정하는 텍스트 검색 템플릿에 의존합니다. 일반적으로 사전은 템플릿 함수의 세부 동작을 제어하는 옵션을 제공합니다.

스키마 이름을 지정하면 텍스트 검색 사전이 지정한 스키마에 만들어집니다. 그렇지 않으면 현재 스키마에 만들어집니다.

텍스트 검색 사전을 정의한 사용자가 그 소유자가 됩니다.

자세한 정보는 [12장](textsearch.md)을 참고하세요.

## 매개변수

`name`
:   만들 텍스트 검색 사전의 이름입니다. 이름은 스키마로 한정할 수 있습니다.

`template`
:   이 사전의 기본 동작을 정의할 텍스트 검색 템플릿의 이름입니다.

`option`
:   이 사전에 설정할 템플릿별 옵션의 이름입니다.

`value`
:   템플릿별 옵션에 사용할 값입니다. 값이 단순한 식별자나 숫자가 아니면 따옴표로 묶어야 합니다(하지만 원하면 항상 따옴표로 묶어도 됩니다).

옵션은 어떤 순서로든 쓸 수 있습니다.

## 예제

다음 예제 명령은 비표준 불용어 목록을 사용하는 Snowball 기반 사전을 만듭니다.

```sql
CREATE TEXT SEARCH DICTIONARY my_russian (
    template = snowball,
    language = russian,
    stopwords = myrussian
);
```

## 호환성

SQL 표준에는 `CREATE TEXT SEARCH DICTIONARY` 문이 없습니다.

## 함께 보기

-   [ALTER TEXT SEARCH DICTIONARY](sql-altertsdictionary.md)
-   [DROP TEXT SEARCH DICTIONARY](sql-droptsdictionary.md)
