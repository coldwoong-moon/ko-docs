<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/management/config/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 구성

Redis 구성 파일인 redis.conf의 개요

Redis는 내장된 기본 구성을 사용하여 구성 파일 없이 시작할 수 있지만, 이 설정은 테스트 및 개발 목적으로만 권장합니다.

Redis를 구성하는 올바른 방법은 일반적으로 `redis.conf`라고 하는 Redis 구성 파일을 제공하는 것입니다. Redis Open Source의 Redis 릴리스 8.0 - 8.8.x에는 두 개의 구성 파일이 있습니다.

- `redis.conf` - Redis 서버의 구성 설정만 포함합니다.
- `redis-full.conf` - Redis 서버와 사용 가능한 모든 구성 요소(Redis Search, Redis 시계열, Redis 확률적 데이터 구조)의 구성 설정을 포함합니다. 이 파일의 첫 줄에는 시작할 때 Redis 서버 구성 설정을 가져오는 `include redis.conf`가 있습니다. 사용 가능한 모든 구성 요소를 활성화하려면 `redis-full.conf`를 사용하세요. 이 파일에는 구성 요소마다 하나씩 네 개의 `loadmodule` 지시문이 있으며, Redis JSON도 로드합니다(단, JSON에는 구성 매개변수가 없습니다).

Redis 8.10 이상은 구성 파일 하나(`redis.conf`)만 사용합니다.

소스에서 Redis를 빌드하면서 사용 가능한 구성 요소 없이 Redis 서버만 빌드하기로 선택한 경우 `redis.conf`를 구성 파일로 사용할 수 있습니다.

각 구성 파일에는 매우 간단한 형식의 여러 지시문이 있습니다.

```
keyword argument1 argument2 ... argumentN
```

다음은 구성 지시문의 예입니다.

```
replicaof 127.0.0.1 6380
```

다음 예제와 같이 (큰 또는 작은) 따옴표를 사용하여 공백이 포함된 문자열을 인수로 제공할 수 있습니다.

```
requirepass "hello world"
```

작은따옴표로 감싼 문자열은 백슬래시로 이스케이프한 문자를 포함할 수 있고, 큰따옴표로 감싼 문자열은 백슬래시 16진수 표기법 "\\xff"로 인코딩한 ASCII 기호도 추가로 포함할 수 있습니다.

구성 지시문의 목록과 의미 및 용도를 설명하는 주석은 Redis 배포판과 함께 제공되는, 자체적으로 문서화된 샘플 파일 `redis.conf`와 (Redis 릴리스 8.0 - 8.8.x의 경우) `redis-full.conf`에서 확인할 수 있습니다.

