<!-- 원문: https://redis.io/docs/latest/develop/ai/ecosystem-integrations/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis AI 생태계 통합

Redis와 널리 쓰이는 AI 프레임워크, 플랫폼, 도구 간의 주요 통합을 살펴봅니다.

Redis는 다양한 AI 프레임워크, 플랫폼, 도구와 통합되어 AI 애플리케이션을 향상시킵니다. 이 페이지에서는 Redis로 더 강력하고 효율적이며 확장 가능한 AI 솔루션을 구축하는 데 도움이 되는 주요 생태계 통합을 소개합니다.

| | | |
|---|---|---|
| [**Kong AI Gateway & Redis**](https://redis.io/docs/latest/integrate/kong/#kong-ai-gateway) | [**Unstructured & Redis**](https://redis.io/blog/faster-ai-workflows-with-unstructured-redis/) | [**Mem0 & Redis**](https://redis.io/docs/latest/integrate/mem0/) |
| Kong의 AI Gateway를 Redis와 결합하여 효율적인 AI 요청 라우팅, 캐싱, 속도 제한으로 AI 인프라를 최적화합니다. | Redis를 사용하여 Unstructured의 문서 처리 결과를 캐시함으로써 처리 시간과 비용을 줄이고 AI 워크플로를 가속화합니다. | Mem0와 Redis의 통합으로 LLM에 영속적이고 쿼리 가능한 메모리를 제공하여 AI 에이전트를 위한 더 스마트한 메모리 관리를 구현합니다. |
| [**LiteLLM & Redis**](https://redis.io/docs/latest/integrate/litellm/) | [**LangGraph & Redis**](https://redis.io/docs/latest/integrate/langgraph/) | [**LangChain & Redis**](https://redis.io/blog/langchain-redis-partner-package/) |
| 기존 캐싱과 시맨틱 캐싱을 모두 지원하는 LiteLLM의 Redis 캐싱 기능으로 비용과 지연 시간을 줄여 LLM 성능을 최적화합니다. | 메모리 영속성, 상태 관리, 다중 에이전트 조정을 위한 LangGraph의 Redis 통합으로 더 스마트한 AI 에이전트를 구축합니다. | 벡터 저장소, 메모리, 캐싱을 위한 LangChain의 Redis 통합을 활용하여 성능이 향상된 더 유능한 AI 애플리케이션을 만듭니다. |
| [**LlamaIndex & Redis**](https://redis.io/docs/latest/integrate/llamaindex/) | [**Amazon Bedrock & Redis**](https://redis.io/docs/latest/integrate/amazon-bedrock/set-up-redis/) | [**NVIDIA NIM & Redis**](https://redis.io/blog/use-redis-with-nvidia-nim-to-deploy-genai-apps-faster/) |
| RAG 애플리케이션에서 효율적인 문서 인덱싱, 검색, 쿼리를 위해 LlamaIndex와 함께 Redis를 벡터 저장소로 사용합니다. | Redis를 Amazon Bedrock과 통합하여 영속적 메모리와 효율적인 벡터 검색으로 생성형 AI 애플리케이션을 향상시킵니다. | NVIDIA NIM의 추론 최적화를 벡터 검색, 캐싱, 데이터 관리를 위한 Redis와 결합하여 GenAI 애플리케이션을 더 빠르게 배포합니다. |

## 추가 통합

- [**Google ADK & Redis Agent Memory**](https://redis.io/docs/latest/integrate/google-adk/redis-agent-memory/): Redis Agent Memory로 Google Agent Development Kit(ADK) 에이전트에 세션 메모리와 장기 메모리를 제공합니다.
- [**Vercel AI SDK & Redis Agent Memory**](https://redis.io/docs/latest/integrate/vercel-ai-sdk/): Redis Agent Memory로 Vercel AI SDK 에이전트에 세션 메모리와 장기 메모리를 제공합니다.
- [**AISIX AI Gateway & Redis**](https://docs.api7.ai/ai-gateway/traffic-controls/caching): Redis를 사용하여 AISIX 게이트웨이 인스턴스 간에 응답 캐시 항목을 공유하고 [속도 제한 카운터](https://docs.api7.ai/ai-gateway/traffic-controls/rate-limits)를 조정합니다.
- [**Microsoft Semantic Kernel**](https://learn.microsoft.com/en-us/semantic-kernel/concepts/vector-store-connectors/out-of-the-box-connectors/redis-connector?pivots=programming-language-csharp): Microsoft의 Semantic Kernel 프레임워크에서 Redis를 벡터 저장소 커넥터로 사용합니다.
- [**DocArray**](https://docs.docarray.org/user_guide/storing/index_redis/): Jina AI의 DocArray에서 Redis를 문서 저장소와 벡터 데이터베이스로 활용합니다.
- [**Redis Cloud on Vercel**](https://redis.io/blog/redis-cloud-now-available-on-vercel-marketplace/): Redis Cloud 통합으로 Vercel 대시보드에서 직접 Redis 데이터베이스를 배포하고 관리합니다. 자세한 내용은 [설정 안내서](https://redis.io/docs/latest/operate/rc/cloud-integrations/vercel/)를 참고하세요.
- [**Spring AI & Redis**](https://redis.io/docs/latest/integrate/spring-ai/): Redis를 Spring AI 벡터 저장소, 채팅 메모리 저장소, 시맨틱 캐시로 사용합니다.
- [**Kernel Memory & Redis**](https://redis.io/blog/building-llm-applications-with-kernel-memory-and-redis/): 효율적인 저장과 검색을 위해 Redis와 함께 Microsoft의 Kernel Memory를 사용하여 메모리 지원 LLM 애플리케이션을 만듭니다.

## 시작하기

AI 프레임워크 및 도구와 함께 Redis를 사용하는 방법을 자세히 알아보려면 다음을 확인하세요.

- [AI 노트북 모음](https://redis.io/docs/latest/develop/ai/notebook-collection/) - 대화형 코드 예제와 튜토리얼
- [AI 동영상 모음](https://redis.io/docs/latest/develop/ai/ai-videos/) - 동영상 튜토리얼과 데모
- [RAG 빠른 시작 안내서](../get-started/rag.md) - 검색 증강 생성 시작하기
