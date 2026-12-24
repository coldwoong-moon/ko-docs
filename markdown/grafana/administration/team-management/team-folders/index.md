<!-- 원문: https://grafana.com/docs/grafana/latest/administration/team-management/team-folders/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 팀 폴더 관리하기

[그림: 팀 폴더가 표시된 폴더 상세 페이지.](https://grafana.com/media/whats-new/team-folders/0-Team-Folders-Overview.png)

팀 폴더는 폴더를 팀과 연결하여 관리자와 팀 구성원이 적절한 대시보드, 라이브러리 패널, 경보 규칙을 더 빨리 찾을 수 있도록 도와줍니다. 관리자가 팀을 만들 때 전용 폴더를 만들고 할당할 수 있어 설정이 간소화되고 처음부터 소유권이 명확해집니다. 팀 폴더도 여전히 일반 폴더입니다. 팀 연결은 소유권 메타데이터와 팀 인식 탐색을 추가하지만 폴더 권한을 변경하거나 대체하지 않습니다.

팀 폴더는 공개 프리뷰 상태입니다.

시작하기 전에 다음을 갖추고 있는지 확인하세요.

- 루트 수준 폴더를 만들 권한 또는 사용하려는 상위 폴더에 하위 폴더를 만들 권한
- UI에서 폴더 소유자를 할당하거나 변경하려는 경우 폴더 권한을 관리하고 팀을 읽을 권한

## 팀을 만들 때 팀 폴더 만들기

팀 폴더가 활성화되면 **New team** 페이지에 팀 폴더를 자동으로 만드는 옵션이 포함됩니다.

팀과 해당 폴더를 만들려면 다음 단계를 완료하세요.

1. **Administration**을 열고 **Users and access** > **Teams**로 이동합니다.
1. **New team**을 클릭합니다.
1. 팀 세부 정보를 입력합니다.
1. **Team folder** 아래에서 **Auto-create a team folder**를 선택합니다.
1. **Create**를 클릭합니다.

Grafana가 팀과 같은 이름의 폴더를 만들고 해당 팀을 폴더 소유자로 할당합니다. 폴더가 만들어지면 폴더 권한을 검토하고 필요하면 업데이트하세요.

[그림: Team folder 섹션이 보이고 Auto-create a team folder가 선택된 새 팀 페이지.](https://grafana.com/media/whats-new/team-folders/2-new-team-detail.png)

팀 만들기에 대한 자세한 내용은 [Grafana Teams 설정하기](../configure-grafana-teams.md)를 참고하세요.

## Dashboards에서 팀 폴더 만들기 또는 할당하기

팀을 위한 새 폴더를 만들거나 기존 폴더에 소유권을 할당할 수 있습니다.

### 새 팀 폴더 만들기

새 팀 폴더를 만들려면 다음 단계를 완료하세요.

1. 기본 메뉴에서 **Dashboards**를 클릭합니다.
1. **New**를 클릭하고 **New folder**를 선택합니다.
1. 고유한 폴더 이름을 입력합니다.
1. **Assign an owner to the folder**를 선택합니다.
1. **Team** 드롭다운에서 폴더를 소유할 팀을 선택합니다.
1. **Create**를 클릭합니다.

Grafana가 일반 폴더를 만들고 선택한 팀을 폴더 소유자로 저장합니다.

[그림: Assign an owner to the folder가 활성화되고 Team 필드에서 팀이 선택된 새 폴더 드로어.](https://grafana.com/media/whats-new/team-folders/3-New-Folder-for-Team.png)

### 기존 폴더의 소유자 할당 또는 변경하기

기존 폴더의 소유자를 할당하거나 변경하려면 다음 단계를 완료하세요.

1. 기본 메뉴에서 **Dashboards**를 클릭합니다.
1. 업데이트할 폴더를 엽니다.
1. **Folder actions**를 클릭하고 **Manage folder owner**를 선택합니다.
1. 팀을 선택하거나, 소유자를 제거하려면 현재 값을 지웁니다.
1. **Save owner**를 클릭합니다.

폴더에 팀 소유자가 있으면 Grafana는 폴더 헤더에 **Owned by** 레이블을 표시합니다.

[그림: Owned by 레이블이 표시되고 Folder actions에서 Manage folder owner 모달이 열린 폴더 페이지 헤더.](https://grafana.com/media/whats-new/team-folders/4-Manage-Owner-Folder.png)

## 팀 폴더 찾기

팀 폴더가 활성화되면 Grafana는 대시보드 찾아보기 페이지와 팀 세부 정보에 팀 폴더를 표시합니다.

### 대시보드 찾아보기

폴더를 소유한 팀에 속해 있으면 **Dashboards** 페이지의 상단 근처에 **My team folders** 섹션이 표시됩니다. 이 섹션을 펼치면 자신의 팀이 소유한 폴더를 열 수 있습니다.

[그림: My team folders 섹션이 펼쳐지고 팀 소유 폴더 두 개가 나열된 Dashboards 페이지.](https://grafana.com/media/whats-new/team-folders/5-Find-you-team-folders.png)

### 대시보드 저장 또는 이동하기

대시보드를 저장하거나 이동할 때 폴더 선택기는 폴더 트리 상단에 **Team folders** 섹션을 표시합니다. 기본적으로 첫 번째 팀 폴더가 미리 선택됩니다.

[그림: 저장 또는 이동 과정에서 트리 상단에 Team folders가 표시되고 팀 폴더 하나가 선택된 폴더 선택기.](https://grafana.com/media/whats-new/team-folders/6-Save-dashboard.png)

### 팀이 소유한 폴더 검토하기

각 팀 페이지에는 해당 팀이 소유한 모든 폴더를 나열하는 **Folders** 탭이 있습니다.

[그림: Name 및 Full path 열이 있는 소유 폴더 테이블이 표시된 팀 상세 페이지의 Folders 탭.](https://grafana.com/media/whats-new/team-folders/8-Team-Folders---list-view-in-Team.png)

## 팀 폴더에 대한 접근 관리하기

폴더 소유권은 폴더 권한을 대체하지 않습니다. 팀 폴더는 다른 모든 폴더와 같은 권한 모델을 사용합니다.

팀 구성원이 폴더에 접근해야 하는 경우, 폴더를 사용해야 하는 팀이나 사용자, 역할, 서비스 계정에 대한 폴더 권한을 설정하세요. 자세한 내용은 [대시보드 권한 관리하기](../../user-management/manage-dashboard-permissions/index.md)를 참고하세요.

## 제한 사항

현재 팀 폴더에는 다음과 같은 제한 사항이 있습니다.

- 폴더 UI는 단일 팀 소유자만 표시하고 편집합니다. 폴더 API를 통해 여러 소유 팀을 설정할 수 있지만, UI는 추가 소유 팀을 표시하거나 관리하지 않습니다.
- 저장소로 관리되는 폴더의 팀 소유자는 할당하거나 변경할 수 없습니다.

## 다음 단계

- 대시보드 관리 워크플로의 나머지 내용은 [대시보드 관리하기](../../../visualizations/dashboards/manage-dashboards/index.md)를 참고하세요.
- 팀 폴더에 대한 접근을 제어하려면 [대시보드 권한 관리하기](../../user-management/manage-dashboard-permissions/index.md)를 참고하세요.
