<!-- 원문: https://www.postgresql.org/docs/19/sql-createprocedure.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE PROCEDURE {#SQL-CREATEPROCEDURE}

CREATE PROCEDURE: 새 프로시저를 정의합니다

## 개요

```text
CREATE [ OR REPLACE ] PROCEDURE
    name ( [ [ argmode ] [ argname ] argtype [ { DEFAULT | = } default_expr ] [, ...] ] )
  { LANGUAGE lang_name
    | TRANSFORM { FOR TYPE type_name } [, ... ]
    | [ EXTERNAL ] SECURITY INVOKER | [ EXTERNAL ] SECURITY DEFINER
    | SET configuration_parameter { TO value | = value | FROM CURRENT }
    | AS 'definition'
    | AS 'obj_file', 'link_symbol'
    | sql_body
  } ...
```

## 설명 {#SQL-CREATEPROCEDURE-DESCRIPTION}

`CREATE PROCEDURE`는 새 프로시저를 정의합니다. `CREATE OR REPLACE PROCEDURE`는 새 프로시저를 만들거나 기존 정의를 교체합니다. 프로시저를 정의할 수 있으려면 사용자에게 언어에 대한 `USAGE` 권한이 있어야 합니다.

스키마 이름을 포함하면 프로시저는 지정한 스키마에 만들어집니다. 그러지 않으면 현재 스키마에 만들어집니다. 새 프로시저의 이름은 같은 스키마에 있는 입력 인수 타입이 같은 기존 프로시저나 함수와 일치하지 않아야 합니다. 하지만 인수 타입이 다른 프로시저와 함수는 이름을 공유할 수 있습니다(이를 *오버로딩*이라고 합니다).

기존 프로시저의 현재 정의를 교체하려면 `CREATE OR REPLACE PROCEDURE`를 사용하세요. 이 방법으로는 프로시저의 이름이나 인수 타입을 변경할 수 없습니다(시도하면 실제로는 별개의 새 프로시저를 만들게 됩니다).

`CREATE OR REPLACE PROCEDURE`를 사용하여 기존 프로시저를 교체하면 프로시저의 소유권과 권한은 변경되지 않습니다. 다른 모든 프로시저 속성에는 명령에 지정되거나 암시된 값이 할당됩니다. 프로시저를 교체하려면 프로시저를 소유해야 합니다(소유 역할의 멤버인 경우 포함).

프로시저를 만드는 사용자가 프로시저의 소유자가 됩니다.

프로시저를 만들 수 있으려면 인수 타입에 대한 `USAGE` 권한이 있어야 합니다.

프로시저 작성에 관한 추가 정보는 [36.4절](xproc.md)을 참고하세요.

## 매개변수

`name`
:   만들 프로시저의 이름(선택적으로 스키마로 한정)입니다.

`argmode`
:   인수의 모드로 `IN`, `OUT`, `INOUT`, `VARIADIC` 가운데 하나입니다. 생략하면 기본값은 `IN`입니다.

`argname`
:   인수의 이름입니다.

`argtype`
:   프로시저에 인수가 있는 경우 그 데이터 타입(선택적으로 스키마로 한정)입니다. 인수 타입은 기본 타입, 복합 타입, 도메인 타입이거나 테이블 열의 타입을 참조할 수 있습니다.

    구현 언어에 따라 `cstring`과 같은 "의사 타입"을 지정하는 것도 허용될 수 있습니다. 의사 타입은 실제 인수 타입이 불완전하게 지정되었거나 일반적인 SQL 데이터 타입 집합에 속하지 않음을 나타냅니다.

    열의 타입은 `table_name.column_name%TYPE`을 써서 참조합니다. 이 기능을 사용하면 프로시저가 테이블 정의의 변경에 독립적이 되도록 하는 데 도움이 될 때가 있습니다.

`default_expr`
:   매개변수를 지정하지 않으면 기본값으로 사용할 표현식입니다. 표현식은 매개변수의 인수 타입으로 강제 변환할 수 있어야 합니다. 기본값이 있는 매개변수 뒤에 오는 모든 입력 매개변수에도 기본값이 있어야 합니다.

