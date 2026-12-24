<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/concepts/interactive-demo/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis Iris 대화형 데모

Intent Router, Agent Playbooks, Agent Memory, Context Gateway에 걸친 에이전트 요청 하나를 단계별로 살펴본 다음, 서비스 하나를 빼서 에이전트가 무엇을 잃는지 확인합니다.

[대화형 데모](https://redis.io/docs/latest/develop/ai/context-engine/concepts/interactive-demo/)

Redis Iris는 AI 에이전트에 라우팅, 실시간 비즈니스 데이터에 대한 통제된 접근, 메모리, 승인된 답변을 제공합니다. 이 둘러보기는 [Redis Iris의 동작 방식](index.md)에서 설명한 순서대로, 고객 요청 하나가 네 가지 서비스를 거치는 과정을 한 단계씩 따라갑니다. 그런 다음 Lens가 요청이 어떻게 실행되었는지 보여 줍니다. 마지막 단계에서는 서비스 하나를 빼서 그 서비스가 없으면 에이전트가 무엇을 잃는지 보여 줍니다.

둘러보기는 브라우저에서 실행되며 어떤 서비스에도 연결하지 않습니다. 각 단계는 해당 서비스를 자세히 다루는 문서나 자체 대화형 데모로 연결됩니다. 에이전트의 추론, 답변, 타이밍은 설명을 위한 예시입니다.

## 각 서비스가 더하는 것

| 서비스 | 이 요청에서 하는 일 | 없는 경우 |
|:--|:--|:--|
| [Intent Router](../intent-router/index.md) | 모델 호출 없이 몇 밀리초 만에 메시지를 `reorder` 및 `delivery_fee` 인텐트와 일치시킵니다 | 답변은 같지만, 모델 호출이 먼저 고객이 원하는 것을 알아내야 하므로 시간과 토큰이 더 듭니다 |
| [Context Gateway](../context-gateway/index.md) | 통제된 도구를 통해 배달 시간, 대안, 과거 주문을 조회합니다 | 에이전트가 음식이 제시간에 도착할지 확인할 수 없습니다 |
| [Agent Memory](../agent-memory/index.md) | 지난주 주문과 고객의 땅콩 알레르기를 회상합니다 | 에이전트가 주문은 찾을 수 있지만 알레르기는 찾을 수 없습니다 |
| [Agent Playbooks](../agent-playbooks/index.md) | 지원 팀이 게시한 자주 묻는 질문(FAQ)으로 일반적인 배달 수수료 질문에 답합니다 | 모델이 앱의 수수료를 모르므로 모호한 답변을 하거나 지어냅니다 |

[Lens](../lens/index.md)와 [Agent Mesh](../agent-mesh/index.md)는 베타이며, 둘 다 답변을 바꾸지 않습니다. Lens는 어떤 메모리가 프롬프트에 들어갔는지를 포함하여 요청의 각 단계를 기록하므로, 에이전트가 어떻게 그 답변에 도달했는지 볼 수 있습니다. Agent Mesh는 이 둘러보기에 포함되지 않습니다. Agent Mesh는 클라이언트의 연결이 끊어져도 긴 에이전트 응답을 계속 전달할 수 있게 하므로, 클라이언트는 다시 연결하여 놓친 업데이트를 받을 수 있습니다.

## 다음 단계

- [요청이 Redis Iris를 통해 흐르는 방식](request-flow.md)을 기능별로 확인합니다.
- [Redis Cloud의 Redis Iris](https://redis.io/docs/latest/operate/iris/)를 시작합니다.
