<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/concepts/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 개념

RedisVL로 AI 애플리케이션을 만들기 위한 기초 지식입니다. 이러한 개념은 언어에 구애받지 않으며 모든 RedisVL 구현에 적용됩니다.

<div class="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
<a href="architecture.md" class="block p-5 border border-redis-pen-300 rounded-lg hover:border-redis-red-500 hover:shadow-md transition-all duration-200 no-underline hover:no-underline"><h3 class="mt-0 mb-2">🏗️ 아키텍처</h3><p>RedisVL 구성 요소(스키마, 인덱스, 쿼리, 확장)가 연결되는 방식입니다.</p></a>
<a href="search-and-indexing.md" class="block p-5 border border-redis-pen-300 rounded-lg hover:border-redis-red-500 hover:shadow-md transition-all duration-200 no-underline hover:no-underline"><h3 class="mt-0 mb-2">🔍 검색과 인덱싱</h3><p>스키마, 필드, 문서, 저장소 타입, 쿼리 패턴입니다.</p></a>
<a href="index-migrations.md" class="block p-5 border border-redis-pen-300 rounded-lg hover:border-redis-red-500 hover:shadow-md transition-all duration-200 no-underline hover:no-underline"><h3 class="mt-0 mb-2">🔄 인덱스 마이그레이션</h3><p>RedisVL이 마이그레이션 계획, 재구축, 향후의 섀도 마이그레이션을 처리하는 방식입니다.</p></a>
<a href="field-attributes.md" class="block p-5 border border-redis-pen-300 rounded-lg hover:border-redis-red-500 hover:shadow-md transition-all duration-200 no-underline hover:no-underline"><h3 class="mt-0 mb-2">🏷️ 필드 속성</h3><p>sortable, no_index, index_missing, 그 밖의 필드 옵션을 구성합니다.</p></a>
<a href="queries.md" class="block p-5 border border-redis-pen-300 rounded-lg hover:border-redis-red-500 hover:shadow-md transition-all duration-200 no-underline hover:no-underline"><h3 class="mt-0 mb-2">🔎 쿼리 타입</h3><p>벡터, 필터, 텍스트, 하이브리드, 다중 벡터 쿼리 옵션입니다.</p></a>
<a href="utilities.md" class="block p-5 border border-redis-pen-300 rounded-lg hover:border-redis-red-500 hover:shadow-md transition-all duration-200 no-underline hover:no-underline"><h3 class="mt-0 mb-2">🔧 유틸리티</h3><p>임베딩을 위한 벡터라이저와 결과 최적화를 위한 리랭커입니다.</p></a>
<a href="mcp.md" class="block p-5 border border-redis-pen-300 rounded-lg hover:border-redis-red-500 hover:shadow-md transition-all duration-200 no-underline hover:no-underline"><h3 class="mt-0 mb-2">🧠 MCP</h3><p>RedisVL이 안정적인 도구 계약을 통해 기존 Redis 인덱스를 MCP 클라이언트에 노출하는 방식입니다.</p></a>
<a href="extensions.md" class="block p-5 border border-redis-pen-300 rounded-lg hover:border-redis-red-500 hover:shadow-md transition-all duration-200 no-underline hover:no-underline"><h3 class="mt-0 mb-2">🧩 확장</h3><p>미리 만들어진 패턴인 캐싱, 메시지 기록, 시맨틱 라우팅입니다.</p></a>
</div>
