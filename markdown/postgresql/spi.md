<!-- 원문: https://www.postgresql.org/docs/19/spi.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 45장. 서버 프로그래밍 인터페이스 {#SPI}

*서버 프로그래밍 인터페이스(Server Programming Interface)*(SPI)는 사용자 정의 C 함수의 작성자가 함수나 프로시저 안에서 SQL 명령을 실행할 수 있게 합니다. SPI는 파서, 플래너, 실행기에 대한 접근을 단순하게 하는 인터페이스 함수의 집합입니다. SPI는 일부 메모리 관리도 수행합니다.

!!! note "Note"

    사용할 수 있는 절차적 언어는 함수에서 SQL 명령을 실행하는 다양한 수단을 제공합니다. 이러한 기능의 대부분은 SPI에 기반하므로, 이 문서는 그 언어의 사용자에게도 유용할 수 있습니다.

SPI를 통해 호출한 명령이 실패하면 제어가 C 함수로 반환되지 않는다는 점에 유의하세요. 대신 C 함수가 실행되는 트랜잭션이나 서브트랜잭션이 롤백됩니다. (대부분의 SPI 함수에 문서화된 오류 반환 관례가 있다는 점을 생각하면 이는 의외로 보일 수 있습니다. 하지만 그 관례는 SPI 함수 자체 안에서 감지된 오류에만 적용됩니다.) 실패할 수 있는 SPI 호출을 둘러싸는 자체 서브트랜잭션을 설정하면 오류 뒤에 제어를 되찾을 수 있습니다.

SPI 함수는 성공하면 음수가 아닌 결과를 반환합니다(아래에서 설명하는 대로 반환된 정수 값을 통하거나 전역 변수 `SPI_result`에 담아 반환합니다). 오류가 발생하면 음수 결과나 `NULL`이 반환됩니다.

SPI를 사용하는 소스 코드 파일은 헤더 파일 `executor/spi.h`를 포함해야 합니다.

**목차**

-   [45.1. 인터페이스 함수](spi-interface.md)
    -   [SPI_connect](spi-spi-connect.md): C 함수를 SPI 관리자에 연결합니다
    -   [SPI_finish](spi-spi-finish.md): C 함수를 SPI 관리자에서 연결 해제합니다
    -   [SPI_execute](spi-spi-execute.md): 명령을 실행합니다
    -   [SPI_exec](spi-spi-exec.md): 읽기/쓰기 명령을 실행합니다
    -   [SPI_execute_extended](spi-spi-execute-extended.md): 별도로 전달하는 매개변수를 사용하여 명령을 실행합니다
    -   [SPI_execute_with_args](spi-spi-execute-with-args.md): 별도로 전달하는 매개변수를 사용하여 명령을 실행합니다
    -   [SPI_prepare](spi-spi-prepare.md): 문을 아직 실행하지 않고 준비합니다
    -   [SPI_prepare_cursor](spi-spi-prepare-cursor.md): 문을 아직 실행하지 않고 준비합니다
    -   [SPI_prepare_extended](spi-spi-prepare-extended.md): 문을 아직 실행하지 않고 준비합니다
    -   [SPI_prepare_params](spi-spi-prepare-params.md): 문을 아직 실행하지 않고 준비합니다
    -   [SPI_getargcount](spi-spi-getargcount.md): `SPI_prepare`로 준비한 문에 필요한 인수의 개수를 반환합니다
    -   [SPI_getargtypeid](spi-spi-getargtypeid.md): `SPI_prepare`로 준비한 문의 인수에 대한 데이터 타입 OID를 반환합니다
    -   [SPI_is_cursor_plan](spi-spi-is-cursor-plan.md): `SPI_prepare`로 준비한 문을 `SPI_cursor_open`과 함께 사용할 수 있으면 `true`를 반환합니다
    -   [SPI_execute_plan](spi-spi-execute-plan.md): `SPI_prepare`로 준비한 문을 실행합니다
    -   [SPI_execute_plan_extended](spi-spi-execute-plan-extended.md): `SPI_prepare`로 준비한 문을 실행합니다
    -   [SPI_execute_plan_with_paramlist](spi-spi-execute-plan-with-paramlist.md): `SPI_prepare`로 준비한 문을 실행합니다
    -   [SPI_execp](spi-spi-execp.md): 문을 읽기/쓰기 모드로 실행합니다
    -   [SPI_cursor_open](spi-spi-cursor-open.md): `SPI_prepare`로 생성한 문을 사용하여 커서를 설정합니다
    -   [SPI_cursor_open_with_args](spi-spi-cursor-open-with-args.md): 쿼리와 매개변수를 사용하여 커서를 설정합니다
    -   [SPI_cursor_open_with_paramlist](spi-spi-cursor-open-with-paramlist.md): 매개변수를 사용하여 커서를 설정합니다
    -   [SPI_cursor_parse_open](spi-spi-cursor-parse-open.md): 쿼리 문자열과 매개변수를 사용하여 커서를 설정합니다
    -   [SPI_cursor_find](spi-spi-cursor-find.md): 이름으로 기존 커서를 찾습니다
    -   [SPI_cursor_fetch](spi-spi-cursor-fetch.md): 커서에서 일부 행을 가져옵니다
    -   [SPI_cursor_move](spi-spi-cursor-move.md): 커서를 이동합니다
    -   [SPI_scroll_cursor_fetch](spi-spi-scroll-cursor-fetch.md): 커서에서 일부 행을 가져옵니다
    -   [SPI_scroll_cursor_move](spi-spi-scroll-cursor-move.md): 커서를 이동합니다
    -   [SPI_cursor_close](spi-spi-cursor-close.md): 커서를 닫습니다
    -   [SPI_keepplan](spi-spi-keepplan.md): 준비된 문을 저장합니다
    -   [SPI_saveplan](spi-spi-saveplan.md): 준비된 문을 저장합니다
    -   [SPI_register_relation](spi-spi-register-relation.md): 임시 이름 있는 릴레이션을 SPI 쿼리에서 이름으로 사용할 수 있게 합니다
    -   [SPI_unregister_relation](spi-spi-unregister-relation.md): 임시 이름 있는 릴레이션을 레지스트리에서 제거합니다
    -   [SPI_register_trigger_data](spi-spi-register-trigger-data.md): 임시 트리거 데이터를 SPI 쿼리에서 사용할 수 있게 합니다
