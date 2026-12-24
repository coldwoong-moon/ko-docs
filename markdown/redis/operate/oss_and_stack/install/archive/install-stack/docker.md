<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/install/archive/install-stack/docker/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Docker에서 Redis Stack 실행하기

Docker를 사용하여 Redis Stack을 설치하는 방법

Docker로 Redis Stack을 시작하려면 먼저 Docker 이미지를 선택해야 합니다.

- `redis/redis-stack`에는 Redis Stack 서버와 Redis Insight가 모두 들어 있습니다. 내장된 Redis Insight로 데이터를 시각화할 수 있으므로 이 컨테이너는 로컬 개발에 가장 적합합니다.

- `redis/redis-stack-server`는 Redis Stack 서버만 제공합니다. 이 컨테이너는 프로덕션 배포에 가장 적합합니다.

## 시작하기

### redis/redis-stack-server

`redis-stack-server` 이미지를 사용하여 Redis Stack 서버를 시작하려면 터미널에서 다음 명령을 실행합니다.

```bash
docker run -d --name redis-stack-server -p 6379:6379 redis/redis-stack-server:latest
```

### redis/redis-stack

`redis-stack` 이미지를 사용하여 Redis Stack 컨테이너를 시작하려면 터미널에서 다음 명령을 실행합니다.

```bash
docker run -d --name redis-stack -p 6379:6379 -p 8001:8001 redis/redis-stack:latest
```

위의 `docker run` 명령은 포트 8001에서 Redis Insight도 노출합니다. 브라우저에서 `localhost:8001`로 이동하면 Redis Insight를 사용할 수 있습니다.

## redis-cli로 연결하기

그런 다음 다른 Redis 인스턴스에 연결할 때와 마찬가지로 `redis-cli`를 사용하여 서버에 연결할 수 있습니다.

로컬에 `redis-cli`가 설치되어 있지 않으면 Docker 컨테이너에서 실행할 수 있습니다.

```bash
$ docker exec -it redis-stack redis-cli
```

## 구성

### Docker에서의 지속성

Docker 컨테이너에 디렉터리나 파일을 마운트하려면 `-v`를 지정하여 로컬 볼륨을 구성합니다. 이 명령은 모든 데이터를 로컬 디렉터리 `local-data`에 저장합니다.

```bash
$ docker run -v /local-data/:/data redis/redis-stack:latest
```

### 포트

Redis Stack 서버나 Redis Insight를 다른 포트로 노출하려면 `-p` 인수의 왼쪽 부분을 업데이트합니다. 이 명령은 Redis Stack 서버를 포트 `10001`에, Redis Insight를 포트 `13333`에 노출합니다.

```bash
$ docker run -p 10001:6379 -p 13333:8001 redis/redis-stack:latest
```

### 구성 파일

기본적으로 Redis Stack Docker 컨테이너는 Redis의 내부 구성 파일을 사용합니다. 로컬 구성 파일로 Redis를 시작하려면 `-v` 볼륨 옵션을 사용할 수 있습니다.

```bash
$ docker run -v `pwd`/local-redis-stack.conf:/redis-stack.conf -p 6379:6379 -p 8001:8001 redis/redis-stack:latest
```

### 환경 변수

임의의 구성 변경을 전달하려면 다음 환경 변수를 설정할 수 있습니다.

- `REDIS_ARGS`: Redis의 추가 인수

- `REDISEARCH_ARGS`: 검색 및 쿼리 기능(RediSearch)의 인수

- `REDISJSON_ARGS`: JSON(RedisJSON)의 인수

- `REDISTIMESERIES_ARGS`: 시계열(RedisTimeSeries)의 인수

- `REDISBLOOM_ARGS`: 확률적 데이터 구조(RedisBloom)의 인수

예를 들어 `REDIS_ARGS` 환경 변수를 사용하여 Redis에 `requirepass` 지시어를 전달하는 방법은 다음과 같습니다.

```bash
docker run -e REDIS_ARGS="--requirepass redis-stack" redis/redis-stack:latest
```

[Redis 지속성](../../../management/persistence.md)을 설정하는 예제는 다음과 같습니다.

```bash
docker run -e REDIS_ARGS="--save 60 1000 --appendonly yes" redis/redis-stack:latest
```

시계열의 보존 정책을 설정하는 방법은 다음과 같습니다.

```bash
docker run -e REDISTIMESERIES_ARGS="RETENTION_POLICY=20" redis/redis-stack:latest
```
