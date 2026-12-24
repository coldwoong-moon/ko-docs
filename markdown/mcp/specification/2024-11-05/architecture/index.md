<!-- 원문: https://modelcontextprotocol.io/specification/2024-11-05/architecture/ | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 아키텍처

Model Context Protocol(MCP)은 각 호스트가 여러 클라이언트 인스턴스를 실행할 수 있는 클라이언트-호스트-서버 아키텍처를 따릅니다. 이 아키텍처를 통해 사용자는 명확한 보안 경계를 유지하고 관심사를 분리하면서 여러 애플리케이션에 AI 기능을 통합할 수 있습니다. JSON-RPC를 기반으로 하는 MCP는 클라이언트와 서버 사이의 컨텍스트 교환과 샘플링 조정에 초점을 맞춘 상태 유지 세션 프로토콜을 제공합니다.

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
- AI/LLM 통합과 샘플링을 조정합니다
- 클라이언트 전반의 컨텍스트 집계를 관리합니다

### 클라이언트

각 클라이언트는 호스트가 생성하며 격리된 서버 연결을 유지합니다.

- 서버마다 상태를 유지하는 세션 하나를 설정합니다
- 프로토콜 협상과 지원 기능 교환을 처리합니다
- 프로토콜 메시지를 양방향으로 라우팅합니다
- 구독과 알림을 관리합니다
- 서버 사이의 보안 경계를 유지합니다

호스트 애플리케이션은 여러 클라이언트를 생성하고 관리하며, 각 클라이언트는 특정 서버와 1:1 관계를 가집니다.

### 서버

서버는 특화된 컨텍스트와 기능을 제공합니다.

- MCP 프리미티브를 통해 리소스, 도구, 프롬프트를 노출합니다
- 집중된 책임을 가지고 독립적으로 동작합니다
- 클라이언트 인터페이스를 통해 샘플링을 요청합니다
- 보안 제약을 준수해야 합니다
- 로컬 프로세스나 원격 서비스일 수 있습니다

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
    - 각 서버 연결은 격리를 유지합니다
    - 서버 간 상호작용은 호스트가 제어합니다
    - 호스트 프로세스가 보안 경계를 강제합니다

4. **서버와 클라이언트에 기능을 점진적으로 추가할 수 있어야 합니다**
    - 핵심 프로토콜은 최소한의 필수 기능을 제공합니다
    - 필요에 따라 추가 지원 기능을 협상할 수 있습니다
    - 서버와 클라이언트는 독립적으로 발전합니다
    - 프로토콜은 향후 확장성을 고려해 설계되었습니다
    - 하위 호환성을 유지합니다

## 메시지 타입

MCP는 [JSON-RPC 2.0](https://www.jsonrpc.org/specification)을 기반으로 세 가지 핵심 메시지 타입을 정의합니다.

- **요청**: 메서드와 매개변수가 있고 응답을 기대하는 양방향 메시지
- **응답**: 특정 요청 ID에 대응하는 성공 결과나 오류
- **알림**: 응답이 필요 없는 단방향 메시지

각 메시지 타입은 구조와 전달 의미에서 JSON-RPC 2.0 명세를 따릅니다.

## 지원 기능 협상

Model Context Protocol은 클라이언트와 서버가 초기화 중에 지원하는 기능을 명시적으로 선언하는 지원 기능 기반 협상 시스템을 사용합니다. 지원 기능은 세션 동안 어떤 프로토콜 기능과 프리미티브를 사용할 수 있는지 결정합니다.

- 서버는 리소스 구독, 도구 지원, 프롬프트 템플릿 같은 지원 기능을 선언합니다
- 클라이언트는 샘플링 지원과 알림 처리 같은 지원 기능을 선언합니다
- 양쪽 모두 세션 전체에서 선언된 지원 기능을 준수해야 합니다
- 프로토콜 확장을 통해 추가 지원 기능을 협상할 수 있습니다

```mermaid
sequenceDiagram
    participant Host
    participant Client
    participant Server

    Host->>+Client: Initialize client
    Client->>+Server: Initialize session with capabilities
    Server-->>Client: Respond with supported capabilities

    Note over Host,Server: Active Session with Negotiated Features

    loop Client Requests
        Host->>Client: User- or model-initiated action
        Client->>Server: Request (tools/resources)
        Server-->>Client: Response
        Client-->>Host: Update UI or respond to model
    end

    loop Server Requests
        Server->>Client: Request (sampling)
        Client->>Host: Forward to AI
        Host-->>Client: AI response
        Client-->>Server: Response
    end

    loop Notifications
        Server--)Client: Resource updates
        Client--)Server: Status changes
    end

    Host->>Client: Terminate
    Client->>-Server: End session
    deactivate Server
```

각 지원 기능은 세션 동안 특정 프로토콜 기능을 사용할 수 있게 합니다. 예를 들면 다음과 같습니다.

- 구현된 [서버 기능](../server/index.md)은 서버의 지원 기능으로 알려야 합니다
- 리소스 구독 알림을 내보내려면 서버가 구독 지원을 선언해야 합니다
- 도구를 호출하려면 서버가 도구 지원 기능을 선언해야 합니다
- [샘플링](../client/sampling.md)을 사용하려면 클라이언트가 지원 기능에서 지원을 선언해야 합니다

이러한 지원 기능 협상을 통해 프로토콜의 확장성을 유지하면서 클라이언트와 서버가 지원되는 기능을 명확히 이해할 수 있습니다.
