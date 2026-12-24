<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/git-sync/scenarios/dev-prod/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 개발 및 프로덕션 환경을 위한 Git Sync

개발과 프로덕션에 별도의 Grafana 인스턴스를 사용합니다. 각 인스턴스는 서로 다른 Git 위치와 동기화되어 프로덕션에 적용하기 전에 대시보드를 테스트할 수 있습니다.

시작하기 전에 다음을 갖추었는지 확인하세요.

- [호환되는 Git 제공업체](../usage-limits.md#compatible-git-providers)에 호스팅된 Git 저장소
- [Git Sync 설정 사전 요구 사항](../git-sync-setup/set-up-before.md)을 충족하는 개발용 하나와 프로덕션용 하나, 총 두 개의 Grafana 인스턴스

## 용도

다음과 같은 상황에서 이 시나리오를 사용하세요.

- **단계적 배포**: 프로덕션 배포 전에 대시보드 변경 사항을 테스트해야 하는 경우입니다.
- **변경 관리**: 대시보드가 프로덕션에 적용되기 전에 승인이 필요한 경우입니다.
- **품질 보증**: 비프로덕션 환경에서 대시보드 기능을 확인하는 경우입니다.
- **위험 완화**: 프로덕션 대시보드가 손상될 위험을 최소화하는 경우입니다.

## 아키텍처

이 시나리오에서는 각 인스턴스가 같은 브랜치의 서로 다른 경로를 동기화합니다.

```text
┌──────────────────────────────────────────────────────────────┐
│ GitHub Repository                                            │
│ Repository: your-org/grafana-manifests                       │
│ Branch: main                                                 │
│                                                              │
│ grafana-manifests/                                           │
│ ├── dev/                                                     │
│ │   ├── dashboard-new.json        ← Development dashboards   │
│ │   └── dashboard-test.json                                  │
│ │                                                            │
│ └── prod/                                                    │
│     ├── dashboard-stable.json     ← Production dashboards    │
│     └── dashboard-approved.json                              │
└──────────────────────────────────────────────────────────────┘
          ↕                                     ↕
   Git Sync (dev/)                       Git Sync (prod/)
          ↕                                     ↕
┌───────────────────────┐             ┌───────────────────────┐
│ Dev Grafana           │             │ Prod Grafana          │
│                       │             │                       │
│ Repository:           │             │ Repository:           │
│ - path: dev/          │             │ - path: prod/         │
│                       │             │                       │
│ Creates folder:       │             │ Creates folder:       │
│ "grafana-manifests"   │             │ "grafana-manifests"   │
└───────────────────────┘             └───────────────────────┘
```

## 저장소 구조

다음 예제는 대시보드가 Git과 각 Grafana 인스턴스에서 어떻게 나타나는지 보여 줍니다.

**Git:**

```text
your-org/grafana-manifests
├── dev/
│   ├── dashboard-new.json
│   └── dashboard-test.json
└── prod/
    ├── dashboard-stable.json
    └── dashboard-approved.json
```

**Grafana Dashboards 보기:**

**개발 인스턴스:**

```text
Dashboards
└── 📁 grafana-manifests/
    ├── New Dashboard
    └── Test Dashboard
```

**프로덕션 인스턴스:**

```text
Dashboards
└── 📁 grafana-manifests/
    ├── Stable Dashboard
    └── Approved Dashboard
```

- 두 인스턴스 모두 각 인스턴스의 Repository 리소스 표시 이름인 `grafana-manifests`라는 제목의 폴더를 생성합니다.
- 각 인스턴스는 설정된 경로(`dev/` 또는 `prod/`)의 대시보드만 표시합니다.
- 대시보드는 JSON 파일의 제목으로 나타납니다.

## 설정 매개변수

다음 매개변수로 각 인스턴스를 설정합니다.

**개발 인스턴스:**

- **Repository**: `your-org/grafana-manifests`
- **Branch**: `main`
- **Path**: `dev/`

**프로덕션 인스턴스:**

- **Repository**: `your-org/grafana-manifests`
- **Branch**: `main`
- **Path**: `prod/`

## 작동 방식

대시보드는 Git을 통해 개발에서 프로덕션으로 이동합니다.

1. 개발자가 개발 환경에서 대시보드를 생성하고 수정합니다.
2. Git Sync가 변경 사항을 `dev/`에 커밋합니다.
3. Git에서 변경 사항을 검토합니다.
4. 승인된 대시보드를 `dev/`에서 `prod/`로 승격합니다.
5. 프로덕션이 `prod/`에서 동기화합니다.
6. 프로덕션 대시보드가 업데이트됩니다.

## 대안: 브랜치 사용하기

서로 다른 경로를 사용하는 대신 인스턴스가 서로 다른 브랜치를 사용하도록 설정할 수 있습니다.

**개발 인스턴스:**

- **Repository**: `your-org/grafana-manifests`
- **Branch**: `develop`
- **Path**: `grafana/`

**프로덕션 인스턴스:**

- **Repository**: `your-org/grafana-manifests`
- **Branch**: `main`
- **Path**: `grafana/`

이 방식에서는 다음과 같습니다.

- 개발 변경 사항은 `develop` 브랜치로 들어갑니다.
- Git 병합 또는 풀 리퀘스트 워크플로를 사용하여 `develop`에서 `main`으로 변경 사항을 승격합니다.
- 프로덕션은 `main` 브랜치에서 자동으로 동기화합니다.

## 대안: 더 엄격한 격리를 위해 별도의 저장소 사용하기

더 엄격하게 격리하려면 완전히 분리된 저장소를 사용하세요.

**개발 인스턴스:**

- **Repository**: `your-org/grafana-manifests-dev`
- **Branch**: `main`
- **Path**: `grafana/`

**프로덕션 인스턴스:**

- **Repository**: `your-org/grafana-manifests-prod`
- **Branch**: `main`
- **Path**: `grafana/`

## 더 알아보기

자세한 내용은 다음 문서를 참고하세요.

- [Git Sync를 사용하는 테스트 샌드박스](testing-sandboxes.md)
- [Git Sync 핵심 개념](../key-concepts.md)
- [Git Sync 설정하기](../git-sync-setup/index.md)
- [Git 저장소 보호 설정하기](../permissions-git.md)
