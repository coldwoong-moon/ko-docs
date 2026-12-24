<!-- 원문: https://www.postgresql.org/docs/19/sql-copy.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# COPY {#SQL-COPY}

COPY: 파일과 테이블 사이에서 데이터를 복사합니다

## 개요

```text
COPY table_name [ ( column_name [, ...] ) ]
    FROM { 'filename' | PROGRAM 'command' | STDIN }
    [ [ WITH ] ( option [, ...] ) ]
    [ WHERE condition ]

COPY { table_name [ ( column_name [, ...] ) ] | ( query ) }
    TO { 'filename' | PROGRAM 'command' | STDOUT }
    [ [ WITH ] ( option [, ...] ) ]

where option can be one of:

    FORMAT format_name
    FREEZE [ boolean ]
    DELIMITER 'delimiter_character'
    NULL 'null_string'
    DEFAULT 'default_string'
    HEADER [ boolean | integer | MATCH ]
    QUOTE 'quote_character'
    ESCAPE 'escape_character'
    FORCE_ARRAY [ boolean ]
    FORCE_QUOTE { ( column_name [, ...] ) | * }
    FORCE_NOT_NULL { ( column_name [, ...] ) | * }
    FORCE_NULL { ( column_name [, ...] ) | * }
    ON_ERROR error_action
    REJECT_LIMIT maxerror
    ENCODING 'encoding_name'
    LOG_VERBOSITY verbosity
```

## 설명 {#SQL-COPY-DESCRIPTION}

`COPY`는 PostgreSQL 테이블과 표준 파일 시스템 파일 사이에서 데이터를 이동합니다. `COPY TO`는 테이블의 내용을 파일*로* 복사하고, `COPY FROM`은 파일*에서* 테이블로 데이터를 복사합니다(테이블에 이미 있는 것에 데이터를 덧붙임). `COPY TO`는 `SELECT` 쿼리의 결과도 복사할 수 있습니다.

열 목록을 지정하면 `COPY TO`는 지정한 열의 데이터만 파일로 복사합니다. `COPY FROM`의 경우 파일의 각 필드가 순서대로 지정한 열에 삽입됩니다. `COPY FROM` 열 목록에 지정하지 않은 테이블 열은 기본값을 받습니다.

파일 이름이 있는 `COPY`는 PostgreSQL 서버가 파일에서 직접 읽거나 파일에 직접 쓰도록 지시합니다. PostgreSQL 사용자(서버를 실행하는 사용자 ID)가 파일에 접근할 수 있어야 하며, 이름은 서버의 관점에서 지정해야 합니다. `PROGRAM`을 지정하면 서버는 주어진 명령을 실행하고 프로그램의 표준 출력에서 읽거나 프로그램의 표준 입력에 씁니다. 명령은 서버의 관점에서 지정해야 하며 PostgreSQL 사용자가 실행할 수 있어야 합니다. `STDIN`이나 `STDOUT`을 지정하면 데이터는 클라이언트와 서버 사이의 연결을 통해 전송됩니다.

