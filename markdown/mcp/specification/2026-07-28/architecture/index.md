<!-- 원문: https://modelcontextprotocol.io/specification/2026-07-28/architecture/ | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 아키텍처

Model Context Protocol(MCP)은 각 호스트가 여러 클라이언트 인스턴스를 실행할 수 있는 클라이언트-호스트-서버 아키텍처를 따릅니다. MCP는 무상태 프로토콜입니다. 모든 요청은 독립적이며 자체 프로토콜 버전과 지원 기능을 담습니다. 이 아키텍처를 통해 사용자는 명확한 보안 경계를 유지하고 관심사를 분리하면서 여러 애플리케이션에 AI 기능을 통합할 수 있습니다. JSON-RPC를 기반으로 하는 MCP는 클라이언트와 서버 사이의 컨텍스트 교환에 초점을 맞춘 프로토콜을 제공합니다.

## 핵심 구성 요소

```mermaid
graph LR
    subgraph "Application Host Process"
        H[Host]
        C1[Client 1]
        C2[Client 2]
        C3[Client 3]
        H --> C1
        H --> C2
        H --> C3
    end

    subgraph "Local machine"
        S1[Server 1<br>Files & Git]
        S2[Server 2<br>Database]
        R1[("Local<br>Resource A")]
        R2[("Local<br>Resource B")]

        C1 --> S1
        C2 --> S2
        S1 <--> R1
        S2 <--> R2
    end

    subgraph "Internet"
        S3[Server 3<br>External APIs]
        R3[("Remote<br>Resource C")]

        C3 --> S3
        S3 <--> R3
    end
```

### 호스트

호스트 프로세스는 컨테이너이자 조정자 역할을 합니다.

- 여러 클라이언트 인스턴스를 생성하고 관리합니다
- 클라이언트 연결 권한과 수명 주기를 제어합니다
- 보안 정책과 동의 요구 사항을 강제합니다
- 사용자 인가 결정을 처리합니다
- AI/LLM 통합을 조정합니다
- 클라이언트 전반의 컨텍스트 집계를 관리합니다

### 클라이언트

각 클라이언트는 호스트가 생성하며 정확히 하나의 서버와 통신합니다.

- 정확히 하나의 서버와 통신합니다
- 모든 요청에 프로토콜 버전과 지원 기능을 첨부합니다
- 프로토콜 메시지를 양방향으로 라우팅합니다
- 구독과 알림을 관리합니다
- 서버 사이의 보안 경계를 유지합니다

호스트 애플리케이션은 여러 클라이언트를 생성하고 관리하며, 각 클라이언트는 특정 서버와 1:1 관계를 가집니다.

### 서버

서버는 특화된 컨텍스트와 기능을 제공합니다.

- MCP 프리미티브를 통해 리소스, 도구, 프롬프트를 노출합니다
- 집중된 책임을 가지고 독립적으로 동작합니다
- 응답 안의 `InputRequiredResult`를 통해 클라이언트 입력(예: 사용자 입력 요청\*)을 요청합니다
- 보안 제약을 준수해야 합니다
- 로컬 프로세스나 원격 서비스일 수 있습니다

\* 샘플링 요청과 루트 요청도 `InputRequiredResult`를 통해 전달되지만, 둘 다 프로토콜 버전 `2026-07-28`부터 사용 중단되었으므로 새 구현에서는 사용하지 않는 것이 좋습니다. [사용 중단된 기능](../deprecated.md)을 참고하세요.

## 설계 원칙

MCP는 아키텍처와 구현의 바탕이 되는 몇 가지 핵심 설계 원칙을 기반으로 합니다.

1. **서버는 매우 쉽게 만들 수 있어야 합니다**
    - 호스트 애플리케이션이 복잡한 조정 책임을 처리합니다
    - 서버는 구체적이고 잘 정의된 기능에 집중합니다
    - 단순한 인터페이스로 구현 부담을 최소화합니다
    - 명확한 분리로 유지 관리하기 쉬운 코드를 만들 수 있습니다

