<!-- 원문: https://modelcontextprotocol.io/specification/2025-11-25/basic/utilities/cancellation | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 취소

Model Context Protocol(MCP)은 알림 메시지를 통해 진행 중인 요청의 선택적 취소를 지원합니다. 어느 쪽이든 이전에 보낸 요청을 종료해야 함을 나타내기 위해 취소 알림을 보낼 수 있습니다.

## 취소 흐름

한쪽이 진행 중인 요청을 취소하려면 다음을 담은 `notifications/cancelled` 알림을 보냅니다.

- 취소할 요청의 ID
- 로그에 기록하거나 표시할 수 있는 선택적 사유 문자열

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/cancelled",
  "params": {
    "requestId": "123",
    "reason": "User requested cancellation"
  }
}
```

## 동작 요구 사항

1. 취소 알림은 반드시 다음 조건을 만족하는 요청만 참조해야 합니다(**MUST**).
    - 이전에 같은 방향으로 보낸 요청
    - 아직 진행 중이라고 여겨지는 요청
1. 클라이언트는 `initialize` 요청을 취소해서는 안 됩니다(**MUST NOT**)
1. [작업 증강 요청](tasks.md)에는 `notifications/cancelled` 알림 대신 반드시 `tasks/cancel` 요청을 사용해야 합니다(**MUST**). 작업에는 최종 작업 상태를 반환하는 전용 취소 메커니즘이 있습니다.
1. 취소 알림의 수신자는 다음을 수행하는 것이 좋습니다(**SHOULD**).
    - 취소된 요청의 처리를 중지합니다
    - 연관된 리소스를 해제합니다
    - 취소된 요청에 응답을 보내지 않습니다
1. 수신자는 다음과 같은 경우 취소 알림을 무시할 수 있습니다(**MAY**).
    - 참조된 요청을 알 수 없음
    - 처리가 이미 완료됨
    - 요청을 취소할 수 없음
1. 취소 알림의 발신자는 나중에 도착하는 해당 요청의 모든 응답을 무시하는 것이 좋습니다(**SHOULD**)

## 타이밍 고려 사항

네트워크 지연 때문에 취소 알림은 요청 처리가 완료된 뒤, 심지어 응답이 이미 전송된 뒤에 도착할 수도 있습니다.

양쪽 모두 이러한 경쟁 상태를 반드시 매끄럽게 처리해야 합니다(**MUST**).

```mermaid
sequenceDiagram
   participant Client
   participant Server

   Client->>Server: Request (ID: 123)
   Note over Server: Processing starts
   Client--)Server: notifications/cancelled (ID: 123)
   alt
      Note over Server: Processing may have<br/>completed before<br/>cancellation arrives
   else If not completed
      Note over Server: Stop processing
   end
```

## 구현 참고 사항

- 양쪽 모두 디버깅을 위해 취소 사유를 로그에 기록하는 것이 좋습니다(**SHOULD**)
- 애플리케이션 UI는 취소가 요청되었음을 표시하는 것이 좋습니다(**SHOULD**)

## 오류 처리

유효하지 않은 취소 알림은 무시하는 것이 좋습니다(**SHOULD**).

- 알 수 없는 요청 ID
- 이미 완료된 요청
- 형식이 잘못된 알림

이렇게 하면 비동기 통신에서 발생하는 경쟁 상태를 허용하면서 알림의 "보내고 잊는" 특성을 유지합니다.
