<!-- 원문: https://www.postgresql.org/docs/19/sql-createfunction.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE FUNCTION {#SQL-CREATEFUNCTION}

CREATE FUNCTION: 새 함수를 정의합니다

## 개요

```text
CREATE [ OR REPLACE ] FUNCTION
    name ( [ [ argmode ] [ argname ] argtype [ { DEFAULT | = } default_expr ] [, ...] ] )
    [ RETURNS rettype
      | RETURNS TABLE ( column_name column_type [, ...] ) ]
  { LANGUAGE lang_name
    | TRANSFORM { FOR TYPE type_name } [, ... ]
    | WINDOW
    | { IMMUTABLE | STABLE | VOLATILE }
    | [ NOT ] LEAKPROOF
    | { CALLED ON NULL INPUT | RETURNS NULL ON NULL INPUT | STRICT }
    | { [ EXTERNAL ] SECURITY INVOKER | [ EXTERNAL ] SECURITY DEFINER }
    | PARALLEL { UNSAFE | RESTRICTED | SAFE }
    | COST execution_cost
    | ROWS result_rows
    | SUPPORT support_function
    | SET configuration_parameter { TO value | = value | FROM CURRENT }
    | AS 'definition'
    | AS 'obj_file', 'link_symbol'
    | sql_body
  } ...
```

## 설명 {#SQL-CREATEFUNCTION-DESCRIPTION}

`CREATE FUNCTION`은 새 함수를 정의합니다. `CREATE OR REPLACE FUNCTION`은 새 함수를 만들거나 기존 정의를 교체합니다. 함수를 정의할 수 있으려면 사용자에게 언어에 대한 `USAGE` 권한이 있어야 합니다.

스키마 이름을 포함하면 함수는 지정한 스키마에 만들어집니다. 그러지 않으면 현재 스키마에 만들어집니다. 새 함수의 이름은 같은 스키마에 있는 입력 인수 타입이 같은 기존 함수나 프로시저와 일치하지 않아야 합니다. 하지만 인수 타입이 다른 함수와 프로시저는 이름을 공유할 수 있습니다(이를 *오버로딩*이라고 합니다).

기존 함수의 현재 정의를 교체하려면 `CREATE OR REPLACE FUNCTION`을 사용하세요. 이 방법으로는 함수의 이름이나 인수 타입을 변경할 수 없습니다(시도하면 실제로는 별개의 새 함수를 만들게 됩니다). 또한 `CREATE OR REPLACE FUNCTION`으로는 기존 함수의 반환 타입을 변경할 수 없습니다. 그렇게 하려면 함수를 삭제하고 다시 만들어야 합니다. (`OUT` 매개변수를 사용하는 경우, 함수를 삭제하지 않고는 `OUT` 매개변수의 타입을 변경할 수 없다는 의미입니다.)

`CREATE OR REPLACE FUNCTION`을 사용하여 기존 함수를 교체하면 함수의 소유권과 권한은 변경되지 않습니다. 다른 모든 함수 속성에는 명령에 지정되거나 암시된 값이 할당됩니다. 함수를 교체하려면 함수를 소유해야 합니다(소유 역할의 구성원인 경우 포함).

함수를 삭제한 다음 다시 만들면 새 함수는 이전 함수와 같은 엔터티가 아닙니다. 이전 함수를 참조하는 기존 규칙, 뷰, 트리거 등을 삭제해야 합니다. 함수를 참조하는 객체를 손상시키지 않고 함수 정의를 변경하려면 `CREATE OR REPLACE FUNCTION`을 사용하세요. 또한 `ALTER FUNCTION`을 사용하여 기존 함수의 보조 속성 대부분을 변경할 수 있습니다.

함수를 만드는 사용자가 함수의 소유자가 됩니다.

함수를 만들 수 있으려면 인수 타입과 반환 타입에 대한 `USAGE` 권한이 있어야 합니다.

함수 작성에 관한 추가 정보는 [36.3절](xfunc.md)을 참고하세요.

## 매개변수

