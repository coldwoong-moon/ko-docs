<!-- 원문: https://redis.io/docs/latest/develop/ai/when-to-choose-redis/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 대안 대신 Redis를 선택해야 하는 경우

다른 데이터베이스와 비교하여 Redis가 최적의 선택인 경우를 판단합니다

이 안내서는 애플리케이션 아키텍처에 Redis를 언제 사용할지 결정하는 데 도움을 줍니다.

## Redis와 Pinecone 비교

애플리케이션에 다음이 필요하면 Redis를 선택하세요.

- 하나의 데이터베이스에 상태와 메모리: Redis는 단일 데이터베이스에서 애플리케이션 상태를 위한 키-값 저장소와 시맨틱 메모리를 위한 벡터 검색을 모두 제공합니다.
- 단순화된 아키텍처: 두 개의 별도 데이터베이스 연결(상태용 하나, 벡터용 하나)을 관리하지 않아도 됩니다.
- 1밀리초 미만의 지연 시간: 벡터 검색과 데이터 작업 모두 1밀리초 미만으로 응답합니다.
- 통합된 캐싱과 검색: 자주 접근하는 데이터를 벡터 임베딩과 함께 저장합니다.
- 트랜잭션 일관성: 상태와 메모리 전반에 걸쳐 원자적 작업을 수행합니다.
- 에이전트 메모리: 자체 벡터 인덱스를 구축하지 않고도 세션 메모리와 장기 메모리를 사용합니다.
- 시맨틱 캐싱: 의미상 비슷한 프롬프트에 대해 캐시된 LLM 응답을 반환합니다.

예: 대화 기록을 유지하고(상태), 과거 대화에 대해 시맨틱 검색을 수행하며(벡터), API 응답을 캐시하는(키-값) AI 에이전트를 1밀리초 미만의 지연 시간으로 구현합니다.

## Redis와 MongoDB 비교

애플리케이션에 다음이 필요하면 Redis를 선택하세요.

- 실시간 데이터 패턴: Pub/Sub, 스트림, 즉각적인 캐시 업데이트를 사용합니다.
- 인메모리 성능: 읽기와 쓰기에서 인메모리 속도로 데이터에 접근합니다.
- 단순한 데이터 구조와 복잡한 쿼리: [리스트](../data-types/lists.md), [집합](../data-types/sets.md), [정렬된 집합](../data-types/sorted-sets.md), [해시](../data-types/hashes.md), [JSON](../data-types/json/index.md) 문서를 벡터 검색과 함께 사용합니다.
- 수평적 확장성: 내장된 클러스터링과 샤딩으로 확장합니다.

예: 스트림을 통해 사용자 이벤트를 처리하고, 해시에 사용자 프로필을 캐시하고, 세션 상태를 유지하고, 사용자 임베딩에 대해 벡터 유사도 검색을 수행하는 실시간 추천 엔진입니다.

## Redis와 Postgres 비교

애플리케이션에 다음이 필요하면 Redis를 선택하세요.

- 1밀리초 미만의 응답 시간: 10밀리초 미만의 응답이 필요한 애플리케이션입니다.
- 스트리밍과 Pub/Sub 패턴: Redis 스트림을 사용한 실시간 데이터 처리입니다.
- 고처리량 워크로드: 초당 수백만 건의 작업을 처리합니다.
- 유연한 데이터 모델링: 스키마 없는 JSON 문서, 시계열 데이터, 벡터를 저장합니다.
- 단순화된 배포: 쿼리 플래너 조정이나 인덱스 최적화를 하지 않아도 됩니다.
- 컨텍스트 검색: 데이터베이스에 직접 접근하게 하는 대신, 비즈니스 데이터를 쿼리하는 통제된 도구를 에이전트에 제공합니다.

예: 스트림을 통해 이벤트를 수집하고, 정렬된 집합에 카운터를 유지하고, 계산된 결과를 캐시하고, 사용자 행동 패턴에 대해 실시간 벡터 유사도 검색을 수행하는 라이브 분석 대시보드입니다.

이러한 이점을 얻기 위해 Postgres를 교체할 필요는 없습니다. [Redis Data Integration](https://redis.io/docs/latest/integrate/redis-data-integration/)은 PostgreSQL 및 기타 관계형 데이터베이스의 변경 사항을 몇 초 이내에 Redis로 스트리밍합니다. Postgres는 기록 시스템으로 유지되고, 애플리케이션이나 에이전트는 Redis에서 읽습니다.

## 결정 매트릭스

애플리케이션에 다음이 필요하면 Redis를 사용하세요.

- 하나의 데이터베이스에서 벡터 검색과 상태
- 1밀리초 미만의 지연 시간
- 실시간 스트리밍
- Pub/Sub 메시징
- 에이전트 메모리, 시맨틱 캐싱 또는 컨텍스트 검색

## 선택 기준

다음 결정 트리를 사용하여 Redis가 사용 사례에 적합한 선택인지 판단하세요.

```yaml
id: redis-selection-tree
scope: database-selection
rootQuestion: agent-context
questions:
    agent-context:
        text: "Do you need agent memory, semantic caching, or context retrieval?"
        whyAsk: "Redis provides agent memory, semantic caching, and governed context retrieval for AI agents through the Redis Iris services"
        answers:
            yes:
                value: "Yes"
                outcome:
                    label: "Choose Redis"
                    id: redis-agent-context
                    sentiment: positive
            no:
                value: "No"
                nextQuestion: state-and-vectors
    state-and-vectors:
        text: "Do you need both state management and vector search in one database?"
        whyAsk: "Redis combines key-value storage and vector search, eliminating the need for separate databases - this is Redis's key AI differentiator"
        answers:
            yes:
                value: "Yes"
                outcome:
                    label: "Choose Redis"
                    id: redis-unified
                    sentiment: positive
            no:
                value: "No"
                nextQuestion: latency
    latency:
        text: "Do you need sub-10ms response times?"
        whyAsk: "Redis provides sub-millisecond latency for both reads and writes, which is critical for real-time applications"
        answers:
            yes:
                value: "Yes"
                outcome:
                    label: "Choose Redis"
                    id: redis-latency
                    sentiment: positive
            no:
                value: "No"
                nextQuestion: realtime
    realtime:
        text: "Do you need real-time streaming, pub/sub, or event processing?"
        whyAsk: "Redis Streams and Pub/Sub provide built-in real-time messaging patterns"
        answers:
            yes:
                value: "Yes"
                outcome:
                    label: "Choose Redis"
                    id: redis-realtime
                    sentiment: positive
            no:
                value: "No"
                nextQuestion: complexity
    complexity:
        text: "Do you want minimal operational complexity?"
        whyAsk: "Redis requires minimal configuration compared to traditional relational databases"
        answers:
            yes:
                value: "Yes"
                outcome:
                    label: "Choose Redis"
                    id: redis-simple
                    sentiment: positive
            no:
                value: "No"
                outcome:
                    label: "Consider alternatives"
                    id: alternatives
                    sentiment: indeterminate
```

## 관련 주제

- [AI 애플리케이션을 위한 Redis](index.md)
- [Redis Iris 컨텍스트 엔진](context-engine/index.md)
- [Redis 스트림 문서](../data-types/streams/index.md)
- [Redis JSON 문서](../data-types/json/index.md)
- [Redis 클라이언트 라이브러리](../clients/index.md)
