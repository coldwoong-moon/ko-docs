<!-- 원문: https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 배포용 환경 관리하기

환경을 만들고 배포 보호 규칙으로 그 환경을 보호할 수 있습니다. 환경을 참조하는 작업은 실행되거나 환경의 시크릿에 액세스하기 전에 환경의 모든 보호 규칙을 따라야 합니다.

!!! info "Info"

    **이 기능을 사용할 수 있는 사람**

    리포지토리 소유자

    환경, 환경 시크릿, 배포 보호 규칙은 현재의 모든 GitHub 요금제에서 공개 리포지토리에 사용할 수 있습니다. Bronze, Silver, Gold 같은 레거시 요금제에서는 사용할 수 없습니다. 비공개 또는 내부 리포지토리에서 환경, 환경 시크릿, 배포 브랜치를 사용하려면 GitHub Pro, GitHub Team, GitHub Enterprise를 사용해야 합니다. GitHub Free, GitHub Pro, GitHub Team 요금제를 사용한다면 대기 타이머나 필수 검토자 같은 다른 배포 보호 규칙은 공개 리포지토리에서만 사용할 수 있습니다.

## 사전 요구 사항

!!! note "Note"

    GitHub Free 요금제 사용자는 공개 리포지토리에 대해서만 환경을 구성할 수 있습니다. 리포지토리를 공개에서 비공개로 전환하면 구성된 보호 규칙이나 환경 시크릿이 무시되고 환경을 구성할 수 없게 됩니다. 리포지토리를 다시 공개로 전환하면 이전에 구성한 보호 규칙과 환경 시크릿에 액세스할 수 있습니다.

    GitHub Team을 사용하는 조직과 GitHub Pro를 사용하는 사용자는 비공개 리포지토리의 환경을 구성할 수 있습니다. 자세한 내용은 [GitHub 요금제](https://docs.github.com/en/get-started/learning-about-github/githubs-plans)를 참고하세요.

- 환경에 대한 일반 정보는 [GitHub Actions로 배포하기](control-deployments.md#using-environments)를 참고하세요.
- 사용할 수 있는 규칙에 대한 정보는 [배포와 환경](../../../reference/workflows-and-actions/deployments-and-environments.md)을 참고하세요.

## 환경 만들기

개인 계정 리포지토리에서 환경을 구성하려면 리포지토리 소유자여야 합니다. 조직 리포지토리에서 환경을 구성하려면 `admin` 액세스 권한이 있어야 합니다.

!!! note "Note"

    - 비공개 리포지토리에서 환경을 만드는 기능은 GitHub Team을 사용하는 조직과 GitHub Pro를 사용하는 사용자가 이용할 수 있습니다.
    - 환경의 일부 기능은 비공개 리포지토리에서 사용할 수 없거나 제한적으로만 사용할 수 있습니다. 아래 안내에 설명된 기능에 액세스할 수 없는 경우, 관련 단계에 링크된 문서에서 사용 가능 여부 정보를 확인하세요.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Settings**를 클릭합니다. "Settings" 탭이 보이지 않으면 **![더 보기](../../../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"}** 드롭다운 메뉴를 선택한 다음 **Settings**를 클릭합니다.

    ![탭이 보이는 리포지토리 헤더의 스크린샷. "Settings" 탭이 진한 주황색 윤곽선으로 강조되어 있습니다.](../../../../../github-actions/img/help/repository/repo-actions-settings.png.webp)

1. 왼쪽 사이드바에서 **Environments**를 클릭합니다.
1. **New environment**를 클릭합니다.
1. 환경의 이름을 입력한 다음 **Configure environment**를 클릭합니다. 환경 이름은 대소문자를 구분하지 않습니다. 환경 이름은 255자를 초과할 수 없으며 리포지토리 내에서 고유해야 합니다.
1. 선택적으로 이 환경을 사용하는 워크플로 작업을 승인해야 하는 사람이나 팀을 지정합니다. 자세한 내용은 [배포와 환경](../../../reference/workflows-and-actions/deployments-and-environments.md#required-reviewers)을 참고하세요.

    1. **Required reviewers**를 선택합니다.
    1. 사람이나 팀을 최대 6개까지 입력합니다. 필수 검토자 중 한 명만 승인하면 작업이 진행됩니다.
    1. 선택적으로 사용자가 자신이 트리거한 워크플로 실행을 승인하지 못하게 하려면 **Prevent self-review**를 선택합니다.
    1. **Save protection rules**를 클릭합니다.

1. 선택적으로 이 환경을 사용하는 워크플로 작업이 진행되도록 허용하기 전에 기다릴 시간을 지정합니다. 자세한 내용은 [배포와 환경](../../../reference/workflows-and-actions/deployments-and-environments.md#wait-timer)을 참고하세요.

    1. **Wait timer**를 선택합니다.
    1. 기다릴 시간을 분 단위로 입력합니다.
    1. **Save protection rules**를 클릭합니다.

1. 선택적으로 구성된 보호 규칙의 우회를 허용하지 않습니다. 자세한 내용은 [배포와 환경](../../../reference/workflows-and-actions/deployments-and-environments.md#allow-administrators-to-bypass-configured-protection-rules)을 참고하세요.

    1. **Allow administrators to bypass configured protection rules**를 선택 취소합니다.
    1. **Save protection rules**를 클릭합니다.

1. 선택적으로 GitHub Apps로 만든 사용자 지정 배포 보호 규칙을 활성화합니다. 자세한 내용은 [배포와 환경](../../../reference/workflows-and-actions/deployments-and-environments.md#custom-deployment-protection-rules)을 참고하세요.

    1. 활성화하려는 사용자 지정 보호 규칙을 선택합니다.
    1. **Save protection rules**를 클릭합니다.

1. 선택적으로 이 환경에 배포할 수 있는 브랜치와 태그를 지정합니다. 자세한 내용은 [배포와 환경](../../../reference/workflows-and-actions/deployments-and-environments.md#deployment-branches-and-tags)을 참고하세요.

    1. **Deployment branches** 드롭다운에서 원하는 옵션을 선택합니다.
    1. **Selected branches and tags**를 선택한 경우 새 규칙을 추가하려면 **Add deployment branch or tag rule**을 클릭합니다.
    1. "Ref type" 드롭다운 메뉴에서 적용하려는 규칙에 따라 **Branch** 또는 **Tag**를 클릭합니다.
    1. 허용하려는 브랜치나 태그의 이름 패턴을 입력합니다.

        !!! note "Note"

            이름 패턴은 브랜치나 태그에 대해 개별적으로 구성해야 합니다.

    1. **Add rule**을 클릭합니다.

1. 선택적으로 환경 시크릿을 추가합니다. 이 시크릿은 환경을 사용하는 워크플로 작업에서만 사용할 수 있습니다. 또한 이 환경을 사용하는 워크플로 작업은 구성된 규칙(예: 필수 검토자)을 통과한 후에만 이 시크릿에 액세스할 수 있습니다. 자세한 내용은 [배포와 환경](../../../reference/workflows-and-actions/deployments-and-environments.md#environment-secrets)을 참고하세요.

    1. **Environment secrets**에서 **Add environment secret**을 클릭합니다.
    1. 시크릿 이름을 입력합니다.
    1. 시크릿 값을 입력합니다.
    1. **Add secret**을 클릭합니다.

1. 선택적으로 환경 변수를 추가합니다. 이 변수는 환경을 사용하는 워크플로 작업에서만 사용할 수 있으며 [`vars`](../../../reference/workflows-and-actions/contexts.md#vars-context) 컨텍스트를 통해서만 액세스할 수 있습니다. 자세한 내용은 [배포와 환경](../../../reference/workflows-and-actions/deployments-and-environments.md#environment-variables)을 참고하세요.

    1. **Environment variables**에서 **Add environment variable**을 클릭합니다.
    1. 변수 이름을 입력합니다.
    1. 변수 값을 입력합니다.
    1. **Add variable**을 클릭합니다.

REST API를 통해 환경을 만들고 구성할 수도 있습니다. 자세한 내용은 [배포 환경용 REST API 엔드포인트](https://docs.github.com/en/rest/deployments/environments), [GitHub Actions 시크릿용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/secrets), [GitHub Actions 변수용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/variables), [배포 브랜치 정책용 REST API 엔드포인트](https://docs.github.com/en/rest/deployments/branch-policies)를 참고하세요.

존재하지 않는 환경을 참조하는 워크플로를 실행하면 참조된 이름으로 환경이 만들어집니다. (예를 들어 브랜치나 폴더 소스에서) 암시적 페이지 빌드를 실행해 환경이 만들어지면, 소스 브랜치가 환경의 보호 규칙으로 추가됩니다. 그렇지 않으면 새로 만들어진 환경에는 보호 규칙이나 시크릿이 구성되지 않습니다. 리포지토리에서 워크플로를 편집할 수 있는 사람은 누구나 워크플로 파일을 통해 환경을 만들 수 있지만, 리포지토리 관리자만 환경을 구성할 수 있습니다.

## 환경 삭제하기

개인 계정 리포지토리에서 환경을 구성하려면 리포지토리 소유자여야 합니다. 조직 리포지토리에서 환경을 구성하려면 `admin` 액세스 권한이 있어야 합니다.

환경을 삭제하면 환경과 연결된 모든 시크릿과 보호 규칙이 삭제됩니다. 삭제된 환경의 보호 규칙 때문에 현재 대기 중인 모든 작업은 자동으로 실패합니다.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Settings**를 클릭합니다. "Settings" 탭이 보이지 않으면 **![더 보기](../../../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"}** 드롭다운 메뉴를 선택한 다음 **Settings**를 클릭합니다.

    ![탭이 보이는 리포지토리 헤더의 스크린샷. "Settings" 탭이 진한 주황색 윤곽선으로 강조되어 있습니다.](../../../../../github-actions/img/help/repository/repo-actions-settings.png.webp)

1. 왼쪽 사이드바에서 **Environments**를 클릭합니다.
1. 삭제하려는 환경 옆의 ![환경 삭제](../../../../../github-actions/img/octicon-trash.svg){width="16"}를 클릭합니다.
1. **I understand, delete this environment**를 클릭합니다.

REST API를 통해 환경을 삭제할 수도 있습니다. 자세한 내용은 [리포지토리용 REST API 엔드포인트](https://docs.github.com/en/rest/repos#environments)를 참고하세요.

## 환경과 배포의 관계

환경을 참조하는 워크플로 작업이 실행되면 `environment` 속성이 환경 이름으로 설정된 배포 개체를 만듭니다. 워크플로가 진행되면서 `environment` 속성은 환경 이름으로, `environment_url` 속성은 (워크플로에 지정된 경우) 환경의 URL로, `state` 속성은 작업의 상태로 설정된 배포 상태 개체도 만듭니다.

REST API나 GraphQL API를 통해 이 개체에 액세스할 수 있습니다. 이 웹훅 이벤트를 구독할 수도 있습니다. 자세한 내용은 [리포지토리용 REST API 엔드포인트](https://docs.github.com/en/rest/repos#deployments), [배포](https://docs.github.com/en/graphql/reference/deployments#object-deployment)(GraphQL API) 또는 [웹훅 이벤트와 페이로드](https://docs.github.com/en/webhooks/webhook-events-and-payloads#deployment)를 참고하세요.

## 다음 단계

GitHub Actions는 배포를 관리하기 위한 여러 기능을 제공합니다. 자세한 내용은 [GitHub Actions로 배포하기](control-deployments.md)를 참고하세요.