2. **서버는 쉽게 조합할 수 있어야 합니다**
    - 각 서버는 집중된 기능을 독립적으로 제공합니다
    - 여러 서버를 매끄럽게 결합할 수 있습니다
    - 공유 프로토콜로 상호 운용성을 제공합니다
    - 모듈식 설계로 확장성을 지원합니다

3. **서버는 전체 대화를 읽거나 다른 서버를 "들여다볼" 수 없어야 합니다**
    - 서버는 필요한 컨텍스트 정보만 받습니다
    - 전체 대화 기록은 호스트에 남습니다
    - 각 서버는 격리를 유지합니다
    - 서버 간 상호작용은 호스트가 제어합니다
    - 호스트 프로세스가 보안 경계를 강제합니다

4. **서버와 클라이언트에 기능을 점진적으로 추가할 수 있어야 합니다**
    - 핵심 프로토콜은 최소한의 필수 기능을 제공합니다
    - 필요에 따라 추가 지원 기능을 협상할 수 있습니다
    - 서버와 클라이언트는 독립적으로 발전합니다
    - 프로토콜은 향후 확장성을 고려해 설계되었습니다
    - 하위 호환성을 유지합니다

## 지원 기능 협상

Model Context Protocol은 클라이언트와 서버가 지원하는 기능을 선언하는 지원 기능 기반 협상 시스템을 사용합니다. 클라이언트는 모든 요청의 `_meta.io.modelcontextprotocol/clientCapabilities`에 지원 기능을 포함합니다. 서버는 [`server/discover`](../server/discover.md)에 대한 응답으로 지원 기능을 알리며, 클라이언트는 지원 기능을 미리 탐색하기 위해 다른 요청보다 먼저 이를 호출할 수 있습니다.

- 서버는 도구 지원, 리소스 구독, 프롬프트 템플릿 같은 지원 기능을 선언합니다
- 클라이언트는 사용자 입력 요청 처리 같은 지원 기능을 선언합니다
- 양쪽 모두 상호작용 전체에서 선언된 지원 기능을 준수해야 합니다
- 프로토콜 확장을 통해 추가 지원 기능을 협상할 수 있습니다

```mermaid
sequenceDiagram
    participant Host
    participant Client
    participant Server

    opt Discovery
        Client->>Server: server/discover
        Server-->>Client: supported versions + capabilities
    end

    loop Client Requests
        Host->>Client: User- or model-initiated action
        Client->>Server: Request (with _meta: version, clientCapabilities)
        alt Server requires client input
            Server-->>Client: InputRequiredResult (e.g. elicitation/create)
            Client->>Host: Ask user for input
            Host-->>Client: User response
            Client->>Server: Original request (with input)
        end
        Server-->>Client: Response
        Client-->>Host: Update UI or respond to model
    end

    opt Subscriptions
        Client->>Server: subscriptions/listen (toolsListChanged, resourceSubscriptions, …)
        Server--)Client: notifications/subscriptions/acknowledged
        loop Stream
            Server--)Client: notifications/* (tagged with subscriptionId)
        end
    end
```

각 지원 기능은 요청별로 특정 프로토콜 기능을 사용할 수 있게 합니다. 예를 들면 다음과 같습니다.

- 구현된 [서버 기능](../server/index.md)은 서버의 지원 기능으로 알려야 합니다
- 리소스 업데이트 알림을 받으려면 원하는 리소스 URI로 [`subscriptions/listen`](../basic/patterns/subscriptions.md) 스트림을 열어야 합니다
- [도구](../server/tools.md)를 호출하려면 서버가 도구 지원 기능을 선언해야 합니다

이러한 지원 기능 협상을 통해 프로토콜의 확장성을 유지하면서 클라이언트와 서버가 지원되는 기능을 명확히 이해할 수 있습니다.
