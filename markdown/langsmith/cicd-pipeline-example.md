<!-- 원문: https://docs.langchain.com/langsmith/cicd-pipeline-example | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith Agent Server와 평가를 사용해 CI/CD 파이프라인 구현하기

이 가이드는 LangSmith Agent Server에 배포된 AI 에이전트 애플리케이션을 위한 종합적인 CI/CD 파이프라인을 구현하는 방법을 보여 줍니다. 이 예제에서는 에이전트를 오케스트레이션하고 만드는 데 [LangGraph](https://docs.langchain.com/oss/python/langgraph/overview) 오픈 소스 프레임워크를, 관측 가능성과 평가에 [LangSmith](observability.md)를 사용합니다. 이 파이프라인은 [cicd-pipeline-example 저장소](https://github.com/langchain-ai/cicd-pipeline-example)를 기반으로 합니다.

## 개요

CI/CD 파이프라인은 다음을 제공합니다.

- **자동화된 테스트**: 단위, 통합, 종단 간 테스트.
- **오프라인 평가**: [AgentEvals](https://docs.langchain.com/oss/python/langchain/test/evals), [OpenEvals](openevals.md#setup), [LangSmith](observability.md)를 사용한 성능 평가.
- **미리 보기 및 프로덕션 배포**: Control Plane API를 사용한 자동화된 스테이징과 품질 관문을 거친 프로덕션 릴리스.
- **모니터링**: 지속적인 평가와 알림.

## 파이프라인 아키텍처

CI/CD 파이프라인은 코드 품질과 안정적인 배포를 보장하기 위해 함께 동작하는 여러 핵심 구성 요소로 이루어집니다.

```mermaid
graph TD
    A1[Code or Graph Change] --> B1[Trigger CI Pipeline]
    A2[Prompt Commit in PromptHub] --> B1
    A3[Online Evaluation Alert] --> B1
    A4[PR Opened] --> B1

    subgraph "Testing"
        B1 --> C1[Run Unit Tests]
        B1 --> C2[Run Integration Tests]
        B1 --> C3[Run End to End Tests]
        B1 --> C4[Run Offline Evaluations]

        C4 --> D1[Evaluate with OpenEvals or AgentEvals]
        C4 --> D2[Assertions: Hard and Soft]

        C1 --> E1[Run LangGraph Dev Server Test]
        C2 --> E1
        C3 --> E1
        D1 --> E1
        D2 --> E1
    end

    E1 --> F1[Push to Staging Deployment - Deploy to LangSmith as Development Type]

    F1 --> G1[Run Online Evaluations on Live Data]
    G1 --> H1[Attach Scores to Traces]

    H1 --> I1[If Quality Below Threshold]
    I1 --> J1[Send to Annotation Queue]
    I1 --> J2[Trigger Alert via Webhook]
    I1 --> J3[Push Trace to Golden Dataset]

    F1 --> K1[Promote to Production if All Pass - Deploy to LangSmith Production]

    J2 --> L1[Slack or PagerDuty Notification]

    subgraph Manual Review
        J1 --> M1[Human Labeling]
        M1 --> J3
    end

    classDef trigger fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef decision fill:#FDF3FF,stroke:#7E65AE,stroke-width:2px,color:#504B5F
    classDef output fill:#EBD0F0,stroke:#885270,stroke-width:2px,color:#441E33
    classDef alert fill:#F8E8E6,stroke:#B27D75,stroke-width:2px,color:#634643
    classDef neutral fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#2F4B68

    class A1,A2,A3,A4 trigger
    class B1,C1,C2,C3,C4,D1,D2,E1 process
    class H1,I1 decision
    class F1,G1,K1 output
    class J2,L1 alert
    class J1,J3,M1 neutral
```

### 트리거 소스

개발 중이든 애플리케이션이 이미 운영 중이든 이 파이프라인을 트리거하는 방법은 여러 가지입니다. 파이프라인은 다음으로 트리거할 수 있습니다.

- **코드 변경**: main/개발 브랜치로의 푸시. LangGraph 아키텍처를 수정하거나, 다른 모델을 시도하거나, 에이전트 로직을 업데이트하거나, 코드를 개선할 수 있습니다.
- **PromptHub 업데이트**: LangSmith PromptHub에 저장된 프롬프트 템플릿의 변경. 새 프롬프트 커밋이 있을 때마다 시스템이 웹훅을 트리거해 파이프라인을 실행합니다.
- **온라인 평가 알림**: 운영 중인 Agent Server의 성능 저하 알림
- **LangSmith 트레이스 웹훅**: 트레이스 분석과 성능 지표를 기반으로 한 자동 트리거.
- **수동 트리거**: 테스트나 긴급 배포를 위한 파이프라인의 수동 시작.

### 테스트 계층

전통적인 소프트웨어와 달리 AI 에이전트 애플리케이션을 테스트할 때는 응답 품질도 평가해야 하므로 워크플로의 각 부분을 테스트하는 것이 중요합니다. 파이프라인은 여러 테스트 계층을 구현합니다.

1. **단위 테스트**: 개별 노드와 유틸리티 함수 테스트.
2. **통합 테스트**: 구성 요소 간 상호작용 테스트.
3. **종단 간 테스트**: 전체 그래프 실행 테스트.
4. **오프라인 평가**: 종단 간 평가, 단일 단계 평가, 에이전트 궤적 분석, 멀티턴 시뮬레이션을 포함한 실제 시나리오에서의 성능 평가.
5. **LangGraph 개발 서버 테스트**: [langgraph-cli](cli.md) 도구를 사용해 (GitHub Action 안에서) LangGraph 에이전트를 실행할 로컬 서버를 띄웁니다. 서버 API 엔드포인트 `/ok`를 사용할 수 있을 때까지 30초 동안 폴링하고, 그 후에는 오류를 발생시킵니다.

## GitHub Actions 워크플로

CI/CD 파이프라인은 GitHub Actions를 [Control Plane API](https://docs.langchain.com/langsmith/api-ref-control-plane) 및 [LangSmith API](smith-api-ref.md)와 함께 사용해 배포를 자동화합니다. 도우미 스크립트가 API 상호작용과 배포를 관리합니다: https://github.com/langchain-ai/cicd-pipeline-example/blob/main/.github/scripts/langgraph_api.py.

워크플로에는 다음이 포함됩니다.

- **새 에이전트 배포**: 새 PR이 열리고 테스트를 통과하면 [Control Plane API](https://docs.langchain.com/langsmith/api-ref-control-plane)를 사용해 새 미리 보기 Agent Server가 만들어집니다. 프로덕션으로 승격하기 전에 스테이징 환경에서 에이전트를 테스트할 수 있습니다.

- **에이전트 배포 리비전**: ID가 같은 기존 Agent Server가 발견되거나 PR이 main에 병합되면 리비전이 만들어집니다. main에 병합하는 경우 미리 보기 Agent Server가 삭제되고 프로덕션 Agent Server가 만들어집니다. 이를 통해 에이전트의 모든 업데이트가 프로덕션 인프라에 제대로 배포되고 통합됩니다.

    ![에이전트 배포 리비전 워크플로](../../langsmith/img/cicd-new-lgp-revision.png.webp)

- **테스트 및 평가 워크플로**: 더 전통적인 테스트 단계(단위 테스트, 통합 테스트, 종단 간 테스트 등) 외에도, 에이전트의 품질을 테스트해야 하므로 파이프라인에는 [오프라인 평가](evaluation-concepts.md#offline-evaluations)와 [에이전트 개발 서버 테스트](local-dev-testing.md)가 포함됩니다. 이러한 평가는 실제 시나리오와 데이터를 사용해 에이전트의 성능을 종합적으로 평가합니다.

    ![테스트와 결과 워크플로](../../langsmith/img/cicd-test-with-results.png.webp)

    ??? note "최종 응답 평가"

        에이전트의 최종 출력을 기대 결과와 비교해 평가합니다. 에이전트의 최종 응답이 품질 기준을 충족하고 사용자의 질문에 올바르게 답하는지 확인하는 가장 일반적인 유형의 평가입니다.

    ??? note "단일 단계 평가"

        LangGraph 워크플로 안의 개별 단계나 노드를 테스트합니다. 전체 파이프라인을 테스트하기 전에 에이전트 로직의 특정 구성 요소를 격리해 검증하여 각 단계가 올바르게 동작하는지 확인할 수 있습니다.

    ??? note "에이전트 궤적 평가"

        모든 중간 단계와 결정 지점을 포함해 에이전트가 그래프를 지나는 전체 경로를 분석합니다. 에이전트 워크플로의 병목, 불필요한 단계, 최적이 아닌 라우팅을 찾는 데 도움이 됩니다. 에이전트가 올바른 도구를 올바른 순서나 올바른 시점에 호출했는지도 평가합니다.

    ??? note "멀티턴 평가"

        에이전트가 여러 상호작용에 걸쳐 컨텍스트를 유지하는 대화 흐름을 테스트합니다. 후속 질문, 명확화, 사용자와의 긴 대화를 처리하는 에이전트에 매우 중요합니다.

    구체적인 테스트 방식은 [LangGraph 테스트 문서](https://docs.langchain.com/oss/python/langgraph/test)를, 오프라인 평가의 종합적인 개요는 [평가 방식 가이드](evaluation-approaches.md)를 참고하세요.

### 사전 준비 사항

CI/CD 파이프라인을 설정하기 전에 다음을 준비하세요.

- AI 에이전트 애플리케이션(여기서는 [LangGraph](https://docs.langchain.com/oss/python/langgraph/overview)로 만든 것)
- [LangSmith 계정](https://smith.langchain.com)
- 에이전트를 배포하고 실험 결과를 가져오는 데 필요한 [LangSmith API 키](create-account-api-key.md)
- 저장소 비밀에 구성된 프로젝트별 환경 변수(예: LLM 모델 API 키, 벡터 저장소 자격 증명, 데이터베이스 연결)

!!! note

    이 예제는 GitHub를 사용하지만 CI/CD 파이프라인은 GitLab, Bitbucket 등 다른 Git 호스팅 플랫폼에서도 동작합니다.

## 배포 옵션

LangSmith는 [LangSmith 인스턴스가 호스팅되는 방식](platform-setup.md)에 따라 여러 배포 방법을 지원합니다.

- **클라우드 LangSmith**: GitHub 직접 통합.
- **셀프 호스팅/하이브리드**: 컨테이너 레지스트리 기반 배포.

배포 흐름은 에이전트 구현을 수정하는 것에서 시작합니다. 최소한 프로젝트에 [`langgraph.json`](application-structure.md)과 의존성 파일(`requirements.txt` 또는 `pyproject.toml`)이 있어야 합니다. `langgraph dev` CLI 도구로 오류를 확인하고 있으면 수정하세요. 오류가 없으면 LangSmith Agent Server에 배포할 때 성공합니다.

```mermaid
graph TD
    A[Agent Implementation] --> B[langgraph.json + dependencies]
    B --> C[Test Locally with langgraph dev]
    C --> D{Errors?}
    D -->|Yes| E[Fix Issues]
    E --> C
    D -->|No| F[Choose LangSmith Instance]

    F --> G[Cloud LangSmith]
    F --> H[Self-Hosted/Hybrid LangSmith]

    subgraph "Cloud LangSmith"
        G --> I[Method 1: Connect GitHub Repo in UI]
        G --> J[Method 2: Control Plane API with GitHub Repo]
        I --> K[Deploy via LangSmith UI]
        J --> L[Deploy via Control Plane API]
    end

    subgraph "Self-Hosted/Hybrid LangSmith"
        H --> S[Build Docker Image langgraph build]
        S --> T[Push to Container Registry]
        T --> U{Deploy via?}
        U -->|UI| V[Specify Image URI in UI]
        U -->|API| W[Use Control Plane API]
        V --> X[Deploy via LangSmith UI]
        W --> Y[Deploy via Control Plane API]
    end

    K --> AA[Agent Ready for Use]
    L --> AA
    X --> AA
    Y --> AA

    AA --> BB{Connect via?}
    BB -->|LangGraph SDK| CC[Use LangGraph SDK]
    BB -->|RemoteGraph| DD[Use RemoteGraph]
    BB -->|REST API| EE[Use REST API]
    BB -->|LangGraph Studio UI| FF[Use LangGraph Studio UI]

    classDef trigger fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef decision fill:#FDF3FF,stroke:#7E65AE,stroke-width:2px,color:#504B5F
    classDef output fill:#EBD0F0,stroke:#885270,stroke-width:2px,color:#441E33

    class A trigger
    class B,C process
    class D,U,BB decision
    class E process
    class F decision
    class G,H process
    class I,J,S,T process
    class K,L,V,W process
    class X,Y,AA output
    class CC,DD,EE,FF output
```

### 수동 배포 사전 준비 사항

에이전트를 배포하기 전에 다음을 준비하세요.

1. **LangGraph 그래프**: 에이전트 구현(예: `./agents/simple_text2sql.py:agent`).
2. **의존성**: 필요한 모든 패키지가 있는 `requirements.txt` 또는 `pyproject.toml`.
3. **구성**: 다음을 지정하는 `langgraph.json` 파일:

    - 에이전트 그래프의 경로
    - 의존성 위치
    - 환경 변수
    - Python 버전

`langgraph.json` 예시:

```json
{
    "graphs": {
        "simple_text2sql": "./agents/simple_text2sql.py:agent"
    },
    "env": ".env",
    "python_version": "3.11",
    "dependencies": ["."],
    "image_distro": "wolfi"
}
```

### 로컬 개발과 테스트

![Studio CLI 인터페이스](../../langsmith/img/cicd-studio-cli.png.webp)

먼저 [Studio](studio.md)를 사용해 로컬에서 에이전트를 테스트하세요.

```bash
# Start local development server with Studio
langgraph dev
```

그러면 다음이 이루어집니다.

- Studio가 포함된 로컬 서버를 띄웁니다.
- 그래프를 시각화하고 상호작용할 수 있습니다.
- 배포 전에 에이전트가 올바르게 동작하는지 검증합니다.

!!! note

    에이전트가 로컬에서 오류 없이 실행되면 LangSmith 배포도 성공할 가능성이 높습니다. 이 로컬 테스트는 배포를 시도하기 전에 구성 문제, 의존성 문제, 에이전트 로직 오류를 찾는 데 도움이 됩니다.

자세한 내용은 [LangGraph CLI 문서](cli.md#dev)를 참고하세요.

### 방법 1: LangSmith Agent Server UI {#method-1-langsmith-deployment-ui}

LangSmith Agent Server UI를 사용해 에이전트를 배포합니다.

1. [LangSmith 대시보드](https://smith.langchain.com)로 이동합니다.
2. **Agent Servers** 섹션으로 이동합니다.
3. 오른쪽 위의 **+ Agent Server** 버튼을 클릭합니다.
4. 드롭다운 메뉴에서 LangGraph 에이전트가 있는 GitHub 저장소를 선택합니다.

**지원되는 배포:**

- **클라우드 LangSmith**: 드롭다운 메뉴를 통한 GitHub 직접 통합
- **셀프 호스팅/하이브리드 LangSmith**: Image Path 필드에 이미지 URI 지정(예: `docker.io/username/my-agent:latest`)

!!! info

    **장점:**

    - 간단한 UI 기반 배포
    - GitHub 저장소와의 직접 통합(클라우드)
    - 수동 Docker 이미지 관리 불필요(클라우드)

### 방법 2: Control Plane API

배포 유형마다 다른 방식으로 Control Plane API를 사용해 배포합니다.

**클라우드 LangSmith의 경우:**

- Control Plane API로 GitHub 저장소를 가리켜 배포를 만듭니다
- 클라우드 배포에는 Docker 이미지 빌드가 필요하지 않습니다

**셀프 호스팅/하이브리드 LangSmith의 경우:**

```bash
# Build Docker image
langgraph build -t my-agent:latest

# Push to your container registry
docker push my-agent:latest
```

배포 환경이 접근할 수 있는 어떤 컨테이너 레지스트리(Docker Hub, AWS ECR, Azure ACR, Google GCR 등)에든 푸시할 수 있습니다.

**지원되는 배포:**

- **클라우드 LangSmith**: Control Plane API를 사용해 GitHub 저장소에서 배포를 만듭니다
- **셀프 호스팅/하이브리드 LangSmith**: Control Plane API를 사용해 컨테이너 레지스트리에서 배포를 만듭니다

자세한 내용은 [LangGraph CLI 빌드 문서](cli.md#build)를 참고하세요.

### 배포된 에이전트에 연결하기

- **[LangGraph SDK](https://docs.langchain.com/langsmith/langgraph-python-sdk)**: 프로그래밍 방식의 통합에 LangGraph SDK를 사용합니다.
- **[RemoteGraph](use-remote-graph.md)**: 원격 그래프 연결에 RemoteGraph를 사용해 연결합니다(다른 그래프에서 자신의 그래프 사용).
- **[REST API](https://docs.langchain.com/langsmith/server-api-ref)**: 배포된 에이전트와 HTTP 기반으로 상호작용합니다.
- **[Studio](studio.md)**: 테스트와 디버깅을 위한 시각적 인터페이스에 접근합니다.

### 환경 구성

#### 데이터베이스와 캐시 구성

기본적으로 Agent Server 호스팅은 PostgreSQL 인스턴스와 Redis 인스턴스를 프로비저닝해 줍니다. 외부 서비스를 사용하려면 새 Agent Server나 리비전에 다음 환경 변수를 설정하세요.

```bash
# Set environment variables for external services
export POSTGRES_URI_CUSTOM="postgresql://user:pass@host:5432/db"
export REDIS_URI_CUSTOM="redis://host:6379/0"
```

자세한 내용은 [환경 변수 문서](env-var-self-hosted.md)를 참고하세요.

## 문제 해결

### 잘못된 API 엔드포인트

연결 문제가 발생하면 LangSmith 인스턴스에 맞는 엔드포인트 형식을 사용하고 있는지 확인하세요. 엔드포인트가 서로 다른 두 가지 API가 있습니다.

#### LangSmith API(트레이스, 수집 등)

LangSmith API 작업(트레이스, 평가, 데이터셋)의 경우:

| LangSmith 리전 | URL |
| --- | --- |
| GCP US | `https://api.smith.langchain.com` |
| GCP EU | `https://eu.api.smith.langchain.com` |
| GCP APAC | `https://apac.api.smith.langchain.com` |
| AWS US | `https://aws.api.smith.langchain.com` |
| Azure US | `https://azure.api.smith.langchain.com` |

셀프 호스팅 LangSmith 인스턴스에서는 `http(s)://<langsmith-url>/api`를 사용하세요. `<langsmith-url>`은 셀프 호스팅 인스턴스의 URL입니다.

!!! note

    `LANGSMITH_ENDPOINT` 환경 변수에 엔드포인트를 설정한다면 API URL을 사용하세요. 예: `https://api.smith.langchain.com`, 셀프 호스팅이라면 `http(s)://<langsmith-url>/api`.

#### Control Plane API(Agent Server 배포) {#langsmith-deployment-api-deployments}

컨트롤 플레인 작업(Agent Server 배포와 리비전)의 경우:

| LangSmith 리전 | URL |
| --- | --- |
| GCP US | `https://api.host.langchain.com` |
| GCP EU | `https://eu.api.host.langchain.com` |
| GCP APAC | `https://apac.api.host.langchain.com` |
| AWS US | `https://aws.api.host.langchain.com` |
| Azure US | `https://azure.api.host.langchain.com` |

셀프 호스팅 LangSmith 인스턴스에서는 `http(s)://<langsmith-url>/api-host`를 사용하세요. `<langsmith-url>`은 셀프 호스팅 인스턴스의 URL입니다.
