<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# RedisVL

Redis 벡터 라이브러리(RedisVL)입니다.

RedisVL은 고차원 벡터 데이터를 원활하게 통합하고 관리할 수 있게 하는 Redis 전용의 강력한 Python 클라이언트 라이브러리입니다.
머신러닝과 인공지능 워크플로를 지원하도록 만들어진 RedisVL은 추천 시스템, 시맨틱 검색, 이상 탐지 같은 작업에 흔히 사용하는 벡터 임베딩을 저장하고, 검색하고, 분석하는 과정을 단순화합니다.

RedisVL의 주요 기능은 다음과 같습니다.

- 벡터 유사도 검색: HNSW(Hierarchical Navigable Small World) 같은 알고리즘을 사용하여 고차원 공간에서 최근접 이웃을 효율적으로 찾습니다.
- AI 프레임워크와의 통합: RedisVL은 TensorFlow, PyTorch, Hugging Face 같은 널리 사용되는 프레임워크와 원활하게 동작하므로 AI 모델을 쉽게 배포할 수 있습니다.
- 확장 가능하고 빠름: Redis의 인메모리 아키텍처를 활용하는 RedisVL은 대규모에서도 벡터 데이터에 대한 짧은 지연 시간의 접근을 제공합니다.
- RedisVL은 데이터 저장과 AI 모델 배포 사이의 간극을 메워, 개발자가 최소한의 인프라 복잡성으로 지능형 실시간 애플리케이션을 만들 수 있게 합니다.
