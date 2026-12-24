<!-- 원문: https://modelcontextprotocol.io/community/working-groups/tasks-events | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 작업 및 이벤트 헌장

MCP 작업 및 이벤트(Tasks and Events) 워킹 그룹의 헌장입니다.

## 그룹 유형

**워킹 그룹**

## 사명

작업 및 이벤트 워킹 그룹은 지속성 있는 비동기 실행을 위한 MCP의 기존 토대인 Tasks의 개발을 이어 가고, 서버가 상태 변경을 클라이언트에 능동적으로 알리는 방법을 정의하기 위해 존재합니다. 현재 클라이언트는 폴링하거나 SSE 연결을 열어 둔 채로 서버 측 업데이트를 알게 됩니다. 이 WG는 새 데이터가 있을 때 서버가 알림을 푸시할 수 있게 하는 표준화된 콜백 메커니즘(웹훅 또는 이와 유사한 것)을 명시하며, 여기에는 모든 트랜스포트에서 성립하는 정의된 순서 보장이 포함됩니다.

## 범위

### 범위에 포함되는 것

- **Tasks**: [`io.modelcontextprotocol/tasks`](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2663) 확장의 안정화와 핵심 MCP 프로토콜로의 승격. 구현 피드백 수집, 모호함 해소, 수명 주기에 대해 제안된 변경의 평가가 포함됩니다.
- **명세 작업**: 트리거/콜백 메커니즘, 구독 수명 주기, 전달 의미 체계, 이벤트 순서 보장을 정의하는 SEP.
- **참조 구현**: 서버가 시작하는 알림과 클라이언트 측 콜백 처리를 보여 주는 SDK 구성 요소.
- **여러 영역에 걸친 관심사**: 트랜스포트별 전달 동작에 대해서는 트랜스포트 WG와, Tasks나 이벤트 트리거에 의존하는 에이전트 기반 사용 사례에 대해서는 에이전트 IG와 조율.
- **문서**: Tasks 명세, 그리고 이벤트 기반 패턴과 폴링 기반 접근 방식에서의 마이그레이션 지침을 다루는 명세 절.

### 범위에 포함되지 않는 것

- 트랜스포트 와이어 형식이나 세션 모델의 변경(트랜스포트 WG가 소유).
- MCP 프로토콜이 요구하는 수준을 넘어서는 범용 pub/sub 인프라.
- 서버가 능동적으로 시작하는 전달과 관련 없는 기존 알림 프리미티브(`notifications/resources/updated`, `notifications/tools/list_changed` 등)의 수정.
- 에이전트 기반 MCP 사용 사례와 가능한 에이전트 확장(Agents Extension)의 평가. 이는 에이전트 IG의 소관입니다.

### 관련 그룹

- **[트랜스포트 WG](transports.md)**: 전달과 순서 보장은 트랜스포트의 기능에 의존합니다. 콜백 의미 체계는 stdio, Streamable HTTP, 향후 트랜스포트 전반에서 반드시 일관되어야 합니다.
- **[에이전트 IG](../interest-groups/agents.md)**: 도구로서의 에이전트(agent-as-tool), 원격 에이전트, 감독자/하위 에이전트 패턴은 Tasks와 태스크 완료 알림에 의존합니다. 이 IG는 사용 사례와 요구 사항을 제공하고, 프로토콜 표면은 이 WG가 소유합니다.

## 리더십

