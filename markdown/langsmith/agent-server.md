<!-- 원문: https://docs.langchain.com/langsmith/agent-server | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith Agent Server

어시스턴트, 스레드, 실행부터 영속성, 작업 대기열, 인증, 서버 사용자 지정까지 LangSmith Agent Server 런타임이 동작하는 방식을 알아봅니다.

**LangSmith Agent Server**는 에이전트 워크로드를 위한 워크플로 오케스트레이션 런타임입니다. 에이전트 기반 애플리케이션을 만들고 관리하는 API를 제공합니다. 특정 작업에 맞게 설정된 에이전트인 [어시스턴트](assistants.md) 개념을 기반으로 하며, 내장 [영속성](https://docs.langchain.com/oss/python/langgraph/persistence#memory-store)과 [작업 대기열](#task-queue)을 포함합니다. 이 다재다능한 API는 백그라운드 처리부터 실시간 상호작용까지 폭넓은 에이전트 애플리케이션 사용 사례를 지원합니다.

!!! tip

    LangSmith Cloud, 하이브리드, 자체 인프라 등 Agent Server를 실행할 위치를 선택하려면 [에이전트 배포하기](deploy-overview.md)를 참고하세요.

Agent Server를 사용해 다음을 만들고 관리합니다.

- **[어시스턴트](assistants.md)**

- **[스레드](use-threads.md)**

- **[실행](runs.md)**

- **[Cron 작업](cron-jobs.md)**

Agent Server는 또한 출력을 클라이언트로 [스트리밍](streaming.md)하고, [사람의 검토](add-human-in-the-loop.md)를 위해 실행을 일시 중지하고, [스레드의 동시 입력](double-texting.md)을 처리하고, 실행이 끝나면 [웹훅](use-webhooks.md)을 호출하고, [MCP](server-mcp.md)와 [A2A](https://docs.langchain.com/langsmith/server-a2a)로 에이전트를 노출합니다.

!!! tip

    **API 레퍼런스**<br></br>
    어시스턴트, 스레드, 실행, cron, 저장소, A2A, MCP, 시스템 작업의 엔드포인트와 데이터 모델은 [Agent Server API 레퍼런스](https://docs.langchain.com/langsmith/server-api-ref)를 참고하세요.

## 애플리케이션 구조

Agent Server 애플리케이션을 배포하려면 배포할 그래프와 함께 의존성, 환경 변수 같은 관련 설정을 지정해야 합니다.

배포를 위해 LangGraph 애플리케이션을 구성하는 방법은 [애플리케이션 구조](application-structure.md) 안내를 읽어 보세요. 의존성을 선언하려면 [`requirements.txt`](setup-app-requirements-txt.md), [`pyproject.toml`](setup-pyproject.md), [`package.json`](https://docs.langchain.com/langsmith/setup-javascript)을 사용하세요. 더 복잡한 빌드라면 [Dockerfile을 사용자 지정](custom-docker.md)하거나 [모노레포에서 배포](monorepo-support.md)하세요.

## 배포하는 것

Agent Server를 배포하면 하나 이상의 [그래프](#graphs), [영속성](https://docs.langchain.com/oss/python/langgraph/persistence)을 위한 데이터베이스, [작업 대기열](#task-queue)을 배포하게 됩니다.

### 그래프

Agent Server로 그래프를 배포하면 [어시스턴트](assistants.md)의 "청사진"을 배포하는 것입니다.

그래프는 보통 [에이전트](https://docs.langchain.com/oss/python/langgraph/workflows-agents)를 구현하지만 꼭 그래야 하는 것은 아닙니다. 예를 들어 그래프는 애플리케이션 제어 흐름에 영향을 줄 수 없고 주고받는 대화만 지원하는 간단한 챗봇을 구현할 수도 있습니다. 실제로 애플리케이션이 복잡해질수록 그래프는 함께 동작하는 [여러 에이전트](https://docs.langchain.com/oss/python/langchain/multi-agent)를 사용하는 더 복잡한 흐름을 구현하는 경우가 많습니다.

그래프를 반드시 LangGraph로 작성할 필요는 없습니다. 다른 프레임워크로 만든 에이전트를 배포하려면 LangGraph Functional API나 `deployments-wrap-sdk` 패키지로 감싸세요. 예제는 [Google ADK 에이전트 배포하기](https://docs.langchain.com/langsmith/deploy-google-adk)와, Strands, Claude Agent SDK, CrewAI, AutoGen을 다루는 [다른 프레임워크 배포하기](https://docs.langchain.com/langsmith/deploy-other-frameworks)를 참고하세요.

#### 그래프 불러오기와 컴파일

그래프가 언제 어떻게 컴파일되는지는 [애플리케이션 구조](application-structure.md)에 등록하는 방식에 따라 달라집니다.

1. **컴파일된 그래프**(권장): 이미 컴파일된 `CompiledGraph` 인스턴스를 내보냅니다. 서버는 컨테이너가 시작될 때 한 번 불러와 모든 실행에 재사용하므로 요청마다 컴파일 오버헤드가 없습니다.
2. **팩토리 함수**: 그래프가 필요할 때마다 서버가 호출하는 에이전트 팩토리 함수를 내보냅니다. 실행별로 그래프를 사용자 지정해야 할 때만 사용하세요(예: 어시스턴트 설정에 따라 다른 모델이나 도구 선택). 팩토리 함수는 호출마다 실행되므로 가볍게 유지하세요.

!!! tip

    실행별 사용자 지정이 특별히 필요하지 않다면 컴파일된 그래프를 사용하세요. 팩토리 함수는 호출마다 오버헤드를 더하지만 컴파일된 그래프는 그렇지 않습니다.

두 경우 모두 서버는 런타임에 그 배포에 설정된 체크포인터와 메모리 저장소를 자동으로 주입합니다. 서버가 다른 작업을 위해 이를 관리해야 하므로 **그래프 코드에서 이를 설정하지 마세요**.

### 영속성

Agent Server는 세 가지 유형의 데이터를 유지하며, 모두 기본적으로 [PostgreSQL](https://www.postgresql.org/)을 사용합니다.

- **핵심 리소스 데이터**: 어시스턴트, 스레드, 실행, cron 작업. 항상 PostgreSQL에 저장됩니다.
- **체크포인트(단기 메모리)**: 각 단계에서 기록되는 그래프 실행 상태의 스냅샷입니다. 체크포인트는 실행에 내구성을 부여합니다. 워커가 중단되면 처음부터가 아니라 마지막 체크포인트부터 실행을 재개할 수 있습니다. 내구성 모드는 체크포인트 빈도를 제어합니다. `async`(기본값)는 각 단계 뒤에 기록하고, `exit`는 최종 상태만 저장합니다. LangSmith는 기본적으로 이를 PostgreSQL에 저장하지만 [MongoDB](https://www.mongodb.com/)나 사용자 지정 구현으로 바꿀 수 있습니다. 자세한 내용은 [체크포인터 백엔드 설정하기](configure-checkpointer.md)를 참고하세요.
- **저장소(장기 메모리)**: 스레드 사이에 유지되는 메모리로, 에이전트가 별개의 대화 사이에서 정보를 유지할 수 있게 합니다. 기본적으로 PostgreSQL에 저장되지만 사용자 지정 구현으로 대체할 수 있습니다. 자세한 내용은 [사용자 지정 저장소 추가하기](custom-store.md)를 참고하세요.

[LangSmith Cloud](cloud-platform-features.md#database-provisioning)와 [셀프 호스팅 컨트롤 플레인](https://docs.langchain.com/langsmith/deploy-with-control-plane)에서는 컨트롤 플레인이 각 Agent Server의 PostgreSQL 데이터베이스를 만듭니다. 셀프 호스팅 구성에서는 대신 [자체 PostgreSQL 인스턴스를 사용](https://docs.langchain.com/langsmith/self-hosted-platform-features#custom-postgresql)할 수 있습니다. [하이브리드](https://docs.langchain.com/langsmith/hybrid) 구성에 있는 것을 포함해 [독립 실행형 Agent Server](https://docs.langchain.com/langsmith/deploy-standalone-server)에는 컨트롤 플레인이 없으므로, 데이터베이스를 직접 제공하고 연결 문자열을 `DATABASE_URI`로 전달합니다.

오래된 스레드, 체크포인트, 저장소 항목을 만료시키려면 [TTL을 추가](configure-ttl.md)하세요. 정확한 키가 아니라 의미로 저장소를 검색하려면 [시맨틱 검색을 추가](semantic-search.md)하세요.

### 작업 대기열

클라이언트가 실행을 만들면 API 서버가 대기열에 넣고 대기열 워커가 가져와 실행합니다. 진행 중인 실행을 취소하도록 워커에 신호를 보낼 수도 있으며, 워커는 출력 이벤트를 발행하고 열려 있는 `/stream` 연결이 이를 클라이언트로 실시간 전달합니다.

[Redis](https://redis.io/)는 API 서버와 대기열 워커 사이의 신호 전달, 취소, 스트리밍 pub/sub을 처리합니다. 임시 데이터만 저장하며 사용자 데이터나 실행 데이터는 Redis에 유지되지 않습니다. 실행 데이터 자체는 항상 PostgreSQL에서 읽고 PostgreSQL에 씁니다.

컨트롤 플레인은 데이터베이스와 함께 Redis 인스턴스를 만들며, 셀프 호스팅 구성에서는 대신 [자체 Redis 인스턴스를 사용](https://docs.langchain.com/langsmith/self-hosted-platform-features#custom-redis)할 수 있습니다. 독립 실행형 Agent Server에서는 Redis를 직접 제공하고 연결 문자열을 `REDIS_URI`로 전달합니다. Agent Server가 PostgreSQL과 Redis를 사용하는 방식에 대한 자세한 내용은 [데이터 플레인](data-plane.md)을 참고하세요.

## 런타임 아키텍처

Agent Server는 PostgreSQL과 Redis를 공유하는 API 서버와 대기열 워커로 실행됩니다. 배포 모드는 이 프로세스를 호스트에 어떻게 나눌지 결정합니다. 이 절에서는 배포 모드, 배포 모드가 실행하는 컨테이너, 실행이 이를 거쳐 이동하는 과정을 다룹니다.

### 배포 모드

Agent Server는 세 가지 런타임 구성을 지원합니다.

- **단일 호스트**: 별도의 대기열 워커 없이 API 서버가 작업 대기열을 직접 관리합니다. 셀프 호스팅 배포의 기본값이며 개발과 트래픽이 적은 사용 사례에 적합합니다.
- **API와 대기열 분리**: 전용 대기열 워커가 API 서버와 별도의 호스트에서 실행을 처리합니다. 셀프 호스팅 배포에서는 설정에서 `queue.enabled: true`를 지정해 활성화합니다. 각 계층은 독립적으로 확장됩니다. API 서버는 요청량에 따라, 대기열 워커는 대기 중인 실행 수에 따라 확장됩니다.
- **분산 런타임**: 여기서도 API와 대기열 프로세스를 따로 실행하지만, 단일 대기열 프로세스가 그래프의 오케스트레이션과 실행을 모두 처리하는 대신 오케스트레이션용 프로세스 하나와 실행용 프로세스 하나를 사용합니다. 동시성 요구가 높은 대규모 배포에 사용하세요.

아래에서 설명하는 컨테이너 아키텍처와 실행 수명 주기는 단일 호스트 구성과 API와 대기열 분리 구성에 적용됩니다.

### 컨테이너 아키텍처

일반적인 배포는 두 종류의 장기 실행 컨테이너로 구성되며, 둘 다 같은 Docker 이미지(기본 이미지 위에 프로젝트 코드를 설치한 것)로 빌드됩니다.

- **API 서버**는 클라이언트 요청(실행 만들기, 스레드 상태 읽기, 결과 스트리밍)을 처리하지만 에이전트 코드를 직접 실행하지는 않습니다.
- **대기열 워커**는 실행 엔진입니다. 내구성 있는 작업 대기열을 수신하고, 그래프 코드를 실행하고, 체크포인트를 기록합니다.

컨테이너는 **상태 비저장**이지만 지속적으로 실행됩니다. 버려지는 실행이 없도록 항상 1개 이상의 대기열 워커가 작업 대기열을 수신해야 합니다. 컨테이너는 수명 동안 많은 실행을 처리할 수 있습니다.

API 서버와 대기열 워커는 별도의 컨테이너 풀이며 [독립적으로 확장됩니다](data-plane.md#autoscaling).

```mermaid
flowchart TB
    User["User"]

    API["API Servers"]

    subgraph WorkerContainer["Worker Containers"]
        QueueLoop["Queue Loop"]
        W1["Worker"]
        W2["Worker"]
        Wn["..."]
        QueueLoop -->|dispatch| W1
        QueueLoop -->|dispatch| W2
    end

    DB[(Postgres)]
    Redis[(Redis)]

    User -->|request| API
    API -->|create run| DB
    API -->|notify| Redis

    Redis -->|wake| QueueLoop
    QueueLoop -->|claim next run| DB

    WorkerContainer -->|save checkpoints / update status| DB
    WorkerContainer -->|publish events| Redis

    Redis -->|stream events| API
    API -->|SSE response| User

    style User fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#2F4B68
    style API fill:#EBD0F0,stroke:#885270,stroke-width:2px,color:#441E33
    style DB fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    style Redis fill:#F8E8E6,stroke:#B27D75,stroke-width:2px,color:#634643
    style WorkerContainer fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    style QueueLoop fill:#FDF3FF,stroke:#7E65AE,stroke-width:2px,color:#504B5F
    style W1 fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#2F4B68
    style W2 fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#2F4B68
    style Wn fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#2F4B68
```

### 실행 수명 주기

실행을 호출하면 요청은 여러 구성 요소를 거칩니다.

1. 클라이언트가 API 서버에 요청을 보내면, API 서버는 내구성 있는 작업 대기열에 대기 중인 실행을 만듭니다.
2. 대기열 워커가 실행을 가져와 임대를 획득하고, 적절한 그래프를 불러와 실행을 시작합니다. 대기열은 한 스레드에서 한 번에 최대 1개의 실행만 수행되도록 강제합니다.
3. 그래프가 실행되는 동안 워커는 영속성 계층에 체크포인트를 기록하고(빈도는 [내구성 모드](https://docs.langchain.com/oss/python/langgraph/persistence#durability-modes)에 따라 다름) 설정된 pubsub 제공자를 통해 스트리밍 이벤트를 브로드캐스트합니다.
4. 클라이언트가 `/stream` 연결을 열었다면 API 서버가 pubsub 채널을 구독하고 서버 전송 이벤트로 클라이언트에 이벤트를 실시간 전달합니다.
5. 실행이 완료되면 워커는 실행 상태를 업데이트하고 다음 실행을 위해 슬롯을 비웁니다.

각 워커는 최대 [`N_JOBS_PER_WORKER`](https://docs.langchain.com/langsmith/env-var-self-hosted)개의 실행을 동시에 수행하므로(기본값: 10) 단일 워커 컨테이너가 많은 실행을 병렬로 처리합니다. 이는 동시에 수행되는 실행을 제한하는 것이지 배포가 처리할 수 있는 API 요청 수를 제한하는 것이 아닙니다. API 서버는 요청을 독립적으로 처리하고 별도로 확장되므로 요청 처리 용량은 `N_JOBS_PER_WORKER`에 의해 제한되지 않습니다. 튜닝 지침은 [확장을 위한 Agent Server 설정하기](https://docs.langchain.com/langsmith/agent-server-scale)를 참고하세요.

## 서버 보호와 사용자 지정

- **[인증과 접근 제어](auth.md)**

    사용자를 인증하고, 리소스 수준 접근을 강제하고, 외부 OAuth2 ID 제공자를 연결합니다.

- **[서버 사용자 지정](https://docs.langchain.com/langsmith/caching)**

    캐싱, 사용자 지정 저장소와 체크포인터, 수명 주기 훅, 미들웨어, 사용자 지정 라우트, 암호화, 설정 가능한 헤더와 로그를 추가합니다.

## 튜토리얼

- [Agent Server 실행에 대한 사용자 피드백 수집하기](agent-server-feedback.md): 실행과 트레이스에 최종 사용자 피드백을 붙입니다.
- [생성형 사용자 인터페이스 구현하기](https://docs.langchain.com/langsmith/generative-ui-react): UI 요소를 React 클라이언트로 스트리밍합니다.
- [CI/CD 파이프라인 구현하기](https://docs.langchain.com/langsmith/cicd-pipeline-example): GitHub Actions로 테스트, 평가, 배포를 자동화합니다.
