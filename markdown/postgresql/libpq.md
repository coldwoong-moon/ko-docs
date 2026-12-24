<!-- 원문: https://www.postgresql.org/docs/19/libpq.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 32장. libpq: C 라이브러리 {#LIBPQ}

libpq는 PostgreSQL에 대한 C 애플리케이션 프로그래머용 인터페이스입니다. libpq는 클라이언트 프로그램이 PostgreSQL 백엔드 서버에 쿼리를 전달하고 그 쿼리의 결과를 받을 수 있게 하는 라이브러리 함수의 집합입니다.

libpq는 C++, Perl, Python, Tcl, ECPG용으로 작성된 것을 비롯한 다른 여러 PostgreSQL 애플리케이션 인터페이스의 기반 엔진이기도 합니다. 따라서 이러한 패키지 중 하나를 사용한다면 libpq 동작의 일부 측면이 중요할 것입니다. 특히 [32.15절](libpq-envars.md), [32.16절](libpq-pgpass.md), [32.19절](libpq-ssl.md)에서는 libpq를 사용하는 모든 애플리케이션의 사용자에게 보이는 동작을 설명합니다.

이 장의 끝([32.23절](https://www.postgresql.org/docs/19/libpq-example.html))에는 libpq를 사용하는 프로그램을 작성하는 방법을 보여 주는 짧은 프로그램이 몇 개 있습니다. 소스 코드 배포판의 `src/test/examples` 디렉터리에도 libpq 애플리케이션의 완전한 예제가 여러 개 있습니다.

libpq를 사용하는 클라이언트 프로그램은 헤더 파일 `libpq-fe.h`를 포함해야 하고 libpq 라이브러리와 링크해야 합니다.

**목차**

-   [32.1. 데이터베이스 접속 제어 함수](libpq-connect.md)
    -   [32.1.1. 연결 문자열](libpq-connect.md#LIBPQ-CONNSTRING)
    -   [32.1.2. 매개변수 키워드](libpq-connect.md#LIBPQ-PARAMKEYWORDS)
-   [32.2. 접속 상태 함수](libpq-status.md)
-   [32.3. 명령 실행 함수](https://www.postgresql.org/docs/19/libpq-exec.html)
    -   [32.3.1. 주요 함수](https://www.postgresql.org/docs/19/libpq-exec.html#LIBPQ-EXEC-MAIN)
    -   [32.3.2. 쿼리 결과 정보 가져오기](https://www.postgresql.org/docs/19/libpq-exec.html#LIBPQ-EXEC-SELECT-INFO)
    -   [32.3.3. 기타 결과 정보 가져오기](https://www.postgresql.org/docs/19/libpq-exec.html#LIBPQ-EXEC-NONSELECT)
    -   [32.3.4. SQL 명령에 포함할 문자열 이스케이프하기](https://www.postgresql.org/docs/19/libpq-exec.html#LIBPQ-EXEC-ESCAPE-STRING)
-   [32.4. 비동기 명령 처리](https://www.postgresql.org/docs/19/libpq-async.html)
-   [32.5. 파이프라인 모드](libpq-pipeline-mode.md)
    -   [32.5.1. 파이프라인 모드 사용하기](libpq-pipeline-mode.md#LIBPQ-PIPELINE-USING)
    -   [32.5.2. 파이프라인 모드와 관련된 함수](libpq-pipeline-mode.md#LIBPQ-PIPELINE-FUNCTIONS)
    -   [32.5.3. 파이프라인 모드를 사용해야 하는 경우](libpq-pipeline-mode.md#LIBPQ-PIPELINE-TIPS)
-   [32.6. 쿼리 결과를 청크로 가져오기](libpq-single-row-mode.md)
-   [32.7. 진행 중인 쿼리 취소하기](libpq-cancel.md)
    -   [32.7.1. 취소 요청을 보내는 함수](libpq-cancel.md#LIBPQ-CANCEL-FUNCTIONS)
    -   [32.7.2. 취소 요청을 보내는 구식 함수](libpq-cancel.md#LIBPQ-CANCEL-DEPRECATED)
-   [32.8. Fast-Path 인터페이스](libpq-fastpath.md)
-   [32.9. 비동기 알림](libpq-notify.md)
-   [32.10. `COPY` 명령과 관련된 함수](https://www.postgresql.org/docs/19/libpq-copy.html)
    -   [32.10.1. `COPY` 데이터를 보내는 함수](https://www.postgresql.org/docs/19/libpq-copy.html#LIBPQ-COPY-SEND)
    -   [32.10.2. `COPY` 데이터를 받는 함수](https://www.postgresql.org/docs/19/libpq-copy.html#LIBPQ-COPY-RECEIVE)
    -   [32.10.3. `COPY`용 구식 함수](https://www.postgresql.org/docs/19/libpq-copy.html#LIBPQ-COPY-DEPRECATED)
-   [32.11. 제어 함수](libpq-control.md)
-   [32.12. 기타 함수](libpq-misc.md)
-   [32.13. 알림(notice) 처리](libpq-notice-processing.md)
-   [32.14. 이벤트 시스템](https://www.postgresql.org/docs/19/libpq-events.html)
    -   [32.14.1. 이벤트 유형](https://www.postgresql.org/docs/19/libpq-events.html#LIBPQ-EVENTS-TYPES)
    -   [32.14.2. 이벤트 콜백 프로시저](https://www.postgresql.org/docs/19/libpq-events.html#LIBPQ-EVENTS-PROC)
    -   [32.14.3. 이벤트 지원 함수](https://www.postgresql.org/docs/19/libpq-events.html#LIBPQ-EVENTS-FUNCS)
    -   [32.14.4. 이벤트 예제](https://www.postgresql.org/docs/19/libpq-events.html#LIBPQ-EVENTS-EXAMPLE)
-   [32.15. 환경 변수](libpq-envars.md)
-   [32.16. 비밀번호 파일](libpq-pgpass.md)
-   [32.17. 접속 서비스 파일](libpq-pgservice.md)
-   [32.18. 접속 매개변수의 LDAP 조회](libpq-ldap.md)
-   [32.19. SSL 지원](libpq-ssl.md)
    -   [32.19.1. 클라이언트의 서버 인증서 검증](libpq-ssl.md#LIBQ-SSL-CERTIFICATES)
    -   [32.19.2. 클라이언트 인증서](libpq-ssl.md#LIBPQ-SSL-CLIENTCERT)
    -   [32.19.3. 여러 모드에서 제공되는 보호](libpq-ssl.md#LIBPQ-SSL-PROTECTION)
    -   [32.19.4. SSL 클라이언트 파일 사용](libpq-ssl.md#LIBPQ-SSL-FILEUSAGE)
    -   [32.19.5. SSL 라이브러리 초기화](libpq-ssl.md#LIBPQ-SSL-INITIALIZE)
-   [32.20. OAuth 지원](https://www.postgresql.org/docs/19/libpq-oauth.html)
    -   [32.20.1. Authdata 훅](https://www.postgresql.org/docs/19/libpq-oauth.html#LIBPQ-OAUTH-AUTHDATA-HOOKS)
    -   [32.20.2. 디버깅과 개발자 설정](https://www.postgresql.org/docs/19/libpq-oauth.html#LIBPQ-OAUTH-DEBUGGING)
-   [32.21. 스레드 프로그램에서의 동작](libpq-threading.md)
-   [32.22. libpq 프로그램 빌드하기](https://www.postgresql.org/docs/19/libpq-build.html)
-   [32.23. 예제 프로그램](https://www.postgresql.org/docs/19/libpq-example.html)
