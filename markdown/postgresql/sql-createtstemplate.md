<!-- 원문: https://www.postgresql.org/docs/19/sql-createtstemplate.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE TEXT SEARCH TEMPLATE {#SQL-CREATETSTEMPLATE}

CREATE TEXT SEARCH TEMPLATE: 새 텍스트 검색 템플릿을 정의합니다

## 개요

```text
CREATE TEXT SEARCH TEMPLATE name (
    [ INIT = init_function , ]
    LEXIZE = lexize_function
)
```

## 설명

`CREATE TEXT SEARCH TEMPLATE`은 새 텍스트 검색 템플릿을 만듭니다. 텍스트 검색 템플릿은 텍스트 검색 사전을 구현하는 함수를 정의합니다. 템플릿은 그 자체로는 유용하지 않으며, 사용하려면 사전으로 인스턴스화해야 합니다. 사전은 일반적으로 템플릿 함수에 전달할 매개변수를 지정합니다.

스키마 이름을 지정하면 텍스트 검색 템플릿이 지정한 스키마에 만들어집니다. 그렇지 않으면 현재 스키마에 만들어집니다.

`CREATE TEXT SEARCH TEMPLATE`을 사용하려면 슈퍼유저여야 합니다. 잘못된 텍스트 검색 템플릿 정의는 서버를 혼란스럽게 하거나 충돌시킬 수도 있으므로 이러한 제한을 둡니다. 템플릿을 사전과 분리하는 이유는 템플릿이 사전 정의의 "안전하지 않은" 측면을 캡슐화하기 때문입니다. 사전을 정의할 때 설정할 수 있는 매개변수는 권한이 없는 사용자가 설정해도 안전하므로, 사전을 만드는 것은 권한이 필요한 작업일 필요가 없습니다.

자세한 정보는 [12장](textsearch.md)을 참고하세요.

## 매개변수

`name`
:   만들 텍스트 검색 템플릿의 이름입니다. 이름은 스키마로 한정할 수 있습니다.

`init_function`
:   템플릿의 init 함수 이름입니다.

`lexize_function`
:   템플릿의 lexize 함수 이름입니다.

함수 이름은 필요하면 스키마로 한정할 수 있습니다. 각 유형의 함수에 대한 인수 목록은 미리 정해져 있으므로 인수 타입은 지정하지 않습니다. lexize 함수는 필수이지만 init 함수는 선택 사항입니다.

인수는 위에 나온 순서뿐만 아니라 어떤 순서로든 쓸 수 있습니다.

## 호환성

SQL 표준에는 `CREATE TEXT SEARCH TEMPLATE` 문이 없습니다.

## 함께 보기

-   [ALTER TEXT SEARCH TEMPLATE](sql-altertstemplate.md)
-   [DROP TEXT SEARCH TEMPLATE](sql-droptstemplate.md)
