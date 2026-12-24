<!-- 원문: https://redis.io/docs/latest/develop/ai/ai-videos/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 비디오 튜토리얼 모음

벡터 검색부터 RAG 구현까지, AI 애플리케이션에서 Redis를 활용하는 모습을 보여 주는 비디오 튜토리얼과 데모를 시청하세요.

Redis가 AI 애플리케이션을 어떻게 지원하는지 보여 주는 비디오 튜토리얼과 데모 모음을 살펴보세요. 벡터 검색 기초부터 고급 RAG 구현까지, 이 비디오는 실용적인 통찰과 실습 예제를 제공합니다.

| | | |
|---|---|---|
| [**LangGraph를 사용한 장기 메모리**](https://www.youtube.com/watch?v=fsENEq4F55Q) | [**LangGraph를 사용한 단기 메모리**](https://www.youtube.com/watch?v=k3FUWWEwgfc) | [**시맨틱 검색이란 무엇인가요?**](https://www.youtube.com/watch?v=o3XN4dImESE) |
| LangGraph를 사용하여 AI 에이전트에 장기 메모리 기능을 구현하는 방법을 알아보세요. 이 비디오는 긴 상호 작용에 걸쳐 정보를 유지하고 떠올릴 수 있는 AI 시스템을 만드는 방법을 보여 줍니다. | AI 에이전트가 사용자가 말한 내용을 기억하기를 원하나요? 단기 메모리는 자연스러운 대화의 핵심이며, 이 튜토리얼에서는 LangGraph로 이를 구현하는 방법을 배웁니다. | 전통적인 검색은 단어를 일치시킵니다. 그런데 AI 앱이 대신 의미를 일치시킬 수 있다면 어떨까요? 이 비디오는 시맨틱 검색의 작동 방식과 그것이 현대 AI 애플리케이션에 필수적인 이유를 설명합니다. |
| [**시맨틱 캐시란 무엇인가요?**](https://www.youtube.com/watch?v=AtVTT_s8AGc) | [**RedisVL로 RAG 파이프라인을 처음부터 만들기**](https://www.youtube.com/watch?v=cCTKmmGO4CY) | [**벡터 데이터베이스란 무엇인가요?**](https://www.youtube.com/watch?v=Yhv19le0sBw) |
| 중복된 LLM 호출을 건너뛰고 AI 앱을 더 빠르고, 저렴하고, 똑똑하게 만들 수 있다면 어떨까요? 이 비디오는 시맨틱 캐싱을 자세히 설명하고 그것이 AI 애플리케이션을 어떻게 바꿀 수 있는지 보여 줍니다. | RedisVL로 검색 증강 생성(RAG)의 힘을 활용해 보세요. 이 튜토리얼은 Redis를 벡터 데이터베이스로 사용하여 완전한 RAG 파이프라인을 처음부터 만드는 방법을 보여 줍니다. | 벡터 데이터베이스는 현대적인 검색, 추천, AI 기반 애플리케이션을 지원하면서 최근 주목받고 있습니다. 벡터 데이터베이스가 무엇이고 어떻게 작동하는지 알아보세요. |
| [**미래 만들기: AWS, LlamaIndex, Redis로 AI 에이전트 설계하기**](https://www.youtube.com/watch?v=SFWroqAbBM4) | [**LangChain을 사용하여 AI 앱 만들기**](https://www.youtube.com/watch?v=YhxksXfgsp0) | [**Redis로 AI를 배우기 위한 자료**](https://www.youtube.com/watch?v=M_WU_fN_lrs) |
| AI 에이전트의 모든 것: 더 나은 성능을 위해 작업을 관리하기 쉬운 구성 요소로 나누는 에이전트의 역할을 이해해 보세요. AWS, LlamaIndex, Redis를 사용하여 AI 에이전트를 설계하는 방법을 알아보세요. | 이 비디오 시리즈는 런타임 속도, 확장성, 지능적인 데이터 관리가 필요한 AI 애플리케이션을 지원하는 LangChain과 Redis의 통합을 자세히 살펴봅니다. | 이 비디오는 Redis로 AI를 배우고 강력한 AI 애플리케이션을 만드는 데 사용할 수 있는 자료를 보여 줍니다. |
| [**RAG란 무엇인가요? 쉽게 설명하는 검색 증강 생성**](https://www.youtube.com/watch?v=xPMQ2cVbUTI) | [**청킹 전략 설명**](https://www.youtube.com/watch?v=ZTOtxiWb2bE) | [**임베딩 모델이란 무엇인가요?**](https://www.youtube.com/watch?v=0U1S0WSsPuE) |
| 검색 증강 생성(RAG)은 오늘날 GenAI에서 가장 강력한 아키텍처 패턴 중 하나로, 대규모 언어 모델(LLM)의 강점을 자체 데이터에서 얻은 실시간 외부 컨텍스트와 결합합니다. 이 세션에서는 RAG가 중요한 이유와, 쿼리 재작성부터 밀집 검색, 시맨틱 청킹까지 각 구성 요소가 내부에서 작동하여 더 정확하고 근거 있는 최신 응답을 지원하는 방식을 배웁니다. | 실제로 작동하는 LLM 애플리케이션을 만드는 데 관심이 있나요? 청킹 전략이 큰 차이를 만듭니다. 이 비디오에서는 임베딩이 사용자에게 올바른 질문에 대한 답을 제공하기 시작할 수 있도록 텍스트 청킹의 과학을 자세히 설명합니다. | 최근 모두가 임베딩 모델을 이야기합니다. 그런데 임베딩 모델은 실제로 무엇을 하며, 왜 중요할까요? 이 비디오는 이를 쉬운 말로 설명하고 임베딩이 내부에서 검색, 추천, AI 기능을 어떻게 지원하는지 보여 줍니다. |
| [**벡터 데이터베이스의 정확한 최근접 이웃과 근사(HNSW) 최근접 이웃 비교**](https://www.youtube.com/watch?v=9NvO-VdjY80) | [**하이브리드 검색이란 무엇인가요?**](https://www.youtube.com/watch?v=ZcZGwS1Pgq0) | [**벡터 데이터베이스 검색: HNSW 알고리즘 설명**](https://www.youtube.com/watch?v=cZyTZ-EMskI) |
| 벡터 데이터베이스에서 정밀도와 성능의 관계에 초점을 맞추어, 정확한 최근접 이웃 검색과 HNSW 알고리즘을 사용한 근사 최근접 이웃 검색의 장단점을 살펴보세요. | 하이브리드 검색이 벡터(시맨틱) 검색을 전통적인 키워드 검색과 결합하여 AI 애플리케이션의 검색 품질을 개선하는 방법을 알아보세요. | HNSW(Hierarchical Navigable Small World) 알고리즘과 이 알고리즘이 벡터 데이터베이스에서 효율적인 유사도 검색을 지원하는 방식을 깊이 있게 살펴봅니다. |

### AI 에이전트와 컨텍스트 엔진

| | | |
|---|---|---|
| [**Redis Agent Memory 기초**](https://www.youtube.com/watch?v=OWsCEs8_Wt4) | [**Rowan과 함께 만들기: 실시간 컨텍스트 엔진**](https://www.youtube.com/watch?v=7JOnwT1v2Do) | [**Redis LangCache 설정**](https://www.youtube.com/watch?v=UOGhMZlZLko) |
| Redis를 메모리 계층으로 사용하는 에이전트 메모리의 기초를 배우고, AI 에이전트에 정보를 저장하고 검색하는 능력을 부여하는 방법을 알아보세요. | 실시간 에이전트 컨텍스트에 Redis Context Engine을 사용하는 애플리케이션을 구성하는 방법을 보여 주는 실습 세션입니다. | 지연 시간과 비용을 줄이기 위해 LLM 응답의 시맨틱 캐싱용으로 Redis LangCache를 구성하는 방법을 단계별로 안내합니다. |
| [**Docker를 사용하여 Redis Cloud용 MCP Server 시작하기**](https://www.youtube.com/watch?v=ziPu9TZD8hg) | | |
| Docker 컨테이너 안에서 Redis Cloud용 MCP Server를 설정하고 실행하여 AI 에이전트를 Redis 데이터에 연결하는 방법을 알아보세요. | | |

### 추가 자료

| | | |
|---|---|---|
| [**Redis를 사용한 LLM 세션 관리**](https://www.youtube.com/watch?v=2jHtSLVUu0w) | [**LangChain을 사용한 시맨틱 캐시**](https://www.youtube.com/watch?v=LRswXEc5chE) | [**벡터 저장소를 사용한 유사도 검색**](https://www.youtube.com/watch?v=BtFJdSiFh00) |
| AI 애플리케이션을 만드는 개발자에게는 LLM과 사용자 간의 대화 기록을 저장할 방법이 필요합니다. 이는 컨텍스트를 제공하고 세션 간에 일관된 대화를 유지하는 데 중요합니다. | AI 애플리케이션을 만드는 개발자의 일반적인 관심사 중 하나는 LLM의 답변이 최종 사용자에게 얼마나 빨리 제공되는지, 그리고 비용이 얼마나 드는지입니다. LangChain과 Redis를 사용하여 시맨틱 캐싱을 구현하는 방법을 알아보세요. | 유사도 검색은 AI 애플리케이션을 만드는 개발자에게 가장 인기 있는 사용 사례 중 하나입니다. 사용자는 벡터 임베딩을 사용하여 의미가 비슷한 콘텐츠를 찾는 검색을 수행할 수 있습니다. |
| [**Redis Cloud에서 새 데이터베이스 만들기**](https://www.youtube.com/watch?v=jF89DiC5RqM) | [**Redis Insight: 개발자를 위한 심층 분석**](https://www.youtube.com/watch?v=dINUz_XOZ0M) | [**실시간 사기 탐지를 위한 Redis + Amazon SageMaker 데모**](https://www.youtube.com/watch?v=kQKfXi7NfWs) |
| 이 단계별 튜토리얼에서 Redis Cloud에 새 데이터베이스를 만드는 방법을 알아보세요. AI 및 데이터 애플리케이션을 위해 Redis Cloud를 시작하는 개발자에게 적합합니다. | 이 비디오는 Redis Insight를 자세히 설명하고, 개발자가 데이터베이스 관리와 개발에 이 강력한 도구를 사용하는 방법을 보여 줍니다. | Redis가 Amazon SageMaker와 통합되어 실시간 사기 탐지 시스템을 만드는 방법을 살펴보세요. 이 데모는 머신러닝과 AI 기반 사기 방지에서 Redis를 실용적으로 적용하는 사례를 보여 줍니다. |
| [**2분 만에 보는 Redis + Amazon Bedrock**](https://www.youtube.com/watch?v=1e2tM5kIJ5Y) | | |
| AWS는 Redis Cloud를 Amazon Bedrock에서 지원하는 몇 안 되는 벡터 데이터베이스 중 하나로 발표했습니다. 생성형 AI 애플리케이션을 위해 Redis를 Amazon Bedrock과 통합하는 방법을 알아보세요. | | |

### 시작하기

Redis로 AI 애플리케이션을 만들 준비가 되었나요? 다음을 확인해 보세요.

- [빠른 시작 안내서](../get-started/index.md)
- [벡터 검색 문서](search-and-query/vectors/index.md)
- [AI 에코시스템 통합](ecosystem-integrations.md)
- [노트북 모음](notebook-collection.md)
- [벡터 집합 데이터 타입](../data-types/vector-sets/index.md)
