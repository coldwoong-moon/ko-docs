<!-- 원문: https://redis.io/docs/latest/develop/get-started/rag/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis를 사용한 RAG

RAG 사용 사례에 Redis를 사용하는 방법을 이해합니다

### 검색 증강 생성(RAG)이란?

대규모 언어 모델(LLM)은 사람과 비슷한 텍스트를 생성하지만 학습한 데이터에 의해 제한됩니다. RAG는 Redis [벡터 데이터베이스](search-tutorial/vector-search.md)에 저장된 외부의 도메인별 데이터와 LLM을 통합해 LLM을 강화합니다.

RAG는 크게 세 단계로 이루어집니다.

- **검색(Retrieve)**: 사용자 쿼리를 바탕으로 벡터 검색과 필터를 사용해 Redis에서 관련 정보를 가져옵니다.
- **증강(Augment)**: 사용자 쿼리, 관련 컨텍스트, 추가 지시를 포함해 LLM에 보낼 프롬프트를 만듭니다.
- **생성(Generate)**: LLM이 생성한 응답을 사용자에게 반환합니다.

RAG를 사용하면 LLM이 실시간 정보를 사용할 수 있어 생성된 콘텐츠의 정확성과 관련성이 높아집니다. Redis는 속도, 다재다능함, 친숙함 덕분에 RAG에 이상적입니다.

