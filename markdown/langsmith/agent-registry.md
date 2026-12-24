<!-- 원문: https://docs.langchain.com/langsmith/agent-registry | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 에이전트 레지스트리

LangSmith Agent Registry가 무엇인지, 에이전트가 무엇인지, 환경이 에이전트의 트레이스를 어떻게 나누는지, 식별자와 표시 이름이 어떻게 다른지 설명합니다.

조직이 더 많은 에이전트를 만들수록 어떤 에이전트가 있고 어디에서 실행되는지 알기가 더 어려워집니다. LangSmith Agent Registry는 에이전트를 등록하는 중앙 위치를 제공해, 어디에 호스팅되든 조직이 실행하는 모든 에이전트를 한곳에서 관리할 수 있게 합니다. 에이전트를 만들면 등록되며, 네 가지 방법으로 만들 수 있습니다.

- [LangSmith Studio에서 만들기](https://docs.langchain.com/langsmith/build-an-agent).
- LangSmith 외부에서 실행되는 에이전트의 경우 [**Connect an agent** 대화 상자에서 만들기](create-an-agent.md#name-an-agent-traced-from-outside-langsmith).
- [SDK 호출이나 API 요청으로 만들기](create-an-agent.md#create-an-agent-programmatically).
- LangSmith로 [배포하기](https://docs.langchain.com/langsmith/deploy-to-agent-environment).

에이전트가 존재하면 LangSmith로 트레이스를 보낼 수 있는 어떤 프레임워크에서든, 에이전트가 실행되는 어디에서든 [트레이스를 보낼](log-traces-to-agent.md) 수 있습니다.

각 에이전트는 LangSmith가 트레이스의 주소를 지정하는 데 사용하는 고유한 [식별자](#identifiers-and-display-names)를 받습니다.

LangSmith의 나머지 부분은 이 에이전트에 연결됩니다. 데이터셋, 평가자, 배포, 트레이스, 알림은 각각 Agent Registry의 에이전트에 연결됩니다.

LangSmith

- **[만들기](https://docs.langchain.com/build-overview)**

- **[테스트](evaluation.md)**

- **[배포](deploy-overview.md)**

- **[모니터링](observability.md)**

- **[에이전트 레지스트리](#agent)**

## 에이전트

*에이전트*는 도구, 스킬, 서브에이전트를 사용해 작업을 처음부터 끝까지 완료하는 AI 시스템입니다. LangSmith에서 에이전트는 워크스페이스를 구성하는 단위이기도 합니다. 이름을 한 번 지정하면 LangSmith는 그 에이전트가 하는 일을 그 이름 아래에 Production, Staging, Development, Local의 네 가지 [환경](agent-environments.md)으로 나눠 기록합니다. 트레이스, 알림, 평가자, 미리 만들어진 대시보드는 각각 한 에이전트의 한 환경에 속합니다. [데이터셋](evaluation-concepts.md#datasets)과 사용자 지정 대시보드는 예외입니다. 데이터셋은 하나 이상의 에이전트에 연결되고 어떤 환경에도 연결되지 않으며, 사용자 지정 대시보드는 환경이 아니라 에이전트에 연결됩니다.

모든 트레이스에는 에이전트와 그 에이전트의 환경 하나가 함께 기록되므로, 무엇이 트레이스를 생성했고 어디에서 실행되었는지가 도착하는 즉시 기록됩니다. LangSmith는 이 맥락에 따라 동작할 수 있습니다. 알림은 프로덕션을 감시하면서 로컬 실행에는 반응하지 않고, 각 환경은 자체적으로 미리 만들어진 대시보드를 가지며, [Insights](insights.md) 보고서는 실행한 환경의 트래픽을 다룹니다.

```mermaid
%%{init: {"theme":"base","themeVariables":{"fontFamily":"Inter, system-ui, sans-serif","lineColor":"#40668D","primaryColor":"#E5F4FF","primaryTextColor":"#030710","primaryBorderColor":"#006DDD","clusterBkg":"transparent"}}}%%
flowchart LR
    WS("<div style='padding:2px 6px'><b>Workspace</b><br/>Holds every agent</div>")
    AG("<div style='padding:2px 6px'><b>Agent</b><br/>What you name</div>")
    EN("<div style='text-align:left;padding:2px 6px'><b>Environment</b><br/>&nbsp;•&nbsp; Production<br/>&nbsp;•&nbsp; Staging<br/>&nbsp;•&nbsp; Development<br/>&nbsp;•&nbsp; Local</div>")
    TR("<div style='padding:2px 6px'><b>Trace</b><br/>Belongs to one<br/>environment</div>")

    WS ==> AG ==> EN ==> TR

    classDef neutral fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#2F4B68,rx:10,ry:10
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710,rx:10,ry:10
    classDef output fill:#EBD0F0,stroke:#885270,stroke-width:2px,color:#441E33,rx:10,ry:10

    class WS,EN neutral
    class AG process
    class TR output
```

### 환경

*환경*은 에이전트가 트레이스를 생성했을 때 어디에서 실행되고 있었는지를 기록합니다. 이름은 Production, Staging, Development, Local로 고정되어 있습니다.

자세한 내용은 [에이전트 환경](agent-environments.md)을 참고하세요.

### 식별자와 표시 이름

모든 에이전트에는 두 가지 이름이 있으며 서로 다른 역할을 합니다.

- **식별자**: 에이전트를 만들 때 설정되며 이후에는 편집할 수 없습니다. 직접 제공하는지 LangSmith가 생성하는지는 [에이전트가 만들어진 방식](create-an-agent.md)에 따라 다릅니다. LangSmith는 트레이스의 주소를 지정하는 데 식별자를 사용하므로 표시 이름이 바뀌어도 안정적으로 유지됩니다.
- **표시 이름**: UI에서 에이전트가 나타나는 모든 곳에 표시됩니다. [LangSmith Studio에서 만든](https://docs.langchain.com/langsmith/build-an-agent) 에이전트는 설정의 **Name** 필드에서 이름을 바꿉니다. 이름을 바꿔도 기존 트레이스가 옮겨지거나 새 트레이스가 기록되는 위치가 바뀌지 않습니다.

추적에는 에이전트 Overview의 **ID** 배지로 복사한 UUID가 아니라 식별자를 사용하세요. 머리글에 **Identifier**가 표시되면 열어서 의도한 환경의 식별자를 복사합니다.

## 에이전트 찾기와 관리하기

에이전트를 등록한 뒤에는 다음 페이지에서 에이전트를 찾고 변경을 추적합니다.

- **에이전트 찾기**: 에이전트 전환기로 에이전트 목록(**All agents**)과 단일 에이전트 사이를 이동합니다. [에이전트 탐색하기](https://docs.langchain.com/langsmith/navigate-agents)를 참고하세요.
- **변경 감사하기**: [감사 로그](https://docs.langchain.com/langsmith/audit-logs)는 에이전트가 만들어지거나, 업데이트되거나, 삭제될 때와 환경이 추가될 때를 기록합니다.

## 다음 단계

- **[환경](agent-environments.md)**

    에이전트의 트레이스가 나뉘는 네 가지 환경과 환경을 전환하는 방법.

- **[에이전트 탐색하기](https://docs.langchain.com/langsmith/navigate-agents)**

    에이전트 전환기, 에이전트 목록, 에이전트 Overview.

- **[에이전트에 트레이스 기록하기](log-traces-to-agent.md)**

    에이전트 주소 지정이 트레이스를 에이전트와 환경으로 보내는 방식과 충돌하는 대상 설정을 제거하는 방법.

- **[에이전트 만들기](create-an-agent.md)**

    추적하기 전에 에이전트를 등록하고, 식별자를 정하고, 환경을 설정합니다.
