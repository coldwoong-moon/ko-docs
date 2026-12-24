<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/git-sync/permissions-grafana/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Git Sync 권한 및 접근 제어

Git Sync가 올바르게 작동하려면 두 계층에서 권한을 설정해야 합니다.

- Grafana 수준에서는 이 문서에 설명된 대로 저장소 관리와 리소스 접근에 대한 권한을 설정합니다.
- Git 제공업체 수준에서는 저장소를 보호합니다. 자세한 내용은 [Git Sync용 저장소 보호](permissions-git.md)를 참고하세요.

## Grafana 역할 기반 권한

Git Sync는 다음 세 가지 수준이 있는 Grafana 표준 역할 기반 권한 모델과 통합됩니다.

1. **조직 수준:** `Admin`, `Editor`, `Viewer` 역할의 기본 권한입니다. 자세한 내용은 [역할 및 권한](../../administration/roles-and-permissions/index.md)을 참고하세요.
2. **폴더 수준:** 폴더 안의 모든 대시보드에도 적용됩니다. 자세한 내용은 [폴더 권한](../../visualizations/dashboards/manage-dashboards/index.md#folder-permissions)을 참고하세요.
3. **대시보드 수준:** 자세한 내용은 [대시보드 권한](../../visualizations/dashboards/manage-dashboards/index.md#manage-dashboard-permissions)을 참고하세요.

!!! note

    대시보드 수준 권한은 폴더 수준 권한을 재정의하고, 폴더 수준 권한은 조직 수준 역할을 재정의합니다.

Git Sync에는 다음이 적용됩니다.

- **권한은 동기화되지 않음**: 폴더와 대시보드 권한은 Grafana에서만 관리되며 Git과 동기화되지 않습니다. 저장소를 사용하는 각 Grafana 인스턴스에서 권한을 별도로 설정해야 합니다.
- **대시보드 변경**: 적절한 대시보드 또는 폴더 권한이 있는 사용자가 대시보드 콘텐츠를 수정하면 해당 변경 사항이 Git에 자동으로 동기화되거나, 브랜치 보호가 활성화된 경우 풀 리퀘스트가 생성됩니다.
- **폴더 구조**: 폴더 생성, 이름 변경, 삭제는 Git에 동기화됩니다.

## Git Sync에서 조직 수준 권한 사용하기

조직 수준 권한을 적용하면 사용자는 Git Sync로 다음을 수행할 수 있습니다.

### Admin 사용자

Grafana OSS/Enterprise에서 Git Sync 저장소와 연결을 설정하고 관리하려면 `Admin` 역할이 있어야 합니다. Grafana Cloud에서 이에 해당하는 역할은 조직 수준의 **Grafana Cloud Admin** 또는 **Admin**입니다.

Admin은 다음을 수행할 수 있습니다.

- 새 Git Sync 저장소와 연결 설정하기
- 저장소 설정(URL, 브랜치, 경로, 동기화 간격, 웹훅 설정) 업데이트하기
- 저장소 연결 삭제하기
- 인증 자격 증명과 Git 제공업체 연결 관리하기
- 동기화 작업(Git에서 가져오기)을 수동으로 트리거하기
- 동기화 상태, 로그, 통계 보기
- **Administration > General > Provisioning**에서 Provisioning 관리 UI에 접근하기

### Editor 사용자

`Editor` 역할이 있는 사용자는 프로비저닝된 대시보드와 폴더를 다룰 수 있습니다. 구체적으로 할 수 있는 작업은 할당된 폴더 수준 및 대시보드 수준 권한에 따라 다릅니다.

**조직 수준에서 할 수 있는 작업**:

- 풀 리퀘스트에서 대시보드 미리 보기 링크 보기
- 작업 API를 통해 풀 리퀘스트 열기를 포함하여 대시보드와 폴더 변경 사항을 Git에 푸시하기

!!! note

    **Admin만 수동 동기화(Git에서 가져오기)와 고아 리소스 정리를 트리거할 수 있습니다**. Editor는 자신의 변경 사항을 푸시할 수 있지만 필요할 때 Git에서 가져올 수는 없습니다. 자세한 내용은 [작업 동작과 필요한 권한](#job-actions-and-required-permissions)을 참고하세요.

**리소스 접근**은 폴더/대시보드 권한에 따라 다릅니다.

- **폴더 Editor 또는 Admin**: 폴더 안의 대시보드를 생성, 편집, 삭제하고 하위 폴더를 생성할 수 있습니다. 변경 사항은 Git에 동기화됩니다.
- **폴더 Viewer**: 해당 폴더 안의 대시보드를 보기만 할 수 있습니다.
- **대시보드 Editor 또는 Admin**: 특정 대시보드를 편집할 수 있습니다. (폴더 편집 권한이 없어도) 변경 사항은 Git에 동기화됩니다.
- **대시보드 Viewer**: 특정 대시보드를 보기만 할 수 있습니다.

Editor는 Provisioning 관리 UI나 저장소 설정에 접근할 필요가 없습니다. 자세한 내용은 [폴더 및 대시보드 권한 설정하기](#configure-folder-and-dashboard-permissions)와 [세분화된 접근 제어(RBAC) 설정하기](#configure-fine-grained-access-control-rbac)를 참고하세요.

### Viewer 사용자

`Viewer` 역할이 있는 사용자는 프로비저닝된 리소스를 볼 수 있습니다. 특정 대시보드와 폴더에 대한 접근은 할당된 권한에 따라 다릅니다.

**조직 수준에서 할 수 있는 작업**:

- `provisioning.settings:read` 권한으로 Git Sync 설정 읽기
- 풀 리퀘스트에서 대시보드 미리 보기 링크 보기

**리소스 접근**은 폴더와 대시보드 권한에 따라 다릅니다.

- **폴더 Viewer**: 해당 폴더 안의 모든 대시보드와 하위 폴더를 볼 수 있습니다.
- **대시보드 Viewer**: (폴더 접근 권한이 없어도) 특정 대시보드를 볼 수 있습니다.
- 대시보드를 편집하거나 Git Sync 저장소를 관리할 수 없습니다.

## 폴더 및 대시보드 권한 설정하기

폴더 수준 역할 권한은 프로비저닝된 리소스를 보거나, 편집하거나, 삭제할 수 있는 사람을 결정합니다.

이러한 역할은 사용자가 Git Sync 파일 엔드포인트를 통해 프로비저닝된 리소스와 상호 작용할 때 확인되는 Grafana 권한(`dashboards:read`, `dashboards:write`, `folders:create`...)을 부여합니다. 프로비저닝된 폴더 안의 대시보드는 폴더의 권한을 상속합니다.

Git Sync는 프로비저닝된 폴더를 생성할 때 다음 기본 권한을 할당합니다.

| Grafana 역할 | 폴더 권한 |
| ------------ | ----------------- |
| Admin | Admin |
| Editor | Editor |
| Viewer | Viewer |

**폴더 수준 `Viewer` 사용자**:

- 대시보드와 폴더를 볼 수 있습니다.
- 리소스를 생성, 편집, 삭제할 수 없습니다.

**폴더 수준 `Editor` 사용자**:

- 모든 `Viewer` 권한을 가집니다.
- 대시보드를 생성, 편집, 삭제할 수 있습니다.
- 하위 폴더를 생성할 수 있습니다.
- `Editor`가 대시보드 변경 사항을 저장하면 Git Sync가 변경 사항을 Git에 자동으로 커밋하거나, 브랜치 보호가 활성화된 경우 풀 리퀘스트를 생성합니다.

**폴더 수준 `Admin` 사용자**:

- 모든 `Editor` 권한을 가집니다.
- 폴더 설정을 업데이트하고, 폴더의 이름을 바꾸거나 삭제할 수 있습니다.
- 폴더 권한을 수정할 수 있습니다.
- 폴더와 모든 내용을 완전히 제어합니다.

### 폴더 수준 권한 수정하기

Grafana의 폴더 권한은 Git 저장소의 경로가 아니라 폴더의 **UID**에 연결됩니다. Git Sync는 이 UID를 폴더의 `_folder.json` 메타데이터 파일(`metadata.name` 필드)에 저장합니다. 메타데이터 파일 스키마와 파일이 존재하는 이유는 [Git Sync 폴더 메타데이터 파일](use-git-sync.md#the-git-sync-folder-metadata-file)을 참고하세요.

권한은 폴더 UID를 참조하므로 다음 사항에 유의하세요.

- **먼저 폴더를 생성하세요.** 폴더에 권한을 할당하려면 먼저 폴더가 Grafana에 존재하고 안정적인 UID가 있는 `_folder.json` 파일이 있어야 합니다. Git Sync가 폴더를 생성하고 동기화하게 한 다음, 그 결과로 만들어진 UID를 참조하는 권한을 적용하세요. 아직 동기화되지 않은 폴더에 권한을 설정하려고 하면 권한을 연결할 UID가 없습니다.
- **권한은 Git에 동기화되지 않습니다.** 권한은 Grafana 인스턴스별로 설정합니다. 같은 저장소를 동기화하는 모든 인스턴스는 (`_folder.json`의) 같은 폴더 UID를 공유하므로 각 인스턴스에 같은 권한 정의를 적용할 수 있습니다.

!!! note

    권한을 안전하게 수정하려면 각 프로비저닝된 폴더에 폴더의 UID가 있는 `_folder.json` 메타데이터 파일이 포함되어 있어야 합니다. 이 파일이 없으면 폴더의 UID가 저장소 경로에서 도출되므로 Git 저장소에서 폴더를 다른 경로로 옮기면 폴더 권한이 유실될 수 있습니다.

    Grafana UI에서 생성한 폴더에는 메타데이터 파일이 자동으로 추가됩니다. 폴더에 메타데이터 파일이 없으면 UI에 파일을 추가하는 방법에 대한 지침과 함께 경고가 표시됩니다. 이 파일과 파일이 존재하는 이유에 대한 자세한 내용은 [Git Sync 폴더 메타데이터 파일](use-git-sync.md#the-git-sync-folder-metadata-file)을 참고하세요.

폴더 권한은 수동으로 또는 코드로 설정할 수 있습니다. 두 경우 모두 Git Sync가 폴더를 생성한 후에만 적용하세요.

#### 수동으로 권한 설정하기

- **Grafana UI**: 폴더로 이동하여 **Folder actions > Manage permissions**를 선택합니다. 역할, 팀, 사용자의 권한을 추가하거나 편집합니다.
- **HTTP API**: [폴더/대시보드 권한 API](../../developer-resources/api-reference/http-api/api-legacy/dashboard_permissions.md)를 사용합니다. `_folder.json` 파일에 저장된 UID로 폴더를 참조합니다.
- **RBAC(Enterprise/Cloud)**: 세분화된 권한 관리에는 [역할 기반 접근 제어](../../administration/roles-and-permissions/access-control/index.md)를 사용합니다.

#### Terraform으로 권한 설정하기

[Grafana Terraform 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 사용하여 폴더 권한을 코드로 관리할 수 있습니다. Terraform이 아니라 Git Sync가 폴더를 생성하므로 `_folder.json` 파일의 UID(`metadata.name` 값)로 각 폴더를 참조하세요. 폴더 UID가 이미 존재하도록 Git Sync가 폴더를 동기화한 후에만 권한을 적용하세요.

단일 권한 항목을 관리하려면 [`grafana_folder_permission_item`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/folder_permission_item)을 사용합니다. 이 리소스는 추가 방식이므로 선언한 항목만 관리하고 다른 권한은 그대로 둡니다.

```terraform
# The UID comes from the folder's _folder.json metadata file ("metadata.name").
locals {
  team_platform_folder_uid = "team-platform-abc123"
}

resource "grafana_folder_permission_item" "team_platform_editor" {
  folder_uid = local.team_platform_folder_uid
  team       = grafana_team.platform.id # an existing team
  permission = "Edit"
}

resource "grafana_folder_permission_item" "team_platform_viewer" {
  folder_uid = local.team_platform_folder_uid
  role       = "Viewer"
  permission = "View"
}
```

또는 [`grafana_folder_permission`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/folder_permission)을 사용하여 단일 리소스에서 폴더의 전체 권한 집합을 선언합니다. 이 리소스는 권한 집합의 기준이 되므로, 설정을 적용하면 목록에 없는 모든 권한이 제거됩니다.

!!! note

    이러한 폴더는 Git Sync가 소유하므로 `grafana_folder` 리소스로 관리하지 마세요. UID를 하드코딩하지 않으려면 저장소의 `_folder.json` 파일에서 읽거나 [`grafana_folder` 데이터 소스](https://registry.terraform.io/providers/grafana/grafana/latest/docs/data-sources/folder)로 조회하세요.

## 세분화된 접근 제어(RBAC) 설정하기

RBAC가 활성화된 Grafana Enterprise 또는 Grafana Cloud 사용자인 경우 Git Sync는 Git Sync 작업을 더 세밀하게 제어할 수 있는 세분화된 권한을 제공합니다. Git Sync 권한을 다양한 방식으로 조합하는 사용자 지정 역할을 생성할 수 있습니다. 사용자 지정 역할을 생성하고 관리하는 지침은 [역할 기반 접근 제어](../../administration/roles-and-permissions/access-control/index.md) 문서를 참고하세요.

### 기본 역할과 RBAC 권한의 매핑

각 기본 역할이 받는 권한을 이해하면 사용자 지정 역할을 생성하거나 사용자의 접근 권한을 정확히 파악하는 데 도움이 됩니다. 아래 표는 각 역할에 기본적으로 부여되는 Git Sync 권한을 보여 줍니다.

!!! note

    `provisioning.settings:read` 권한은 모든 역할(Viewer 이상)에 부여되며, UI를 제대로 표시하는 데 필요한 Git Sync 시스템 설정을 볼 수 있게 합니다. 이 권한으로는 설정을 수정하거나 저장소를 관리할 수 없습니다.

#### Admin 역할

`Admin` 역할이 있는 사용자는 Git Sync 인프라에 대한 전체 접근 권한을 받습니다.

| 권한 범주 | 특정 권한 | 허용되는 작업 |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| **저장소** | `provisioning.repositories:create`<br>`provisioning.repositories:read`<br>`provisioning.repositories:write`<br>`provisioning.repositories:delete` | 새 저장소 생성<br>저장소 설정 보기<br>저장소 설정(브랜치, 경로, 간격) 업데이트<br>저장소 삭제 |
| **연결** | `provisioning.connections:create`<br>`provisioning.connections:read`<br>`provisioning.connections:write`<br>`provisioning.connections:delete` | Git 제공업체 연결 생성<br>연결 세부 정보 보기<br>연결 설정 업데이트<br>연결 삭제 |
| **작업** | `provisioning.jobs:create`<br>`provisioning.jobs:read`<br>`provisioning.jobs:write`<br>`provisioning.jobs:delete` | 수동 동기화 트리거<br>동기화 작업 보기<br>동기화 작업 설정 수정<br>동기화 작업 취소/삭제 |
| **기록 및 모니터링** | `provisioning.historicjobs:read`<br>`provisioning.stats:read` | 동기화 작업 기록 보기<br>Git Sync 통계 및 메트릭 보기 |
| **설정** | `provisioning.settings:read` | Git Sync 시스템 설정 보기 |

#### Editor 역할

`Editor` 역할이 있는 사용자는 동기화 작업을 관리할 수 있지만 인프라 설정은 관리할 수 없습니다.

| 권한 범주 | 특정 권한 | 허용되는 작업 |
| -------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| **작업** | `provisioning.jobs:create`<br>`provisioning.jobs:read`<br>`provisioning.jobs:write`<br>`provisioning.jobs:delete` | 변경 사항 푸시 및 풀 리퀘스트 열기<br>동기화 작업 보기<br>동기화 작업 설정 수정<br>동기화 작업 취소/삭제 |
| **읽기 전용 접근** | `provisioning.repositories:read`<br>`provisioning.settings:read` | 저장소 설정 보기<br>Git Sync 설정 보기 |

!!! note

    `provisioning.jobs:create`를 사용하면 편집자가 관련 `dashboards:*` 및 `folders:*` 권한에 따라 변경 사항을 푸시하는 작업을 생성할 수 있습니다. 그러나 `provisioning.repositories:write` 권한이 필요한, Git에서 수동으로 **가져오기**나 고아 리소스 정리 같은 **관리자 전용 작업 동작은 허용하지 않습니다**. 자세한 내용은 [작업 동작과 필요한 권한](#job-actions-and-required-permissions)을 참고하세요.

`Editors`는 폴더/대시보드 할당에 따라 리소스에 접근할 수 있습니다.

- `dashboards:create`, `dashboards:read`, `dashboards:write`, `dashboards:delete` - 폴더 Editor 또는 대시보드 Editor로 할당된 폴더/대시보드에서
- `folders:create`, `folders:read`, `folders:write`, `folders:delete` - 폴더 Editor로 할당된 폴더에서

#### Viewer 역할

Viewer 역할이 있는 사용자는 Git Sync에 대한 읽기 전용 접근 권한을 가집니다.

| 권한 범주 | 특정 권한 | 허용되는 작업 |
| -------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------- |
| **읽기 전용 접근** | `provisioning.repositories:read`<br>`provisioning.settings:read` | 저장소 설정 보기<br>Git Sync 설정 보기(UI에 필요) |

`Viewers`는 폴더/대시보드 할당에 따라 리소스에 접근할 수 있습니다.

- `dashboards:read` - 폴더 Viewer 또는 대시보드 Viewer로 할당된 폴더/대시보드에서
- `folders:read` - 폴더 Viewer로 할당된 폴더에서

#### None 역할

UI에서 **No basic role**이라고도 하는 `None` 기본 역할은 Viewer, Editor, Admin의 기본 권한을 상속하지 않으므로 기본적으로 Git Sync 권한이 없습니다. 명시적으로 권한을 부여하지 않으면 `None` 사용자는 Git Sync 설정이나 저장소 설정을 읽거나, 저장소를 설정하거나, 작업을 제출하거나, 프로비저닝된 대시보드와 폴더를 읽고 수정할 수 없습니다. 어떤 경우든 RBAC를 사용하여 `None` 사용자에게 특정 권한을 할당할 수 있습니다.

- **리소스 접근:** [대시보드 및 폴더용 RBAC](#rbac-for-dashboards-and-folders)를 참고하세요.
- **작업 접근:** [작업 동작과 필요한 권한](#job-actions-and-required-permissions)을 참고하세요.
- **저장소 하위 리소스 접근:** [저장소 하위 리소스 접근](#repository-subresource-access)을 참고하세요.

### 대시보드 및 폴더용 RBAC

프로비저닝된 대시보드와 폴더는 Grafana 표준 권한 모델을 사용합니다. 프로비저닝된 리소스를 수정하려면 대시보드와 폴더에 대한 권한이 필요합니다.

Git Sync에는 다음이 적용됩니다.

- 프로비저닝된 리소스를 다루려면 표준 `dashboards:*` 및 `folders:*` 권한이 필요합니다.
- `Editors`와 `Viewers`가 Git Sync 설정을 보려면 `provisioning.settings:read`와 `provisioning.repositories:read`가 필요합니다.
- 대시보드를 편집하는 데 저장소 쓰기/삭제 권한이나 연결 권한은 필요하지 **않습니다**.
- 대시보드 수준 권한은 폴더 수준 권한을 재정의합니다.
- 적절한 권한이 있는 사용자가 변경한 내용은 Git에 자동으로 동기화됩니다.

### 작업 동작과 필요한 권한

Git Sync 작업은 작업(job)으로 실행됩니다. 모든 작업을 생성하려면 `provisioning.jobs:create` 권한이 필요합니다. 또한 **일부 작업 동작은 관리자로 제한되며** `provisioning.repositories:write` 권한이 필요합니다. 이를 통해 편집자가 `provisioning.jobs:create`를 가지고 있더라도 저장소 전체에 영향을 주는 작업을 트리거하지 못하게 합니다.

| 작업 동작 | 필요한 권한 | 실행할 수 있는 사용자 |
| ----------------------------------- | ------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| 변경 사항 푸시 / 풀 리퀘스트 열기 | `provisioning.jobs:create` 및 관련 `dashboards:*` / `folders:*` 권한 | 수정할 수 있는 리소스에 대해 Editor 및 Admin |
| 리소스 마이그레이션 | `provisioning.jobs:create` 및 영향을 받는 리소스 유형에 대한 읽기/쓰기 | 필요한 리소스 권한이 있는 Editor 및 Admin |
| 수동 동기화(Git에서 가져오기) | `provisioning.repositories:write` | Admin만 |
| 고아 리소스 해제 / 삭제 | `provisioning.repositories:write` | Admin만 |

### 저장소 하위 리소스 접근

저장소 API는 여러 하위 리소스를 노출합니다. 다음 표는 각 하위 리소스에 필요한 권한을 보여 줍니다.

`refs` 하위 리소스는 저장소의 브랜치와 커밋을 나열하며, 두 가지 별개의 흐름에서 정당하게 필요합니다.

- **변경 사항을 푸시하는 편집자**: 편집자가 푸시 작업 흐름을 통해 변경 사항을 저장하거나 풀 리퀘스트를 열 때 Grafana에는 브랜치 목록이 필요합니다. 이는 `provisioning.jobs:create`로 권한이 부여됩니다.
- **저장소를 설정하는 관리자**: 관리자나 저장소 소유자가 저장소를 설정하거나 편집하고 대상 브랜치를 선택하면 Grafana가 `Repository` 리소스 정보를 업데이트합니다. 이는 `provisioning.repositories:write`로 권한이 부여됩니다.

`repositories` 리소스에는 Editor 단계가 없으므로(`repositories:read`는 Viewer 이상에 부여되고 `write`, `create`, `delete`는 관리자 전용), `refs`는 두 확인 중 하나를 허용하며 뷰어는 둘 다 충족하지 못합니다.

| 하위 리소스 | 목적 | 필요한 권한 | 접근할 수 있는 사용자 |
| ----------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------- | ----------------------- |
| `files` | 프로비저닝된 리소스 파일 읽기 및 쓰기 | 인증된 접근, 그다음 표준 `dashboards:*` / `folders:*` 확인 | 인증된 모든 사용자 |
| `refs` | 저장소 브랜치 및 커밋 나열 | `provisioning.repositories:write` **또는** `provisioning.jobs:create` | Admin 및 Editor |
| `resources`, `stats`, `history`, `status` | 저장소 관리 및 검사 보기 | `provisioning.repositories:write` | Admin만 |

!!! note

    `repositories` 리소스에는 관리자 전용 읽기 동작이 없으므로 관리 및 검사 보기(`resources`, `stats`, `history`, `status`)에는 `repositories:read`가 아니라 `provisioning.repositories:write`가 필요합니다. 따라서 저장소를 관리할 수 있는 사용자만 관리 보기를 검사할 수 있으며, Viewer와 Editor는 이러한 보기에 접근할 수 없습니다.

#### 저장소 통계와 네임스페이스 통계 비교

`/apis/provisioning.grafana.app/v0alpha1/namespaces/{namespace}` 아래의 두 엔드포인트가 서로 다른 범위와 권한으로 리소스 수를 보고합니다.

| 엔드포인트 | 범위 | 필요한 권한 |
| ------------------------------- | ------------------------------------------------------------------------------------ | --------------------------------- |
| `GET repositories/{name}/stats` | 지정된 저장소만 | `provisioning.repositories:write` |
| `GET stats` | 전체 네임스페이스: 모든 저장소, 네임스페이스 합계, 관리되지 않는 리소스 | `provisioning.stats:read` |

`{name}`은 `Repository` 리소스의 이름이며 Git 저장소의 이름과 같지 않습니다. 한 저장소의 수를 읽는 데는 `provisioning.stats:read`가 필요하지 않습니다.

## Git 저장소 보호 설정하기

Grafana 권한을 설정한 후 변경 사항을 쓸 수 있도록 Git 제공업체에서 적절한 권한을 설정합니다. 저장소 보호 설정은 쓰기 접근, 브랜치 보호 규칙, 코드 검토 요구 사항을 제어합니다.

저장소 쓰기 접근과 브랜치 보호를 설정하는 방법에 대한 자세한 내용은 [Git Sync용 저장소 보호](permissions-git.md)를 참고하세요.

## 권한 문제 해결하기

### 대시보드를 저장할 때 "Permission denied"

**원인**: 사용자에게 프로비저닝된 폴더에 대한 **Editor** 또는 **Admin** 권한이 없습니다.

**해결 방법**:

1. Grafana에서 사용자의 폴더 수준 권한을 확인합니다.
1. **Folder settings > Permissions**로 이동합니다.
1. 사용자 또는 팀에 **Editor** 또는 **Admin** 역할을 부여합니다.

### Git Sync가 "403 Forbidden" 또는 "Unauthorized"로 실패

**원인**: Git 제공업체 인증 자격 증명에 필요한 저장소 권한이 없습니다.

**해결 방법**:

1. 인증 자격 증명(GitHub App, 개인 액세스 토큰)에 저장소에 대한 **읽기 및 쓰기** 권한이 있는지 확인합니다.
1. GitHub App 또는 OAuth 앱을 사용하는 경우 앱이 설치되어 있고 대상 저장소에 대한 권한이 부여되어 있는지 확인합니다.
1. 자격 증명에 풀 리퀘스트를 생성할 권한이 있는지 확인합니다(브랜치 보호가 활성화된 경우).
1. 인증 자격 증명이 만료되지 않았는지 확인합니다.
1. 만료되거나 취소된 토큰의 경우 새 자격 증명을 생성하고 Git Sync 연결 설정을 업데이트합니다.

### 풀 리퀘스트를 생성하는 대신 대시보드 변경 사항이 직접 커밋됨

**원인**: Git 제공업체에서 브랜치 보호가 설정되지 않았습니다.

**해결 방법**: 풀 리퀘스트 워크플로를 강제하려면 Git 제공업체 또는 Grafana 저장소 설정에서 브랜치 보호 규칙을 활성화합니다. 브랜치 보호를 설정하는 지침은 Git 제공업체의 문서를 참고하세요.

### 대시보드 변경 사항이 검토 없이 직접 커밋됨

**원인**: Git 제공업체에서 브랜치 보호가 설정되지 않았습니다.

**해결 방법**:

1. Git 제공업체에서 대상 브랜치의 브랜치 보호를 활성화합니다.
1. 병합하기 전에 풀 리퀘스트를 요구하도록 브랜치를 설정합니다.
1. 보호 규칙의 브랜치 이름이 Grafana에 설정된 브랜치와 일치하는지 확인합니다.

### 예상한 시점에 풀 리퀘스트가 생성되지 않음

**원인**: 브랜치 보호가 활성화되지 않았거나 인증 자격 증명에 풀 리퀘스트 생성 권한이 없습니다.

**해결 방법**:

1. 올바른 브랜치에서 브랜치 보호가 활성화되어 있는지 확인합니다.
1. 자격 증명에 풀 리퀘스트를 생성할 권한이 있는지 확인합니다.
1. Git Sync 설정의 브랜치 이름이 보호된 브랜치와 정확히 일치하는지 확인합니다.
