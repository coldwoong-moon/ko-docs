<!-- 원문: https://redis.io/docs/latest/develop/clients/observability/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 관찰 가능성

최적화와 디버깅을 위해 클라이언트의 활동을 모니터링합니다.

일부 Redis 클라이언트 라이브러리는 애플리케이션의 성능 메트릭을 수집할 수 있도록 [OpenTelemetry](https://opentelemetry.io/)(OTel) 관찰 가능성 프레임워크를 구현합니다. 이는 성능을 최적화하고 문제를 빠르게 찾아내는 데 도움이 될 수 있습니다. 현재 다음 클라이언트가 OTel을 지원합니다.

- [redis-py](redis-py/observability.md)
- [go-redis](https://redis.io/docs/latest/develop/clients/go/observability/)
- [node-redis](https://redis.io/docs/latest/develop/clients/nodejs/observability/)

## 메트릭 개요

메트릭은 애플리케이션의 동작을 정량적으로 측정한 값입니다. 메트릭은 특정 작업이 얼마나 자주 발생하는지, 완료하는 데 얼마나 걸리는지, 오류가 얼마나 발생했는지와 같은 정보를 제공합니다. 이러한 메트릭을 분석하여 성능 병목, 오류 및 해결해야 할 기타 문제를 식별할 수 있습니다.

Redis 클라이언트는 OTel 푸시 모델을 따릅니다. 이 모델은 [OLTP](https://opentelemetry.io/docs/specs/otlp/) 프로토콜을 사용하여 메트릭을 [컬렉터](https://opentelemetry.io/docs/collector/)로 보냅니다([OLTP/gRPC](https://opentelemetry.io/docs/specs/otlp/#otlpgrpc)와 [OTLP/HTTP](https://opentelemetry.io/docs/specs/otlp/#otlphttp)를 모두 지원합니다).
그러면 스토리지 계층(예: [Prometheus](https://prometheus.io/))이 컬렉터 엔드포인트에서 메트릭을 가져와, 모니터링 도구(예: [Grafana](https://grafana.com/))가 데이터를 쿼리하고 시각화할 수 있게 합니다. 기본적인 데이터 흐름은 아래와 같습니다.

```mermaid
sequenceDiagram
    participant App as Redis Client
    participant Collector as OTel Collector
    participant Storage as Storage Layer<br/>(Prometheus)
    participant Monitor as Monitoring Tool<br/>(Grafana)

    App->>Collector: Push metrics
    Note over App,Collector: OTel push model

    Storage->>Collector: Pull metrics from endpoint
    Collector-->>Storage: Return metrics

    Monitor->>Storage: Query metrics data
    Storage-->>Monitor: Return metrics
    Note over Monitor: Visualize
```

GitHub의 [Redis 클라이언트 관찰 가능성 데모](https://github.com/redis-developer/redis-client-observability)에는 로컬 Grafana 인스턴스를 설정한 다음 Redis 클라이언트에 연결하고 도착하는 메트릭 데이터를 시각화하는 방법을 보여 주는 예제가 있습니다.

## Redis 메트릭 그룹

Redis 클라이언트에서 OTel이 수집하는 메트릭은 다음 메트릭 그룹으로 구성됩니다.

- [`resiliency`](#observability): Redis 연결의 가용성과 상태에 관련된 데이터입니다.
- [`connection-basic`](#observability): 클라이언트가 맺은 Redis 연결에 대한 최소한의 메트릭입니다.
- [`connection-advanced`](#observability): Redis 연결에 대한 더 자세한 메트릭입니다.
- [`command`](#observability): 클라이언트가 실행한 Redis 명령에 대한 메트릭입니다.
- [`client-side-caching`](#observability): [클라이언트 측 캐싱](client-side-caching.md) 작업에 대한 메트릭입니다.
- [`streaming`](#observability): [스트림](../data-types/streams/index.md) 작업에 대한 메트릭입니다.
- [`pubsub`](#observability): [Pub/Sub](../pubsub/index.md) 작업에 대한 메트릭입니다.

OTel을 활성화하도록 클라이언트를 구성할 때 관심 있는 메트릭 그룹을 선택할 수 있습니다. 기본적으로 `resiliency`와 `connection-basic` 그룹만 활성화됩니다.
각 그룹의 메트릭은 아래 [메트릭 레퍼런스](#metrics-reference)에서 설명합니다.

## 메트릭 레퍼런스

메트릭 그룹과 여기에 포함된 메트릭을 아래에서 설명합니다. 각 그룹 이름 뒤의 괄호 안에 있는 이름은 그룹의 식별자이며, 수집할 메트릭을 선택하도록 클라이언트를 구성할 때 사용합니다.

메트릭에는 데이터를 필터링하고 집계하는 데 사용할 수 있는 추가 정보(예: 클라이언트 라이브러리 및 서버 세부 정보)를 제공하는 *속성(attributes)*이 포함됩니다. 속성은 메트릭 그룹 다음에 오는 속성 절에서 설명합니다. 속성 이름 뒤에 표시되는 배지는 다음 중 하나일 수 있습니다.

- `required`: 이 속성은 항상 메트릭에 존재합니다.
- `optional`: 이 속성은 메트릭에 존재할 수 있습니다.
- `conditionally required`: 이 속성은 특정 오류가 발생한 경우와 같이 특정 조건이 충족될 때만 메트릭에 존재합니다. 조건은 속성 설명에 나와 있습니다.
- `recommended`: 특정 클라이언트 라이브러리는 일부 상황에서 이 속성을 지원하지 않을 수 있습니다.

```json
{
  "$schema": "https://redis.io/schemas/client-observability-metrics-v0.2.json",
  "spec_version": "0.2",
  "namespace_default": "redis.client",
  "metric_groups": [
    {
      "id": "resiliency",
      "title": "Resiliency & cluster specific metrics",
      "metrics": [
        {
          "name": "redis.client.errors",
          "type": "Counter",
          "unit": {
            "symbol": "{error}",
            "semantic": "errors"
          },
          "attributes": [
            {
              "ref": "redis.client.library",
              "cardinality": "required"
            },
            {
              "ref": "db.system.name",
              "cardinality": "required"
            },
            {
              "ref": "server.address",
              "cardinality": "recommended"
            },
            {
              "ref": "server.port",
              "cardinality": "recommended"
            },
            {
              "ref": "network.peer.address",
              "cardinality": "optional"
            },
            {
              "ref": "network.peer.port",
              "cardinality": "optional"
            },
            {
              "ref": "error.type",
              "cardinality": "required"
            },
            {
              "ref": "redis.client.errors.category",
              "cardinality": "required"
            },
            {
              "ref": "db.response.status_code",
              "cardinality": "optional"
            },
            {
              "ref": "redis.client.errors.internal",
              "cardinality": "required"
            },
            {
              "ref": "redis.client.operation.retry_attempts",
              "cardinality": "required"
            }
          ],
          "description": "A counter of all errors (both returned to the user and handled internally in the client library)",
          "otel": {
            "instrument_kind": "counter",
            "monotonic": true,
            "async": false
          }
        },
        {
          "name": "redis.client.maintenance.notifications",
          "type": "Counter",
          "unit": {
            "symbol": "{notification}",
            "semantic": "notifications"
          },
          "attributes": [
            {
              "ref": "redis.client.library",
              "cardinality": "required"
            },
            {
              "ref": "db.system.name",
              "cardinality": "required"
            },
            {
              "ref": "server.address",
              "cardinality": "recommended"
            },
            {
              "ref": "server.port",
              "cardinality": "recommended"
            },
            {
              "ref": "network.peer.address",
              "cardinality": "optional"
            },
            {
              "ref": "network.peer.port",
              "cardinality": "optional"
            },
            {
              "ref": "redis.client.connection.notification",
              "cardinality": "optional"
            }
          ],
          "description": "Tracks server-side maintenance notifications",
          "otel": {
            "instrument_kind": "counter",
            "monotonic": true,
            "async": false
          }
        },
        {
          "name": "redis.client.geofailover.failovers",
          "type": "Counter",
          "unit": {
            "symbol": "{failover}",
            "semantic": "failovers"
          },
          "attributes": [
            {
              "ref": "redis.client.library",
              "cardinality": "required"
            },
            {
              "ref": "db.system.name",
              "cardinality": "required"
            },
            {
              "ref": "db.client.geofailover.reason",
              "cardinality": "required"
            },
            {
              "ref": "db.client.geofailover.fail_from",
              "cardinality": "required"
            },
            {
              "ref": "db.client.geofailover.fail_to",
              "cardinality": "required"
            }
          ],
          "description": "Tracks client-side geographic failovers",
          "otel": {
            "instrument_kind": "counter",
            "monotonic": true,
            "async": false
          }
        }
      ]
    },
    {
      "id": "command",
      "title": "Command metrics",
      "metrics": [
        {
          "name": "db.client.operation.duration",
          "type": "Histogram",
          "unit": {
            "symbol": "s",
            "semantic": "seconds"
          },
          "attributes": [
            {
              "ref": "redis.client.library",
              "cardinality": "required"
            },
            {
              "ref": "db.system.name",
              "cardinality": "required"
            },
            {
              "ref": "db.namespace",
              "cardinality": "recommended"
            },
            {
              "ref": "db.operation.name",
              "cardinality": "recommended"
            },
            {
              "ref": "db.response.status_code",
              "cardinality": "optional"
            },
            {
              "ref": "error.type",
              "cardinality": "optional"
            },
            {
              "ref": "redis.client.errors.category",
              "cardinality": "optional"
            },
            {
              "ref": "server.address",
              "cardinality": "recommended"
            },
            {
              "ref": "server.port",
              "cardinality": "recommended"
            },
            {
              "ref": "network.peer.address",
              "cardinality": "optional"
            },
            {
              "ref": "network.peer.port",
              "cardinality": "optional"
            },
            {
              "ref": "redis.client.operation.retry_attempts",
              "cardinality": "required"
            }
          ],
          "description": "Command duration from the application's point of view (includes retries)",
          "otel": {
            "instrument_kind": "histogram",
            "monotonic": false,
            "async": false,
            "aggregation": "explicit_bucket"
          }
        }
      ]
    },
    {
      "id": "connection-basic",
      "title": "Connection metrics (basic)",
      "metrics": [
        {
          "name": "db.client.connection.count",
          "type": "UpDownCounter",
          "observable": false,
          "unit": {
            "symbol": "{connection}",
            "semantic": "connections"
          },
          "attributes": [
            {
              "ref": "redis.client.library",
              "cardinality": "required"
            },
            {
              "ref": "db.system.name",
              "cardinality": "required"
            },
            {
              "ref": "db.client.connection.pool.name",
              "cardinality": "required"
            },
            {
              "ref": "db.client.connection.state",
              "cardinality": "optional"
            },
            {
              "ref": "redis.client.connection.pubsub",
              "cardinality": "optional"
            }
          ],
          "description": "Current connections by state (idle/used). Sum by state for “live connections”.",
          "otel": {
            "instrument_kind": "updowncounter",
            "monotonic": false,
            "async": false
          }
        },
        {
          "name": "db.client.connection.create_time",
          "type": "Histogram",
          "unit": {
            "symbol": "s",
            "semantic": "seconds"
          },
          "attributes": [
            {
              "ref": "redis.client.library",
              "cardinality": "required"
            },
            {
              "ref": "db.system.name",
              "cardinality": "required"
            },
            {
              "ref": "db.client.connection.pool.name",
              "cardinality": "required"
            }
          ],
          "description": "The time it took to create a new connection, including handshake",
          "otel": {
            "instrument_kind": "histogram",
            "monotonic": false,
            "async": false,
            "aggregation": "explicit_bucket"
          }
        },
        {
          "name": "redis.client.connection.relaxed_timeout",
          "type": "UpDownCounter",
          "unit": {
            "symbol": "{relaxation}",
            "semantic": "relaxations"
          },
          "attributes": [
            {
              "ref": "redis.client.library",
              "cardinality": "required"
            },
            {
              "ref": "db.system.name",
              "cardinality": "required"
            },
            {
              "ref": "db.client.connection.pool.name",
              "cardinality": "required"
            },
            {
              "ref": "redis.client.connection.notification",
              "cardinality": "optional"
            }
          ],
          "description": "How many times the connection timeout has been increased/decreased (after a server maintenance notification). Counts up for relaxed timeout, counts down for unrelaxed timeout",
          "otel": {
            "instrument_kind": "updowncounter",
            "monotonic": false,
            "async": false
          }
        },
        {
          "name": "redis.client.connection.handoff",
          "type": "Counter",
          "unit": {
            "symbol": "1",
            "semantic": "handoffs"
          },
          "attributes": [
            {
              "ref": "redis.client.library",
              "cardinality": "required"
            },
            {
              "ref": "db.system.name",
              "cardinality": "required"
            },
            {
              "ref": "db.client.connection.pool.name",
              "cardinality": "required"
            }
          ],
          "description": "Connections that have been handed off to another node (e.g after a MOVING notification)",
          "otel": {
            "instrument_kind": "counter",
            "monotonic": true,
            "async": false
          }
        }
      ]
    },
    {
      "id": "connection-advanced",
      "title": "Connection metrics (advanced)",
      "metrics": [
        {
          "name": "db.client.connection.pending_requests",
          "type": "UpDownCounter",
          "observable": false,
          "unit": {
            "symbol": "{request}",
            "semantic": "requests"
          },
          "attributes": [
            {
              "ref": "redis.client.library",
              "cardinality": "required"
            },
            {
              "ref": "db.system.name",
              "cardinality": "required"
            },
            {
              "ref": "db.client.connection.pool.name",
              "cardinality": "required"
            }
          ],
          "description": "The number of current pending requests for an open connection.",
          "otel": {
            "instrument_kind": "updowncounter",
            "monotonic": false,
            "async": false
          }
        },
        {
          "name": "db.client.connection.wait_time",
          "type": "Histogram",
          "unit": {
            "symbol": "s",
            "semantic": "seconds"
          },
          "attributes": [
            {
              "ref": "redis.client.library",
              "cardinality": "required"
            },
            {
              "ref": "db.system.name",
              "cardinality": "required"
            },
            {
              "ref": "db.client.connection.pool.name",
              "cardinality": "required"
            }
          ],
          "description": "The time it took to obtain an open connection from the pool. Only reported for clients that wait until a new connection becomes available.",
          "otel": {
            "instrument_kind": "histogram",
            "monotonic": false,
            "async": false,
            "aggregation": "explicit_bucket"
          }
        },
        {
          "name": "redis.client.connection.closed",
          "type": "Counter",
          "unit": {
            "symbol": "{connection}",
            "semantic": "connections"
          },
          "attributes": [
            {
              "ref": "redis.client.library",
              "cardinality": "required"
            },
            {
              "ref": "db.system.name",
              "cardinality": "required"
            },
            {
              "ref": "db.client.connection.pool.name",
              "cardinality": "required"
            },
            {
              "ref": "redis.client.connection.close.reason",
              "cardinality": "optional"
            },
            {
              "ref": "error.type",
              "cardinality": "optional"
            },
            {
              "ref": "redis.client.errors.category",
              "cardinality": "optional"
            }
          ],
          "description": "Total number of closed connections (tcp sockets)",
          "otel": {
            "instrument_kind": "counter",
            "monotonic": true,
            "async": false
          }
        }
      ]
    },
    {
      "id": "client-side-caching",
      "title": "Client-Side caching metrics",
      "metrics": [
        {
          "name": "redis.client.csc.requests",
          "type": "Counter",
          "unit": {
            "symbol": "{request}",
            "semantic": "requests"
          },
          "attributes": [
            {
              "ref": "redis.client.library",
              "cardinality": "required"
            },
            {
              "ref": "db.system.name",
              "cardinality": "required"
            },
            {
              "ref": "db.namespace",
              "cardinality": "recommended"
            },
            {
              "ref": "redis.client.csc.result",
              "cardinality": "optional"
            }
          ],
          "description": "The total number of requests to the cache. Used to calculate the hit ratio (hits / total).",
          "otel": {
            "instrument_kind": "counter",
            "monotonic": true,
            "async": false
          }
        },
        {
          "name": "redis.client.csc.items",
          "type": "Gauge",
          "observable": true,
          "unit": {
            "symbol": "{item}",
            "semantic": "items"
          },
          "attributes": [
            {
              "ref": "redis.client.library",
              "cardinality": "required"
            },
            {
              "ref": "db.system.name",
              "cardinality": "required"
            },
            {
              "ref": "db.client.connection.pool.name",
              "cardinality": "required"
            }
          ],
          "description": "The total number of cached responses currently stored. This is an async (observable) metric.",
          "otel": {
            "instrument_kind": "observable_gauge",
            "monotonic": false,
            "async": true
          }
        },
        {
          "name": "redis.client.csc.evictions",
          "type": "Counter",
          "unit": {
            "symbol": "{eviction}",
            "semantic": "evictions"
          },
          "attributes": [
            {
              "ref": "redis.client.library",
              "cardinality": "required"
            },
            {
              "ref": "db.system.name",
              "cardinality": "required"
            },
            {
              "ref": "redis.client.csc.reason",
              "cardinality": "optional"
            }
          ],
          "description": "The total number of items evicted from the cache due to size limits or server invalidation signals.",
          "otel": {
            "instrument_kind": "counter",
            "monotonic": true,
            "async": false
          }
        },
        {
          "name": "redis.client.csc.network_saved",
          "type": "Counter",
          "unit": {
            "symbol": "By",
            "semantic": "bytes"
          },
          "attributes": [
            {
              "ref": "redis.client.library",
              "cardinality": "required"
            },
            {
              "ref": "db.system.name",
              "cardinality": "required"
            }
          ],
          "description": "The total number of bytes saved by serving responses from the cache instead of the network.",
          "otel": {
            "instrument_kind": "counter",
            "monotonic": true,
            "async": false
          }
        }
      ]
    },
    {
      "id": "pubsub",
      "title": "PubSub metrics",
      "metrics": [
        {
          "name": "redis.client.pubsub.messages",
          "type": "Counter",
          "unit": {
            "symbol": "{message}",
            "semantic": "messages"
          },
          "attributes": [
            {
              "ref": "redis.client.library",
              "cardinality": "required"
            },
            {
              "ref": "db.system.name",
              "cardinality": "required"
            },
            {
              "ref": "redis.client.pubsub.message.direction",
              "cardinality": "optional"
            },
            {
              "ref": "redis.client.pubsub.channel",
              "cardinality": "optional"
            },
            {
              "ref": "redis.client.pubsub.sharded",
              "cardinality": "optional"
            }
          ],
          "description": "Tracks published and received messages.",
          "otel": {
            "instrument_kind": "counter",
            "monotonic": true,
            "async": false
          }
        }
      ]
    },
    {
      "id": "streaming",
      "title": "Stream metrics",
      "metrics": [
        {
          "name": "redis.client.stream.lag",
          "type": "Histogram",
          "unit": {
            "symbol": "s",
            "semantic": "seconds"
          },
          "attributes": [
            {
              "ref": "redis.client.library",
              "cardinality": "required"
            },
            {
              "ref": "db.system.name",
              "cardinality": "required"
            },
            {
              "ref": "redis.client.stream.name",
              "cardinality": "optional"
            },
            {
              "ref": "redis.client.stream.consumer_group",
              "cardinality": "optional"
            },
            {
              "ref": "redis.client.consumer_name",
              "cardinality": "optional"
            }
          ],
          "description": "End-to-end lag per message, showing how stale messages are when the application starts processing them. Can be computed from stream message_id timestamp vs current time.",
          "otel": {
            "instrument_kind": "histogram",
            "monotonic": false,
            "async": false,
            "aggregation": "explicit_bucket"
          }
        }
      ]
    }
  ],
  "attributes_definitions": {
    "tables": [
      {
        "id": "semconv_defined_attributes",
        "title": "SemConv defined attributes",
        "attributes": [
          {
            "attribute": "db.system.name",
            "type": "string",
            "description": "Always set to `redis`",
            "examples": "redis",
            "requirement_level": "required"
          },
          {
            "attribute": "db.operation.name",
            "type": "string",
            "description": "The name of the operation being executed.",
            "examples": "GET; SET; HGETALL",
            "requirement_level": "required"
          },
          {
            "attribute": "db.namespace",
            "type": "string",
            "description": "The name of the database namespace. For Redis, this is the database number.",
            "examples": "0; 1; 2",
            "requirement_level": "recommended"
          },
          {
            "attribute": "db.response.status_code",
            "type": "string",
            "description": "The Redis error prefix.",
            "examples": "OK; WRONGTYPE",
            "requirement_level": "conditionally_required",
            "requirement_condition": "if the operation has failed and the status code is available"
          },
          {
            "attribute": "error.type",
            "type": "string",
            "description": "Class of error the operation ended with",
            "examples": "java.net.UnknownHostException, server_certificate_invalid, ClusterCrossSlotError",
            "requirement_level": "conditionally_required",
            "requirement_condition": "if and only if the operation has failed"
          },
          {
            "attribute": "db.operation.batch.size",
            "type": "int",
            "description": "The number of queries included in a batch operation.",
            "examples": "2; 3; 4",
            "requirement_level": "conditionally_required",
            "requirement_condition": "the operation is a pipeline or a transaction"
          },
          {
            "attribute": "db.stored_procedure.name",
            "type": "string",
            "description": "The name or sha1 digest of a Lua script in the database.",
            "examples": "GetCustomer",
            "requirement_level": "recommended",
            "requirement_condition": "if operation applies to a specific Lua script"
          },
          {
            "attribute": "network.peer.address",
            "type": "string",
            "description": "Peer address of the database node where the operation was performed.",
            "examples": "10.1.2.80; /tmp/my.sock",
            "requirement_level": "recommended"
          },
          {
            "attribute": "network.peer.port",
            "type": "int",
            "description": "Peer port number of the network connection.",
            "examples": "65123",
            "requirement_level": "recommended",
            "requirement_condition": "if and only if network.peer.address is set"
          },
          {
            "attribute": "server.address",
            "type": "string",
            "description": "Name of the database host.",
            "examples": "example.com; 10.1.2.80; /tmp/my.sock; redis-13206.aws-cluster-71165.cto.redislabs.com",
            "requirement_level": "recommended"
          },
          {
            "attribute": "server.port",
            "type": "int",
            "description": "Server port number.",
            "examples": "80; 8080; 443",
            "requirement_level": "conditionally_required",
            "requirement_condition": "using a port other than the default port for this DBMS and if server.address is set"
          },
          {
            "attribute": "db.client.connection.pool.name",
            "type": "string",
            "description": "The name of the connection pool.",
            "examples": "10.1.2.8/0; mypool",
            "requirement_level": "required"
          },
          {
            "attribute": "db.client.connection.state",
            "type": "string",
            "description": "The state of a connection in the pool. Possible values: idle or used",
            "examples": "idle; used",
            "requirement_level": "required"
          },
          {
            "attribute": "db.client.geofailover.fail_from",
            "type": "string",
            "description": "FQDN of database from which failover happened.",
            "examples": "{ip}:{port}/{weight}",
            "requirement_level": "required"
          },
          {
            "attribute": "db.client.geofailover.fail_to",
            "type": "string",
            "description": "FQDN of database to which failover happened.",
            "examples": "{ip}:{port}/{weight}",
            "requirement_level": "required"
          },
          {
            "attribute": "db.client.geofailover.reason",
            "type": "string",
            "description": "Reason for failover to happen.",
            "examples": "automatic; manual",
            "requirement_level": "required",
            "requirement_condition": "for transactions and pipelined calls"
          }
        ]
      },
      {
        "id": "redis_defined_attributes",
        "title": "Redis defined attributes",
        "attributes": [
          {
            "attribute": "redis.client.library",
            "type": "string",
            "description": "The redis client library reporting the metrics in format: <library_name>:<version>",
            "examples": "redis-py:v8.0.0b1; go-redis:v9.0.0",
            "requirement_level": "required"
          },
          {
            "attribute": "redis.client.operation.retry_attempts",
            "type": "int",
            "description": "Shows how many times the command has been retried.",
            "examples": "0; 1; 2",
            "requirement_level": "required"
          },
          {
            "attribute": "redis.client.errors.internal",
            "type": "bool",
            "description": "Specifies whether the error has been handled internally or surfaced to the user.",
            "examples": "true; false",
            "requirement_level": "required",
            "requirement_condition": "for errors"
          },
          {
            "attribute": "redis.client.errors.category",
            "type": "string",
            "description": "Error category, to facilitate grouping and filtering of errors.",
            "examples": "network (transport/DNS/socket issues); tls (security/TLS errors); auth (authentication/authorization); server (Redis server errors including cluster errors); other (uncategorized errors)",
            "requirement_level": "required",
            "requirement_condition": "for errors"
          },
          {
            "attribute": "redis.client.connection.close.reason",
            "type": "string",
            "description": "Reason why the connection was closed. Must be one of: application_close (app/client explicitly closed); pool_eviction_idle (idle timeout / min-idle policy); server_close (server initiated FIN/RST/hangup); error (the error itself is shown in error.type); healthcheck_failed (failed ping/heartbeat)",
            "examples": "application_close; pool_eviction_idle; server_close; error; healthcheck_failed",
            "requirement_level": "required"
          },
          {
            "attribute": "redis.client.connection.notification",
            "type": "string",
            "description": "Server-side maintenance notifications containing the message type.",
            "examples": "MOVING; MIGRATING",
            "requirement_level": "required"
          },
          {
            "attribute": "redis.client.connection.pubsub",
            "type": "bool",
            "description": "Specifies if the connection is dedicated to a pubsub subscription. Default is False",
            "examples": "true; false",
            "requirement_level": "required"
          },
          {
            "attribute": "redis.client.consumer_name",
            "type": "string",
            "description": "Name of the stream consumer",
            "examples": "consumer1",
            "requirement_level": "optional"
          },
          {
            "attribute": "redis.client.csc.reason",
            "type": "string",
            "description": "The reason why an item was evicted from the client-side cache. Must be one of: full (cache size limit reached); invalidation (received server invalidation message); ttl (local expiration)",
            "examples": "full; invalidation",
            "requirement_level": "required"
          },
          {
            "attribute": "redis.client.csc.result",
            "type": "string",
            "description": "Result of client-side cache lookup. Must be one of: hit (served from local cache); miss (fetched from server)",
            "examples": "hit; miss",
            "requirement_level": "required"
          },
          {
            "attribute": "redis.client.pubsub.channel",
            "type": "string",
            "description": "Name of the pub/sub channel",
            "examples": "channel1",
            "requirement_level": "conditionally_required",
            "requirement_condition": "if the hide_pubsub_channel_names SDK config is disabled"
          },
          {
            "attribute": "redis.client.pubsub.message.direction",
            "type": "string",
            "description": "Determines whether a processed message is sent or received. Must be one of: out (published messages);in(received messages)",
            "examples": "out; in",
            "requirement_level": "required"
          },
          {
            "attribute": "redis.client.pubsub.sharded",
            "type": "bool",
            "description": "Specifies it the message was sent/received on a sharded pubsub connection",
            "examples": "true; false",
            "requirement_level": "optional"
          },
          {
            "attribute": "redis.client.stream.consumer_group",
            "type": "string",
            "description": "Name of the stream consumer group",
            "examples": "consumer_group1",
            "requirement_level": "optional"
          },
          {
            "attribute": "redis.client.stream.name",
            "type": "string",
            "description": "Name of the Redis stream",
            "examples": "stream1",
            "requirement_level": "conditionally_required",
            "requirement_condition": "if the hide_stream_names SDK config is disabled"
          }
        ]
      }
    ],
    "attribute_index": {
      "db.operation.batch.size": {
        "attribute": "db.operation.batch.size",
        "type": "int",
        "description": "The number of queries included in a batch operation.",
        "examples": "2; 3; 4",
        "requirement_level": "conditionally_required",
        "requirement_condition": "the operation is a pipeline or a transaction",
        "definition_source_table": "semconv_defined_attributes"
      },
      "db.stored_procedure.name": {
        "attribute": "db.stored_procedure.name",
        "type": "string",
        "description": "The name or sha1 digest of a Lua script in the database.",
        "examples": "GetCustomer",
        "requirement_level": "recommended",
        "requirement_condition": "if operation applies to a specific Lua script",
        "definition_source_table": "semconv_defined_attributes"
      },
      "network.peer.address": {
        "attribute": "network.peer.address",
        "type": "string",
        "description": "Peer address of the database node where the operation was performed.",
        "examples": "10.1.2.80; /tmp/my.sock",
        "requirement_level": "recommended",
        "definition_source_table": "semconv_defined_attributes"
      },
      "network.peer.port": {
        "attribute": "network.peer.port",
        "type": "int",
        "description": "Peer port number of the network connection.",
        "examples": "65123",
        "requirement_level": "recommended",
        "requirement_condition": "if and only if network.peer.address is set",
        "definition_source_table": "semconv_defined_attributes"
      },
      "server.address": {
        "attribute": "server.address",
        "type": "string",
        "description": "Name of the database host.",
        "examples": "example.com; 10.1.2.80; /tmp/my.sock; redis-13206.aws-cluster-71165.cto.redislabs.com",
        "requirement_level": "recommended",
        "definition_source_table": "semconv_defined_attributes"
      },
      "server.port": {
        "attribute": "server.port",
        "type": "int",
        "description": "Server port number.",
        "examples": "80; 8080; 443",
        "requirement_level": "conditionally_required",
        "requirement_condition": "using a port other than the default port for this DBMS and if server.address is set",
        "definition_source_table": "semconv_defined_attributes"
      },
      "db.client.connection.pool.name": {
        "attribute": "db.client.connection.pool.name",
        "type": "string",
        "description": "The name of the connection pool.",
        "examples": "10.1.2.8/0; mypool",
        "requirement_level": "required",
        "definition_source_table": "semconv_defined_attributes"
      },
      "db.client.connection.state": {
        "attribute": "db.client.connection.state",
        "type": "string",
        "description": "The state of a connection in the pool. Possible values: idle or used",
        "examples": "idle; used",
        "requirement_level": "required",
        "definition_source_table": "semconv_defined_attributes"
      },
      "db.client.geofailover.fail_from": {
        "attribute": "db.client.geofailover.fail_from",
        "type": "string",
        "description": "FQDN of database from which failover happened.",
        "examples": "{ip}:{port}/{weight}",
        "requirement_level": "required",
        "definition_source_table": "semconv_defined_attributes"
      },
      "db.client.geofailover.fail_to": {
        "attribute": "db.client.geofailover.fail_to",
        "type": "string",
        "description": "FQDN of database to which failover happened.",
        "examples": "{ip}:{port}/{weight}",
        "requirement_level": "required",
        "definition_source_table": "semconv_defined_attributes"
      },
      "db.client.geofailover.reason": {
        "attribute": "db.client.geofailover.reason",
        "type": "string",
        "description": "Reason for failover to happen",
        "examples": "automatic; manual",
        "requirement_level": "required",
        "requirement_condition": "for transactions and pipelined calls",
        "definition_source_table": "semconv_defined_attributes"
      },
      "redis.client.library": {
        "attribute": "redis.client.library",
        "type": "string",
        "description": "The redis client library reporting the metrics in format: <library_name>:<version>",
        "examples": "redis-py:v8.0.0b1; go-redis:v9.0.0",
        "requirement_level": "required",
        "definition_source_table": "redis_defined_attributes"
      },
      "redis.client.operation.retry_attempts": {
        "attribute": "redis.client.operation.retry_attempts",
        "type": "int",
        "description": "Shows how many times the command has been retried.",
        "examples": "0; 1; 2",
        "requirement_level": "required",
        "definition_source_table": "redis_defined_attributes"
      },
      "redis.client.errors.internal": {
        "attribute": "redis.client.errors.internal",
        "type": "bool",
        "description": "Specifies whether the error has been handled internally or surfaced to the user.",
        "examples": "true; false",
        "requirement_level": "required",
        "requirement_condition": "for errors",
        "definition_source_table": "redis_defined_attributes"
      },
      "redis.client.errors.category": {
        "attribute": "redis.client.errors.category",
        "type": "string",
        "description": "Error category, to facilitate grouping and filtering of errors.",
        "examples": "network (transport/DNS/socket issues); tls (security/TLS errors); auth (authentication/authorization); server (Redis server errors including cluster errors); other (uncategorized errors)",
        "requirement_level": "required",
        "requirement_condition": "for errors",
        "definition_source_table": "redis_defined_attributes"
      },
      "db.system.name": {
        "attribute": "db.system.name",
        "type": "string",
        "description": "Always set to `redis`",
        "examples": "redis",
        "requirement_level": "required",
        "definition_source_table": "semconv_defined_attributes"
      },
      "db.operation.name": {
        "attribute": "db.operation.name",
        "type": "string",
        "description": "The name of the operation being executed.",
        "examples": "GET; SET; HGETALL",
        "requirement_level": "required",
        "definition_source_table": "semconv_defined_attributes"
      },
      "db.namespace": {
        "attribute": "db.namespace",
        "type": "string",
        "description": "The name of the database namespace. For Redis, this is the database number.",
        "examples": "0; 1; 2",
        "requirement_level": "recommended",
        "definition_source_table": "semconv_defined_attributes"
      },
      "db.response.status_code": {
        "attribute": "db.response.status_code",
        "type": "string",
        "description": "The Redis error prefix.",
        "examples": "OK; WRONGTYPE",
        "requirement_level": "conditionally_required",
        "requirement_condition": "if the operation has failed and the status code is available",
        "definition_source_table": "semconv_defined_attributes"
      },
      "error.type": {
        "attribute": "error.type",
        "type": "string",
        "description": "Class of error the operation ended with",
        "examples": "java.net.UnknownHostException, server_certificate_invalid, ClusterCrossSlotError",
        "requirement_level": "conditionally_required",
        "requirement_condition": "if and only if the operation has failed",
        "definition_source_table": "semconv_defined_attributes"
      },
      "redis.client.connection.close.reason": {
        "attribute": "redis.client.connection.close.reason",
        "type": "string",
        "description": "Reason why the connection was closed. Must be one of: application_close (app/client explicitly closed); pool_eviction_idle (idle timeout / min-idle policy); server_close (server initiated FIN/RST/hangup); error (the error itself is shown in error.type); healthcheck_failed (failed ping/heartbeat)",
        "examples": "application_close; pool_eviction_idle; server_close; error; healthcheck_failed",
        "requirement_level": "required",
        "definition_source_table": "redis_defined_attributes"
      },
      "redis.client.connection.notification": {
        "attribute": "redis.client.connection.notification",
        "type": "string",
        "description": "Server-side maintenance notifications containing the message type.",
        "examples": "MOVING; MIGRATING",
        "requirement_level": "required",
        "definition_source_table": "redis_defined_attributes"
      },
      "redis.client.connection.pubsub": {
        "attribute": "redis.client.connection.pubsub",
        "type": "bool",
        "description": "Specifies if the connection is dedicated to a pubsub subscription. Default is False",
        "examples": "true; false",
        "requirement_level": "required",
        "definition_source_table": "redis_defined_attributes"
      },
      "redis.client.consumer_name": {
        "attribute": "redis.client.consumer_name",
        "type": "string",
        "description": "Name of the stream consumer",
        "examples": "consumer1",
        "requirement_level": "optional",
        "definition_source_table": "redis_defined_attributes"
      },
      "redis.client.csc.reason": {
        "attribute": "redis.client.csc.reason",
        "type": "string",
        "description": "The reason why an item was evicted from the client-side cache. Must be one of: full (cache size limit reached); invalidation (received server invalidation message); ttl (local expiration)",
        "examples": "full; invalidation",
        "requirement_level": "required",
        "definition_source_table": "redis_defined_attributes"
      },
      "redis.client.csc.result": {
        "attribute": "redis.client.csc.result",
        "type": "string",
        "description": "Result of client-side cache lookup. Must be one of: hit (served from local cache); miss (fetched from server)",
        "examples": "hit; miss",
        "requirement_level": "required",
        "definition_source_table": "redis_defined_attributes"
      },
      "redis.client.pubsub.channel": {
        "attribute": "redis.client.pubsub.channel",
        "type": "string",
        "description": "Name of the pub/sub channel",
        "examples": "channel1",
        "requirement_level": "conditionally_required",
        "requirement_condition": "if the hide_pubsub_channel_names SDK config is disabled",
        "definition_source_table": "redis_defined_attributes"
      },
      "redis.client.pubsub.message.direction": {
        "attribute": "redis.client.pubsub.message.direction",
        "type": "string",
        "description": "Determines whether a processed message is sent or received. Must be one of: out (published messages);in(received messages)",
        "examples": "out; in",
        "requirement_level": "required",
        "definition_source_table": "redis_defined_attributes"
      },
      "redis.client.pubsub.sharded": {
        "attribute": "redis.client.pubsub.sharded",
        "type": "bool",
        "description": "Specifies it the message was sent/received on a sharded pubsub connection",
        "examples": "true; false",
        "requirement_level": "optional",
        "definition_source_table": "redis_defined_attributes"
      },
      "redis.client.stream.consumer_group": {
        "attribute": "redis.client.stream.consumer_group",
        "type": "string",
        "description": "Name of the stream consumer group",
        "examples": "consumer_group1",
        "requirement_level": "optional",
        "definition_source_table": "redis_defined_attributes"
      },
      "redis.client.stream.name": {
        "attribute": "redis.client.stream.name",
        "type": "string",
        "description": "Name of the Redis stream",
        "examples": "stream1",
        "requirement_level": "conditionally_required",
        "requirement_condition": "if the hide_stream_names SDK config is disabled",
        "definition_source_table": "redis_defined_attributes"
      }
    }
  }
}
```