`name`
:   만들 함수의 이름(선택적으로 스키마로 한정)입니다.

`argmode`
:   인수의 모드로 `IN`, `OUT`, `INOUT`, `VARIADIC` 가운데 하나입니다. 생략하면 기본값은 `IN`입니다. `VARIADIC` 인수 뒤에는 `OUT` 인수만 올 수 있습니다. 또한 `OUT`과 `INOUT` 인수는 `RETURNS TABLE` 표기법과 함께 사용할 수 없습니다.

`argname`
:   인수의 이름입니다. 일부 언어(SQL과 PL/pgSQL 포함)에서는 함수 본문에서 이름을 사용할 수 있습니다. 다른 언어의 경우 함수 자체로서는 입력 인수의 이름이 추가적인 문서일 뿐이지만, 함수를 호출할 때 입력 인수 이름을 사용하여 가독성을 높일 수 있습니다([4.3절](sql-syntax-calling-funcs.md) 참고). 어떤 경우든 출력 인수의 이름은 결과 행 타입의 열 이름을 정의하므로 의미가 있습니다. (출력 인수의 이름을 생략하면 시스템이 기본 열 이름을 선택합니다.)

`argtype`
:   함수에 인수가 있는 경우 그 데이터 타입(선택적으로 스키마로 한정)입니다. 인수 타입은 기본 타입, 복합 타입, 도메인 타입이거나 테이블 열의 타입을 참조할 수 있습니다.

    구현 언어에 따라 `cstring`과 같은 "의사 타입"을 지정하는 것도 허용될 수 있습니다. 의사 타입은 실제 인수 타입이 불완전하게 지정되었거나 일반적인 SQL 데이터 타입 집합에 속하지 않음을 나타냅니다.

    열의 타입은 `table_name.column_name%TYPE`을 써서 참조합니다. 이 기능을 사용하면 함수가 테이블 정의의 변경에 독립적이 되도록 하는 데 도움이 될 때가 있습니다.

`default_expr`
:   매개변수를 지정하지 않으면 기본값으로 사용할 표현식입니다. 표현식은 매개변수의 인수 타입으로 강제 변환할 수 있어야 합니다. 입력(`INOUT` 포함) 매개변수만 기본값을 가질 수 있습니다. 기본값이 있는 매개변수 뒤에 오는 모든 입력 매개변수에도 기본값이 있어야 합니다.

`rettype`
:   반환 데이터 타입(선택적으로 스키마로 한정)입니다. 반환 타입은 기본 타입, 복합 타입, 도메인 타입이거나 테이블 열의 타입을 참조할 수 있습니다. 구현 언어에 따라 `cstring`과 같은 "의사 타입"을 지정하는 것도 허용될 수 있습니다. 함수가 값을 반환하지 않으면 반환 타입으로 `void`를 지정하세요.

    `OUT`이나 `INOUT` 매개변수가 있으면 `RETURNS` 절을 생략할 수 있습니다. 절이 있으면 출력 매개변수가 암시하는 결과 타입과 일치해야 합니다. 출력 매개변수가 여러 개이면 `RECORD`이고, 하나이면 그 출력 매개변수와 같은 타입입니다.

    `SETOF` 한정자는 함수가 단일 항목이 아니라 항목의 집합을 반환함을 나타냅니다.

    열의 타입은 `table_name.column_name%TYPE`을 써서 참조합니다.

`column_name`
:   `RETURNS TABLE` 구문에 있는 출력 열의 이름입니다. `RETURNS TABLE`이 `RETURNS SETOF`도 의미한다는 점을 제외하면, 이는 사실상 이름 있는 `OUT` 매개변수를 선언하는 또 다른 방법입니다.

`column_type`
:   `RETURNS TABLE` 구문에 있는 출력 열의 데이터 타입입니다.

`lang_name`
:   함수를 구현한 언어의 이름입니다. `sql`, `c`, `internal`이거나 사용자 정의 절차적 언어의 이름(예: `plpgsql`)일 수 있습니다. `sql_body`를 지정하면 기본값은 `sql`입니다. 이름을 작은따옴표로 묶는 것은 더 이상 권장되지 않으며 대소문자가 일치해야 합니다.

