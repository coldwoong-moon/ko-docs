<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/git-sync/scenarios/high-availability/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 고가용성 환경을 위한 Git Sync

같은 Git 위치와 동기화되는 여러 Grafana 인스턴스를 실행하여 인스턴스에 장애가 발생하거나 유지 관리 중일 때도 대시보드를 계속 사용할 수 있게 합니다. 이 가이드에서는 두 가지 고가용성 시나리오를 다룹니다.

- [기본-복제본 시나리오](#primary-replica-scenario): 하나의 활성 인스턴스가 트래픽을 처리하고, 장애가 발생하면 대기 복제본이 넘겨받습니다.
- [로드 밸런서 시나리오](#load-balancer-scenario): 여러 활성 인스턴스가 로드 밸런서 뒤에서 트래픽을 분담합니다.

시작하기 전에 다음을 갖추었는지 확인하세요.

- [호환되는 Git 제공업체](../usage-limits.md#compatible-git-providers)에 호스팅된 Git 저장소
- [Git Sync 설정 사전 요구 사항](../git-sync-setup/set-up-before.md)을 충족하는 두 개 이상의 Grafana 인스턴스
- Grafana 인스턴스 앞에 있는 리버스 프록시 또는 로드 밸런서

## 기본-복제본 시나리오

같은 Git 위치와 동기화되는 기본 Grafana 인스턴스 하나와 하나 이상의 복제본을 사용하여, 기본 인스턴스에 장애가 발생하면 복제본이 넘겨받을 수 있게 합니다.

### 용도

다음과 같은 상황에서 이 시나리오를 사용하세요.

- **서비스 연속성**: 기본 인스턴스에 장애가 발생하면 복제본이 자동으로 넘겨받아야 하는 경우입니다.
- **고가용성**: 조직에서 대시보드 가용성 보장을 요구하는 경우입니다.
- **최소 HA 구성**: 활성-활성 구성의 복잡성 없이 고가용성을 원하는 경우입니다.
- **유지 관리 기간**: 다른 인스턴스가 트래픽을 처리하는 동안 업데이트를 수행하는 경우입니다.
- **비즈니스 연속성**: 대시보드 접근에 다운타임을 허용할 수 없는 경우입니다.

### 아키텍처

이 시나리오에서는 리버스 프록시가 트래픽을 기본 인스턴스로 라우팅하고 복제본으로 장애 조치합니다.

```text
┌─────────────────────────────────────────────┐
│ GitHub Repository                           │
│ Repository: your-org/grafana-manifests      │
│ Branch: main                                │
│                                             │
│ grafana-manifests/                          │
│ └── shared/                                 │
│     ├── dashboard-metrics.json              │
│     ├── dashboard-alerts.json               │
│     └── dashboard-logs.json                 │
└─────────────────────────────────────────────┘
          ↕                           ↕
   Git Sync (shared/)          Git Sync (shared/)
          ↕                           ↕
┌────────────────────┐      ┌────────────────────┐
│ Primary Grafana    │      │ Replica Grafana    │
│ (Active)           │      │ (Standby)          │
│                    │      │                    │
│ Repository:        │      │ Repository:        │
│ - path: shared/    │      │ - path: shared/    │
└────────────────────┘      └────────────────────┘
          │                           │
          └─────────────┬─────────────┘
                        ↓
             ┌────────────────────┐
             │ Reverse Proxy      │
             │ (Failover)         │
             └────────────────────┘
```

### 저장소 구조

다음 예제는 대시보드가 Git과 두 인스턴스에서 어떻게 나타나는지 보여 줍니다.

**Git:**

```text
your-org/grafana-manifests
└── shared/
    ├── dashboard-metrics.json
    ├── dashboard-alerts.json
    └── dashboard-logs.json
```

**Grafana Dashboards 보기(두 인스턴스 모두):**

```text
Dashboards
└── 📁 grafana-manifests/
    ├── Metrics Dashboard
    ├── Alerts Dashboard
    └── Logs Dashboard
```

- 기본 인스턴스와 복제본 인스턴스는 동일한 폴더 구조를 표시합니다.
- 두 인스턴스 모두 같은 `shared/` 경로에서 동기화합니다.
- 리버스 프록시는 트래픽을 기본(활성) 인스턴스로 라우팅합니다.
- 기본 인스턴스에 장애가 발생하면 프록시가 자동으로 복제본(대기)으로 장애 조치합니다.
- 어떤 인스턴스가 트래픽을 처리하든 사용자는 같은 대시보드를 봅니다.

### 설정 매개변수

기본 인스턴스와 복제본 인스턴스 모두 동일한 매개변수를 사용합니다.

**기본 인스턴스:**

- **Repository**: `your-org/grafana-manifests`
- **Branch**: `main`
- **Path**: `shared/`

**복제본 인스턴스:**

- **Repository**: `your-org/grafana-manifests`
- **Branch**: `main`
- **Path**: `shared/`

### 작동 방식

기본 인스턴스가 트래픽을 처리하는 동안 Git이 복제본을 최신 상태로 유지합니다.

1. 두 인스턴스가 Git을 통해 동기화된 상태를 유지합니다.
2. 리버스 프록시가 트래픽을 기본 인스턴스로 라우팅합니다.
3. 사용자가 기본 인스턴스에서 편집하면 Git Sync가 변경 사항을 커밋합니다.
4. 두 인스턴스가 최신 변경 사항을 가져오므로 복제본이 동기화된 상태로 유지됩니다.
5. 기본 인스턴스에 장애가 발생하면 프록시가 복제본으로 장애 조치합니다.

### 기본 인스턴스 장애 시 고려 사항

기본 인스턴스에 장애가 발생할 경우를 대비하여 다음을 계획하세요.

- **상태 확인**: 기본 인스턴스에 장애가 발생하면 프록시가 감지할 수 있도록 상태 확인과 모니터링을 설정하세요.
- **동기화 빈도**: 복제본이 넘겨받을 때 데이터 손실을 최소화하려면 지속적으로 동기화하세요.
- **기본 인스턴스로 복귀**: 기본 인스턴스가 복구된 후 트래픽을 자동으로 되돌릴지 수동으로 되돌릴지 결정하세요.

## 로드 밸런서 시나리오

로드 밸런서 뒤에서 여러 활성 Grafana 인스턴스를 실행합니다. 모든 인스턴스는 같은 Git 위치에서 동기화합니다.

### 용도

다음과 같은 상황에서 이 시나리오를 사용하세요.

- **높은 트래픽**: 배포 환경에서 상당한 사용자 부하를 처리해야 하는 경우입니다.
- **부하 분산**: 사용자 요청을 여러 인스턴스에 분산하려는 경우입니다.
- **최대 가용성**: 유지 관리나 장애 중에도 서비스 연속성이 필요한 경우입니다.
- **확장성**: 부하가 증가함에 따라 인스턴스를 추가하려는 경우입니다.
- **성능**: 부하가 큰 상황에서 사용자에게 빠른 응답 시간이 필요한 경우입니다.

### 아키텍처

이 시나리오에서는 로드 밸런서가 모든 활성 인스턴스에 트래픽을 분산합니다.

```text
┌─────────────────────────────────────────────┐
│ GitHub Repository                           │
│ Repository: your-org/grafana-manifests      │
│ Branch: main                                │
│                                             │
│ grafana-manifests/                          │
│ └── shared/                                 │
│     ├── dashboard-metrics.json              │
│     ├── dashboard-alerts.json               │
│     └── dashboard-logs.json                 │
└─────────────────────────────────────────────┘
          ↕                           ↕
   Git Sync (shared/)          Git Sync (shared/)
          ↕                           ↕
┌────────────────────┐      ┌────────────────────┐
│ Grafana Instance 1 │      │ Grafana Instance 2 │
│ (Active)           │      │ (Active)           │
│                    │      │                    │
│ Repository:        │      │ Repository:        │
│ - path: shared/    │      │ - path: shared/    │
└────────────────────┘      └────────────────────┘
          │                           │
          └─────────────┬─────────────┘
                        ↓
             ┌────────────────────┐
             │ Load Balancer      │
             │ (Round Robin)      │
             └────────────────────┘
```

### 저장소 구조

다음 예제는 대시보드가 Git과 모든 인스턴스에서 어떻게 나타나는지 보여 줍니다.

**Git:**

```text
your-org/grafana-manifests
└── shared/
    ├── dashboard-metrics.json
    ├── dashboard-alerts.json
    └── dashboard-logs.json
```

**Grafana Dashboards 보기(모든 인스턴스):**

```text
Dashboards
└── 📁 grafana-manifests/
    ├── Metrics Dashboard
    ├── Alerts Dashboard
    └── Logs Dashboard
```

- 모든 인스턴스는 동일한 폴더 구조를 표시합니다.
- 모든 인스턴스가 같은 `shared/` 경로에서 동기화합니다.
- 로드 밸런서는 모든 활성 인스턴스에 요청을 분산합니다.
- 어떤 인스턴스든 읽기 요청을 처리할 수 있습니다.
- 어떤 인스턴스든 대시보드 수정을 받을 수 있습니다.
- 변경 사항은 Git을 통해 모든 인스턴스로 전파됩니다.

### 설정 매개변수

모든 인스턴스는 동일한 매개변수를 사용합니다.

**인스턴스 1:**

- **Repository**: `your-org/grafana-manifests`
- **Branch**: `main`
- **Path**: `shared/`

**인스턴스 2:**

- **Repository**: `your-org/grafana-manifests`
- **Branch**: `main`
- **Path**: `shared/`

### 작동 방식

모든 인스턴스가 트래픽을 처리하고 변경 사항을 받으며, Git이 일관성을 유지합니다.

1. 모든 인스턴스가 Git을 통해 동기화된 상태를 유지합니다.
2. 로드 밸런서가 들어오는 트래픽을 모든 활성 인스턴스에 분산합니다.
3. 사용자는 어떤 인스턴스에서든 대시보드를 볼 수 있습니다.
4. 사용자가 어떤 인스턴스에서든 대시보드를 수정하면 Git Sync가 변경 사항을 커밋합니다.
5. 다른 모든 인스턴스는 다음 동기화 주기 중에, 또는 웹훅을 설정한 경우 즉시 업데이트된 대시보드를 가져옵니다.
6. 한 인스턴스에 장애가 발생하면 로드 밸런서가 해당 인스턴스로의 트래픽 라우팅을 중지하고 나머지 인스턴스가 계속 처리합니다.

### 중요한 고려 사항

이 시나리오를 실행할 때 다음 사항에 유의하세요.

- **최종 일관성**: 동기화 간격으로 인해 인스턴스의 대시보드 버전이 잠시 다를 수 있습니다.
- **동시 편집**: 여러 사용자가 서로 다른 인스턴스에서 같은 대시보드를 편집하면 충돌이 발생할 수 있습니다.
- **데이터베이스 공유**: 사용자 세션, 환경설정, 주석을 위해 인스턴스는 같은 백엔드 데이터베이스를 공유해야 합니다.
- **상태 비저장 설계**: 로드 밸런싱 효과를 극대화하려면 가능한 한 상태 비저장으로 작동하도록 설계하세요.

## 더 알아보기

자세한 내용은 다음 문서를 참고하세요.

- [리전 복제를 사용하는 Git Sync](multi-region.md)
- [Git Sync 핵심 개념](../key-concepts.md)
- [즉시 가져오기 및 대시보드 미리 보기](../git-sync-setup/set-up-extend.md)
- [고가용성을 위한 Grafana 설정하기](../../../setup-grafana/set-up-for-high-availability.md)
