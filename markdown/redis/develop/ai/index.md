<!-- 원문: https://redis.io/docs/latest/develop/ai/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# AI와 검색을 위한 Redis

벡터 검색, AI 에이전트, Context Engine(Redis Iris) 관리형 서비스를 포함한 AI와 검색을 위한 Redis 문서의 개요입니다.

Redis는 텍스트 구절, 이미지, 동영상, 오디오를 포함한 비구조화 데이터를 의미적으로 표현하는 벡터 임베딩을 저장하고 인덱싱합니다. [인덱싱](search-and-query/indexing/index.md)과 [쿼리](search-and-query/query/index.md)를 위해 벡터와 관련 메타데이터를 [해시](../data-types/hashes.md) 또는 [JSON](../data-types/json/index.md) 문서에 저장하세요.

<div class="grid grid-cols-1 md:grid-cols-3 gap-6 my-8">

</div>

- **[Redis Iris 컨텍스트 엔진](https://redis.io/docs/latest/develop/ai/context-engine/)**: Redis Iris로 AI 에이전트에 필요한 컨텍스트 엔진 제공하기

- **[검색과 쿼리](search-and-query/index.md)**: Redis Search를 사용하여 데이터 검색하기

- **[RedisVL](redisvl/index.md)**: Redis 벡터 Python 클라이언트 라이브러리 문서

<div>

</div>

## AI와 검색을 위한 Redis란?

Redis는 AI 애플리케이션이 요구하는 속도와 구조를 위해 특별히 만들어진 인메모리 데이터 플랫폼입니다. 구조화된 메타데이터와 함께 벡터 임베딩을 저장하고 인덱싱하여, 어떤 규모에서든 밀리초 지연 시간으로 시맨틱 검색, 실시간 검색, 에이전트 메모리를 가능하게 합니다.

- **벡터 검색**: 해시와 JSON 문서 전반에서 메타데이터 필터가 있는 KNN 및 범위 쿼리를 사용하여 벡터 임베딩을 저장하고 쿼리합니다
- **시맨틱 캐싱**: LangCache로 의미상 유사한 프롬프트에 캐싱된 응답을 재사용하여 LLM API 비용을 줄입니다
- **에이전트 메모리**: 에이전트에 단기 세션 메모리와 상호 작용 전반에 걸쳐 유지되는 장기 영속 메모리를 제공합니다
- **도구 및 데이터 접근**: Context Gateway로 에이전트에 MCP 서버의 도구와 비즈니스 데이터를 위한 하나의 엔드포인트를 제공합니다
- **실시간 데이터 동기화**: 관계형 데이터베이스의 변경 사항을 거의 실시간으로 Redis에 스트리밍하여 에이전트가 항상 최신 정보로 작업하게 합니다

## AI와 검색에 Redis를 사용하는 이유

<div class="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
<div class="p-5 border border-redis-pen-300 rounded-lg">
<h3 class="text-redis-ink-900 font-semibold mb-3">AI 애플리케이션의 경우</h3>
<ul class="space-y-1 text-redis-pen-600">
<li>프로덕션 규모의 1밀리초 미만 벡터 검색</li>
<li>세션과 사용자 전반에서 컨텍스트를 기억하는 에이전트</li>
<li>반복되는 쿼리의 시맨틱 캐싱을 통한 더 낮은 LLM 비용</li>
<li>모든 에이전트 단계에서 최신의 구조화된 비즈니스 데이터에 대한 안정적인 접근</li>
</ul>
</div>
<div class="p-5 border border-redis-pen-300 rounded-lg">
<h3 class="text-redis-ink-900 font-semibold mb-3">개발자의 경우</h3>
<ul class="space-y-1 text-redis-pen-600">
<li>Python, JavaScript, Java, Go, .NET, PHP 클라이언트 라이브러리에서 사용할 수 있는 Redis Search</li>
<li>관리형 Context Engine 서비스: 구축하거나 유지 관리할 인프라 없음</li>
<li>LangChain, LlamaIndex, LangGraph, 그 밖의 AI 프레임워크와 함께 동작</li>
<li>로컬 개발부터 Redis Cloud까지 같은 API 사용</li>
</ul>
</div>
</div>

## Redis Feature Form

[Redis Feature Form](https://redis.io/docs/latest/develop/ai/featureform/)을 사용하여 기존 데이터 시스템 위에 머신러닝 피처를 정의하고, 관리하고, 제공합니다. Feature Form 문서에서는 프로바이더 등록부터 피처 제공까지 Python SDK 워크플로를 다룹니다.

## AI 에이전트

AI 에이전트는 LLM을 메모리, 도구, 계획과 결합하여 복잡한 여러 단계의 작업을 수행하는 자율 시스템입니다. Redis는 에이전트에 필요한 핵심 기능인 빠른 벡터 검색, 영속 메모리, 실시간 데이터 스트리밍, 비즈니스 데이터에 대한 구조화된 접근을 지원합니다.

- [AI 에이전트 빌더](https://redis.io/docs/latest/develop/ai/agent-builder/): 대화형 코드 생성기를 사용하여 선호하는 언어와 원하는 LLM으로 동작하는 에이전트를 만듭니다.
- [에이전트의 동작 방식](https://redis.io/docs/latest/develop/ai/agent-builder/agent-concepts/): 에이전트 처리 주기, 메모리 아키텍처, 그리고 Redis가 프로덕션 에이전트의 기반인 이유를 알아봅니다.
- [Context Engine](https://redis.io/docs/latest/develop/ai/context-engine/): 시맨틱 캐싱, 영속 메모리, 구조화된 데이터 접근, 실시간 데이터 통합 등 에이전트에 필요한 것을 제공하는 관리형 서비스 모음입니다.

### Context Engine 서비스

[Context Engine](https://redis.io/docs/latest/develop/ai/context-engine/)(Redis Iris)에는 네 가지 서비스가 포함되어 있으며, Redis Cloud에서 완전 관리형으로 사용하거나 자체 인프라에서 직접 관리할 수 있습니다.

- [LangCache](https://redis.io/docs/latest/develop/ai/langcache/): 비슷한 쿼리에 캐싱된 응답을 재사용하여 LLM API 비용을 줄이고 응답 시간을 개선하는 시맨틱 캐싱입니다.
- [Redis Agent Memory](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/): 에이전트를 위한 2계층 영속 메모리(세션 및 장기)로, Python 및 TypeScript SDK와 REST API를 통해 사용할 수 있습니다.
- [Context Gateway](https://redis.io/docs/latest/develop/ai/context-engine/context-gateway/): 에이전트에 모든 MCP 서버의 도구를 위한 하나의 Model Context Protocol(MCP) 엔드포인트를 제공하고, Context Surfaces로 Redis 데이터를 도구로 제공합니다.
- [Data Integration](https://redis.io/docs/latest/integrate/redis-data-integration/): 변경 데이터 캡처(Change Data Capture)를 사용하여 Redis Cloud 데이터베이스를 관계형 데이터베이스와 거의 실시간으로 동기화된 상태로 유지합니다.

## 방법 안내

1. [**벡터 인덱스 만들기**](https://redis.io/docs/latest/develop/ai/develop/ai/search-and-query/vectors/#create-a-vector-index): Redis는 정의된 스키마(벡터 필드와 메타데이터 포함)로 데이터에 대한 보조 인덱스를 유지합니다. Redis는 [`FLAT`](https://redis.io/docs/latest/develop/ai/develop/ai/search-and-query/vectors/#flat-index)과 [`HNSW`](https://redis.io/docs/latest/develop/ai/develop/ai/search-and-query/vectors/#hnsw-index) 벡터 인덱스 타입을 지원합니다.
1. [**벡터 저장하고 업데이트하기**](https://redis.io/docs/latest/develop/ai/develop/ai/search-and-query/vectors/#store-and-update-vectors): Redis는 벡터와 메타데이터를 해시 또는 JSON 객체에 저장합니다.
1. [**벡터로 검색하기**](https://redis.io/docs/latest/develop/ai/develop/ai/search-and-query/vectors/#search-with-vectors): Redis는 k-최근접 이웃([KNN](https://redis.io/docs/latest/develop/ai/develop/ai/search-and-query/vectors/#knn-vector-search)), [벡터 범위 쿼리](https://redis.io/docs/latest/develop/ai/develop/ai/search-and-query/vectors/#vector-range-queries), [메타데이터 필터](https://redis.io/docs/latest/develop/ai/develop/ai/search-and-query/vectors/#filters)를 포함하여 벡터 필드에 대한 여러 고급 쿼리 전략을 지원합니다.
1. [**런타임에 벡터 쿼리 구성하기**](https://redis.io/docs/latest/develop/ai/develop/ai/search-and-query/vectors/#runtime-query-parameters): 쿼리 실행을 최적화하는 가장 좋은 필터 모드를 선택합니다.
1. [**AI 에이전트 만들기**](https://redis.io/docs/latest/develop/ai/agent-builder/): 대화형 에이전트 빌더를 사용하여 대화형 어시스턴트와 추천 엔진을 위한 완전히 동작하는 코드를 생성합니다.
1. [**시맨틱 캐싱 추가하기**](https://redis.io/docs/latest/develop/ai/langcache/): 의미상 유사한 쿼리에 대한 응답을 캐싱하고 재사용하여 LLM API 호출을 줄입니다.
1. [**에이전트 메모리 추가하기**](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/): Agent Memory REST API를 사용하여 에이전트에 영속적인 세션 및 장기 메모리를 제공합니다.
1. [**도구와 비즈니스 데이터 연결하기**](https://redis.io/docs/latest/develop/ai/context-engine/context-gateway/): Context Gateway를 사용하여 모든 에이전트에 MCP 서버와 Redis 데이터를 위한 하나의 엔드포인트를 제공합니다.
1. [**실시간 데이터를 Redis에 동기화하기**](https://redis.io/docs/latest/integrate/redis-data-integration/): Data Integration을 사용하여 변경 데이터 캡처로 Redis Cloud 데이터베이스를 기본 관계형 데이터베이스와 동기화된 상태로 유지합니다.

#### 벡터 임베딩을 인덱싱하고 쿼리하는 방법 알아보기

- [redis-py (Python)](../clients/redis-py/vecsearch.md)
- [NRedisStack (C#/.NET)](https://redis.io/docs/latest/develop/clients/dotnet/nredisstack/vecsearch/)
- [node-redis (JavaScript)](https://redis.io/docs/latest/develop/clients/nodejs/vecsearch/)
- [Jedis (Java)](https://redis.io/docs/latest/develop/clients/jedis/vecsearch/)
- [go-redis (Go)](https://redis.io/docs/latest/develop/clients/go/vecsearch/)

## 개념

AI/ML 프로젝트에서 벡터 검색을 수행하고, AI 에이전트를 만들고, 시맨틱 캐싱과 메모리를 사용하는 방법을 알아봅니다.

<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 my-8">

</div>

- **[벡터 검색](search-and-query/query/vector-search.md)**: 벡터 검색 안내서

- **[AI 에이전트](https://redis.io/docs/latest/develop/ai/agent-builder/agent-concepts/)**: AI 에이전트가 Redis와 함께 동작하는 방식

- **[LLM 메모리](https://redis.io/blog/level-up-rag-apps-with-redis-vector-library/)**: LLM용 메모리 저장하기

- **[캐싱](https://redis.io/blog/what-is-semantic-caching)**: 더 빠르고 스마트한 LLM 앱을 위한 시맨틱 캐싱

- **[AI 게이트웨이](https://redis.io/blog/ai-gateways-what-are-they-how-can-you-deploy-an-enhanced-gateway-with-redis/)**: Redis로 향상된 게이트웨이 배포하기

<div>

</div>

## 빠른 시작

빠른 시작이나 레시피는 특정 기능을 만들려고 할 때 유용합니다. 예를 들어 LangChain으로 RAG를 수행하거나 AI 에이전트를 위한 LLM 메모리를 설정하고 싶을 수 있습니다.

다음 기초 안내서로 시작하세요.

- [Redis 벡터 데이터베이스 빠른 시작 안내서](../get-started/search-tutorial/vector-search.md)
- [검색 증강 생성 빠른 시작 안내서](../get-started/rag.md)

#### RAG

검색 증강 생성(Retrieval Augmented Generation, RAG)은 사용자 쿼리에 응답하는 LLM의 능력을 향상하는 기법입니다. RAG의 검색 부분은 벡터 데이터베이스가 지원하며, 벡터 데이터베이스는 사용자의 쿼리와 의미상 관련된 결과를 반환하여 LLM의 생성 능력을 보강하는 문맥 정보로 제공할 수 있습니다.

다음을 포함한 포괄적인 RAG 예제는 [AI 노트북 모음](https://redis.io/docs/latest/develop/ai/notebook-collection/)을 살펴보세요.

- RedisVL, LangChain, LlamaIndex를 사용한 RAG 구현
- 고급 RAG 기법과 최적화
- RAGAS 프레임워크를 사용한 RAG 평가
- Azure 및 Vertex AI 같은 클라우드 플랫폼과의 통합

추가 리소스는 다음과 같습니다.

- [Azure를 사용한 벡터 검색](https://techcommunity.microsoft.com/blog/azuredevcommunityblog/vector-similarity-search-with-azure-cache-for-redis-enterprise/3822059)
- [Vertex AI를 사용한 RAG](https://github.com/redis-developer/gcp-redis-llm-stack/tree/main)

#### 에이전트

AI 에이전트는 사용자를 위해 작업을 계획하고 실행하도록 자율적으로 행동할 수 있습니다.

- [첫 AI 에이전트 만들기](https://redis.io/docs/latest/develop/ai/agent-builder/): 대화형 에이전트 빌더를 사용하여 프로덕션에 바로 사용할 수 있는 에이전트 코드를 생성합니다.
- [에이전트의 동작 방식](https://redis.io/docs/latest/develop/ai/agent-builder/agent-concepts/): 에이전트 처리 주기, 메모리 아키텍처, 에이전트를 위한 Redis 데이터 구조를 알아봅니다.
- [LangGraph용 Redis 노트북](https://github.com/redis-developer/langgraph-redis/tree/main/examples): LangGraph와 Redis를 사용한 엔드투엔드 에이전트 예제입니다.

#### Context Engine

Context Engine은 에이전트 메모리와 데이터 접근을 위한 관리형 서비스를 제공합니다.

- [LangCache 시작하기](https://redis.io/docs/latest/develop/ai/langcache/): 몇 분 만에 시맨틱 캐싱을 추가하여 LLM 비용을 줄입니다.
- [Agent Memory 시작하기](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/): REST API를 사용하여 모든 에이전트에 영속적인 2계층 메모리를 추가합니다.
- [Context Gateway 시작하기](https://redis.io/docs/latest/develop/ai/context-engine/context-gateway/): 에이전트에 MCP 서버의 도구와 Redis 데이터를 위한 하나의 MCP 엔드포인트를 제공합니다.
- [Data Integration 시작하기](https://redis.io/docs/latest/integrate/redis-data-integration/): 에이전트가 항상 최신 데이터를 갖도록 Redis를 기본 데이터베이스와 동기화된 상태로 유지합니다.

## 튜토리얼

다양한 사용 사례와 주제를 더 깊이 살펴보고 싶으신가요?

#### 에이전트

- [에이전틱 RAG](https://github.com/redis-developer/agentic-rag) - LlamaIndex와 Amazon Bedrock을 사용한 에이전틱 RAG에 초점을 맞춘 튜토리얼
- [LangGraph용 Redis 노트북](https://github.com/redis-developer/langgraph-redis/tree/main/examples) - LangGraph 에이전트와 Redis 메모리로 작업하기
- [Redis Agent Memory로 LangGraph 여행 에이전트 만들기](https://redis.io/tutorials/redis-agent-memory-with-langgraph/) - Redis Agent Memory를 사용하여 단기 세션 메모리와 장기 영속 메모리를 갖춘 LangGraph 에이전트 만들기
- [Google ADK와 Redis Agent Memory로 자동차 대리점 에이전트 만들기](https://redis.io/tutorials/build-a-car-dealership-agent-with-google-adk-and-redis-agent-memory/) - Google ADK와 Redis Agent Memory Server를 사용하여 작업 메모리와 장기 메모리를 갖춘 영속 AI 에이전트 만들기
- [Redis에서 영속적인 실시간 메모리를 갖춘 Google ADK 에이전트 만들기](https://redis.io/en/blog/build-google-adk-agents-with-persistent-real-time-memory-on-redis/) - `adk-redis` 패키지를 사용하여 프로덕션 에이전트에서 영속 메모리, 세션, 시맨틱 캐싱을 위해 Google ADK를 Redis와 통합하기

#### Context Engine

- [Redis LangCache를 사용한 시맨틱 캐싱](https://redis.io/tutorials/semantic-caching-with-redis-langcache/) - LangCache를 사용하여 LLM 비용을 줄이고 응답 시간을 개선하는 시맨틱 캐싱 FastAPI 앱 만들기

#### RAG

- [Vertex AI의 RAG](https://github.com/redis-developer/gcp-redis-llm-stack/tree/main) - Vertex AI와 Redis를 다루는 RAG 튜토리얼
- [RAG 워크벤치](https://github.com/redis-developer/redis-rag-workbench) - Redis로 RAG 기법을 탐색하기 위한 개발 플레이그라운드
- [ArXiv Chat](https://github.com/redis-developer/ArxivChatGuru) - Redis와 OpenAI를 사용한 ArXiv 문서에 대한 RAG의 Streamlit 데모

#### 추천과 검색

- [Redis Repo Memory](https://github.com/redis-learn/redis-repo-memory) - Redis 벡터 검색을 사용하여 리포지토리 기록에서 의미상 관련된 PR, 이슈, 커밋을 보여 주는 GitHub Action([Marketplace에서 설치](https://github.com/marketplace/actions/redis-repo-memory))
- [NVIDIA Merlin과 Redis를 사용한 추천 시스템](https://github.com/redis-developer/redis-nvidia-recsys) - NVIDIA와 Redis로 실시간 추천 시스템을 만드는 과정을 보여 주는, 점점 복잡해지는 세 가지 예제
- [Redis 제품 검색](https://github.com/redis-developer/redis-product-search) - 전문 검색, 벡터 유사도, 실시간 데이터 업데이트 같은 기능을 사용하여 실시간 제품 검색 엔진 만들기
- [ArXiv 검색](https://github.com/redis-developer/redis-arxiv-search) - React 프런트엔드를 사용한 Redis의 풀스택 구현

#### 벡터 집합

- [벡터 집합 시작하기](https://redis.io/tutorials/howtos/vector-sets-basics/) - `VADD`와 `VSIM` 명령을 사용한 유사도 검색을 위한 Redis 벡터 집합의 기초 알아보기
- [Redis 벡터 집합을 사용한 얼굴 유사도 검색](https://redis.io/tutorials/face-similarity-search-with-redis-vector-sets/) - 얼굴 임베딩과 유사도 검색에 Redis 벡터 집합과 Vision Transformer 모델을 사용하여 닮은 유명인 찾기 앱 만들기

## 에코시스템 통합

포괄적인 [에코시스템 통합 페이지](https://redis.io/docs/latest/develop/ai/ecosystem-integrations/)를 살펴보고 다음을 포함한 널리 사용되는 AI 프레임워크, 플랫폼, 도구와 Redis가 어떻게 함께 동작하는지 알아보세요.

- 고급 AI 애플리케이션을 만들기 위한 LangGraph, LangChain, LlamaIndex
- 향상된 AI 인프라를 위한 Amazon Bedrock과 NVIDIA NIM
- LLM 애플리케이션을 위한 Microsoft Semantic Kernel과 Kernel Memory
- AI 솔루션을 지원하는 그 밖의 많은 통합

## 동영상 튜토리얼

다음에 대한 실용적인 튜토리얼과 데모를 담은 [AI 동영상 모음](https://redis.io/docs/latest/develop/ai/ai-videos/)을 시청하세요.

- RAG 애플리케이션 만들기와 벡터 검색 구현하기
- 메모리를 갖춘 AI 에이전트를 위해 LangGraph로 작업하기
- 시맨틱 캐싱과 검색 기법
- 널리 사용되는 AI 프레임워크와 Redis의 통합
- 실제 AI 애플리케이션 예제와 모범 사례

## 벤치마크

경쟁 제품과 비교한 결과를 확인하세요.

- [Redis 벡터 벤치마크 결과](https://redis.io/blog/benchmarking-results-for-vector-databases/)
- [10억 개의 벡터](https://redis.io/blog/redis-8-0-m02-the-fastest-redis-ever/)

## 모범 사례

업계 리더들이 AI 앱을 어떻게 만들고 있는지 확인하세요.

#### 에이전트와 아키텍처

- [AI 에이전트와 챗봇: 주요 차이점 설명](https://redis.io/en/blog/ai-agent-vs-chatbot/): 챗봇과 에이전트의 아키텍처 차이점, 그리고 작업 복잡성, 비용, 지연 시간에 따라 각각 언제 사용할지 이해합니다.
- [에이전틱 AI 아키텍처: 다섯 가지 패턴 설명](https://redis.io/en/blog/agentic-ai-architecture-examples/): 다섯 가지 프로덕션 에이전틱 패턴과 이를 지원하는 데 필요한 데이터 계층 요구 사항을 알아봅니다.
- [AI 에이전트와 워크플로: 각각 언제 사용할지](https://redis.io/en/blog/agents-vs-workflows/): 결정론적 워크플로와 자율 에이전트의 차이, 그리고 프로덕션에서 이 둘을 결합하는 방법을 이해합니다.
- [에이전트의 동작 방식](https://redis.io/docs/latest/develop/ai/agent-builder/agent-concepts/): 에이전트 메모리 패턴, 데이터 구조 선택, 프로덕션 배포 고려 사항입니다.

#### 메모리와 컨텍스트

- [AI를 위한 컨텍스트 엔지니어링: 정의와 구축 방법](https://redis.io/en/blog/context-engineering-ai/): 네 가지 핵심 작업과 Redis가 인프라를 제공하는 방식을 포함하여, 추론 시점에 LLM이 받는 것을 설계하는 분야를 알아봅니다.
- [AI 에이전트를 위한 장기 메모리 아키텍처](https://redis.io/en/blog/long-term-memory-architectures-ai-agents/): 메모리 유형과 설계 절충점에 대한 지침과 함께, 세션 전반에서 정보를 유지하는 영속 메모리 시스템을 설계합니다.
- [컨텍스트 가지치기: 품질 손실 없이 LLM 토큰 줄이기](https://redis.io/en/blog/context-pruning-llm-tokens/): 벤치마크 및 실패 모드와 함께, LLM 입력에서 가치가 낮은 토큰을 선택적으로 제거하여 비용을 줄이고 품질을 개선합니다.

#### 성능

- [시맨틱 캐싱이란](https://redis.io/blog/what-is-semantic-caching): AI 애플리케이션에 시맨틱 캐싱을 언제 어떻게 적용할지 알아봅니다.
- [LLM 응답 스트리밍: AI 앱을 빠르게 느껴지게 만들기](https://redis.io/en/blog/streaming-llm-responses/): Server-Sent Events를 통해 토큰을 점진적으로 전달하고, 프로덕션에서 스트리밍을 캐싱 및 컨텍스트 최적화와 결합합니다.

#### RAG

- [Ragas로 더 나은 RAG 응답 얻기](https://redis.io/blog/get-better-rag-responses-with-ragas/)

## Redis University에서 계속 학습하기

- [Redis와 LangChain을 사용한 컨텍스트 엔지니어링](https://university.redis.io/course/vsgabnbkd3f5cd?tab=details)
- [RedisVL을 사용한 벡터 검색](https://university.redis.io/course/1npvvtfft2agew?tab=details)
- [RAG 챗봇 만들기](https://university.redis.io/course/ihjs7iip0gpkrw?tab=details)