`TRANSFORM { FOR TYPE type_name } [, ... ]`
:   함수 호출에 적용해야 하는 변환을 나열합니다. 변환은 SQL 타입과 언어별 데이터 타입 사이에서 변환합니다. [CREATE TRANSFORM](sql-createtransform.md)을 참고하세요. 절차적 언어 구현에는 보통 내장 타입에 관한 지식이 하드코딩되어 있으므로 여기에 나열할 필요가 없습니다. 절차적 언어 구현이 타입을 처리하는 방법을 모르고 변환이 제공되지 않으면 데이터 타입을 변환하는 기본 동작을 사용하지만, 이는 구현에 따라 다릅니다.

`WINDOW`
:   `WINDOW`는 함수가 일반 함수가 아니라 *윈도 함수*임을 나타냅니다. 이는 현재 C로 작성된 함수에만 유용합니다. 기존 함수 정의를 교체할 때 `WINDOW` 속성은 변경할 수 없습니다.

`IMMUTABLE`
`STABLE`
`VOLATILE`
:   이 속성들은 쿼리 최적화기에 함수의 동작을 알려 줍니다. 최대 하나만 지정할 수 있습니다. 이 가운데 아무것도 나타나지 않으면 `VOLATILE`이 기본 가정입니다.

    `IMMUTABLE`은 함수가 데이터베이스를 수정할 수 없으며 같은 인수 값이 주어지면 항상 같은 결과를 반환함을 나타냅니다. 즉, 데이터베이스 조회를 수행하거나 인수 목록에 직접 존재하지 않는 정보를 사용하지 않습니다. 이 옵션이 주어지면 모든 인수가 상수인 함수 호출은 즉시 함수 값으로 교체될 수 있습니다.

    `STABLE`은 함수가 데이터베이스를 수정할 수 없으며, 단일 테이블 스캔 안에서 같은 인수 값에 대해 일관되게 같은 결과를 반환하지만 SQL 문이 다르면 결과가 바뀔 수 있음을 나타냅니다. 이는 결과가 데이터베이스 조회, 매개변수 변수(예: 현재 시간대) 등에 의존하는 함수에 적절한 선택입니다. (현재 명령이 수정한 행을 쿼리하려는 `AFTER` 트리거에는 부적절합니다.) 또한 `current_timestamp` 계열의 함수는 트랜잭션 안에서 값이 바뀌지 않으므로 안정적(stable)인 것으로 분류된다는 점에 유의하세요.

    `VOLATILE`은 단일 테이블 스캔 안에서도 함수 값이 바뀔 수 있으므로 최적화를 할 수 없음을 나타냅니다. 이런 의미에서 변동성인 데이터베이스 함수는 비교적 적습니다. 몇 가지 예는 `random()`, `currval()`, `timeofday()`입니다. 하지만 부작용이 있는 함수는 결과를 상당히 예측할 수 있더라도, 호출이 최적화로 제거되지 않도록 변동성으로 분류해야 한다는 점에 유의하세요. 한 예는 `setval()`입니다.

    추가 세부 사항은 [36.7절](xfunc-volatility.md)을 참고하세요.

`LEAKPROOF`
:   `LEAKPROOF`는 함수에 부작용이 없음을 나타냅니다. 반환 값 외에는 인수에 관한 정보를 드러내지 않습니다. 예를 들어 일부 인수 값에 대해서만 오류 메시지를 발생시키거나 오류 메시지에 인수 값을 포함하는 함수는 누출 방지 함수가 아닙니다. 이는 시스템이 `security_barrier` 옵션으로 만든 뷰나 행 수준 보안이 활성화된 테이블에 대한 쿼리를 실행하는 방식에 영향을 줍니다. 시스템은 데이터가 의도치 않게 노출되는 것을 막기 위해, 누출 방지가 아닌 함수가 들어 있는 쿼리 자체의 사용자 제공 조건보다 먼저 보안 정책과 보안 장벽 뷰의 조건을 강제합니다. 누출 방지로 표시된 함수와 연산자는 신뢰할 수 있는 것으로 가정하며, 보안 정책과 보안 장벽 뷰의 조건보다 먼저 실행될 수 있습니다. 또한 인수를 받지 않거나 보안 장벽 뷰나 테이블의 인수가 전달되지 않는 함수는 누출 방지로 표시되지 않아도 보안 조건보다 먼저 실행될 수 있습니다. [CREATE VIEW](sql-createview.md)와 [39.5절](rules-privileges.md)을 참고하세요. 이 옵션은 슈퍼유저만 설정할 수 있습니다.

