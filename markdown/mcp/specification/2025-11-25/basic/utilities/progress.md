<!-- 원문: https://modelcontextprotocol.io/specification/2025-11-25/basic/utilities/progress | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 진행 상황

Model Context Protocol(MCP)은 알림 메시지를 통해 오래 실행되는 작업의 선택적 진행 상황 추적을 지원합니다. 어느 쪽이든 작업 상태에 관한 업데이트를 제공하기 위해 진행 상황 알림을 보낼 수 있습니다.

## 진행 상황 흐름

한쪽이 요청의 진행 상황 업데이트를 *받으려면* 요청 메타데이터에 `progressToken`을 포함합니다.

- 진행 상황 토큰은 반드시 문자열이나 정수 값이어야 합니다(**MUST**)
- 진행 상황 토큰은 발신자가 어떤 방법으로든 선택할 수 있지만, 모든 활성 요청에서 반드시 고유해야 합니다(**MUST**).

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "some_method",
  "params": {
    "_meta": {
      "progressToken": "abc123"
    }
  }
}
```

그러면 수신자는 다음을 담은 진행 상황 알림을 보낼 수 있습니다(**MAY**).

- 원래 진행 상황 토큰
- 지금까지의 현재 진행 값
- 선택적 "total" 값
- 선택적 "message" 값

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/progress",
  "params": {
    "progressToken": "abc123",
    "progress": 50,
    "total": 100,
    "message": "Reticulating splines..."
  }
}
```

- `progress` 값은 전체 양을 알 수 없더라도 각 알림마다 반드시 증가해야 합니다(**MUST**).
- `progress`와 `total` 값은 부동 소수점일 수 있습니다(**MAY**).
- `message` 필드는 사람이 읽을 수 있는 관련 진행 상황 정보를 제공하는 것이 좋습니다(**SHOULD**).

## 동작 요구 사항

1. 진행 상황 알림은 반드시 다음 조건을 만족하는 토큰만 참조해야 합니다(**MUST**).
    - 활성 요청에서 제공된 토큰
    - 진행 중인 작업과 연관된 토큰

2. 진행 상황 요청의 수신자는 다음을 수행할 수 있습니다(**MAY**).
    - 진행 상황 알림을 전혀 보내지 않기로 선택합니다
    - 적절하다고 생각하는 빈도로 알림을 보냅니다
    - 전체 값을 알 수 없으면 생략합니다

3. [작업 증강 요청](tasks.md)의 경우, `CreateTaskResult`가 반환된 뒤에도 작업의 수명 전체에 걸쳐 진행 상황 알림에 원래 요청에서 제공된 `progressToken`을 반드시 계속 사용해야 합니다(**MUST**). 진행 상황 토큰은 작업이 종료 상태에 도달할 때까지 유효하며 작업과 연관된 상태를 유지합니다.
    - 작업의 진행 상황 알림은 반드시 초기 작업 증강 요청에서 제공된 것과 같은 `progressToken`을 사용해야 합니다(**MUST**)
    - 작업의 진행 상황 알림은 작업이 종료 상태(`completed`, `failed`, `cancelled`)에 도달한 뒤 반드시 중지해야 합니다(**MUST**)

```mermaid
sequenceDiagram
    participant Sender
    participant Receiver

    Note over Sender,Receiver: Request with progress token
    Sender->>Receiver: Method request with progressToken

    Note over Sender,Receiver: Progress updates
    Receiver-->>Sender: Progress notification (0.2/1.0)
    Receiver-->>Sender: Progress notification (0.6/1.0)
    Receiver-->>Sender: Progress notification (1.0/1.0)

    Note over Sender,Receiver: Operation complete
    Receiver->>Sender: Method response
```

## 구현 참고 사항

- 발신자와 수신자는 활성 진행 상황 토큰을 추적하는 것이 좋습니다(**SHOULD**)
- 양쪽 모두 과도한 전송을 막기 위해 속도 제한을 구현하는 것이 좋습니다(**SHOULD**)
- 진행 상황 알림은 완료 후 반드시 중지해야 합니다(**MUST**)
