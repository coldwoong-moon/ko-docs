<!-- 원문: https://redis.io/docs/latest/develop/ai/notebook-collection/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 노트북 모음

이 모음은 Redis를 AI 워크플로에 통합하여 성능을 높이고, 지연 시간을 줄이고, 실시간 AI 애플리케이션을 구현하는 방법을 보여 줍니다. 각 노트북에는 완전한 코드 예제, 설명, 통합 안내서가 함께 제공됩니다.

| 노트북 | 범주 | 설명 |  |
|----------|----------|-------------|--|
| Redis를 처음 접한다면 여기에서 시작하세요 | 소개 | 안내가 있는 Colab 환경을 찾는 Redis 초보자에게 적합합니다. | [Colab에서 열기](https://colab.research.google.com/github/redis-developer/redis-ai-resources/blob/main/python-recipes/redis-intro/00_redis_intro.ipynb) |
| Redis로 하이브리드 검색 구현하기 | 하이브리드 및 벡터 검색 | 벡터 유사도를 키워드 필터와 결합합니다. | [Colab에서 열기](https://colab.research.google.com/github/redis-developer/redis-ai-resources/blob/main/python-recipes/vector-search/02_hybrid_search.ipynb) |
| Redis Python 클라이언트로 벡터 검색하기 | 하이브리드 및 벡터 검색 | Redis Python 클라이언트를 사용한 순수 벡터 검색을 보여 줍니다. | [Colab에서 열기](https://colab.research.google.com/github/redis-developer/redis-ai-resources/blob/main/python-recipes/vector-search/00_redispy.ipynb) |
| Redis Vector Library로 벡터 검색하기 | 하이브리드 및 벡터 검색 | 고급 벡터 인덱싱과 쿼리에 RedisVL을 사용합니다. | [Colab에서 열기](https://colab.research.google.com/github/redis-developer/redis-ai-resources/blob/main/python-recipes/vector-search/01_redisvl.ipynb) |
| float32 인덱스를 float16 또는 정수 데이터 타입으로 변환하는 방법을 보여 줍니다 | 하이브리드 및 벡터 검색 | 벡터 인덱스의 데이터 타입 최적화를 보여 줍니다. | [Colab에서 열기](https://colab.research.google.com/github/redis-developer/redis-ai-resources/blob/main/python-recipes/vector-search/03_dtype_support.ipynb) |
| Redis Vector Library로 RAG를 처음부터 만들기 | RAG | RedisVL을 사용한 기본 RAG 구현입니다. | [Colab에서 열기](https://colab.research.google.com/github/redis-developer/redis-ai-resources/blob/main/python-recipes/RAG/01_redisvl.ipynb) |
| Redis와 LangChain을 사용한 RAG | RAG | RAG를 위한 Redis와 LangChain의 통합을 보여 줍니다. | [Colab에서 열기](https://colab.research.google.com/github/redis-developer/redis-ai-resources/blob/main/python-recipes/RAG/02_langchain.ipynb) |
| Redis와 LlamaIndex를 사용한 RAG | RAG | Redis와 LlamaIndex를 사용한 RAG를 단계별로 안내합니다. | [Colab에서 열기](https://colab.research.google.com/github/redis-developer/redis-ai-resources/blob/main/python-recipes/RAG/03_llamaindex.ipynb) |
| RedisVL을 사용한 고급 RAG | RAG | RedisVL을 사용한 고급 개념과 기법입니다. | [Colab에서 열기](https://colab.research.google.com/github/redis-developer/redis-ai-resources/blob/main/python-recipes/RAG/04_advanced_redisvl.ipynb) |
| Redis와 Nvidia를 사용한 RAG | RAG | LLM 컨텍스트 검색을 위한 NVIDIA + Redis입니다. | [Colab에서 열기](https://colab.research.google.com/github/redis-developer/redis-ai-resources/blob/main/python-recipes/RAG/05_nvidia_ai_rag_redis.ipynb) |
| RAGAS 프레임워크로 RAG 성능 평가하기 | RAG | RAGAS 프레임워크를 사용한 RAG 앱 평가입니다. | [Colab에서 열기](https://colab.research.google.com/github/redis-developer/redis-ai-resources/blob/main/python-recipes/RAG/06_ragas_evaluation.ipynb) |
| Redis를 사용한 벡터 검색으로 간단한 RBAC 정책 구현하기 | RAG | RAG 시스템을 위한 역할 기반 접근 제어 구현입니다. | [Colab에서 열기](https://colab.research.google.com/github/redis-developer/redis-ai-resources/blob/main/python-recipes/RAG/07_user_role_based_rag.ipynb) |
| LangGraph와 에이전트 | 에이전트 | 에이전트 워크플로를 시작합니다. | [Colab에서 열기](https://colab.research.google.com/github/redis-developer/redis-ai-resources/blob/main/python-recipes/agents/00_langgraph_redis_agentic_rag.ipynb) |
| 영화 추천 시스템 | 에이전트 | 협업하는 에이전트 기반 영화 추천기입니다. | [Colab에서 열기](https://colab.research.google.com/github/redis-developer/redis-ai-resources/blob/main/python-recipes/agents/01_crewai_langgraph_redis.ipynb) |
| 모든 기능을 갖춘 에이전트 아키텍처 | 에이전트 | 고급 기능을 갖춘 포괄적인 에이전트 구현입니다. | [Colab에서 열기](https://colab.research.google.com/github/redis-developer/redis-ai-resources/blob/main/python-recipes/agents/02_full_featured_agent.ipynb) |
| RedisVL로 시맨틱 캐시 임계값 최적화하기 | 시맨틱 캐시 | 시맨틱 캐싱 시스템의 성능 최적화입니다. | [Colab에서 열기](https://colab.research.google.com/github/redis-developer/redis-ai-resources/blob/main/python-recipes/semantic-cache/02_semantic_cache_optimization.ipynb) |
| 다중 주제 라우터와 함께 허용/차단 목록 라우터를 만드는 방법의 간단한 예제 | 시맨틱 라우터 | 기본 라우팅 패턴과 접근 제어 메커니즘입니다. | [Colab에서 열기](https://colab.research.google.com/github/redis-developer/redis-ai-resources/blob/main/python-recipes/semantic-router/00_semantic_routing.ipynb) |
| RedisVL의 `RouterThresholdOptimizer`를 사용하여 최적의 라우터 구성 설정하기 | 시맨틱 라우터 | RedisVL을 사용한 라우터 구성 최적화입니다. | [Colab에서 열기](https://colab.research.google.com/github/redis-developer/redis-ai-resources/blob/main/python-recipes/semantic-router/01_routing_optimization.ipynb) |
| 얼굴 인식 | 컴퓨터 비전 | Facenet과 RedisVL을 사용한 얼굴 일치입니다. | [Colab에서 열기](https://colab.research.google.com/github/redis-developer/redis-ai-resources/blob/main/python-recipes/computer-vision/00_facial_recognition_facenet.ipynb) |
| RedisVL을 사용한 콘텐츠 필터링 | 추천 시스템 | 콘텐츠 기반 필터링을 소개합니다. | [Colab에서 열기](https://colab.research.google.com/github/redis-developer/redis-ai-resources/blob/main/python-recipes/recommendation-systems/00_content_filtering.ipynb) |
| RedisVL을 사용한 협업 필터링 | 추천 시스템 | RedisVL을 사용한 협업 필터링을 소개합니다. | [Colab에서 열기](https://colab.research.google.com/github/redis-developer/redis-ai-resources/blob/main/python-recipes/recommendation-systems/01_collaborative_filtering.ipynb) |
| RedisVL을 사용한 딥러닝 투 타워 입문 예제 | 추천 시스템 | 추천 시스템에 대한 딥러닝 접근 방식입니다. | [Colab에서 열기](https://colab.research.google.com/github/redis-developer/redis-ai-resources/blob/main/python-recipes/recommendation-systems/02_two_towers.ipynb) |
| Redis를 온라인 스토어로 사용하는 Feast 기반 신용 평가 시스템 | 피처 스토어 | ML 모델 서빙을 위한 피처 스토어 구현입니다. | [Colab에서 열기](https://colab.research.google.com/github/redis-developer/redis-ai-resources/blob/main/python-recipes/feature-store/00_feast_credit_score.ipynb) |

## 추가 자료

AI를 위한 Redis를 배울 수 있는 더 많은 방법을 찾고 있나요? 다음을 확인해 보세요.

- [AI 비디오 모음](ai-videos.md): Redis AI 개념을 다루는 비디오 튜토리얼과 데모
- [에코시스템 통합](ecosystem-integrations.md): Redis가 인기 있는 AI 프레임워크 및 도구와 함께 작동하는 방식
