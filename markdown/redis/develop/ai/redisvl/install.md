<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/install/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# RedisVL 설치하기

## 설치

`pip` 명령을 사용하여 Python(>=3.8) 환경에 `redisvl` 패키지를 설치합니다.

```shell
pip install redisvl
```

그런 다음 Redis Cloud에서 또는 로컬 docker의 Redis Stack으로 Redis Query Engine 기능이 활성화된 Redis 인스턴스가 있는지 확인합니다.

```shell
docker run -d --name redis -p 6379:6379 -p 8001:8001 redis/redis-stack:latest
```

이전 명령을 실행하면 http://localhost:8001 에서 Redis Insight GUI를 사용할 수 있습니다.