`lang_name`
:   프로시저를 구현한 언어의 이름입니다. `sql`, `c`, `internal`이거나 사용자 정의 절차적 언어의 이름(예: `plpgsql`)일 수 있습니다. `sql_body`를 지정하면 기본값은 `sql`입니다. 이름을 작은따옴표로 묶는 것은 더 이상 권장되지 않으며 대소문자가 일치해야 합니다.

`TRANSFORM { FOR TYPE type_name } [, ... ]`
:   프로시저 호출에 적용해야 하는 변환을 나열합니다. 변환은 SQL 타입과 언어별 데이터 타입 사이에서 변환합니다. [CREATE TRANSFORM](sql-createtransform.md)을 참고하세요. 절차적 언어 구현에는 보통 내장 타입에 관한 지식이 하드코딩되어 있으므로 여기에 나열할 필요가 없습니다. 절차적 언어 구현이 타입을 처리하는 방법을 알지 못하고 변환도 제공되지 않으면 데이터 타입을 변환하는 기본 동작으로 대체되지만, 이는 구현에 따라 다릅니다.

`[EXTERNAL] SECURITY INVOKER`
`[EXTERNAL] SECURITY DEFINER`
:   `SECURITY INVOKER`는 프로시저를 호출하는 사용자의 권한으로 프로시저를 실행함을 나타냅니다. 이것이 기본값입니다. `SECURITY DEFINER`는 프로시저를 소유한 사용자의 권한으로 프로시저를 실행하도록 지정합니다.

    키워드 `EXTERNAL`은 SQL 준수를 위해 허용되지만, SQL에서와 달리 이 기능은 외부 프로시저뿐만 아니라 모든 프로시저에 적용되므로 선택 사항입니다.

    `SECURITY DEFINER` 프로시저는 트랜잭션 제어 문(예: 언어에 따라 `COMMIT`과 `ROLLBACK`)을 실행할 수 없습니다.

`configuration_parameter`
`value`
:   `SET` 절은 프로시저에 진입할 때 지정한 구성 매개변수를 지정한 값으로 설정한 다음, 프로시저를 종료할 때 이전 값으로 복원하게 합니다. `SET FROM CURRENT`는 `CREATE PROCEDURE`가 실행될 때 현재인 매개변수 값을 프로시저에 진입할 때 적용할 값으로 저장합니다.

    프로시저에 `SET` 절이 연결되어 있으면, 프로시저 안에서 같은 변수에 대해 실행한 `SET LOCAL` 명령의 효과는 프로시저로 제한됩니다. 구성 매개변수의 이전 값은 프로시저를 종료할 때 여전히 복원됩니다. 하지만 일반 `SET` 명령(`LOCAL` 없이)은 이전의 `SET LOCAL` 명령을 재정의하는 것과 거의 같은 방식으로 `SET` 절을 재정의합니다. 그러한 명령의 효과는 현재 트랜잭션이 롤백되지 않는 한 프로시저를 종료한 후에도 지속됩니다.

    프로시저에 `SET` 절이 연결되어 있으면, 그 프로시저는 트랜잭션 제어 문(예: 언어에 따라 `COMMIT`과 `ROLLBACK`)을 실행할 수 없습니다.

    허용되는 매개변수 이름과 값에 관한 자세한 정보는 [SET](sql-set.md)과 [19장](runtime-config.md)을 참고하세요.

