<!-- 원문: https://docs.github.com/en/actions/how-tos/manage-workflow-runs/download-workflow-artifacts | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 워크플로 아티팩트 다운로드하기

보관된 아티팩트가 자동으로 만료되기 전에 다운로드할 수 있습니다.

!!! info "Info"

    **이 기능을 사용할 수 있는 사람**

    GitHub에 로그인되어 있고 리포지토리에 대한 읽기 액세스 권한이 있는 사람은 워크플로 아티팩트를 다운로드할 수 있습니다.

기본적으로 GitHub는 빌드 로그와 아티팩트를 90일 동안 저장하며, 리포지토리의 유형에 따라 이 보존 기간을 사용자 지정할 수 있습니다. 자세한 내용은 [리포지토리의 GitHub Actions 설정 관리하기](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository#configuring-the-retention-period-for-github-actions-artifacts-and-logs-in-your-repository)를 참고하세요.

이 단계를 수행하려면 리포지토리에 대한 읽기 액세스 권한이 필요합니다.

=== "Web browser"

    1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
    1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

        !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

    1. 왼쪽 사이드바에서 보려는 워크플로를 클릭합니다.

        !["Actions" 탭의 왼쪽 사이드바 스크린샷. "CodeQL" 워크플로가 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../github-actions/img/help/actions/superlinter-workflow-sidebar.png.webp)

    1. 워크플로 실행 목록에서 실행의 이름을 클릭해 워크플로 실행 요약을 확인합니다.
    1. "Artifacts" 섹션에서 다운로드하려는 아티팩트를 클릭합니다.

        ![워크플로 실행의 "Artifacts" 섹션 스크린샷. 실행에서 생성된 아티팩트의 이름인 "artifact"가 주황색 윤곽선으로 표시되어 있습니다.](../../../../github-actions/img/help/repository/artifact-drop-down-updated.png.webp)

=== "GitHub CLI"

    !!! note "Note"

        GitHub CLI에 대해 더 알아보려면 [GitHub CLI 소개](https://docs.github.com/en/github-cli/github-cli/about-github-cli)를 참고하세요.

    GitHub CLI는 각 아티팩트를 아티팩트 이름에 따라 별도의 디렉터리에 다운로드합니다. 단일 아티팩트만 지정하면 현재 디렉터리에 압축이 풀립니다.

    워크플로 실행에서 생성된 모든 아티팩트를 다운로드하려면 `run download` 하위 명령을 사용합니다. `run-id`를 아티팩트를 다운로드하려는 실행의 ID로 바꾸세요. `run-id`를 지정하지 않으면 GitHub CLI는 최근 실행을 선택할 수 있는 대화형 메뉴를 반환합니다.

    ```shell
    gh run download RUN_ID
    ```

    실행에서 특정 아티팩트를 다운로드하려면 `run download` 하위 명령을 사용합니다. `run-id`를 아티팩트를 다운로드하려는 실행의 ID로 바꾸세요. `artifact-name`을 다운로드하려는 아티팩트의 이름으로 바꾸세요.

    ```shell
    gh run download RUN_ID -n ARTIFACT_NAME
    ```

    둘 이상의 아티팩트를 지정할 수 있습니다.

    ```shell
    gh run download RUN_ID> -n ARTIFACT_NAME-1 -n ARTIFACT_NAME-2
    ```

    리포지토리의 모든 실행에서 특정 아티팩트를 다운로드하려면 `run download` 하위 명령을 사용합니다.

    ```shell
    gh run download -n ARTIFACT_NAME-1 ARTIFACT_NAME-2
    ```
