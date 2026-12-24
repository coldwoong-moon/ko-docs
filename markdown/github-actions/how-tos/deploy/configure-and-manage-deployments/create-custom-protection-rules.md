<!-- 원문: https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/create-custom-protection-rules | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 사용자 지정 배포 보호 규칙 만들기

GitHub Apps를 사용해 타사 시스템으로 배포를 보호하는 작업을 자동화하세요.

!!! info "Info"

    **이 기능을 사용할 수 있는 사람**

    사용자 지정 배포 보호 규칙은 모든 요금제의 공개 리포지토리에서 사용할 수 있습니다. 비공개 또는 내부 리포지토리에서 사용자 지정 배포 보호 규칙에 액세스하려면 GitHub Enterprise를 사용해야 합니다. [GitHub 요금제](https://docs.github.com/en/get-started/learning-about-github/githubs-plans)를 참고하세요.

## 사전 요구 사항

!!! note "Note"

    사용자 지정 배포 보호 규칙은 현재 공개 미리 보기이며 변경될 수 있습니다.

배포 보호 규칙에 대한 일반 정보는 [GitHub Actions로 배포하기](control-deployments.md#using-custom-deployment-protection-rules)를 참고하세요.

## GitHub Apps로 사용자 지정 배포 보호 규칙 만들기

1. GitHub App을 만듭니다. 자세한 내용은 [GitHub App 등록하기](https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/registering-a-github-app)를 참고하세요. GitHub App을 다음과 같이 구성합니다.

    1. 선택적으로 "Identifying and authorizing users" 아래의 **Callback URL** 텍스트 필드에 콜백 URL을 입력합니다. 자세한 내용은 [사용자 권한 부여 콜백 URL 소개](https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/about-the-user-authorization-callback-url)를 참고하세요.
    1. "Permissions"에서 **Repository permissions**를 선택합니다.
    1. "Actions" 오른쪽에서 드롭다운 메뉴를 클릭하고 **Access: Read-only**를 선택합니다.
        ![새 GitHub App의 "Repository permissions" 섹션의 스크린샷. Actions 권한에 "Read-only"가 표시되어 있고 주황색 윤곽선으로 표시되어 있습니다.](../../../../../github-actions/img/help/actions/actions-repo-permissions-read-only.png.webp)
    1. "Deployments" 오른쪽에서 드롭다운 메뉴를 클릭하고 **Access: Read and write**를 선택합니다.
        ![새 GitHub App의 "Repository permissions" 섹션의 스크린샷. Deployments 권한에 "Read and write"가 표시되어 있고 주황색 윤곽선으로 표시되어 있습니다.](../../../../../github-actions/img/help/actions/actions-deployments-repo-permissions-read-and-write.png.webp)
    1. "Subscribe to events"에서 **Deployment protection rule**을 선택합니다.
        ![새 GitHub App의 "Subscribe to events section" 섹션의 스크린샷. Deployment protection rule 확인란이 주황색 윤곽선으로 표시되어 있습니다.](../../../../../github-actions/img/help/actions/actions-subscribe-to-events-deployment-protection-rules.png.webp)

1. 사용자 지정 배포 보호 규칙을 리포지토리에 설치하고 사용하도록 활성화합니다. 자세한 내용은 [사용자 지정 배포 보호 규칙 구성하기](configure-custom-protection-rules.md)를 참고하세요.

## 배포 승인 또는 거부하기

워크플로가 사용자 지정 배포 보호 규칙이 활성화된 환경을 참조하는 작업에 도달하면, GitHub는 구성한 URL로 `deployment_protection_rule` 페이로드가 들어 있는 `POST` 요청을 보냅니다. `deployment_protection_rule` 페이로드를 기반으로 배포를 승인하거나 거부하는 REST API 요청을 자동으로 보내도록 배포 보호 규칙을 작성할 수 있습니다. REST API 요청을 다음과 같이 구성합니다.

워크플로 작업의 환경이 `deployment: false`로 설정되어 있으면 사용자 지정 배포 보호 규칙은 호환되지 않습니다. 자세한 내용은 [GitHub Actions로 배포하기](control-deployments.md#interaction-with-protection-rules)를 참고하세요.

1. 들어오는 `POST` 요청을 검증합니다. 자세한 내용은 [웹훅 전달 검증하기](https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries#validating-webhook-deliveries)를 참고하세요.
1. JSON Web Token을 사용해 GitHub App으로 인증합니다. 자세한 내용은 [GitHub App으로 인증하기](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/authenticating-as-a-github-app#about-authentication-as-a-github-app)를 참고하세요.
1. `deployment_protection_rule` 웹훅 페이로드의 설치 ID를 사용해 설치 토큰을 생성합니다. 자세한 내용은 [GitHub App 인증 소개](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/about-authentication-with-a-github-app#authentication-as-a-github-app)를 참고하세요.

    ```shell
    curl --request POST \
    --url "https://api.github.com/app/installations/INSTALLATION_ID/ACCESS_TOKENS" \
    --header "Accept: application/vnd.github+json" \
    --header "Authorization: Bearer {jwt}" \
    --header "Content-Type: application/json" \
    --data \
    '{ \
       "repository_ids": [321], \
       "permissions": { \
          "deployments": "write" \
       } \
    }'
    ```

1. 선택적으로 GitHub에 다른 작업을 수행하지 않고 상태 보고서를 추가하려면 `/repos/OWNER/REPO/actions/runs/RUN_ID/deployment_protection_rule`에 `POST` 요청을 보냅니다. 요청 본문에서 `state`는 생략합니다. 자세한 내용은 [워크플로 실행용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/workflow-runs#review-custom-deployment-protection-rules-for-a-workflow-run)를 참고하세요. 같은 배포에 상태 보고서를 최대 10번까지 게시할 수 있습니다. 상태 보고서는 Markdown 서식을 지원하며 최대 1024자까지 작성할 수 있습니다.

1. 요청을 승인하거나 거부하려면 `/repos/OWNER/REPO/actions/runs/RUN_ID/deployment_protection_rule`에 `POST` 요청을 보냅니다. 요청 본문에서 `state` 속성을 `approved` 또는 `rejected`로 설정합니다. 자세한 내용은 [워크플로 실행용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/workflow-runs#review-custom-deployment-protection-rules-for-a-workflow-run)를 참고하세요.

1. 선택적으로 `/repos/OWNER/REPOSITORY_ID/actions/runs/RUN_ID/approvals`에 `GET` 요청을 보내 워크플로 실행에 대한 승인 상태를 요청합니다. 자세한 내용은 [워크플로 실행용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/workflow-runs#get-the-review-history-for-a-workflow-run)를 참고하세요.

1. 선택적으로 GitHub에서 배포를 검토합니다. 자세한 내용은 [배포 검토하기](review-deployments.md)를 참고하세요.

## GitHub Marketplace에 사용자 지정 배포 보호 규칙 게시하기

개발자가 적합한 보호 규칙을 발견하고 자신의 GitHub 리포지토리 전체에 설치할 수 있도록 GitHub App을 GitHub Marketplace에 게시할 수 있습니다. 또는 기존 사용자 지정 배포 보호 규칙을 찾아보고 필요에 맞는 것을 선택할 수 있습니다. 자세한 내용은 [앱용 GitHub Marketplace 소개](https://docs.github.com/en/apps/github-marketplace/github-marketplace-overview/about-github-marketplace-for-apps)와 [GitHub Marketplace에 앱 등록하기](https://docs.github.com/en/apps/github-marketplace/listing-an-app-on-github-marketplace)를 참고하세요.
