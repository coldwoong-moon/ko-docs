<!-- 원문: https://docs.github.com/en/actions/how-tos/manage-runners/larger-runners/manage-larger-runners | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 대형 러너 관리하기

조직이나 엔터프라이즈의 대형 러너를 구성할 수 있습니다.

!!! info "Info"

    **이 기능을 사용할 수 있는 사람**

    엔터프라이즈 또는 조직 소유자는 대형 러너를 관리할 수 있습니다.

    GitHub 호스팅 대형 러너는 GitHub Team 또는 GitHub Enterprise Cloud 요금제를 사용하는 조직과 엔터프라이즈에서만 사용할 수 있습니다.

    [GitHub Actions 가입하기](https://github.com/pricing?ref_product=ghec&ref_type=trial&ref_style=button)

## 조직에 대형 러너 추가하기

조직 소유자는 조직에 대형 러너를 추가하고 이를 사용할 수 있는 리포지토리를 제어할 수 있습니다. 조직의 새 러너를 만들면 기본적으로 조직의 모든 리포지토리가 러너에 액세스할 수 있습니다. 러너를 사용할 수 있는 리포지토리를 제한하려면 특정 리포지토리에 대한 액세스 권한이 있는 러너 그룹에 러너를 할당하세요. 자세한 내용은 [리포지토리가 대형 러너에 액세스하도록 허용하기](#allowing-repositories-to-access-larger-runners)를 참고하세요.

사용 가능한 옵션 목록에서 운영 체제와 하드웨어 구성을 선택할 수 있습니다. 자동 크기 조정을 통해 이 러너의 새 인스턴스가 배포되면 여기서 정의한 것과 같은 운영 체제와 하드웨어 구성을 사용합니다.

새 러너는 기본 그룹에 자동으로 할당되며, 러너를 만드는 과정에서 러너가 참여해야 하는 그룹을 선택할 수도 있습니다. 또한 러너를 등록한 후 러너의 그룹 멤버십을 수정할 수 있습니다. 자세한 내용은 [대형 러너 접근 제어하기](control-access.md)를 참고하세요.

1. GitHub에서 조직의 기본 페이지로 이동합니다.
1. 조직 이름 아래에서 **Settings**를 클릭합니다. "Settings" 탭이 보이지 않으면 **![더 보기](../../../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"}** 드롭다운 메뉴를 선택한 다음 **Settings**를 클릭합니다.

    ![조직 프로필의 탭 스크린샷. "Settings" 탭이 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../../github-actions/img/help/discussions/org-settings-global-nav-update.png.webp)

1. 왼쪽 사이드바에서 **Actions**를 클릭한 다음 **Runners**를 클릭합니다.
1. **New runner**를 클릭한 다음 **New GitHub-hosted runner**를 클릭합니다.
1. 새 러너를 구성하는 데 필요한 세부 정보를 입력합니다.

    - **Name:** 새 러너의 이름을 입력합니다. 쉽게 식별할 수 있도록 `ubuntu-24.04-16core`처럼 하드웨어와 운영 구성을 나타내야 합니다.
    - **Platform:** 사용 가능한 옵션에서 플랫폼을 선택합니다. 플랫폼을 선택하면 특정 이미지를 선택할 수 있습니다.

        사용자 지정 이미지를 빌드하는 경우 러너에 대해 선택하는 플랫폼은 빌드하려는 이미지의 플랫폼과 일치해야 합니다. 러너의 플랫폼은 다음 중 하나일 수 있습니다.

        - Linux x64
        - Linux ARM64
        - Windows x64

    - **Image:** 사용 가능한 옵션에서 이미지를 선택합니다. 이미지를 선택하면 특정 크기를 선택할 수 있습니다.

        - **GitHub-owned:** GitHub에서 관리하는 이미지의 경우 이 탭에서 이미지를 선택합니다.
        - **Partner:** 파트너가 관리하는 이미지의 경우 이 탭에서 이미지를 선택합니다. 예를 들어 기본 Windows 11 데스크톱, GPU 최적화, arm64 이미지가 이 탭에 있습니다.
        - **Custom:** 조직이나 엔터프라이즈에서 만든 이미지의 경우 이 탭에서 이미지를 선택합니다. 사용자 지정 이미지는 사용자, 조직 또는 엔터프라이즈가 설정한 이미지 빌드 러너에서 워크플로를 실행해 만듭니다. 자세한 내용은 [사용자 지정 이미지 설치하기](use-custom-images.md#installing-custom-images)를 참고하세요.

    - **Size:** 사용 가능한 옵션 목록에서 하드웨어 구성을 선택합니다. 사용 가능한 크기는 이전 단계에서 선택한 이미지에 따라 다릅니다. GPU 러너의 경우 **GPU-powered** 탭에서 크기를 선택합니다.
    - **Maximum concurrency:** 언제든지 활성 상태일 수 있는 최대 작업 수를 선택합니다.
    - **Runner group:** 러너가 구성원이 될 그룹을 선택합니다. 이 그룹은 수요에 맞게 확장되고 축소되는 러너의 여러 인스턴스를 호스팅합니다.

    !!! note "Note"

        대형 러너의 이름은 그 기능을 결정할 수 있습니다. 예를 들어 코드 스캐닝 기본 설정에 대형 러너를 사용하려면 러너의 이름이 `code-scanning`이어야 합니다. 대형 러너를 사용한 코드 스캐닝에 대한 자세한 내용은 [기본 설정용 대형 러너 구성하기](https://docs.github.com/en/code-security/how-tos/find-and-fix-code-vulnerabilities/manage-your-configuration/configure-larger-runners)를 참고하세요.

1. **Create runner**를 클릭합니다.
1. 리포지토리가 대형 러너에 액세스할 수 있게 하려면 러너를 사용할 수 있는 리포지토리 목록에 추가합니다. 자세한 내용은 [리포지토리가 대형 러너에 액세스하도록 허용하기](#allowing-repositories-to-access-larger-runners)를 참고하세요.

## 리포지토리가 대형 러너에 액세스하도록 허용하기

리포지토리는 러너 그룹을 통해 대형 러너에 대한 액세스 권한을 부여받습니다. 엔터프라이즈 관리자는 엔터프라이즈 수준 러너 그룹에 대한 액세스 권한을 부여할 조직을 선택할 수 있으며, 조직 소유자는 모든 대형 러너에 대한 리포지토리 수준 액세스를 제어합니다.

조직 소유자는 조직의 리포지토리에 대해 엔터프라이즈 수준 러너 그룹을 사용하고 구성하거나, 조직 수준 러너 그룹을 만들어 액세스를 제어할 수 있습니다.

- **엔터프라이즈 수준 러너 그룹의 경우:** 기본적으로 조직의 리포지토리는 엔터프라이즈 수준 러너 그룹에 액세스할 수 없습니다. 리포지토리에 엔터프라이즈 러너 그룹에 대한 액세스 권한을 부여하려면 조직 소유자가 각 엔터프라이즈 러너 그룹을 구성하고 액세스 권한이 있는 리포지토리를 선택해야 합니다.
- **조직 수준 러너 그룹의 경우:** 기본적으로 조직의 모든 리포지토리에는 조직 수준 러너 그룹에 대한 액세스 권한이 부여됩니다. 액세스 권한이 있는 리포지토리를 제한하려면 조직 소유자가 조직 러너 그룹을 구성하고 액세스 권한이 있는 리포지토리를 선택해야 합니다.

리포지토리가 대형 러너에 액세스할 수 있게 되면 대형 러너를 워크플로 파일에 추가할 수 있습니다. 자세한 내용은 [대형 러너에서 작업 실행하기](use-larger-runners.md)를 참고하세요.

1. 러너 그룹이 있는 조직의 기본 페이지로 이동합니다.
1. **Settings**를 클릭합니다.

1. 왼쪽 사이드바에서 **Actions**를 클릭한 다음 **Runner groups**를 클릭합니다.
1. 페이지의 두 목록 중 하나에서 러너 그룹을 선택합니다. 조직 수준 러너 그룹은 페이지 위쪽에 나열되고 엔터프라이즈 수준 러너 그룹은 "Shared by the Enterprise" 아래에 나열됩니다.
1. 러너 그룹 페이지의 "Repository access" 아래에서 **All repositories** 또는 **Selected repositories**를 선택합니다. 특정 리포지토리에 액세스 권한을 부여하기로 선택한 경우 ![설정 톱니바퀴](../../../../../github-actions/img/octicon-gear.svg){width="16"}를 클릭한 다음 목록에서 액세스 권한을 부여하려는 리포지토리를 선택합니다.

!!! warning "Warning"

    고정 IP 범위를 사용하는 경우 대형 러너를 비공개 리포지토리에서만 사용하는 것이 좋습니다. 리포지토리의 포크가 워크플로에서 코드를 실행하는 풀 리퀘스트를 만들어 대형 러너에서 위험한 코드를 실행할 수 있기 때문입니다.
    자세한 내용은 [대형 러너 접근 제어하기](control-access.md)를 참고하세요.

워크플로가 러너 그룹을 통해서만 러너를 대상으로 하도록 요구하려면 조직 또는 엔터프라이즈 수준에서 표준 GitHub 호스팅 러너를 비활성화할 수 있습니다. [조직의 GitHub Actions 비활성화 또는 제한하기](https://docs.github.com/en/organizations/managing-organization-settings/disabling-or-limiting-github-actions-for-your-organization)와 [엔터프라이즈에서 GitHub Actions 정책 적용하기](https://docs.github.com/en/admin/enforcing-policies/enforcing-policies-for-your-enterprise/enforcing-policies-for-github-actions-in-your-enterprise)를 참고하세요.

## 대형 러너의 이름 변경하기

!!! note "Note"

    대형 러너의 이름은 그 기능을 결정할 수 있습니다. 예를 들어 코드 스캐닝 기본 설정에 대형 러너를 사용하려면 러너의 이름이 `code-scanning`이어야 합니다. 대형 러너를 사용한 코드 스캐닝에 대한 자세한 내용은 [기본 설정용 대형 러너 구성하기](https://docs.github.com/en/code-security/how-tos/find-and-fix-code-vulnerabilities/manage-your-configuration/configure-larger-runners)를 참고하세요.

1. GitHub에서 조직의 기본 페이지로 이동합니다.
1. 조직 이름 아래에서 **Settings**를 클릭합니다. "Settings" 탭이 보이지 않으면 **![더 보기](../../../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"}** 드롭다운 메뉴를 선택한 다음 **Settings**를 클릭합니다.

    ![조직 프로필의 탭 스크린샷. "Settings" 탭이 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../../github-actions/img/help/discussions/org-settings-global-nav-update.png.webp)

1. 왼쪽 사이드바에서 **Actions**를 클릭한 다음 **Runners**를 클릭합니다.
1. 러너 목록에서 편집하려는 러너를 선택합니다.
1. "Name" 아래의 텍스트 필드에 러너의 새 이름을 입력합니다.
1. **Save**를 클릭합니다.

## 대형 러너의 크기 변경하기

1. GitHub에서 조직의 기본 페이지로 이동합니다.
1. 조직 이름 아래에서 **Settings**를 클릭합니다. "Settings" 탭이 보이지 않으면 **![더 보기](../../../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"}** 드롭다운 메뉴를 선택한 다음 **Settings**를 클릭합니다.

    ![조직 프로필의 탭 스크린샷. "Settings" 탭이 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../../github-actions/img/help/discussions/org-settings-global-nav-update.png.webp)

1. 왼쪽 사이드바에서 **Actions**를 클릭한 다음 **Runners**를 클릭합니다.
1. 러너 목록에서 편집하려는 러너를 선택합니다.
1. "Size" 아래의 사용 가능한 옵션 목록에서 러너의 새 크기를 선택합니다. 사용 가능한 크기는 러너에 설치된 이미지에 따라 다릅니다.
1. **Save**를 클릭합니다.

## 대형 러너의 이미지 변경하기

1. GitHub에서 조직의 기본 페이지로 이동합니다.
1. 조직 이름 아래에서 **Settings**를 클릭합니다. "Settings" 탭이 보이지 않으면 **![더 보기](../../../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"}** 드롭다운 메뉴를 선택한 다음 **Settings**를 클릭합니다.

    ![조직 프로필의 탭 스크린샷. "Settings" 탭이 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../../github-actions/img/help/discussions/org-settings-global-nav-update.png.webp)

1. 왼쪽 사이드바에서 **Actions**를 클릭한 다음 **Runners**를 클릭합니다.
1. 러너 목록에서 편집하려는 러너를 선택합니다.
1. "Image" 아래의 사용 가능한 옵션 목록에서 러너의 새 이미지를 선택합니다. 사용 가능한 이미지는 GitHub 소유 이미지로 제한됩니다.
1. **Save**를 클릭합니다.

## 대형 러너의 자동 크기 조정 구성하기

특정 러너 집합에 대해 동시에 실행할 수 있는 최대 작업 수를 제어할 수 있습니다. 이 필드를 더 높은 값으로 설정하면 병렬 처리로 인해 워크플로가 차단되는 것을 방지하는 데 도움이 될 수 있습니다.

1. GitHub에서 조직의 기본 페이지로 이동합니다.
1. 조직 이름 아래에서 **Settings**를 클릭합니다. "Settings" 탭이 보이지 않으면 **![더 보기](../../../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"}** 드롭다운 메뉴를 선택한 다음 **Settings**를 클릭합니다.

    ![조직 프로필의 탭 스크린샷. "Settings" 탭이 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../../github-actions/img/help/discussions/org-settings-global-nav-update.png.webp)

1. 왼쪽 사이드바에서 **Actions**를 클릭한 다음 **Runners**를 클릭합니다.
1. 러너 목록에서 편집하려는 러너를 선택합니다.
1. "Capacity" 섹션의 "Maximum concurrency" 아래에 동시에 실행할 수 있도록 허용하려는 최대 작업 수를 입력합니다.
1. **Save**를 클릭합니다.

## 대형 러너의 고정 IP 주소 만들기

!!! note "Note"

    - 고정 IP 주소를 사용하려면 조직이 GitHub Enterprise Cloud를 사용해야 합니다. GitHub Enterprise Cloud를 무료로 사용해 보는 방법에 대한 자세한 내용은 [GitHub Enterprise Cloud 평가판 설정하기](https://docs.github.com/en/admin/overview/setting-up-a-trial-of-github-enterprise-cloud)를 참고하세요.
    - macOS 대형 러너는 고정 IP 주소를 지원하지 않습니다.

대형 러너에 고정 IP 주소를 활성화할 수 있습니다. 이렇게 하면 대형 러너에 고정 IP 주소 범위가 할당됩니다. 할당된 범위의 모든 IP 주소를 사용할 수 있습니다. 기본적으로 계정에 고정 IP 주소 범위가 있는 대형 러너 풀을 최대 10개까지 구성할 수 있습니다. 고정 IP 주소 범위가 있는 대형 러너 풀을 10개보다 많이 사용하려면 [GitHub 지원 포털](https://support.github.com)을 통해 문의하세요.

만드는 각 대형 러너는 단일 머신이 아닙니다. 러너를 만들 때 설정한 최대 동시성까지 동시 작업을 처리하도록 자동으로 확장되는 러너 풀입니다. 풀의 모든 작업은 같은 고정 IP 주소 범위를 공유합니다. 즉, 고정 IP 범위가 하나인 단일 대형 러너는 추가 러너 없이도 동시에 실행되는 많은 작업을 처리할 수 있습니다.

할당된 범위에서 사용 가능한 IP 주소 수는 동시 작업 수를 제한하지 않습니다. 러너 풀 안에는 할당된 범위의 IP 주소를 많이 재사용할 수 있게 하는 로드 밸런서가 있습니다. 이를 통해 각 머신에 고정 IP 주소가 할당되면서도 워크플로가 대규모로 동시에 실행될 수 있습니다.

1. GitHub에서 조직의 기본 페이지로 이동합니다.
1. 조직 이름 아래에서 **Settings**를 클릭합니다. "Settings" 탭이 보이지 않으면 **![더 보기](../../../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"}** 드롭다운 메뉴를 선택한 다음 **Settings**를 클릭합니다.

    ![조직 프로필의 탭 스크린샷. "Settings" 탭이 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../../github-actions/img/help/discussions/org-settings-global-nav-update.png.webp)

1. 왼쪽 사이드바에서 **Actions**를 클릭한 다음 **Runners**를 클릭합니다.
1. 러너 목록에서 편집하려는 러너를 선택합니다.
1. 러너에 고정 IP 주소를 할당하려면 "Networking" 아래에서 **Assign unique & static public IP address ranges for this runner**를 선택합니다.
1. **Save**를 클릭합니다.

## Azure Storage 방화벽 고려 사항

### 같은 지역의 가상 머신과 스토리지 계정

네트워크 규칙으로 보호되는 Azure Storage 계정을 사용하는 경우, Azure에서 호스팅되는 대형 러너 가상 머신에서 같은 Azure 지역의 스토리지 계정으로 가는 트래픽은 비공개 Azure IP 주소를 사용합니다. 러너의 공용 IP 범위는 사용하지 않습니다.

따라서 러너 공용 IP 허용 목록에만 의존하는 Azure Storage 방화벽 규칙은 예상대로 작동하지 않을 수 있습니다. 이로 인해 403(AuthorizationFailure) 응답으로 나타나는 연결 실패가 발생할 수 있으며, 오류 메시지는 다음과 비슷합니다.

```text
The request may be blocked by network rules of storage account. Please check network rule set using 'az storage account show -n accountname --query networkRuleSet'.
  If you want to change the default action to apply when no rule matches, please use 'az storage account update'.
```

자세한 내용은 Microsoft 문서의 [Azure Storage 방화벽에 대한 지침 및 제한 사항](https://learn.microsoft.com/en-us/azure/storage/common/storage-network-security-limitations)과 [Azure Storage의 네트워크 라우팅 기본 설정 구성](https://learn.microsoft.com/en-us/azure/storage/common/configure-network-routing-preference?tabs=azure-portal&source=docs)을 참고하세요.

!!! note "Note"

    `static public IP ranges`나 `Azure VNet`을 사용하지 않는 한 대형 러너에 대해 Azure Storage 방화벽 네트워크 규칙을 구성하는 것은 권장하지 않습니다.
    공용 IP 범위는 동적일 수 있으므로 허용 목록 기반 규칙이 깨져 간헐적인 연결 실패가 발생할 수 있습니다.
    [대형 러너 레퍼런스](../../../reference/runners/larger-runners.md#networking-for-larger-runners)를 참고하세요.

### 고정 IP 범위와 서비스 엔드포인트 사용하기

스토리지 계정 네트워크 규칙을 안전하게 활성화하는 한 가지 방법은 고정 IP가 있는 러너를 사용하고, 해당 고정 IP를 호스팅하는 가상 네트워크에 대해 Azure Storage 서비스 엔드포인트를 구성하도록 지원을 요청하는 것입니다. 자세한 내용은 [Azure 가상 네트워크 서비스 엔드포인트](https://learn.microsoft.com/en-us/azure/virtual-network/virtual-network-service-endpoints-overview)를 참고하세요.

이 구성을 설정하려면 [GitHub 지원 포털](https://support.github.com/)을 통해 GitHub 지원팀에 문의하세요.

### Azure VNET 구성하기

Azure Storage 계정에 안전하게 연결하는 또 다른 방법은 GitHub 호스팅 러너에 Azure VNET을 활성화하는 것입니다.

- [조직의 GitHub 호스팅 러너용 Azure 프라이빗 네트워킹 소개](https://docs.github.com/en/organizations/managing-organization-settings/about-azure-private-networking-for-github-hosted-runners-in-your-organization)
