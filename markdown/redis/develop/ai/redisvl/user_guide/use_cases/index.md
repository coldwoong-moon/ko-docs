<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/user_guide/use_cases/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 사용 사례

RedisVL은 다양한 AI 애플리케이션을 지원합니다. 일반적인 사용 사례에 RedisVL의 기능을 적용하는 방법은 다음과 같습니다.

<div class="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
<div class="p-5 border border-redis-pen-300 rounded-lg"><h3 class="mt-0 mb-2">🧠 에이전트 컨텍스트</h3><p>에이전트에 적절한 시점에 적절한 정보를 제공합니다.</p>
<ul>
<li><strong>RAG</strong>: <a href="../getting_started.md">벡터 검색</a>과 <a href="../how_to_guides/advanced_queries.md">하이브리드 쿼리</a>를 사용한 검색 증강 생성</li>
<li><strong>메모리</strong>: 세션 전반에 걸친 영속적인 <a href="../how_to_guides/message_history.md">메시지 기록</a></li>
<li><strong>컨텍스트 엔지니어링</strong>: <a href="../how_to_guides/complex_filtering.md">필터링</a>, <a href="../how_to_guides/rerankers.md">재순위화</a>, <a href="../how_to_guides/vectorizers.md">임베딩</a>을 결합하여 최적의 컨텍스트 윈도우 구성하기</li>
</ul></div>
<div class="p-5 border border-redis-pen-300 rounded-lg"><h3 class="mt-0 mb-2">⚡ 에이전트 최적화</h3><p>AI 워크로드의 지연 시간과 비용을 줄입니다.</p>
<ul>
<li><strong>시맨틱 캐싱</strong>: <a href="../how_to_guides/llmcache.md">SemanticCache</a>로 의미에 따라 LLM 응답 캐싱하기</li>
<li><strong>임베딩 캐싱</strong>: <a href="../how_to_guides/embeddings_cache.md">EmbeddingsCache</a>로 중복된 임베딩 호출 피하기</li>
<li><strong>시맨틱 라우팅</strong>: <a href="../how_to_guides/semantic_router.md">SemanticRouter</a>로 쿼리를 적절한 핸들러로 라우팅하기</li>
</ul></div>
<div class="p-5 border border-redis-pen-300 rounded-lg"><h3 class="mt-0 mb-2">🔍 일반 검색</h3><p>키워드만이 아니라 의미를 이해하는 검색 경험을 만듭니다.</p>
<ul>
<li><strong>시맨틱 검색</strong>: <a href="../how_to_guides/complex_filtering.md">복잡한 필터링</a>을 사용한 <a href="../getting_started.md">벡터 쿼리</a></li>
<li><strong>하이브리드 검색</strong>: <a href="../how_to_guides/advanced_queries.md">고급 쿼리 타입</a>으로 키워드 검색과 벡터 검색 결합하기</li>
<li><strong>SQL 변환</strong>: <a href="../how_to_guides/sql_to_redis_queries.md">SQLQuery</a>로 친숙한 SQL 구문 사용하기</li>
</ul></div>
<div class="p-5 border border-redis-pen-300 rounded-lg"><h3 class="mt-0 mb-2">🎯 개인화와 추천 시스템</h3><p>개인화된 추천으로 참여를 높입니다.</p>
<ul>
<li><strong>사용자 유사도</strong>: <a href="../getting_started.md">벡터 검색</a>을 사용하여 비슷한 사용자나 항목 찾기</li>
<li><strong>실시간 순위 매기기</strong>: 벡터 유사도를 <a href="../how_to_guides/complex_filtering.md">메타데이터 필터링</a> 및 <a href="../how_to_guides/rerankers.md">재순위화</a>와 결합하기</li>
<li><strong>다중 신호 일치</strong>: <a href="../how_to_guides/advanced_queries.md">MultiVectorQuery</a>로 여러 임베딩 필드 검색하기</li>
</ul></div>
</div>
