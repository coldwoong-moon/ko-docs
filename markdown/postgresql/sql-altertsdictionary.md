<!-- 원문: https://www.postgresql.org/docs/19/sql-altertsdictionary.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER TEXT SEARCH DICTIONARY {#SQL-ALTERTSDICTIONARY}

ALTER TEXT SEARCH DICTIONARY: 텍스트 검색 사전의 정의를 변경합니다

## 개요

```text
ALTER TEXT SEARCH DICTIONARY name (
    option [ = value ] [, ... ]
)
ALTER TEXT SEARCH DICTIONARY name RENAME TO new_name
ALTER TEXT SEARCH DICTIONARY name OWNER TO { new_owner | CURRENT_ROLE | CURRENT_USER | SESSION_USER }
ALTER TEXT SEARCH DICTIONARY name SET SCHEMA new_schema
```

## 설명

`ALTER TEXT SEARCH DICTIONARY`는 텍스트 검색 사전의 정의를 변경합니다. 사전의 템플릿별 옵션을 변경하거나, 사전의 이름이나 소유자를 변경할 수 있습니다.

`ALTER TEXT SEARCH DICTIONARY`를 사용하려면 사전의 소유자여야 합니다.

## 매개변수

`name`
:   기존 텍스트 검색 사전의 이름(선택적으로 스키마로 한정)입니다.

`option`
:   이 사전에 설정할 템플릿별 옵션의 이름입니다.

`value`
:   템플릿별 옵션에 사용할 새 값입니다. 등호와 값을 생략하면 옵션의 이전 설정이 사전에서 제거되어 기본값을 사용할 수 있게 됩니다.

`new_name`
:   텍스트 검색 사전의 새 이름입니다.

`new_owner`
:   텍스트 검색 사전의 새 소유자입니다.

`new_schema`
:   텍스트 검색 사전의 새 스키마입니다.

템플릿별 옵션은 어떤 순서로든 쓸 수 있습니다.

## 예제

다음 예제 명령은 Snowball 기반 사전의 불용어 목록을 변경합니다. 다른 매개변수는 변경되지 않습니다.

```sql
ALTER TEXT SEARCH DICTIONARY my_dict ( StopWords = newrussian );
```

다음 예제 명령은 언어 옵션을 `dutch`로 변경하고 불용어 옵션을 완전히 제거합니다.

```sql
ALTER TEXT SEARCH DICTIONARY my_dict ( language = dutch, StopWords );
```

다음 예제 명령은 실제로는 아무것도 변경하지 않고 사전의 정의를 "갱신"합니다.

```sql
ALTER TEXT SEARCH DICTIONARY my_dict ( dummy );
```

(이것이 동작하는 이유는 옵션을 제거하는 코드가 그러한 옵션이 없어도 불평하지 않기 때문입니다.) 이 기법은 사전의 구성 파일을 변경할 때 유용합니다. `ALTER`는 기존 데이터베이스 세션이 구성 파일을 다시 읽게 하는데, 그렇게 하지 않으면 이전에 구성 파일을 읽은 세션은 결코 다시 읽지 않습니다.

## 호환성

SQL 표준에는 `ALTER TEXT SEARCH DICTIONARY` 문이 없습니다.

## 함께 보기

-   [CREATE TEXT SEARCH DICTIONARY](sql-createtsdictionary.md)
-   [DROP TEXT SEARCH DICTIONARY](sql-droptsdictionary.md)
