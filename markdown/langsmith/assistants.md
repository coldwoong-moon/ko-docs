<!-- 원문: https://docs.langchain.com/langsmith/assistants | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 어시스턴트

*어시스턴트*는 그래프의 핵심 로직과 별개로 설정(예: 프롬프트, LLM 선택, 도구)을 관리할 수 있게 해 주는 [Agent Server](agent-server.md) 개념입니다. 이를 통해 같은 그래프 아키텍처에서 런타임 동작이 서로 다른 여러 특화 버전을 만들 수 있습니다. (그래프의 구조를 바꾸는 대신) 설정을 달리해 각 어시스턴트를 서로 다른 [사용 사례](#use-cases)에 맞게 최적화합니다.

예를 들어 공통 그래프 아키텍처로 만든 범용 글쓰기 에이전트를 생각해 보세요. 구조는 같지만 블로그 글과 트윗처럼 글쓰기 스타일이 다르면 성능을 최적화하기 위한 맞춤 설정이 필요합니다. 이러한 변형을 지원하기 위해, 기반 그래프는 공유하지만 모델 선택과 시스템 프롬프트가 다른 여러 어시스턴트(예: 블로그용 하나와 트윗용 하나)를 만들 수 있습니다.

![어시스턴트 버전](../../langsmith/img/assistants.png.webp)

Agent Server API는 어시스턴트와 그 버전을 만들고 관리하는 여러 엔드포인트를 제공합니다. 자세한 내용은 [API 레퍼런스](https://docs.langchain.com/langsmith/server-api-ref)를 참고하세요.

!!! info

    어시스턴트는 [LangSmith Agent Server](agent-server.md) 개념입니다. 오픈 소스 LangGraph 라이브러리에서는 사용할 수 없습니다.

## 어시스턴트가 배포와 함께 동작하는 방식

[LangSmith Agent Server](agent-server.md)에 그래프를 배포하면 그 그래프의 기본 설정에 연결된 **기본 어시스턴트**가 자동으로 만들어집니다. 그런 다음 같은 그래프에 대해 각각 자체 설정을 가진 어시스턴트를 추가로 만들 수 있습니다.

배포가 [`langgraph.json`](application-structure.md#configuration-file)에 여러 그래프를 정의한다면 각 그래프는 자체 기본 어시스턴트를 갖습니다.

```json
{
    "graphs": {
        "graph_id_1": "path_to_graph_id_1",  // default assistant created for graph_id_1
        "graph_id_2": "path_to_graph_id_2"   // default assistant created for graph_id_2
    }
}
```

즉 배포에 정의된 그래프마다 하나씩, 여러 기본 어시스턴트가 있을 수 있습니다.

어시스턴트에는 다음과 같은 주요 특징이 있습니다.

- **[API와 UI로 관리](configuration-cloud.md)**: Agent Server/LangGraph SDK 또는 [LangSmith UI](https://smith.langchain.com)를 사용해 어시스턴트를 만들고, 나열하고, 업데이트하고, 버전을 관리하고, 가져옵니다.
- **하나의 그래프, 여러 어시스턴트**: 배포된 그래프 하나가 각각 설정(예: 프롬프트, 모델, 도구)이 다른 여러 어시스턴트를 지원할 수 있습니다.
- **[버전이 관리되는](#versioning) 설정**: 각 어시스턴트는 버전 관리를 통해 자체 설정 이력을 유지합니다. 어시스턴트를 편집하면 새 버전이 만들어지며, 어떤 버전으로든 승격하거나 롤백할 수 있습니다.
- **그래프 변경 없는 [설정](#configuration) 업데이트**: 어시스턴트 설정을 통해 프롬프트, 모델 선택, 기타 설정을 업데이트하므로, 그래프 코드를 수정하거나 다시 배포하지 않고 빠르게 반복 개선할 수 있습니다.

!!! note

    어시스턴트를 호출할 때 [`langgraph.json`](application-structure.md#configuration-file)에서 다음 중 하나를 지정할 수 있습니다.

    - **그래프 ID**(예: `"agent"`): 그 그래프의 기본 어시스턴트를 사용합니다
    - **어시스턴트 ID**(UUID): 특정 어시스턴트 설정을 사용합니다

    이러한 유연성 덕분에 기본 설정으로 빠르게 테스트하거나 어떤 설정을 사용할지 정확히 제어할 수 있습니다.

### 설정

어시스턴트는 LangGraph 오픈 소스의 [설정](https://docs.langchain.com/oss/python/langgraph/graph-api#runtime-context) 개념을 기반으로 합니다.

설정은 오픈 소스 LangGraph 라이브러리에서도 사용할 수 있지만, 어시스턴트는 배포된 그래프와 밀접하게 결합되어 있으므로 LangSmith Agent Server에만 있습니다. 배포하면 Agent Server가 그래프의 기본 설정을 사용해 각 그래프의 기본 어시스턴트를 자동으로 만듭니다.

실제로 어시스턴트는 특정 설정을 가진 그래프의 *인스턴스*일 뿐입니다. 따라서 여러 어시스턴트가 같은 그래프를 참조하면서 서로 다른 설정(예: 프롬프트, 모델, 도구)을 가질 수 있습니다. LangSmith Agent Server API는 어시스턴트를 만들고 관리하는 여러 엔드포인트를 제공합니다. 어시스턴트를 만드는 방법에 대한 자세한 내용은 [API 레퍼런스](https://docs.langchain.com/langsmith/server-api-ref)와 [이 안내](configuration-cloud.md)를 참고하세요.

### 사용 사례

어시스턴트는 같은 그래프 아키텍처를 서로 다른 설정으로 배포해야 할 때 이상적입니다. 일반적인 사용 사례는 다음과 같습니다.

- **사용자 수준 개인화**

    - 사용자별로 모델 선택, 시스템 프롬프트, 도구 사용 가능 여부를 사용자 지정합니다.
    - 사용자 기본 설정을 저장하고 각 상호작용에 자동으로 적용합니다.
    - 사용자가 서로 다른 AI 성격이나 전문성 수준 중에서 선택할 수 있게 합니다.

- **고객 또는 조직별 설정**

    - 고객이나 조직마다 별도의 설정을 유지합니다.
    - 별도의 인프라를 배포하지 않고 클라이언트마다 동작을 사용자 지정합니다.
    - 설정 변경을 특정 고객으로 격리합니다.

```mermaid
graph TD
    A["Graph: agent<br/>(deployed)"]
    A --> B["Customer A Assistant<br/>━━━━━━━━━━━━━<br/>Model: GPT-4<br/>Tone: Legal<br/>Tools: Custom"]
    A --> C["Customer B Assistant<br/>━━━━━━━━━━━━━<br/>Model: Claude<br/>Tone: Casual<br/>Tools: Standard"]
    A --> D["Customer C Assistant<br/>━━━━━━━━━━━━━<br/>Model: GPT-3.5<br/>Tone: Formal<br/>Tools: Limited"]

    style A fill:#E5F4FF,stroke:#006DDD,stroke-width:3px,color:#030710
    style B fill:#B3E0F2,stroke:#4A90E2,stroke-width:2px,color:#1E3A5F
    style C fill:#B3E0F2,stroke:#4A90E2,stroke-width:2px,color:#1E3A5F
    style D fill:#B3E0F2,stroke:#4A90E2,stroke-width:2px,color:#1E3A5F
```

- **환경별 설정**

    - 개발, 스테이징, 프로덕션에 서로 다른 모델이나 설정을 사용합니다.
    - 프로덕션으로 승격하기 전에 스테이징에서 설정 변경을 테스트합니다.
    - 비프로덕션 환경에서 더 작은 모델로 비용을 줄입니다.

- **A/B 테스트와 실험**

    - 서로 다른 프롬프트, 모델, 매개변수 설정을 비교합니다.
    - 일부 사용자에게 설정 변경을 점진적으로 배포합니다.
    - 설정 변형 사이의 성능 차이를 측정합니다.

- **특화된 작업 변형**

    - 범용 에이전트의 도메인별 버전을 만듭니다.
    - 서로 다른 언어, 지역, 산업에 맞게 설정을 최적화합니다.
    - 실행 세부 사항은 달리하면서 일관된 그래프 로직을 유지합니다.

```mermaid
graph TD
    A["Graph: writing-agent<br/>(deployed)"]
    A --> B["Blog Assistant<br/>━━━━━━━━━━━━━<br/>Model: GPT-4<br/>Tone: Formal<br/>Style: Long-form<br/>Tools: SEO optimization"]
    A --> C["Tweet Assistant<br/>━━━━━━━━━━━━━<br/>Model: GPT-4-mini<br/>Tone: Casual<br/>Style: 280-char limit<br/>Tools: Hashtag suggestions"]
    A --> D["Email Assistant<br/>━━━━━━━━━━━━━<br/>Model: GPT-4<br/>Tone: Professional<br/>Style: Medium length<br/>Tools: Templates"]

    style A fill:#E5F4FF,stroke:#006DDD,stroke-width:3px,color:#030710
    style B fill:#B3E0F2,stroke:#4A90E2,stroke-width:2px,color:#1E3A5F
    style C fill:#B3E0F2,stroke:#4A90E2,stroke-width:2px,color:#1E3A5F
    style D fill:#B3E0F2,stroke:#4A90E2,stroke-width:2px,color:#1E3A5F
```

### 버전 관리

어시스턴트는 시간에 따른 변경을 추적하는 버전 관리를 지원합니다. 어시스턴트를 만든 뒤 편집하면 자동으로 새 버전이 만들어집니다.

- 업데이트할 때마다 어시스턴트의 새 버전이 만들어집니다.
- 어떤 버전이든 활성 버전으로 승격할 수 있습니다.
- 이전 버전으로 롤백하려면 그 버전을 활성으로 설정하기만 하면 됩니다.
- 모든 버전은 참조와 롤백을 위해 계속 사용할 수 있습니다.

!!! warning

    어시스턴트를 업데이트할 때는 전체 설정 페이로드를 제공해야 합니다. 업데이트 엔드포인트는 새 버전을 처음부터 만들며 이전 버전과 병합하지 않습니다. 유지하려는 모든 설정 필드를 포함하세요.

어시스턴트 버전을 관리하는 자세한 방법은 [어시스턴트 관리하기 안내](configuration-cloud.md#create-a-new-version-for-your-assistant)를 참고하세요.
