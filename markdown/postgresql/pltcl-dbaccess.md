<!-- 원문: https://www.postgresql.org/docs/19/pltcl-dbaccess.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 42.5. PL/Tcl에서 데이터베이스 접근하기 {#PLTCL-DBACCESS}

이 절에서는 구문 개요의 선택적 요소를 나타낼 때 대괄호 대신 물음표를 사용하는 일반적인 Tcl 관례를 따릅니다. PL/Tcl 함수의 본문에서 데이터베이스에 접근하는 데 다음 명령을 사용할 수 있습니다.

`spi_exec ?-count n? ?-array name? command ?loop-body?`
:   문자열로 주어진 SQL 명령을 실행합니다. 명령에 오류가 있으면 오류가 발생합니다. 그렇지 않으면 `spi_exec`의 반환 값은 명령이 처리한(선택, 삽입, 갱신, 삭제한) 행의 개수이며, 명령이 유틸리티 문이면 0입니다. 또한 명령이 `SELECT` 문이면 선택된 열의 값이 아래에서 설명하는 대로 Tcl 변수에 저장됩니다.

    선택적인 `-count` 값은 쿼리에 `LIMIT` 절이 포함된 것과 거의 같이 `n`개의 행을 가져오면 중지하도록 `spi_exec`에 지시합니다. `n`이 0이면 `-count`를 생략한 것과 마찬가지로 쿼리를 완료될 때까지 실행합니다.

    명령이 `SELECT` 문이면 결과 열의 값이 열 이름을 딴 Tcl 변수에 저장됩니다. `-array` 옵션을 제공하면 열 값은 대신 열 이름을 배열 인덱스로 사용하여 지정된 연관 배열의 요소에 저장됩니다. 또한 결과 안의 현재 행 번호(0부터 셈)가 "`.tupno`"라는 배열 요소에 저장됩니다. 단, 그 이름이 결과의 열 이름으로 사용 중인 경우는 제외합니다.

    명령이 `SELECT` 문이고 `loop-body` 스크립트를 제공하지 않으면 결과의 첫 번째 행만 Tcl 변수나 배열 요소에 저장됩니다. 나머지 행은 있더라도 무시됩니다. 쿼리가 행을 반환하지 않으면 아무것도 저장되지 않습니다. (이 경우는 `spi_exec`의 결과를 확인하여 감지할 수 있습니다.) 예를 들면 다음과 같습니다.

    ```text
    spi_exec "SELECT count(*) AS cnt FROM pg_proc"
    ```

    이는 Tcl 변수 `$cnt`를 `pg_proc` 시스템 카탈로그의 행 개수로 설정합니다.

    선택적인 `loop-body` 인수를 제공하면, 이는 쿼리 결과의 각 행마다 한 번씩 실행되는 Tcl 스크립트입니다. (주어진 명령이 `SELECT`가 아니면 `loop-body`는 무시됩니다.) 각 반복 전에 현재 행의 열 값이 Tcl 변수나 배열 요소에 저장됩니다. 예를 들면 다음과 같습니다.

    ```text
    spi_exec -array C "SELECT * FROM pg_class" {
        elog DEBUG "have table $C(relname)"
    }
    ```

    이는 `pg_class`의 모든 행에 대해 로그 메시지를 출력합니다. 이 기능은 다른 Tcl 반복 구문과 비슷하게 동작합니다. 특히 루프 본문 안에서 `continue`와 `break`가 일반적인 방식으로 동작합니다.

    쿼리 결과의 열이 널이면 그 열의 대상 변수는 설정되는 대신 "설정 해제"됩니다.

`spi_prepare query typelist`
:   나중에 실행할 쿼리 플랜을 준비하고 저장합니다. 저장된 플랜은 현재 세션의 수명 동안 유지됩니다.

    쿼리는 매개변수, 즉 플랜을 실제로 실행할 때마다 제공되는 값의 자리 표시자를 사용할 수 있습니다. 쿼리 문자열에서는 `$1` ... `$n` 기호로 매개변수를 참조합니다. 쿼리가 매개변수를 사용하면 매개변수 타입의 이름을 Tcl 리스트로 제공해야 합니다. (매개변수를 사용하지 않으면 `typelist`에 빈 리스트를 적습니다.)

    `spi_prepare`의 반환 값은 이후의 `spi_execp` 호출에서 사용할 쿼리 ID입니다. 예제는 `spi_execp`를 참고하세요.

