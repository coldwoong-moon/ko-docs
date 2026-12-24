<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/interactive-demo/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis Agent Memory 대화형 데모

고객이 AI 어시스턴트와 대화하는 동안 세션 메모리와 장기 메모리가 변하는 모습을 지켜본 다음, 이후 대화에서 어시스턴트가 무엇을 회상하는지 확인합니다.

Redis Agent Memory는 AI 에이전트에 두 계층의 메모리를 제공합니다. 세션 메모리는 현재 대화를 보관하고, 장기 메모리는 에이전트가 여러 대화에 걸쳐 기억해야 할 내용을 보관합니다. 이 데모는 음식 배달 앱 고객 한 명의 두 대화를 따라갑니다. 고객이 할 말을 선택하면 데모는 각 계층이 무엇을 저장하고, 언제 바뀌고, 얼마나 오래 유지되는지 보여 줍니다.

데모는 브라우저에서 실행되며 Agent Memory 서비스에 연결하지 않습니다. 요청과 응답은 [Agent Memory API](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/api-reference/)의 형태를 따릅니다. 고객, 음식점, 주문은 [Redis Iris 대화형 데모](../concepts/interactive-demo.md)와 같은 샘플 데이터에서 가져왔습니다.

[대화형 데모](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/interactive-demo)

여러 메시지를 시도하여 서비스가 기억하는 내용이 어떻게 달라지는지 확인하세요. **Service settings**를 열어 서비스의 동작 방식을 바꿀 수 있습니다. 예를 들어 고객이 자신의 출입문 코드를 공유하게 한 다음, 민감한 데이터 제외를 **Off**로 설정하고 코드가 어디에 남는지 확인해 보세요.

## 세션 메모리와 장기 메모리 비교

| | 세션 메모리 | 장기 메모리 |
|:--|:--|:--|
| **저장하는 내용** | 대화의 모든 이벤트를 보낸 그대로, 순서대로 저장 | 이후 대화에 유용할 수 있는 독립적인 사실과 이벤트 |
| **쓰이는 시점** | 애플리케이션이 이벤트를 추가할 때 | 추출 주기에 따라 백그라운드에서, 또는 애플리케이션이 메모리를 직접 만들 때 |
| **애플리케이션이 읽는 방법** | ID로 세션을 가져옴 | 의미로 검색하고 소유자, 세션, 네임스페이스, 주제 또는 메모리 유형으로 필터링 |
| **보관 기간** | 단기 TTL, 기본 1시간 | 장기 TTL, 기본 365일 |
| **간결하게 유지하는 방법** | 자동 요약이 오래된 이벤트를 압축 | 추출이 기억할 가치가 있는 정보만 보관 |
| **민감한 데이터 제외** | 적용되지 않음. 이벤트와 요약은 보낸 그대로 보관 | 세션에서 메모리를 추출할 때 적용 |

## 다음 단계

- Redis Cloud에서 [Agent Memory 서비스를 만듭니다](https://redis.io/docs/latest/operate/iris/agent-memory/create-service/).
- [빠른 시작](quickstart.md)을 따라 실제 서비스를 대상으로 Python, Iris CLI 또는 cURL로 같은 예제를 사용해 봅니다.
