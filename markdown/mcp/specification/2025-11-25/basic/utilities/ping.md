<!-- 원문: https://modelcontextprotocol.io/specification/2025-11-25/basic/utilities/ping | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 핑

Model Context Protocol에는 어느 쪽이든 상대방이 여전히 응답하고 연결이 살아 있는지 확인할 수 있게 하는 선택적 핑 메커니즘이 있습니다.

## 개요

핑 기능은 단순한 요청/응답 패턴으로 구현됩니다. 클라이언트나 서버 모두 `ping` 요청을 보내 핑을 시작할 수 있습니다.

## 메시지 형식

핑 요청은 매개변수가 없는 표준 JSON-RPC 요청입니다.

```json
{
  "jsonrpc": "2.0",
  "id": "123",
  "method": "ping"
}
```

## 동작 요구 사항

1. 수신자는 반드시 빈 응답으로 즉시 응답해야 합니다(**MUST**).

```json
{
  "jsonrpc": "2.0",
  "id": "123",
  "result": {}
}
```

2. 합리적인 타임아웃 기간 안에 응답을 받지 못하면 발신자는 다음을 수행할 수 있습니다(**MAY**).
    - 연결이 끊긴 것으로 간주합니다
    - 연결을 종료합니다
    - 재연결 절차를 시도합니다

## 사용 패턴

```mermaid
sequenceDiagram
    participant Sender
    participant Receiver

    Sender->>Receiver: ping request
    Receiver->>Sender: empty response
```

## 구현 고려 사항

- 구현은 연결 상태를 감지하기 위해 주기적으로 핑을 보내는 것이 좋습니다(**SHOULD**)
- 핑의 빈도는 설정할 수 있는 것이 좋습니다(**SHOULD**)
- 타임아웃은 네트워크 환경에 적절한 것이 좋습니다(**SHOULD**)
- 네트워크 오버헤드를 줄이기 위해 지나친 핑은 피하는 것이 좋습니다(**SHOULD**)

## 오류 처리

- 타임아웃은 연결 실패로 취급하는 것이 좋습니다(**SHOULD**)
- 핑이 여러 번 실패하면 연결 재설정을 유발할 수 있습니다(**MAY**)
- 구현은 진단을 위해 핑 실패를 로그에 기록하는 것이 좋습니다(**SHOULD**)
