<!-- 원문: https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 워크플로와 작업 다시 실행하기

워크플로 실행, 워크플로 실행의 실패한 모든 작업 또는 워크플로 실행의 특정 작업을 최초 실행 후 최대 30일까지 다시 실행할 수 있습니다.

!!! info "Info"

    **이 기능을 사용할 수 있는 사람**

    리포지토리에 대한 쓰기 권한이 있는 사람은 리포지토리의 워크플로를 다시 실행할 수 있습니다.

다시 실행은 다시 실행을 시작한 행위자의 권한이 아니라 워크플로를 처음 트리거한 행위자의 권한을 사용합니다. 또한 워크플로는 워크플로 실행을 트리거한 원래 이벤트와 같은 `GITHUB_SHA`(커밋 SHA)와 `GITHUB_REF`(git ref)를 사용합니다.

워크플로 실행은 최대 50번까지 다시 실행할 수 있습니다. 이 제한에는 전체 다시 실행과 일부 작업의 다시 실행이 모두 포함됩니다.

실패한 작업이나 특정 작업을 다시 실행하면 GitHub는 그 작업에 의존하는 작업도 다시 실행합니다. 포함되지 않은 작업은 이전 시도의 출력을 유지하며, 새로 실행되는 작업이 그 출력을 사용할 수 있습니다.

워크플로가 비활성화되어 있는 동안에는 워크플로 실행이나 그 작업을 다시 실행할 수 없습니다. 먼저 워크플로를 활성화해야 합니다. [워크플로 비활성화 및 활성화하기](disable-and-enable-workflows.md)를 참고하세요.

## 워크플로의 모든 작업 다시 실행하기

=== "Web browser"

    1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
    1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

        !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

    1. 왼쪽 사이드바에서 보려는 워크플로를 클릭합니다.

        !["Actions" 탭의 왼쪽 사이드바 스크린샷. "CodeQL" 워크플로가 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../github-actions/img/help/actions/superlinter-workflow-sidebar.png.webp)

    1. 워크플로 실행 목록에서 실행의 이름을 클릭해 워크플로 실행 요약을 확인합니다.
    1. 워크플로의 오른쪽 위 모서리에서 작업을 다시 실행합니다.

        - 실패한 작업이 있으면 **Re-run jobs** 드롭다운 메뉴를 선택하고 **Re-run all jobs**를 클릭합니다.
        - 실패한 작업이 없으면 **Re-run all jobs**를 클릭합니다.

    1. 선택적으로 다시 실행에 대해 러너 진단 로깅과 단계 디버그 로깅을 활성화하려면 **Enable debug logging**을 선택합니다. 자세한 내용은 [디버그 로깅 활성화하기](../monitor-workflows/enable-debug-logging.md)를 참고하세요.
    1. **Re-run jobs**를 클릭합니다.

=== "GitHub CLI"

    1. 실패한 워크플로 실행을 다시 실행하려면 `run rerun` 하위 명령을 사용하고, `RUN_ID`를 다시 실행하려는 실패한 실행의 ID로 바꿉니다. `run-id`를 지정하지 않으면 GitHub CLI는 최근 실패한 실행을 선택할 수 있는 대화형 메뉴를 반환합니다.

        ```shell
        gh run rerun RUN_ID
        ```

        다시 실행에 대해 러너 진단 로깅과 단계 디버그 로깅을 활성화하려면 `--debug` 플래그를 사용합니다.

        ```shell
        gh run rerun RUN_ID --debug
        ```

    1. 워크플로 실행의 진행 상황을 보려면 `run watch` 하위 명령을 사용하고 대화형 목록에서 실행을 선택합니다.

        ```shell
        gh run watch
        ```

## 워크플로의 실패한 작업 다시 실행하기

