<!-- 원문: https://redis.io/docs/latest/develop/clients/sch/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 스마트 클라이언트 핸드오프

Redis 서버 유지 관리 중에 중단을 피하는 방법을 알아봅니다.

*스마트 클라이언트 핸드오프(Smart client handoffs, SCH)*는 Redis Cloud와 Redis Software 서버의 기능으로, 계획된 서버 유지 관리가 발생하기 직전에 서버가 클라이언트에 능동적으로 알릴 수 있게 해 줍니다. 이를 통해 클라이언트는 서비스가 크게 중단되지 않으면서 다시 연결하거나 적절하게 대응할 수 있습니다.

SCH는 주로 서버 소프트웨어나 하드웨어를 업그레이드해야 할 때 유용합니다. 유지 관리 기간 동안 클라이언트가 서비스 중단을 피하도록 돕는 두 가지 주요 기능을 제공합니다.

- **완화된 타임아웃**: 업그레이드는 서버의 전반적인 성능에 영향을 주는 경향이 있습니다.
    업그레이드를 미리 알리면 클라이언트는 이를 고려하여 명령 타임아웃을 조정하고 명령을 너무 빨리 중단하지 않을 수 있습니다.
- **사전 핸드오프**: 업그레이드에는 Redis 샤드를 새 노드로 마이그레이션하는 작업도 포함되며, 이로 인해 클라이언트와 기존 노드의 연결이 끊어질 수밖에 없습니다. 하지만 연결 끊김에 대한 사전 경고가 있으면 클라이언트는 명령을 버퍼링하고, 새 노드에 연결한 다음, 명령을 하나도 중단하지 않고 버퍼링된 명령을 재개할 수 있습니다. 결과적으로 사용자는 서비스 중단을 경험하지 않습니다. 새 엔드포인트에 대한 이러한 투명한 재연결을 *사전 핸드오프*라고 합니다.

