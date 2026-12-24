<!-- 원문: https://redis.io/docs/latest/develop/clients/redis-py/failover/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 클라이언트 측 지리적 장애 조치

redis-py의 장애 조치 기능을 사용하여 안정성을 개선합니다.

!!! note "참고"

    이 기능은 현재 프리뷰 상태이며 변경될 수 있습니다.

redis-py는 Redis 데이터베이스 연결의 가용성을 개선하기 위해
[클라이언트 측 지리적 장애 조치](https://en.wikipedia.org/wiki/Failover)를 지원합니다. 이 페이지에서는
장애 조치를 위해 redis-py를 구성하는 방법을 설명합니다. 개념에 대한 개요는
기본 [클라이언트 측 지리적 장애 조치](https://redis.io/docs/latest/develop/clients/failover/) 페이지를 참고하세요.

## 장애 조치 구성 {#failover-configuration}

아래 예제는 `redis-east`와 `redis-west`라는 두 서버의 목록이 있는
간단한 사례를 보여 주며, `redis-east`가 우선 대상입니다.
`redis-east`에 장애가 발생하면 redis-py는 `redis-west`로 장애 조치해야
합니다.

`DatabaseConfig` 객체의 목록을 사용하여 가중치가 있는 엔드포인트를
제공합니다(가중치 목록이 사용되는 방식에 대한 전체 설명은
[장애 조치 대상 선택하기](https://redis.io/docs/latest/develop/clients/failover/#selecting-a-failover-target) 참고).
`weight` 옵션을 사용하여 엔드포인트의 순서를 정하며, 가중치가 가장 높은
것을 먼저 시도합니다. 그런 다음 이 목록을 사용하여 `MultiDbConfig` 객체를 만들고,
이를 `MultiDBClient` 생성자에 전달하여 클라이언트를 만듭니다.
`MultiDBClient`는 내부 `RedisClient` 인스턴스를 사용하여 일반적인 Redis 명령을 구현하며,
연결 관리와 장애 조치도 투명하게 처리합니다.

```python
from redis.multidb.client import MultiDBClient
from redis.multidb.config import MultiDbConfig, DatabaseConfig

db_configs = [
    DatabaseConfig(
        client_kwargs={"host": "redis-east.example.com", "port": "14000"},
        weight=1.0
    ),
    DatabaseConfig(
        client_kwargs={"host": "redis-west.example.com", "port": "14000"},
        weight=0.5
    ),
]

cfg = MultiDbConfig(databases_config=db_configs)
client = MultiDBClient(cfg)
```

### 엔드포인트 구성 {#endpoint-configuration}

`DatabaseConfig` 클래스는 아래 표에 설명된 것처럼 각 엔드포인트를 구성하는
여러 옵션을 제공합니다. `databases_config` 매개변수에 `DatabaseConfig`
객체의 목록을 `MultiDbConfig` 생성자로 전달하여 전체 엔드포인트 집합에 대한
구성을 제공합니다.

| 옵션 | 설명 |
| --- | --- |
| `client_kwargs` | 이 엔드포인트의 내부 클라이언트 생성자에 전달할 키워드 매개변수입니다. 호스트, 포트, 사용자 이름, 비밀번호, 그 밖의 연결 매개변수를 지정하는 데 사용합니다(자세한 내용은 [서버에 연결하기](connect.md) 참고). 사용자 정의 클라이언트 클래스를 사용하는 경우 특히 유용합니다(자세한 내용은 아래 [클라이언트 구성](#client-configuration) 참고). |
| `from_url` | `client_kwargs`에 호스트와 포트를 전달하는 대신 이 엔드포인트에 연결하는 데 사용할 Redis URL입니다. |
| `from_pool` | 엔드포인트 연결을 제공할 `ConnectionPool`입니다(자세한 내용은 [연결 풀로 연결하기](connect.md#connect-with-a-connection-pool) 참고) |
| `weight` | 엔드포인트의 우선순위로, 값이 높을수록 먼저 시도합니다. 기본값은 `1.0`입니다. |
| `grace_period` | 장애 복구를 시도하기 전에 비정상 엔드포인트를 비활성화 상태로 유지할 시간(초)입니다. 기본값은 `60`초입니다. |
| `health_check_url` | 데이터베이스의 REST API를 사용하는 상태 확인용 URL입니다(자세한 내용은 [`LagAwareHealthCheck`](#lag-aware-health-check) 참고). |

### 클라이언트 구성 {#client-configuration}

`MultiDbConfig`는 각 엔드포인트에 사용할 내부 클라이언트의 클래스를 지정하는 `client_class` 옵션을 제공합니다. 기본값은 기본 `redis.Redis` 클라이언트이지만,
예를 들어 비동기 기본 클라이언트의 경우 `redis.asyncio.client.Redis`로, 클러스터 클라이언트의 경우 `redis.cluster.RedisCluster`/`redis.asyncio.cluster.RedisCluster`로 바꿀 수 있습니다. `DatabaseConfig`의 `client_kwargs` 옵션을 사용하여 클라이언트 클래스에 필요한 추가 매개변수를 제공합니다(자세한 내용은 위의 [엔드포인트 구성](#endpoint-configuration) 참고).

```python
cfg = MultiDbConfig(
    ...
    client_class=redis.asyncio.client.Redis,
    ...
)
```

### 회로 차단기 구성

`MultiDbConfig`는 회로 차단기를 구성하는 여러 옵션을 제공합니다
(회로 차단기의 동작 방식에 대한 자세한 내용은 [연결 문제 감지하기](https://redis.io/docs/latest/develop/clients/failover/#detecting-connection-problems)
참고).

| 옵션 | 설명 |
| --- | --- |
| `failures_detection_window` | 슬라이딩 윈도우에 실패와 성공을 유지할 시간(초)입니다. 기본값은 `2`초입니다. |
| `min_num_failures` | 장애 조치를 트리거하기 위해 발생해야 하는 최소 실패 횟수입니다. 기본값은 `1000`입니다. |
| `failure_rate_threshold` | 장애 조치를 트리거하는 데 필요한 실패한 명령의 비율입니다. 기본값은 `0.1`(10%)입니다. |

### 재시도 구성

`MultiDbConfig`는 실패한 명령의 재시도를 구성하는 `command_retry` 옵션을 제공합니다. 이는 표준
`RedisClient` 연결에 사용하는 일반적인 재시도 구성 방식을 따릅니다(자세한 내용은 [재시도](produsage.md#retries) 참고).

```python
cfg = MultiDbConfig(
    ...
    # Retry failed commands up to three times using exponential backoff
    # with jitter between attempts.
    command_retry=Retry(
        retries=3,
        backoff=ExponentialWithJitterBackoff(base=1, cap=10),
    ),
    ...
)
```

### 장애 복구 구성

`MultiDbConfig` 생성자는 장애 복구 동작을 구성하는 다음 옵션을 제공합니다.

| 옵션 | 설명 |
| --- | --- |
| `auto_fallback_interval` | 자동 장애 복구 시도 사이의 시간 간격입니다. 자동 장애 복구를 비활성화하려면 `-1`로 설정합니다. 기본값은 `30`초입니다(즉 장애 복구가 기본적으로 활성화되어 있습니다). |

### 일반 장애 조치 구성 {#general-failover-configuration}

장애 조치 동작을 제어하기 위해 `MultiDbConfig` 생성자에 전달할 수 있는 몇 가지 다른 옵션도 있습니다.

| 옵션 | 설명 |
| --- | --- |
| `failover_attempts` | 포기하기 전에 새 엔드포인트로 장애 조치를 시도하는 횟수입니다. 기본값은 `10`입니다. |
| `failover_delay` | 연속된 장애 조치 시도 사이의 시간 간격입니다. 기본값은 `12`초입니다. |
| `event_dispatcher` | 이벤트를 내보내는 데 사용할 `EventDispatcher` 객체입니다. 사용자 정의 이벤트 리스너를 등록하려면 제공합니다(자세한 내용은 아래 [장애 조치 콜백](#failover-callbacks) 참고). |

### 장애 조치 콜백 {#failover-callbacks}

장애 조치가 발생할 때 사용자 정의 작업을 수행하고 싶을 수 있습니다. 예를 들어 경고를 로깅하거나, 메트릭을 증가시키거나, 클러스터 연결 상태를 외부에 영속화할 수 있습니다.

`EventListenerInterface`를 구현하는 클래스를 사용하여 사용자 정의 이벤트 리스너를 구현할 수 있습니다. 여기에는 이벤트가 발생할 때 호출되는
`listen()` 메서드가 포함됩니다. 특히 장애 조치가 발생할 때 내보내는 `ActiveDatabaseChanged`
이벤트를 수신해야 합니다.

아래 예제는 간단한 리스너 클래스를 구현하고 `EventDispatcher` 객체를 사용하여
그 인스턴스를 등록하는 방법을 보여 줍니다. 그런 다음 `EventDispatcher`를
`MultiDbConfig` 생성자에 전달하여 사용자 정의 동작을 활성화할 수 있습니다.

```python
import logging

from redis.multidb.client import MultiDBClient
from redis.multidb.config import MultiDbConfig

from redis.event import EventListenerInterface, EventDispatcher
from redis.multidb.event import ActiveDatabaseChanged
 ...

class LogFailoverEventListener(EventListenerInterface):
    def __init__(self, logger: logging.Logger):
        self.logger = logger

    def listen(self, event: ActiveDatabaseChanged):
        self.logger.warning(
            f"Failover happened. Active database switched from {event.old_database} to {event.new_database}"
        )

event_dispatcher = EventDispatcher()
listener = LogFailoverEventListener(logging.getLogger(__name__))

# Register custom listener
event_dispatcher.register_listeners(
    {
        ActiveDatabaseChanged: [listener],
    }
)

config = MultiDbConfig(
    event_dispatcher=event_dispatcher,
    ...
)

client = MultiDBClient(config)
```

## 상태 확인 구성 {#health-check-configuration}

각 상태 확인은 하나 이상의 개별 "프로브"로 이루어지며, 각 프로브는 데이터베이스를
사용할 수 있는지 판단하는 간단한 테스트([`PING`](https://redis.io/docs/latest/commands/ping/) 명령 등)입니다.
개별 프로브의 결과는 구성 가능한 정책을 사용하여 결합되어 데이터베이스가
정상인지 판단합니다.

클라이언트를 만들 때나 새 데이터베이스를 추가할 때 각 데이터베이스에 대해
초기 상태 확인이 수행된다는 점에 유의하세요. 이 초기 상태 확인은 주기적인
상태 확인과 별도의 구성을 가지므로, 여기에서 더 엄격한 정책을 사용하여
이미 비정상인 데이터베이스를 추가하지 않도록
할 수 있습니다.

`MultiDbConfig`는 상태 확인 동작을 구성하는 다음 옵션을 제공합니다.

| 옵션 | 설명 |
| --- | --- |
| `health_check_interval` | 연속된 상태 확인(각각 여러 프로브로 이루어질 수 있음) 사이의 시간 간격입니다. 기본값은 `5`초입니다. |
| `health_check_probes` | 각 상태 확인 중에 수행하는 개별 프로브의 수입니다. 기본값은 `3`입니다. |
| `health_check_probes_delay` | 상태 확인 중 프로브 사이의 지연입니다. 기본값은 `0.5`초입니다. |
| `health_check_timeout` | 전체 상태 확인 작업(모든 프로브 포함)의 제한 시간입니다. |
| `health_check_policy` | 상태 확인의 개별 프로브로부터 데이터베이스 상태를 판단하는 정책을 지정하는 `HealthCheckPolicies` 열거형 값입니다. 옵션은 `HealthCheckPolicies.HEALTHY_ALL`(모든 프로브가 성공해야 함), `HealthCheckPolicies.HEALTHY_ANY`(하나 이상의 프로브가 성공해야 함), `HealthCheckPolicies.HEALTHY_MAJORITY`(프로브의 절반 초과가 성공해야 함)입니다. 기본 정책은 `HealthCheckPolicies.HEALTHY_MAJORITY`입니다. |
| `health_check` | 상태 확인 중 각 프로브를 수행하는 방법을 지정하는 `HealthCheck` 객체의 사용자 정의 목록입니다. 기본값은 간단한 [`PingHealthCheck`](#pinghealthcheck-default)뿐입니다. |
| `initial_health_check_policy` | 초기 상태 확인 중에 사용할 정책을 지정하는 `InitialHealthCheck` 열거형 값입니다. 옵션은 `InitialHealthCheck.ALL_AVAILABLE`(모든 프로브가 성공해야 함), `InitialHealthCheck.ANY_AVAILABLE`(하나 이상의 프로브가 성공해야 함), `InitialHealthCheck.MAJORITY_AVAILABLE`(프로브의 절반 초과가 성공해야 함)입니다. 기본 정책은 `InitialHealthCheck.ALL_AVAILABLE`입니다. |

상태 확인에는 `MultiClusterClientConfig` 빌더를 사용하여 구성할 수 있는
여러 전략이 있습니다. 아래 절에서 이러한 전략을 더
자세히 설명합니다.

### `PingHealthCheck`(기본값) {#pinghealthcheck-default}

기본 전략인 `PingHealthCheck`는 주기적으로 Redis
[`PING`](https://redis.io/docs/latest/commands/ping/) 명령을 보내고
예상되는 응답을 주는지 확인합니다. 예상치 못한 응답이나
예외는 비정상 서버를 나타냅니다. `PingHealthCheck`는 매우 단순하지만
대부분의 Redis 배포에 적합한 기본 방식입니다.

### `LagAwareHealthCheck`(Redis Software 전용) {#lag-aware-health-check}

`LagAwareHealthCheck`는 Redis Software
[Active-Active](https://redis.io/docs/latest/operate/rs/databases/active-active/)
배포를 위해 특별히 설계되었습니다.
[REST API](https://redis.io/docs/latest/operate/rs/references/rest-api/)를 사용하여
특정 데이터베이스와 Active-Active 설정의 다른 데이터베이스 사이의 동기화 지연을
확인함으로써 서버의 상태를 판단합니다. 지연이 지정된 허용 범위 안에 있으면 서버를 정상으로 간주합니다.

`LagAwareHealthCheck`는 엔드포인트의 `health_check_url` 값을 사용하여
데이터베이스의 REST API에 연결하므로, 각 엔드포인트의 `DatabaseConfig`에
이 값을 지정해야 합니다.

```python
db_configs = [
    DatabaseConfig(
        client_kwargs={"host": "redis-east.example.com", "port": "14000"},
        weight=1.0,
        health_check_url="https://health.redis-east.example.com"
    ),
    DatabaseConfig(
        client_kwargs={"host": "redis-west.example.com", "port": "14000"},
        weight=0.5,
        health_check_url="https://health.redis-west.example.com"
    ),
]
```

또한 `MultiDbConfig` 생성자의 `health_check` 목록에
`LagAwareHealthCheck` 인스턴스를 추가해야 합니다.

```python
cfg = MultiDbConfig(
    databases_config=db_configs,
    health_check=[LagAwareHealthCheck(
        rest_api_port=9443,
        lag_aware_tolerance=100,  # ms
        verify_tls=True,
        # auth_basic=("user", "pass"),
        # ca_file="/path/ca.pem",
        # client_cert_file="/path/cert.pem",
        # client_key_file="/path/key.pem",
    )],
    ...
)

client = MultiDBClient(cfg)
```

`LagAwareHealthCheck` 생성자는 다음 옵션을 받습니다.

| 옵션 | 설명 |
| --- | --- |
| `rest_api_port` | Redis Software REST API의 포트 번호입니다(기본값은 9443). |
| `lag_aware_tolerance` | 데이터베이스 사이에 허용 가능한 동기화 지연(밀리초)입니다(기본값은 100ms). |
| `timeout` | REST API 요청 제한 시간(초)입니다(기본값은 30초). |
| `auth_basic` | 기본 인증을 위한 (username, password) 튜플입니다. |
| `verify_tls` | TLS 인증서를 검증할지 여부입니다(기본값은 `True`). |
| `ca_file` | TLS 검증용 CA 인증서 파일의 경로입니다. |
| `ca_path` | TLS 검증용 CA 인증서 디렉터리의 경로입니다. |
| `ca_data` | 문자열 또는 바이트로 된 CA 인증서 데이터입니다. |
| `client_cert_file` | 상호 TLS용 클라이언트 인증서 파일의 경로입니다. |
| `client_key_file` | 상호 TLS용 클라이언트 개인 키 파일의 경로입니다. |
| `client_key_password` | 암호화된 클라이언트 개인 키의 비밀번호입니다 |

### 사용자 정의 상태 확인 전략 {#custom-health-check-strategy}

`AbstractHealthCheck` 클래스에서 새 클래스를 파생하여 자체 사용자 정의
상태 확인 전략을 제공할 수 있습니다.
예를 들어 외부 모니터링 도구와 통합하거나 애플리케이션에 특화된 확인을
구현하는 데 사용할 수 있습니다. [`LagAwareHealthCheck`](#lag-aware-health-check)와
마찬가지로 `MultiDbConfig` 생성자의 `health_check` 목록에 사용자 정의 클래스의
인스턴스를 추가합니다.
상태 확인은 asyncio 이벤트 루프에서 실행되므로 `check_health()` 메서드를
비동기 메서드로 구현해야 한다는 점에 유의하세요.

아래 예제는 Redis [`ECHO`](https://redis.io/docs/latest/commands/echo/) 명령을 보내고
예상되는 응답을 확인하는 간단한 사용자 정의 전략을
보여 줍니다.

```python
    from redis.asyncio.multidb.healthcheck import AbstractHealthCheck, AsyncRedisClientT

    class EchoHealthCheck(AbstractHealthCheck):
        """
        Health check based on ECHO command.
        """

        async def check_health(self, database, hc_client: AsyncRedisClientT) -> bool:
            await connection.send_command("ECHO", "healthcheck")
            response = await connection.read_response()
            return response in (b"healthcheck", "healthcheck")

cfg = MultiDbConfig(
    ...
    health_check=[EchoHealthCheck(retry=Retry(retries=3))],
    ...
)

client = MultiDBClient(cfg)
```

## 런타임에 데이터베이스 관리하기

일반적으로 초기 연결 중에 모든 데이터베이스를 구성하지만, 런타임에
구성을 수정할 수도 있습니다.
데이터베이스 엔드포인트를 추가하고 제거하고 가중치를 업데이트할 수 있습니다.

```python
from redis.multidb.client import MultiDBClient
from redis.multidb.config import MultiDbConfig, DatabaseConfig

cfg = MultiDbConfig(
    databases_config = [
        DatabaseConfig(
            client_kwargs={"host": "redis-east.example.com", "port": "14000"},
            weight=1.0
        ),
        DatabaseConfig(
            client_kwargs={"host": "redis-west.example.com", "port": "14000"},
            weight=0.5
        ),
    ]
)
client = MultiDBClient(cfg)

# Add a database programmatically. The `skip_initial_health_check`
# parameter defaults to `True`, which avoids adding the database if it
# is unhealthy, but you can override this by setting it to `False`
# explicitly.
other = DatabaseConfig(
    client_kwargs={"host": "redis-south.example.com", "port": "14000"},
    weight=0.5
)
client.add_database(other, skip_initial_health_check=True)

# Get a list of databases, sorted by weight.
databases = client.get_databases()

# Update the weights of each database whose weight is less than 1.
for db in databases:
    if db.weight < 1.0:
        client.update_database_weight(db, 0.9)

# Remove a database from the failover set.
client.remove_database(databases[0])
```

### 수동 장애 복구

기본적으로 장애 복구 메커니즘은 가중치 목록의 모든 서버에 대해 상태 확인을 실행하고 정상인 서버 중 가중치가 가장 높은 서버를 선택합니다. 그러나 `MultiDBClient`의 `set_active_database()` 메서드를 사용하여 사용할 데이터베이스를 수동으로 선택할 수도 있습니다.

```python
# Manually set `other` as the active database.
client.set_active_database(other)
```

`set_active_database()`는 스레드 안전하다는 점에 유의하세요.

수동 장애 복구를 구현하기로 결정했다면 외부 시스템이 애플리케이션에서 이 메서드를 트리거할 방법이 필요합니다. 예를 들어 애플리케이션이 REST API를 노출한다면 `set_active_database()`를 호출하는 REST 엔드포인트를 만드는 것을 고려할 수 있습니다.

## Pub/Sub과 재구독

`MultiDBClient`는 장애 조치 중에 채널을 자동으로 재구독하는
[Pub/Sub](../../pubsub/index.md) 메시징을 지원합니다.
따라서 장애 조치를 감지하고 수동으로 재구독할 필요가 없습니다.

- **구독자 장애 조치**: 활성 데이터베이스가 비정상이 되면 구독자는
    자동으로 다음 사용 가능한 데이터베이스에 다시 연결하고 같은
    채널을 재구독합니다.
- **게시자 장애 조치**: 게시자는 다음 사용 가능한 데이터베이스로
    전환하고 같은 채널에 계속 게시합니다.

장애 조치 중에 Pub/Sub을 안정적으로 전달하려면 게시자와 구독자
*모두*에 `MultiDBClient` 인스턴스를 사용하세요. 평소처럼 `pubsub()` 메서드를
사용하여 클라이언트에서 Pub/Sub 인터페이스를 만든 다음 하나 이상의 채널을
구독합니다.

```python
pubsub = client.pubsub()
pubsub.subscribe("news", "alerts")

# If a failover happens here, the subscriptions are automatically
# re-established on the new active database.
msg = pubsub.get_message(timeout=1.0)
if msg:
    print(msg)
```

재구독은 투명하게 이루어지며 등록한 사용자 정의 이벤트 리스너와는
독립적입니다([장애 조치 콜백](#failover-callbacks) 참고).

!!! note "참고"

    장애 조치 이벤트가 반대 순서로 발생하여 게시자가 구독자보다 먼저
    새 데이터베이스로 장애 조치되면 여전히 메시지가 손실될 수 있습니다.
    이 시간 동안 게시된 메시지는 아직 이전 데이터베이스에 연결된
    구독자에게 도달하지 못할 수 있습니다.

## 모든 엔드포인트가 비정상일 때의 동작

정상인 엔드포인트가 하나도 없는 극단적인 경우, 명령은 `TemporaryUnavailableException`을 발생시킵니다.
이는 엔드포인트가 다시 정상이 되는지 클라이언트가 주기적으로 확인하고 있음을 나타냅니다.
계속 확인하는 횟수는 `MultiDbConfig`의 `failover_attempts` 옵션으로 구성하고,
시도 사이의 지연은 `failover_delay` 옵션으로 구성합니다([일반 장애 조치 구성](#general-failover-configuration) 참고). 기본 설정에서 `failover_attempts` * `failover_delay`는
정상 엔드포인트를 찾는 데 120초의 기간을 제공합니다.

`TemporaryUnavailableException`이 발생한 후에도 명령을 계속 재시도할 수 있습니다(예를 들어
[재시도](produsage.md#retries)에 설명된 것처럼 이 예외를 `Retry` 구성의 `supported_errors` 목록에
추가할 수 있습니다). 그러나 엔드포인트가 다시 정상이 되기 전에 클라이언트가
사용 가능한 모든 장애 조치 시도를 소진하면 명령은 `NoValidDatabaseException`을 발생시킵니다. 클라이언트는 이 상황에서 자동으로 복구되지 않으므로,
적절한 지연 후에 `MultiDBClient` 생성자로 다시 연결하여 처리해야 합니다(연결 예제는
[장애 조치 구성](#failover-configuration) 참고).

## 문제 해결

이 절에서는 몇 가지 일반적인 문제와 해결 방법을 나열합니다.

### 과도하거나 지속적인 상태 확인 실패

모든 상태 확인이 실패하면 먼저 Redis 서버의 인증 문제를 배제하고,
지속적인 네트워크 연결 문제가 없는지도
확인해야 합니다.

[`PingHealthCheck`](#pinghealthcheck-default)나
[사용자 정의 상태 확인 전략](#custom-health-check-strategy)을 사용한다면
네트워크 상태에 비해 `socket_timeout`이 너무 낮지 않은지 확인하세요
(자세한 내용은 [제한 시간](produsage.md#timeouts) 참고).

[`LagAwareHealthCheck`](#lag-aware-health-check)의 경우 각 엔드포인트에 대해
`health_check_url`이 올바르게 설정되어 있는지 확인하세요. 상태 확인을 실행하는 데
예상보다 오래 걸릴 수 있으므로 `timeout` 설정이 너무 낮지 않은지 확인하세요.

### 복구 후 느린 장애 복구

서버가 복구된 후 장애 복구가 너무 느리면 `health_check_interval` 기간을
줄이고, 장애 복구를 시도하기 전의 `grace_period`도 줄여
볼 수 있습니다(이 옵션에 대한 자세한 내용은 [상태 확인 구성](#health-check-configuration)
참고).