| 역할 | 이름             | 조직        | GitHub                                             | 임기    |
| ---- | ---------------- | ------------------- | -------------------------------------------------- | ------- |
| 리드 | Clare Liguori    | Amazon Web Services | [@clareliguori](https://github.com/clareliguori)   | 최초 |
| 리드 | Peter Alexander  | -                   | [@poita](https://github.com/poita)                 | 최초 |
| 리드 | Luca Chang       | Amazon Web Services | [@LucaButBoring](https://github.com/LucaButBoring) | 최초 |
| 리드 | Caitie McCaffrey | Microsoft           | [@CaitieM20](https://github.com/CaitieM20)         | 최초 |

## 권한과 의사 결정권

| 결정 유형 | 권한 수준 |
| --- | --- |
| 회의 운영과 일정 | WG 리드(자율) |
| WG 내 제안의 우선순위 | WG 리드(자율) |
| SEP 트리아지와 종료(범위 내) | WG 리드(자율, 근거 문서화) |
| 범위 내의 기술 설계 | WG 합의 |
| 명세 변경(추가) | WG 합의 → 코어 메인테이너 승인 |
| 명세 변경(호환성을 깨는/근본적인 변경) | WG 합의 → 코어 메인테이너 승인 + 더 폭넓은 검토 |
| 범위 확장 | 코어 메인테이너 승인 필요 |
| WG 멤버 승인 | WG 멤버 후원자 |

## 구성원

| 이름             | 조직        | GitHub                                             | Discord | 수준 |
| ---------------- | ------------------- | -------------------------------------------------- | ------- | ----- |
| Clare Liguori    | Amazon Web Services | [@clareliguori](https://github.com/clareliguori)   |         | 리드  |
| Peter Alexander  | -                   | [@poita](https://github.com/poita)                 |         | 리드  |
| Luca Chang       | Amazon Web Services | [@LucaButBoring](https://github.com/LucaButBoring) |         | 리드  |
| Caitie McCaffrey | Microsoft           | [@CaitieM20](https://github.com/CaitieM20)         |         | 리드  |

## 운영

| 회의 | 빈도 | 시간 | 목적 |
| --- | --- | --- | --- |
| 작업 세션 | 매주 | 30분 | 기술 토론, 제안 검토 |

회의는 [meet.modelcontextprotocol.io](https://meet.modelcontextprotocol.io)에 게시됩니다.

## 리소스

- 인큐베이션 저장소: [modelcontextprotocol/experimental-ext-triggers-events](https://github.com/modelcontextprotocol/experimental-ext-triggers-events)
- 작업 확장 저장소: [modelcontextprotocol/ext-tasks](https://github.com/modelcontextprotocol/ext-tasks)
- Tasks 명세: [SEP-2663: 작업 확장](../../seps/2663-tasks-extension.md)
- Events 확장 저장소: [modelcontextprotocol/ext-events](https://github.com/modelcontextprotocol/ext-events)
- Events 명세: [SEP-3415: Events 확장](../../seps/3415-events-extension.md)

## 결과물과 성공 지표

### 진행 중인 작업 항목

| 항목 | 상태 | 목표일 | 담당자 |
| --- | --- | --- | --- |
| Tasks 안정화와 핵심 프로토콜로의 승격 | 진행 중 | | [@LucaButBoring](https://github.com/LucaButBoring) |
| [SEP-3415: Events 확장](../../seps/3415-events-extension.md) | Final | | [@poita](https://github.com/poita) |
| Tier 1 SDK의 참조 구현 | - | 4월 말 | 미정 |

### 성공 기준

- Tasks가 구현 피드백을 바탕으로 완전히 안정화되고 확장에서 핵심 MCP 프로토콜로 승격됩니다.
- Tasks 안정화를 막는 수명 주기의 모호함과 적합성 공백이 해소되거나 처리 방침이 명시적으로 정해집니다.
- 트리거/콜백 메커니즘과 그 구독 수명 주기를 정의하는 SEP가 수락됩니다.
- 최소 두 개의 Tier 1 SDK에 참조 구현이 있습니다.
- 새 프리미티브를 다루는 적합성 테스트가 있습니다.

## 변경 이력

| 날짜 | 변경 사항 |
| --- | --- |
| 2026-03-24 | 최초 헌장(트리거 및 이벤트 WG라는 이름으로) |
| 2026-10-16 | 작업 및 이벤트 WG로 이름 변경. Tasks 범위와 그 리드가 에이전트 WG에서 이곳으로 옮겨 옴 |
