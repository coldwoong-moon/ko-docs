<!-- 원문: https://docs.github.com/en/actions/how-tos/manage-runners/larger-runners/control-access | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 대형 러너 접근 제어하기

정책을 사용해 조직이나 엔터프라이즈에 추가된 대형 러너에 대한 액세스를 제한할 수 있습니다.

!!! info "Info"

    **이 기능을 사용할 수 있는 사람**

    대형 러너는 GitHub Team 또는 GitHub Enterprise Cloud 요금제를 사용하는 조직과 엔터프라이즈만 사용할 수 있습니다.

## 대형 러너에 대한 액세스 관리하기

!!! note "Note"

    워크플로에서 대형 러너로 작업을 보내려면 먼저 러너 그룹에 대한 권한을 구성해야 합니다. 자세한 내용은 다음 섹션을 참고하세요.

러너 그룹은 대형 러너에서 작업을 실행할 수 있는 리포지토리를 제어하는 데 사용됩니다. 대형 러너를 정의한 위치에 따라 관리 계층의 각 수준에서 그룹에 대한 액세스를 관리해야 합니다.

- **엔터프라이즈 수준의 러너:** 기본적으로 조직의 리포지토리는 엔터프라이즈 수준 러너 그룹에 액세스할 수 없습니다. 리포지토리에 엔터프라이즈 러너 그룹에 대한 액세스 권한을 부여하려면 조직 소유자가 각 엔터프라이즈 러너 그룹을 구성하고 액세스 권한이 있는 리포지토리를 선택해야 합니다.
- **조직 수준의 러너:** 기본적으로 조직의 모든 리포지토리에는 조직 수준 러너 그룹에 대한 액세스 권한이 부여됩니다. 액세스 권한이 있는 리포지토리를 제한하려면 조직 소유자가 조직 러너 그룹을 구성하고 액세스 권한이 있는 리포지토리를 선택해야 합니다.

예를 들어 다음 다이어그램에는 엔터프라이즈 수준에 `grp-ubuntu-24.04-16core`라는 러너 그룹이 있습니다. `octo-repo`라는 리포지토리가 그룹의 러너를 사용하려면 먼저 엔터프라이즈 수준에서 `octo-org` 조직에 대한 액세스를 허용하도록 그룹을 구성해야 합니다. 그런 다음 조직 수준에서 `octo-repo`에 대한 액세스를 허용하도록 그룹을 구성해야 합니다.

![엔터프라이즈 수준에서 정의된 러너 그룹과 두 리포지토리에 대한 액세스를 허용하는 조직 구성을 보여 주는 다이어그램.](../../../../../github-actions/img/help/actions/hosted-runner-mgmt.png.webp)

## 조직의 러너 그룹 만들기

!!! warning "Warning"

    고정 IP 범위를 사용하는 경우 대형 러너를 비공개 리포지토리에서만 사용하는 것이 좋습니다. 리포지토리의 포크가 워크플로에서 코드를 실행하는 풀 리퀘스트를 만들어 대형 러너에서 위험한 코드를 실행할 수 있기 때문입니다.

