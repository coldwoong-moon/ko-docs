<!-- 원문: https://redis.io/docs/latest/develop/clients/connection-urls/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 연결 URL

Redis 연결 URL 형식과 각 클라이언트 라이브러리의 해석 방식 알아보기

대부분의 Redis 클라이언트 라이브러리는 `redis://default:<password>@<host>:6379/0` 같은 URL을 사용하여 연결할 수 있습니다. 모든 클라이언트에서 같은 의미를 가지는 것은 URL의 기본 형식뿐입니다. 타임아웃, TLS 옵션, RESP 프로토콜 버전을 설정하는 방법을 포함한 다른 모든 것은 클라이언트 라이브러리마다 다릅니다.

`redis`와 `rediss` URL 스킴은 [IANA에 임시 등록](https://www.iana.org/assignments/uri-schemes/prov/redis)되어 있지만 공식 표준은 아닙니다. 등록 내용은 기본 형식을 설명하고, 쿼리 매개변수는 구현에서 정의하며 클라이언트 간에 이식할 수 없다고 명시합니다.

## URL 형식

Redis URL의 기본 형식은 다음과 같습니다.

```
redis[s]://[[<username>][:<password>]@][<host>][:<port>][/<db-number>]
```

| 부분 | 의미 | 기본값 |
| :-- | :-- | :-- |
| `redis` 또는 `rediss` | 일반 TCP 연결에는 `redis`를, TLS 연결에는 `rediss`를 사용합니다. | (필수) |
| `<username>` | [ACL 인증](../../operate/oss_and_stack/management/security/acl.md)용 사용자 이름입니다. | `default` |
| `<password>` | 인증용 비밀번호입니다. | 인증 없음 |
| `<host>` | 서버의 호스트 이름 또는 IP 주소입니다. IPv6 주소는 `[::1]`과 같이 대괄호로 묶으세요. | `localhost` |
| `<port>` | 서버의 포트 번호입니다. | `6379` |
| `<db-number>` | 선택할 논리 데이터베이스의 번호입니다. | `0` |

## 이식 가능한 URL 작성하기

URL을 받는 모든 클라이언트에서 같은 방식으로 동작하는 URL을 작성하려면 다음 규칙을 따르세요.

- **소문자 스킴을 사용하세요.** Lettuce, Predis, 동기 redis-py는 `REDIS://`를 거부하며, ioredis는 소문자 `rediss://`에 대해서만 TLS를 활성화합니다.
- **항상 포트를 포함하세요.** Jedis는 포트가 없는 URL을 거부합니다.
- **항상 비밀번호와 함께 사용자 이름을 포함하세요.** 사용자 이름을 생략하지 말고 `redis://default:<password>@<host>:6379`라고 작성하세요.
    `redis://:<password>@<host>` 형식도 모든 클라이언트에서 "비밀번호만"을 의미합니다.
    하지만 콜론이 없는 `redis://<value>@<host>` 형식은 이식할 수 없습니다.

    | 클라이언트 | `redis://<value>@<host>`에서 `<value>`의 의미 |
    | :-- | :-- |
    | redis-py, node-redis, ioredis, go-redis, redis-rs, Predis | 비밀번호가 없는 사용자 이름 |
    | Lettuce, redis-rb | 비밀번호 |
    | Jedis | 오류 |

- **사용자 이름과 비밀번호의 특수 문자를 퍼센트 인코딩하세요.**
    `@`, `:`, `/`, `?`, `#`, `%`, `+`처럼 URL에서 특별한 의미가 있는 모든 문자를 인코딩하세요. 예를 들어 비밀번호 `p@ss:w+rd`는 `p%40ss%3Aw%2Brd`가 됩니다. 예외는 [Predis](#predis-php)와 [redis-rb](#redis-rb-ruby)를 참고하세요.
- **쿼리 매개변수가 아니라 경로로 데이터베이스를 선택하세요.**
    `redis://<host>:6379/2`는 모든 클라이언트에서 데이터베이스 2를 선택합니다. `?db=` 쿼리 매개변수는 일부 클라이언트에서 무시되며 다른 클라이언트에서는 이름이 다릅니다.
- **둘 이상의 클라이언트가 읽는 URL에 쿼리 매개변수를 넣지 마세요.**
    클라이언트마다 인식하는 매개변수 이름이 다르며, 인식하지 못하는 이름을 처리하는 방식도 다릅니다.

    | 알 수 없는 쿼리 매개변수에 대한 동작 | 클라이언트 |
    | :-- | :-- |
    | 무시됨 | node-redis, Jedis, Lettuce, redis-rs, redis-rb |
    | 클라이언트에 옵션으로 전달됨 | redis-py, ioredis, Predis |
    | 오류 | go-redis |

- **URL과 클라이언트의 옵션 모두에 같은 옵션을 설정하지 마세요.**
    어떤 것이 우선하는지는 클라이언트마다 다릅니다.

URL에는 비밀번호가 포함되는 경우가 많으므로 비밀로 취급하세요. 예를 들어 로그와 오류 메시지에 나타나지 않게 하세요.

## 클라이언트 지원

다음 표는 각 클라이언트 라이브러리가 URL을 처리하는 방식을 요약한 것입니다. 자세한 내용은 표 다음의 섹션을 참고하세요.

| 클라이언트 | URL 진입점 | 스킴 | Unix 소켓 | 쿼리의 데이터베이스 | 쿼리의 RESP 버전 |
| :-- | :-- | :-- | :-- | :-- | :-- |
| [redis-py](#redis-py-python) | `redis.from_url()` | `redis`, `rediss`, `unix` | `unix:///<path>?db=<n>` | `?db=` | `?protocol=2` 또는 `3` |
| [node-redis](#node-redis-javascript) | `createClient({ url })` | `redis`, `rediss`, `unix` | `unix:///<path>?db=<n>` | Unix 소켓만 | 지원되지 않음 |
| [ioredis](#ioredis-javascript) | `new Redis(url)` | `redis`, `rediss` | `/<path>?db=<n>` (스킴 없음) | `?db=` | 지원되지 않음 |
| [Jedis](#jedis-java) | `RedisClient.create(url)` | `redis`, `rediss` | 지원되지 않음 | 지원되지 않음 | `?protocol=2` 또는 `3` |
| [Lettuce](#lettuce-java) | `RedisURI.create(url)` | `redis`, `rediss`, `redis-socket`, `redis-sentinel`, `rediss-sentinel` 등 | `redis-socket:///<path>?database=<n>` | `?database=` 또는 `?db=` | 지원되지 않음 |
| [go-redis](#go-redis-go) | `redis.ParseURL()` | `redis`, `rediss`, `unix` | `unix:///<path>?db=<n>` | `?db=` | `?protocol=2` 또는 `3` |
| [redis-rs](#redis-rs-rust) | `Client::open(url)` | `redis`, `rediss`, `unix`, `redis+unix` | `unix:///<path>?db=<n>` | Unix 소켓만 | `?protocol=2` 또는 `3` |
| [redis-rb](#redis-rb-ruby) | `Redis.new(url: url)` | `redis`, `rediss`, `unix` | `unix:///<path>?db=<n>` | `?db=` | 지원되지 않음 |
| [Predis](#predis-php) | `new Predis\Client(url)` | `redis`, `rediss`, `tcp`, `tls`, `unix` | `unix:///<path>?database=<n>` | `?database=` | `?protocol=3` |
| [SE.Redis and NRedisStack](#stackexchangeredis-and-nredisstack-net) | 지원되지 않음 | | | | |
| [hiredis](#hiredis-c) | 지원되지 않음 | | | | |

`rediss` 스킴은 TLS를 켜지만, 대부분의 클라이언트에서는 코드에서만 인증서를 구성할 수 있습니다. 각 클라이언트의 연결 페이지에 있는 TLS 섹션을 참고하세요. 예를 들어 redis-py의 경우 [TLS로 프로덕션 Redis에 연결하기](redis-py/connect.md#connect-to-your-production-redis-with-tls)가 있습니다.

## redis-py(Python)

URL을 `redis.from_url()`, `Redis.from_url()`, `ConnectionPool.from_url()`에 전달하세요. `redis.asyncio` 모듈에도 같은 함수가 있습니다.

```python
import redis

r = redis.from_url("rediss://default:<password>@<host>:6379/0?protocol=3")
```

- 쿼리 매개변수는 연결의 키워드 인수가 됩니다. redis-py는 `socket_timeout`, `socket_connect_timeout`, `health_check_interval`, `protocol`, `ssl_check_hostname`처럼 인식하는 매개변수의 타입을 변환합니다. 다른 모든 매개변수는 문자열로 전달하며, 첫 번째 연결을 만들 때 알 수 없는 이름에 대해 오류를 보고합니다.
- `decode_responses`처럼 redis-py가 변환하지 않는 불리언 옵션은 URL이 아니라 키워드 인수로 전달하세요. 예를 들어 `?decode_responses=False`는 문자열 `"False"`를 전달하며, Python은 이를 참으로 취급합니다.
- 쿼리 매개변수는 같은 이름의 키워드 인수를 재정의합니다.
    `?db=`와 경로를 모두 지정하면 `?db=`가 우선합니다.
- TLS 연결의 경우 쿼리에서 `ssl_cert_reqs`(`none`, `optional`, `required`)와 `ssl_check_hostname`을 설정할 수 있습니다.
- `RedisCluster.from_url()`은 데이터베이스 0만 받으며 Unix 소켓을 지원하지 않습니다. Sentinel을 위한 URL 형식은 없습니다.

자세한 내용은 [`from_url()` 레퍼런스](https://redis.readthedocs.io/en/stable/connections.html#redis.Redis.from_url)를 참고하세요.

## node-redis(JavaScript)

`createClient()`의 `url` 옵션에 URL을 전달하세요.

```js
import { createClient } from 'redis';

const client = createClient({
  url: 'rediss://default:<password>@<host>:6379/0'
});
```

- node-redis는 `redis://`와 `rediss://` URL의 모든 쿼리 매개변수를 무시합니다.
    `RESP` 같은 다른 옵션은 옵션 객체에서 설정하세요.
- URL의 값은 `username`, `password`, `database` 옵션을 재정의합니다.
- Unix 소켓의 경우 `unix:///<path>`를 사용하세요. `?db=<n>`으로 데이터베이스를 추가할 수 있습니다.
- 클러스터의 경우 각 `rootNodes`에 `url`을 설정하세요. 이러한 URL의 자격 증명은 초기 연결에만 사용되므로, 다른 노드의 자격 증명은 `defaults` 옵션에서 설정하세요. Sentinel을 위한 URL 형식은 없습니다.

## ioredis(JavaScript)

URL을 `Redis` 생성자에 인수로 전달하세요.

```js
import Redis from 'ioredis';

const redis = new Redis('rediss://default:<password>@<host>:6379/0');
```

- ioredis는 다른 스킴을 거부하지 않습니다. `redis://`나 `rediss://`로 시작하지 않는 모든 문자열의 앞에 `redis://`를 추가하므로, `unix:///tmp/redis.sock` 같은 URL은 `unix`라는 이름의 호스트로 읽힙니다.
- Unix 소켓의 경우 `new Redis('/tmp/redis.sock?db=1')`과 같이 스킴 없이 소켓 경로를 전달하세요.
- ioredis는 쿼리 매개변수를 문자열 값을 가진 옵션으로 클라이언트에 전달합니다. `protocol`처럼 문자열이 아닌 옵션은 대신 옵션 객체에서 설정하세요.
- 옵션 객체 앞에 URL을 전달하면 URL의 값이 우선합니다.
- 클러스터 시작 노드에 대한 `rediss://` URL은 TLS를 켜지 않습니다. 대신 `redisOptions`에서 `tls` 옵션을 설정하세요.

## Jedis(Java)

URL을 `RedisClient.create()`에 전달하세요.

```java
RedisClient jedis = RedisClient.create("rediss://default:<password>@<host>:6379/0");
```

- URL에는 포트가 포함되어야 합니다.
- 사용자 이름 없이 비밀번호를 사용하려면 `redis://:<password>@<host>:<port>`를 사용하세요.
    콜론이 없는 `redis://<password>@<host>:<port>` 같은 URL은 오류입니다.
- 유일한 쿼리 매개변수는 값이 `2` 또는 `3`인 `protocol`입니다.
    Jedis는 `db`를 포함한 다른 모든 매개변수를 무시합니다.
- 데이터베이스 번호 뒤에 슬래시를 추가하지 마세요. Jedis는 `redis://<host>:6379/1/?protocol=3`을 구문 분석할 수 없습니다.
- Unix 소켓, 클러스터, Sentinel을 위한 URL 형식은 없습니다.

## Lettuce(Java)

URL을 `RedisURI.create()` 또는 `RedisClient.create()`에 전달하세요.

```java
RedisClient client = RedisClient.create("rediss://default:<password>@<host>:6379/0");
```

- Lettuce는 다음 스킴을 인식합니다.

    - TCP의 경우 `redis`.
    - TLS의 경우 `rediss` 또는 `redis+ssl`, STARTTLS를 사용하는 TLS의 경우 `redis+tls`.
    - Unix 소켓의 경우 `redis-socket` 또는 `redis+socket`.
    - Sentinel의 경우 `redis-sentinel` 또는 `rediss-sentinel`.

- Lettuce는 콜론이 없는 `redis://<password>@<host>`를 비밀번호로 읽습니다.
- Lettuce는 다음 쿼리 매개변수를 인식합니다.

    - `timeout`: `10s`처럼 선택적인 단위 접미사가 있는 숫자입니다. 접미사가 없으면 단위는 밀리초입니다.
    - `database` 또는 `db`: 데이터베이스 번호입니다. 경로보다 우선합니다.
    - `clientName`, `libraryName`, `libraryVersion`.
    - `verifyPeer`: `NONE`, `CA`, `FULL`.
    - `sentinelMasterId`: Sentinel의 경우 마스터 이름입니다.

- Sentinel의 경우 Sentinel 호스트를 쉼표로 구분하여 나열하고 마스터 이름을 지정하세요. 예를 들면 `redis-sentinel://<password>@<host1>:26379,<host2>:26379/0?sentinelMasterId=mymaster`입니다.
    URL의 비밀번호는 Sentinel이 아니라 데이터 노드용입니다.
- 클러스터의 경우 `redis://<password>@<host1>:7000,<host2>:7001`과 같이 시드 노드를 쉼표로 구분한 URL을 `RedisClusterClient.create()`에 전달하세요.
    Lettuce는 이 URL의 `clientName`이나 데이터베이스를 클러스터 노드에 적용하지 않습니다.

자세한 내용은 Lettuce 문서의 [URI 구문](https://redis.github.io/lettuce/user-guide/connecting-redis/)을 참고하세요.

## go-redis(Go)

`redis.ParseURL()`로 URL을 구문 분석하고 결과를 `redis.NewClient()`에 전달하세요.

```go
opt, err := redis.ParseURL("rediss://default:<password>@<host>:6379/0?protocol=3")
if err != nil {
    panic(err)
}

client := redis.NewClient(opt)
```

- 쿼리 매개변수는 `dial_timeout`, `read_timeout`, `pool_size`, `client_name`, `protocol` 같은 스네이크 케이스 이름을 사용하여 `redis.Options`의 필드를 설정합니다. `ParseURL()`은 인식하지 못하는 모든 매개변수에 대해 오류를 반환합니다.
- `dial_timeout` 같은 기간 매개변수는 `5`와 같은 초 단위의 숫자나 `500ms` 같은 Go 기간 문자열을 받습니다.
- `rediss` URL의 경우 `skip_verify=true`는 인증서 검증을 끕니다.
    `skip_verify`는 `redis` URL에서 오류입니다.
- 클러스터의 경우 `redis.ParseClusterURL()`을 사용하고 `addr=<host>:<port>` 매개변수로 다른 시드 노드를 추가하세요. 이 함수는 경로를 무시하고 `db`에 대해 오류를 반환합니다.
- Sentinel의 경우 `redis.ParseFailoverURL()`을 사용하세요. URL의 자격 증명은 Sentinel용입니다. `master_name=`으로 마스터 이름을, `username=`과 `password=`로 마스터의 자격 증명을, `addr=`로 다른 Sentinel을 설정하세요.

전체 매개변수 목록은 [`ParseURL()` 레퍼런스](https://pkg.go.dev/github.com/redis/go-redis/v9#ParseURL)를 참고하세요.

## redis-rs(Rust)

URL을 `Client::open()`에 전달하세요.

```rust
let client = redis::Client::open("rediss://default:<password>@<host>:6379/0?protocol=3")?;
```

- URL에는 호스트가 포함되어야 합니다.
- TCP 연결의 유일한 쿼리 매개변수는 값이 `2`, `3`, `resp2`, `resp3`인 `protocol`입니다. 설정하지 않으면 redis-rs는 RESP2를 사용합니다.
- `rediss` URL의 인증서 검증을 건너뛰려면 URL 끝에 프래그먼트 `#insecure`를 추가하세요. `tls-rustls` 기능을 사용하는 경우 `tls-rustls-insecure` 기능도 필요합니다.
- Unix 소켓의 경우 `unix:///<path>` 또는 `redis+unix:///<path>`를 사용하세요. 데이터베이스와 자격 증명은 주소가 아니라 `db`, `user`, `pass` 쿼리 매개변수로 전달하세요.
- 클러스터의 경우 각 노드의 URL을 `ClusterClient::new()`에 전달하세요. URL은 모두 같은 자격 증명, 프로토콜, TLS 모드를 가져야 합니다.

자세한 내용은 [크레이트 문서](https://docs.rs/redis/latest/redis/)를 참고하세요.

## redis-rb(Ruby)

`Redis.new`의 `url` 옵션에 URL을 전달하세요.

```ruby
require 'redis'

r = Redis.new(url: 'rediss://default:<password>@<host>:6379/0')
```

- `url`, `host`, `port`, `path`를 전달하지 않으면 redis-rb는 `REDIS_URL` 환경 변수에서 URL을 읽습니다.
- `Redis.new`에 전달하는 옵션은 URL의 값보다 우선합니다.
- 유일한 쿼리 매개변수는 `db`입니다. `protocol` 같은 다른 옵션은 `Redis.new`에서 설정하세요.
- redis-rb는 콜론이 없는 `redis://<password>@<host>`를 비밀번호로 읽습니다.
- redis-rb는 비밀번호의 퍼센트 인코딩은 디코딩하지만 사용자 이름은 디코딩하지 않습니다.
- Sentinel의 경우 호스트 자리에 마스터 이름을 넣고 `sentinels` 옵션에 Sentinel을 전달하세요. 예를 들면 `Redis.new(url: 'redis://mymaster', sentinels: [...])`입니다.

## Predis(PHP)

URL을 `Predis\Client` 생성자에 전달하세요.

```php
$client = new Predis\Client('rediss://default:<password>@<host>:6379/0');
```

- Predis는 `redis`와 `rediss` 스킴에 대해서만 주소에서 자격 증명과 데이터베이스를 읽습니다. `tcp`, `tls`, `unix`의 경우 `username`, `password`, `database` 쿼리 매개변수를 사용하세요.
- Predis는 주소에 있는 사용자 이름이나 비밀번호의 퍼센트 인코딩을 디코딩하지 않습니다. 비밀번호에 특수 문자가 포함되어 있으면 대신 퍼센트 인코딩한 `password` 쿼리 매개변수로 전달하세요.
- 데이터베이스의 쿼리 매개변수는 `db`가 아니라 `database`입니다.
- Predis는 `timeout`, `read_write_timeout`, `persistent`, `protocol` 등 모든 쿼리 매개변수를 연결에 전달합니다.
- `ssl` 매개변수로 TLS 옵션을 설정할 수 있습니다. 예를 들면 `?ssl[cafile]=<path-to-ca-file>&ssl[verify_peer]=1`입니다.

## StackExchange.Redis와 NRedisStack(.NET)

StackExchange.Redis는 URL을 받지 않습니다. 쉼표로 구분된 엔드포인트와 `key=value` 옵션 목록인 자체 구성 문자열 형식을 사용합니다.
NRedisStack은 StackExchange.Redis를 통해 연결하며 같은 형식을 사용합니다.

```csharp
ConnectionMultiplexer redis = ConnectionMultiplexer.Connect(
    "<host>:6379,user=default,password=<password>,ssl=true,defaultDatabase=0"
);
```

URL이 있으면 다음과 같이 구성 문자열로 변환하세요.

| URL 부분 | 구성 문자열 |
| :-- | :-- |
| `rediss` 스킴 | `ssl=true` |
| `<host>:<port>` | `<host>:<port>` |
| `<username>` | `user=<username>` |
| `<password>` | `password=<password>` |
| `/<db-number>` | `defaultDatabase=<db-number>` |
| `?protocol=3` | `protocol=resp3` |

항상 포트를 포함하세요. `ssl=true`를 설정하고 포트를 생략하면 StackExchange.Redis는 6379가 아니라 포트 6380을 사용합니다. 값을 퍼센트 인코딩하지 마세요.
구성 문자열 형식에는 값에 있는 쉼표를 이스케이프하는 방법이 없습니다.

전체 옵션 목록은 StackExchange.Redis 문서의 [구성](https://seredis.dev/Configuration)을 참고하세요.

## hiredis(C)

hiredis는 URL을 받지 않습니다. 호스트와 포트를 `redisConnect()`에 전달하거나 소켓 경로를 `redisConnectUnix()`에 전달하세요. `redisOptions` 구조체와 함께 `redisConnectWithOptions()`를 사용할 수도 있습니다. 예제는 [연결하기](https://redis.io/docs/latest/develop/clients/hiredis/connect/)를 참고하세요.
