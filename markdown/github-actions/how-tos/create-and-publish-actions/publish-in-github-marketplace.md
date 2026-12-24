<!-- 원문: https://docs.github.com/en/actions/how-tos/create-and-publish-actions/publish-in-github-marketplace | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# GitHub Marketplace에 액션 게시하기

GitHub Marketplace에 액션을 게시하고 직접 만든 액션을 GitHub 커뮤니티와 공유할 수 있습니다.

## 사전 요구 사항

!!! note "Note"

    GitHub Marketplace에 액션을 게시하려면 서비스 약관에 동의해야 합니다.

액션을 게시하기 전에 리포지토리에 액션을 만들어야 합니다. 자세한 내용은 [자동화 재사용하기](../reuse-automations/index.md)를 참고하세요.

액션을 GitHub Marketplace에 게시하려는 경우, 리포지토리에 메타데이터 파일, 코드, 액션에 필요한 파일만 포함되어 있는지 확인해야 합니다. 액션을 위한 단일 리포지토리를 만들면 코드를 하나의 단위로 태그하고, 릴리스하고, 패키징할 수 있습니다. GitHub는 GitHub Marketplace 페이지에서도 액션의 메타데이터를 사용합니다.

다음 요구 사항을 충족하면 액션은 GitHub의 검토 없이 GitHub Marketplace에 즉시 게시됩니다.

- 액션은 공개 리포지토리에 있어야 합니다.
- 각 리포지토리의 루트에는 액션 메타데이터 파일(`action.yml` 또는 `action.yaml`)이 하나만 있어야 합니다.

    - 리포지토리의 하위 폴더에 다른 액션 메타데이터 파일이 포함될 수 있지만, 이러한 파일은 마켓플레이스에 자동으로 등록되지 않습니다.

- 액션의 메타데이터 파일에 있는 `name`은 고유해야 합니다.

    - `name`은 GitHub Marketplace에 게시된 기존 액션 이름과 같을 수 없습니다.
    - `name`은 GitHub의 사용자나 조직과 같을 수 없습니다. 단, 해당 사용자나 조직 소유자가 액션을 게시하는 경우는 예외입니다. 예를 들어 GitHub 조직만 `github`라는 이름의 액션을 게시할 수 있습니다.
    - `name`은 기존 GitHub Marketplace 범주와 같을 수 없습니다.
    - GitHub는 GitHub 기능의 이름을 예약합니다.

## 액션 게시하기

직접 만든 액션을 새 릴리스로 태그하고 게시해 GitHub Marketplace에 추가할 수 있습니다.

새 릴리스의 초안을 작성하고 액션을 GitHub Marketplace에 게시하려면 다음 안내를 따르세요.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.

1. 리포지토리의 액션 메타데이터 파일(`action.yml`)로 이동하면 액션을 GitHub Marketplace에 게시하라는 배너가 표시됩니다. **Draft a release**를 클릭합니다.
1. "Release Action"에서 **Publish this Action to the GitHub Marketplace**를 선택합니다.

    !!! note "Note"

        리포지토리를 소유한 계정이 아직 GitHub Marketplace Developer Agreement에 동의하지 않은 경우 "Publish" 확인란이 비활성화됩니다. 리포지토리를 소유하고 있거나 조직 소유자인 경우 "accept the GitHub Marketplace Developer Agreement" 링크를 클릭한 다음 계약에 동의합니다. 링크가 없으면 조직 소유자에게 이 "Release Action" 페이지의 링크를 보내고 계약에 동의해 달라고 요청하세요.

