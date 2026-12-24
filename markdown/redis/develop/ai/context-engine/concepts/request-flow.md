<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/concepts/request-flow/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 요청이 Redis Iris를 통해 흐르는 방식

라우팅부터 승인된 답변, 메모리, 통제된 도구까지 Redis Iris 스택의 어느 부분이 어떤 종류의 질문에 답하는지 확인합니다.

[대화형 데모](https://redis.io/docs/latest/develop/ai/context-engine/concepts/request-flow)

Maya의 질문 중 하나를 선택하여 스택의 어느 부분이 그 질문에 답하는지 확인하세요. 각 질문은 Intent Router를 거친 다음 필요한 구성 요소로 갑니다. 질문은 [Redis Iris 대화형 데모](interactive-demo.md)에서 가져왔습니다.

[Redis Iris의 동작 방식](index.md)은 개념 모델을 다룹니다. 이 페이지는 실제 요청을 통해 같은 아이디어를 기능별로 따라갑니다.

Iris의 모든 기능은 같은 한정된 리소스, 즉 모델의 컨텍스트 윈도를 관리합니다. Agent Playbooks는 승인된 답변을 반환하거나, 에이전트가 전체 절차가 필요할 때만 펼치는 스킬 미리 보기를 반환합니다. Agent Memory는 대화에서 보관할 가치가 있는 것을 결정합니다. Context Gateway는 원시 쿼리 결과가 아니라 도구 호출 하나의 결과를 반환하고, 큰 결과는 핸들로 보관합니다. "다음 모델 호출에 무엇이 들어가는가"를 예산으로 여기고 적극적으로 관리하세요. 요청이 Iris에 도달했다고 해서 저절로 관리되지는 않습니다.

이 기능들은 고정된 순서가 아닙니다. 요청은 모델 호출이 일어나기 전에 이 기능들을 어떤 조합으로든 활용할 수 있습니다. [Intent Router](../intent-router/index.md)는 메시지를 처리할 에이전트, 도구, 워크플로를 고르고, [Agent Playbooks](../agent-playbooks/index.md)는 게시된 답변과 절차를 제공하고, [Agent Memory](../agent-memory/index.md)는 세션과 장기 회상을 담당하고, [Context Gateway](../context-gateway/index.md)는 비즈니스 데이터와 기타 시스템에 대한 도구 호출을 담당합니다.

Context Gateway는 에이전트가 호출할 수 있는 모든 도구에 대해 하나의 MCP(Model Context Protocol) 엔드포인트를 제공합니다. 그 엔드포인트 뒤에는 Gateway의 Upstream이 있습니다. 등록한 MCP 서버와, Redis 데이터에 대한 데이터 모델에서 검색 도구를 생성하는 Context Surface가 여기에 해당합니다. 에이전트는 이러한 시스템에 직접 연결하지 않습니다. 에이전트가 Gateway를 통해 도구를 호출하면 Gateway는 그 도구를 제공하는 Upstream으로 호출을 보냅니다. 검색 모드에서 에이전트는 모든 도구를 컨텍스트에 로드하는 대신 `search_tools`로 도구를 찾고 `run_tool`로 실행합니다.

[Lens](../lens/index.md)는 이 각 단계를 추적하고, [Agent Mesh](../agent-mesh/index.md)는 클라이언트의 연결이 끊어져도 응답 스트림을 재개할 수 있게 유지합니다. 둘 다 모델 호출에 컨텍스트를 제공하지 않으므로, 요청에 답하는 대신 모든 요청과 함께 동작합니다.

## Iris가 바꾸는 두 가지

**격리는 타이밍만이 아니라 의미에 관한 것입니다.** 여러 에이전트나 사용자가 Iris를 공유하는 경우가 많습니다. 중요한 충돌은 대개 같은 순간에 같은 레코드를 건드리는 두 쓰기가 아닙니다. 두 에이전트가 같은 사용자에 대해 비슷하지만 다른 메모리를 쓰거나, 거의 중복된 두 플레이북 항목이 같은 부류의 질문에 답하려고 경쟁하는 것입니다. 두 쓰기가 각각은 유효하면서도 서로 어긋날 수 있습니다. 모든 쓰기와 조회의 범위를 사용자, 세션, 데이터 타입으로 지정하면 이를 방지할 수 있습니다. 이러한 범위 지정 식별자를 애플리케이션의 다른 접근 경계만큼 신중하게 다루세요.

**신뢰는 데이터 소스가 아니라 에이전트를 따릅니다.** 애플리케이션 코드는 기본적으로 신뢰되며, 데이터베이스는 코드와 데이터 사이의 경계에서 권한을 적용합니다. 에이전트는 이를 복잡하게 만듭니다. 에이전트의 다음 동작은 검색된 문서나 도구 자체의 출력과 같이 처리 중인 콘텐츠의 영향을 받을 수 있습니다. 그 콘텐츠를 완전히 제어할 수는 없습니다. 에이전트가 읽는 모든 것이 다음에 할 일에 영향을 줄 수 있다고 가정하세요. 이를 염두에 두고 에이전트가 접근할 수 있는 도구와 메모리를 설계하세요. 신뢰할 수 있는 코드 경로가 읽었다는 이유만으로 콘텐츠를 신뢰하지 마세요.

## 다음 단계

- [Agent Playbooks 개념](../agent-playbooks/concepts.md)
- [Agent Memory 개요](../agent-memory/overview.md)
- [Context Gateway 개념](../context-gateway/concepts.md)
- 브라우저에서 실행되는 Agent Memory [대화형 데모](../agent-memory/interactive-demo.md)
