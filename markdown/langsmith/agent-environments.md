<!-- 원문: https://docs.langchain.com/langsmith/agent-environments | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 에이전트 환경

에이전트의 환경이 트레이스를 나누는 방식, 환경을 선택하는 방법, 환경에서 고정된 부분을 설명합니다.

*환경*은 에이전트가 트레이스를 생성했을 때 어디에서 실행되고 있었는지를 기록합니다. [에이전트](agent-registry.md#agent)가 기록하는 모든 트레이스는 고정된 네 가지 중에서 고른 환경 중 정확히 하나에 속합니다.

환경은 트레이스와 함께 이동하므로 에이전트가 실행되던 위치는 트레이스 자체의 속성입니다.

## 환경 이름

네 가지 환경은 고정되어 있으며 사용자 지정 이름은 지원되지 않습니다. 환경 전환기는 프로덕션에 가까운 순서로 나열합니다.

- **Production**
- **Staging**
- **Development**
- **Local**

에이전트가 네 가지 중 몇 개를 갖는지는 [만들어진 방식](create-an-agent.md)에 따라 다릅니다. [LangSmith Studio에서 만든](https://docs.langchain.com/langsmith/build-an-agent) 에이전트는 **Production**만으로 시작하며, 나머지는 트레이스가 처음 그 환경으로 전송될 때 나타납니다. 다른 방식으로 만든 에이전트는 네 가지 모두로 시작합니다.

LangSmith는 각 환경의 트레이스를 분리해 유지합니다. [환경별로 LLM Gateway 정책의 범위를 지정](https://docs.langchain.com/langsmith/llm-gateway-spend-policies#target-agents-and-environments)할 수도 있습니다. 환경은 에이전트가 계측되는 방식을 바꾸지 않으며, 같은 빌드도 [에이전트 주소 지정](log-traces-to-agent.md)을 바꾸면 다른 환경으로 보고할 수 있습니다.

## 환경 선택하기

LangSmith에서 모든 환경이 아니라 하나의 환경이 필요한 곳에서는 항상 같은 컨트롤을 사용합니다. 현재 환경을 표시하는 버튼으로, 클릭하면 목록이 열립니다. 목록에는 에이전트의 환경이 위 순서대로 나열됩니다.

처음 들어갔을 때 선택되는 환경은 구역에 따라 다릅니다.

- **Studio와 알림**: **Production**.
- **Monitoring과 Deployments**: 그 에이전트에서 마지막으로 사용한 환경, 없으면 **Production**.
- **Tracing**: 그 에이전트에서 마지막으로 사용한 환경, 그다음 **Local**, 그다음 에이전트가 가진 첫 번째 환경.

Deployments에는 **Local**이 표시되지 않으며, 미리보기 빌드가 켜져 있고 에이전트에 미리보기가 있으면 목록에 **Preview** 항목이 추가됩니다.

목록에는 에이전트에 존재하는 환경만 있습니다.

이 컨트롤은 Tracing, Monitoring, 알림, [Engine](https://docs.langchain.com/langsmith/engine), Studio, Deployments에서 환경 선택을 담당합니다. [평가자](evaluators.md)와 [Insights](insights.md)도 하나의 환경으로 범위를 지정하지만 이 드롭다운을 사용하지 않습니다.

## 함께 보기

- [에이전트 레지스트리](agent-registry.md)
- [에이전트에 트레이스 기록하기](log-traces-to-agent.md)
- [레거시 통합 설정하기](create-an-agent.md#use-an-environment-project)
- [관측 개념](observability-concepts.md)
