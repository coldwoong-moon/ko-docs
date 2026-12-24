<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/git-sync/scenarios/multi-team/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 여러 팀이 공유하는 Grafana 인스턴스의 Git Sync

팀마다 하나씩 여러 Repository 리소스가 있는 단일 Grafana 인스턴스를 사용합니다. 각 팀은 Grafana를 공유하면서 자체 대시보드를 관리합니다.

시작하기 전에 다음을 갖추었는지 확인하세요.

- [호환되는 Git 제공업체](../usage-limits.md#compatible-git-providers)에 호스팅된 팀별 Git 저장소 하나
- [Git Sync 설정 사전 요구 사항](../git-sync-setup/set-up-before.md)을 충족하는 Grafana 인스턴스

## 용도

다음과 같은 상황에서 이 시나리오를 사용하세요.

- **팀 자율성**: 여러 팀이 자체 대시보드를 독립적으로 관리하는 경우입니다.
- **조직 구조**: 대시보드 구성이 팀 구조와 일치하는 경우입니다.
- **리소스 효율성**: 여러 팀이 Grafana 인프라를 공유하는 경우입니다.
- **비용 최적화**: 팀 분리를 유지하면서 인프라 비용을 줄이는 경우입니다.
- **협업**: 팀이 자체 대시보드를 관리하면서 서로의 대시보드를 볼 수 있는 경우입니다.

## 아키텍처

이 시나리오에서는 각 팀의 저장소가 같은 Grafana 인스턴스에서 자체 폴더로 동기화됩니다.

```text
┌─────────────────────────┐      ┌─────────────────────────┐
│ Platform Team Repo      │      │ Data Team Repo          │
│ platform-dashboards     │      │ data-dashboards         │
│                         │      │                         │
│ platform-dashboards/    │      │ data-dashboards/        │
│ └── grafana/            │      │ └── grafana/            │
│     ├── k8s.json        │      │     ├── pipeline.json   │
│     └── infra.json      │      │     └── analytics.json  │
└─────────────────────────┘      └─────────────────────────┘
             ↕                                ↕
      Git Sync (grafana/)              Git Sync (grafana/)
             ↕                                ↕
      ┌───────────────────────────────────────────────┐
      │ Grafana Instance                              │
      │                                               │
      │ Repository 1:                                 │
      │ - repo: platform-dashboards                   │
      │ → Creates "platform-dashboards"               │
      │                                               │
      │ Repository 2:                                 │
      │ - repo: data-dashboards                       │
      │ → Creates "data-dashboards"                   │
      └───────────────────────────────────────────────┘
```

## 저장소 구조

다음 예제는 각 팀의 저장소가 Git에서 어떻게 나타나는지, 그리고 두 저장소가 Grafana에서 어떻게 나타나는지 보여 줍니다.

**Git(별도의 저장소):**

**플랫폼 팀 저장소:**

```text
your-org/platform-dashboards
└── grafana/
    ├── dashboard-k8s.json
    └── dashboard-infra.json
```

**데이터 팀 저장소:**

```text
your-org/data-dashboards
└── grafana/
    ├── dashboard-pipeline.json
    └── dashboard-analytics.json
```

**Grafana Dashboards 보기:**

```text
Dashboards
├── 📁 platform-dashboards/
│   ├── Kubernetes Dashboard
│   └── Infrastructure Dashboard
└── 📁 data-dashboards/
    ├── Pipeline Dashboard
    └── Analytics Dashboard
```

- Grafana는 Repository 리소스마다 하나씩 두 개의 별도 폴더를 생성합니다.
- Grafana는 Repository 리소스의 표시 이름을 각 폴더의 제목으로 지정합니다.
- 각 팀은 자체 저장소를 완전히 제어합니다.
- 팀은 저장소의 권한, 브랜치, 워크플로를 독립적으로 관리할 수 있습니다.
- Git Sync는 조직 역할을 각 프로비저닝된 폴더에 복사하므로 기본적으로 `Editor` 역할이 있는 모든 사용자가 모든 팀 폴더의 대시보드를 편집할 수 있습니다. 각 팀을 자체 폴더로 제한하려면 폴더 수준 권한을 설정하세요. Git 저장소의 권한은 Grafana에서 수행한 편집에 적용되지 않습니다. [폴더 및 대시보드 권한 설정하기](../permissions-grafana.md#configure-folder-and-dashboard-permissions)를 참고하세요.

## 설정 매개변수

다음 매개변수로 팀마다 하나의 Repository 리소스를 설정합니다.

**플랫폼 팀 저장소:**

- **Repository**: `your-org/platform-dashboards`
- **Branch**: `main`
- **Path**: `grafana/`

**데이터 팀 저장소:**

- **Repository**: `your-org/data-dashboards`
- **Branch**: `main`
- **Path**: `grafana/`

## 작동 방식

각 팀은 자체 저장소에서 작업하고 Grafana는 이를 나란히 표시합니다.

1. 각 팀은 완전한 자율성을 위해 자체 Git 저장소를 가집니다.
2. Grafana의 각 Repository 리소스는 별도의 폴더를 생성합니다.
3. 플랫폼 팀 대시보드는 `your-org/platform-dashboards` 저장소에서 동기화됩니다.
4. 데이터 팀 대시보드는 `your-org/data-dashboards` 저장소에서 동기화됩니다.
5. 팀은 저장소 설정, 접근 제어, 워크플로를 독립적으로 관리할 수 있습니다.
6. 폴더 수준 권한을 설정하면 모든 팀이 Grafana에서 서로의 대시보드를 볼 수 있지만 자체 대시보드만 편집할 수 있습니다.

## 더 많은 팀으로 확장하기

팀을 추가하려면 저장소를 생성하고 다른 Repository 리소스를 설정합니다.

- **Repository**: `your-org/security-dashboards`
- **Branch**: `main`
- **Path**: `grafana/`

이렇게 하면 같은 Grafana 인스턴스에 `security-dashboards` 폴더가 생성됩니다.

각 Repository 리소스는 저장소 연결 제한에 포함됩니다. 제한은 Grafana Cloud Free에서 1개, 다른 Grafana Cloud 등급에서 10개, 자체 관리형 Grafana에서 기본 10개이며 자체 관리형에서는 `max_repositories`로 변경할 수 있습니다. 이 페이지의 대안도 팀마다 하나의 연결을 사용합니다. 팀마다 하나의 연결을 두는 방식은 팀이 몇 개일 때는 작동하지만 팀을 더 추가하면 확장되지 않습니다.

팀이 몇 개를 넘으면 대신 용량을 기준으로 샤딩하세요. 모든 팀을 하나의 저장소에 두고, 각각 최대 약 1,000개의 리소스가 있는 샤드 폴더로 그룹화하고, 각 샤드 폴더를 별도로 연결합니다. [팀이 아닌 용량을 기준으로 샤딩하기](../usage-limits.md#shard-by-capacity-not-by-team)를 참고하세요.

## 대안: 서로 다른 경로를 사용하는 공유 저장소

단일 저장소를 공유하려는 팀은 서로 다른 경로를 사용하여 팀 대시보드를 분리하세요.

**Git:**

```text
your-org/grafana-manifests
├── team-platform/
│   ├── dashboard-k8s.json
│   └── dashboard-infra.json
└── team-data/
    ├── dashboard-pipeline.json
    └── dashboard-analytics.json
```

**플랫폼 팀 설정:**

- **Repository**: `your-org/grafana-manifests`
- **Branch**: `main`
- **Path**: `team-platform/`

**데이터 팀 설정:**

- **Repository**: `your-org/grafana-manifests`
- **Branch**: `main`
- **Path**: `team-data/`

이 방식은 관리할 저장소가 적지만 팀 간 격리 수준이 낮습니다.

## 대안: 팀별로 다른 브랜치

공유 저장소에서 자체 브랜치를 원하는 팀은 팀마다 다른 브랜치를 사용하세요.

**플랫폼 팀 설정:**

- **Repository**: `your-org/grafana-manifests`
- **Branch**: `team-platform`
- **Path**: `grafana/`

**데이터 팀 설정:**

- **Repository**: `your-org/grafana-manifests`
- **Branch**: `team-data`
- **Path**: `grafana/`

이를 통해 팀은 같은 저장소를 공유하면서 협업에 Git 브랜치 워크플로를 사용할 수 있습니다.

## 더 알아보기

자세한 내용은 다음 문서를 참고하세요.

- [Git Sync 권한 및 접근 제어](../permissions-grafana.md)
- [Git Sync 핵심 개념](../key-concepts.md)
- [사용량 및 성능 제한](../usage-limits.md)
- [Git Sync 설정하기](../git-sync-setup/index.md)
