<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/set-up/configure-high-availability/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 고가용성 설정하기

Grafana 경보는 경보 규칙의 평가와 알림 전달을 분리하는 Prometheus 모델을 사용합니다. 이 모델에서 경보 규칙의 평가는 경보 생성기에서, 알림 전달은 경보 수신기에서 수행됩니다. Grafana 경보에서 경보 생성기는 Scheduler이고 수신기는 Alertmanager입니다.

[그림: 고가용성](https://grafana.com/static/img/docs/alerting/unified/high-availability-ua.png)

여러 Grafana 인스턴스를 실행하면 기본적으로 모든 경보 규칙이 모든 인스턴스에서 평가됩니다. 경보 규칙의 평가가 실행 중인 Grafana 인스턴스 수만큼 중복된다고 생각하면 됩니다. Grafana 경보는 이런 방식으로 Grafana 인스턴스가 하나 이상 작동하는 한 경보 규칙이 계속 평가되고 경보 알림이 계속 전송되도록 보장합니다.

이러한 중복을 줄이려면 하나의 인스턴스만 경보 규칙을 평가하도록 [단일 노드 평가 모드](#single-node-evaluation-mode)를 활성화할 수 있습니다.

이 중복은 상태 기록에서 확인할 수 있으며 [고가용성 구성을 확인](#verify-your-high-availability-setup)하는 좋은 방법입니다.

경보 생성기는 모든 인스턴스에서 모든 경보 규칙을 평가하지만, 경보 수신기는 중복 알림을 피하기 위해 최선을 다합니다. Alertmanager는 중복 알림 전송을 방지하기 위해 가십 프로토콜을 사용하여 서로 정보를 공유합니다.

Alertmanager는 일관성보다 가용성을 선택하므로 때때로 중복되거나 순서가 맞지 않는 알림이 발생할 수 있습니다. 알림이 없는 것보다 중복되거나 순서가 맞지 않는 알림이 더 낫다는 입장을 취합니다.

Alertmanager는 사일런스도 가십으로 공유하므로, 한 Grafana 인스턴스에서 만든 사일런스는 다른 모든 Grafana 인스턴스로 복제됩니다. 알림과 사일런스는 모두 주기적으로, 그리고 정상 종료 중에 데이터베이스에 저장됩니다.

## Memberlist를 사용하여 경보 고가용성 활성화하기

**시작하기 전에**

알림과 사일런스의 가십은 TCP와 UDP 포트 `9094`를 모두 사용하므로 각 Grafana 인스턴스가 이 포트에서 들어오는 연결을 받을 수 있는지 확인하세요.

**고가용성 지원을 활성화하려면:**

1. 사용자 지정 설정 파일($WORKING_DIR/conf/custom.ini)에서 `[unified_alerting]` 섹션으로 이동합니다.
1. `[ha_peers]`를 클러스터에 있는 각 Grafana 인스턴스의 호스트 목록(host:port 형식)으로 설정합니다. 예: `ha_peers=10.0.0.5:9094,10.0.0.6:9094,10.0.0.7:9094`.
    `ha_peers` 섹션에 Grafana 인스턴스가 하나(1) 이상 추가되어 있어야 합니다.
1. `[ha_listen_address]`를 `host:port` 형식의 인스턴스 IP 주소(Kubernetes를 사용하는 경우 [파드의](https://kubernetes.io/docs/concepts/workloads/pods/) IP)로 설정합니다.
    기본적으로 모든 인터페이스(`0.0.0.0`)에서 수신 대기하도록 설정되어 있습니다.
1. `[ha_advertise_address]`를 "host:port" 형식의 인스턴스 호스트 이름이나 IP 주소로 설정합니다. Docker Swarm이나 Kubernetes 서비스처럼 인스턴스가 NAT(네트워크 주소 변환) 뒤에 있어 외부 주소와 내부 주소가 다른 경우 이 설정을 사용하세요. 이 주소는 다른 클러스터 인스턴스가 해당 인스턴스와 통신하는 데 도움이 됩니다. 이 설정은 선택 사항입니다.
1. custom.ini의 `[unified_alerting]` 섹션에서 `[ha_peer_timeout]`을 설정하여 인스턴스가 Alertmanager를 통해 알림을 보내기를 기다리는 시간을 지정합니다. 기본값은 15s이지만, Grafana 서버가 서로 다른 지리적 리전에 있거나 서버 간 네트워크 지연 시간이 길면 늘어날 수 있습니다.

데모는 이 [Docker Compose 사용 예제](https://github.com/grafana/alerting-ha-docker-examples/tree/main/memberlist)를 참고하세요.

## Redis를 사용하여 경보 고가용성 활성화하기

Memberlist의 대안으로 Redis를 설정하여 고가용성을 활성화할 수 있습니다. Redis 독립형, Redis Cluster, Redis Sentinel 모드가 지원됩니다.

!!! note

    고가용성에는 Memberlist가 권장되는 옵션입니다. TCP나 UDP 포트가 차단된 경우처럼 Grafana 서버 간 직접 통신이 불가능한 환경에서만 Redis를 사용하세요.

1. pub/sub을 지원하는 Redis 서버가 있는지 확인합니다. Redis 클러스터 앞에 프록시를 사용하는 경우 프록시가 pub/sub을 지원하는지 확인하세요.
1. 사용자 지정 설정 파일($WORKING_DIR/conf/custom.ini)에서 `[unified_alerting]` 섹션으로 이동합니다.
1. `ha_redis_address`를 Grafana가 연결할 Redis 서버의 주소로 설정합니다. Redis 독립형을 사용하는 경우 단일 Redis 주소, Redis Cluster나 Sentinel을 사용하는 경우 쉼표로 구분된 주소 목록일 수 있습니다.
1. 선택 사항: Redis Cluster를 사용하는 경우 `ha_redis_cluster_mode_enabled`를 `true`로 설정합니다.
1. 선택 사항: Redis Sentinel을 사용하는 경우 `ha_redis_sentinel_mode_enabled`를 `true`로 설정합니다. 또한 `ha_redis_sentinel_master_name`을 Redis Sentinel 마스터 이름으로 설정합니다.
1. 선택 사항: Redis 서버에서 인증이 활성화된 경우 `ha_redis_username`과 `ha_redis_password`를 사용하여 사용자 이름과 비밀번호를 설정합니다.
1. 선택 사항: Redis Sentinel에서 인증이 활성화된 경우 `ha_redis_sentinel_username`과 `ha_redis_sentinel_password`를 사용하여 사용자 이름과 비밀번호를 설정합니다.
1. 선택 사항: Redis 서버를 여러 Grafana 인스턴스와 공유하려는 경우 `ha_redis_prefix`를 고유한 값으로 설정합니다.
1. 선택 사항: 전송 계층 보안(TLS)으로 Grafana와 Redis 간 통신을 보호하려면 `ha_redis_tls_enabled`를 `true`로 설정하고 해당하는 `ha_redis_tls_*` 필드를 설정합니다.
1. `[ha_advertise_address]`를 `ha_advertise_address = "${POD_IP}:9094"`로 설정합니다. 인스턴스에 기본 라우트가 있는 RFC 6890에 속하는 IP 주소가 없는 경우 필요합니다.

데모는 이 [Docker Compose 사용 예제](https://github.com/grafana/alerting-ha-docker-examples/tree/main/redis)를 참고하세요.

## Kubernetes를 사용하여 경보 고가용성 활성화하기

1. 컨테이너 정의를 통해 [환경 변수로](https://kubernetes.io/docs/tasks/inject-data-application/environment-variable-expose-pod-information/) 파드 IP를 노출할 수 있습니다.

    ```yaml
    env:
      - name: POD_IP
        valueFrom:
          fieldRef:
            fieldPath: status.podIP
    ```

1. Grafana 디플로이먼트에 포트 9094를 추가합니다.

    ```yaml
    ports:
      - name: grafana
        containerPort: 3000
        protocol: TCP
      - name: gossip-tcp
        containerPort: 9094
        protocol: TCP
      - name: gossip-udp
        containerPort: 9094
        protocol: UDP
    ```

1. Grafana 디플로이먼트에 환경 변수를 추가합니다.

    ```yaml
    env:
      - name: POD_IP
        valueFrom:
          fieldRef:
            fieldPath: status.podIP
    ```

1. `ha_peers`에 필요한 것은 서비스 IP가 아닌 파드 IP이므로, 파드 IP를 반환하는 헤드리스 서비스를 만듭니다.

    ```yaml
    apiVersion: v1
    kind: Service
    metadata:
      name: grafana-alerting
      namespace: grafana
      labels:
        app.kubernetes.io/name: grafana-alerting
        app.kubernetes.io/part-of: grafana
    spec:
      type: ClusterIP
      clusterIP: 'None'
      ports:
        - port: 9094
      selector:
        app: grafana
    ```

1. grafana 디플로이먼트에 셀렉터와 일치하는 레이블(예: `app:grafana`)이 있는지 확인합니다.

1. grafana.ini에 다음을 추가합니다.

    ```bash
    [unified_alerting]
    enabled = true
    ha_listen_address = "${POD_IP}:9094"
    ha_peers = "grafana-alerting.grafana:9094"
    ha_advertise_address = "${POD_IP}:9094"
    ha_peer_timeout = 15s
    ha_reconnect_timeout = 2m
    ```

## 단일 노드 평가 모드

기본적으로 고가용성 클러스터의 모든 Grafana 인스턴스는 모든 경보 규칙을 평가합니다. 즉, 데이터 소스의 쿼리 부하가 Grafana 인스턴스 수만큼 배가됩니다. 단일 노드 평가 모드는 이를 변경하여 하나의 인스턴스만 경보 규칙을 평가하게 하므로 쿼리 부하가 N배에서 1배로 줄어듭니다.

**단일 노드 평가 모드를 활성화하려면** `[unified_alerting]` 섹션에 다음을 추가합니다.

```ini
[unified_alerting]
ha_single_node_evaluation = true
```

이 설정을 사용하려면 고가용성 클러스터링(Memberlist 또는 Redis)이 설정되어 있어야 합니다.

### 작동 방식

Grafana 클러스터는 모든 경보 규칙의 평가를 담당하는 기본(primary) 인스턴스를 자동으로 선택합니다. 다른 인스턴스는 평가를 완전히 건너뜁니다.

- **경보 브로드캐스트:** 기본 인스턴스는 클러스터 통신 채널을 통해 발생한 경보를 다른 모든 인스턴스로 브로드캐스트합니다. 이렇게 하면 모든 인스턴스의 내장 Alertmanager가 현재 경보를 갖게 되며, 이는 장애 복구와 Alertmanager API가 모든 인스턴스에서 올바른 데이터를 반환하는 데 필요합니다.
- **자동 장애 복구:** 기본 인스턴스를 사용할 수 없게 되면 클러스터가 위치를 다시 할당하고 새 인스턴스가 평가를 담당합니다. 장애 복구 중에는 평가에 짧은 공백이 있습니다. 기존 경보 상태는 데이터베이스에 남아 있습니다.

### 절충 사항

| 기본 HA(모든 인스턴스가 평가) | 단일 노드 평가 모드 |
| ------------------------------------------- | -------------------------------------------- |
| 모든 노드에서 중복 평가 | 하나의 노드만 평가 |
| 데이터 소스의 쿼리 부하가 더 높음(N배) | 쿼리 부하 감소(1배) |
| 인스턴스 장애 시 평가 공백 없음 | 장애 복구 중 짧은 평가 공백 |

### 단일 노드 평가 모드 모니터링하기

다음 메트릭을 모니터링하여 단일 노드 평가 모드가 올바르게 작동하는지 확인할 수 있습니다.

| 메트릭 | 설명 |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| `grafana_alertmanager_peer_position` | 클러스터에서 각 인스턴스의 위치. 위치 0에 있는 인스턴스가 기본 인스턴스이며 모든 경보 규칙을 평가합니다. |
| `grafana_alerting_alerts_received_total` | 각 인스턴스가 받은 경보의 총수. 기본이 아닌 인스턴스는 클러스터 브로드캐스트 채널을 통해 경보를 받아야 합니다. |
| `grafana_alerting_alertmanager_alerts{state="active"}` | 각 인스턴스의 활성 경보 수. 이 값은 모든 인스턴스에서 같아야 합니다. |

다음 메트릭은 사용 중인 HA 백엔드에 따라 다릅니다.

**Memberlist(가십)**

| 메트릭 | 설명 |
| --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `grafana_alertmanager_oversized_gossip_message_dropped_total{key="alerts:broadcast"}` | 메시지 큐가 가득 차서 삭제된 브로드캐스트 메시지 수. 0이 아닌 값은 메시지 손실을 나타냅니다. |
| `grafana_alertmanager_oversized_gossip_message_failure_total{key="alerts:broadcast"}` | 피어로 전송하지 못한 브로드캐스트 메시지 수. |
| `grafana_alertmanager_oversized_gossip_message_sent_total{key="alerts:broadcast"}` | 피어로 전송된 브로드캐스트 메시지 수. |
| `grafana_alertmanager_oversize_gossip_message_duration_seconds{key="alerts:broadcast"}` | 브로드캐스트 메시지 전송에 걸린 시간. 피어 간 네트워크 지연 시간을 감지하는 데 유용합니다. |

**Redis**

| 메트릭 | 설명 |
| ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `grafana_alertmanager_cluster_messages_publish_failures_total{msg_type="update",reason="buffer_overflow"}` | 메시지 큐가 가득 차서 삭제된 상태 동기화 메시지 수. 0이 아닌 값은 메시지 손실을 나타냅니다. 이 메트릭은 경보 브로드캐스트뿐 아니라 모든 HA 상태 채널(경보, 사일런스, 알림 로그)에서 공유됩니다. |
| `grafana_alertmanager_cluster_messages_publish_failures_total{msg_type="update",reason="redis_issue"}` | Redis 오류로 실패한 상태 동기화 메시지 수. |
| `grafana_alertmanager_cluster_messages_sent_total{msg_type="update"}` | Redis로 전송된 상태 동기화 메시지의 총수. 경보 브로드캐스트뿐 아니라 모든 HA 상태 채널을 포함합니다. |

### 경보 브로드캐스트 큐 크기 조정하기

기본 인스턴스는 메시지 큐를 사용하여 다른 인스턴스로 경보를 브로드캐스트합니다. 기본적으로 큐에는 메시지가 최대 200개까지 보관됩니다. 경보 규칙이 많으면 큐가 가득 차서 메시지가 삭제될 수 있습니다. HA 백엔드의 삭제 메트릭(위의 메트릭 표 참고)을 모니터링하여 이를 감지할 수 있습니다.

큐 크기를 늘리려면 `[unified_alerting]` 섹션에 다음을 추가합니다.

```ini
[unified_alerting]
ha_single_evaluation_alert_broadcast_queue_size = 500
```

기본값은 `200`입니다. 이 설정은 Memberlist와 Redis HA 백엔드 모두에 적용됩니다.

## 고가용성 구성 확인하기

여러 Grafana 인스턴스를 실행하면 기본적으로 모든 경보 규칙이 모든 인스턴스에서 평가됩니다. 이러한 경보 규칙의 다중 평가는 [상태 기록](../../monitor-status/view-alert-state-history.md)에서 볼 수 있으며, 고가용성 설정이 올바르게 작동하는지 확인하는 간단한 방법입니다.

!!! note

    HA 노드에서 `execute_alerts=false`와 `execute_alerts=true`를 섞어 사용하는 경우, 경보 상태는 Grafana 인스턴스 간에 공유되지 않으므로 `execute_alerts=false`인 인스턴스에는 경보 상태가 표시되지 않습니다.

    HA 설정(`ha_peers` 등)은 Alertmanager 간의 통신에만 적용되며, 소개에서 설명한 대로 사일런스를 동기화하고 중복 알림을 피하려고 시도합니다.

Grafana가 노출하는 Alertmanager 메트릭을 모니터링하여 고가용성 구성을 확인할 수도 있습니다.

!!! note

    Grafana v12.4부터 이러한 메트릭에는 `grafana_` 접두사가 붙습니다(예: `grafana_alertmanager_cluster_members`). 이전 버전에서 업그레이드하는 경우 대시보드와 경보 규칙을 그에 맞게 업데이트하세요.

| 메트릭 | 설명 |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `grafana_alertmanager_cluster_members` | 클러스터의 현재 멤버 수를 나타내는 숫자. |
| `grafana_alertmanager_cluster_messages_received_total` | 받은 클러스터 메시지의 총수. |
| `grafana_alertmanager_cluster_messages_received_size_total` | 받은 클러스터 메시지의 총 크기. |
| `grafana_alertmanager_cluster_messages_sent_total` | 전송한 클러스터 메시지의 총수. |
| `grafana_alertmanager_cluster_messages_sent_size_total` | 받은 클러스터 메시지의 총수. |
| `grafana_alertmanager_cluster_messages_publish_failures_total` | 게시하지 못한 메시지의 총수. |
| `grafana_alertmanager_cluster_pings_seconds` | 핑 메시지 지연 시간의 히스토그램. |
| `grafana_alertmanager_cluster_pings_failures_total` | 실패한 핑의 총수. |
| `grafana_alertmanager_peer_position` | Alertmanager 인스턴스가 자신이 차지한다고 여기는 위치로, 클러스터에서의 역할을 정의합니다. 피어에는 0부터 순차적으로 번호가 매겨져야 합니다. |

`grafana_alertmanager_cluster_members`와 `grafana_alertmanager_peer_position` 메트릭을 쿼리하여 경보 고가용성 구성에 있는 Grafana 인스턴스 수를 확인할 수 있습니다.

이러한 경보 고가용성 메트릭은 Grafana의 `/metrics` 엔드포인트를 통해 노출되며 자동으로 수집되거나 표시되지 않습니다. Grafana에 연결된 Prometheus 인스턴스가 있다면 Grafana 메트릭을 스크레이프하는 `scrape_config`를 추가한 다음 Explore에서 이러한 메트릭을 쿼리하세요.

```yaml
- job_name: grafana
  honor_timestamps: true
  scrape_interval: 15s
  scrape_timeout: 10s
  metrics_path: /metrics
  scheme: http
  follow_redirects: true
  static_configs:
    - targets:
        - grafana:3000
```

경보 메트릭 모니터링에 대한 자세한 내용은 [경보 메타 모니터링](../meta-monitoring.md)을 참고하세요. 데모는 [Docker Compose를 사용한 경보 고가용성 예제](https://github.com/grafana/alerting-ha-docker-examples/)를 참고하세요.

## 중복 알림 방지하기

고가용성 모드에서 각 Grafana 인스턴스는 경보 알림을 처리하기 위해 미리 구성된 자체 Alertmanager를 실행합니다.

여러 Grafana 인스턴스가 실행 중이면 기본적으로 모든 경보 규칙이 각 인스턴스에서 평가됩니다. 각 인스턴스는 발생 중인 경보를 자신의 Alertmanager로 보냅니다. 그 결과 실행 중인 모든 Grafana 인스턴스에서 알림 처리가 중복됩니다.

HA 모드의 Alertmanager는 서로 통신하여 알림 전달을 조율합니다. 그러나 이 구성에서는 때때로 중복되거나 순서가 맞지 않는 알림이 발생할 수 있습니다. 설계상 HA는 알림 누락의 위험보다 중복 알림 전송을 우선시합니다.

중복 알림을 피하려면 모든 Grafana 인스턴스의 알림을 관리하는 공유 Alertmanager를 설정할 수 있습니다. 자세한 내용은 [외부 Alertmanager 추가하기](../configure-alertmanager/index.md)를 참고하세요.
