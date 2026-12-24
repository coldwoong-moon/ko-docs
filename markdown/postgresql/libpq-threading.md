<!-- 원문: https://www.postgresql.org/docs/19/libpq-threading.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 32.21. 스레드 프로그램에서의 동작 {#LIBPQ-THREADING}

버전 17부터 libpq는 항상 재진입 가능하고 스레드 안전합니다. 하지만 두 스레드가 동시에 같은 `PGconn` 객체를 조작하려고 해서는 안 된다는 제한이 있습니다. 특히 같은 연결 객체를 통해 서로 다른 스레드에서 동시에 명령을 실행할 수 없습니다. (명령을 동시에 실행해야 하면 여러 연결을 사용하세요.)

`PGresult` 객체는 보통 생성된 뒤에는 읽기 전용이므로 스레드 사이에서 자유롭게 전달할 수 있습니다. 하지만 [32.12절](libpq-misc.md)이나 [32.14절](https://www.postgresql.org/docs/19/libpq-events.html)에서 설명하는 `PGresult`를 수정하는 함수를 사용하면, 같은 `PGresult`에 대한 동시 작업을 피하는 것 역시 사용자의 책임입니다.

이전 버전에서는 컴파일러 옵션에 따라 libpq를 스레드 지원과 함께 또는 스레드 지원 없이 컴파일할 수 있었습니다. 이 함수를 사용하면 libpq의 스레드 안전 상태를 조회할 수 있습니다.

<a id="LIBPQ-PQISTHREADSAFE"></a>`PQisthreadsafe`
:   libpq 라이브러리의 스레드 안전 상태를 반환합니다.

    ```text
    int PQisthreadsafe();
    ```

    libpq가 스레드 안전하면 1을, 그렇지 않으면 0을 반환합니다. 버전 17 이상에서는 항상 1을 반환합니다.

사용 중단된 함수 [`PQrequestCancel`](libpq-cancel.md#LIBPQ-PQREQUESTCANCEL)과 [`PQoidStatus`](https://www.postgresql.org/docs/19/libpq-exec.html#LIBPQ-PQOIDSTATUS)는 스레드 안전하지 않으며 멀티스레드 프로그램에서 사용하면 안 됩니다. [`PQrequestCancel`](libpq-cancel.md#LIBPQ-PQREQUESTCANCEL)은 [`PQcancelBlocking`](libpq-cancel.md#LIBPQ-PQCANCELBLOCKING)으로 대체할 수 있습니다. [`PQoidStatus`](https://www.postgresql.org/docs/19/libpq-exec.html#LIBPQ-PQOIDSTATUS)는 [`PQoidValue`](https://www.postgresql.org/docs/19/libpq-exec.html#LIBPQ-PQOIDVALUE)로 대체할 수 있습니다.

(libpq 내부에서 사용하는 것 외에) 애플리케이션 안에서 Kerberos를 사용하면, Kerberos 함수는 스레드 안전하지 않으므로 Kerberos 호출에 락을 걸어야 합니다. libpq와 애플리케이션 사이에서 협력적으로 락을 거는 방법은 libpq 소스 코드의 `PQregisterThreadLock` 함수를 참고하세요. (열려 있는 연결이 없을 때만 `PQregisterThreadLock`을 호출하는 것이 안전하다는 점에 유의하세요.) 클라이언트는 `PQgetThreadLock`으로 현재 락 콜백을 가져올 수 있습니다. 사용자 정의 콜백이 등록되어 있지 않으면 기본 콜백이 사용됩니다.

마찬가지로 애플리케이션 안에서 Curl을 사용하고, *그리고* 새 스레드를 시작하기 전에 [libcurl을 전역으로 초기화](https://curl.se/libcurl/c/curl_global_init.html)하지 않는다면, libcurl을 초기화할 수 있는 모든 코드에 (이 역시 `PQregisterThreadLock`을 통해) 협력적으로 락을 걸어야 합니다. 스레드 안전 초기화를 지원하도록 빌드된 더 최신 버전의 Curl에서는 이 제한이 해제됩니다. 그런 빌드는 버전 메타데이터에 `threadsafe` 기능이 표시되는 것으로 식별할 수 있습니다.
