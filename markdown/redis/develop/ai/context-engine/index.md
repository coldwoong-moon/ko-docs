<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis Iris

Redis Iris는 메모리, 승인된 답변, 비즈니스 데이터에 대한 통제된 접근, 턴별 추적을 제공하여 고객이 AI 에이전트로 정확하고 일관된 경험을 할 수 있게 하는 관리형 및 자체 관리형 서비스 모음입니다.

[대화형 데모](https://redis.io/docs/latest/develop/ai/context-engine/concepts/interactive-demo/)

Redis Iris는 컨텍스트를 인식하는 AI 에이전트를 구축할 때의 인프라 부담을 없애 줍니다.

## Redis Iris 살펴보기

- **[개념](concepts/index.md)**: 에이전트가 Redis Iris에 컨텍스트를 요청하면 일어나는 일

- **[SDK와 CLI 설정](sdk-and-cli.md)**: redis-iris를 설치하고 Redis Cloud 또는 자체 관리형 배포에 연결하기

- **[Agent Memory](agent-memory/index.md)**: 에이전트 상호 작용 전반에 걸친 영속적인 단기 메모리와 장기 메모리

- **[Agent Playbooks](agent-playbooks/index.md)**: 에이전트를 위한 재사용 가능한 답변과 절차 게시하기

- **[Context Gateway](context-gateway/index.md)**: 모든 MCP 서버의 도구와 Redis 데이터를 위한 하나의 MCP 엔드포인트

- **[Intent Router](intent-router/index.md)**: 요청을 인텐트로 분류하고 적절한 도구나 에이전트로 라우팅하기

- **[Lens(베타)](lens/index.md)**: 각 턴의 배경이 되는 컨텍스트를 추적하여 에이전트 답변 디버깅하기

- **[Agent Mesh(베타)](agent-mesh/index.md)**: Python 복제본 간에 에이전트 간 작업 상태를 공유하고 이벤트 전달 재개하기

## Redis Iris란 무엇인가요?

Redis Iris는 다음과 같은 기능을 제공하는, 프로덕션 준비가 된 AI 에이전트용 컨텍스트 엔진입니다.

- **영속 메모리 추가**: 에이전트가 세션 간에 과거 상호 작용과 사용자 선호도를 기억합니다
- **모델 호출 없이 반복되는 질문에 답변**: Agent Playbooks는 비즈니스에서 게시한 답변과 절차를 시맨틱 유사도로 에이전트의 작업과 일치시켜 반환합니다
- **도구와 비즈니스 데이터 연결**: Context Gateway는 모든 MCP 서버의 도구와 Redis 데이터를 위한 하나의 MCP 엔드포인트를 에이전트에 제공합니다
- **각 메시지 라우팅**: Intent Router는 메시지를 사용자가 정의한 인텐트와 일치시키고 이를 처리하는 대상을 반환합니다
- **에이전트가 그렇게 답변한 이유 표시**: Lens(베타)는 각 소스가 반환한 내용부터 프롬프트에 들어간 내용까지 각 턴을 추적합니다
- **긴 응답을 계속 전달 가능하게 유지**: Agent Mesh(베타)는 클라이언트의 연결이 끊어져도 에이전트의 응답 스트림을 재개할 수 있게 유지합니다
- **데이터를 최신 상태로 유지**: Data Integration은 관계형 데이터베이스의 실시간 변경 사항을 몇 초 이내에 Redis로 스트리밍합니다
- **원하는 방식으로 배포**: 관리형 및 자체 관리형 배포 옵션은 각 서비스의 운영자 안내서를 확인하세요.

## Redis Iris를 사용하는 이유

### AI 애플리케이션을 위한 이점

- 세션과 사용자 전반에 걸쳐 컨텍스트를 기억하는 에이전트
- 비즈니스에서 승인한 콘텐츠를 바탕으로 반복되는 질문에 일관되게 답변
- 실시간 비즈니스 데이터에 대한 안정적이고 구조화된 접근
- 오래된 데이터 없음: 소스 데이터베이스에서 거의 실시간으로 동기화

### 개발자를 위한 이점

- 각 서비스에 대해 문서화된 관리형 및 자체 관리형 배포 옵션
- 모든 서비스를 위한 Python 및 JavaScript SDK와 REST API
- 데이터 모델을 한 번 정의하여 모든 에이전트에서 재사용
- 각 에이전트 턴을 추적하여 어떤 컨텍스트가 프롬프트에 도달했는지 확인
- Redis Cloud에서는 데이터베이스 설정이 필요 없음

## 다음 단계

에이전트의 요청부터 각 종류의 컨텍스트가 저장되는 위치까지 [Redis Iris의 동작 방식](concepts/index.md)을 알아보세요.