!!! note "Note"

    러너 그룹을 만들 때는 러너 그룹에 액세스할 수 있는 리포지토리를 정의하는 정책을 선택해야 합니다. 러너 그룹에 액세스할 수 있는 리포지토리와 워크플로를 변경하려면 조직 소유자가 조직에 대한 정책을 설정하면 됩니다. 자세한 내용은 [그룹으로 자체 호스팅 러너 접근 관리하기](../self-hosted-runners/manage-access.md#changing-which-repositories-can-access-a-runner-group)를 참고하세요.

모든 조직에는 단일 기본 러너 그룹이 있습니다. GitHub Team 요금제를 사용하는 조직 소유자는 조직 수준 러너 그룹을 추가로 만들 수 있습니다.

등록 프로세스 중에 그룹을 지정하지 않으면 러너는 기본 그룹에 자동으로 추가됩니다. 나중에 러너를 기본 그룹에서 사용자 지정 그룹으로 옮길 수 있습니다.

REST API로 러너 그룹을 만드는 방법에 대한 자세한 내용은 [GitHub Actions용 REST API 엔드포인트](https://docs.github.com/en/rest/actions#self-hosted-runner-groups)를 참고하세요.

1. GitHub에서 조직의 기본 페이지로 이동합니다.
1. 조직 이름 아래에서 **Settings**를 클릭합니다. "Settings" 탭이 보이지 않으면 **![더 보기](../../../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"}** 드롭다운 메뉴를 선택한 다음 **Settings**를 클릭합니다.

    ![조직 프로필의 탭 스크린샷. "Settings" 탭이 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../../github-actions/img/help/discussions/org-settings-global-nav-update.png.webp)

1. 왼쪽 사이드바에서 **Actions**를 클릭한 다음 **Runner groups**를 클릭합니다.
1. "Runner groups" 섹션에서 **New runner group**을 클릭합니다.
1. 러너 그룹의 이름을 입력합니다.
1. 리포지토리 액세스에 대한 정책을 할당합니다.

    특정 리포지토리 목록이나 조직의 모든 리포지토리에서 액세스할 수 있도록 러너 그룹을 구성할 수 있습니다. 기본적으로 비공개 리포지토리만 러너 그룹의 러너에 액세스할 수 있지만 이를 재정의할 수 있습니다. 엔터프라이즈에서 공유한 조직의 러너 그룹을 구성하는 경우에는 이 설정을 재정의할 수 없습니다.

1. **Create group**을 클릭해 그룹을 만들고 정책을 적용합니다.

## 러너 그룹에 액세스할 수 있는 리포지토리 변경하기

!!! warning "Warning"

    고정 IP 범위를 사용하는 경우 대형 러너를 비공개 리포지토리에서만 사용하는 것이 좋습니다. 리포지토리의 포크가 워크플로에서 코드를 실행하는 풀 리퀘스트를 만들어 대형 러너에서 위험한 코드를 실행할 수 있기 때문입니다.

조직의 러너 그룹에 대해 러너 그룹에 액세스할 수 있는 조직의 리포지토리를 변경할 수 있습니다.

1. 러너 그룹이 있는 조직의 기본 페이지로 이동합니다.
1. **Settings**를 클릭합니다.

1. 왼쪽 사이드바에서 **Actions**를 클릭한 다음 **Runner groups**를 클릭합니다.

1. 그룹 목록에서 구성하려는 러너 그룹을 클릭합니다.
1. "Repository access" 아래에서 드롭다운 메뉴를 사용해 **Selected repositories**를 클릭합니다.

    1. 드롭다운 메뉴의 오른쪽에서 ![톱니바퀴 아이콘](../../../../../github-actions/img/octicon-gear.svg){width="16"}을 클릭합니다.
    1. 팝업에서 확인란을 사용해 이 러너 그룹에 액세스할 수 있는 리포지토리를 선택합니다.

1. **Save group**을 클릭합니다.

## 대형 러너의 프라이빗 네트워크 액세스 구성하기

Azure VNET에서 GitHub 호스팅 러너를 사용할 수 있습니다. 이렇게 하면 러너의 네트워킹 정책을 완전히 제어하면서 CI/CD에 GitHub가 관리하는 인프라를 사용할 수 있습니다. Azure VNET에 대한 자세한 내용은 Azure 문서의 [What is Azure Virtual Network?](https://learn.microsoft.com/en-us/azure/virtual-network/virtual-networks-overview)를 참고하세요.

조직이 Azure VNET에 연결되도록 구성한 경우 러너 그룹에 가상 네트워크에 대한 액세스 권한을 부여할 수 있습니다. 자세한 내용은 [GitHub 호스팅 러너의 프라이빗 네트워킹](../../../concepts/runners/private-networking.md#using-an-azure-virtual-network-vnet)을 참고하세요.

네트워크 구성이 있는 러너 그룹에는 macOS 대형 러너를 할당할 수 없습니다. 마찬가지로 macOS 대형 러너가 포함된 러너 그룹에는 네트워크 구성을 추가할 수 없습니다.

## 러너 그룹의 이름 변경하기

1. 러너 그룹이 있는 조직의 기본 페이지로 이동합니다.
1. **Settings**를 클릭합니다.

1. 왼쪽 사이드바에서 **Actions**를 클릭한 다음 **Runner groups**를 클릭합니다.
1. 그룹 목록에서 구성하려는 러너 그룹을 클릭합니다.
1. "Group name" 아래의 텍스트 필드에 새 러너 그룹 이름을 입력합니다.
1. **Save**를 클릭합니다.

## 러너를 그룹으로 옮기기

등록 프로세스 중에 러너 그룹을 지정하지 않으면 새 러너는 기본 그룹에 자동으로 할당되며, 이후 다른 그룹으로 옮길 수 있습니다.

1. GitHub에서 조직의 기본 페이지로 이동합니다.
1. 조직 이름 아래에서 **Settings**를 클릭합니다. "Settings" 탭이 보이지 않으면 **![더 보기](../../../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"}** 드롭다운 메뉴를 선택한 다음 **Settings**를 클릭합니다.

    ![조직 프로필의 탭 스크린샷. "Settings" 탭이 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../../github-actions/img/help/discussions/org-settings-global-nav-update.png.webp)

1. 왼쪽 사이드바에서 **Actions**를 클릭한 다음 **Runners**를 클릭합니다.
1. "Runners" 목록에서 구성하려는 러너를 클릭합니다.
1. **Runner group** 드롭다운을 선택합니다.
1. "Move runner to group"에서 러너의 대상 그룹을 선택합니다.

## 러너 그룹 제거하기

러너 그룹을 제거하려면 먼저 그룹에서 모든 러너를 옮기거나 제거해야 합니다.

1. 러너 그룹이 있는 조직의 기본 페이지로 이동합니다.
1. **Settings**를 클릭합니다.

1. 왼쪽 사이드바에서 **Actions**를 클릭한 다음 **Runner groups**를 클릭합니다.
1. 그룹 목록에서 삭제하려는 그룹의 오른쪽에 있는 ![가로 케밥 아이콘](../../../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"}을 클릭합니다.
1. 그룹을 제거하려면 **Remove group**을 클릭합니다.
1. 확인 메시지를 검토하고 **Remove this runner group**을 클릭합니다.
