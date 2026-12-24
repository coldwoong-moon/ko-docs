<!-- 원문: https://www.postgresql.org/docs/19/sql-alterforeigndatawrapper.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER FOREIGN DATA WRAPPER {#SQL-ALTERFOREIGNDATAWRAPPER}

ALTER FOREIGN DATA WRAPPER: 외부 데이터 래퍼의 정의를 변경합니다

## 개요

```text
ALTER FOREIGN DATA WRAPPER name
    [ HANDLER handler_function | NO HANDLER ]
    [ VALIDATOR validator_function | NO VALIDATOR ]
    [ CONNECTION connection_function | NO CONNECTION ]
    [ OPTIONS ( [ ADD | SET | DROP ] option ['value'] [, ... ]) ]
ALTER FOREIGN DATA WRAPPER name OWNER TO { new_owner | CURRENT_ROLE | CURRENT_USER | SESSION_USER }
ALTER FOREIGN DATA WRAPPER name RENAME TO new_name
```

## 설명

`ALTER FOREIGN DATA WRAPPER`는 외부 데이터 래퍼의 정의를 변경합니다. 명령의 첫 번째 형식은 외부 데이터 래퍼의 지원 함수나 일반 옵션을 변경합니다(절이 적어도 하나 필요합니다). 두 번째 형식은 외부 데이터 래퍼의 소유자를 변경합니다.

슈퍼유저만 외부 데이터 래퍼를 변경할 수 있습니다. 또한 슈퍼유저만 외부 데이터 래퍼를 소유할 수 있습니다.

## 매개변수

`name`
:   기존 외부 데이터 래퍼의 이름입니다.

`HANDLER handler_function`
:   외부 데이터 래퍼의 새 핸들러 함수를 지정합니다.

`NO HANDLER`
:   외부 데이터 래퍼에 더 이상 핸들러 함수가 없도록 지정하는 데 사용합니다.

    핸들러가 없는 외부 데이터 래퍼를 사용하는 외부 테이블에는 접근할 수 없다는 점에 유의하세요.

`VALIDATOR validator_function`
:   외부 데이터 래퍼의 새 검증기 함수를 지정합니다.

    외부 데이터 래퍼나, 그에 의존하는 서버, 사용자 매핑, 외부 테이블의 기존 옵션이 새 검증기에 따르면 유효하지 않을 수 있다는 점에 유의하세요. PostgreSQL은 이를 검사하지 않습니다. 수정된 외부 데이터 래퍼를 사용하기 전에 이 옵션들이 올바른지 확인하는 것은 사용자의 몫입니다. 하지만 이 `ALTER FOREIGN DATA WRAPPER` 명령에 지정한 옵션은 새 검증기를 사용하여 검사합니다.

`NO VALIDATOR`
:   외부 데이터 래퍼에 더 이상 검증기 함수가 없도록 지정하는 데 사용합니다.

`CONNECTION connection_function`
:   외부 데이터 래퍼의 새 연결 함수를 지정합니다.

`NO CONNECTION`
:   외부 데이터 래퍼에 더 이상 연결 함수가 없도록 지정하는 데 사용합니다.

`OPTIONS ( [ ADD | SET | DROP ] option ['value'] [, ... ] )`
:   외부 데이터 래퍼의 옵션을 변경합니다. `ADD`, `SET`, `DROP`은 수행할 동작을 지정합니다. 작업을 명시적으로 지정하지 않으면 `ADD`로 간주합니다. 옵션 이름은 고유해야 합니다. 이름과 값은 외부 데이터 래퍼의 검증기 함수가 있으면 그 함수로도 검증합니다.

`new_owner`
:   외부 데이터 래퍼의 새 소유자의 사용자 이름입니다.

`new_name`
:   외부 데이터 래퍼의 새 이름입니다.

## 예제

외부 데이터 래퍼 `dbi`를 변경하여 옵션 `foo`를 추가하고 `bar`를 삭제합니다.

```sql
ALTER FOREIGN DATA WRAPPER dbi OPTIONS (ADD foo '1', DROP bar);
```

외부 데이터 래퍼 `dbi`의 검증기를 `bob.myvalidator`로 변경합니다.

```sql
ALTER FOREIGN DATA WRAPPER dbi VALIDATOR bob.myvalidator;
```

## 호환성

`ALTER FOREIGN DATA WRAPPER`는 ISO/IEC 9075-9(SQL/MED)를 따르지만, `HANDLER`, `VALIDATOR`, `OWNER TO`, `RENAME` 절은 확장입니다.

## 함께 보기

-   [CREATE FOREIGN DATA WRAPPER](sql-createforeigndatawrapper.md)
-   [DROP FOREIGN DATA WRAPPER](sql-dropforeigndatawrapper.md)
