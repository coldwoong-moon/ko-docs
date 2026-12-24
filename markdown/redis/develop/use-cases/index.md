<!-- 원문: https://redis.io/docs/latest/develop/use-cases/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 사용 사례

Redis로 일반적인 사용 사례를 구현하는 방법을 알아봅니다.

이 섹션에서는 일반적인 Redis 사용 사례에 대한 실용적인 예제와 참조 구현을 제공합니다.

## 제공되는 사용 사례

- [속도 제한](https://redis.io/docs/latest/develop/use-cases/rate-limiter/): Redis로 토큰 버킷 속도 제한을 구현합니다.
- [세션 저장소](https://redis.io/docs/latest/develop/use-cases/session-store/): TTL 기반 만료를 사용하여 Redis에 웹 세션을 저장합니다.
- [시계열 대시보드](https://redis.io/docs/latest/develop/use-cases/time-series-dashboard/): Redis 시계열 데이터로 계속 갱신되는 센서 그래프 데모를 만듭니다.
- [리더보드](https://redis.io/docs/latest/develop/use-cases/leaderboard/): 정렬된 집합과 사용자 메타데이터로 순위가 매겨진 리더보드를 만듭니다.
- [캐시 어사이드](https://redis.io/docs/latest/develop/use-cases/cache-aside/): TTL로 오래된 정도를 제한하면서 데이터베이스 읽기를 Redis에 캐시합니다.
- [작업 큐](https://redis.io/docs/latest/develop/use-cases/job-queue/): 최소 한 번 전달과 가시성 타임아웃 회수를 갖춘 안정적인 백그라운드 작업 큐를 실행합니다.
- [프리페치 캐시](https://redis.io/docs/latest/develop/use-cases/prefetch-cache/): 모든 읽기가 캐시 적중이 되도록 참조 데이터를 Redis에 미리 로드하고, CDC 동기화 워커로 최신 상태를 유지합니다.
- [Pub/Sub 메시징](https://redis.io/docs/latest/develop/use-cases/pub-sub/): 채널 구독과 패턴 구독으로 많은 소비자에게 실시간 이벤트를 브로드캐스트합니다.
- [스트리밍](https://redis.io/docs/latest/develop/use-cases/streaming/): 소비자 그룹, 재생, 구성 가능한 보존으로 순서가 지정된 이벤트 스트림을 처리합니다.
- [추천 엔진](https://redis.io/docs/latest/develop/use-cases/recommendation-engine/): 한 번의 Redis 호출에서 벡터 유사도와 구조화된 필터를 결합하여 빠듯한 지연 시간 예산 안에서 개인화된 추천을 제공합니다.
- [피처 스토어](https://redis.io/docs/latest/develop/use-cases/feature-store/): 필드별 TTL을 사용하여 배치와 스트리밍이 섞인 최신성으로 미리 계산된 ML 피처를 요청 경로에서 제공합니다.
- [시맨틱 캐시](https://redis.io/docs/latest/develop/use-cases/semantic-cache/): 의미가 비슷한 쿼리에 LLM 응답을 재사용하여 토큰 비용을 줄이고, 거의 중복된 프롬프트에서 몇 초씩 걸리는 모델 호출을 건너뜁니다.
- [메모리 계층](https://redis.io/docs/latest/develop/use-cases/memory-layer/): 하나의 Redis 인스턴스에서 스레드별 작업 메모리, 장기 시맨틱 회상, 시간순 이벤트 로그를 제공하여 AI 에이전트에 세션과 작업을 아우르는 지속적인 메모리를 제공합니다.
- [매치메이킹](https://redis.io/docs/latest/develop/use-cases/matchmaking/): 원자적 점유, 자동 정리, 플레이어가 기다릴수록 넓어지는 실력 범위를 사용하여 실력과 대기 시간에 따라 대기 중인 플레이어를 게임 세션에 배정합니다.
