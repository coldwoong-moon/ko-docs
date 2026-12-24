<!-- 원문: https://www.postgresql.org/docs/19/sql-createlanguage.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE LANGUAGE {#SQL-CREATELANGUAGE}

CREATE LANGUAGE: 새 절차적 언어를 정의합니다

## 개요

```text
CREATE [ OR REPLACE ] [ TRUSTED ] [ PROCEDURAL ] LANGUAGE name
    HANDLER call_handler [ INLINE inline_handler ] [ VALIDATOR valfunction ]
CREATE [ OR REPLACE ] [ TRUSTED ] [ PROCEDURAL ] LANGUAGE name
```

## 설명 {#SQL-CREATELANGUAGE-DESCRIPTION}

`CREATE LANGUAGE`는 PostgreSQL 데이터베이스에 새 절차적 언어를 등록합니다. 그 후에는 이 새 언어로 함수와 프로시저를 정의할 수 있습니다.

`CREATE LANGUAGE`는 사실상 언어 이름을, 그 언어로 작성된 함수를 실행하는 역할을 하는 핸들러 함수와 연관시킵니다. 언어 핸들러에 관한 자세한 정보는 [57장](https://www.postgresql.org/docs/19/plhandler.html)을 참고하세요.

`CREATE OR REPLACE LANGUAGE`는 새 언어를 만들거나 기존 정의를 대체합니다. 언어가 이미 존재하면 그 매개변수가 명령에 따라 갱신되지만, 언어의 소유권과 권한 설정은 변경되지 않으며 그 언어로 작성된 기존 함수는 모두 여전히 유효하다고 가정합니다.

새 언어를 등록하거나 기존 언어의 매개변수를 변경하려면 PostgreSQL 슈퍼유저 권한이 있어야 합니다. 하지만 언어를 만든 후에는 그 소유권을 슈퍼유저가 아닌 사용자에게 지정할 수 있으며, 그러면 그 사용자가 언어를 삭제하거나, 권한을 변경하거나, 이름을 바꾸거나, 새 소유자에게 지정할 수 있습니다. (하지만 기반이 되는 C 함수의 소유권을 슈퍼유저가 아닌 사용자에게 지정하지는 마세요. 그러면 그 사용자에게 권한 상승 경로가 생깁니다.)

핸들러 함수를 제공하지 않는 형식의 `CREATE LANGUAGE`는 더 이상 쓰이지 않습니다. 이전 덤프 파일과의 하위 호환성을 위해 이 형식은 `CREATE EXTENSION`으로 해석됩니다. 언어가 같은 이름의 확장으로 패키징되어 있으면 동작하며, 이것이 절차적 언어를 설정하는 일반적인 방법입니다.

## 매개변수 {#SQL-CREATELANGUAGE-PARAMETERS}

`TRUSTED`
:   `TRUSTED`는 언어가 사용자가 그 언어 없이는 가질 수 없는 데이터 접근 권한을 부여하지 않음을 지정합니다. 언어를 등록할 때 이 키워드를 생략하면 PostgreSQL 슈퍼유저 권한이 있는 사용자만 이 언어를 사용하여 새 함수를 만들 수 있습니다.

`PROCEDURAL`
:   이것은 의미 없는 단어입니다.

`name`
:   새 절차적 언어의 이름입니다. 이름은 데이터베이스의 언어들 사이에서 고유해야 합니다.

`HANDLER call_handler`
:   `call_handler`는 절차적 언어의 함수를 실행하기 위해 호출할, 이전에 등록된 함수의 이름입니다. 절차적 언어의 호출 핸들러는 C와 같은 컴파일 언어로 버전 1 호출 규약에 따라 작성해야 하며, 인수를 받지 않고 `language_handler` 타입을 반환하는 함수로 PostgreSQL에 등록해야 합니다. 이 타입은 함수를 호출 핸들러로 식별하는 데만 사용되는 자리 표시자 타입입니다.

`INLINE inline_handler`
:   `inline_handler`는 이 언어로 된 익명 코드 블록([`DO`](sql-do.md) 명령)을 실행하기 위해 호출할, 이전에 등록된 함수의 이름입니다. `inline_handler` 함수를 지정하지 않으면 언어가 익명 코드 블록을 지원하지 않습니다. 핸들러 함수는 `DO` 명령의 내부 표현이 되는 `internal` 타입의 인수 하나를 받아야 하며, 일반적으로 `void`를 반환합니다. 핸들러의 반환 값은 무시됩니다.

`VALIDATOR valfunction`
:   `valfunction`은 언어로 된 새 함수를 만들 때 새 함수를 검증하기 위해 호출할, 이전에 등록된 함수의 이름입니다. 검증기 함수를 지정하지 않으면 새 함수를 만들 때 검사하지 않습니다. 검증기 함수는 만들어질 함수의 OID가 되는 `oid` 타입의 인수 하나를 받아야 하며, 일반적으로 `void`를 반환합니다.

    검증기 함수는 일반적으로 함수 본문이 구문상 올바른지 검사하지만, 예를 들어 언어가 특정 인수 타입을 처리할 수 없는지와 같은 함수의 다른 속성도 살펴볼 수 있습니다. 오류를 알리려면 검증기 함수가 `ereport()` 함수를 사용해야 합니다. 함수의 반환 값은 무시됩니다.

## 참고 {#SQL-CREATELANGUAGE-NOTES}

절차적 언어를 삭제하려면 [`DROP LANGUAGE`](sql-droplanguage.md)를 사용하세요.

시스템 카탈로그 `pg_language`([52.29절](https://www.postgresql.org/docs/19/catalog-pg-language.html) 참고)는 현재 설치된 언어에 관한 정보를 기록합니다. 또한 psql 명령 `\dL`은 설치된 언어를 나열합니다.

절차적 언어로 함수를 만들려면 언어에 대한 `USAGE` 권한이 있어야 합니다. 기본적으로 신뢰할 수 있는 언어에 대해서는 `USAGE`가 `PUBLIC`(즉 모든 사용자)에 부여됩니다. 원하면 이를 회수할 수 있습니다.

절차적 언어는 개별 데이터베이스에 국한됩니다. 하지만 언어를 `template1` 데이터베이스에 설치할 수 있으며, 그러면 이후에 만들어지는 모든 데이터베이스에서 자동으로 사용할 수 있게 됩니다.

## 예제 {#SQL-CREATELANGUAGE-EXAMPLES}

새 절차적 언어를 만들기 위한 최소한의 절차는 다음과 같습니다.

```sql
CREATE FUNCTION plsample_call_handler() RETURNS language_handler
    AS '$libdir/plsample'
    LANGUAGE C;
CREATE LANGUAGE plsample
    HANDLER plsample_call_handler;
```

일반적으로 이것은 확장의 생성 스크립트에 작성하며, 사용자는 다음과 같이 하여 확장을 설치합니다.

```sql
CREATE EXTENSION plsample;
```

## 호환성 {#SQL-CREATELANGUAGE-COMPAT}

`CREATE LANGUAGE`는 PostgreSQL 확장입니다.

## 함께 보기

-   [ALTER LANGUAGE](sql-alterlanguage.md)
-   [CREATE FUNCTION](sql-createfunction.md)
-   [DROP LANGUAGE](sql-droplanguage.md)
-   [GRANT](sql-grant.md)
-   [REVOKE](sql-revoke.md)
