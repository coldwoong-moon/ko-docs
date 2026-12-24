<!-- 원문: https://www.postgresql.org/docs/19/protocol.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 54장. 프런트엔드/백엔드 프로토콜 {#PROTOCOL}

PostgreSQL은 프런트엔드와 백엔드(클라이언트와 서버) 사이의 통신에 메시지 기반 프로토콜을 사용합니다. 이 프로토콜은 TCP/IP와 유닉스 도메인 소켓에서 지원됩니다. 포트 번호 5432는 이 프로토콜을 지원하는 서버의 관례적인 TCP 포트 번호로 IANA에 등록되어 있지만, 실제로는 권한이 필요 없는 어떤 포트 번호든 사용할 수 있습니다.

이 문서는 PostgreSQL 버전 18에서 도입된 프로토콜 버전 3.2를 설명합니다. 서버와 libpq 클라이언트 라이브러리는 PostgreSQL 7.4 이상에서 구현된 프로토콜 버전 3.0과 하위 호환됩니다.

여러 클라이언트에 효율적으로 서비스를 제공하기 위해 서버는 클라이언트마다 새로운 "백엔드" 프로세스를 시작합니다. 현재 구현에서는 들어오는 연결이 감지된 직후 새 자식 프로세스가 생성됩니다. 하지만 이것은 프로토콜에 투명합니다. 프로토콜의 관점에서 "백엔드"와 "서버"라는 용어는 서로 바꿔 쓸 수 있으며, 마찬가지로 "프런트엔드"와 "클라이언트"도 바꿔 쓸 수 있습니다.

**목차**

-   [54.1. 개요](protocol-overview.md)
    -   [54.1.1. 메시징 개요](protocol-overview.md#PROTOCOL-MESSAGE-CONCEPTS)
    -   [54.1.2. 확장 쿼리 개요](protocol-overview.md#PROTOCOL-QUERY-CONCEPTS)
    -   [54.1.3. 형식과 형식 코드](protocol-overview.md#PROTOCOL-FORMAT-CODES)
    -   [54.1.4. 프로토콜 버전](protocol-overview.md#PROTOCOL-VERSIONS)
    -   [54.1.5. 프로토콜 확장](protocol-overview.md#PROTOCOL-EXTENSIONS)
-   [54.2. 메시지 흐름](protocol-flow.md)
    -   [54.2.1. 시작](protocol-flow.md#PROTOCOL-FLOW-START-UP)
    -   [54.2.2. 단순 쿼리](protocol-flow.md#PROTOCOL-FLOW-SIMPLE-QUERY)
    -   [54.2.3. 확장 쿼리](protocol-flow.md#PROTOCOL-FLOW-EXT-QUERY)
    -   [54.2.4. 파이프라이닝](protocol-flow.md#PROTOCOL-FLOW-PIPELINING)
    -   [54.2.5. 함수 호출](protocol-flow.md#PROTOCOL-FLOW-FUNCTION-CALL)
    -   [54.2.6. COPY 작업](protocol-flow.md#PROTOCOL-COPY)
    -   [54.2.7. 비동기 작업](protocol-flow.md#PROTOCOL-ASYNC)
    -   [54.2.8. 진행 중인 요청 취소하기](protocol-flow.md#PROTOCOL-FLOW-CANCELING-REQUESTS)
    -   [54.2.9. 종료](protocol-flow.md#PROTOCOL-FLOW-TERMINATION)
    -   [54.2.10. SSL 세션 암호화](protocol-flow.md#PROTOCOL-FLOW-SSL)
    -   [54.2.11. GSSAPI 세션 암호화](protocol-flow.md#PROTOCOL-FLOW-GSSAPI)
-   [54.3. SASL 인증](sasl-authentication.md)
    -   [54.3.1. SCRAM-SHA-256 인증](sasl-authentication.md#SASL-SCRAM-SHA-256)
    -   [54.3.2. OAUTHBEARER 인증](sasl-authentication.md#SASL-OAUTHBEARER)
-   [54.4. 스트리밍 복제 프로토콜](protocol-replication.md)
-   [54.5. 논리적 스트리밍 복제 프로토콜](protocol-logical-replication.md)
    -   [54.5.1. 논리적 스트리밍 복제 매개변수](protocol-logical-replication.md#PROTOCOL-LOGICAL-REPLICATION-PARAMS)
    -   [54.5.2. 논리적 복제 프로토콜 메시지](protocol-logical-replication.md#PROTOCOL-LOGICAL-MESSAGES)
    -   [54.5.3. 논리적 복제 프로토콜 메시지 흐름](protocol-logical-replication.md#PROTOCOL-LOGICAL-MESSAGES-FLOW)
-   [54.6. 메시지 데이터 타입](protocol-message-types.md)
-   [54.7. 메시지 형식](protocol-message-formats.md)
-   [54.8. 오류 및 알림 메시지 필드](protocol-error-fields.md)
-   [54.9. 논리적 복제 메시지 형식](protocol-logicalrep-message-formats.md)
-   [54.10. 프로토콜 2.0 이후의 변경 사항 요약](protocol-changes.md)