1. 메타데이터 파일의 레이블에 문제가 있으면 오류 메시지나 경고 메시지가 표시됩니다. 메타데이터 파일을 업데이트해 문제를 해결하세요. 완료되면 "Everything looks good!" 메시지가 표시됩니다.
1. **Primary Category** 드롭다운 메뉴를 선택하고 사람들이 GitHub Marketplace에서 액션을 찾는 데 도움이 되는 범주를 클릭합니다.
1. 선택적으로 **Another Category** 드롭다운 메뉴를 선택하고 보조 범주를 클릭합니다.
1. 태그 필드에 액션의 버전을 입력합니다. 이는 릴리스에 어떤 변경 사항이나 기능이 포함되어 있는지 사람들이 아는 데 도움이 됩니다. 버전은 액션의 전용 GitHub Marketplace 페이지에 표시됩니다.
1. 제목 필드에 릴리스 제목을 입력합니다.
1. 다른 모든 필드를 작성하고 **Publish release**를 클릭합니다. 게시하려면 2단계 인증을 사용해야 합니다. 자세한 내용은 [2단계 인증 구성하기](https://docs.github.com/en/authentication/securing-your-account-with-two-factor-authentication-2fa/configuring-two-factor-authentication)를 참고하세요.

## GitHub Marketplace에서 액션 제거하기

게시된 액션을 GitHub Marketplace에서 제거하려면 게시된 각 릴리스를 업데이트해야 합니다. GitHub Marketplace에 게시한 액션의 각 릴리스에 대해 다음 단계를 수행하세요.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 파일 목록 오른쪽에서 **Releases**를 클릭합니다.

    ![리포지토리 기본 페이지의 스크린샷. "Releases"라는 레이블이 있는 링크가 주황색 윤곽선으로 강조 표시되어 있습니다.](../../../../github-actions/img/help/releases/release-link.png.webp)

1. 편집하려는 릴리스 옆의 ![편집](../../../../github-actions/img/octicon-pencil.svg){width="16"}을 클릭합니다.

    ![릴리스 목록에 있는 릴리스의 스크린샷. 연필 아이콘이 주황색 윤곽선으로 강조 표시되어 있습니다.](../../../../github-actions/img/help/releases/edit-release-pencil.png.webp)

1. **Publish this action to the GitHub Marketplace**를 선택해 확인란의 선택을 취소합니다.
1. 페이지 하단의 **Update release**를 클릭합니다.

## 액션 리포지토리 이전하기

액션 리포지토리를 다른 사용자나 조직으로 이전할 수 있습니다. 자세한 내용은 [리포지토리 이전하기](https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository)를 참고하세요.

리포지토리 관리자가 액션 리포지토리를 이전하면 GitHub는 이전 URL에서 새 URL로의 리디렉션을 자동으로 만듭니다. 따라서 영향을 받는 액션을 사용하는 워크플로를 업데이트할 필요가 없습니다.

GitHub Marketplace에 게시된 액션은 고유한 `name` 식별자로 리포지토리에 연결됩니다. 따라서 이전된 리포지토리에서 같은 GitHub Marketplace 등록 정보로 액션의 새 릴리스를 게시할 수 있습니다. 액션 리포지토리가 삭제되면 GitHub Marketplace 등록 정보도 삭제되고 고유한 `name` 식별자를 다시 사용할 수 있게 됩니다.

!!! note "Note"

    조직의 GitHub 프로필에 표시되는 "Verified" 배지는 GitHub Marketplace의 확인된 작성자 배지와 다릅니다. 액션 리포지토리를 이전하면 새 소유자도 확인된 작성자가 아닌 한 GitHub Marketplace 등록 정보에서 확인된 작성자 배지가 사라집니다.

## GitHub Marketplace의 배지 정보

![확인됨 배지](../../../../github-actions/img/octicon-verified.svg){width="16"} 즉 확인된 작성자 배지가 있는 액션은 GitHub가 액션의 작성자를 파트너 조직으로 확인했음을 나타냅니다. 파트너는 [partnerships@github.com](mailto:partnerships@github.com)으로 이메일을 보내 확인된 작성자 배지를 요청할 수 있습니다.

![확인된 작성자 배지가 있는 GitHub Actions의 스크린샷.](../../../../github-actions/img/marketplace/verified-creator-badge-for-actions.png.webp)
