<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/user_guide/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 안내서

RedisVL 안내서에 오신 것을 환영합니다! 이제 막 시작하든 고급 AI 애플리케이션을 만들고 있든, 이 안내서는 Redis를 벡터 데이터베이스로 최대한 활용하는 데 도움을 줍니다.

<div class="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
<a href="installation.md" class="block p-5 border border-redis-pen-300 rounded-lg hover:border-redis-red-500 hover:shadow-md transition-all duration-200 no-underline hover:no-underline"><h3 class="mt-0 mb-2">📦 설치</h3><p><strong>RedisVL을 설정합니다.</strong> 라이브러리를 설치하고 벡터 검색을 위해 Redis 인스턴스를 구성합니다.</p><p class="text-sm opacity-75 mt-3">pip install • Redis Cloud • Docker</p></a>
<a href="getting_started.md" class="block p-5 border border-redis-pen-300 rounded-lg hover:border-redis-red-500 hover:shadow-md transition-all duration-200 no-underline hover:no-underline"><h3 class="mt-0 mb-2">🚀 시작하기</h3><p><strong>RedisVL이 처음이신가요?</strong> 여기에서 시작하여 기초를 배우고 몇 분 만에 첫 벡터 검색 애플리케이션을 만들어 보세요.</p><p class="text-sm opacity-75 mt-3">스키마 → 인덱스 → 로드 → 쿼리</p></a>
<a href="how_to_guides/index.md" class="block p-5 border border-redis-pen-300 rounded-lg hover:border-redis-red-500 hover:shadow-md transition-all duration-200 no-underline hover:no-underline"><h3 class="mt-0 mb-2">🛠️ 방법 안내서</h3><p><strong>특정 문제를 해결합니다.</strong> LLM 확장, 쿼리, 임베딩, 최적화, 저장소에 대한 작업 중심 레시피입니다.</p><p class="text-sm opacity-75 mt-3">LLM 캐싱 • 필터링 • MCP • 재순위화 • 마이그레이션</p></a>
<a href="how_to_guides/mcp.md" class="block p-5 border border-redis-pen-300 rounded-lg hover:border-redis-red-500 hover:shadow-md transition-all duration-200 no-underline hover:no-underline"><h3 class="mt-0 mb-2">🧠 MCP 설정</h3><p><strong>MCP를 통해 Redis를 노출합니다.</strong> RedisVL MCP 서버를 실행하고, 기존 인덱스 하나를 구성하고, 검색 또는 선택적 업서트 도구를 사용합니다.</p><p class="text-sm opacity-75 mt-3">stdio, HTTP, SSE • 인덱스 하나 • 검색과 업서트</p></a>
<a href="cli.md" class="block p-5 border border-redis-pen-300 rounded-lg hover:border-redis-red-500 hover:shadow-md transition-all duration-200 no-underline hover:no-underline"><h3 class="mt-0 mb-2">💻 CLI 레퍼런스</h3><p><strong>명령줄 도구입니다.</strong> <code>rvl</code> CLI를 사용하여 인덱스를 관리하고, 통계를 살펴보고, 스키마로 작업합니다.</p><p class="text-sm opacity-75 mt-3">rvl index • rvl stats • rvl migrate • 스키마 YAML</p></a>
<a href="use_cases/index.md" class="block p-5 border border-redis-pen-300 rounded-lg hover:border-redis-red-500 hover:shadow-md transition-all duration-200 no-underline hover:no-underline"><h3 class="mt-0 mb-2">💡 사용 사례</h3><p><strong>실제 문제에 RedisVL을 적용합니다.</strong> 어떤 안내서가 사용 사례에 맞는지 확인하세요.</p><p class="text-sm opacity-75 mt-3">에이전트 컨텍스트 • 에이전트 최적화 • 검색 • 추천 시스템</p></a>
</div>