-   [45.2. 인터페이스 지원 함수](spi-interface-support.md)
    -   [SPI_fname](spi-spi-fname.md): 지정한 열 번호의 열 이름을 확인합니다
    -   [SPI_fnumber](spi-spi-fnumber.md): 지정한 열 이름의 열 번호를 확인합니다
    -   [SPI_getvalue](spi-spi-getvalue.md): 지정한 열의 문자열 값을 반환합니다
    -   [SPI_getbinval](spi-spi-getbinval.md): 지정한 열의 바이너리 값을 반환합니다
    -   [SPI_gettype](spi-spi-gettype.md): 지정한 열의 데이터 타입 이름을 반환합니다
    -   [SPI_gettypeid](spi-spi-gettypeid.md): 지정한 열의 데이터 타입 OID를 반환합니다
    -   [SPI_getrelname](spi-spi-getrelname.md): 지정한 릴레이션의 이름을 반환합니다
    -   [SPI_getnspname](spi-spi-getnspname.md): 지정한 릴레이션의 네임스페이스를 반환합니다
    -   [SPI_result_code_string](spi-spi-result-code-string.md): 오류 코드를 문자열로 반환합니다
-   [45.3. 메모리 관리](spi-memory.md)
    -   [SPI_palloc](spi-spi-palloc.md): 상위 실행기 컨텍스트에 메모리를 할당합니다
    -   [SPI_repalloc](spi-realloc.md): 상위 실행기 컨텍스트에서 메모리를 재할당합니다
    -   [SPI_pfree](spi-spi-pfree.md): 상위 실행기 컨텍스트에서 메모리를 해제합니다
    -   [SPI_copytuple](spi-spi-copytuple.md): 상위 실행기 컨텍스트에 행의 사본을 만듭니다
    -   [SPI_returntuple](spi-spi-returntuple.md): 튜플을 Datum으로 반환할 준비를 합니다
    -   [SPI_modifytuple](spi-spi-modifytuple.md): 주어진 행의 선택된 필드를 교체하여 행을 생성합니다
    -   [SPI_freetuple](spi-spi-freetuple.md): 상위 실행기 컨텍스트에 할당된 행을 해제합니다
    -   [SPI_freetuptable](spi-spi-freetupletable.md): `SPI_execute`나 비슷한 함수가 생성한 행 집합을 해제합니다
    -   [SPI_freeplan](spi-spi-freeplan.md): 이전에 저장한 준비된 문을 해제합니다
-   [45.4. 트랜잭션 관리](spi-transaction.md)
    -   [SPI_commit](spi-spi-commit.md): 현재 트랜잭션을 커밋합니다
    -   [SPI_rollback](spi-spi-rollback.md): 현재 트랜잭션을 중단합니다
    -   [SPI_start_transaction](spi-spi-start-transaction.md): 더 이상 사용하지 않는 함수입니다
-   [45.5. 데이터 변경의 가시성](spi-visibility.md)
-   [45.6. 예제](spi-examples.md)
