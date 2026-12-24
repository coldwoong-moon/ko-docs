<!-- 원문: https://redis.io/docs/latest/develop/ai/agent-builder/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# AI 에이전트 빌더

대화형 코드 생성기로 Redis 기반의 사용자 지정 AI 에이전트를 만듭니다

에이전트는 데이터 저장, [벡터 검색](../../get-started/search-tutorial/vector-search.md), [대화 메모리](../../get-started/rag.md)에 Redis를 사용합니다. 대화형 빌더는 선택한 모델을 사용하여 선호하는 프로그래밍 언어로 코드를 생성합니다.

## 시작하기

아래의 대화형 빌더를 사용하여 사용자 지정 AI 에이전트 코드를 생성하세요.

[대화형 데모](https://redis.io/docs/latest/develop/ai/agent-builder/)

## AI 에이전트란 무엇인가요?

AI 에이전트는 사용자가 목표를 달성하도록 계획하고, 기억하고, 행동할 수 있는 지능형 시스템입니다. 단순한 챗봇과 달리 에이전트는 대화를 기억하고, 여러 단계의 작업을 계획하고, 외부 도구를 사용하고, 상호 작용에서 학습할 수 있습니다.

Redis는 에이전트의 응답성과 지능을 유지하는 빠르고 안정적인 데이터 저장 및 검색으로 이러한 기능을 뒷받침합니다.

**자세히 알아보기**: [에이전트의 동작 방식](agent-concepts.md)

## 만들 수 있는 것

네 가지 유형의 지능형 에이전트 중에서 선택하세요.

- **추천 엔진**: 개인화된 제품 및 콘텐츠 추천
- **대화형 어시스턴트**: 메모리와 컨텍스트 인식 기능을 갖춘 챗봇
- **지식 어시스턴트**: 문서를 수집하고, 인용과 함께 질문에 답하고, 시맨틱 캐싱을 사용하는 RAG 에이전트
- **Redis Iris 대화형 어시스턴트**: 관리형 [Redis Iris Agent Memory](../context-engine/agent-memory/index.md)를 기반으로 하는 대화형 에이전트. 벡터 인덱스를 구축하지 않고도 세션 메모리와 장기 메모리를 사용합니다

에이전트 빌더는 선택한 에이전트 유형에 대해 완전하고 동작하는 코드 예제를 생성합니다.

## 기능

- **여러 프로그래밍 언어**: Python과 JavaScript(Node.js)로 코드를 생성하며, Java와 C#은 곧 지원될 예정입니다
- **LLM 통합**: OpenAI, Anthropic Claude, Llama 2를 지원합니다
- **Redis 최적화**: 최적의 성능을 위해 Redis 데이터 구조를 사용합니다

## 코드를 생성한 후

**Copy** 또는 **Download** 버튼을 사용하고 아래 단계에 따라 로컬에서 테스트하세요.

1. **환경 설정하기**: Redis와 필요한 의존성을 설치합니다
2. **API 키 구성하기**: LLM 공급자 자격 증명을 환경 변수에 추가합니다
3. **로컬에서 테스트하기**: 간단한 대화로 시작하여 모든 것이 동작하는지 확인합니다
4. **배포하고 확장하기**: 프로덕션 배포에 Redis Cloud를 사용합니다

생성된 코드에는 빠르게 시작할 수 있도록 자세한 설정 지침과 모범 사례가 포함되어 있습니다. 다른 에이전트를 생성하려면 **Start again** 버튼을 선택하세요.

## 자세히 알아보기

### AI 에이전트 자료

- [에이전트의 동작 방식](agent-concepts.md) - 에이전트가 어떻게 동작하는지, 그리고 Redis가 에이전트에 완벽한 이유를 알아봅니다

### Redis AI 문서

- [Redis 벡터 검색](../search-and-query/vectors/index.md) - 시맨틱 검색 기능
- [Redis 스트림](../../data-types/streams/index.md) - 실시간 데이터와 대화 기록
- [AI 노트북 모음](https://redis.io/docs/latest/develop/ai/notebook-collection/) - 대화형 튜토리얼과 예제
- [생태계 통합](../ecosystem-integrations.md) - AI 프레임워크와 함께 사용하는 Redis

### 숙련된 개발자를 위한 자료

에이전트 빌더를 넘어설 준비가 되었다면, 다음 자료에서 프로덕션급 관리형 서비스와 최첨단 Redis AI 프로젝트를 다룹니다.

- [Redis Context Engine](../context-engine/index.md): 에이전트 메모리, 시맨틱 캐싱, 구조화된 데이터 접근을 위한 관리형 서비스(Redis Iris)
- [Redis AI Incubator](https://redis.io/ai-incubator/): Redis 팀의 초기 단계 AI 프로젝트와 실험

### 커뮤니티와 지원

- 커뮤니티 지원을 받으려면 [Redis Discord](https://discord.gg/redis)에 참여하세요
- [GitHub의 Redis AI 자료](https://github.com/redis-developer/redis-ai-resources)를 살펴보세요
- 튜토리얼과 데모는 [AI 동영상 모음](https://redis.io/docs/latest/develop/ai/ai-videos/)에서 시청하세요
