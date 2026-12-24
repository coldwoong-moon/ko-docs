<!-- 원문: https://prometheus.io/docs/alerting/latest/high_availability/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 고가용성

Alertmanager는 고가용성을 위해 클러스터를 만드는 설정을 지원합니다. 이 문서는 HA 메커니즘의 작동 방식, 설계 목표, 운영 고려 사항을 설명합니다.

## 설계 목표

Alertmanager HA 구현은 세 가지 핵심 원칙을 중심으로 설계되었습니다.

1. **단일 화면 보기와 관리** - 어떤 클러스터 멤버에서든 사일런스와 경보를 보고 관리할 수 있어 통합된 운영 경험을 제공합니다.
2. **"페일 오픈"으로 클러스터 스플릿 브레인에서 생존** - 네트워크 분할 중에 Alertmanager는 중요한 경보를 놓치기보다 중복 알림을 보내는 쪽을 택합니다.
3. **최소 한 번 전달** - 시스템은 페일 오픈 철학에 따라 알림이 최소 한 번 전달되도록 보장합니다.

이 목표들은 엄격한 정확히 한 번 의미 체계보다 운영 신뢰성과 경보 전달을 우선합니다.

## 아키텍처 개요

Alertmanager 클러스터는 가십 프로토콜로 통신하는 여러 Alertmanager 인스턴스로 이루어집니다. 각 인스턴스는 다음을 수행합니다.

- Prometheus 서버에서 독립적으로 경보를 받습니다.
- 피어 투 피어 가십 메시에 참여합니다.
- 상태(사일런스와 알림 로그)를 다른 클러스터 멤버에 복제합니다.
- 독립적으로 알림을 처리하고 보냅니다.

```
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│ Prometheus 1 │    │ Prometheus 2 │    │ Prometheus N │
└──────┬───────┘    └──────┬───────┘    └──────┬───────┘
       │                   │                   │
       │ alerts            │ alerts            │ alerts
       │                   │                   │
       ▼                   ▼                   ▼
    ┌────────────────────────────────────────────┐
    │  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
    │  │  AM-1    │  │  AM-2    │  │  AM-3    │  │
    │  │ (pos: 0) ├──┤ (pos: 1) ├──┤ (pos: 2) │  │
    │  └──────────┘  └──────────┘  └──────────┘  │
    │          Gossip Protocol (Memberlist)      │
    └────────────────────────────────────────────┘
              │           │           │
              ▼           ▼           ▼
         Receivers   Receivers   Receivers
```

## 가십 프로토콜

