<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/git-sync/scenarios/testing-sandboxes/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Git Sync를 사용하는 테스트 샌드박스

변경할 때마다 풀 리퀘스트를 열지 않고 사용자가 직접 푸시할 수 있는 샌드박스 브랜치를 사용합니다. 샌드박스 브랜치는 단기 프로젝트와 실험을 위한 마찰이 적은 공간이면서도 모든 대시보드의 버전을 Git에서 관리합니다. 작업이 준비되면 `main` 브랜치로 승격합니다.

샌드박스는 [`write` 워크플로](../git-sync-setup/set-up-code.md#configuration-parameters)가 활성화된 상태로 Grafana와 동기화되는 같은 저장소의 브랜치입니다. `write` 워크플로를 사용하면 대시보드를 저장할 때 샌드박스 브랜치에 직접 커밋되므로 Git Sync 없이 Grafana를 사용하는 것과 비슷한 편집 경험을 제공합니다. 차이점은 Git Sync가 여전히 모든 변경 사항을 Git에 커밋하므로 작업이 손실되지 않고 Git이 전체 기록을 유지한다는 것입니다.

이 시나리오에서는 모두가 작업하는 하나의 **공유** 샌드박스 브랜치를 사용합니다. 공유 샌드박스는 작업하는 사용자 수에 관계없이 하나의 Repository 연결만 사용하므로 저장소 연결 제한 안에 충분히 머무를 수 있습니다. 더 엄격한 격리가 필요하면 대신 각 사용자에게 자체 샌드박스 브랜치를 제공할 수 있습니다. [개별 샌드박스 또는 공유 샌드박스](#individual-or-shared-sandboxes)를 참고하세요.

시작하기 전에 다음을 갖추었는지 확인하세요.

- 브랜치와 브랜치 보호 규칙을 생성할 권한이 있는, [호환되는 Git 제공업체](../usage-limits.md#compatible-git-providers)에 호스팅된 Git 저장소
- [Git Sync 설정 사전 요구 사항](../git-sync-setup/set-up-before.md)을 충족하는 Grafana 인스턴스

## 용도

다음과 같은 상황에서 이 시나리오를 사용하세요.

- **단기 프로젝트**: 프로덕션에 적용될 수도 있고 아닐 수도 있는 작업을 위한 임시 공간이 필요한 경우입니다.
- **공유 실험**: 팀이 공유 프로덕션 대시보드에 영향을 주지 않고 한 공간에서 자유롭게 실험하는 경우입니다.
- **빠른 반복 작업**: 프로비저닝되지 않은 인스턴스처럼 마찰이 적은 편집을 원하면서도 Git 기록의 안전성이 필요한 경우입니다.
- **단계적 승격**: 샌드박스에서 개발한 다음 완료된 작업을 `main` 브랜치로 승격하는 경우입니다.

## 아키텍처

이 시나리오에서는 Grafana 인스턴스가 `write` 워크플로로 샌드박스 브랜치를 동기화하고, `main` 브랜치에는 승격된 작업이 있습니다.

```text
┌──────────────────────────────────────────────────────────────┐
│ GitHub Repository                                            │
│ Repository: your-org/grafana-manifests                       │
│                                                              │
│ Branch: main          ← Promoted, reviewed work              │
│ └── grafana/                                                 │
│     ├── dashboard-stable.json                                │
│     └── dashboard-approved.json                              │
│                                                              │
│ Branch: sandbox       ← Direct pushes, shared experiments    │
│ └── grafana/                                                 │
│     ├── alice/dashboard-wip.json                             │
│     └── bob/dashboard-test.json                              │
└──────────────────────────────────────────────────────────────┘
                               ↕
                     Git Sync (write workflow)
                               ↕
                  ┌─────────────────────────┐
                  │ Grafana Instance        │
                  │                         │
                  │ Repository Resource:    │
                  │ - branch: sandbox       │
                  │ - path: grafana/        │
                  │ - workflows: [write]    │
                  │                         │
                  │ Save = direct commit    │
                  │ to sandbox              │
                  └─────────────────────────┘
```

## 저장소 구조

다음 예제는 브랜치가 Git에서 어떻게 나타나는지, 그리고 샌드박스 브랜치가 Grafana에서 어떻게 나타나는지 보여 줍니다.

**Git:**

```text
your-org/grafana-manifests
├── (branch: main)
│   └── grafana/
│       ├── dashboard-stable.json
│       └── dashboard-approved.json
└── (branch: sandbox)
    └── grafana/
        ├── alice/
        │   └── dashboard-wip.json
        └── bob/
            └── dashboard-test.json
```

**Grafana Dashboards 보기(`sandbox`와 동기화됨):**

```text
Dashboards
└── 📁 grafana-manifests/
    ├── 📁 alice/
    │   └── Work in Progress Dashboard
    └── 📁 bob/
        └── Test Dashboard
```

- Repository 리소스의 표시 이름인 `grafana-manifests`라는 제목의 폴더에 샌드박스 브랜치에서 동기화된 대시보드가 들어 있습니다.
- 사용자는 공유 브랜치 안에서 작업을 분리하기 위해 `alice/`, `bob/` 같은 하위 폴더를 생성할 수 있습니다. 하위 폴더는 동기화된 경로 아래의 하위 디렉터리에 매핑되므로 추가 Repository 연결이 필요하지 않습니다.
- 설정된 브랜치와 경로에 있는 대시보드만 인스턴스에 나타납니다.
- 대시보드를 저장하면 샌드박스 브랜치에 직접 커밋됩니다.

## 설정 매개변수

샌드박스 브랜치와 동기화하도록 Repository 리소스를 설정하고 `write` 워크플로를 활성화합니다.

- **Repository**: `your-org/grafana-manifests`
- **Branch**: `sandbox`
- **Path**: `grafana/`
- **Workflows**: `write`

Repository 리소스에서는 다음과 같습니다.

```yaml
spec:
  github:
    url: 'https://github.com/your-org/grafana-manifests'
    branch: 'sandbox'
    path: grafana/
  workflows:
    - write
```

!!! note

    `write` 워크플로만 활성화하면 대시보드를 저장할 때 항상 샌드박스 브랜치에 직접 커밋됩니다. 사용자가 Grafana에서 풀 리퀘스트도 열 수 있게 하려면 `branch` 워크플로를 추가하세요: `workflows: [write, branch]`. 자세한 내용은 [설정 매개변수](../git-sync-setup/set-up-code.md#configuration-parameters)를 참고하세요.

## 작동 방식

1. 저장소에 샌드박스 브랜치를 생성합니다(예: `sandbox`).
2. `write` 워크플로를 활성화하여 해당 브랜치를 동기화하는 Repository 리소스를 설정합니다.
3. 사용자가 Grafana에서 대시보드를 생성하고 편집합니다. 선택적으로 자체 하위 폴더를 사용할 수 있습니다. 저장할 때마다 샌드박스 브랜치에 직접 커밋됩니다.
4. Git Sync 없이 Grafana를 사용하는 것과 비슷하지만 Git Sync가 모든 변경 사항을 Git에 커밋합니다.
5. 작업이 준비되면 `main` 브랜치로 승격합니다. [샌드박스를 main으로 승격하기](#promote-a-sandbox-to-main)를 참고하세요.

## 개별 샌드박스 또는 공유 샌드박스

샌드박스를 모두와 공유하거나 단일 사용자로 범위를 제한할 수 있습니다. 각 샌드박스는 자체 Repository 연결을 통해 동기화되는 브랜치이므로 저장소 연결 제한이 선택에 영향을 줍니다. 제한은 Grafana Cloud Free에서 1개, 다른 Grafana Cloud 등급에서 10개, 자체 관리형 Grafana에서 기본 10개이며 자체 관리형에서는 `max_repositories`로 변경할 수 있습니다. Grafana Cloud Free에서는 샌드박스가 유일한 연결을 사용하므로 같은 스택에서 `main`을 함께 동기화할 수 없습니다. 자세한 내용은 [사용량 및 성능 제한](../usage-limits.md)을 참고하세요.

- **공유 샌드박스(권장)**: 모든 사용자가 공유하는 하나의 Repository 연결을 통해 동기화되는 `sandbox` 같은 단일 브랜치를 사용합니다. 작업하는 사용자 수에 관계없이 하나의 연결만 사용하므로 사용자가 아무리 많아도 확장됩니다. 공유 브랜치 안에서 어느 정도 정리하려면 하위 폴더(예: `alice/`, `bob/`)로 사용자의 작업을 분리하세요. 단점은 모두가 같은 브랜치에 커밋하므로 격리 수준이 낮다는 것입니다. 위에서 설명한 구성이 이에 해당합니다.
- **개별 샌드박스**: 각 사용자에게 `sandbox/alice`, `sandbox/bob` 같은 자체 브랜치를 제공하고 각각 별도의 Repository 연결을 통해 동기화합니다. 이 방식은 가장 높은 격리를 제공하지만 샌드박스마다 연결을 하나씩 소비하므로 사용자별 샌드박스는 많은 사용자로 확장되지 않습니다. 소수의 활성 사용자나 단기 프로젝트에만 사용하고, 작업을 마치면 브랜치와 연결을 삭제하여 연결을 확보하세요.

두 방식 모두 같은 방법으로 `main`으로 승격합니다. [샌드박스를 main으로 승격하기](#promote-a-sandbox-to-main)를 참고하세요.

## 샌드박스 브랜치 보호하기

샌드박스 브랜치는 직접 푸시를 허용하지만 파괴적인 작업으로부터는 보호해야 합니다. Git 제공업체에서 샌드박스 브랜치에 대한 강제 푸시를 차단하세요.

강제 푸시는 브랜치 기록을 다시 쓰며 Git Sync가 의존하는 커밋을 조용히 폐기할 수 있습니다. 강제 푸시를 차단하면 기록이 추가 전용으로 유지되므로 Grafana와 Git이 일관된 상태를 유지하고, 대시보드가 현재 상태에 도달한 과정을 항상 추적할 수 있습니다.

- **GitHub**: 샌드박스 브랜치(예: `sandbox`, 개별 샌드박스를 사용하는 경우 `sandbox/*` 패턴)에 브랜치 보호 규칙(또는 규칙 세트)을 추가하고 **Allow force pushes**를 비활성화합니다.
- **GitLab**: 샌드박스 브랜치를 보호된 브랜치로 설정하고 강제 푸시를 허용하지 않습니다.
- **Bitbucket**: 샌드박스 브랜치에 기록 다시 쓰기를 방지하는 브랜치 권한을 추가합니다.

일반적으로 샌드박스 브랜치에서는 사용자가 직접 푸시할 수 있도록 풀 리퀘스트를 선택 사항으로 두면서 강제 푸시는 차단합니다.

## 샌드박스를 main으로 승격하기

샌드박스 작업이 준비되면 `main` 브랜치로 승격합니다. 모든 것이 이미 Git에 있으므로 승격은 표준 Git 작업입니다. 검토 요구 사항에 맞는 옵션을 선택하세요.

### 옵션 1: 샌드박스 브랜치에서 풀 리퀘스트 열기(권장)

Git 제공업체를 사용하여 샌드박스 브랜치에서 `main`으로 풀 리퀘스트를 엽니다.

1. Git 제공업체에서 `sandbox`에서 `main`으로 풀 리퀘스트를 엽니다.
2. 일반 Git diff로 변경 사항을 검토하고 필요에 따라 승인을 요청합니다.
3. 풀 리퀘스트를 병합합니다. `main`을 동기화하는 인스턴스가 다음 동기화 때 승격된 대시보드를 가져옵니다.

이렇게 하면 `main`에 도달하는 모든 항목에 대한 전체 검토 및 감사 추적이 유지되며, `main`이 프로덕션에 공급되는 경우 권장되는 방법입니다.

샌드박스 Repository 리소스에서 `branch` 워크플로도 활성화하면 사용자가 Git 제공업체로 전환하는 대신 저장할 때 Grafana에서 직접 이러한 풀 리퀘스트를 열 수 있습니다.

### 옵션 2: 선택한 변경 사항을 체리픽하거나 병합하기

일부 대시보드만 준비된 경우 전체 브랜치를 병합하는 대신 선택적으로 승격합니다.

1. 샌드박스 브랜치의 관련 커밋을 `main`을 기반으로 하는 브랜치에 체리픽하거나 특정 대시보드 파일을 복사합니다.
2. `main`으로 풀 리퀘스트를 열고 검토합니다.
3. 병합하여 승격을 완료합니다.

공유 샌드박스에 완료된 작업과 실험적인 작업이 섞여 있을 때 이 방법을 사용하세요.

### 옵션 3: 별도의 인스턴스 또는 경로를 통해 승격하기

프로덕션 인스턴스가 `main`을 동기화하는 경우 샌드박스를 승격 흐름의 개발 단계로 취급합니다.

1. (`write` 워크플로로 샌드박스 브랜치와 동기화되는) 샌드박스 인스턴스에서 개발합니다.
2. 풀 리퀘스트를 사용하거나(옵션 1) `main` 경로에 파일을 복사하여 승인된 대시보드를 `main`으로 승격합니다.
3. `main`을 동기화하는 프로덕션 인스턴스가 자동으로 업데이트됩니다.

이는 샌드박스 브랜치가 개발 단계 역할을 하는 [개발 및 프로덕션 환경](dev-prod.md) 시나리오와 같습니다.

### 옵션 4: Grafana UI에서 승격하기

두 번째 Repository 연결이 `main` 브랜치를 같은 인스턴스의 폴더 또는 별도의 인스턴스와 동기화하는 경우, 사용자는 Git을 건드리지 않고 Grafana에서 직접 대시보드를 옮길 수 있습니다.

- **사본 저장**: 샌드박스 대시보드를 열고 **Save as**(사본 저장)를 선택한 다음 `main` 브랜치로 뒷받침되는 폴더를 대상으로 선택합니다. Git Sync가 사본을 `main`에 커밋합니다.
- **대시보드 가져오기**: 샌드박스에서 대시보드를 내보낸(JSON으로 **Export**) 다음 **Dashboards > New > Import**를 사용하여 `main` 브랜치로 뒷받침되는 폴더에 저장합니다. Git Sync가 대시보드를 `main`에 커밋합니다.

이 방법은 전적으로 UI에서 작업하는 것을 선호하는 사용자에게 적합합니다. 이러한 경로는 풀 리퀘스트 없이 `main`에 커밋하므로 `main`이 직접 쓰기를 허용하는 경우에만 사용하세요. `main`에 검토가 필요하면 옵션 1을 사용하는 것이 좋습니다.

승격 후에는 단기 샌드박스 브랜치를 삭제하거나, 장기적으로 유지되는 공유 샌드박스에서 반복 작업을 계속할 수 있습니다.

## 더 알아보기

자세한 내용은 다음 문서를 참고하세요.

- [개발 및 프로덕션 환경을 위한 Git Sync](dev-prod.md)
- [Git Sync 핵심 개념](../key-concepts.md)
- [코드로 Git Sync 설정하기](../git-sync-setup/set-up-code.md)
- [프로비저닝된 대시보드 관리하기](../provisioned-dashboards.md)
- [사용량 및 성능 제한](../usage-limits.md)