`definition`
:   프로시저를 정의하는 문자열 상수입니다. 의미는 언어에 따라 다릅니다. 내부 프로시저 이름, 오브젝트 파일의 경로, SQL 명령 또는 절차적 언어로 된 텍스트일 수 있습니다.

    프로시저 정의 문자열을 작성할 때 일반적인 작은따옴표 구문보다 달러 인용([4.1.2.4절](sql-syntax-lexical.md#SQL-SYNTAX-DOLLAR-QUOTING) 참고)을 사용하는 것이 유용한 경우가 많습니다. 달러 인용을 사용하지 않으면 프로시저 정의에 있는 모든 작은따옴표나 백슬래시를 두 번 써서 이스케이프해야 합니다.

`obj_file, link_symbol`
:   이 형식의 `AS` 절은 C 언어 소스 코드의 프로시저 이름이 SQL 프로시저의 이름과 같지 않을 때 동적으로 로드할 수 있는 C 언어 프로시저에 사용합니다. 문자열 `obj_file`은 컴파일된 C 프로시저가 들어 있는 공유 라이브러리 파일의 이름이며, [`LOAD`](sql-load.md) 명령에서와 같이 해석됩니다. 문자열 `link_symbol`은 프로시저의 링크 심볼, 즉 C 언어 소스 코드에 있는 프로시저의 이름입니다. 링크 심볼을 생략하면 정의되는 SQL 프로시저의 이름과 같다고 가정합니다.

    반복된 `CREATE PROCEDURE` 호출이 같은 오브젝트 파일을 참조하면 파일은 세션마다 한 번만 로드됩니다. 파일을 언로드하고 다시 로드하려면(아마도 개발 중에) 새 세션을 시작하세요.

`sql_body`
:   `LANGUAGE SQL` 프로시저의 본문입니다. 다음과 같은 블록이어야 합니다.

    ```sql
    BEGIN ATOMIC
      statement;
      statement;
      ...
      statement;
    END
    ```

    이는 프로시저 본문의 텍스트를 문자열 상수로 쓰는 것(위의 `definition` 참고)과 비슷하지만 몇 가지 차이가 있습니다. 이 형식은 `LANGUAGE SQL`에서만 동작하고, 문자열 상수 형식은 모든 언어에서 동작합니다. 이 형식은 프로시저를 정의할 때 파싱되고, 문자열 상수 형식은 실행할 때 파싱됩니다. 따라서 이 형식은 다형 인수 타입과, 프로시저를 정의할 때 결정할 수 없는 다른 구성을 지원할 수 없습니다. 이 형식은 프로시저와 프로시저 본문에 사용된 객체 사이의 종속성을 추적하므로 `DROP ... CASCADE`가 올바르게 동작하지만, 문자열 리터럴을 사용하는 형식은 참조 대상이 없어진 프로시저를 남길 수 있습니다. 마지막으로 이 형식은 SQL 표준 및 다른 SQL 구현과 더 잘 호환됩니다.

## 참고 {#SQL-CREATEPROCEDURE-NOTES}

프로시저에도 적용되는 함수 생성에 관한 자세한 내용은 [CREATE FUNCTION](sql-createfunction.md)을 참고하세요.

프로시저를 실행하려면 [CALL](sql-call.md)을 사용하세요.

## 예제 {#SQL-CREATEPROCEDURE-EXAMPLES}

```sql
CREATE PROCEDURE insert_data(a integer, b integer)
LANGUAGE SQL
AS $$
INSERT INTO tbl VALUES (a);
INSERT INTO tbl VALUES (b);
$$;
```

또는 다음과 같이 할 수도 있습니다.

```sql
CREATE PROCEDURE insert_data(a integer, b integer)
LANGUAGE SQL
BEGIN ATOMIC
  INSERT INTO tbl VALUES (a);
  INSERT INTO tbl VALUES (b);
END;
```

그리고 다음과 같이 호출합니다.

```sql
CALL insert_data(1, 2);
```

## 호환성 {#SQL-CREATEPROCEDURE-COMPAT}

`CREATE PROCEDURE` 명령은 SQL 표준에 정의되어 있습니다. PostgreSQL 구현은 호환되는 방식으로 사용할 수 있지만 많은 확장이 있습니다. 자세한 내용은 [CREATE FUNCTION](sql-createfunction.md)도 참고하세요.

## 함께 보기

-   [ALTER PROCEDURE](sql-alterprocedure.md)
-   [DROP PROCEDURE](sql-dropprocedure.md)
-   [CALL](sql-call.md)
-   [CREATE FUNCTION](sql-createfunction.md)
