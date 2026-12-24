<!-- 원문: https://docs.langchain.com/langsmith/navigate-agents | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 에이전트 탐색하기

LangSmith 헤더에서 워크스페이스와 에이전트를 찾고, 에이전트 사이를 전환하고, 에이전트의 Overview를 엽니다.

워크스페이스의 [에이전트](agent-registry.md#agent) 사이를 이동하려면 상단 표시줄의 에이전트 전환기를 사용하세요. 에이전트를 선택하면 해당 에이전트의 차트와 트레이스 목록만 볼 수 있습니다.

## 헤더에서 컨트롤 찾기

LangSmith 헤더에는 워크스페이스, 선택한 에이전트, 현재 페이지가 표시됩니다.

- **왼쪽**: 사이드바 토글을 사용하여 사이드바를 접거나 펼칩니다. 워크스페이스 이름을 선택하여 [워크스페이스를 전환](set-up-hierarchy.md#manage-and-navigate-workspaces)하거나, 이름 위에 마우스를 올려 워크스페이스와 조직 이름을 확인합니다. [에이전트 전환기](#switch-between-agents)는 워크스페이스 이름 옆에 있습니다.
- **가운데**: 페이지 제목이나 이동 경로(breadcrumb)가 현재 페이지를 표시합니다. 헤더에 이동 경로가 표시되면 앞쪽 항목을 선택하여 해당 페이지로 돌아갈 수 있습니다. 예를 들어 데이터세트의 상세 페이지에서 **Datasets & Experiments**를 선택하면 데이터세트 목록으로 돌아갑니다. 이동 경로는 **Evaluators**와 **Annotation Queues**에도 나타날 수 있습니다. 공간이 제한되면 제목이 숨겨질 수 있습니다.
- **오른쪽**: 검색, 알림, [새 에이전트 메뉴](create-an-agent.md#start-from-the-new-agent-menu) 또는 사용 가능한 경우 [Ask Engine](https://docs.langchain.com/langsmith/ask-engine)을 엽니다. 좁은 창에서는 **More**에서 검색과 알림을 찾으세요.

## 에이전트 사이 전환하기

헤더에서 **All agents** 또는 현재 에이전트의 이름을 선택하여 에이전트 전환기를 엽니다. 이름으로 에이전트를 검색하여 선택합니다. 레이아웃에 에이전트 이름 옆에 별도의 화살표가 표시되면 화살표를 선택하여 전환기를 엽니다.

이에 해당하는 주소는 `/o/<workspaceId>/a/<agentIdentifier>/...`입니다. 워크스페이스 자리에는 UUID가, 에이전트 자리에는 에이전트의 [식별자](agent-registry.md#identifiers-and-display-names)가 들어갑니다. 에이전트 자리의 하이픈은 모든 에이전트를 뜻하므로 `/a/-`는 **All agents** 보기이고 `/a/<agentIdentifier>`는 단일 에이전트입니다. 주소 표시줄에서 두 상태 중 하나를 설정할 수 있으며, 이 방식으로 두 보기 중 하나에 직접 링크할 수 있습니다.

## 모든 에이전트 보기와 단일 에이전트 보기

전환기는 두 보기 사이를 이동합니다.

- **All agents**: 워크스페이스의 모든 에이전트가 한 행씩 표시되는 에이전트 목록입니다. 빈 워크스페이스에서는 대신 첫 에이전트를 빌드하거나 연결하는 방법을 제공하는 시작 화면이 표시됩니다. 옵션은 [새 에이전트 메뉴](create-an-agent.md#start-from-the-new-agent-menu)를 참고하세요.
- **단일 에이전트**: 해당 에이전트의 Overview입니다.

헤더에 워크스페이스 전환기가 있는 레이아웃에서는 사이드바의 **Overview** 항목이 같은 두 보기를 엽니다. 선택한 에이전트가 없으면 에이전트 목록을 열고, 에이전트를 선택한 상태이면 해당 에이전트의 Overview를 엽니다. 일부 섹션은 먼저 에이전트를 고르도록 요청합니다. [에이전트가 필요한 섹션](#sections-that-require-an-agent)을 참고하세요.

## 에이전트가 필요한 섹션

워크스페이스의 모든 에이전트를 나열하는 에이전트 목록과 워크스페이스의 모든 Agent Server를 나열하는 Agent Servers를 포함하여 대부분의 섹션은 **All agents**가 선택된 상태에서 동작합니다. Engine, Studio, Tracing, Monitoring에서는 에이전트를 선택해야 합니다. **All agents**가 선택된 상태에서 이 섹션을 열면 표시되는 내용은 워크스페이스에 이미 에이전트가 있는지에 따라 달라집니다.

워크스페이스에 에이전트가 있으면 섹션에 **Pick an agent to view**라는 제목 아래 고를 수 있는 검색 가능한 에이전트 목록이 표시됩니다. 상단 표시줄이 그대로 유지되므로 전환기에서 고를 수도 있습니다. Tracing에서는 `projects:create` 권한이 있는 사용자에게 목록 아래에 **Connect an agent**가 표시됩니다. 목록에는 워크스페이스의 모든 에이전트가 포함됩니다.

Studio는 **Agent Studio**라는 제목의 자체 페이지에서 열리며 세 가지 선택지가 있습니다.

- **Build a new agent**: [Studio에서 에이전트 빌드하기](build-an-agent.md)를 시작합니다.
- **Connect a local server**: 컴퓨터에서 에이전트를 실행하고 디버그합니다.
- **Select existing agent**: 에이전트 목록을 표시하며, 그 아래에 **Connect agent server**가 있습니다.

워크스페이스에 에이전트가 없으면 Engine, Studio, Tracing, Monitoring의 에이전트 목록은 비어 있고 **No agents available**이라고 표시됩니다. 워크스페이스에 Agent Server가 없으면 Agent Servers는 첫 Agent Server를 만드는 방법을 제공하는 자체 페이지를 표시합니다.

에이전트를 고르면 이 섹션들 사이를 이동해도 LangSmith가 선택을 유지합니다. 선택을 해제하려면 전환기를 열고 **All agents**를 선택하거나 에이전트 이름 옆의 **X**를 선택합니다. 일부 레이아웃에서는 마우스를 올리면 **X**가 나타납니다.

## Settings 열기

Settings는 자체 레이아웃으로 열립니다. 에이전트 전환기가 사라지고, 내비게이션이 Organizations와 Workspace 섹션으로 나뉘며, **Back to LangSmith** 링크를 통해 에이전트 보기로 돌아갑니다.

## 에이전트 Overview 읽기

에이전트를 선택하면 LangSmith가 해당 에이전트의 Overview를 엽니다.

코딩 에이전트가 아닌 에이전트의 경우 헤더에 에이전트의 이름과 리소스 내비게이션이 표시됩니다. 배포된 에이전트의 경우 **Agent Server**를 선택하여 Agent Server와 환경을 살펴봅니다. 활성 리비전이 있으면 헤더에 환경별 리비전 정보가 표시됩니다. Studio에서 빌드한 에이전트는 대신 Studio 런타임을 사용하므로 이 링크가 비활성화됩니다. [네 가지 경로 비교하기](create-an-agent.md#compare-the-four-routes)를 참고하세요.

[에이전트 주소 지정](log-traces-to-agent.md)에는 표시 이름이나 **ID** 배지로 복사한 UUID가 아니라 에이전트의 식별자를 사용하세요. 헤더에 **Identifier**가 표시되면 이를 열어 원하는 환경의 식별자를 복사하세요. [식별자와 표시 이름](agent-registry.md#identifiers-and-display-names)을 참고하세요.

Overview 프로필에는 [Engine](engine.md), 에이전트 활동, **Models**, **Tools**, 피드백 활동, Engine 이슈가 포함됩니다. 코딩 에이전트는 별도의 사용량 및 풀 리퀘스트 결과 보기를 사용합니다. 헤더에 리소스 링크가 없으면 왼쪽 내비게이션을 사용하세요.

## 함께 보기

- [에이전트 레지스트리](agent-registry.md)
- [에이전트 만들기](create-an-agent.md)
- [에이전트 환경](agent-environments.md)
- [에이전트 환경에 배포하기](deploy-to-agent-environment.md)
- [추적 빠른 시작](observability-quickstart.md)
