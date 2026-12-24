<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/git-sync/scenarios/multi-region/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 리전 복제를 사용하는 Git Sync

여러 리전에 여러 Grafana 인스턴스를 배포합니다. 인스턴스를 같은 Git 위치와 동기화하여 어디서나 일관된 대시보드를 보장합니다.

시작하기 전에 다음을 갖추었는지 확인하세요.

- [호환되는 Git 제공업체](../usage-limits.md#compatible-git-providers)에 호스팅된 Git 저장소
- 각 리전에 [Git Sync 설정 사전 요구 사항](../git-sync-setup/set-up-before.md)을 충족하는 Grafana 인스턴스
- 모든 리전 인스턴스에서 Git 제공업체로의 네트워크 연결

## 용도

다음과 같은 상황에서 이 시나리오를 사용하세요.

- **지리적 분산**: 여러 리전의 사용자와 가까운 곳에 Grafana를 배포하는 경우입니다.
- **지연 시간 감소**: 사용자가 자신의 위치에서 대시보드에 빠르게 접근해야 하는 경우입니다.
- **데이터 주권**: 대시보드 데이터를 특정 리전에 보관하는 경우입니다.
- **고가용성**: 여러 리전에서 대시보드 가용성이 필요한 경우입니다.
- **일관된 경험**: 리전에 관계없이 모든 사용자가 같은 대시보드를 보는 경우입니다.

## 아키텍처

이 시나리오에서는 모든 리전 인스턴스가 같은 브랜치의 같은 경로를 동기화합니다.

```text
┌─────────────────────────────────────────────┐
│ GitHub Repository                           │
│ Repository: your-org/grafana-manifests      │
│ Branch: main                                │
│                                             │
│ grafana-manifests/                          │
│ └── shared/                                 │
│     ├── dashboard-global.json               │
│     ├── dashboard-metrics.json              │
│     └── dashboard-logs.json                 │
└─────────────────────────────────────────────┘
          ↕                           ↕
   Git Sync (shared/)          Git Sync (shared/)
          ↕                           ↕
┌────────────────────┐      ┌────────────────────┐
│ US Region          │      │ EU Region          │
│ Grafana            │      │ Grafana            │
│                    │      │                    │
│ Repository:        │      │ Repository:        │
│ - path: shared/    │      │ - path: shared/    │
└────────────────────┘      └────────────────────┘
```

## 저장소 구조

다음 예제는 대시보드가 Git과 모든 리전 인스턴스에서 어떻게 나타나는지 보여 줍니다.

**Git:**

```text
your-org/grafana-manifests
└── shared/
    ├── dashboard-global.json
    ├── dashboard-metrics.json
    └── dashboard-logs.json
```

**Grafana Dashboards 보기(모든 리전):**

```text
Dashboards
└── 📁 grafana-manifests/
    ├── Global Dashboard
    ├── Metrics Dashboard
    └── Logs Dashboard
```

- 모든 리전 인스턴스(US, EU 등)는 동일한 폴더 구조를 표시합니다.
- 모든 리전의 폴더 이름은 `grafana-manifests`로 같습니다.
- `shared/` 경로에서 동기화된 같은 대시보드가 모든 곳에 나타납니다.
- 모든 리전의 사용자가 제목이 같은 정확히 동일한 대시보드를 봅니다.

## 설정 매개변수

다음 매개변수로 모든 리전 인스턴스를 설정합니다.

- **Repository**: `your-org/grafana-manifests`
- **Branch**: `main`
- **Path**: `shared/`

## 작동 방식

어느 리전에서든 변경한 내용은 Git을 통해 다른 리전에 전달됩니다.

1. 모든 리전 인스턴스가 `shared/`에서 대시보드를 가져옵니다.
2. 어느 리전에서든 변경하면 Git에 커밋됩니다.
3. 다른 리전은 다음 동기화 중에, 또는 웹훅을 사용하는 경우 즉시 업데이트를 가져옵니다.
4. 변경 사항은 동기화 간격에 따라 리전 전체로 전파됩니다.

## 고려 사항

이 시나리오를 실행할 때 다음 사항에 유의하세요.

- **쓰기 충돌**: 서로 다른 리전의 사용자가 같은 대시보드를 동시에 수정하면 마지막에 쓴 변경 사항이 우선합니다.
- **기본 리전**: 대시보드를 변경하는 기본 위치로 한 리전을 지정하는 것을 고려하세요.
- **전파 시간**: 변경 사항은 설정된 동기화 간격 안에 모든 리전으로 전파되며, 웹훅을 설정한 경우에는 즉시 전파됩니다.
- **네트워크 안정성**: 모든 리전이 Git 저장소에 안정적으로 연결되도록 하세요.

## 더 알아보기

자세한 내용은 다음 문서를 참고하세요.

- [고가용성 환경을 위한 Git Sync](high-availability.md)
- [Git Sync 핵심 개념](../key-concepts.md)
- [즉시 가져오기 및 대시보드 미리 보기](../git-sync-setup/set-up-extend.md)
- [사용량 및 성능 제한](../usage-limits.md)
