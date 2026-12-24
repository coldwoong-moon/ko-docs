<!-- 원문: https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/subscriptions | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 구독

`subscriptions/listen`은 서버에서 클라이언트로의 오래 유지되는 알림 스트림을 엽니다. 일회성 요청과 달리 스트림은 열린 상태를 유지하며, 클라이언트가 취소할 때까지 알림을 전달합니다. 이는 이전의 `resources/subscribe` RPC와 HTTP GET 엔드포인트를 대체합니다.

## 스트림 열기

클라이언트는 받으려는 이벤트 유형을 지정하는 `notifications` 필터와 함께 `subscriptions/listen` 요청을 보냅니다. 서버는 클라이언트가 명시적으로 요청하지 않은 알림 유형을 보내서는 안 됩니다(**MUST NOT**).

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "subscriptions/listen",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "ExampleClient",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {}
    },
    "notifications": {
      "toolsListChanged": true,
      "resourceSubscriptions": ["file:///project/config.json"]
    }
  }
}
```

### 알림 필터

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `toolsListChanged` | `boolean` | 도구가 변경되면 `notifications/tools/list_changed`를 받습니다 |
| `promptsListChanged` | `boolean` | 프롬프트가 변경되면 `notifications/prompts/list_changed`를 받습니다 |
| `resourcesListChanged` | `boolean` | 목록이 변경되면 `notifications/resources/list_changed`를 받습니다 |
| `resourceSubscriptions` | `string[]` | 이 리소스 URI들에 대한 `notifications/resources/updated`를 받습니다 |

모든 필드는 선택 사항입니다. 필드를 생략하면 그 알림 유형을 구독하지 않는 것과 같습니다.

## 확인

서버는 반드시 `_meta`의 `io.modelcontextprotocol/subscriptionId`에 구독 ID를 담은 첫 번째 메시지로 `notifications/subscriptions/acknowledged`를 보내야 하며(**MUST**), 그 전에 구독에 어떤 알림도 보내서는 안 됩니다(**MUST NOT**). 모든 구독이 하나의 채널을 공유하는 stdio에서 이 순서는 채널별이 아니라 구독 ID별로 정의됩니다. 다른 구독에 속하는 메시지가 그 앞에 섞여 있을 수 있습니다(**MAY**).

확인의 `notifications` 필드는 서버가 따르기로 동의한 부분 집합을 반영합니다. 서버가 지원하지 않는 알림 유형은 생략됩니다.

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/subscriptions/acknowledged",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/subscriptionId": 1
    },
    "notifications": {
      "toolsListChanged": true,
      "resourceSubscriptions": ["file:///project/config.json"]
    }
  }
}
```

클라이언트는 확인된 필터를 자신이 요청한 것과 비교하고 지원되지 않는 유형을 매끄럽게 처리하는 것이 좋습니다(**SHOULD**).

## 알림 받기

스트림으로 전달되는 모든 알림은 `_meta`에 스트림을 연 `subscriptions/listen` 요청을 식별하는 `io.modelcontextprotocol/subscriptionId`를 담습니다. 값은 `subscriptions/listen` 요청의 JSON-RPC ID입니다. 위의 예에서 요청이 `"id": 1`을 사용했으므로 확인과 이후의 모든 알림은 구독 ID `1`을 담습니다. 모든 메시지가 하나의 채널을 공유하는 stdio에서 클라이언트는 반드시 이 필드를 사용해 알림을 원래 구독과 연관시켜야 합니다(**MUST**).

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/resources/updated",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/subscriptionId": 1
    },
    "uri": "file:///project/config.json"
  }
}
```

## 여러 동시 구독

클라이언트는 여러 활성 구독을 동시에 가질 수 있습니다(**MAY**). 예를 들어 하나는 도구 목록 변경을, 다른 하나는 리소스 업데이트를 수신할 수 있습니다. 각 구독은 `subscriptions/listen` 요청의 JSON-RPC 요청 ID로 식별되며, 클라이언트가 역다중화할 수 있도록 스트림의 모든 알림은 `io.modelcontextprotocol/subscriptionId`에 그 ID를 담습니다.

## 취소

구독은 다음과 같을 때 끝납니다.

- **클라이언트**가 취소합니다. SSE 스트림을 닫거나(HTTP) `subscriptions/listen` 요청 ID를 참조하는 `notifications/cancelled`를 보냅니다(stdio).
- **서버**가 해체합니다(예: 종료 중). 서버는 정상적인 종료를 알리기 위해 성공적인 `subscriptions/listen` 응답을 보낸 뒤([정상 종료](#graceful-closure) 참고) 스트림을 닫는 것이 좋습니다(**SHOULD**).
- 기반 트랜스포트가 닫힙니다(HTTP 타임아웃, TCP 연결 해제, stdio 프로세스 종료).

### 정상 종료

서버가 스스로 구독을 끝낼 때(예: 종료 중), 스트림을 닫기 전에 원래 `subscriptions/listen` 요청에 완료 결과로 응답하는 것이 좋습니다(**SHOULD**). 결과는 표준 결과 필드와 구독 메타데이터 외에 메서드별 데이터를 담지 않습니다. 이것이 `id`로 연관되는, 오래 유지되는 요청에 대한 JSON-RPC 응답이며, 응답이 없는 갑작스러운 트랜스포트 끊김과 달리 구독이 정상적으로 끝났음을 알립니다.

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "resultType": "complete",
    "_meta": {
      "io.modelcontextprotocol/subscriptionId": 1
    }
  }
}
```

스트림의 다른 모든 메시지와 마찬가지로 응답은 `_meta`에 어떤 구독을 닫는지 식별하는 `io.modelcontextprotocol/subscriptionId`를 담습니다. 값은 원래 `subscriptions/listen` 요청의 JSON-RPC `id`와 일치합니다.

이 응답을 받은 클라이언트는 구독이 깔끔하게 닫혔음을 압니다. 응답 없이 닫히는 트랜스포트는 예상하지 못한 연결 해제를 나타내며, 클라이언트는 이를 재연결의 계기로 취급할 수 있습니다(**MAY**).

**stdio**에서 연결이 종료되었다가 다시 설정되면, 클라이언트는 구독을 다시 설정하기 위해 반드시 `subscriptions/listen`을 다시 보내야 합니다(**MUST**). 서버는 재연결에 걸쳐 구독 상태를 유지하지 않습니다.

전체 규칙은 [취소][cancellation]를 참고하세요.

[cancellation]: cancellation.md
