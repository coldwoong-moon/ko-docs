<!-- 원문: https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 워크플로 비활성화 및 활성화하기

GitHub UI, REST API 또는 GitHub CLI를 사용해 워크플로를 비활성화하고 다시 활성화할 수 있습니다.

워크플로를 비활성화하면 리포지토리에서 파일을 삭제하지 않고도 워크플로가 트리거되지 않게 할 수 있습니다. GitHub에서 워크플로를 쉽게 다시 활성화할 수 있습니다.

워크플로를 비활성화해도 기존 실행은 취소되지 않지만, 워크플로가 비활성화되어 있는 동안에는 해당 실행이나 그 작업을 다시 실행할 수 없습니다. 다시 실행하려면 먼저 워크플로를 활성화하세요.

워크플로를 일시적으로 비활성화하는 것은 많은 상황에서 유용할 수 있습니다. 워크플로를 비활성화하면 도움이 될 수 있는 몇 가지 예는 다음과 같습니다.

- 요청을 너무 많이 보내거나 잘못된 요청을 보내 외부 서비스에 부정적인 영향을 주는 워크플로 오류
- 중요하지 않으면서 계정의 사용 시간(분)을 너무 많이 소비하는 워크플로
- 중단된 서비스에 요청을 보내는 워크플로
- 포크된 리포지토리에서 필요하지 않은 워크플로(예: 예약된 워크플로)

!!! warning "Warning"

    불필요한 워크플로 실행을 방지하기 위해 예약된 워크플로는 자동으로 비활성화될 수 있습니다. 공개 리포지토리가 포크되면 예약된 워크플로는 기본적으로 비활성화됩니다. 공개 리포지토리에서 60일 동안 리포지토리 활동이 없으면 예약된 워크플로가 자동으로 비활성화됩니다.

REST API를 사용해 워크플로를 비활성화하고 활성화할 수도 있습니다. 자세한 내용은 [워크플로용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/workflows)를 참고하세요.

## 워크플로 비활성화하기

=== "Web browser"

    1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
    1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

        !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

    1. 왼쪽 사이드바에서 비활성화하려는 워크플로를 클릭합니다.
    1. ![워크플로 옵션 표시](../../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"}를 클릭해 드롭다운 메뉴를 표시하고 **Disable workflow**를 클릭합니다.

        ![워크플로의 스크린샷. 케밥 아이콘으로 표시된 "Show workflow options" 버튼과 "Disable workflow" 메뉴 항목이 주황색 윤곽선으로 표시되어 있습니다.](../../../../github-actions/img/help/repository/actions-disable-workflow-2022.png.webp)

=== "GitHub CLI"

    !!! note "Note"

        GitHub CLI에 대해 더 알아보려면 [GitHub CLI 소개](https://docs.github.com/en/github-cli/github-cli/about-github-cli)를 참고하세요.

    워크플로를 비활성화하려면 `workflow disable` 하위 명령을 사용합니다. `workflow`를 비활성화하려는 워크플로의 이름, ID 또는 파일 이름으로 바꾸세요. 예를 들어 `"Link Checker"`, `1234567`, `"link-check-test.yml"`입니다. 워크플로를 지정하지 않으면 GitHub CLI는 워크플로를 선택할 수 있는 대화형 메뉴를 반환합니다.

    ```shell
    gh workflow disable WORKFLOW
    ```

## 워크플로 활성화하기

=== "Web browser"

    이전에 비활성화된 워크플로를 다시 활성화할 수 있습니다.

    1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
    1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

        !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

    1. 왼쪽 사이드바에서 활성화하려는 워크플로를 클릭합니다.

        !["Actions" 페이지의 스크린샷. 왼쪽 사이드바에서 워크플로 이름이 진한 주황색 윤곽선으로 강조 표시되어 있습니다.](../../../../github-actions/img/help/repository/actions-select-disabled-workflow-2022.png.webp)

    1. **Enable workflow**를 클릭합니다.

=== "GitHub CLI"

    워크플로를 활성화하려면 `workflow enable` 하위 명령을 사용합니다. `workflow`를 활성화하려는 워크플로의 이름, ID 또는 파일 이름으로 바꾸세요. 예를 들어 `"Link Checker"`, `1234567`, `"link-check-test.yml"`입니다. 워크플로를 지정하지 않으면 GitHub CLI는 워크플로를 선택할 수 있는 대화형 메뉴를 반환합니다.

    ```shell
    gh workflow enable WORKFLOW
    ```