Alertmanager는 [Hashicorp의 Memberlist](https://github.com/hashicorp/memberlist) 라이브러리를 사용해 가십 기반 통신을 구현합니다. 가십 프로토콜은 다음을 처리합니다.

### 멤버십 관리

- **자동 피어 디스커버리** - 인스턴스에 알려진 피어 목록을 설정할 수 있으며, 다른 클러스터 멤버를 자동으로 발견합니다.
- **상태 확인** - 정기적인 프로브가 실패한 멤버를 감지합니다(기본값: 1초마다).
- **실패 감지** - 실패한 멤버는 표시되며 다시 참여를 시도할 수 있습니다.

### 상태 복제

가십 계층은 세 가지 유형의 상태를 복제합니다.

1. **사일런스** - 생성, 업데이트, 삭제 작업이 모든 피어에 브로드캐스트됩니다.
2. **알림 로그** - 중복을 막기 위해 어떤 알림이 전송되었는지에 대한 기록입니다.
3. **멤버십 변경** - 참여, 탈퇴, 실패 이벤트입니다.

상태는 최종적으로 일관됩니다. 충분한 시간과 네트워크 연결이 주어지면 모든 클러스터 멤버가 같은 상태로 수렴합니다.

### 가십 안정화

Alertmanager가 시작하거나 클러스터에 다시 참여하면, 알림을 처리하기 전에 가십이 "안정화"되기를 기다립니다. 이렇게 하면 불완전한 상태를 기반으로 알림을 보내는 것을 막을 수 있습니다.

안정화 알고리즘은 다음 중 하나가 될 때까지 기다립니다.

- 연속 3회 확인하는 동안 피어 수가 안정적으로 유지됨(기본 간격: push-pull 간격)
- 또는 타임아웃이 발생함(컨텍스트로 설정 가능)

이 시간 동안 인스턴스는 이미 경보를 받아 저장하지만 알림 처리는 미룹니다.

## HA 모드의 알림 파이프라인

알림 파이프라인은 클러스터 환경에서 최소 한 번 전달을 유지하면서 중복 제거를 보장하기 위해 다르게 작동합니다.

```
┌────────────────────────────────────────────────┐
│              DISPATCHER STAGE                  │
├────────────────────────────────────────────────┤
│ 1. Find matching route(s)                      │
│ 2. Find/create aggregation group within route  │
│ 3. Throttle by group wait or group interval    │
└───────────────────┬────────────────────────────┘
                    │
                    ▼
┌────────────────────────────────────────────────┐
│               NOTIFIER STAGE                   │
├────────────────────────────────────────────────┤
│ 1. Wait for HA gossip to settle                │◄─── Ensures complete state
│ 2. Filter inhibited alerts                     │
│ 3. Filter non-time-active alerts               │
│ 4. Filter time-muted alerts                    │
│ 5. Filter silenced alerts                      │◄─── Uses replicated silences
│ 6. Wait according to HA cluster peer index     │◄─── Staggered notifications
│ 7. Dedupe by repeat interval/HA state          │◄─── Uses notification log
│ 8. Notify & retry intermittent failures        │
│ 9. Update notification log                     │◄─── Replicated to peers
└────────────────────────────────────────────────┘
```

### HA 전용 단계

#### 1. 가십 안정화 대기

그룹의 첫 번째 알림을 보내기 전에 인스턴스는 가십이 안정화되기를 기다립니다. 이는 다음을 보장합니다.

- 사일런스가 완전히 복제됨
- 알림 로그에 다른 인스턴스의 최근 전송 기록이 있음
- 클러스터 멤버십이 안정적임

**구현**: `peer.WaitReady(ctx)`

#### 2. 피어 위치 기반 대기

모든 클러스터 멤버가 동시에 알림을 보내는 것을 막기 위해, 각 인스턴스는 정렬된 피어 목록에서의 자기 위치에 따라 기다립니다.

```
wait_time = peer_position × peer_timeout
```

예를 들어 인스턴스가 3개이고 피어 타임아웃이 15초이면 다음과 같습니다.

- 인스턴스 `am-1`(위치 0): 0초 대기
- 인스턴스 `am-2`(위치 1): 15초 대기
- 인스턴스 `am-3`(위치 2): 30초 대기

이렇게 시차를 두면 다음이 가능합니다.

- 첫 번째 인스턴스가 알림을 보냄
- 이후 인스턴스가 알림 로그 항목을 봄
- 중복 제거로 중복 전송을 막음

**구현**: `cmd/alertmanager/main.go:594`의 `clusterWait()`

위치는 모든 피어 이름을 알파벳순으로 정렬하여 결정됩니다.

```go
func (p *Peer) Position() int {
    all := p.mlist.Members()
    sort.Slice(all, func(i, j int) bool {
        return all[i].Name < all[j].Name
    })
    // Find position of self in sorted list
}
```

#### 3. 알림 로그를 통한 중복 제거

`DedupStage`는 알림 로그를 쿼리하여 알림을 보내야 하는지 결정합니다.

```go
// Check notification log for recent sends
entry := nflog.Query(receiver, groupKey)
if entry.exists && !shouldNotify(entry, alerts, repeatInterval) {
    // Skip: already notified recently
    return nil
}
```

중복 제거 확인 사항은 다음과 같습니다.

- **발생 중인 경보가 바뀌었는가?** 그렇다면 알림
- **해결된 경보가 바뀌었는가?** 그렇고 `send_resolved: true`이면 알림
- **반복 간격이 지났는가?** 그렇다면 알림
- **그 밖의 경우**: 알림 건너뜀(중복 제거됨)

알림 로그는 가십을 통해 복제되므로 모든 클러스터 멤버가 같은 전송 기록을 공유합니다.

## 스플릿 브레인 처리(페일 오픈)

네트워크 분할 중에는 클러스터가 서로 통신할 수 없는 여러 그룹으로 나뉠 수 있습니다. Alertmanager의 "페일 오픈" 설계는 경보가 여전히 전달되도록 보장합니다.

### 시나리오: 네트워크 분할

```
Before partition:
┌────────┬────────┬────────┐
│  AM-1  │  AM-2  │  AM-3  │
└────────┴────────┴────────┘
    Unified cluster

After partition:
┌────────┐       │       ┌────────┬────────┐
│  AM-1  │       │       │  AM-2  │  AM-3  │
└────────┘       │       └────────┴────────┘
 Partition A     │        Partition B
```

### 분할 중의 동작

**분할 A**(AM-1 단독):

- AM-1은 자신을 위치 0으로 봅니다.
- 0 × timeout = 0초 대기합니다.
- 알림을 보냅니다(AM-2/AM-3로부터의 중복 제거 없음).

**분할 B**(AM-2, AM-3):

- AM-2는 위치 0, AM-3는 위치 1입니다.
- AM-2는 0초 대기한 뒤 알림을 보냅니다.
- AM-3는 AM-2의 알림 로그 항목을 보고 중복을 제거합니다.

**결과**: 중복 알림 전송(분할 A에서 하나, 분할 B에서 하나)

이는 **의도된** 것입니다. Alertmanager는 놓친 경보보다 중복 알림을 선호합니다.

### 분할이 복구된 뒤

네트워크 분할이 복구되면 다음과 같이 됩니다.

1. 가십 프로토콜이 모든 피어를 다시 감지합니다.
2. 알림 로그가 병합됩니다(타임스탬프를 사용하는 CRDT와 비슷한 병합).
3. 이후 알림은 모든 인스턴스에서 올바르게 중복 제거됩니다.
4. 어느 한쪽 분할에서 만들어진 사일런스가 모든 피어에 복제됩니다.

## HA에서의 사일런스 관리

사일런스는 클러스터에서 일급 복제 상태입니다.

### 사일런스 생성과 업데이트

어떤 인스턴스에서든 사일런스를 만들거나 업데이트하면 다음과 같이 진행됩니다.

1. **로컬 저장** - 사일런스가 로컬 상태 맵에 저장됩니다.
2. **브로드캐스트** - 사일런스가 (protobuf로) 직렬화되어 가십을 통해 브로드캐스트됩니다.
3. **수신 시 병합** - 다른 인스턴스가 사일런스를 받아 병합합니다.

    ```go
    // Merge logic: last-write-wins based on UpdatedAt timestamp
    if !exists || incoming.UpdatedAt > existing.UpdatedAt {
        accept_update()
    }
    ```

4. **인덱싱** - 빠른 경보 매칭을 위해 사일런스 매처 캐시가 업데이트됩니다.

### 사일런스 만료

사일런스에는 다음이 있습니다.

- `StartsAt`, `EndsAt` - 활성 시간 범위
- `ExpiresAt` - 가비지 컬렉션 시점(EndsAt + 보존 기간)
- `UpdatedAt` - 병합 중 충돌 해결용

각 인스턴스는 독립적으로 다음을 수행합니다.

- 현재 시간을 기준으로 사일런스 상태(대기/활성/만료)를 평가합니다.
- 보존 기간이 지난 만료된 사일런스를 가비지 컬렉션합니다.
- 모든 인스턴스가 같은 결정으로 수렴하므로 GC는 로컬에서만 이루어집니다(가십 없음).

### 단일 화면

사용자는 클러스터의 어떤 Alertmanager 인스턴스와도 상호작용할 수 있습니다.

- **사일런스 보기** - 모든 인스턴스의 사일런스 상태가 같습니다(최종적 일관성).
- **사일런스 생성/업데이트** - 어떤 인스턴스에서든 변경하면 모든 피어로 전파됩니다.
- **사일런스 삭제** - "즉시 만료" + 가십으로 구현됩니다.

이는 어떤 인스턴스에 접근하든 통합된 운영 경험을 제공합니다.

## 운영 고려 사항

### 설정

클러스터를 설정하려면 각 Alertmanager 인스턴스에 다음이 필요합니다.

```yaml
# alertmanager.yml
global:
  # ... other config ...

# No cluster config in YAML - use CLI flags
```

명령줄 플래그:

```bash
alertmanager \
  --cluster.listen-address=0.0.0.0:9094 \
  --cluster.peer=am-1.example.com:9094 \
  --cluster.peer=am-2.example.com:9094 \
  --cluster.peer=am-3.example.com:9094 \
  --cluster.advertise-address=192.0.2.1:9094 \
  --cluster.peer-timeout=15s \
  --cluster.gossip-interval=200ms \
  --cluster.pushpull-interval=60s
```

주요 플래그:

- `--cluster.listen-address` - 클러스터 통신을 위한 바인드 주소(기본값: `0.0.0.0:9094`)
- `--cluster.peer` - 피어 주소 목록(반복 가능)
- `--cluster.advertise-address` - 피어에 알리는 `<ip>:<port>` 형식의 IP 주소(호스트 이름이 아님)(생략하면 자동 감지)
- `--cluster.peer-timeout` - 중복 제거를 위한 피어 위치당 대기 시간(기본값: `15s`)
- `--cluster.gossip-interval` - 가십 빈도(기본값: `200ms`)
- `--cluster.pushpull-interval` - 전체 상태 동기화 간격(기본값: `60s`)
- `--cluster.probe-interval` - 피어 상태 확인 간격(기본값: `1s`)
- `--cluster.settle-timeout` - 가십 안정화를 기다리는 최대 시간(기본값: 컨텍스트 타임아웃)

### Prometheus 설정

**중요**: 로드 밸런서를 거치지 말고 Prometheus가 **모든** Alertmanager 인스턴스로 경보를 보내도록 설정하세요.

```yaml
# prometheus.yml
alerting:
  alertmanagers:
    - static_configs:
        - targets:
            - am-1.example.com:9093
            - am-2.example.com:9093
            - am-3.example.com:9093
```

이는 다음을 보장합니다.

- **중복성** - 한 Alertmanager가 중단되어도 다른 것들이 여전히 경보를 받습니다.
- **독립적인 처리** - 각 인스턴스가 독립적으로 라우팅, 그룹화, 중복 제거를 평가합니다.
- **단일 장애점 없음** - 로드 밸런서는 단일 장애점을 만듭니다.

### 클러스터 크기 고려 사항

Alertmanager는 쿼럼이나 투표 없이 가십을 사용하므로 **N개의 인스턴스는 최대 N-1개의 실패를 허용합니다**. 인스턴스가 하나라도 살아 있으면 알림이 전송됩니다.

그러나 클러스터 크기에는 장단점이 있습니다.

**인스턴스가 많을 때의 이점:**

- 동시 실패(하드웨어, 네트워크, 데이터 센터 장애)에 대한 더 큰 복원력
- 유지 보수 기간에도 계속 운영

**인스턴스가 많을 때의 비용:**

- 분할이 발생하면 중복 알림이 늘어남
- 더 많은 가십 트래픽

**일반적인 배포:**

- **인스턴스 2~3개** - 단일 데이터 센터 프로덕션 배포에 일반적
- **인스턴스 4~5개** - 여러 데이터 센터 또는 매우 중요한 환경

**참고**: 합의 기반 시스템(etcd, Raft)과 달리 투표나 쿼럼이 없으므로 클러스터 크기가 홀수인지 짝수인지는 차이가 없습니다.

### 클러스터 상태 모니터링

모니터링할 주요 메트릭:

```
# Cluster size
alertmanager_cluster_members

# Peer health
alertmanager_cluster_peer_info

# Peer position (affects notification timing)
alertmanager_peer_position

# Failed peers
alertmanager_cluster_failed_peers

# State replication
alertmanager_nflog_gossip_messages_propagated_total
alertmanager_silences_gossip_messages_propagated_total
```

### 보안

기본적으로 클러스터 통신은 암호화되지 않습니다. 프로덕션 배포, 특히 WAN에 걸친 배포에서는 상호 TLS를 사용하세요.

```bash
alertmanager \
  --cluster.tls-config=/etc/alertmanager/cluster-tls.yml
```

상호 TLS 설정은 [가십 트래픽 절](https://prometheus.io/docs/alerting/latest/https/#gossip-traffic)을 참고하세요.

### 영속성

각 Alertmanager 인스턴스는 다음을 영속화합니다.

- **사일런스** - 스냅샷 파일에 저장(기본값: `data/silences`)
- **알림 로그** - 스냅샷 파일에 저장(기본값: `data/nflog`)

재시작 시:

1. 인스턴스가 디스크에서 사일런스와 알림 로그를 로드합니다.
2. 클러스터에 참여하고 피어와 가십합니다.
3. 피어에서 받은 상태를 병합합니다(더 최신 타임스탬프가 우선).
4. 가십이 안정화된 뒤 알림 처리를 시작합니다.

**참고**: 경보 자체는 영속화되지 **않습니다**. Prometheus가 발생 중인 경보를 정기적으로 다시 보냅니다.

### 흔한 함정

1. **Prometheus → Alertmanager 로드 밸런싱**
    - ❌ 로드 밸런서를 사용하지 마세요.
    - ✅ Prometheus에 모든 인스턴스를 설정하세요.

2. **가십이 안정화되기를 기다리지 않음**
    - 시작 시 사일런스가 누락되거나 중복 알림이 발생할 수 있습니다.
    - `--cluster.settle-timeout` 플래그가 이를 제어합니다.

3. **네트워크 ACL이 클러스터 포트를 차단함**
    - 모든 인스턴스 사이에서 포트 9094(또는 `--cluster.listen-address` 포트)가 열려 있는지 확인하세요.
    - 기본적으로 TCP와 UDP가 모두 사용됩니다(TLS 전송을 사용하면 TCP만 사용).

4. **라우팅할 수 없는 광고 주소**
    - `--cluster.advertise-address`가 설정되지 않으면 Alertmanager가 자동 감지를 시도합니다.
    - 값은 `<ip>:<port>` 형식의 IP 주소여야 하며 **호스트 이름은 지원되지 않습니다**. 호스트 이름을 사용하면 경고가 로그로 남고, 광고 주소가 설정되지 않거나 잘못된 상태로 시작이 계속되어 클러스터 통신이 실패합니다.
    - 클라우드/NAT 환경에서는 라우팅 가능한 IP 주소를 명시적으로 설정하세요(예: `--cluster.advertise-address=192.0.2.1:9094`).

5. **일치하지 않는 클러스터 설정**
    - 모든 인스턴스는 같은 `--cluster.peer-timeout`과 가십 설정을 가져야 합니다.
    - 일치하지 않으면 불필요한 중복이나 누락된 알림이 발생할 수 있습니다.

## 작동 방식: 처음부터 끝까지의 예

### 시나리오: 인스턴스 3개의 클러스터, 새 경보 그룹

1. Prometheus에서 3개 인스턴스 모두로 **경보가 도착합니다**.
2. **디스패처**가 집계 그룹을 만들고 `group_wait`(예: 30s) 동안 기다립니다.
3. **group_wait 후**:
    - 각 인스턴스가 알림을 준비합니다.
4. **알림 단계**:
    - 모든 인스턴스가 가십이 안정화되기를 기다립니다(방금 시작한 경우).
    - **AM-1**(위치 0): 0초 대기, 알림 로그 확인(비어 있음), 알림 전송, nflog에 기록
    - **AM-2**(위치 1): 15초 대기, 알림 로그 확인(AM-1의 항목 발견), 알림 **건너뜀**
    - **AM-3**(위치 2): 30초 대기, 알림 로그 확인(AM-1의 항목 발견), 알림 **건너뜀**
5. **결과**: 정확히 하나의 알림 전송(AM-1이 보냄)

### 시나리오: AM-1 실패

1. AM-2와 AM-3에만 **경보가 도착합니다**.
2. **디스패처**가 그룹을 만들고 `group_wait` 동안 기다립니다.
3. **알림 단계**:
    - AM-1은 클러스터에 없습니다(프로브 실패).
    - **AM-2**는 이제 위치 0: 0초 대기, 알림 전송
    - **AM-3**는 이제 위치 1: 15초 대기, AM-2의 항목 발견, 건너뜀
4. **결과**: 알림이 여전히 전송됨(페일 오픈)

### 시나리오: 알림 중 네트워크 분할

1. 모든 인스턴스에 **경보가 도착합니다**.
2. **네트워크 분할**이 AM-1을 AM-2/AM-3와 갈라놓습니다.
3. **분할 A**(AM-1):
    - 위치 0, 0초 대기, 알림 전송
4. **분할 B**(AM-2, AM-3):
    - AM-2는 위치 0, 0초 대기, 알림 전송
    - AM-3는 위치 1, 15초 대기, 중복 제거
5. **결과**: 알림 두 개 전송(분할마다 하나) - 페일 오픈 동작

## 문제 해결

### 클러스터 상태 확인

```bash
# View cluster members via API
curl http://am-1:9093/api/v2/status

# Check metrics
curl http://am-1:9093/metrics | grep cluster
```

### 스플릿 브레인 진단

스플릿 브레인이 의심되면 다음과 같이 합니다.

1. 각 인스턴스에서 `alertmanager_cluster_members`를 확인합니다.
    - 전체 클러스터 크기와 일치해야 합니다.
2. `alertmanager_cluster_peer_info{state="alive"}`를 확인합니다.
    - 모든 피어가 살아 있는 것으로 표시되어야 합니다.
3. 인스턴스 사이의 네트워크 연결을 검토합니다.

### 중복 알림 디버깅

중복 알림은 다음과 같은 이유로 발생할 수 있습니다.

1. **네트워크 분할**(예상된 동작, 페일 오픈)
2. **가십이 안정화되지 않음** - `--cluster.settle-timeout` 확인
3. **시계 오차** - 모든 인스턴스에 NTP가 설정되어 있는지 확인
4. **알림 로그가 복제되지 않음** - 가십 메트릭 확인

디버그 로깅을 활성화합니다.

```bash
alertmanager --log.level=debug
```

다음을 찾아보세요.

- `"Waiting for gossip to settle..."`
- `"gossip settled; proceeding"`
- 알림 파이프라인의 중복 제거 결정

## 더 읽을거리

- [Alertmanager 설정](configuration.md)
- [보안 클러스터 트래픽 설계](https://github.com/prometheus/alertmanager/blob/main/doc/design/secure-cluster-traffic.md)
- [Hashicorp Memberlist 문서](https://github.com/hashicorp/memberlist)