`CALLED ON NULL INPUT`
`RETURNS NULL ON NULL INPUT`
`STRICT`
:   `CALLED ON NULL INPUT`(기본값)은 일부 인수가 null일 때도 함수가 정상적으로 호출됨을 나타냅니다. 이 경우 필요하면 null 값을 확인하고 적절하게 대응하는 것은 함수 작성자의 책임입니다.

    `RETURNS NULL ON NULL INPUT`이나 `STRICT`는 인수 가운데 하나라도 null이면 함수가 항상 null을 반환함을 나타냅니다. 이 매개변수를 지정하면 null 인수가 있을 때 함수가 실행되지 않고, 대신 null 결과를 자동으로 가정합니다.

`[EXTERNAL] SECURITY INVOKER`
`[EXTERNAL] SECURITY DEFINER`
:   `SECURITY INVOKER`는 함수를 호출하는 사용자의 권한으로 함수를 실행함을 나타냅니다. 이것이 기본값입니다. `SECURITY DEFINER`는 함수를 소유한 사용자의 권한으로 함수를 실행하도록 지정합니다. `SECURITY DEFINER` 함수를 안전하게 작성하는 방법에 관한 정보는 [아래를 참고하세요](#SQL-CREATEFUNCTION-SECURITY).

    키워드 `EXTERNAL`은 SQL 준수를 위해 허용되지만, SQL에서와 달리 이 기능은 외부 함수뿐만 아니라 모든 함수에 적용되므로 선택 사항입니다.

`PARALLEL`
:   `PARALLEL UNSAFE`는 함수를 병렬 모드에서 실행할 수 없음을 나타냅니다. SQL 문에 그러한 함수가 있으면 직렬 실행 플랜이 강제됩니다. 이것이 기본값입니다. `PARALLEL RESTRICTED`는 함수를 병렬 모드에서 실행할 수 있지만 병렬 그룹 리더 프로세스에서만 실행할 수 있음을 나타냅니다. `PARALLEL SAFE`는 병렬 워커 프로세스를 포함하여 병렬 모드에서 제한 없이 함수를 실행해도 안전함을 나타냅니다.

    함수가 데이터베이스 상태를 수정하거나, 트랜잭션 상태를 변경하거나(오류 복구를 위해 서브트랜잭션을 사용하는 경우 제외), 시퀀스에 접근하거나(예: `currval` 호출), 설정을 영구적으로 변경하면 병렬 안전하지 않음(unsafe)으로 표시해야 합니다. 임시 테이블, 클라이언트 연결 상태, 커서, 준비된 문, 또는 시스템이 병렬 모드에서 동기화할 수 없는 기타 백엔드 로컬 상태에 접근하면 병렬 제한됨(restricted)으로 표시해야 합니다(예를 들어 다른 프로세스가 만든 변경은 리더에 반영되지 않으므로 `setseed`는 그룹 리더만 실행할 수 있습니다). 일반적으로 제한되거나 안전하지 않은 함수를 안전하다고 표시하거나, 실제로 안전하지 않은 함수를 제한됨으로 표시하면, 병렬 쿼리에 사용할 때 오류가 발생하거나 잘못된 답을 생성할 수 있습니다. C 언어 함수는 잘못 표시하면 이론적으로 완전히 정의되지 않은 동작을 보일 수 있습니다. 시스템이 임의의 C 코드로부터 자신을 보호할 방법이 없기 때문입니다. 하지만 대부분의 경우 결과는 다른 함수보다 더 나쁘지 않습니다. 확실하지 않으면 함수를 기본값인 `UNSAFE`로 표시해야 합니다.

`COST execution_cost`
:   함수의 추정 실행 비용을 [cpu_operator_cost](runtime-config-query.md#GUC-CPU-OPERATOR-COST) 단위로 나타내는 양수입니다. 함수가 집합을 반환하면 이는 반환되는 행당 비용입니다. 비용을 지정하지 않으면 C 언어 함수와 내부 함수는 1단위, 다른 모든 언어의 함수는 100단위로 가정합니다. 값이 클수록 플래너는 필요 이상으로 자주 함수를 평가하지 않으려고 합니다.

`ROWS result_rows`
:   플래너가 함수가 반환할 것으로 예상해야 하는 추정 행 수를 나타내는 양수입니다. 이는 함수가 집합을 반환하도록 선언된 경우에만 허용됩니다. 기본 가정은 1000행입니다.

`SUPPORT support_function`
:   이 함수에 사용할 *플래너 지원 함수*의 이름(선택적으로 스키마로 한정)입니다. 자세한 내용은 [36.11절](xfunc-optimization.md)을 참고하세요. 이 옵션을 사용하려면 슈퍼유저여야 합니다.

`configuration_parameter`
`value`
:   `SET` 절은 함수에 진입할 때 지정한 구성 매개변수를 지정한 값으로 설정한 다음, 함수를 종료할 때 이전 값으로 복원하게 합니다. `SET FROM CURRENT`는 `CREATE FUNCTION`이 실행될 때 현재인 매개변수 값을 함수에 진입할 때 적용할 값으로 저장합니다.

    함수에 `SET` 절이 연결되어 있으면, 함수 안에서 같은 변수에 대해 실행한 `SET LOCAL` 명령의 효과는 함수로 제한됩니다. 구성 매개변수의 이전 값은 함수를 종료할 때 여전히 복원됩니다. 하지만 일반 `SET` 명령(`LOCAL` 없이)은 이전 `SET LOCAL` 명령에 대해 그러는 것처럼 `SET` 절을 재정의합니다. 그러한 명령의 효과는 현재 트랜잭션이 롤백되지 않는 한 함수가 종료된 후에도 지속됩니다.

    허용되는 매개변수 이름과 값에 관한 자세한 정보는 [SET](sql-set.md)과 [19장](runtime-config.md)을 참고하세요.

`definition`
:   함수를 정의하는 문자열 상수입니다. 의미는 언어에 따라 다릅니다. 내부 함수 이름, 오브젝트 파일의 경로, SQL 명령, 절차적 언어의 텍스트일 수 있습니다.

    함수 정의 문자열을 쓸 때 일반적인 작은따옴표 구문 대신 달러 인용([4.1.2.4절](sql-syntax-lexical.md#SQL-SYNTAX-DOLLAR-QUOTING) 참고)을 사용하는 것이 도움이 되는 경우가 많습니다. 달러 인용을 사용하지 않으면 함수 정의에 있는 모든 작은따옴표나 백슬래시를 두 번 써서 이스케이프해야 합니다.

`obj_file, link_symbol`
:   이 형식의 `AS` 절은 C 언어 소스 코드의 함수 이름이 SQL 함수의 이름과 같지 않을 때 동적으로 로드할 수 있는 C 언어 함수에 사용됩니다. 문자열 `obj_file`은 컴파일된 C 함수가 들어 있는 공유 라이브러리 파일의 이름이며, [`LOAD`](sql-load.md) 명령에서와 같이 해석됩니다. 문자열 `link_symbol`은 함수의 링크 심볼, 즉 C 언어 소스 코드에 있는 함수의 이름입니다. 링크 심볼을 생략하면 정의되는 SQL 함수의 이름과 같다고 가정합니다. 모든 함수의 C 이름은 서로 달라야 하므로, 오버로딩된 C 함수에는 서로 다른 C 이름을 지정해야 합니다(예를 들어 인수 타입을 C 이름의 일부로 사용).

    반복된 `CREATE FUNCTION` 호출이 같은 오브젝트 파일을 참조하면 파일은 세션마다 한 번만 로드됩니다. (개발 중일 때 등) 파일을 언로드하고 다시 로드하려면 새 세션을 시작하세요.

`sql_body`
:   `LANGUAGE SQL` 함수의 본문입니다. 다음과 같은 단일 문이거나

    ```text
    RETURN expression
    ```

    다음과 같은 블록일 수 있습니다.

    ```sql
    BEGIN ATOMIC
      statement;
      statement;
      ...
      statement;
    END
    ```

    이는 함수 본문의 텍스트를 문자열 상수로 쓰는 것(위의 `definition` 참고)과 비슷하지만 몇 가지 차이가 있습니다. 이 형식은 `LANGUAGE SQL`에서만 작동하고, 문자열 상수 형식은 모든 언어에서 작동합니다. 이 형식은 함수를 정의할 때 파싱되고, 문자열 상수 형식은 실행할 때 파싱됩니다. 따라서 이 형식은 다형적 인수 타입과 함수를 정의할 때 해석할 수 없는 다른 구문을 지원할 수 없습니다. 이 형식은 함수와 함수 본문에 사용된 객체 사이의 의존성을 추적하므로 `DROP ... CASCADE`가 올바르게 작동하지만, 문자열 리터럴을 사용하는 형식은 참조가 끊어진 함수를 남길 수 있습니다. 마지막으로 이 형식은 SQL 표준 및 다른 SQL 구현과 더 잘 호환됩니다.

## 오버로딩 {#SQL-CREATEFUNCTION-OVERLOADING}

PostgreSQL은 함수 *오버로딩*을 허용합니다. 즉, 입력 인수 타입이 서로 다르기만 하면 여러 다른 함수에 같은 이름을 사용할 수 있습니다. 이 기능을 사용하든 사용하지 않든, 일부 사용자가 다른 사용자를 신뢰하지 않는 데이터베이스에서 함수를 호출할 때는 이 기능 때문에 보안 예방 조치가 필요합니다. [10.3절](typeconv-func.md)을 참고하세요.

두 함수의 이름과 *입력* 인수 타입이 같으면, `OUT` 매개변수를 무시하고 같은 함수로 간주합니다. 따라서 예를 들어 다음 선언들은 충돌합니다.

```sql
CREATE FUNCTION foo(int) ...
CREATE FUNCTION foo(int, OUT text) ...
```

인수 타입 목록이 다른 함수는 만들 때는 충돌하는 것으로 간주되지 않지만, 기본값이 제공되면 사용할 때 충돌할 수 있습니다. 예를 들어 다음을 살펴보겠습니다.

```sql
CREATE FUNCTION foo(int) ...
CREATE FUNCTION foo(int, int default 42) ...
```

`foo(10)` 호출은 어떤 함수를 호출해야 하는지 모호하므로 실패합니다.

## 참고 {#SQL-CREATEFUNCTION-NOTES}

함수의 인수와 반환 값을 선언할 때 전체 SQL 타입 구문이 허용됩니다. 하지만 괄호로 묶은 타입 한정자(예: `numeric` 타입의 정밀도 필드)는 `CREATE FUNCTION`이 버립니다. 따라서 예를 들어 `CREATE FUNCTION foo (varchar(10)) ...`는 `CREATE FUNCTION foo (varchar) ...`와 정확히 같습니다.

`CREATE OR REPLACE FUNCTION`으로 기존 함수를 교체할 때는 매개변수 이름을 변경하는 데 제한이 있습니다. 입력 매개변수에 이미 할당된 이름은 변경할 수 없습니다(이전에 이름이 없던 매개변수에 이름을 추가할 수는 있습니다). 출력 매개변수가 둘 이상이면 출력 매개변수의 이름을 변경할 수 없습니다. 함수의 결과를 설명하는 익명 복합 타입의 열 이름이 바뀌기 때문입니다. 이러한 제한은 함수를 교체했을 때 함수의 기존 호출이 작동을 멈추지 않도록 하기 위한 것입니다.

`VARIADIC` 인수가 있는 함수를 `STRICT`로 선언하면, 엄격성 검사는 가변 인수 배열 *전체*가 null이 아닌지 검사합니다. 배열에 null 요소가 있어도 함수는 여전히 호출됩니다.

## 예제 {#SQL-CREATEFUNCTION-EXAMPLES}

SQL 함수를 사용하여 두 정수를 더합니다.

```sql
CREATE FUNCTION add(integer, integer) RETURNS integer
    AS 'SELECT $1 + $2;'
    LANGUAGE SQL
    IMMUTABLE
    RETURNS NULL ON NULL INPUT;
```

같은 함수를 인수 이름과 따옴표로 묶지 않은 본문을 사용하여 SQL을 더 잘 따르는 스타일로 쓴 것입니다.

```sql
CREATE FUNCTION add(a integer, b integer) RETURNS integer
    LANGUAGE SQL
    IMMUTABLE
    RETURNS NULL ON NULL INPUT
    RETURN a + b;
```

PL/pgSQL에서 인수 이름을 사용하여 정수를 증가시킵니다.

```sql
CREATE OR REPLACE FUNCTION increment(i integer) RETURNS integer AS $$
        BEGIN
                RETURN i + 1;
        END;
$$ LANGUAGE plpgsql;
```

여러 출력 매개변수가 들어 있는 레코드를 반환합니다.

```sql
CREATE FUNCTION dup(IN int, OUT f1 int, OUT f2 text)
    AS $$ SELECT $1, CAST($1 AS text) || ' is text' $$
    LANGUAGE SQL;

SELECT * FROM dup(42);
```

명시적으로 이름을 지정한 복합 타입을 사용하여 같은 작업을 더 장황하게 할 수 있습니다.

```sql
CREATE TYPE dup_result AS (f1 int, f2 text);

CREATE FUNCTION dup(int) RETURNS dup_result
    AS $$ SELECT $1, CAST($1 AS text) || ' is text' $$
    LANGUAGE SQL;

SELECT * FROM dup(42);
```

여러 열을 반환하는 또 다른 방법은 `TABLE` 함수를 사용하는 것입니다.

```sql
CREATE FUNCTION dup(int) RETURNS TABLE(f1 int, f2 text)
    AS $$ SELECT $1, CAST($1 AS text) || ' is text' $$
    LANGUAGE SQL;

SELECT * FROM dup(42);
```

하지만 `TABLE` 함수는 실제로 하나의 레코드가 아니라 레코드의 *집합*을 반환하므로 앞의 예제들과 다릅니다.

## 안전하게 `SECURITY DEFINER` 함수 작성하기 {#SQL-CREATEFUNCTION-SECURITY}

`SECURITY DEFINER` 함수는 함수를 소유한 사용자의 권한으로 실행되므로 함수가 오용될 수 없도록 주의해야 합니다. 보안을 위해 [search_path](runtime-config-client.md#GUC-SEARCH-PATH)는 신뢰할 수 없는 사용자가 쓸 수 있는 모든 스키마를 제외하도록 설정해야 합니다. 이렇게 하면 악의적인 사용자가 함수에서 사용하려는 객체를 가리는 객체(예: 테이블, 함수, 연산자)를 만들지 못합니다. 이와 관련하여 특히 중요한 것은 임시 테이블 스키마입니다. 이 스키마는 기본적으로 가장 먼저 검색되며 보통 누구나 쓸 수 있습니다. 임시 스키마가 마지막에 검색되도록 강제하면 안전한 구성을 얻을 수 있습니다. 그렇게 하려면 `search_path`의 마지막 항목으로 `pg_temp`를 쓰세요. 다음 함수는 안전한 사용법을 보여 줍니다.

```sql
CREATE FUNCTION check_password(uname TEXT, pass TEXT)
RETURNS BOOLEAN AS $$
DECLARE passed BOOLEAN;
BEGIN
        SELECT  (pwd = $2) INTO passed
        FROM    pwds
        WHERE   username = $1;

        RETURN passed;
END;
$$  LANGUAGE plpgsql
    SECURITY DEFINER
    -- Set a secure search_path: trusted schema(s), then 'pg_temp'.
    SET search_path = admin, pg_temp;
```

이 함수의 의도는 테이블 `admin.pwds`에 접근하는 것입니다. 하지만 `SET` 절이 없거나 `SET` 절이 `admin`만 언급하면, `pwds`라는 이름의 임시 테이블을 만들어 함수를 무력화할 수 있습니다.

보안 정의자 함수가 역할을 만들려고 하고 슈퍼유저가 아닌 사용자로 실행된다면, `SET` 절을 사용하여 `createrole_self_grant`도 알려진 값으로 설정해야 합니다.

명심해야 할 또 다른 점은 기본적으로 새로 만든 함수의 실행 권한이 `PUBLIC`에 부여된다는 것입니다(자세한 정보는 [5.9절](ddl-priv.md) 참고). 보안 정의자 함수의 사용을 일부 사용자로만 제한하려는 경우가 많습니다. 그렇게 하려면 기본 `PUBLIC` 권한을 취소한 다음 실행 권한을 선택적으로 부여해야 합니다. 새 함수에 모든 사용자가 접근할 수 있는 시간이 생기지 않게 하려면, 단일 트랜잭션 안에서 함수를 만들고 권한을 설정하세요. 예를 들면 다음과 같습니다.

```sql
BEGIN;
CREATE FUNCTION check_password(uname TEXT, pass TEXT) ... SECURITY DEFINER;
REVOKE ALL ON FUNCTION check_password(uname TEXT, pass TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION check_password(uname TEXT, pass TEXT) TO admins;
COMMIT;
```

## 호환성 {#SQL-CREATEFUNCTION-COMPAT}

`CREATE FUNCTION` 명령은 SQL 표준에 정의되어 있습니다. PostgreSQL 구현은 호환되는 방식으로 사용할 수 있지만 많은 확장이 있습니다. 반대로 SQL 표준은 PostgreSQL에 구현되지 않은 여러 선택적 기능을 지정합니다.

다음은 중요한 호환성 문제입니다.

-   `OR REPLACE`는 PostgreSQL 확장입니다.

-   일부 다른 데이터베이스 시스템과의 호환성을 위해 `argmode`는 `argname`의 앞이나 뒤에 쓸 수 있습니다. 하지만 첫 번째 방법만 표준을 준수합니다.

-   매개변수 기본값에 대해 SQL 표준은 `DEFAULT` 키워드를 사용하는 구문만 지정합니다. `=`를 사용하는 구문은 T-SQL과 Firebird에서 사용됩니다.

-   `SETOF` 한정자는 PostgreSQL 확장입니다.

-   언어로는 `SQL`만 표준화되어 있습니다.

-   `CALLED ON NULL INPUT`과 `RETURNS NULL ON NULL INPUT`을 제외한 다른 모든 속성은 표준화되어 있지 않습니다.

-   `LANGUAGE SQL` 함수의 본문에 대해 SQL 표준은 `sql_body` 형식만 지정합니다.

단순한 `LANGUAGE SQL` 함수는 표준을 준수하면서 다른 구현으로 이식할 수 있는 방식으로 쓸 수 있습니다. 고급 기능, 최적화 속성, 다른 언어를 사용하는 더 복잡한 함수는 필연적으로 상당 부분 PostgreSQL에 종속됩니다.

## 함께 보기

-   [ALTER FUNCTION](sql-alterfunction.md)
-   [DROP FUNCTION](sql-dropfunction.md)
-   [GRANT](sql-grant.md)
-   [LOAD](sql-load.md)
-   [REVOKE](sql-revoke.md)
