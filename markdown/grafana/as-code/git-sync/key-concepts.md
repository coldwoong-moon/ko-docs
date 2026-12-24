<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/git-sync/key-concepts/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Git Sync 핵심 개념

!!! note

    Git Sync 기능은 계속 발전하고 있습니다. 지원이 필요하거나 문제를 발견하면 [Grafana에 문의](https://grafana.com/help/)하여 이 기능을 개선하는 데 도움을 주세요.

Git Sync를 사용하기 전에 Git Sync의 주요 구성 요소가 어떻게 연관되는지 이해하세요.

- [Grafana 인스턴스](#grafana-instance)
- [Git 저장소](#git-repository)
- [Git Sync 연결 리소스](#git-sync-connection-resource)
- [Git Sync 저장소 리소스](#git-sync-repository-resource)

## Grafana 인스턴스

Grafana 인스턴스는 실행 중인 Grafana 서버입니다. 여러 인스턴스는 다음을 수행할 수 있습니다.

- 서로 다른 Repository 설정을 사용하여 같은 Git 저장소에 연결합니다.
- 같은 저장소의 서로 다른 브랜치에서 동기화합니다.
- 같은 저장소 안의 서로 다른 경로에서 동기화합니다.
- 서로 다른 저장소에서 동기화합니다.

## Git 저장소

Git 저장소는 Grafana 인스턴스와 동기화할 외부 저장소입니다. Git 저장소는 여러 가지 방식으로 구성할 수 있습니다.

- 단일 브랜치, 여러 경로: 용도별로 다른 디렉터리를 사용합니다. 예: `dev/`, `prod/`, `team-a/`
- 여러 브랜치: 환경이나 팀별로 다른 브랜치를 사용합니다. 예: `main`, `develop`, `team-a`
- 여러 저장소: 팀이나 환경별로 별도의 저장소를 사용합니다.

### Git Sync 저장소의 유연한 설정

Git Sync 저장소는 저장소 URL, 브랜치, 경로의 다양한 조합을 지원합니다.

- 서로 다른 Git 저장소: 각 환경이나 팀이 자체 저장소를 사용할 수 있습니다.
    - 인스턴스 A: `repository: your-org/grafana-prod`
    - 인스턴스 B: `repository: your-org/grafana-dev`
- 서로 다른 브랜치: 같은 저장소 안에서 별도의 브랜치를 사용합니다.
    - 인스턴스 A: `repository: your-org/grafana-manifests, branch: main`
    - 인스턴스 B: `repository: your-org/grafana-manifests, branch: develop`
- 서로 다른 경로: 같은 저장소 안에서 서로 다른 디렉터리 경로를 사용합니다.
    - 인스턴스 A: `repository: your-org/grafana-manifests, branch: main, path: production/`
    - 인스턴스 B: `repository: your-org/grafana-manifests, branch: main, path: development/`
- 모든 조합: 워크플로 요구 사항에 따라 자유롭게 조합합니다.

## Git Sync 연결 리소스

연결은 Grafana와 외부 Git 제공업체 간의 인증 구성으로, 개인 액세스 토큰이나 정적 토큰으로 인증하지 않는 경우에 필요합니다. 연결을 사용하여 외부 저장소에 대한 접근 권한을 부여하고 Git Sync용 자격 증명을 생성하거나 갱신합니다. 하나의 연결을 여러 저장소에서 재사용할 수 있습니다.

예를 들어 GitHub App으로 인증하는 경우 연결은 앱 설치를 나타냅니다. Grafana는 이 연결을 사용하여 GitHub에 인증하고, 액세스 토큰을 생성하고, 사용자를 대신하여 저장소 접근 권한을 부여합니다.

연결 리소스에는 다음이 포함됩니다.

- 외부 제공업체 설정: Grafana가 Git 제공업체와 통신하는 데 사용하는 인증 메커니즘입니다(예: GitHub App).
- 제공업체 권한 부여 또는 설치: Grafana가 제공업체에 토큰을 요청할 수 있게 해 주는 권한이 부여된 엔터티입니다.
- 저장소 접근 범위: 연결(즉, Grafana)이 Git 제공업체에서 접근할 권한이 있는 저장소의 집합입니다.

## Git Sync 저장소 리소스

저장소 리소스는 Git Sync를 통한 Git 저장소와 Grafana 인스턴스 간의 연결을 정의하는 Grafana 설정 객체입니다.

- Grafana 인스턴스와 동기화할 Git 저장소
- 사용할 브랜치
- 동기화할 디렉터리 경로
- 동기화 동작과 워크플로

각 저장소 리소스는 Grafana 인스턴스와 Git의 특정 위치 간에 양방향 동기화를 생성합니다.

## Git Sync의 작동 방식

Git Sync는 양방향이며 저장소 리소스를 Grafana 인스턴스와 동기화합니다. Grafana UI와 동기화된 GitHub 저장소 양쪽에서 프로비저닝된 리소스를 수정할 수 있으며, 변경 사항은 두 곳에 모두 반영됩니다.

1. Grafana가 지정된 Git 위치(저장소, 브랜치, 경로)를 모니터링합니다.
2. Grafana가 Dashboards에 Repository 리소스의 표시 이름을 제목으로 하는 폴더를 생성합니다.
3. Grafana가 이 폴더 안에 Git의 대시보드 JSON 파일로부터 대시보드를 생성합니다.
4. Grafana가 UI에서 변경한 대시보드를 Git에 다시 커밋합니다.
5. Grafana가 Git에서 변경된 대시보드를 가져와 UI의 대시보드를 업데이트합니다.
6. 동기화는 (설정 가능한) 정기적인 간격으로 수행되며, 웹훅을 사용하면 즉시 수행됩니다.

프로비저닝된 대시보드는 **Dashboards** 아래에 폴더로 정리되어 있습니다.

Git Sync는 소스에서 Grafana에 리소스를 생성하는 *프로비저닝*만 하는 것이 아닙니다. 이후에도 Grafana의 리소스와 저장소의 파일을 동기화된 상태로 유지하므로 리소스를 *관리*하기도 합니다. Grafana UI와 Git Sync 문서에서는 이러한 리소스를 프로비저닝된 리소스라고 합니다. 자세한 내용은 [프로비저닝된 리소스와 관리형 리소스](../resources/index.md#provisioned-and-managed-resources)를 참고하세요.

### Grafana가 프로비저닝된 리소스를 식별하는 방법

Grafana는 Git Sync가 생성하는 모든 리소스에 `repo`로 설정된 `grafana.app/managedBy`, 저장소 이름이 담긴 `grafana.app/managerId`, 리소스의 원본 파일이 담긴 `grafana.app/sourcePath`를 표시합니다.
이러한 어노테이션 덕분에 리소스가 UI에 프로비저닝된 것으로 표시되고, UI에서 변경한 내용이 커밋으로 저장소에 다시 전송됩니다. 어노테이션을 제거하면 Git Sync는 리소스 업데이트를 중지합니다.

다른 코드형 도구에 대해서는 [관리형 리소스 다루기](../resources/manage-resources.md)를, 어노테이션 자체에 대해서는 [어노테이션 레퍼런스](../resources/manage-resources.md#annotations-reference)를 참고하세요.

### 동기화 대상

Git Sync를 사용하면 동기화된 리소스를 Grafana에 두 가지 방식으로 배치할 수 있습니다.

- **폴더 동기화**: Grafana가 Repository 리소스의 표시 이름을 제목으로 하는 폴더를 생성하고 동기화된 모든 리소스를 그 안에 배치합니다. 저장소의 하위 디렉터리는 해당 폴더 안의 하위 폴더가 됩니다. **이것이 기본 동작입니다**. 표시 이름은 설정 중에 지정하거나, Git Sync를 코드로 설정하는 경우 `spec.title`로 지정합니다. 설정 마법사에서 기본값은 저장소 경로입니다(예: `your-org/grafana-manifests`).
- **폴더 없는 동기화**: Grafana가 래퍼 폴더를 생성하지 않고 동기화된 리소스를 최상위 수준에 배치합니다. 저장소 경로 루트의 파일은 최상위 리소스가 되고, 하위 디렉터리는 최상위 폴더가 됩니다.

각 저장소의 리소스를 전용 폴더 아래에 함께 그룹화하려면 폴더 동기화를 사용하세요. 프로비저닝된 리소스가 저장소 폴더 안에 중첩되지 않고 Dashboards 보기의 최상위에 나타나게 하려면 폴더 없는 동기화를 사용하세요.

두 모드는 서로 공존할 수 있으며 Git Sync로 관리되지 않는 리소스와도 공존할 수 있습니다.

다음 예제는 같은 저장소를 사용하여 같은 파일이 각 모드에서 어떻게 나타나는지 보여 줍니다.

`grafana-manifests` 저장소는 `grafana/` 경로에서 동기화합니다.

```
your-org/grafana-manifests/
└── grafana/
    ├── cpu-metrics.json
    └── team-platform/
        ├── _folder.json
        └── memory-usage.json
```

`_folder.json` 파일은 `team-platform` 폴더의 안정적인 UID와 표시 이름을 저장하므로, 저장소에서 폴더를 옮기거나 이름을 바꿔도 폴더의 식별자와 권한이 유지됩니다. 자세한 내용은 [Git Sync 폴더 메타데이터 파일](use-git-sync.md#the-git-sync-folder-metadata-file)을 참고하세요.

인스턴스에는 수동으로 생성한 **Ops** 폴더와 **Ad-hoc dashboard**처럼 Git Sync로 관리되지 않는 콘텐츠도 있습니다.

**폴더 동기화를 사용하면** 저장소 폴더가 동기화된 리소스를 감싸며, 프로비저닝되지 않은 콘텐츠와 나란히 표시됩니다.

```
Dashboards
├── 📁 grafana-manifests/      ← managed by Git Sync
│   ├── CPU Metrics Dashboard
│   └── 📁 team-platform/
│       └── Memory Usage Dashboard
├── 📁 Ops/                    ← not managed by Git Sync
│   └── Ops dashboard
└── Ad-hoc dashboard           ← not managed by Git Sync
```

**폴더 없는 동기화를 사용하면** 같은 파일이 프로비저닝되지 않은 콘텐츠 옆의 최상위 수준에 매핑됩니다.

```
Dashboards
├── CPU Metrics Dashboard      ← managed by Git Sync
├── 📁 team-platform/          ← managed by Git Sync
│   └── Memory Usage Dashboard
├── 📁 Ops/                    ← not managed by Git Sync
│   └── Ops dashboard
└── Ad-hoc dashboard           ← not managed by Git Sync
```

폴더 없는 동기화는 자신이 프로비저닝하는 리소스만 관리합니다. 프로비저닝되지 않은 **Ops** 폴더와 **Ad-hoc dashboard**는 그대로 유지됩니다.

### 여러 개의 폴더 없는 저장소

폴더 없는 동기화는 래퍼 폴더를 생성하지 않으므로 여러 폴더 없는 저장소가 동시에 최상위 수준으로 동기화할 수 있습니다. 각 저장소는 자신이 프로비저닝하는 리소스만 관리합니다.

```
Dashboards
├── CPU Metrics Dashboard      ← managed by grafana-manifests
├── 📁 team-platform/          ← managed by grafana-manifests
│   └── Memory Usage Dashboard
├── Billing Overview           ← managed by finance-dashboards
├── 📁 invoices/               ← managed by finance-dashboards
│   └── Monthly Invoices
└── Ad-hoc dashboard           ← not managed by Git Sync
```

## Git Sync 상태

Grafana 인스턴스는 다음 Git Sync 상태 중 하나일 수 있습니다.

- **프로비저닝되지 않음**: 인스턴스의 어떤 리소스도 Git Sync로 관리되지 않습니다.
- **부분적으로 프로비저닝됨**: 일부 리소스가 Git Sync로 제어됩니다.
- **완전히 프로비저닝됨**: 지원되는 모든 리소스 유형이 Git Sync로 관리됩니다. 지원되지 않는 리소스는 **관리되지 않습니다**.

## 예제: 저장소, 브랜치, 경로의 관계

다음은 저장소, 브랜치, 경로 개념이 함께 작동하는 방식을 보여 주는 예제입니다.

**설정:**

- **Repository**: `your-org/grafana-manifests`
- **Branch**: `main`
- **Path**: `team-platform/grafana/`

**Git(`main` 브랜치):**

```
your-org/grafana-manifests/
├── .git/
├── README.md
├── team-platform/
│   └── grafana/
│       ├── cpu-metrics.json       ← Synced
│       ├── memory-usage.json      ← Synced
│       └── disk-io.json           ← Synced
├── team-data/
│   └── grafana/
│       └── pipeline-stats.json    ← Not synced (different path)
└── other-files.txt                ← Not synced (outside path)
```

**Grafana Dashboards 보기:**

```
Dashboards
└── 📁 grafana-manifests/
    ├── CPU Metrics Dashboard
    ├── Memory Usage Dashboard
    └── Disk I/O Dashboard
```

**핵심 요점:**

- Grafana는 지정된 경로(`team-platform/grafana/`) 안의 파일만 동기화합니다.
- Grafana는 다른 경로나 저장소 루트에 있는 파일을 무시합니다.
- Grafana의 폴더 제목은 Repository 리소스의 표시 이름에서 가져옵니다.
- 대시보드 제목은 파일 이름이 아니라 JSON 파일 내용에서 가져옵니다.
