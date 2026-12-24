<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/git-sync/scenarios/single-instance/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 단일 인스턴스 Git Sync

Git 저장소와 동기화되는 단일 Grafana 인스턴스를 사용합니다. 이는 Git Sync의 기초이며 양방향 동기화를 이해하는 데 도움이 됩니다.

시작하기 전에 다음을 갖추었는지 확인하세요.

- [호환되는 Git 제공업체](../usage-limits.md#compatible-git-providers)에 호스팅된 Git 저장소
- [Git Sync 설정 사전 요구 사항](../git-sync-setup/set-up-before.md)을 충족하는 Grafana 인스턴스

## 용도

다음과 같은 상황에서 이 시나리오를 사용하세요.

- **시작하기**: 복잡한 시나리오를 구현하기 전에 Git Sync가 작동하는 방식을 배우고 싶은 경우입니다.
- **개인 프로젝트**: 개별 개발자가 자신의 대시보드를 관리하는 경우입니다.
- **소규모 팀**: 환경이 하나이고 복잡한 워크플로가 없는 경우입니다.
- **개발 환경**: 빠른 프로토타이핑과 테스트가 필요한 경우입니다.

## 아키텍처

이 시나리오에서는 하나의 Repository 리소스가 단일 Grafana 인스턴스를 한 브랜치의 한 경로에 연결합니다.

```text
┌─────────────────────────────────────────────┐
│ GitHub Repository                           │
│ Repository: your-org/grafana-manifests      │
│ Branch: main                                │
│                                             │
│ grafana-manifests/                          │
│ └── grafana/                                │
│     ├── dashboard-1.json                    │
│     ├── dashboard-2.json                    │
│     └── dashboard-3.json                    │
└─────────────────────────────────────────────┘
                       ↕
             Git Sync (bidirectional)
                       ↕
         ┌─────────────────────────────┐
         │ Grafana Instance            │
         │                             │
         │ Repository Resource:        │
         │ - url: grafana-manifests    │
         │ - branch: main              │
         │ - path: grafana/            │
         │                             │
         │ Creates folder:             │
         │ "grafana-manifests"         │
         └─────────────────────────────┘
```

## 저장소 구조

다음 예제는 같은 대시보드가 Git과 Grafana에서 어떻게 나타나는지 보여 줍니다.

**Git:**

```text
your-org/grafana-manifests
└── grafana/
    ├── dashboard-1.json
    ├── dashboard-2.json
    └── dashboard-3.json
```

**Grafana Dashboards 보기:**

```text
Dashboards
└── 📁 grafana-manifests/
    ├── Dashboard 1
    ├── Dashboard 2
    └── Dashboard 3
```

- `grafana-manifests`라는 제목의 폴더에 동기화된 모든 대시보드가 들어 있습니다. 폴더 제목은 Repository 리소스의 **Display name**에서 가져오며, Git Sync를 코드로 설정하는 경우에는 `spec.title`에서 가져옵니다. 설정 마법사에서 표시 이름의 기본값은 저장소 경로입니다(예: `your-org/grafana-manifests`). 이 예제에서는 더 짧은 `grafana-manifests`를 사용합니다.
- 대신 폴더 없는 동기화를 선택하면 Grafana가 이 폴더를 생성하지 않고 대시보드를 **Dashboards**의 최상위 수준에 배치합니다. [동기화 대상](../key-concepts.md#sync-targets)을 참고하세요.
- 각 JSON 파일은 대시보드가 되며 폴더 안에 제목과 함께 표시됩니다.
- 사용자는 이 폴더 구조로 정리된 대시보드를 탐색합니다.

## 설정 매개변수

다음 매개변수로 동기화하도록 Grafana 인스턴스를 설정합니다.

- **Repository**: `your-org/grafana-manifests`
- **Branch**: `main`
- **Path**: `grafana/`

## 작동 방식

Git Sync는 Grafana와 Git을 양방향으로 동기화된 상태로 유지합니다.

1. **Grafana에서 Git으로**: 사용자가 Grafana에서 대시보드를 생성하거나 수정하면 Git Sync가 변경 사항을 `main` 브랜치의 `grafana/` 디렉터리에 커밋합니다.
2. **Git에서 Grafana로**: `grafana/` 디렉터리에서 대시보드 JSON 파일을 추가하거나 수정하면 Git Sync가 이 변경 사항을 Grafana로 가져옵니다.

## 더 알아보기

자세한 내용은 다음 문서를 참고하세요.

- [Git Sync 핵심 개념](../key-concepts.md)
- [Git Sync 설정하기](../git-sync-setup/index.md)
- [개발 및 프로덕션 환경을 위한 Git Sync](dev-prod.md)
- [사용량 및 성능 제한](../usage-limits.md)