- Redis 8.12 구성 파일: [redis.conf](https://raw.githubusercontent.com/redis/redis/8.12/redis.conf).
- Redis 8.10 구성 파일: [redis.conf](https://raw.githubusercontent.com/redis/redis/8.10/redis.conf).
- Redis 8.8 구성 파일: [redis-full.conf](https://raw.githubusercontent.com/redis/redis/8.8/redis-full.conf) 및 [redis.conf](https://raw.githubusercontent.com/redis/redis/8.8/redis.conf).
- Redis 8.6 구성 파일: [redis-full.conf](https://raw.githubusercontent.com/redis/redis/8.6/redis-full.conf) 및 [redis.conf](https://raw.githubusercontent.com/redis/redis/8.6/redis.conf).
- Redis 8.4 구성 파일: [redis-full.conf](https://raw.githubusercontent.com/redis/redis/8.4/redis-full.conf) 및 [redis.conf](https://raw.githubusercontent.com/redis/redis/8.4/redis.conf).
- Redis 8.2 구성 파일: [redis-full.conf](https://raw.githubusercontent.com/redis/redis/8.2/redis-full.conf) 및 [redis.conf](https://raw.githubusercontent.com/redis/redis/8.2/redis.conf).
- Redis 8.0 구성 파일: [redis-full.conf](https://raw.githubusercontent.com/redis/redis/8.0/redis-full.conf) 및 [redis.conf](https://raw.githubusercontent.com/redis/redis/8.0/redis.conf).
- Redis 7.4 구성 파일: [redis.conf](https://raw.githubusercontent.com/redis/redis/7.4/redis.conf).
- Redis 7.2 구성 파일: [redis.conf](https://raw.githubusercontent.com/redis/redis/7.2/redis.conf).
- Redis 7.0 구성 파일: [redis.conf](https://raw.githubusercontent.com/redis/redis/7.0/redis.conf).
- Redis 6.2 구성 파일: [redis.conf](https://raw.githubusercontent.com/redis/redis/6.2/redis.conf).

명령줄을 사용하여 인수 전달하기
---

명령줄을 직접 사용하여 Redis 구성 매개변수를 전달할 수도 있습니다. 이는 테스트 목적으로 매우 유용합니다.
다음은 127.0.0.1의 포트 6379에서 실행 중인 인스턴스의 복제본으로, 포트 6380을 사용하는 새 Redis 인스턴스를 시작하는 예제입니다.

```
./redis-server --port 6380 --replicaof 127.0.0.1 6379
```

명령줄을 사용하여 전달하는 인수의 형식은 키워드 앞에 `--`가 붙는다는 점을 제외하면 redis.conf 파일에서 사용하는 것과 정확히 같습니다.

내부적으로는 인수를 redis.conf 형식으로 변환한 임시 구성 파일을 메모리에 생성한다는 점에 유의하세요(사용자가 전달한 구성 파일이 있으면 이를 연결할 수도 있습니다).

서버가 실행되는 동안 Redis 구성 변경하기
---

서비스를 중지하고 다시 시작하지 않고도 Redis를 즉시 재구성하거나, 특수 명령 [`CONFIG SET`](https://redis.io/docs/latest/commands/config-set/)과 [`CONFIG GET`](https://redis.io/docs/latest/commands/config-get/)을 사용하여 프로그래밍 방식으로 현재 구성을 쿼리할 수 있습니다.

모든 구성 지시문이 이런 방식으로 지원되는 것은 아니지만, 대부분은 예상대로 지원됩니다.
자세한 내용은 [`CONFIG SET`](https://redis.io/docs/latest/commands/config-set/) 및 [`CONFIG GET`](https://redis.io/docs/latest/commands/config-get/) 페이지를 참고하세요.

구성을 즉시 수정해도 `redis.conf` 파일과 `redis-full.conf` 파일에는 영향을 주지 않으므로, 다음에 Redis를 다시 시작하면 이전 구성이 대신 사용된다는 점에 유의하세요.

[`CONFIG SET`](https://redis.io/docs/latest/commands/config-set/)을 사용하여 설정한 구성에 맞게 구성 파일도 수정해야 합니다.
직접 수정하거나 [`CONFIG REWRITE`](https://redis.io/docs/latest/commands/config-rewrite/)를 사용할 수 있습니다. 이 명령은 구성 파일을 자동으로 스캔하여 현재 구성 값과 일치하지 않는 필드를 업데이트합니다.
기본값으로 설정된 필드는 추가되지 않습니다.
구성 파일 안의 주석은 유지됩니다.

Redis를 캐시로 구성하기
---

모든 키에 만료 시간이 설정되는 캐시로 Redis를 사용할 계획이라면, 대신 다음 구성을 사용하는 것을 고려할 수 있습니다(최대 메모리 제한이 2메가바이트라고 가정한 예입니다).

```
maxmemory 2mb
maxmemory-policy allkeys-lru
```

이 구성에서는 2메가바이트 메모리 제한에 도달하면 모든 키가 근사 LRU 알고리즘을 사용하여 제거되므로, 애플리케이션이 [`EXPIRE`](https://redis.io/docs/latest/commands/expire/) 명령(또는 이와 동등한 명령)을 사용하여 키의 유지 시간을 설정할 필요가 없습니다.

기본적으로 이 구성에서 Redis는 memcached와 비슷한 방식으로 동작합니다.
Redis를 LRU 캐시로 사용하는 방법에 대한 더 폭넓은 문서는 [여기](../../../develop/reference/eviction/index.md)에 있습니다.
