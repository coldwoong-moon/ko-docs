<!-- 원문: https://www.postgresql.org/docs/19/sql-createtsparser.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE TEXT SEARCH PARSER {#SQL-CREATETSPARSER}

CREATE TEXT SEARCH PARSER: 새 텍스트 검색 파서를 정의합니다

## 개요

```text
CREATE TEXT SEARCH PARSER name (
    START = start_function ,
    GETTOKEN = gettoken_function ,
    END = end_function ,
    LEXTYPES = lextypes_function
    [, HEADLINE = headline_function ]
)
```

## 설명

`CREATE TEXT SEARCH PARSER`는 새 텍스트 검색 파서를 만듭니다. 텍스트 검색 파서는 문자열을 토큰으로 나누고 토큰에 타입(범주)을 할당하는 방법을 정의합니다. 파서는 그 자체로는 별로 유용하지 않으며, 검색에 사용하려면 텍스트 검색 사전과 함께 텍스트 검색 구성에 묶어야 합니다.

스키마 이름을 지정하면 텍스트 검색 파서가 지정한 스키마에 만들어집니다. 그렇지 않으면 현재 스키마에 만들어집니다.

`CREATE TEXT SEARCH PARSER`를 사용하려면 슈퍼유저여야 합니다. (잘못된 텍스트 검색 파서 정의는 서버를 혼란스럽게 하거나 충돌시킬 수도 있으므로 이러한 제한을 둡니다.)

자세한 정보는 [12장](textsearch.md)을 참고하세요.

## 매개변수

`name`
:   만들 텍스트 검색 파서의 이름입니다. 이름은 스키마로 한정할 수 있습니다.

`start_function`
:   파서의 시작 함수 이름입니다.

`gettoken_function`
:   파서의 다음 토큰 가져오기 함수 이름입니다.

`end_function`
:   파서의 종료 함수 이름입니다.

`lextypes_function`
:   파서의 lextypes 함수(파서가 만들어 내는 토큰 타입의 집합에 관한 정보를 반환하는 함수) 이름입니다.

`headline_function`
:   파서의 헤드라인 함수(토큰 집합을 요약하는 함수) 이름입니다.

함수 이름은 필요하면 스키마로 한정할 수 있습니다. 각 유형의 함수에 대한 인수 목록은 미리 정해져 있으므로 인수 타입은 지정하지 않습니다. 헤드라인 함수를 제외한 모든 함수가 필요합니다.

인수는 위에 나온 순서뿐만 아니라 어떤 순서로든 쓸 수 있습니다.

## 호환성

SQL 표준에는 `CREATE TEXT SEARCH PARSER` 문이 없습니다.

## 함께 보기

-   [ALTER TEXT SEARCH PARSER](sql-altertsparser.md)
-   [DROP TEXT SEARCH PARSER](sql-droptsparser.md)