`spi_execp ?-count n? ?-array name? ?-nulls string? queryid ?value-list? ?loop-body?`
:   이전에 `spi_prepare`로 준비한 쿼리를 실행합니다. `queryid`는 `spi_prepare`가 반환한 ID입니다. 쿼리가 매개변수를 참조하면 `value-list`를 제공해야 합니다. 이는 매개변수의 실제 값으로 이루어진 Tcl 리스트입니다. 이 리스트의 길이는 이전에 `spi_prepare`에 제공한 매개변수 타입 리스트와 같아야 합니다. 쿼리에 매개변수가 없으면 `value-list`를 생략합니다.

    `-nulls`의 선택적인 값은 어떤 매개변수가 널 값인지 `spi_execp`에 알려 주는, 공백과 `'n'` 문자로 이루어진 문자열입니다. 제공하는 경우 길이가 `value-list`와 정확히 같아야 합니다. 제공하지 않으면 모든 매개변수 값이 널이 아닙니다.

    쿼리와 매개변수를 지정하는 방식을 제외하면 `spi_execp`는 `spi_exec`와 똑같이 동작합니다. `-count`, `-array`, `loop-body` 옵션은 같으며 결과 값도 같습니다.

    다음은 준비된 플랜을 사용하는 PL/Tcl 함수의 예입니다.

    ```sql
    CREATE FUNCTION t1_count(integer, integer) RETURNS integer AS $$
        if {![ info exists GD(plan) ]} {
            # prepare the saved plan on the first call
            set GD(plan) [ spi_prepare \
                    "SELECT count(*) AS cnt FROM t1 WHERE num >= \$1 AND num <= \$2" \
                    [ list int4 int4 ] ]
        }
        spi_execp -count 1 $GD(plan) [ list $1 $2 ]
        return $cnt
    $$ LANGUAGE pltcl;
    ```

    `$n` 표시가 Tcl 변수 치환으로 대체되지 않고 `spi_prepare`에 그대로 전달되도록 하려면 `spi_prepare`에 제공하는 쿼리 문자열 안에 백슬래시가 필요합니다.

`subtransaction command`
:   `command`에 들어 있는 Tcl 스크립트를 SQL 서브트랜잭션 안에서 실행합니다. 스크립트가 오류를 반환하면, 그 전체 서브트랜잭션을 롤백한 다음 둘러싸고 있는 Tcl 코드로 오류를 반환합니다. 자세한 내용과 예제는 [42.9절](pltcl-subtransactions.md)을 참고하세요.

`quote string`
:   주어진 문자열에 있는 모든 작은따옴표와 백슬래시 문자를 두 번 겹쳐 씁니다. 이는 `spi_exec`나 `spi_prepare`에 제공하는 SQL 명령에 삽입할 문자열을 안전하게 따옴표 처리하는 데 사용할 수 있습니다. 예를 들어 다음과 같은 SQL 명령 문자열을 생각해 보세요.

    ```text
    "SELECT '$val' AS ret"
    ```

    여기서 Tcl 변수 `val`에 실제로 `doesn't`가 들어 있다고 합시다. 그러면 최종 명령 문자열은 다음과 같이 됩니다.

    ```sql
    SELECT 'doesn't' AS ret
    ```

    이는 `spi_exec`나 `spi_prepare` 중에 파싱 오류를 일으킵니다. 제대로 동작하려면 제출하는 명령에 다음이 들어 있어야 합니다.

    ```sql
    SELECT 'doesn''t' AS ret
    ```

    PL/Tcl에서는 다음을 사용하여 이를 만들 수 있습니다.

    ```text
    "SELECT '[ quote $val ]' AS ret"
    ```

    `spi_execp`의 한 가지 장점은 매개변수가 SQL 명령 문자열의 일부로 파싱되는 일이 없으므로 매개변수 값을 이렇게 따옴표 처리할 필요가 없다는 것입니다.

`elog level msg`
:   로그 메시지나 오류 메시지를 내보냅니다. 가능한 수준은 `DEBUG`, `LOG`, `INFO`, `NOTICE`, `WARNING`, `ERROR`, `FATAL`입니다. `ERROR`는 오류 상황을 발생시킵니다. 둘러싸고 있는 Tcl 코드가 이를 잡지 않으면 오류는 호출한 쿼리로 전파되어 현재 트랜잭션이나 서브트랜잭션이 중단됩니다. 이는 사실상 Tcl `error` 명령과 같습니다. `FATAL`은 트랜잭션을 중단하고 현재 세션을 종료시킵니다. (PL/Tcl 함수에서 이 오류 수준을 사용할 타당한 이유는 아마 없겠지만 완전성을 위해 제공됩니다.) 다른 수준은 우선순위 수준이 서로 다른 메시지를 생성할 뿐입니다. 특정 우선순위의 메시지를 클라이언트에 보고할지, 서버 로그에 쓸지, 또는 둘 다 할지는 [log_min_messages](runtime-config-logging.md#GUC-LOG-MIN-MESSAGES)와 [client_min_messages](runtime-config-client.md#GUC-CLIENT-MIN-MESSAGES) 구성 변수로 제어합니다. 자세한 내용은 [19장](runtime-config.md)과 [42.8절](pltcl-error-handling.md)을 참고하세요.
