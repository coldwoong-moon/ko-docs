<!-- 원문: https://www.postgresql.org/docs/19/spi-interface-support.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 45.2. 인터페이스 지원 함수 {#SPI-INTERFACE-SUPPORT}

여기에서 설명하는 함수는 `SPI_execute`와 다른 SPI 함수가 반환한 결과 집합에서 정보를 추출하는 인터페이스를 제공합니다.

이 절에서 설명하는 모든 함수는 연결된 C 함수와 연결되지 않은 C 함수 모두에서 사용할 수 있습니다.

**목차**

-   [SPI_fname](spi-spi-fname.md): 지정한 열 번호의 열 이름을 확인합니다
-   [SPI_fnumber](spi-spi-fnumber.md): 지정한 열 이름의 열 번호를 확인합니다
-   [SPI_getvalue](spi-spi-getvalue.md): 지정한 열의 문자열 값을 반환합니다
-   [SPI_getbinval](spi-spi-getbinval.md): 지정한 열의 바이너리 값을 반환합니다
-   [SPI_gettype](spi-spi-gettype.md): 지정한 열의 데이터 타입 이름을 반환합니다
-   [SPI_gettypeid](spi-spi-gettypeid.md): 지정한 열의 데이터 타입 OID를 반환합니다
-   [SPI_getrelname](spi-spi-getrelname.md): 지정한 릴레이션의 이름을 반환합니다
-   [SPI_getnspname](spi-spi-getnspname.md): 지정한 릴레이션의 네임스페이스를 반환합니다
-   [SPI_result_code_string](spi-spi-result-code-string.md): 오류 코드를 문자열로 반환합니다
