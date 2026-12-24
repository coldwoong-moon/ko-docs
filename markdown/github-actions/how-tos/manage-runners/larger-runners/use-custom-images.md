<!-- 원문: https://docs.github.com/en/actions/how-tos/manage-runners/larger-runners/use-custom-images | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 사용자 지정 이미지 사용하기

조직이나 엔터프라이즈에서 GitHub 호스팅 대형 러너의 사용자 지정 이미지를 만들고, 관리하고, 사용하세요.

!!! info "Info"

    **이 기능을 사용할 수 있는 사람**

    GitHub 호스팅 대형 러너는 GitHub Team 또는 GitHub Enterprise Cloud 요금제를 사용하는 조직과 엔터프라이즈에서만 사용할 수 있습니다.

    [GitHub Actions 가입하기](https://github.com/pricing?ref_product=ghec&ref_type=trial&ref_style=button)

## 사용자 지정 이미지

사용자 지정 이미지를 만들어 GitHub 호스팅 대형 러너가 사용하는 정확한 환경을 정의할 수 있습니다. 사용자 지정 이미지를 사용하면 도구, 종속성, 구성을 미리 설치해 워크플로 속도를 높이고 작업 간의 일관성을 개선할 수 있습니다.

러너가 사용자 지정 이미지를 사용하면 "미리 준비된" 환경처럼 작동합니다. 워크플로가 실행될 때마다가 아니라 이미지를 만들 때 한 번만 패키지와 바이너리를 다운로드하므로 워크플로가 더 빨리 완료될 수 있습니다. 사용자 지정 이미지에 대한 자세한 내용은 [러너 이미지](../../../concepts/runners/github-hosted-runners.md#runner-images)를 참고하세요.

사용자 지정 이미지를 사용하는 프로세스는 다음 세 가지 주요 단계로 이루어집니다.

1. [이미지 생성 러너 설정하기](#setting-up-an-image-generation-runner): 사용자 지정 이미지를 빌드하고 저장할 대형 러너를 만듭니다.
1. [사용자 지정 이미지 생성하기](#generating-a-custom-image): 이미지 생성 러너를 사용해 워크플로를 실행해 사용자 지정 이미지를 생성합니다.
1. [사용자 지정 이미지 설치하기](#installing-custom-images): 사용자 지정 이미지를 사용하는 러너를 만듭니다.

## 사전 요구 사항

사용자 지정 이미지를 만들기 전에 다음 요구 사항이 충족되는지 확인하세요.

- **정책**: 조직이나 엔터프라이즈에 사용자 지정 이미지가 활성화되어 있어야 합니다. 엔터프라이즈 소유자는 Actions 정책 설정에서 사용자 지정 이미지에 대한 액세스를 관리하고 보존 정책을 설정할 수 있습니다. 자세한 내용은 [엔터프라이즈에서 GitHub Actions 정책 적용하기](https://docs.github.com/en/admin/enforcing-policies/enforcing-policies-for-your-enterprise/enforcing-policies-for-github-actions-in-your-enterprise#custom-images)를 참고하세요.
- **권한**: 사용자 지정 이미지를 만들고 관리하려면 조직 또는 엔터프라이즈 소유자이거나, `CI/CD Admin` 역할이 있거나, 다음과 같은 세분화된 권한이 있는 역할이 있어야 합니다.

    - View organization hosted runner custom images
    - Manage organization hosted runner custom images
    - Manage organization runners and runner groups

    자세한 내용은 [사용자 지정 조직 역할의 권한](https://docs.github.com/en/organizations/managing-peoples-access-to-your-organization-with-roles/permissions-of-custom-organization-roles)을 참고하세요.

## 이미지 생성 러너 설정하기

사용자 지정 이미지를 만들려면 먼저 이미지 생성 러너를 설정해야 합니다. 러너를 만들 때 러너에 대해 선택하는 플랫폼은 빌드하려는 이미지의 플랫폼과 일치해야 합니다. 러너의 플랫폼은 Linux x64, Linux ARM64 또는 Windows x64일 수 있습니다.

1. 대형 러너를 만듭니다.

    - 조직의 경우 [조직에 대형 러너 추가하기](manage-larger-runners.md#adding-a-larger-runner-to-an-organization)를 참고하세요.
    - 엔터프라이즈의 경우 [엔터프라이즈에 대형 러너 추가하기](manage-larger-runners.md)를 참고하세요.

1. 러너를 구성할 때 이미지 생성 러너에 대해 다음 구성을 선택합니다.

    - **Platform**: 만들려는 이미지의 플랫폼과 일치하는 지원되는 플랫폼(Linux x64, Linux ARM64 또는 Windows x64)을 선택합니다.
    - **Image**: 기반으로 사용할 이미지를 선택한 다음 **Enable this runner to generate custom images** 확인란을 선택합니다.

        - GitHub 소유 이미지에서 시작하거나, 깨끗한 OS에서 시작하는 기본 이미지를 선택할 수 있습니다.
        - 기존 사용자 지정 이미지를 기반으로 시작해 계층화된 이미지 워크플로를 구성할 수 있습니다.
        - ARM64 플랫폼의 경우 도구가 미리 설치된 ARM 관리 이미지를 선택할 수도 있습니다.

    - **Runner group**: 러너가 구성원이 될 그룹을 선택합니다. 사용자 지정 이미지가 만들어지면 이 러너 그룹의 러너만 해당 이미지의 새 버전을 생성할 수 있습니다.

## 사용자 지정 이미지 생성하기

이미지 생성 러너를 만든 후 `snapshot` 키워드가 포함된 워크플로를 실행해 사용자 지정 이미지를 생성합니다.

이미지 생성을 위해 워크플로를 구성하려면 다음과 같이 합니다.

- `runs-on` 값을 직접 만든 이미지 생성 러너의 이름으로 설정합니다.
- 아래에 표시된 문자열 구문이나 매핑 구문을 사용해 작업에 `snapshot` 키워드를 추가합니다.

    - `snapshot` 키워드가 포함된 각 작업은 별도의 이미지를 만듭니다. 이미지나 이미지 버전을 하나만 생성하려면 모든 워크플로 단계를 단일 작업에 포함하세요.
    - `snapshot` 키워드가 포함된 작업이 성공적으로 실행될 때마다 해당 이미지의 새 버전이 만들어집니다.

!!! note "Note"

    GitHub는 이미지 생성을 매주 예약된 워크플로로 구성하는 것을 권장합니다. 이 방식을 사용하면 종속성이 최신 상태로 유지되고 최신 보안 패치가 적용됩니다. 자세한 내용은 [워크플로를 트리거하는 이벤트](../../../reference/workflows-and-actions/events-that-trigger-workflows.md#schedule)를 참고하세요.

워크플로가 완료된 후 이미지가 완전히 생성되어 사용할 준비가 될 때까지 시간이 걸릴 수 있습니다. 프로비저닝 시간은 러너의 크기와 구성에 따라 다르며 더 큰 러너의 경우 몇 시간이 걸릴 수 있습니다.

이미지는 작업이 성공적으로 완료된 경우에만 생성됩니다. 이렇게 하면 워크플로가 실패하거나 불완전한 상태로 끝났을 때 새 이미지 버전이 만들어지지 않습니다.

이미지가 생성되면 워크플로에서 사용할 수 있습니다. 사용자 지정 이미지 관리에 대한 자세한 내용은 [사용자 지정 이미지 관리하기](#managing-custom-images)를 참고하세요.

### 문자열 구문

`snapshot`에 문자열 구문을 사용해 이미지 이름을 정의할 수 있습니다. 이 방법은 새 이미지를 만들거나 같은 이름의 기존 이미지에 새 버전을 추가합니다. 이 구문을 사용해 버전 번호를 지정할 수는 없습니다.

```yaml
jobs: 
  build:
    runs-on: my-image-generation-runner
    snapshot: my-custom-image
    steps:
      # Add any steps to download and setup any dependencies here
```

### 매핑 구문

`snapshot`에 매핑 구문을 사용해 `image-name`과 선택적 `version`을 모두 정의할 수 있습니다. 주 버전을 지정할 때 해당 주 버전이 이미 있으면 부 버전이 자동으로 증가합니다. 패치 버전은 지원되지 않습니다.

```yaml
jobs: 
  build:
    runs-on: my-image-generation-runner
    snapshot: 
        image-name: my-custom-image
        version: 2.*
    steps:
      # Add any steps to download and setup any dependencies here
```

### 조건문

`snapshot` 키워드는 snapshot 매핑에 `if` 키워드를 사용하는 조건부 실행을 지원합니다. 조건을 사용해 이미지 스냅샷이 만들어지는 시점을 제어할 수 있습니다. 예를 들어 다음 작업은 태그 빌드에 대해 이미지 만들기를 건너뜁니다.

```yaml
jobs: 
  build:
    runs-on: my-image-generation-runner
    snapshot: 
        if: ${{ ! startsWith(github.ref, 'refs/tags/') }}
        image-name: my-custom-image
        version: 2.*
    steps:
      # Add any steps to download and setup any dependencies here
```

`if` 키워드에 대한 자세한 내용은 [조건을 사용해 작업 실행 제어하기](../../write-workflows/choose-when-workflows-run/control-jobs-with-conditions.md)를 참고하세요.

## 버전 관리

사용자 지정 이미지를 생성하면 GitHub는 업데이트를 관리하고 이미지 기록을 추적하는 데 도움이 되도록 버전 번호를 자동으로 할당합니다.

### 기본 동작

지정된 이름의 이미지가 조직이나 엔터프라이즈에 없으면 GitHub는 초기 버전 번호 1.0.0으로 이미지를 만듭니다.
같은 이름의 이미지가 이미 있으면 GitHub는 부 버전 번호를 증가시켜 새 버전을 만듭니다(예: 1.1.0, 1.2.0 등).

YAML 파일에 버전을 지정하지 않으면 이미지 생성은 이 기본 동작을 사용합니다.

### 워크플로에 버전 지정하기

YAML 매핑에 버전을 포함하면 GitHub는 주 버전 번호를 먼저 확인합니다.

- 지정된 주 버전이 이미 있으면 새 이미지는 다음 부 버전을 사용합니다(예: 1.0은 1.1이 됩니다).
- 주 버전이 없으면 GitHub는 새 주 버전을 만듭니다(예: 2.0).

패치 버전은 지원되지 않습니다.

### 최신 태그

이미지에 대한 가장 최근 워크플로 실행에는 항상 latest 태그가 지정됩니다.
YAML에 이전 주 버전을 지정하면(예: 2.0 버전이 있을 때 version: 1.*) GitHub는 이전 주 버전 아래에 새 부 버전을 생성하고 이를 latest로 표시합니다.

!!! note "Note"

    GitHub 호스팅 대형 러너를 만들 때 이미지 버전 선택에 와일드카드를 사용할 수 없습니다.

## 사용자 지정 이미지에서 빌드한 이미지의 만료

다른 사용자 지정 이미지에서 사용자 지정 이미지를 빌드하면 파생된 이미지는 기본 이미지의 만료 일정을 상속합니다. 최대 버전 사용 기간은 파생된 이미지가 만들어진 시점이 아니라 기본 사용자 지정 이미지가 빌드된 시점부터 계산됩니다.

예를 들어 최대 버전 사용 기간 정책이 7일일 때 사용자 지정 이미지 A를 2일 차에 빌드하고 사용자 지정 이미지 B를 4일 차에 A에서 빌드하면 A와 B는 모두 9일 차에 만료됩니다.

## 사용자 지정 이미지의 청구 및 스토리지

사용자 지정 이미지를 사용하는 작업에는 이미지를 사용하는 대형 러너와 같은 분당 요금이 청구됩니다. 사용자 지정 이미지의 스토리지는 GitHub Actions 스토리지를 통해 별도로 청구됩니다.

`snapshot` 키워드가 포함된 워크플로 작업이 성공할 때마다 새 이미지 버전이 만들어지므로, 이미지를 자주 다시 빌드하고 이전 버전을 보존하면 스토리지 사용량이 빠르게 늘어날 수 있습니다. 자세한 내용은 [GitHub Actions 청구](https://docs.github.com/en/billing/concepts/product-billing/github-actions#custom-image-storage)와 [엔터프라이즈에서 GitHub Actions 정책 적용하기](https://docs.github.com/en/admin/enforcing-policies/enforcing-policies-for-your-enterprise/enforcing-policies-for-github-actions-in-your-enterprise#custom-images-retention-policies)를 참고하세요.

## 사용자 지정 이미지 관리하기

각 이미지에 대한 자세한 정보를 보고, 사용하지 않는 이미지나 특정 버전을 삭제하고, 시간에 따른 이미지 버전을 추적할 수 있습니다.

1. GitHub에서 조직의 기본 페이지로 이동합니다.
1. 조직 이름 아래에서 **Settings**를 클릭합니다. "Settings" 탭이 보이지 않으면 **![더 보기](../../../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"}** 드롭다운 메뉴를 선택한 다음 **Settings**를 클릭합니다.

    ![조직 프로필의 탭 스크린샷. "Settings" 탭이 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../../github-actions/img/help/discussions/org-settings-global-nav-update.png.webp)

1. 왼쪽 사이드바에서 **Actions**를 클릭한 다음 **Custom images**를 클릭합니다.
1. "Custom images" 페이지에서 조직이나 엔터프라이즈에서 만든 모든 사용자 지정 이미지를 볼 수 있습니다.
1. 특정 이미지에 대한 세부 정보를 보려면 이미지 이름을 클릭합니다.

## 사용자 지정 이미지 설치하기

사용자 지정 이미지가 준비되면 새 GitHub 호스팅 대형 러너에 설치할 수 있습니다.

1. 다음과 같이 대형 러너를 만드는 단계를 따릅니다.

    - 조직의 경우 [조직에 대형 러너 추가하기](manage-larger-runners.md#adding-a-larger-runner-to-an-organization)를 참고하세요.
    - 엔터프라이즈의 경우 [엔터프라이즈에 대형 러너 추가하기](manage-larger-runners.md)를 참고하세요.

1. 러너를 구성할 때 다음을 설정합니다.

    - **Platform**: 이미지를 생성하는 데 사용한 것과 같은 플랫폼(Linux x64, Linux ARM64 또는 Windows x64)을 선택합니다.
    - **Image**: **Custom** 탭을 선택한 다음 목록에서 사용자 지정 이미지를 선택합니다.

        - 이미지가 보이지 않으면 올바른 플랫폼을 선택했는지, 그리고 이미지가 생성된 것과 같은 수준(조직 또는 엔터프라이즈)에서 러너를 만들고 있는지 확인하세요.

    - **Image version**: 가장 최근 버전을 자동으로 사용하려면 **Latest**를 선택하고, 러너를 특정 버전에 고정하려면 해당 버전 번호를 선택합니다.

        - **Latest**를 선택하면 이미지의 새 버전을 사용할 수 있게 될 때 러너가 자동으로 업데이트됩니다. 러너를 특정 버전에 고정하면 나중에 업그레이드할 때 러너를 수동으로 편집해야 합니다.

    - **Size**: 스토리지가 이미지의 크기와 같거나 더 큰 러너 크기를 선택합니다. 예를 들어 이미지가 8코어 러너에서 생성되었다면 이 이미지를 실행하기 위해 8코어 이상을 선택합니다.
    - **Runner group**: 이 이미지를 사용해야 하는 리포지토리와 공유되는 러너 그룹에 러너를 할당합니다.

1. GitHub Actions 워크플로 작업에서 `runs-on` 키를 러너의 이름으로 설정합니다.

    ```yaml
    jobs: 
      build:
        runs-on: my-custom-runner
        steps:
        # Add any steps for your workflow here
    ```

1. 워크플로를 실행해 성공적으로 완료되는지 확인합니다. 작업 로그의 "Set up job" 섹션에 이미지 이름과 버전이 표시됩니다.

## 사용자 지정 이미지의 보안 모범 사례

이미지가 무단으로 변경되지 않도록 다음 모범 사례를 따르세요.

- **이미지 생성에 전용 러너 그룹을 사용하세요.** 프로덕션 이미지를 생성하는 러너는 전용 러너 그룹에 있어야 합니다. 개발 또는 테스트 리포지토리에 액세스할 수 있는 사람은 누구나 프로덕션 이미지에 악성 코드를 주입할 수 있으므로, 프로덕션 리포지토리와 개발 또는 테스트 리포지토리 간에 러너 그룹을 공유하지 마세요.
- **공개 리포지토리가 이미지 생성 러너에 액세스하도록 허용하지 마세요.** 이미지 생성 러너를 사용할 수 있는 리포지토리를 꼭 필요한 리포지토리로만 제한하고 액세스를 정기적으로 검토하세요.
- **리포지토리에 최소 권한을 적용하세요.** 이미지 생성 러너에 액세스할 수 있는 리포지토리에 조직 전체 `write` 액세스 권한을 부여하지 마세요. 이미지는 어떤 브랜치에서든 생성할 수 있으므로 쓰기 액세스 권한이 있는 사람은 누구나 임의의 코드가 있는 브랜치를 만들어 이미지 생성을 트리거할 수 있습니다.
