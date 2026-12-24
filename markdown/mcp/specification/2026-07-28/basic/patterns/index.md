<!-- 원문: https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/ | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 개요

이 페이지에서는 핵심 프로토콜의 메시지 패턴, 즉 클라이언트와 서버가 JSON-RPC [요청, 응답, 알림](../index.md#messages)을 조합해 상호작용을 만드는 방식을 정의합니다. 모든 [트랜스포트](../transports/index.md)는 이 패턴을 모두 전달합니다. 트랜스포트는 메시지를 프레이밍하고 전달하는 방식만 다릅니다.

모든 상호작용은 클라이언트에서 시작합니다.

- **클라이언트**는 JSON-RPC *요청*과 *알림*을 보냅니다.
- **서버**는 각 요청에 JSON-RPC *응답*(결과 또는 오류)으로 답하며, 선택적으로 그 앞에 해당 요청 범위의 *알림*을 보냅니다.

서버는 JSON-RPC 요청을 시작해서는 안 되며(**MUST NOT**), 클라이언트는 JSON-RPC 응답을 보내지 않습니다.

## 요청과 응답

클라이언트가 요청을 보내고, 서버가 결과나 오류로 답합니다. 요청이 진행 중인 동안 서버는 [`notifications/progress`](progress.md)와 [`notifications/message`](../../server/utilities/logging.md)처럼 해당 요청 범위의 알림을 보낼 수 있습니다(**MAY**).

```mermaid
sequenceDiagram
    participant Client
    participant Server

    Client->>Server: request
    Server-->>Client: notifications/progress (optional)
    Server-->>Client: response
```

## 다중 왕복 요청

서버가 요청을 완료하는 데 클라이언트 입력(샘플링, 사용자 입력 요청, 루트)이 필요하면 [`InputRequiredResult`](mrtr.md#inputrequiredresult)로 답하고, 클라이언트는 그에 맞는 `inputResponses`와 함께 요청을 재시도합니다. [다중 왕복 요청](mrtr.md)을 참고하세요.

```mermaid
sequenceDiagram
    participant Client
    participant Server

    Client->>Server: request (id: 1)
    Server-->>Client: InputRequiredResult (inputRequests)
    Client->>Server: request (id: 2, original params + inputResponses)
    Server-->>Client: response
```

## 구독과 알림

변경 알림(목록 변경, 리소스 업데이트)을 받으려면 클라이언트가 [`subscriptions/listen`](subscriptions.md) 요청을 보냅니다. 응답은 요청한 알림 유형의 오래 유지되는 스트림입니다. 스트림 상태의 범위는 요청입니다. 기반 채널을 잃으면 클라이언트가 요청을 다시 보냅니다.

```mermaid
sequenceDiagram
    participant Client
    participant Server

    Client->>Server: subscriptions/listen
    Server-->>Client: notifications/subscriptions/acknowledged
    note over Client,Server: Stream stays open
    Server-->>Client: notifications/* (tagged with subscriptionId)
```

## 패턴 추가하기

모든 핵심 프로토콜 기능은 이 패턴들로 만들어집니다. 패턴을 추가하는 프로토콜 리비전은 이 페이지에서 그 패턴을 정의합니다. 패턴은 전적으로 요청, 응답, 알림으로 표현되므로 트랜스포트는 변경 없이 새 패턴을 전달합니다.
