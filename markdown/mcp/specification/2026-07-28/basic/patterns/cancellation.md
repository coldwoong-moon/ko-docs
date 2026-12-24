<!-- 원문: https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/cancellation | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 취소

Model Context Protocol(MCP)은 알림 메시지를 통해 진행 중인 요청의 선택적 취소를 지원합니다. 클라이언트는 이전에 보낸 요청을 종료해야 함을 나타내기 위해 취소 알림을 보내는 것이 좋습니다(**SHOULD**).

서버는 구독 스트림을 해체할 때 해당 `subscriptions/listen` 요청 ID를 참조하는 `notifications/cancelled`를 반드시 보내야 합니다(**MUST**)([구독][subscriptions] 참고). 서버는 다른 목적으로 `notifications/cancelled`를 보내서는 안 됩니다(**MUST NOT**).

## 취소 흐름

클라이언트가 진행 중인 요청을 취소하려면 다음을 담은 `notifications/cancelled` 알림을 보냅니다.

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

## 트랜스포트별 취소

클라이언트가 취소를 알리는 방법은 트랜스포트에 따라 다릅니다.

- **Streamable HTTP**: SSE 응답 스트림을 닫는 것이 취소 신호입니다. 서버는 클라이언트의 연결 해제를 반드시 해당 요청의 취소로 취급해야 합니다(**MUST**). `notifications/cancelled` 메시지는 필요하지 않으며 예상되지도 않습니다.
- **stdio**: 닫을 요청별 스트림이 없습니다. 클라이언트는 반드시 요청 ID를 참조하는 `notifications/cancelled` 알림을 보내야 합니다(**MUST**).

## 타임아웃

구현은 연결 중단과 리소스 고갈을 방지하기 위해 보내는 모든 요청에 타임아웃을 설정하는 것이 좋습니다(**SHOULD**). 요청이 타임아웃 기간 안에 성공 응답이나 오류 응답을 받지 못하면, 발신자는 요청을 취소하고 응답 대기를 중단하는 것이 좋습니다(**SHOULD**). [트랜스포트별 취소](#transport-specific-cancellation)에 설명된 것처럼 이는 다음을 의미합니다.

- **Streamable HTTP**: 요청의 응답 스트림을 닫습니다. 이것이 취소에 해당합니다.
- **stdio**: 요청 ID를 참조하는 `notifications/cancelled` 알림을 보냅니다.

SDK와 그 밖의 미들웨어는 요청별로 이러한 타임아웃을 설정할 수 있게 하는 것이 좋습니다(**SHOULD**).

구현은 요청에 해당하는 [진행 상황 알림](progress.md)을 받으면 타임아웃 시계를 재설정하기로 선택할 수 있습니다(**MAY**). 실제로 작업이 진행 중임을 의미하기 때문입니다. 하지만 구현은 오동작하는 클라이언트나 서버의 영향을 제한하기 위해 진행 상황 알림과 관계없이 항상 최대 타임아웃을 강제하는 것이 좋습니다(**SHOULD**).

## 동작 요구 사항

1. 취소 알림은 반드시 다음 조건을 만족하는 요청만 참조해야 합니다(**MUST**).
    - 이전에 클라이언트가 보낸 요청
    - 아직 진행 중이라고 여겨지는 요청
1. 서버가 보내는 취소 알림은 해당 구독 스트림을 종료하기 위해 반드시 `subscriptions/listen` 요청을 참조해야 합니다(**MUST**)
1. 취소 알림을 받은 서버는 다음을 수행하는 것이 좋습니다(**SHOULD**).
    - 취소된 요청의 처리를 중지합니다
    - 연관된 리소스를 해제합니다
    - 취소된 요청에 응답을 보내지 않습니다
1. 서버는 다음과 같은 경우 취소 알림을 무시할 수 있습니다(**MAY**).
    - 참조된 요청을 알 수 없음
    - 처리가 이미 완료됨
    - 요청을 취소할 수 없음
1. 클라이언트는 취소된 요청에 대해 나중에 도착하는 모든 응답을 무시하는 것이 좋습니다(**SHOULD**)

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

[subscriptions]: subscriptions.md