!!! note "참고"

    SCH는 블로킹 연결에서 동작하지 않습니다.
    여기에는 [`BLPOP`](https://redis.io/docs/latest/commands/blpop/) 같은 블로킹 작업에 사용하는 연결과 [Pub/Sub](../pubsub/index.md) 구독이 포함됩니다.
    모든 논블로킹 작업은 SCH와 함께 안전하게 사용할 수 있습니다.

## Redis 클라이언트 라이브러리의 SCH 지원

SCH의 요구 사항인 [RESP3](../reference/protocol-spec.md#resp-versions) 프로토콜을 선택하면 연결 중에 클라이언트 측에서 SCH가 자동으로 활성화됩니다. 하지만 유지 관리 중에 사용할 타임아웃과 같은 일부 매개변수를 구성할 수 있습니다.

다음 표에는 SCH를 지원하는 Redis 클라이언트 라이브러리와, 표준 라우팅 및 [OSS 클러스터 API](https://redis.io/docs/latest/operate/rs/databases/configure/oss-cluster-api/) 연결에 대한 지원이 추가된 버전이 나열되어 있습니다.
표준 라우팅은 OSS 클러스터 API를 사용하지 않는 모든 연결을 포함합니다.

| 클라이언트 | 표준 라우팅 | OSS 클러스터 API |
| :-- | :-- | :-- |
| [redis-py](redis-py/connect.md#connect-using-smart-client-handoffs-sch) | v7.0.0 | v7.2.0 |
| [node-redis](https://redis.io/docs/latest/develop/clients/nodejs/connect/#connect-using-smart-client-handoffs-sch) | v5.9.0 | v5.11.0 |
| [ioredis](https://redis.io/docs/latest/develop/clients/ioredis/connect/#connect-using-smart-client-handoffs-sch) | v6.1.0 | - |
| [Lettuce](https://redis.io/docs/latest/develop/clients/lettuce/connect/#connect-using-smart-client-handoffs-sch) | v7.0.0 | - |
| [Jedis](https://redis.io/docs/latest/develop/clients/jedis/connect/#connect-using-smart-client-handoffs-sch) | v8.1.0 | v8.1.0 |
| [go-redis](https://redis.io/docs/latest/develop/clients/go/connect/#connect-using-smart-client-handoffs-sch) | v9.16.0 | v9.18.0 |
| [StackExchange.Redis](https://redis.io/docs/latest/develop/clients/dotnet/connect/#connect-using-smart-client-handoffs-sch) | v3.3.0 | v3.3.0 |

!!! note "참고"

    현재 클라이언트가 [클라이언트 측 지리적 장애 조치](failover.md)를 사용하도록 구성되어 있으면 SCH가 비활성화됩니다.
    두 기능의 통합은 향후 릴리스에 계획되어 있습니다.

## Redis 서버 제품의 SCH 지원

### Redis Cloud

SCH는 Redis Cloud에서 기본적으로 활성화되어 있습니다. 지원 수준은 데이터베이스에 연결하는 방법과 표준 라우팅을 사용하는지 [OSS 클러스터 API](https://redis.io/docs/latest/operate/rs/databases/configure/oss-cluster-api/)를 사용하는지에 따라 다릅니다.

| 연결 방법 | 표준 라우팅 | OSS 클러스터 API |
| :-- | :-- | :-- |
| [AWS PrivateLink](https://redis.io/docs/latest/operate/rc/security/aws-privatelink/) | 완화된 타임아웃과 사전 핸드오프 | 완화된 타임아웃만 |
| [Google Cloud Private Service Connect](https://redis.io/docs/latest/operate/rc/security/private-service-connect/) | 완화된 타임아웃만 | 사용할 수 없음 |
| 다른 모든 연결 방법 | 완화된 타임아웃과 사전 핸드오프 | 완화된 타임아웃과 사전 핸드오프 |

"완화된 타임아웃만"은 데이터베이스 버전 업그레이드 중에 완화된 타임아웃의 이점은 여전히 얻을 수 있지만, 연결이 사전 핸드오프를 지원하지 않는다는 의미입니다. Private Service Connect는 OSS 클러스터 API를 지원하지 않습니다.

### Redis Software

자체 관리형 Redis Software 서버에서는 [v1/cluster](https://redis.io/docs/latest/operate/rs/references/rest-api/requests/cluster/) REST API 요청을 사용하여 SCH를 명시적으로 활성화해야 합니다. 아래의 두 옵션은 모두 기본값이 `false`입니다. 각 옵션은 라우팅 설정이 다른 데이터베이스에 적용되므로, 데이터베이스에 맞는 옵션(또는 둘 다)을 설정하세요.

| 옵션 | 적용 대상 |
| :-- | :-- |
| `client_maint_notifications` | 표준 라우팅을 사용하는 데이터베이스 |
| `oss_cluster_client_maint_notifications` | [OSS 클러스터 API](https://redis.io/docs/latest/operate/rs/databases/configure/oss-cluster-api/)를 사용하는 데이터베이스 |

데이터베이스는 라우팅 설정에 맞는 옵션만 확인합니다. 예를 들어 OSS 클러스터 API가 활성화된 데이터베이스는 `client_maint_notifications`를 무시합니다.

아래 예제는 [`curl`](https://curl.se/) 명령줄 유틸리티를 사용하여 두 옵션을 모두 `true`로 설정하는 방법을 보여 줍니다.

```bash
curl -k -X PUT -H "accept: application/json" \
    -H "content-type: application/json" \
    -u "test@redis.com:test123" \
    -d '{ "client_maint_notifications": true, "oss_cluster_client_maint_notifications": true }' \
    https://localhost:9443/v1/cluster
```

Redis Software는 데이터베이스 버전 업그레이드 중에 명령 실패를 피하기 위해 완화된 타임아웃을 사용합니다. SCH는 Redis Software의 경우 v8.0.2부터, OSS Cloud와 OSS 클러스터 API의 경우 v8.0.16부터 지원됩니다.

사전 핸드오프의 지원 정도는 아래 표에 자세히 나와 있는 것처럼 사용하는 구체적인 업그레이드 방법에 따라 다릅니다.

| 업그레이드 방법 | SCH 지원 | 예상 동작 |
| --- | --- | --- |
| [롤링 업그레이드](https://redis.io/docs/latest/operate/rs/installing-upgrading/upgrading/upgrade-cluster/#rolling-upgrade) | 전체 | 새 노드가 추가되고 이전 노드가 순차적으로 제거됩니다. SCH 사전 핸드오프와 완화된 타임아웃은 업그레이드 중의 중단을 크게 줄여 줍니다. |
| [현재 위치 업그레이드](https://redis.io/docs/latest/operate/rs/installing-upgrading/upgrading/upgrade-cluster/#in-place-upgrade) | 부분 | 완화된 타임아웃이 오류를 줄여 주지만 사전 핸드오프는 없습니다. 업그레이드 중에 프로세스가 교체될 때 연결 끊김이 발생하므로, 클라이언트는 자동 재연결에 의존해야 하며 이로 인해 서비스가 잠시 중단됩니다. |
| [유지 관리 모드](https://redis.io/docs/latest/operate/rs/clusters/maintenance-mode/) | 전체 | 하드웨어 또는 OS 패치 작업 중에 SCH가 완전히 지원됩니다. 사전 핸드오프와 완화된 타임아웃이 애플리케이션에 미치는 영향을 최소화합니다. |

### Kubernetes용 Redis Enterprise

SCH는 애플리케이션과 클러스터가 같은 Kubernetes 파드 네트워크 안에서 실행될 때 [Kubernetes용 Redis Software](https://redis.io/docs/latest/operate/kubernetes/)에서 지원됩니다. RedisEnterpriseCluster(REC) 사용자 지정 리소스의 `clientMaintenanceNotifications` 필드로 활성화합니다. 지침은 [스마트 클라이언트 핸드오프(SCH) 활성화하기](https://redis.io/docs/latest/operate/kubernetes/networking/smart-client-handoffs/)를 참고하세요.

### Redis Open Source

SCH는 현재 [Redis Open Source](../../operate/oss_and_stack/index.md)에서 지원되지 않습니다.
