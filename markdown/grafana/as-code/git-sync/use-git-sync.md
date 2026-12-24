<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/git-sync/use-git-sync/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Git Sync에서 프로비저닝된 저장소 다루기

!!! note

    Git Sync 기능은 계속 발전하고 있습니다. 지원이 필요하거나 문제를 발견하면 [Grafana에 문의](https://grafana.com/help/)하여 이 기능을 개선하는 데 도움을 주세요.

리소스를 동기화하면 Git Sync는 리소스, 상태, 가져오기 상태, 웹훅, 동기화 작업, 리소스, 파일의 요약을 제공하는 대시보드를 생성합니다. 이 대시보드에 접근하려면 다음 단계를 따르세요.

1. Grafana Admin 플래그가 설정된 계정으로 Grafana 서버에 로그인합니다.
1. 왼쪽 메뉴에서 **Administration > General > Provisioning**을 선택하여 Git Sync 설정 화면에 접근합니다.
1. **Repositories** 탭으로 이동하여 작업할 저장소를 찾습니다. 동기화의 현재 상태를 보거나, 가져오기를 실행하거나, 설정을 업데이트할 수 있습니다.

프로비저닝된 파일을 다루는 방법에 대한 자세한 내용은 [프로비저닝된 대시보드 다루기](provisioned-dashboards.md)를 참고하세요.

## 동기화된 저장소의 현재 상태 보기

**View** 섹션을 사용하여 동기화의 현재 상태에 대한 자세한 정보를 확인하고 발생할 수 있는 문제를 [해결](#troubleshoot-synchronization)하세요.

- **Overview** 탭에는 저장소와 Grafana 간 연결의 상태, 웹훅 같은 설정 옵션, Git 프로세스에 대한 정보가 있습니다.

- **Resources** 탭에는 연결의 프로비저닝된 리소스가 나열됩니다.

### 동기화 문제 해결하기

!!! note

    문제 해결을 진행하기 전에 [알려진 사용량 및 성능 제한](usage-limits.md)을 이해하세요.

**View** 상태 페이지에서 동기화 문제와 상태 업데이트를 모니터링합니다. 상태 페이지에는 다음 이벤트가 표시됩니다.

- **Sync started:** 동기화 프로세스가 시작되었습니다.
- **Sync completed:** 동기화 프로세스가 성공적으로 완료되었습니다.
- **Sync failed:** 동기화 프로세스가 실패했습니다. 문제를 해결하려면 오류 세부 정보를 참고하세요.
- **Sync issues:** 동기화 프로세스에서 문제가 발생했습니다.

**대시보드 동기화 오류**

- **저장소 URL:** 대시보드가 동기화되지 않으면 저장소 URL이 올바르고 Grafana 인스턴스에서 접근할 수 있는지 확인하세요.
- **저장소 브랜치:** 설정된 저장소 브랜치가 존재하고 올바르게 참조되는지 확인하세요.
- **충돌:** 동기화를 막을 수 있는 충돌이 저장소에 있는지 확인하세요.

**대시보드 가져오기 오류**

- 가져오기 전에 대시보드 파일의 JSON 형식을 검증하세요.
- 가져오기가 실패하면 Grafana 로그에서 오류 메시지를 확인하고 그에 따라 문제를 해결하세요.

## 변경 사항 동기화하기

프로비저닝된 저장소와 Grafana 인스턴스 간에 리소스를 동기화하려면 동기화할 저장소 아래의 **Pull**을 클릭합니다. 동기화 프로세스가 실행되고 완료됩니다.

Grafana는 `uid`가 같은 기존 대시보드를 덮어씁니다.

## 설정 업데이트 또는 삭제하기

설정을 완료한 후 저장소 설정을 업데이트하거나 삭제하는 방법은 다음과 같습니다.

1. Grafana Admin 플래그가 설정된 계정으로 Grafana 서버에 로그인합니다.
1. **Administration > General > Provisioning**을 선택합니다.
1. **Repositories** 탭으로 이동하여 수정할 저장소를 찾습니다.
1. **Settings**를 선택하여 **Configure repository** 화면에 접근합니다.

- 설정을 수정하려면 원하는 설정을 업데이트하고 **Save**를 선택합니다.
- 저장소를 삭제하려면 **Delete**를 클릭합니다. 동기화된 리소스를 유지하거나 삭제할 수 있습니다.

!!! note

    변경 사항이 화면에 반영되기까지 몇 분이 걸릴 수 있습니다. 반영되지 않으면 UI를 수동으로 새로 고치세요.

## 폴더 권한 관리하기

기본적으로 사용자는 Git Sync로 프로비저닝된 폴더에서 자신의 역할을 유지합니다.

| Grafana 역할 | 폴더 권한 |
| ------------ | ----------------- |
| Admin | Admin |
| Editor | Editor |
| Viewer | Viewer |

Git Sync의 권한을 이해하고 설정하려면 [Git Sync 권한](permissions-grafana.md)을 참고하세요.

### 폴더 권한 수정하기

!!! note

    권한을 수정하려면 각 프로비저닝된 폴더에 폴더에 안정적인 UID를 부여하는 `_folder.json` 메타데이터 파일이 포함되어 있어야 합니다. 이 파일이 없으면 Git 저장소에서 해당 폴더를 옮기거나 이름을 바꿀 때 폴더의 권한이 유실됩니다. 이 파일과 파일이 존재하는 이유에 대한 자세한 내용은 [Git Sync 폴더 메타데이터 파일](#the-git-sync-folder-metadata-file)을 참고하세요.

폴더 권한은 저장소 경로가 아니라 (`_folder.json`에 저장된) 폴더의 UID에 연결되므로 Git Sync가 폴더를 생성한 후에만 설정할 수 있습니다. 폴더 권한을 추가하거나 수정하는 방법은 다음과 같습니다.

- UI에서는 오른쪽 위 모서리에서 **Folder actions > Manage permissions**를 선택합니다.
- API를 사용하려면 [대시보드 권한 API](../../developer-resources/api-reference/http-api/api-legacy/dashboard_permissions.md)를 참고하세요.
- Terraform을 사용하여 코드로 설정할 때는 `_folder.json`의 폴더 UID를 사용합니다. 수동 예제와 Terraform 예제는 [폴더 수준 권한 수정하기](permissions-grafana.md#modify-folder-level-permissions)를 참고하세요.

### Git Sync 폴더 메타데이터 파일

동기화된 저장소의 각 프로비저닝된 폴더에는 루트에 `_folder.json` 메타데이터 파일이 있습니다. 이 파일은 폴더의 매니페스트로, 폴더의 안정적인 UID와 표시 이름을 저장하므로 저장소 구성이 변경되어도 둘 다 유지됩니다.

이 파일이 존재하는 이유는 디렉터리 경로가 안정적인 식별자가 아니기 때문입니다. `_folder.json`이 없으면 Grafana는 저장소의 디렉터리 경로 해시에서 폴더 UID를 도출합니다. Git에서 해당 디렉터리를 옮기거나 이름을 바꾸면 해시가 변경되고 Grafana는 이를 다른 폴더로 취급합니다. 따라서 사용자 지정 폴더 권한, 북마크, API 참조 등 이전 UID에 연결된 모든 것이 유실됩니다. `_folder.json`이 있으면 UID가 디렉터리와 함께 이동하므로 권한이나 참조를 손상시키지 않고 저장소를 재구성할 수 있습니다.

이 파일은 폴더의 표시 이름을 디렉터리 이름과 분리하기도 합니다. 디렉터리는 `team-platform`처럼 파일 시스템에 적합한 이름을 유지하고, `spec.title` 필드에는 `Team Platform`처럼 Grafana UI에 표시되는 이름이 들어 있습니다.

Grafana가 이 파일을 대신 관리합니다.

- Grafana UI에서 프로비저닝된 폴더를 생성하면 Git Sync가 폴더와 함께 `_folder.json` 파일을 커밋합니다.
- Grafana에서 폴더 이름을 바꾸면 Git Sync가 파일의 `spec.title` 필드를 업데이트합니다.
- Git에서 디렉터리를 직접 생성한 경우처럼 폴더에 이 파일이 없으면 Grafana는 해시에서 도출한 UID로 대체하고 누락된 메타데이터를 추가하는 방법에 대한 지침과 함께 UI에 경고를 표시합니다.

파일의 형식은 다음과 같습니다.

```json
{
  "apiVersion": "<API_VERSION>",
  "kind": "Folder",
  "metadata": {
    "name": "<FOLDER_UID>"
  },
  "spec": {
    "title": "<FOLDER_UI_NAME>"
  }
}
```

각 항목의 의미는 다음과 같습니다.

- `<API_VERSION>`은 폴더 API의 버전입니다. 예: `folder.grafana.app/v1`
- `<FOLDER_UID>`는 Grafana가 권한, 북마크, API 참조에 사용하는 안정적인 폴더 UID입니다. 이 값은 변경할 수 없는 것으로 취급하세요. Grafana는 폴더 UID 변경을 거부하며, Git에서 직접 변경하면 디렉터리와 기존 Grafana 폴더 간의 연결이 끊어져 메타데이터 파일이 없는 것과 같은 결과가 발생합니다.
- `<FOLDER_UI_NAME>`은 Grafana UI에 표시되는 이름입니다. 이 필드는 선택 사항입니다. 설정하지 않으면 Grafana는 대신 디렉터리 이름을 사용합니다.
