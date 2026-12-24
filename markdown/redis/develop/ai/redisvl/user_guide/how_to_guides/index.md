<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/user_guide/how_to_guides/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 방법 안내서

방법 안내서는 특정 목표를 달성하도록 돕는 **작업 중심** 레시피입니다. 각 안내서는 특정 문제를 해결하는 데 초점을 맞추며 독립적으로 완료할 수 있습니다.

<div class="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
<div class="p-5 border border-redis-pen-300 rounded-lg"><h3 class="mt-0 mb-2">🤖 LLM 확장</h3><ul>
<li><a href="llmcache.md">LLM 응답 캐싱하기</a>: 비용과 지연 시간을 줄이는 시맨틱 캐싱</li>
<li><a href="langcache_semantic_cache.md">LangCache를 LLM 캐시로 사용하기</a>: LangCache를 사용한 관리형 캐시 서비스(사용 중단됨)</li>
<li><a href="message_history.md">LLM 메시지 기록 관리하기</a>: 관련성 검색을 갖춘 영속 채팅 기록</li>
<li><a href="semantic_router.md">SemanticRouter로 쿼리 라우팅하기</a>: 의도 분류와 쿼리 라우팅</li>
<li><a href="observability.md">OpenTelemetry로 시맨틱 캐시 관찰하기</a>: 임곗값 튜닝을 위한 트레이스, 적중률, 일치 거리</li>
<li><a href="semantic_cache_observability.md">텔레메트리로 시맨틱 캐시 튜닝하기</a>: 로컬 Grafana 스택으로 캐시의 트레이스와 메트릭을 읽는 실습 노트북</li>
</ul></div>
<div class="p-5 border border-redis-pen-300 rounded-lg"><h3 class="mt-0 mb-2">🔍 쿼리</h3><ul>
<li><a href="complex_filtering.md">데이터 쿼리하고 필터링하기</a>: 태그, 숫자, 지리, 텍스트 필터 결합</li>
<li><a href="advanced_queries.md">고급 쿼리 타입 사용하기</a>: 하이브리드, 다중 벡터, 범위, 텍스트 쿼리</li>
<li><a href="sql_to_redis_queries.md">Redis용 SQL 쿼리 작성하기</a>: SQL을 Redis 쿼리 구문으로 변환</li>
</ul></div>
<div class="p-5 border border-redis-pen-300 rounded-lg"><h3 class="mt-0 mb-2">🧮 임베딩</h3><ul>
<li><a href="vectorizers.md">벡터라이저로 임베딩 만들기</a>: OpenAI, Cohere, HuggingFace 등</li>
<li><a href="embeddings_cache.md">임베딩 캐싱하기</a>: 임베딩 벡터를 캐싱하여 비용 절감</li>
</ul></div>
<div class="p-5 border border-redis-pen-300 rounded-lg"><h3 class="mt-0 mb-2">⚡ 최적화</h3><ul>
<li><a href="rerankers.md">검색 결과 재순위화하기</a>: 크로스 인코더와 리랭커로 관련성 개선</li>
<li><a href="svs_vamana.md">SVS-VAMANA로 인덱스 최적화하기</a>: 압축을 사용한 그래프 기반 벡터 검색</li>
</ul></div>
<div class="p-5 border border-redis-pen-300 rounded-lg"><h3 class="mt-0 mb-2">💾 저장소</h3><ul>
<li><a href="hash_vs_json.md">저장소 타입 선택하기</a>: Hash와 JSON 형식 비교, 중첩 데이터</li>
<li><a href="migrate-indexes.md">인덱스 마이그레이션하기</a>: 마이그레이터 도우미, 마법사, 계획, 적용, 검증 워크플로 사용</li>
<li><a href="index_migration.md">인덱스 마이그레이션하기: 양자화, 재개, 백업, 마법사</a>: 크래시에 안전한 재개, 롤백, 마법사 흐름을 갖춘 벡터 양자화 실습 노트북</li>
</ul></div>
<div class="p-5 border border-redis-pen-300 rounded-lg"><h3 class="mt-0 mb-2">💻 CLI 작업</h3><ul>
<li><a href="../cli.md">CLI로 인덱스 관리하기</a>: 터미널에서 인덱스를 만들고, 살펴보고, 삭제</li>
<li><a href="mcp.md">RedisVL MCP 실행하기</a>: 기존 Redis 인덱스를 MCP 클라이언트에 노출</li>
<li><a href="mcp_authentication.md">RedisVL MCP 인증하기</a>: JWT bearer 토큰을 요구하고 읽기와 쓰기 구분하여 제어</li>
</ul></div>
</div>

## 빠른 레퍼런스

| 하고 싶은 일 | 안내서 |
|--------------|-------|
| LLM 응답 캐싱 | [LLM 응답 캐싱하기](llmcache.md) |
| LLM 캐싱에 LangCache(관리형, 사용 중단됨) 사용 | [LangCache를 LLM 캐시로 사용하기](langcache_semantic_cache.md) |
| 채팅 기록 저장 | [LLM 메시지 기록 관리하기](message_history.md) |
| 의도에 따라 쿼리 라우팅 | [SemanticRouter로 쿼리 라우팅하기](semantic_router.md) |
| 캐시 적중률 모니터링과 임곗값 튜닝 | [OpenTelemetry로 시맨틱 캐시 관찰하기](observability.md) |
| 캐시 텔레메트리와 시작용 대시보드를 로컬에서 사용해 보기 | [텔레메트리로 시맨틱 캐시 튜닝하기](semantic_cache_observability.md) |
| 여러 기준으로 결과 필터링 | [데이터 쿼리하고 필터링하기](complex_filtering.md) |
| 하이브리드 또는 다중 벡터 쿼리 사용 | [고급 쿼리 타입 사용하기](advanced_queries.md) |
| SQL을 Redis로 변환 | [Redis용 SQL 쿼리 작성하기](sql_to_redis_queries.md) |
| 임베딩 모델 선택 | [벡터라이저로 임베딩 만들기](vectorizers.md) |
| 임베딩 생성 속도 향상 | [임베딩 캐싱하기](embeddings_cache.md) |
| 검색 정확도 개선 | [검색 결과 재순위화하기](rerankers.md) |
| 인덱스 성능 최적화 | [SVS-VAMANA로 인덱스 최적화하기](svs_vamana.md) |
| 저장 형식 결정 | [저장소 타입 선택하기](hash_vs_json.md) |
| 터미널에서 인덱스 관리 | [CLI로 인덱스 관리하기](../cli.md) |
| MCP를 통해 인덱스 노출 | [RedisVL MCP 실행하기](mcp.md) |
| MCP 서버 인증 | [RedisVL MCP 인증하기](mcp_authentication.md) |
| 지원하는 인덱스 마이그레이션 계획과 실행 | [인덱스 마이그레이션하기](migrate-indexes.md) |
| 재개, 롤백, 마법사를 사용한 벡터 양자화 | [인덱스 마이그레이션하기: 양자화, 재개, 백업, 마법사](index_migration.md) |
