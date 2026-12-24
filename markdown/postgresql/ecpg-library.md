<!-- 원문: https://www.postgresql.org/docs/19/ecpg-library.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 34.11. 라이브러리 함수 {#ECPG-LIBRARY}

`libecpg` 라이브러리에는 주로 임베디드 SQL 명령으로 표현된 기능을 구현하는 데 사용되는 "숨겨진" 함수가 들어 있습니다. 하지만 직접 호출하면 유용한 함수도 몇 개 있습니다. 이렇게 하면 코드의 이식성이 없어진다는 점에 유의하세요.

-   `ECPGdebug(int on, FILE *stream)`은 첫 번째 인수를 0이 아닌 값으로 하여 호출하면 디버그 로깅을 켭니다. 디버그 로깅은 `stream`에 이루어집니다. 로그에는 모든 입력 변수가 삽입된 모든 SQL 문과 PostgreSQL 서버의 결과가 들어 있습니다. 이는 SQL 문의 오류를 찾을 때 매우 유용할 수 있습니다.

    !!! note "Note"

        Windows에서는 ecpg 라이브러리와 애플리케이션이 서로 다른 플래그로 컴파일되면, `FILE` 포인터의 내부 표현이 다르기 때문에 이 함수 호출이 애플리케이션을 비정상 종료시킵니다. 구체적으로 멀티스레드/단일 스레드, 릴리스/디버그, 정적/동적 플래그가 라이브러리와 그 라이브러리를 사용하는 모든 애플리케이션에서 같아야 합니다.

-   `ECPGget_PGconn(const char *connection_name)`은 주어진 이름으로 식별되는 라이브러리 데이터베이스 연결 핸들을 반환합니다. `connection_name`을 `NULL`로 설정하면 현재 연결 핸들을 반환합니다. 연결 핸들을 식별할 수 없으면 함수는 `NULL`을 반환합니다. 필요하면 반환된 연결 핸들을 사용하여 libpq의 다른 함수를 호출할 수 있습니다.

    !!! note "Note"

        ecpg에서 만든 데이터베이스 연결 핸들을 libpq 루틴으로 직접 조작하는 것은 좋지 않습니다.

-   `ECPGtransactionStatus(const char *connection_name)`은 `connection_name`으로 식별되는 주어진 연결의 현재 트랜잭션 상태를 반환합니다. 반환되는 상태 코드에 대한 자세한 내용은 [32.2절](libpq-status.md)과 libpq의 [`PQtransactionStatus`](libpq-status.md#LIBPQ-PQTRANSACTIONSTATUS)를 참고하세요.

-   `ECPGstatus(int lineno, const char* connection_name)`은 데이터베이스에 연결되어 있으면 true를, 그렇지 않으면 false를 반환합니다. 단일 연결을 사용하고 있으면 `connection_name`은 `NULL`일 수 있습니다.
