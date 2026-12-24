<!-- 원문: https://www.postgresql.org/docs/19/spi-interface.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 45.1. 인터페이스 함수 {#SPI-INTERFACE}

**목차**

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
