<!-- 원문: https://www.postgresql.org/docs/19/sql-create-access-method.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE ACCESS METHOD {#SQL-CREATE-ACCESS-METHOD}

CREATE ACCESS METHOD: 새 접근 메서드를 정의합니다

## 개요

```text
CREATE ACCESS METHOD name
    TYPE access_method_type
    HANDLER handler_function
```

## 설명

`CREATE ACCESS METHOD`는 새 접근 메서드를 만듭니다.

접근 메서드 이름은 데이터베이스 안에서 고유해야 합니다.

슈퍼유저만 새 접근 메서드를 정의할 수 있습니다.

## 매개변수

`name`
:   만들 접근 메서드의 이름입니다.

`access_method_type`
:   이 절은 정의할 접근 메서드의 유형을 지정합니다. 현재는 `TABLE`과 `INDEX`만 지원됩니다.

`handler_function`
:   `handler_function`은 접근 메서드를 나타내는, 이전에 등록된 함수의 이름(스키마로 한정할 수 있음)입니다. 핸들러 함수는 `internal` 타입의 인수 하나를 받는 것으로 선언해야 하며, 반환 타입은 접근 메서드의 유형에 따라 다릅니다. `TABLE` 접근 메서드의 경우 `table_am_handler`여야 하고, `INDEX` 접근 메서드의 경우 `index_am_handler`여야 합니다. 핸들러 함수가 구현해야 하는 C 수준 API는 접근 메서드의 유형에 따라 다릅니다. 테이블 접근 메서드 API는 [62장](https://www.postgresql.org/docs/19/tableam.html)에서 설명하고, 인덱스 접근 메서드 API는 [63장](https://www.postgresql.org/docs/19/indexam.html)에서 설명합니다.

## 예제

핸들러 함수 `heptree_handler`를 사용하는 인덱스 접근 메서드 `heptree`를 만듭니다.

```sql
CREATE ACCESS METHOD heptree TYPE INDEX HANDLER heptree_handler;
```

## 호환성

`CREATE ACCESS METHOD`는 PostgreSQL 확장입니다.

## 함께 보기

-   [DROP ACCESS METHOD](sql-drop-access-method.md)
-   [CREATE OPERATOR CLASS](sql-createopclass.md)
-   [CREATE OPERATOR FAMILY](sql-createopfamily.md)