=== "Web browser"

    1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
    1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

        !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

    1. 왼쪽 사이드바에서 보려는 워크플로를 클릭합니다.

        !["Actions" 탭의 왼쪽 사이드바 스크린샷. "CodeQL" 워크플로가 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../github-actions/img/help/actions/superlinter-workflow-sidebar.png.webp)

    1. 워크플로 실행 목록에서 실행의 이름을 클릭해 워크플로 실행 요약을 확인합니다.
    1. 워크플로의 오른쪽 위 모서리에서 **Re-run jobs** 드롭다운 메뉴를 선택하고 **Re-run failed jobs**를 클릭합니다.
    1. 선택적으로 다시 실행에 대해 러너 진단 로깅과 단계 디버그 로깅을 활성화하려면 **Enable debug logging**을 선택합니다. 자세한 내용은 [디버그 로깅 활성화하기](../monitor-workflows/enable-debug-logging.md)를 참고하세요.
    1. **Re-run jobs**를 클릭합니다.

=== "GitHub CLI"

    워크플로 실행에서 실패한 작업을 다시 실행하려면 `run rerun` 하위 명령을 `--failed` 플래그와 함께 사용합니다. `RUN_ID`를 실패한 작업을 다시 실행하려는 실행의 ID로 바꾸세요. `run-id`를 지정하지 않으면 GitHub CLI는 최근 실패한 실행을 선택할 수 있는 대화형 메뉴를 반환합니다.

    ```shell
    gh run rerun RUN_ID --failed
    ```

    다시 실행에 대해 러너 진단 로깅과 단계 디버그 로깅을 활성화하려면 `--debug` 플래그를 사용합니다.

    ```shell
    gh run rerun RUN_ID --failed --debug
    ```

## 워크플로의 특정 작업 다시 실행하기

=== "Web browser"

    1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
    1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

        !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

    1. 왼쪽 사이드바에서 보려는 워크플로를 클릭합니다.

        !["Actions" 탭의 왼쪽 사이드바 스크린샷. "CodeQL" 워크플로가 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../github-actions/img/help/actions/superlinter-workflow-sidebar.png.webp)

    1. 워크플로 실행 목록에서 실행의 이름을 클릭해 워크플로 실행 요약을 확인합니다.
    1. 왼쪽 사이드바의 "Jobs" 섹션에서 다시 실행하려는 작업 옆의 ![다시 실행 아이콘](../../../../github-actions/img/octicon-sync.svg){width="16"}을 클릭합니다.

    1. 선택적으로 다시 실행에 대해 러너 진단 로깅과 단계 디버그 로깅을 활성화하려면 **Enable debug logging**을 선택합니다. 자세한 내용은 [디버그 로깅 활성화하기](../monitor-workflows/enable-debug-logging.md)를 참고하세요.
    1. **Re-run jobs**를 클릭합니다.

=== "GitHub CLI"

    워크플로 실행에서 특정 작업을 다시 실행하려면 `run rerun` 하위 명령을 `--job` 플래그와 함께 사용합니다. `JOB_ID`를 다시 실행하려는 작업의 ID로 바꾸세요.

    ```shell
    gh run rerun --job JOB_ID
    ```

    다시 실행에 대해 러너 진단 로깅과 단계 디버그 로깅을 활성화하려면 `--debug` 플래그를 사용합니다.

    ```shell
    gh run rerun --job JOB_ID --debug
    ```

## 이전 워크플로 실행 검토하기

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

    !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

1. 왼쪽 사이드바에서 보려는 워크플로를 클릭합니다.

    !["Actions" 탭의 왼쪽 사이드바 스크린샷. "CodeQL" 워크플로가 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../github-actions/img/help/actions/superlinter-workflow-sidebar.png.webp)

1. 워크플로 실행 목록에서 실행의 이름을 클릭해 워크플로 실행 요약을 확인합니다.
1. 실행 이름의 오른쪽에서 **Latest** 드롭다운 메뉴를 선택하고 이전 실행 시도를 클릭합니다.