!!! tip "팁"

    문서 수집, 하이브리드 검색, 인용을 갖춘 완전한 RAG 에이전트를 생성하려면 [AI 에이전트 빌더](https://redis.io/docs/latest/develop/ai/agent-builder/)를 열고 **Knowledge Assistant** 템플릿을 선택하세요.

### RAG에서 Redis의 역할

Redis는 실시간 데이터를 관리하는 견고한 플랫폼을 제공합니다. 대규모 비정형 데이터를 처리하고 유사도 검색을 수행하는 데 꼭 필요한 벡터의 저장과 검색을 지원합니다. Redis가 RAG에 적합한 핵심 기능과 구성 요소는 다음과 같습니다.

1. **벡터 데이터베이스**: 비정형 데이터를 의미적으로 나타내는 벡터 임베딩을 저장하고 인덱싱합니다.
1. **시맨틱 캐시**: RAG 파이프라인에서 자주 묻는 질문(FAQ)을 캐싱합니다. Redis는 벡터 검색으로 이전에 답한 비슷한 질문을 가져와 LLM 추론 비용과 지연 시간을 줄입니다.
1. **LLM 세션 관리자**: LLM과 사용자 사이의 대화 기록을 저장합니다. Redis는 대화 기록에서 최근의 관련 있는 부분을 가져와 컨텍스트로 제공해 응답의 품질과 정확성을 높입니다.
1. **높은 성능과 확장성**: [낮은 지연 시간과 높은 처리량](https://redis.io/blog/benchmarking-results-for-vector-databases/)으로 알려진 Redis는 빠른 데이터 검색과 생성이 필요한 RAG 시스템과 AI 에이전트에 이상적입니다.

### Redis로 RAG 애플리케이션 만들기

Redis로 RAG 애플리케이션을 만들려면 다음의 일반적인 단계를 따르세요.

1. **Redis 설정하기**: 먼저 Redis 인스턴스를 설정하고 벡터 데이터를 처리하도록 구성합니다.

1. **프레임워크 사용하기**:

    1. **Redis Vector Library(RedisVL)**: [RedisVL](https://redis.io/docs/latest/integrate/redisvl/)은 벡터와 메타데이터를 효율적으로 관리해 생성형 AI 애플리케이션 개발을 강화합니다. 벡터 임베딩을 저장할 수 있게 하고, RAG에서 관련 정보를 가져오는 데 중요한 빠른 유사도 검색을 가능하게 합니다.
    1. **널리 쓰이는 AI 프레임워크**: Redis는 다양한 AI 프레임워크 및 도구와 매끄럽게 통합됩니다. 예를 들어 언어 모델 애플리케이션을 만드는 라이브러리인 [LangChain](https://python.langchain.com/v0.2/docs/integrations/vectorstores/redis/)이나 [LlamaIndex](https://developers.llamaindex.ai/python/examples/vector_stores/redisindexdemo/)와 Redis를 결합하면 정교한 RAG 파이프라인을 만들 수 있습니다. 이러한 통합은 효율적인 데이터 관리와 실시간 LLM 체인 구축을 지원합니다.
    1. **Spring AI와 Redis**: [Spring AI와 Redis](https://redis.io/blog/building-a-rag-application-with-redis-and-spring-ai/)를 함께 사용하면 RAG 애플리케이션을 간단하게 만들 수 있습니다. Spring AI는 AI 기능을 애플리케이션에 통합하는 구조화된 방식을 제공하고, Redis는 데이터 관리를 맡아 RAG 파이프라인이 효율적이고 확장 가능하도록 합니다.

1. **데이터를 임베딩하고 저장하기**: 적절한 모델(예: BERT, GPT)로 데이터를 벡터 임베딩으로 변환합니다. 이 임베딩을 Redis에 저장하면 벡터 검색으로 빠르게 가져올 수 있습니다.

1. **생성 모델과 통합하기**: 검색한 데이터를 활용할 수 있는 생성형 AI 모델을 사용합니다. 모델은 Redis에 저장된 벡터를 사용해 생성 과정을 보강하므로, 출력에 관련성 있는 최신 정보가 반영됩니다.

1. **쿼리하고 생성하기**: 입력 프롬프트를 바탕으로 Redis에서 관련 벡터를 가져오는 쿼리 로직을 구현합니다. 이 벡터를 생성 모델에 공급해 보강된 출력을 만듭니다.

### RAG에 Redis를 사용할 때의 이점

- **효율성**: Redis의 인메모리 데이터 저장소는 검색 연산을 최소한의 지연 시간으로 수행합니다.
- **확장성**: Redis는 수평으로 확장되어 늘어나는 데이터와 쿼리를 매끄럽게 처리합니다.
- **유연성**: Redis는 다양한 데이터 구조를 지원하고 AI 프레임워크와 통합됩니다.

요약하면 Redis는 RAG를 구현하는 강력하고 효율적인 플랫폼을 제공합니다. 벡터 관리 기능, 높은 성능, AI 프레임워크와의 매끄러운 통합 덕분에 실시간 데이터 검색으로 생성형 AI 애플리케이션을 강화하는 데 이상적인 선택입니다.

### 자료

- [RAG의 정의](https://redis.io/glossary/retrieval-augmented-generation/).
- [RAG 개요](https://redis.io/kb/doc/2ok7xd1drq/how-to-perform-retrieval-augmented-generation-rag-with-redis).
- [Redis Vector Library(RedisVL)](https://redis.io/docs/latest/integrate/redisvl/)와 [소개 글](https://redis.io/blog/introducing-the-redis-vector-library-for-enhancing-genai-development/).
- [Redis와 SpringAI를 사용한 RAG](https://redis.io/blog/building-a-rag-application-with-redis-and-spring-ai/)
- [LangChain과 Redis로 멀티모달 RAG 앱 만들기](https://redis.io/blog/explore-the-new-multimodal-rag-template-from-langchain-and-redis/)
- [고급 Redis AI 레시피 실습하기](https://github.com/redis-developer/redis-ai-resources)
- [Redis Iris](https://redis.io/docs/latest/develop/ai/context-engine/): AI 에이전트를 위한 관리형 메모리와 컨텍스트

## Redis University에서 계속 배우기

자세한 내용은 [Vector Advanced Topics 강좌](https://university.redis.io/course/i3fv2hbhqnpni8)를 참고하세요.
