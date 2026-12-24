<!-- 원문: https://grafana.com/docs/grafana/latest/administration/team-management/configure-grafana-teams/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana Teams 설정하기

이 주제에서는 Grafana Teams를 설정하고 구성하는 방법을 설명합니다.

Teams 사용에 대한 튜토리얼은 [사용자와 팀 만들기](https://grafana.com/tutorials/create-users-and-teams/)를 참고하세요.

## 시작하기 전에

Grafana Teams를 만들고 사용하기 전에 다음을 수행하세요.

- `Organization Administrator` 역할 또는 `team administrator` 권한이 있는지 확인합니다.
    Grafana 역할과 역할 기반 접근 제어 작업의 목록은 [조직 역할](../roles-and-permissions/index.md#organization-roles)과 [RBAC 권한, 작업, 범위](../roles-and-permissions/access-control/custom-role-actions-scopes/index.md#rbac-permissions-actions-and-scopes)를 참고하세요.
- 어떤 사용자가 어떤 팀에 속하는지, 팀 구성원이 어떤 권한을 받는지 결정합니다.
- 사용자가 Grafana에 참여할 때의 기본 역할의 기본값을 설정합니다. 이 역할은 ID 공급자(IDP)가 역할을 설정하지 않은 사용자에게 적용됩니다.
    - `None` 기본 역할은 기본적으로 어떤 리소스도 볼 수 없습니다. `isolated` 팀에 권장됩니다.
    - `Viewer` 역할은 기본적으로 모든 리소스를 볼 수 있습니다. `collaborative` 팀에 권장됩니다.
- 팀 동기화를 통해 팀 구성원을 관리할 계획이라면 팀 동기화가 켜져 있는지 확인합니다.
    공급자 목록과 공급자별 팀 동기화 활성화 방법은 [Team Sync 설정하기](../../setup-grafana/configure-access/configure-team-sync.md)를 참고하세요.

!!! note

    [Grafana Organizations](../organization-management/index.md)는 Grafana Cloud에 존재하지 않습니다.
    Grafana Cloud에서는 *조직(organization)*이라는 용어를 grafana.com, 즉 GCOM의 계정을 가리키는 데 사용합니다.
    Grafana Enterprise와 OSS에서 Teams는 Grafana Organizations에 속합니다.
    자세한 내용은 [조직 소개](../organization-management/index.md#about-organizations)를 참고하세요.

## Grafana 팀 만들기

팀은 Grafana 인스턴스 안에서 공통된 권한이 필요한 사용자 그룹입니다. 팀을 사용하면 사용자 권한을 더 효율적으로 관리할 수 있습니다. 한 사용자가 여러 팀에 속할 수 있습니다.
Grafana Teams에는 다음에 대한 공통 접근이 포함됩니다.

- 대시보드
- 데이터 소스
- 폴더
- 경보
- 보고서
- 클라우드 접근 정책
- 어노테이션
- 재생 목록

팀을 만들려면 다음 단계를 완료하세요.

1. `org administrator` 또는 `team administrator`로 Grafana에 로그인합니다.
1. 왼쪽 메뉴에서 **Administration** 옆의 화살표를 클릭하고 **Users and access**를 클릭한 다음 **Teams**를 선택합니다.
1. **New Team**을 클릭합니다.
1. 각 필드를 채우고 **Create**를 클릭합니다.
1. **Save**를 클릭합니다. 이제 팀 구성원을 추가할 수 있습니다.

**New team** 페이지에는 **Auto-create a team folder** 옵션도 있습니다. 설정 중에 Grafana가 해당 팀이 소유하는 폴더를 만들게 하려면 **Auto-create a team folder**를 선택하세요. 자세한 내용은 [팀 폴더 관리하기](team-folders/index.md)를 참고하세요.

## 팀 구성원 추가하기

**참고**

> RBAC 적용이 활성화된 Grafana Enterprise 또는 Grafana Cloud에서 팀 구성원을 추가하거나 보려면 `org.users:read` 권한이 필요하며, 이 권한은 일반적으로 `Organization Administrators`에게만 부여됩니다.
>
> Grafana OSS(또는 라이선스가 없는 경우)에서는 `team administrators`가 추가 권한 없이 조직의 모든 사용자를 검색하고 추가할 수 있습니다.

다른 사용자에게 팀 대시보드와 폴더에 대한 접근 권한을 제공하려면 새 팀에 구성원을 추가하거나 기존 팀에 팀 구성원을 추가하세요.

팀 구성원을 추가하려면 다음 단계를 완료하세요.

1. `org administrator` 또는 `team administrator`로 Grafana에 로그인합니다.
1. 왼쪽 메뉴에서 **Administration** 옆의 화살표를 클릭하고 **Users and access**를 클릭한 다음 **Teams**를 선택합니다.
1. 구성원을 추가할 팀의 이름을 클릭하고 **+ Add member**를 클릭합니다.
1. 사용자를 검색하여 선택합니다.
1. 사용자를 팀 **Member**로 추가할지 **Admin**으로 추가할지 선택합니다.
1. **Save**를 클릭합니다.

## 팀 구성원 권한 부여 또는 변경하기

팀 구성원 권한을 추가하거나 수정하려면 이 작업을 완료하세요.

팀 구성원 권한을 부여하려면 다음과 같이 합니다.

1. `org administrator` 또는 `team administrator`로 Grafana에 로그인합니다.
1. 왼쪽 메뉴에서 **Administration** 옆의 화살표를 클릭하고 **Users and access**를 클릭한 다음 **Teams**를 선택합니다.
1. 팀 구성원 권한을 추가하거나 수정할 팀의 이름 옆에 있는 연필 아이콘을 클릭합니다.
1. 팀 구성원 목록에서 변경할 사용자를 찾습니다. 필요하면 검색 필드를 사용하여 목록을 필터링할 수 있습니다.
1. **Permission** 열 아래에서 새 권한 수준을 선택합니다.

## Grafana 팀에 역할 추가하기

지정한 팀에 역할을 추가하거나 삭제할 수 있습니다.

역할을 추가하려면 다음 단계를 완료하세요.

1. `org administrator` 또는 `team administrator`로 Grafana에 로그인합니다.
1. 왼쪽 메뉴에서 **Administration** 옆의 화살표를 클릭하고 **Users and access**를 클릭한 다음 **Teams**를 선택합니다.
1. 팀을 선택하고 **Role** 열 아래를 클릭합니다.
    현재 고정 역할 또는 플러그인 역할 목록에서 선택하거나 모든 역할을 지우고 새로 시작합니다.
    각 역할 위에 마우스를 올리면 오른쪽에 권한 목록이 나타납니다.
    더 세밀하게 제어하려면 어떤 권한이든 선택을 해제할 수 있습니다.
1. **Update**를 클릭하여 새 역할을 추가합니다.

역할을 삭제하려면 역할 이름 옆의 체크 표시를 제거하고 **Update**를 클릭합니다.

## 팀 삭제하기

더 이상 필요하지 않은 팀을 삭제합니다. 이 작업은 팀을 영구적으로 삭제하고 대시보드와 폴더에서 모든 팀 권한을 제거합니다. 이 작업에는 `Organization Administrator` 권한이 필요합니다.

1. `org administrator` 또는 `team administrator`로 Grafana에 로그인합니다.
1. 왼쪽 메뉴에서 **Administration** 옆의 화살표를 클릭하고 **Users and access**를 클릭한 다음 **Teams**를 선택합니다.
1. 팀 이름 오른쪽에 있는 **red X**를 클릭합니다.
1. **Delete**를 클릭합니다.