`COPY`를 실행하는 각 백엔드는 `pg_stat_progress_copy` 뷰에 진행 상황을 보고합니다. 자세한 내용은 [27.4.3절](progress-reporting.md#COPY-PROGRESS-REPORTING)을 참고하세요.

기본적으로 `COPY`는 처리 중에 오류를 만나면 실패합니다. 전체 파일을 최대한 로드하려고 시도하는 것이 바람직한 사용 사례에서는 `ON_ERROR` 절을 사용하여 다른 동작을 지정할 수 있습니다.

## 매개변수 {#SQL-COPY-PARAMETERS}

<a id="SQL-COPY-PARAMS-TABLE-NAME"></a>`table_name`
:   기존 테이블의 이름(선택적으로 스키마로 한정)입니다.

<a id="SQL-COPY-PARAMS-COLUMN-NAME"></a>`column_name`
:   복사할 열의 선택적 목록입니다. 열 목록을 지정하지 않으면 생성된 열을 제외한 테이블의 모든 열을 복사합니다.

<a id="SQL-COPY-PARAMS-QUERY"></a>`query`
:   결과를 복사할 [`SELECT`](sql-select.md), [`VALUES`](sql-values.md), [`INSERT`](sql-insert.md), [`UPDATE`](sql-update.md), [`DELETE`](sql-delete.md), [`MERGE`](sql-merge.md) 명령입니다. 쿼리 주위에 괄호가 필요하다는 점에 유의하세요.

    `INSERT`, `UPDATE`, `DELETE`, `MERGE` 쿼리의 경우 `RETURNING` 절을 제공해야 하며, 대상 릴레이션에 조건부 규칙, `ALSO` 규칙, 여러 문으로 확장되는 `INSTEAD` 규칙이 없어야 합니다.

<a id="SQL-COPY-PARAMS-FILENAME"></a>`filename`
:   입력 파일이나 출력 파일의 경로 이름입니다. 입력 파일 이름은 절대 경로나 상대 경로일 수 있지만, 출력 파일 이름은 절대 경로여야 합니다. Windows 사용자는 `E''` 문자열을 사용하고 경로 이름에 사용된 백슬래시를 두 번 써야 할 수 있습니다.

<a id="SQL-COPY-PARAMS-PROGRAM"></a>`PROGRAM`
:   실행할 명령입니다. `COPY FROM`에서는 명령의 표준 출력에서 입력을 읽고, `COPY TO`에서는 명령의 표준 입력에 출력을 씁니다.

    명령은 셸이 호출하므로, 신뢰할 수 없는 출처에서 온 인수를 전달해야 하면 셸에 특별한 의미가 있을 수 있는 특수 문자를 주의해서 제거하거나 이스케이프해야 한다는 점에 유의하세요. 보안상의 이유로 고정된 명령 문자열을 사용하거나, 적어도 사용자 입력을 포함하지 않는 것이 가장 좋습니다.

<a id="SQL-COPY-PARAMS-STDIN"></a>`STDIN`
:   입력이 클라이언트 애플리케이션에서 오도록 지정합니다.

<a id="SQL-COPY-PARAMS-STDOUT"></a>`STDOUT`
:   출력이 클라이언트 애플리케이션으로 가도록 지정합니다.

<a id="SQL-COPY-PARAMS-BOOLEAN"></a>`boolean`
:   선택한 옵션을 켤지 끌지 지정합니다. 옵션을 활성화하려면 `TRUE`, `ON`, `1`을, 비활성화하려면 `FALSE`, `OFF`, `0`을 쓸 수 있습니다. `boolean` 값을 생략할 수도 있으며, 이 경우 `TRUE`로 가정합니다.

<a id="SQL-COPY-PARAMS-INTEGER"></a>`integer`
:   선택한 옵션에 전달되는 음수가 아닌 정수 값을 지정합니다.

<a id="SQL-COPY-PARAMS-FORMAT"></a>`FORMAT`
:   읽거나 쓸 데이터 형식을 선택합니다. `text`, `csv`(쉼표로 구분된 값), `json`(JavaScript Object Notation), `binary` 가운데 하나입니다. 기본값은 `text`입니다. 자세한 내용은 아래의 [파일 형식](#SQL-COPY-FILE-FORMATS)을 참고하세요.

    `json` 옵션은 `COPY TO`에서만 허용됩니다.

    !!! note "Note"

        JSON 형식에서 SQL `NULL` 값은 JSON `null`로 출력됩니다. 하지만 값이 JSON 리터럴 `null`인 JSON이나 JSONB 열도 `null`로 출력되므로, `COPY` 출력에서 두 경우를 구별할 수 없습니다. 예를 들면 다음과 같습니다.

        ```sql
        COPY (SELECT j FROM (VALUES ('null'::json), (NULL::json)) v(j))
             TO stdout (FORMAT JSON);
        {"j":null}
        {"j":null}
        ```

<a id="SQL-COPY-PARAMS-FREEZE"></a>`FREEZE`
:   `VACUUM FREEZE` 명령을 실행한 후와 똑같이 행이 이미 동결된 상태로 데이터를 복사하도록 요청합니다. 이는 초기 데이터 로드를 위한 성능 옵션입니다. 로드되는 테이블이 현재 서브트랜잭션에서 만들어지거나 비워졌고, 열린 커서가 없으며, 이 트랜잭션이 보유한 더 오래된 스냅숏이 없는 경우에만 행이 동결됩니다. 현재 파티션된 테이블이나 외부 테이블에는 `COPY FREEZE`를 수행할 수 없습니다. 이 옵션은 `COPY FROM`에서만 허용됩니다.

    데이터가 성공적으로 로드되면 다른 모든 세션이 즉시 데이터를 볼 수 있다는 점에 유의하세요. 이는 MVCC 가시성의 일반적인 규칙을 위반하므로, 사용자는 이로 인해 발생할 수 있는 잠재적 문제를 알고 있어야 합니다.

<a id="SQL-COPY-PARAMS-DELIMITER"></a>`DELIMITER`
:   파일의 각 행(줄) 안에서 열을 구분하는 문자를 지정합니다. 기본값은 텍스트 형식에서는 탭 문자이고 `CSV` 형식에서는 쉼표입니다. 단일 1바이트 문자여야 합니다. 이 옵션은 `binary`나 `json` 형식을 사용할 때 허용되지 않습니다.

<a id="SQL-COPY-PARAMS-NULL"></a>`NULL`
:   null 값을 나타내는 문자열을 지정합니다. 기본값은 텍스트 형식에서는 `\N`(백슬래시-N)이고 `CSV` 형식에서는 따옴표로 묶지 않은 빈 문자열입니다. null과 빈 문자열을 구별하고 싶지 않은 경우에는 텍스트 형식에서도 빈 문자열을 선호할 수 있습니다. 이 옵션은 `binary`나 `json` 형식을 사용할 때 허용되지 않습니다.

    !!! note "Note"

        `COPY FROM`을 사용할 때 이 문자열과 일치하는 모든 데이터 항목은 null 값으로 저장되므로, `COPY TO`에 사용한 것과 같은 문자열을 사용해야 합니다.

<a id="SQL-COPY-PARAMS-DEFAULT"></a>`DEFAULT`
:   기본값을 나타내는 문자열을 지정합니다. 입력 파일에서 이 문자열을 찾을 때마다 대응하는 열의 기본값을 사용합니다. 이 옵션은 `COPY FROM`에서만, 그리고 `binary`나 `json` 형식을 사용하지 않을 때만 허용됩니다.

<a id="SQL-COPY-PARAMS-HEADER"></a>`HEADER`
:   출력 시 이 옵션을 `true`(또는 동등한 불리언 값)로 설정하면 출력의 첫 번째 줄에 테이블의 열 이름이 들어갑니다. 정수 값 `0`과 `1`은 불리언 값으로 받아들여지지만, 다른 정수는 `COPY TO` 명령에 허용되지 않습니다.

    입력 시 이 옵션을 `true`(또는 동등한 불리언 값)로 설정하면 입력의 첫 번째 줄을 버립니다. 음수가 아닌 정수로 설정하면 그 수만큼의 줄을 버립니다. `MATCH`로 설정하면 첫 번째 줄을 버리며, 이 줄에는 개수와 순서 모두에서 테이블의 열과 정확히 일치하는 열 이름이 들어 있어야 합니다. 그러지 않으면 오류가 발생합니다. `MATCH` 값은 `COPY FROM` 명령에서만 유효합니다.

    이 옵션은 `binary`나 `json` 형식을 사용할 때 허용되지 않습니다.

<a id="SQL-COPY-PARAMS-QUOTE"></a>`QUOTE`
:   데이터 값을 따옴표로 묶을 때 사용할 따옴표 문자를 지정합니다. 기본값은 큰따옴표입니다. 단일 1바이트 문자여야 합니다. 이 옵션은 `CSV` 형식을 사용할 때만 허용됩니다.

<a id="SQL-COPY-PARAMS-ESCAPE"></a>`ESCAPE`
:   `QUOTE` 값과 일치하는 데이터 문자 앞에 나타나야 하는 문자를 지정합니다. 기본값은 `QUOTE` 값과 같습니다(따라서 따옴표 문자가 데이터에 나타나면 두 번 씁니다). 단일 1바이트 문자여야 합니다. 이 옵션은 `CSV` 형식을 사용할 때만 허용됩니다.

<a id="SQL-COPY-PARAMS-FORCE-ARRAY"></a>`FORCE_ARRAY`
:   출력의 처음과 끝에 배열 장식으로 대괄호를, 행 사이에 쉼표를 강제로 출력합니다. `COPY TO`에서만, 그리고 `json` 형식을 사용할 때만 허용됩니다. 기본값은 `false`입니다.

<a id="SQL-COPY-PARAMS-FORCE-QUOTE"></a>`FORCE_QUOTE`
:   지정한 각 열의 `NULL`이 아닌 모든 값에 강제로 따옴표를 사용합니다. `NULL` 출력은 절대 따옴표로 묶이지 않습니다. `*`를 지정하면 모든 열에서 `NULL`이 아닌 값이 따옴표로 묶입니다. 이 옵션은 `COPY TO`에서만, 그리고 `CSV` 형식을 사용할 때만 허용됩니다.

<a id="SQL-COPY-PARAMS-FORCE-NOT-NULL"></a>`FORCE_NOT_NULL`
:   지정한 열의 값을 null 문자열과 비교하지 않습니다. null 문자열이 비어 있는 기본 경우에, 이는 빈 값이 따옴표로 묶여 있지 않더라도 null이 아니라 길이가 0인 문자열로 읽힌다는 의미입니다. `*`를 지정하면 이 옵션이 모든 열에 적용됩니다. 이 옵션은 `COPY FROM`에서만, 그리고 `CSV` 형식을 사용할 때만 허용됩니다.

<a id="SQL-COPY-PARAMS-FORCE-NULL"></a>`FORCE_NULL`
:   지정한 열의 값이 따옴표로 묶여 있더라도 null 문자열과 비교하고, 일치하면 값을 `NULL`로 설정합니다. null 문자열이 비어 있는 기본 경우에, 이는 따옴표로 묶인 빈 문자열을 NULL로 변환합니다. `*`를 지정하면 이 옵션이 모든 열에 적용됩니다. 이 옵션은 `COPY FROM`에서만, 그리고 `CSV` 형식을 사용할 때만 허용됩니다.

<a id="SQL-COPY-PARAMS-ON-ERROR"></a>`ON_ERROR`
:   열의 입력 값을 데이터 타입으로 변환하다가 오류를 만났을 때의 동작 방식을 지정합니다. `error_action` 값 `stop`은 명령을 실패하게 하고, `ignore`는 입력 행을 버리고 다음 행으로 계속 진행하며, `set_null`은 유효하지 않은 입력 값이 들어 있는 필드를 null 값으로 교체하고 다음 필드로 계속 진행합니다. 기본값은 `stop`입니다.

    `ignore`와 `set_null` 옵션은 `FORMAT`이 `text`나 `csv`일 때 `COPY FROM`에만 적용할 수 있습니다.

    `ON_ERROR`를 `ignore`나 `set_null`로 설정하면, 적어도 하나의 행이 영향을 받은 경우 `COPY FROM` 명령이 끝날 때 무시되거나 변경된 행의 수가 들어 있는 `NOTICE` 메시지를 내보냅니다.

    `LOG_VERBOSITY` 옵션을 `verbose`로 설정하면, `ignore` 옵션의 경우 버려진 각 행에 대해 입력 파일의 줄과 입력 변환에 실패한 열 이름이 들어 있는 `NOTICE` 메시지를 내보내고, `set_null` 옵션의 경우 각 입력 변환 실패에 대해 입력 파일의 줄과 값이 `NULL`로 교체된 열 이름이 들어 있는 `NOTICE` 메시지를 내보냅니다. `silent`로 설정하면 입력 변환에 실패한 행에 관한 메시지를 내보내지 않습니다.

<a id="SQL-COPY-PARAMS-REJECT-LIMIT"></a>`REJECT_LIMIT`
:   `ON_ERROR`를 `ignore`로 설정했을 때, 열의 입력 값을 데이터 타입으로 변환하는 동안 허용되는 최대 오류 수를 지정합니다. 입력이 지정한 값보다 많은 오류를 일으키면 `ON_ERROR`를 `ignore`로 설정했더라도 `COPY` 명령이 실패합니다. 이 절은 `ON_ERROR`=`ignore`와 함께 사용해야 하며 `maxerror`는 양의 `bigint`여야 합니다. 지정하지 않으면 `ON_ERROR`=`ignore`는 오류를 무제한 허용하므로 `COPY`는 오류가 있는 모든 데이터를 건너뜁니다.

<a id="SQL-COPY-PARAMS-ENCODING"></a>`ENCODING`
:   파일이 `encoding_name`으로 인코딩되어 있음을 지정합니다. 이 옵션을 생략하면 현재 클라이언트 인코딩을 사용합니다. 자세한 내용은 아래의 참고 사항을 참고하세요.

<a id="SQL-COPY-PARAMS-LOG-VERBOSITY"></a>`LOG_VERBOSITY`
:   `COPY` 명령이 내보내는 메시지의 양을 `default`, `verbose`, `silent` 가운데 하나로 지정합니다. `verbose`를 지정하면 처리 중에 추가 메시지를 내보냅니다. `silent`는 자세한 메시지와 기본 메시지를 모두 억제합니다.

    이는 현재 `COPY FROM` 명령에서 `ON_ERROR` 옵션을 `ignore`나 `set_null`로 설정했을 때 사용됩니다.

<a id="SQL-COPY-PARAMS-WHERE"></a>`WHERE`
:   선택적 `WHERE` 절의 일반적인 형식은 다음과 같습니다.

    ```text
    WHERE condition
    ```

    여기서 `condition`은 `boolean` 타입의 결과로 평가되는 모든 표현식입니다. 이 조건을 만족하지 않는 행은 테이블에 삽입되지 않습니다. 변수 참조에 실제 행 값을 대입했을 때 참을 반환하면 행이 조건을 만족하는 것입니다.

    현재 `WHERE` 표현식에는 서브쿼리, 시스템 열, 생성된 열이 허용되지 않으며, 평가할 때 `COPY` 자체가 만든 변경은 보이지 않습니다(이는 표현식에 `VOLATILE` 함수 호출이 들어 있을 때 중요합니다).

## 출력 {#SQL-COPY-OUTPUTS}

성공적으로 완료되면 `COPY` 명령은 다음 형식의 명령 태그를 반환합니다.

```text
COPY count
```

`count`는 복사된 행의 수입니다.

!!! note "Note"

    psql은 명령이 `COPY ... TO STDOUT`이나 동등한 psql 메타 명령 `\copy ... to stdout`이 아닌 경우에만 이 명령 태그를 출력합니다. 이는 명령 태그를 방금 출력한 데이터와 혼동하지 않게 하기 위한 것입니다.

## 참고 {#SQL-COPY-NOTES}

`COPY TO`는 일반 테이블, 채워진 구체화된 뷰, 파티션된 테이블에 사용할 수 있습니다. 파티션되지 않은 테이블의 경우 COPY `table`은 `SELECT * FROM ONLY table`과 같은 행을 복사합니다. 파티션된 테이블의 경우 `SELECT * FROM table`과 같은 행을 복사합니다. 하지만 상속 자식 테이블이나 뷰와 같은 다른 릴레이션 타입은 직접 지원하지 않습니다. 그러한 릴레이션에서 모든 행을 복사하려면 `COPY (SELECT * FROM table) TO`를 사용하세요.

`COPY FROM`은 일반 테이블, 외부 테이블, 파티션된 테이블이나 `INSTEAD OF INSERT` 트리거가 있는 뷰에 사용할 수 있습니다.

`COPY TO`가 값을 읽는 테이블에 대한 SELECT 권한과 `COPY FROM`이 값을 삽입하는 테이블에 대한 INSERT 권한이 있어야 합니다. 명령에 나열된 열에 대한 열 권한만 있으면 충분합니다.

테이블에 행 수준 보안이 활성화되어 있으면 관련 `SELECT` 정책이 `COPY table TO` 문에 적용됩니다. 현재 행 수준 보안이 있는 테이블에는 `COPY FROM`이 지원되지 않습니다. 대신 동등한 `INSERT` 문을 사용하세요.

`COPY` 명령에 이름을 지정한 파일은 클라이언트 애플리케이션이 아니라 서버가 직접 읽거나 씁니다. 따라서 파일은 클라이언트가 아니라 데이터베이스 서버 시스템에 있거나 서버 시스템에서 접근할 수 있어야 합니다. 클라이언트가 아니라 PostgreSQL 사용자(서버를 실행하는 사용자 ID)가 파일에 접근하고 읽거나 쓸 수 있어야 합니다. 마찬가지로 `PROGRAM`으로 지정한 명령은 클라이언트 애플리케이션이 아니라 서버가 직접 실행하며, PostgreSQL 사용자가 실행할 수 있어야 합니다. 파일이나 명령의 이름을 지정하는 `COPY`는 서버가 접근할 권한이 있는 모든 파일을 읽거나 쓰거나 프로그램을 실행할 수 있게 하므로, 데이터베이스 슈퍼유저나 `pg_read_server_files`, `pg_write_server_files`, `pg_execute_server_program` 역할 가운데 하나를 부여받은 사용자에게만 허용됩니다.

`COPY`를 psql 명령 [`\copy`](app-psql.md#APP-PSQL-META-COMMANDS-COPY)와 혼동하지 마세요. `\copy`는 `COPY FROM STDIN`이나 `COPY TO STDOUT`을 호출한 다음, psql 클라이언트가 접근할 수 있는 파일에서 데이터를 가져오거나 파일에 저장합니다. 따라서 `\copy`를 사용할 때 파일 접근 가능성과 접근 권한은 서버가 아니라 클라이언트에 따라 결정됩니다.

`COPY`에 사용하는 파일 이름은 항상 절대 경로로 지정하는 것이 좋습니다. `COPY TO`의 경우 서버가 이를 강제하지만, `COPY FROM`의 경우 상대 경로로 지정한 파일에서 읽는 옵션이 있습니다. 경로는 클라이언트의 작업 디렉터리가 아니라 서버 프로세스의 작업 디렉터리(보통 클러스터의 데이터 디렉터리)를 기준으로 해석됩니다.

`PROGRAM`으로 명령을 실행하는 것은 SELinux와 같은 운영 체제의 접근 제어 메커니즘에 의해 제한될 수 있습니다.

`COPY FROM`은 대상 테이블의 모든 트리거와 체크 제약 조건을 호출합니다. 하지만 규칙은 호출하지 않습니다.

식별 열의 경우 `COPY FROM` 명령은 `INSERT` 옵션 `OVERRIDING SYSTEM VALUE`처럼 항상 입력 데이터에 제공된 열 값을 씁니다.

`COPY` 입력과 출력은 `DateStyle`의 영향을 받습니다. 기본값이 아닌 `DateStyle` 설정을 사용할 수 있는 다른 PostgreSQL 설치로 이식할 수 있게 하려면, `COPY TO`를 사용하기 전에 `DateStyle`을 `ISO`로 설정해야 합니다. 또한 `IntervalStyle`을 `sql_standard`로 설정한 상태로 데이터를 덤프하지 않는 것이 좋습니다. `IntervalStyle` 설정이 다른 서버가 음수 간격 값을 잘못 해석할 수 있기 때문입니다.

데이터가 클라이언트를 거치지 않고 서버가 파일에서 직접 읽거나 파일에 직접 쓰더라도, 입력 데이터는 `ENCODING` 옵션이나 현재 클라이언트 인코딩에 따라 해석되고, 출력 데이터는 `ENCODING`이나 현재 클라이언트 인코딩으로 인코딩됩니다.

`COPY FROM` 명령은 진행하면서 입력 행을 테이블에 물리적으로 삽입합니다. 명령이 실패하면 이 행들은 삭제된 상태로 남습니다. 이 행들은 보이지 않지만 여전히 디스크 공간을 차지합니다. 큰 복사 작업이 상당히 진행된 후 실패가 발생했으면 낭비되는 디스크 공간이 상당할 수 있습니다. 낭비된 공간을 회수하려면 `VACUUM`을 사용해야 합니다.

`FORCE_NULL`과 `FORCE_NOT_NULL`은 같은 열에 동시에 사용할 수 있습니다. 이렇게 하면 따옴표로 묶인 null 문자열은 null 값으로, 따옴표로 묶이지 않은 null 문자열은 빈 문자열로 변환됩니다.

## 파일 형식 {#SQL-COPY-FILE-FORMATS}

### 텍스트 형식 {#SQL-COPY-TEXT-FORMAT}

`text` 형식을 사용하면 읽거나 쓰는 데이터는 테이블 행마다 한 줄씩인 텍스트 파일입니다. 행의 열은 구분자 문자로 구분됩니다. 열 값 자체는 각 속성의 데이터 타입에 대한 출력 함수가 생성하는 문자열이거나 입력 함수가 받아들일 수 있는 문자열입니다. null인 열 대신 지정한 null 문자열을 사용합니다. 입력 파일의 어떤 줄에 예상보다 많거나 적은 열이 들어 있으면 `COPY FROM`은 오류를 발생시킵니다.

데이터의 끝은 백슬래시-마침표(`\.`)만 들어 있는 줄로 나타낼 수 있습니다. 파일에서 읽을 때는 파일의 끝으로 충분하므로 데이터 끝 표시가 필요하지 않으며, 그 상황에서 이 규정은 하위 호환성을 위해서만 존재합니다. 하지만 psql은 `\.`를 사용하여 `COPY FROM STDIN` 작업(즉, SQL 스크립트에서 인라인 `COPY` 데이터를 읽는 것)을 종료합니다. 그 상황에서는 스크립트가 끝나기 전에 작업을 끝낼 수 있으려면 이 규칙이 필요합니다.

`COPY` 데이터에서 백슬래시 문자(`\`)를 사용하여, 그러지 않으면 행이나 열 구분자로 받아들여질 수 있는 데이터 문자를 이스케이프할 수 있습니다. 특히 다음 문자가 열 값의 일부로 나타나면 *반드시* 앞에 백슬래시를 붙여야 합니다. 백슬래시 자체, 줄바꿈, 캐리지 리턴, 현재 구분자 문자입니다.

`COPY TO`는 지정한 null 문자열을 백슬래시를 추가하지 않고 보냅니다. 반대로 `COPY FROM`은 백슬래시를 제거하기 전에 입력을 null 문자열과 비교합니다. 따라서 `\N`과 같은 null 문자열은 실제 데이터 값 `\N`(`\\N`으로 표현됨)과 혼동될 수 없습니다.

`COPY FROM`은 다음과 같은 특수 백슬래시 시퀀스를 인식합니다.

| 시퀀스 | 의미 |
| --- | --- |
| `\b` | 백스페이스(ASCII 8) |
| `\f` | 폼 피드(ASCII 12) |
| `\n` | 줄바꿈(ASCII 10) |
| `\r` | 캐리지 리턴(ASCII 13) |
| `\t` | 탭(ASCII 9) |
| `\v` | 수직 탭(ASCII 11) |
| `\digits` | 백슬래시 뒤에 8진수 숫자 1~3개가 오면 그 숫자 코드의 바이트를 지정함 |
| `\xdigits` | 백슬래시 `x` 뒤에 16진수 숫자 1개나 2개가 오면 그 숫자 코드의 바이트를 지정함 |

현재 `COPY TO`는 8진수나 16진수 백슬래시 시퀀스를 절대 내보내지 않지만, 해당 제어 문자에는 위에 나열된 다른 시퀀스를 사용합니다.

위 표에 언급되지 않은 다른 백슬래시 문자는 그 자체를 나타내는 것으로 받아들여집니다. 하지만 불필요하게 백슬래시를 추가하지 않도록 주의하세요. 데이터 끝 표시(`\.`)나 null 문자열(기본적으로 `\N`)과 일치하는 문자열이 우연히 만들어질 수 있기 때문입니다. 이 문자열들은 다른 백슬래시 처리보다 먼저 인식됩니다.

`COPY` 데이터를 생성하는 애플리케이션은 데이터의 줄바꿈과 캐리지 리턴을 각각 `\n`과 `\r` 시퀀스로 변환하는 것을 강력히 권장합니다. 현재는 데이터 캐리지 리턴을 백슬래시와 캐리지 리턴으로 나타내고, 데이터 줄바꿈을 백슬래시와 줄바꿈으로 나타낼 수 있습니다. 하지만 이러한 표현은 향후 릴리스에서 받아들여지지 않을 수 있습니다. 또한 `COPY` 파일을 서로 다른 시스템 사이에서 전송하면(예: Unix에서 Windows로 또는 그 반대로) 손상되기 매우 쉽습니다.

모든 백슬래시 시퀀스는 인코딩 변환 후에 해석됩니다. 8진수와 16진수 백슬래시 시퀀스로 지정한 바이트는 데이터베이스 인코딩에서 유효한 문자를 이루어야 합니다.

`COPY TO`는 각 행을 Unix 스타일 줄바꿈("`\n`")으로 끝냅니다. Microsoft Windows에서 실행되는 서버는 대신 캐리지 리턴/줄바꿈("`\r\n`")을 출력하지만, 서버 파일로의 `COPY`에만 해당합니다. 플랫폼 간 일관성을 위해 `COPY TO STDOUT`은 서버 플랫폼에 관계없이 항상 "`\n`"을 보냅니다. `COPY FROM`은 줄바꿈, 캐리지 리턴, 캐리지 리턴/줄바꿈으로 끝나는 줄을 처리할 수 있습니다. 데이터로 의도했지만 백슬래시를 붙이지 않은 줄바꿈이나 캐리지 리턴으로 인한 오류 위험을 줄이기 위해, 입력의 줄 끝이 모두 같지 않으면 `COPY FROM`은 오류를 보고합니다.

### CSV 형식 {#SQL-COPY-CSV-FORMAT}

이 형식 옵션은 스프레드시트와 같은 다른 많은 프로그램에서 사용하는 쉼표로 구분된 값(`CSV`) 파일 형식을 가져오고 내보내는 데 사용됩니다. PostgreSQL의 표준 텍스트 형식에서 사용하는 이스케이프 규칙 대신, 일반적인 `CSV` 이스케이프 메커니즘을 생성하고 인식합니다.

각 레코드의 값은 `DELIMITER` 문자로 구분됩니다. 값에 구분자 문자, `QUOTE` 문자, `NULL` 문자열, 캐리지 리턴, 줄바꿈 문자가 들어 있으면, 전체 값의 앞뒤에 `QUOTE` 문자를 붙이고, 값 안에 나타나는 모든 `QUOTE` 문자나 `ESCAPE` 문자 앞에 이스케이프 문자를 붙입니다. `FORCE_QUOTE`를 사용하여 특정 열에서 `NULL`이 아닌 값을 출력할 때 강제로 따옴표를 사용할 수도 있습니다.

`CSV` 형식에는 `NULL` 값을 빈 문자열과 구별하는 표준 방법이 없습니다. PostgreSQL의 `COPY`는 따옴표로 이를 처리합니다. `NULL`은 `NULL` 매개변수 문자열로 출력되고 따옴표로 묶이지 않으며, `NULL` 매개변수 문자열과 일치하는 `NULL`이 아닌 값은 따옴표로 묶입니다. 예를 들어 기본 설정에서 `NULL`은 따옴표로 묶이지 않은 빈 문자열로 쓰이고, 빈 문자열 데이터 값은 큰따옴표(`""`)로 쓰입니다. 값을 읽을 때도 비슷한 규칙을 따릅니다. `FORCE_NOT_NULL`을 사용하여 특정 열에 대한 `NULL` 입력 비교를 막을 수 있습니다. `FORCE_NULL`을 사용하여 따옴표로 묶인 null 문자열 데이터 값을 `NULL`로 변환할 수도 있습니다.

`CSV` 형식에서 백슬래시는 특수 문자가 아니므로, 텍스트 모드에서 사용하는 데이터 끝 표시(`\.`)는 `CSV` 데이터를 읽을 때 보통 특별하게 취급되지 않습니다. 예외적으로 psql은 텍스트 모드이든 `CSV` 모드이든 `\.`만 들어 있는 줄에서 `COPY FROM STDIN` 작업(즉, SQL 스크립트에서 인라인 `COPY` 데이터를 읽는 것)을 종료합니다.

!!! note "Note"

    v18 이전의 PostgreSQL 버전은 별도의 파일에서 읽을 때도 항상 따옴표로 묶이지 않은 `\.`를 데이터 끝 표시로 인식했습니다. 이전 버전과의 호환성을 위해 `COPY TO`는 `\.`가 한 줄에 단독으로 있으면 더 이상 필요하지 않더라도 따옴표로 묶습니다.

!!! note "Note"

    `CSV` 형식에서는 모든 문자가 의미가 있습니다. 공백이나 `DELIMITER`가 아닌 다른 문자로 둘러싸인 따옴표로 묶인 값에는 그 문자들이 포함됩니다. 이 때문에 `CSV` 줄을 고정된 폭까지 공백으로 채우는 시스템에서 데이터를 가져오면 오류가 발생할 수 있습니다. 이런 상황이 발생하면 데이터를 PostgreSQL로 가져오기 전에 `CSV` 파일을 전처리하여 후행 공백을 제거해야 할 수 있습니다.

!!! note "Note"

    `CSV` 형식은 캐리지 리턴과 줄바꿈이 포함된 따옴표로 묶인 값이 있는 `CSV` 파일을 인식하고 생성합니다. 따라서 이 파일은 텍스트 형식 파일처럼 엄격하게 테이블 행마다 한 줄씩은 아닙니다.

!!! note "Note"

    많은 프로그램이 이상하고 때로는 비정상적인 `CSV` 파일을 생성하므로, 이 파일 형식은 표준이라기보다 관례에 가깝습니다. 따라서 이 메커니즘을 사용하여 가져올 수 없는 파일을 만날 수 있으며, `COPY`가 다른 프로그램이 처리할 수 없는 파일을 생성할 수도 있습니다.

### 바이너리 형식 {#SQL-COPY-BINARY-FORMAT}

`binary` 형식 옵션을 사용하면 모든 데이터가 텍스트가 아니라 바이너리 형식으로 저장되고 읽힙니다. 텍스트와 `CSV` 형식보다 다소 빠르지만, 바이너리 형식 파일은 시스템 아키텍처와 PostgreSQL 버전 사이에서 이식성이 떨어집니다. 또한 바이너리 형식은 데이터 타입에 매우 종속적입니다. 예를 들어 `smallint` 열에서 바이너리 데이터를 출력하여 `integer` 열로 읽어 들이는 것은 텍스트 형식에서는 잘 작동하지만 바이너리 형식에서는 작동하지 않습니다.

`binary` 파일 형식은 파일 헤더, 행 데이터가 들어 있는 0개 이상의 튜플, 파일 트레일러로 구성됩니다. 헤더와 데이터는 네트워크 바이트 순서로 되어 있습니다.

!!! note "Note"

    7.4 이전의 PostgreSQL 릴리스는 다른 바이너리 파일 형식을 사용했습니다.

#### 파일 헤더

파일 헤더는 15바이트의 고정 필드와 그 뒤에 오는 가변 길이 헤더 확장 영역으로 구성됩니다. 고정 필드는 다음과 같습니다.

시그니처
:   11바이트 시퀀스 `PGCOPY\n\377\r\n\0`입니다. 0 바이트는 시그니처의 필수 부분이라는 점에 유의하세요. (이 시그니처는 8비트를 온전히 보존하지 않는 전송으로 훼손된 파일을 쉽게 식별할 수 있도록 설계되었습니다. 줄 끝 변환 필터, 누락된 0 바이트, 누락된 상위 비트, 패리티 변경이 있으면 이 시그니처가 바뀝니다.)

플래그 필드
:   파일 형식의 중요한 측면을 나타내는 32비트 정수 비트 마스크입니다. 비트는 0(LSB)부터 31(MSB)까지 번호가 매겨집니다. 이 필드는 파일 형식에 사용되는 모든 정수 필드와 마찬가지로 네트워크 바이트 순서(최상위 바이트가 먼저)로 저장된다는 점에 유의하세요. 비트 16~31은 중대한 파일 형식 문제를 나타내기 위해 예약되어 있습니다. 읽는 쪽은 이 범위에서 예상하지 못한 비트가 설정된 것을 발견하면 중단해야 합니다. 비트 0~15는 하위 호환되는 형식 문제를 알리기 위해 예약되어 있습니다. 읽는 쪽은 이 범위에 설정된 예상하지 못한 비트를 단순히 무시해야 합니다. 현재 플래그 비트는 하나만 정의되어 있으며, 나머지는 0이어야 합니다.

    비트 16
    :   1이면 데이터에 OID가 포함되고, 0이면 포함되지 않습니다. oid 시스템 열은 PostgreSQL에서 더 이상 지원되지 않지만, 형식에는 여전히 이 표시자가 들어 있습니다.

헤더 확장 영역 길이
:   자신을 제외한 헤더 나머지 부분의 바이트 단위 길이인 32비트 정수입니다. 현재 이 값은 0이며 첫 번째 튜플이 바로 이어집니다. 향후 형식이 변경되면 헤더에 추가 데이터가 있을 수 있습니다. 읽는 쪽은 처리 방법을 모르는 헤더 확장 데이터를 조용히 건너뛰어야 합니다.

헤더 확장 영역에는 자기 식별 청크의 시퀀스가 들어갈 것으로 구상되어 있습니다. 플래그 필드는 읽는 쪽에 확장 영역에 무엇이 있는지 알리기 위한 것이 아닙니다. 헤더 확장 내용의 구체적인 설계는 이후 릴리스로 남겨 둡니다.

이 설계는 하위 호환되는 헤더 추가(헤더 확장 청크를 추가하거나 하위 플래그 비트를 설정)와 하위 호환되지 않는 변경(그러한 변경을 알리기 위해 상위 플래그 비트를 설정하고, 필요하면 확장 영역에 지원 데이터를 추가)을 모두 허용합니다.

#### 튜플

각 튜플은 튜플의 필드 수를 나타내는 16비트 정수로 시작합니다. (현재 테이블의 모든 튜플은 같은 수를 갖지만, 항상 그런 것은 아닐 수 있습니다.) 그런 다음 튜플의 각 필드에 대해 32비트 길이 워드와 그 뒤에 그만큼의 바이트의 필드 데이터가 반복됩니다. (길이 워드는 자신을 포함하지 않으며 0일 수 있습니다.) 특수한 경우로 -1은 NULL 필드 값을 나타냅니다. NULL인 경우에는 값 바이트가 뒤따르지 않습니다.

필드 사이에는 정렬 패딩이나 다른 추가 데이터가 없습니다.

현재 바이너리 형식 파일의 모든 데이터 값은 바이너리 형식(형식 코드 1)인 것으로 가정합니다. 향후 확장에서 열별 형식 코드를 지정할 수 있는 헤더 필드를 추가할 수 있을 것으로 예상됩니다.

실제 튜플 데이터에 적절한 바이너리 형식을 결정하려면 PostgreSQL 소스, 특히 각 열 데이터 타입에 대한 `*send`와 `*recv` 함수를 참고해야 합니다(일반적으로 이 함수들은 소스 배포판의 `src/backend/utils/adt/` 디렉터리에 있습니다).

파일에 OID가 포함되어 있으면 OID 필드가 필드 수 워드 바로 뒤에 옵니다. 필드 수에 포함되지 않는다는 점을 제외하면 일반 필드입니다. oid 시스템 열은 현재 버전의 PostgreSQL에서 지원되지 않는다는 점에 유의하세요.

#### 파일 트레일러

파일 트레일러는 -1이 들어 있는 16비트 정수 워드로 구성됩니다. 이는 튜플의 필드 수 워드와 쉽게 구별됩니다.

읽는 쪽은 필드 수 워드가 -1도 아니고 예상되는 열 수도 아니면 오류를 보고해야 합니다. 이는 어떤 이유로든 데이터와 동기화가 어긋나는 것을 추가로 검사합니다.

## 예제 {#SQL-COPY-EXAMPLES}

다음 예제는 세로 막대(`|`)를 필드 구분자로 사용하여 테이블을 클라이언트로 복사합니다.

```sql
COPY country TO STDOUT (DELIMITER '|');
```

`FORCE_ARRAY` 옵션을 활성화하면 전체 출력이 행을 쉼표로 구분한 단일 JSON 배열로 감싸집니다.

```sql
COPY (SELECT * FROM (VALUES(1),(2)) val(id)) TO STDOUT  (FORMAT JSON, FORCE_ARRAY);
```

출력은 다음과 같습니다.

```text
[
 {"id":1}
,{"id":2}
]
```

파일에서 `country` 테이블로 데이터를 복사하려면 다음과 같이 합니다.

```sql
COPY country FROM '/usr1/proj/bray/sql/country_data';
```

이름이 'A'로 시작하는 국가만 파일로 복사하려면 다음과 같이 합니다.

```sql
COPY (SELECT * FROM country WHERE country_name LIKE 'A%') TO '/usr1/proj/bray/sql/a_list_countries.copy';
```

압축된 파일로 복사하려면 외부 압축 프로그램을 통해 출력을 파이프할 수 있습니다.

```sql
COPY country TO PROGRAM 'gzip > /usr1/proj/bray/sql/country_data.gz';
```

다음은 `STDIN`에서 테이블로 복사하기에 적합한 데이터의 예입니다.

```text
AF      AFGHANISTAN
AL      ALBANIA
DZ      ALGERIA
ZM      ZAMBIA
ZW      ZIMBABWE
```

각 줄의 공백은 실제로는 탭 문자라는 점에 유의하세요.

다음은 같은 데이터를 바이너리 형식으로 출력한 것입니다. 데이터는 Unix 유틸리티 `od -c`로 필터링한 후의 모습입니다. 테이블에는 열이 세 개 있습니다. 첫 번째는 `char(2)` 타입, 두 번째는 `text` 타입, 세 번째는 `integer` 타입입니다. 모든 행의 세 번째 열은 null 값입니다.

```text
0000000   P   G   C   O   P   Y  \n 377  \r  \n  \0  \0  \0  \0  \0  \0
0000020  \0  \0  \0  \0 003  \0  \0  \0 002   A   F  \0  \0  \0 013   A
0000040   F   G   H   A   N   I   S   T   A   N 377 377 377 377  \0 003
0000060  \0  \0  \0 002   A   L  \0  \0  \0 007   A   L   B   A   N   I
0000100   A 377 377 377 377  \0 003  \0  \0  \0 002   D   Z  \0  \0  \0
0000120 007   A   L   G   E   R   I   A 377 377 377 377  \0 003  \0  \0
0000140  \0 002   Z   M  \0  \0  \0 006   Z   A   M   B   I   A 377 377
0000160 377 377  \0 003  \0  \0  \0 002   Z   W  \0  \0  \0  \b   Z   I
0000200   M   B   A   B   W   E 377 377 377 377 377 377
```

## 호환성 {#SQL-COPY-COMPATIBILITY}

SQL 표준에는 `COPY` 문이 없습니다.

다음 구문은 PostgreSQL 버전 9.0 이전에 사용되었으며 여전히 지원됩니다.

```text
COPY table_name [ ( column_name [, ...] ) ]
    FROM { 'filename' | STDIN }
    [ [ WITH ]
          [ BINARY ]
          [ DELIMITER [ AS ] 'delimiter_character' ]
          [ NULL [ AS ] 'null_string' ]
          [ CSV [ HEADER ]
                [ QUOTE [ AS ] 'quote_character' ]
                [ ESCAPE [ AS ] 'escape_character' ]
                [ FORCE NOT NULL column_name [, ...] ] ] ]

COPY { table_name [ ( column_name [, ...] ) ] | ( query ) }
    TO { 'filename' | STDOUT }
    [ [ WITH ]
          [ BINARY ]
          [ DELIMITER [ AS ] 'delimiter_character' ]
          [ NULL [ AS ] 'null_string' ]
          [ CSV [ HEADER ]
                [ QUOTE [ AS ] 'quote_character' ]
                [ ESCAPE [ AS ] 'escape_character' ]
                [ FORCE QUOTE { column_name [, ...] | * } ] ] ]
```

이 구문에서 `BINARY`와 `CSV`는 `FORMAT` 옵션의 인수가 아니라 독립적인 키워드로 취급된다는 점에 유의하세요.

다음 구문은 PostgreSQL 버전 7.3 이전에 사용되었으며 여전히 지원됩니다.

```text
COPY [ BINARY ] table_name
    FROM { 'filename' | STDIN }
    [ [USING] DELIMITERS 'delimiter_character' ]
    [ WITH NULL AS 'null_string' ]

COPY [ BINARY ] table_name
    TO { 'filename' | STDOUT }
    [ [USING] DELIMITERS 'delimiter_character' ]
    [ WITH NULL AS 'null_string' ]
```

## 함께 보기

-   [27.4.3절](progress-reporting.md#COPY-PROGRESS-REPORTING)
