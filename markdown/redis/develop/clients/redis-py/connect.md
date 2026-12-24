<!-- 원문: https://redis.io/docs/latest/develop/clients/redis-py/connect/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 서버에 연결하기

Python 애플리케이션을 Redis 데이터베이스에 연결하기

## 기본 연결

포트 6379의 localhost에 연결하고, Redis에 값을 설정한 다음 가져옵니다. Python에서는 모든 응답이 bytes로 반환됩니다. 디코딩된 문자열을 받으려면 `decode_responses=True`를 설정하세요. 더 많은 연결 옵션은 [이 예제](https://redis.readthedocs.io/en/stable/examples.html)를 참고하세요.

```python
r = redis.Redis(host='localhost', port=6379, decode_responses=True)
```

redis-py는 `redis.from_url()`을 통해 [연결 URL](https://redis.io/docs/latest/develop/clients/connection-urls/#redis-py-python)도 지원합니다.
URL로 호스트, 포트, 자격 증명, 데이터베이스, TLS 사용 여부를 설정할 수 있으므로 이러한 옵션을 따로 전달하는 대신 URL을 사용할 수 있습니다.

!!! note "참고"

    v8.2.0부터는 `protocol`을 설정하지 않은 상태에서 서버나 프록시가 [`HELLO`](https://redis.io/docs/latest/commands/hello/) 명령을 거부하면, 클라이언트가 오류를 발생시키는 대신 경고를 기록하고 [RESP2](../../reference/protocol-spec.md#resp-versions)로 폴백합니다.
    경고를 표시하지 않으려면 `protocol=2`를 설정하세요. `protocol`을 명시적으로 설정하면 폴백이 일어나지 않으며, RESP3가 필요한 [클라이언트 측 캐싱](#connect-using-client-side-caching)을 활성화하면 클라이언트가 대신 오류를 발생시킵니다.
    자동 폴백 후에는 (JSON이나 검색 같은) 모듈 명령의 응답 파서가 RESP2에 맞게 조정되지 않으므로, 이러한 명령을 사용한다면 `protocol=2`를 명시적으로 설정하세요.

간단한 문자열을 저장하고 가져옵니다.

```python
r.set('foo', 'bar')
# True
r.get('foo')
# bar
```

dict를 저장하고 가져옵니다.

```python
r.hset('user-session:123', mapping={
    'name': 'John',
    "surname": 'Smith',
    "company": 'Redis',
    "age": 29
})
# True

r.hgetall('user-session:123')
# {'surname': 'Smith', 'name': 'John', 'company': 'Redis', 'age': '29'}
```

## Redis 클러스터에 연결하기

Redis 클러스터에 연결하려면 `RedisCluster`를 사용하세요.

```python
from redis.cluster import RedisCluster

rc = RedisCluster(host='localhost', port=16379)

print(rc.get_nodes())
# [[host=127.0.0.1,port=16379,name=127.0.0.1:16379,server_type=primary,redis_connection=Redis<ConnectionPool<Connection<host=127.0.0.1,port=16379,db=0>>>], ...

rc.set('foo', 'bar')
# True

rc.get('foo')
# b'bar'
```

자세한 내용은 [redis-py 클러스터링](https://redis.readthedocs.io/en/stable/clustering.html)을 참고하세요.

### 토폴로지 새로 고침 제어하기

연결 실패와 같은 오류로 명령이 실패하면 클러스터 클라이언트는 클러스터 토폴로지 맵을 새로 고칩니다. 장애가 발생한 동안 클러스터에 요청이 몰리는 것을 피하기 위해, 클라이언트는 오류로 트리거된 새로 고침을 간격당 최대 한 번만 실행하고 그 사이에 들어온 요청은 한 번의 새로 고침으로 병합합니다. v8.2.0부터는 `topology_refresh_min_interval` 인수를 사용하여 최소 간격을 초 단위로 설정할 수 있습니다. 기본값은 1초이며, 0으로 설정하면 요청된 모든 새로 고침을 즉시 실행합니다. 값은 유한해야 하며 음수일 수 없습니다.

```python
rc = RedisCluster(host='localhost', port=16379, topology_refresh_min_interval=5)
```

이 제한은 첫 번째 연결이나 슬롯 마이그레이션 이후처럼 서버가 요청하는 새로 고침에는 적용되지 않습니다.

## Redis Sentinel에 연결하기

[Redis Sentinel](../../../operate/oss_and_stack/management/sentinel.md)을 통해 연결하려면 Sentinel 주소 리스트로 `Sentinel` 객체를 만드세요. 그런 다음 Sentinel이 모니터링하는 프라이머리의 이름으로 `master_for()`를 호출하세요. 클라이언트는 Sentinel에 프라이머리의 현재 주소를 묻습니다.

```python
from redis.sentinel import Sentinel

sentinel = Sentinel([('localhost', 26379), ('localhost', 26380), ('localhost', 26381)])
r = sentinel.master_for('mymaster', decode_responses=True)

r.set('foo', 'bar')
# True

r.get('foo')
# bar
```

Sentinel과 데이터 노드의 자격 증명은 서로 다릅니다. Sentinel 자격 증명은 `sentinel_kwargs`로, 프라이머리와 복제본의 자격 증명은 `master_for()`로 전달하세요.

```python
from redis.sentinel import Sentinel

sentinel = Sentinel(
    [('localhost', 26379), ('localhost', 26380), ('localhost', 26381)],
    sentinel_kwargs={'password': 'sentinel-secret'},  # use your Sentinel password
)
r = sentinel.master_for(
    'mymaster',
    username='default',  # use your Redis user
    password='secret',  # use your Redis password
    decode_responses=True,
)
```

`sentinel_kwargs`를 설정하면 Sentinel 연결은 `socket_timeout`이나 다른 `socket_*` 옵션을 상속하지 않으므로, 필요한 옵션을 `sentinel_kwargs`에 추가하세요.

복제본에 읽기 전용 명령을 보내려면 `slave_for()`를 사용하세요. 복제는 비동기로 수행되므로 복제본이 오래된 데이터를 반환할 수 있습니다.

```python
replica = sentinel.slave_for('mymaster', decode_responses=True)

replica.get('foo')
# bar
```

redis-py는 Sentinel의 장애 조치 알림을 수신 대기하지 않습니다. 장애 조치 후에도 클라이언트는 Sentinel이 이전 프라이머리를 복제본으로 재구성하여 쓰기를 거부하기 시작할 때까지 이전 프라이머리를 계속 사용합니다. 그동안 이전 프라이머리가 받아들인 쓰기는 모두 손실됩니다.

## TLS로 프로덕션 Redis에 연결하기

애플리케이션을 배포할 때는 TLS를 사용하고 [Redis 보안](../../../operate/oss_and_stack/management/security/index.md) 지침을 따르세요.

```python
import redis

r = redis.Redis(
    host="my-redis.cloud.redislabs.com", port=6379,
    username="default", # use your Redis user. More info https://redis.io/docs/latest/operate/oss_and_stack/management/security/acl/
    password="secret", # use your Redis password
    ssl=True,
    ssl_certfile="./redis_user.crt",
    ssl_keyfile="./redis_user_private.key",
    ssl_ca_certs="./redis_ca.pem",
)
r.set('foo', 'bar')
# True

r.get('foo')
# b'bar'
```

자세한 내용은 [redis-py TLS 예제](https://redis.readthedocs.io/en/stable/examples/ssl_connection_examples.html)를 참고하세요.

## 클라이언트 측 캐싱을 사용하여 연결하기

클라이언트 측 캐싱은 클라이언트와 서버 간의 네트워크 트래픽을 줄여 성능을 높이는 기법입니다. 클라이언트 측 캐싱의 작동 방식과 효과적인 사용 방법에 대한 자세한 내용은 [클라이언트 측 캐싱 소개](https://redis.io/docs/latest/develop/clients/client-side-caching/)를 참고하세요.

클라이언트 측 캐싱을 활성화하려면 서버에 연결할 때 다음과 같은 추가 매개변수를 지정하세요.

- `protocol`: (필수) 클라이언트 측 캐싱에는 [RESP3](../../reference/protocol-spec.md#resp-versions) 프로토콜이 필요하므로 여기에 `3`을 전달해야 합니다.
- `cache_config`: (필수) 클라이언트 측 캐싱을 활성화하려면 여기에 `cache_config=CacheConfig()`를 전달하세요.

아래 예제는 기본 호스트와 포트인 `localhost:6379`에 대한 가장 간단한 클라이언트 측 캐싱 연결을 보여 줍니다.
위에서 설명한 모든 연결 방식이 이러한 매개변수를 받으므로, 연결 풀이나 클러스터 연결에서도 똑같은 방식으로 클라이언트 측 캐싱을 사용할 수 있습니다.

!!! note "참고"

    클라이언트 측 캐싱에는 redis-py v5.1.0 이상이 필요합니다.
    모든 Redis 제품과의 호환성을 극대화하기 위해 클라이언트 측 캐싱은 Redis v7.4 이상에서 지원됩니다.

    [Redis 서버 제품](https://redis.io/docs/latest/operate/)은 CSC에 대해 [옵트인/옵트아웃](../../reference/client-side-caching.md#opt-in-and-opt-out-caching) 모드와 [브로드캐스팅 모드](../../reference/client-side-caching.md#broadcasting-mode)를 지원합니다. v8.2.0부터 `redis-py`는 옵트인 및 옵트아웃 모드를 지원하지만([추적 모드 선택하기](#choose-a-tracking-mode) 참고) 현재 브로드캐스팅 모드는 구현하지 않습니다.

```python
import redis
from redis.cache import CacheConfig

r = redis.Redis(
    protocol=3,
    cache_config=CacheConfig(),
    decode_responses=True
)

r.set("city", "New York")
cityNameAttempt1 = r.get("city")    # Retrieved from Redis server and cached
cityNameAttempt2 = r.get("city")    # Retrieved from cache
```

같은 Redis 데이터베이스에 [`redis-cli`](https://redis.io/docs/latest/develop/tools/cli/)로 연결하여 [`MONITOR`](https://redis.io/docs/latest/commands/monitor/) 명령을 실행하면 캐시가 작동하는 것을 볼 수 있습니다. `cache_config` 줄을 주석 처리한 상태로 위 코드를 실행하면 `MONITOR` 출력 가운데 다음 내용이 CLI에 표시됩니다.

```
1723109720.268903 [...] "SET" "city" "New York"
1723109720.269681 [...] "GET" "city"
1723109720.270205 [...] "GET" "city"
```

서버는 두 번의 `get("city")` 호출에 모두 응답합니다.
`cache_config`의 주석을 해제하고 코드를 다시 실행하면 다음과 같이 표시됩니다.

```
1723110248.712663 [...] "SET" "city" "New York"
1723110248.713607 [...] "GET" "city"
```

첫 번째 `get("city")` 호출은 서버에 접속했지만 두 번째 호출은 캐시로 처리되었습니다.

### 캐시에서 항목 제거하기

`delete_by_redis_keys()` 메서드를 사용하여 캐시에서 개별 키를 제거할 수 있습니다. 이 메서드는 키와 연결된 모든 캐시 항목을 제거하므로, ([`MGET`](https://redis.io/docs/latest/commands/mget/) 같은) 여러 키를 다루는 명령과 ([해시](../../data-types/hashes.md) 같은) 복합 데이터 구조의 모든 결과가 한꺼번에 지워집니다. 아래 예제는 캐시에서 키 하나를 제거했을 때의 효과를 보여 줍니다.

```python
r.hget("person:1", "name") # Read from the server
r.hget("person:1", "name") # Read from the cache

r.hget("person:2", "name") # Read from the server
r.hget("person:2", "name") # Read from the cache

cache = r.get_cache()
cache.delete_by_redis_keys(["person:1"])

r.hget("person:1", "name") # Read from the server
r.hget("person:1", "name") # Read from the cache

r.hget("person:2", "name") # Still read from the cache
```

`flush()` 메서드를 사용하여 캐시된 모든 항목을 지울 수도 있습니다.

```python
r.hget("person:1", "name") # Read from the server
r.hget("person:1", "name") # Read from the cache

r.hget("person:2", "name") # Read from the cache
r.hget("person:2", "name") # Read from the cache

cache = r.get_cache()
cache.flush()

r.hget("person:1", "name") # Read from the server
r.hget("person:1", "name") # Read from the cache

r.hget("person:2", "name") # Read from the server
r.hget("person:2", "name") # Read from the cache
```

(연결 풀의 연결을 포함하여) 연결이 하나라도 끊어지면 클라이언트는 캐시를 자동으로 비웁니다.

### 추적 모드 선택하기

기본적으로 서버는 클라이언트가 응답을 저장하는지와 관계없이 클라이언트가 보내는 모든 읽기 전용 명령의 키를 기억(*추적*)합니다.
`redis-py` v8.2.0부터는 `CacheConfig`에서 `tracking_mode`를 사용하여 서버가 기억해야 하는 양을 줄이고, 이에 따라 서버의 메모리 사용량과 클라이언트가 받는 무효화 메시지 수를 줄일 수 있습니다.

| 모드 | 서버가 추적하는 대상 | 사용할 때 |
| --- | --- | --- |
| `TrackingMode.PLAIN`(기본값) | 모든 읽기 전용 명령의 키 | 읽는 데이터의 대부분을 캐싱할 때. |
| `TrackingMode.OPTIN` | 클라이언트가 캐싱하는 읽기의 키만 | 선택한 작은 일부만 캐싱할 때. |
| `TrackingMode.OPTOUT` | 클라이언트가 캐싱하지 않는 읽기를 제외한 모든 읽기 전용 명령의 키 | 거의 모든 데이터를 캐싱할 때. |

`OPTIN` 및 `OPTOUT` 모드에서 클라이언트는 표시해야 하는 각 읽기와 함께 [`CLIENT CACHING`](https://redis.io/docs/latest/commands/client-caching/) `YES` 또는 `NO` 명령을 보냅니다. 서버가 이를 처리하는 방법에 대한 자세한 내용은 [옵트인 및 옵트아웃 캐싱](../../reference/client-side-caching.md#opt-in-and-opt-out-caching)을 참고하세요.

`tracking_mode`에 `TrackingMode` 값을 전달하세요. 문자열을 전달하면 클라이언트가 `TypeError`를 발생시킵니다. 모드는 연결이 열릴 때 설정되므로 변경 사항은 새 연결에만 적용됩니다.

!!! note "참고"

    캐시가 있는 클라이언트는 [`CLIENT CACHING`](https://redis.io/docs/latest/commands/client-caching/), [`CLIENT TRACKING`](https://redis.io/docs/latest/commands/client-tracking/), [`RESET`](https://redis.io/docs/latest/commands/reset/)을 보내는 것을 거부합니다. 이러한 명령은 캐시가 의존하는 추적 상태를 변경하기 때문입니다. 보내려고 하면 클라이언트가 `RedisError`를 발생시킵니다.

### 캐싱할 응답 선택하기

`OPTIN` 및 `OPTOUT` 모드에서는 `cache_predicate`를 사용하여 어떤 응답을 캐싱할지 결정할 수 있습니다.
이 술어는 명령 이름(예: `"GET"`)과 명령이 사용한 키의 튜플을 받으며, 응답을 캐싱하려면 `True`를 반환합니다.
클라이언트는 이미 캐싱 대상이고 키가 있는 명령에 대해서만 이 술어를 호출합니다.

- `OPTOUT` 모드에서 클라이언트는 술어가 `False`를 반환하지 않는 한 모든 대상 응답을 캐싱합니다.
- `OPTIN` 모드에서 클라이언트는 술어가 `True`를 반환하는 응답만 캐싱합니다. 술어가 없으면 `OPTIN` 모드는 아무것도 캐싱하지 않으며, `CacheConfig`를 만들 때 클라이언트가 경고합니다.
- `PLAIN` 모드에서 클라이언트는 술어를 무시하고 경고합니다.

키는 명령에 전달한 형태(`str` 또는 `bytes`) 그대로 전달되므로, 키를 검사해야 하면 `str_if_bytes()`를 사용하세요.
아래 예제는 `user:` 접두사가 있는 키만 캐싱합니다.

```python
import redis
from redis.cache import CacheConfig, TrackingMode
from redis.utils import str_if_bytes

r = redis.Redis(
    protocol=3,
    decode_responses=True,
    cache_config=CacheConfig(
        tracking_mode=TrackingMode.OPTIN,
        cache_predicate=lambda command, keys: str_if_bytes(keys[0]).startswith("user:"),
    ),
)

r.set("user:1", "Ada")
r.set("session:1", "abc123")

r.get("user:1")       # Retrieved from the server and cached
r.get("user:1")       # Retrieved from the cache

r.get("session:1")    # Retrieved from the server, not cached
r.get("session:1")    # Retrieved from the server again
```

[`MONITOR`](https://redis.io/docs/latest/commands/monitor/)를 사용하면서 코드를 실행하면, 클라이언트가 `user:1`의 첫 번째 읽기만 추적하도록 표시하는 것을 볼 수 있습니다.

```
1795428967.269387 [...] "SET" "user:1" "Ada"
1795428967.295521 [...] "SET" "session:1" "abc123"
1795428967.303353 [...] "CLIENT" "CACHING" "YES"
1795428967.303371 [...] "GET" "user:1"
1795428967.311822 [...] "GET" "session:1"
1795428967.312387 [...] "GET" "session:1"
```

### 캐싱 대상 명령 선택하기

클라이언트는 명령의 메타데이터가 허용하는 경우에만 응답을 캐싱합니다. 명령은 읽기 전용이어야 하고, 블로킹하지 않아야 하며, 키를 하나 이상 받아야 합니다. 또한 비결정적, 스크립트 실행기, `dont_cache`로 표시되지 않아야 합니다. 클라이언트는 `redis-py`와 함께 제공되는 명령 메타데이터를 사용하며, `redis-py`가 알지 못하는 모듈의 명령처럼 메타데이터가 설명하지 않는 명령은 절대 캐싱하지 않습니다.

클라이언트가 이러한 명령을 캐싱하게 하려면 해당 명령을 설명하는 `metadata_resolver`를 전달하세요.
리졸버는 순서대로 연결되며 첫 번째로 일치하는 것이 적용되므로, 나열한 명령만 재정의하려면 체인에서 `StaticMetadataResolver` 앞에 자체 리졸버를 두세요.
아래 예제는 함께 제공되는 메타데이터가 설명하지 않는 [`VCARD`](https://redis.io/docs/latest/commands/vcard/)를 클라이언트가 캐싱하게 합니다.
응답이 어떤 키에 의존하는지 클라이언트가 알 수 있도록 `execute_command()`에 `keys=`를 전달하세요.

```python
import redis
from redis.cache import CacheConfig
from redis.commands.metadata import (
    CommandMetadata,
    DynamicMetadataResolver,
    RequestPolicy,
    ResponsePolicy,
    StaticMetadataResolver,
)

records = {
    "core": {
        "vcard": CommandMetadata(
            request_policy=RequestPolicy.DEFAULT_KEYED,
            response_policy=ResponsePolicy.DEFAULT_KEYED,
            is_readonly=True,
            has_key_argument=True,
            has_complete_metadata=True,
        )
    }
}

resolver = DynamicMetadataResolver(records, fallback=StaticMetadataResolver())

r = redis.Redis(
    protocol=3,
    decode_responses=True,
    cache_config=CacheConfig(),
    metadata_resolver=resolver,
)

r.execute_command("VADD", "points", "VALUES", 2, 0.1, 0.2, "a")

r.execute_command("VCARD", "points", keys=["points"])  # Retrieved from the server and cached
r.execute_command("VCARD", "points", keys=["points"])  # Retrieved from the cache
```

모듈 명령의 레코드는 모듈의 소문자 명령 접두사 아래에, 이름의 나머지 부분을 키로 하여 추가하세요. 예를 들어 `JSON.GET`의 레코드는 `"json"` 아래에 `"get"` 키로 들어갑니다.

`Redis` 클래스와 `RedisCluster` 클래스는 `metadata_resolver`를 받으며, 자체 풀을 제공하는 경우 `ConnectionPool`도 받습니다. 클러스터 클라이언트는 복제본으로 보낼 수 있는 읽기를 포함하여 명령을 라우팅하는 데도 리졸버를 사용합니다.
비동기 클라이언트는 클라이언트 측 캐싱을 지원하지 않으므로, 비동기 클라이언트 `redis.asyncio.RedisCluster`는 라우팅 용도로만 이 인수를 받습니다.

이전 버전에서는 `CacheConfig.DEFAULT_ALLOW_LIST`를 사용하여 캐싱 대상 여부를 결정했습니다.
이 리스트는 사용 중단되었으며 클라이언트가 더 이상 읽지 않으므로 대신 `metadata_resolver`를 사용하세요.

## 연결 풀로 연결하기

프로덕션 환경에서는 연결을 개별적으로 열고 닫는 대신 연결 풀을 사용하여 연결을 관리해야 합니다.
연결 풀은 열린 연결을 여러 개 유지하고 효율적으로 재사용합니다. 풀에서 연결을 열면 풀은 열려 있는 연결 중 하나를 할당합니다. 이후 같은 연결을 닫으면 실제로 닫히지 않고 재사용할 수 있도록 풀에 반환될 뿐입니다.
이렇게 하면 연결과 연결 해제를 반복하는 오버헤드를 피할 수 있습니다.
자세한 내용은 [연결 풀과 멀티플렉싱](https://redis.io/docs/latest/develop/clients/pools-and-muxing/)을 참고하세요.

연결 풀로 연결하려면 다음 코드를 사용하세요.

```python
import redis

pool = redis.ConnectionPool().from_url("redis://localhost")
r1 = redis.Redis().from_pool(pool)
r2 = redis.Redis().from_pool(pool)
r3 = redis.Redis().from_pool(pool)

r1.set("wind:1", "Hurricane")
r2.set("wind:2", "Tornado")
r3.set("wind:3", "Mistral")

r1.close()
r2.close()
r3.close()

pool.close()
```

## 연결 재시도하기

네트워크 중단이나 일시적으로 사용할 수 없는 서버와 같은 일시적인 문제로 연결이 실패하는 경우가 있습니다. 이러한 경우 잠시 후 연결을 재시도하면 대개 성공합니다. `redis-py`는 기본적으로 간단한 재시도 전략을 사용하지만, 사용 사례에 맞게 이 동작을 사용자 지정하는 방법이 여러 가지 있습니다. 사용자 지정 재시도 전략에 대한 자세한 내용과 예제 코드는 [재시도](produsage.md#retries)를 참고하세요.

## 스마트 클라이언트 핸드오프(SCH)를 사용하여 연결하기

*스마트 클라이언트 핸드오프(SCH)*는 계획된 서버 유지 관리가 시작되기 직전에 클라이언트에 이를 능동적으로 알릴 수 있게 해 주는 Redis Cloud 및 Redis Software 서버의 기능입니다. 이를 통해 클라이언트는 서비스 중단을 피하기 위한 조치를 취할 수 있습니다.
SCH에 대한 자세한 내용은 [스마트 클라이언트 핸드오프](https://redis.io/docs/latest/develop/clients/sch/)를 참고하세요.

!!! note "참고"

    redis-py에서 SCH를 사용하려면 표준 라우팅의 경우 v7.0.0 이상, [OSS Cluster API](https://redis.io/docs/latest/operate/rs/databases/configure/oss-cluster-api/) 연결의 경우 v7.2.0 이상이 필요합니다.

기본적으로 `redis-py`는 항상 SCH를 통해 연결을 시도하지만, 서버가 지원하지 않으면 SCH가 아닌 연결로 폴백합니다. 그러나 다음 예제와 같이 연결할 때 `MaintNotificationsConfig` 객체를 전달하여 SCH를 명시적으로 구성할 수 있습니다.

```python
import redis
from redis.maint_notifications import MaintNotificationsConfig, EndpointType

r = redis.Redis(
    decode_responses=True,
    protocol=3,
    maint_notifications_config=MaintNotificationsConfig(
        proactive_reconnect=True,
        relaxed_timeout=10,
        endpoint_type=EndpointType.EXTERNAL_IP
    ),
    ...
)
```

SCH를 비활성화하려면 `MaintNotificationsConfig` 객체에 `enabled=False`를 전달하세요.

```python
r = redis.Redis(
    maint_notifications_config=MaintNotificationsConfig(
        enabled=False,
    ),
    ...
)
```

!!! note "참고"

    SCH에는 [RESP3](../../reference/protocol-spec.md#resp-versions) 프로토콜이 필요하므로 연결할 때 `protocol=3`을 명시적으로 설정해야 합니다.

`MaintNotificationsConfig` 생성자는 다음 매개변수를 받습니다.

| 이름 | 타입 | 기본값 | 설명 |
|------|------|---------|-------------|
| `enabled` | `bool` | `True` | SCH를 활성화할지 여부. |
| `proactive_reconnect` | `bool` | `True` | 노드가 교체될 때 자동으로 다시 연결할지 여부. |
| `endpoint_type` | `EndpointType` | 자동 감지 | 연결에 사용할 엔드포인트의 타입. 옵션은 `EndpointType.EXTERNAL_IP`, `EndpointType.INTERNAL_IP`, `EndpointType.EXTERNAL_FQDN`, `EndpointType.INTERNAL_FQDN`, `EndpointType.NONE`입니다. |
| `relaxed_timeout` | `int` | `20` | 서버가 유지 관리를 수행하는 동안 사용할 타임아웃(초). `-1` 값은 완화된 타임아웃을 비활성화하고 유지 관리 중에도 일반 타임아웃을 사용합니다. |

!!! note "참고"

    Redis Cloud는 [Google Cloud Private Service Connect](https://redis.io/docs/latest/operate/rc/security/private-service-connect/)를 사용하거나 [AWS PrivateLink](https://redis.io/docs/latest/operate/rc/security/aws-privatelink/)와 함께 OSS Cluster API를 사용하는 경우 SCH에 대해 완화된 타임아웃*만* 지원합니다(사전 핸드오프는 지원하지 않습니다. 자세한 내용은 [스마트 클라이언트 핸드오프](https://redis.io/docs/latest/develop/clients/sch/#redis-cloud) 참고).
    이러한 연결에서 완화된 타임아웃을 사용하려면 연결할 때 `endpoint_type=EndpointType.NONE`을 설정해야 합니다. 그 밖의 모든 구성은 완화된 타임아웃과 사전 핸드오프를 모두 완전히 지원합니다.
