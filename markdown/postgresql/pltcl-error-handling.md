<!-- 원문: https://www.postgresql.org/docs/19/pltcl-error-handling.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 42.8. PL/Tcl의 오류 처리 {#PLTCL-ERROR-HANDLING}

PL/Tcl 함수 안에 있거나 그 함수가 호출한 Tcl 코드는 유효하지 않은 작업을 실행하거나 Tcl `error` 명령 또는 PL/Tcl의 `elog` 명령으로 오류를 생성하여 오류를 발생시킬 수 있습니다. 이러한 오류는 Tcl 안에서 Tcl `catch` 명령을 사용하여 잡을 수 있습니다. 오류를 잡지 않아 PL/Tcl 함수 실행의 최상위 수준까지 전파되면, 함수를 호출한 쿼리에서 SQL 오류로 보고됩니다.

반대로 PL/Tcl의 `spi_exec`, `spi_prepare`, `spi_execp` 명령 안에서 발생하는 SQL 오류는 Tcl 오류로 보고되므로 Tcl의 `catch` 명령으로 잡을 수 있습니다. (이 PL/Tcl 명령들은 각각 서브트랜잭션에서 SQL 작업을 실행하며, 오류가 발생하면 서브트랜잭션이 롤백되므로 부분적으로 완료된 작업은 자동으로 정리됩니다.) 이번에도 오류를 잡지 않아 최상위 수준까지 전파되면 다시 SQL 오류가 됩니다.

Tcl은 Tcl 프로그램이 해석하기 쉬운 형식으로 오류에 관한 추가 정보를 나타낼 수 있는 `errorCode` 변수를 제공합니다. 내용은 Tcl 리스트 형식이며, 첫 번째 단어는 오류를 보고하는 하위 시스템이나 라이브러리를 식별합니다. 그 뒤의 내용은 개별 하위 시스템이나 라이브러리에 맡겨집니다. PL/Tcl 명령이 보고한 데이터베이스 오류의 경우, 첫 번째 단어는 `POSTGRES`, 두 번째 단어는 PostgreSQL 버전 번호이고, 추가 단어는 오류에 관한 상세 정보를 제공하는 필드 이름/값 쌍입니다. `SQLSTATE`, `condition`, `message` 필드는 항상 제공됩니다(처음 두 필드는 [부록 A](errcodes-appendix.md)에 나온 오류 코드와 조건 이름을 나타냅니다). 존재할 수 있는 필드로는 `detail`, `hint`, `context`, `schema`, `table`, `column`, `datatype`, `constraint`, `statement`, `cursor_position`, `filename`, `lineno`, `funcname`이 있습니다.

PL/Tcl의 `errorCode` 정보를 다루는 편리한 방법은 이를 배열에 로드하여 필드 이름이 배열 첨자가 되게 하는 것입니다. 이를 수행하는 코드는 다음과 같을 수 있습니다.

```text
if {[catch { spi_exec $sql_command }]} {
    if {[lindex $::errorCode 0] == "POSTGRES"} {
        array set errorArray $::errorCode
        if {$errorArray(condition) == "undefined_table"} {
            # deal with missing table
        } else {
            # deal with some other type of SQL error
        }
    }
}
```

(이중 콜론은 `errorCode`가 전역 변수임을 명시적으로 지정합니다.)
