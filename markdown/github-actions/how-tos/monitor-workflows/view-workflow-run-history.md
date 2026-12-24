<!-- 원문: https://docs.github.com/en/actions/how-tos/monitor-workflows/view-workflow-run-history | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 워크플로 실행 기록 보기

워크플로의 각 실행에 대한 로그를 볼 수 있습니다. 로그에는 워크플로의 각 작업과 단계의 상태가 포함됩니다.

이 단계를 수행하려면 리포지토리에 대한 읽기 액세스 권한이 필요합니다.

=== "Web browser"

    1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
    1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

        !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

    1. 왼쪽 사이드바에서 보려는 워크플로를 클릭합니다.

        !["Actions" 탭의 왼쪽 사이드바 스크린샷. "CodeQL" 워크플로가 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../github-actions/img/help/actions/superlinter-workflow-sidebar.png.webp)

    1. 워크플로 실행 목록에서 실행의 이름을 클릭해 워크플로 실행 요약을 확인합니다.

=== "GitHub CLI"

    !!! note "Note"

        GitHub CLI에 대해 더 알아보려면 [GitHub CLI 소개](https://docs.github.com/en/github-cli/github-cli/about-github-cli)를 참고하세요.

    ## 최근 워크플로 실행 보기

    최근 워크플로 실행을 나열하려면 `run list` 하위 명령을 사용합니다.

    ```shell
    gh run list
    ```

    반환할 최대 실행 수를 지정하려면 `-L` 또는 `--limit` 플래그를 사용할 수 있습니다. 기본값은 `10`입니다.

    ```shell
    gh run list --limit 5
    ```

    지정된 워크플로의 실행만 반환하려면 `-w` 또는 `--workflow` 플래그를 사용할 수 있습니다. `workflow`를 워크플로 이름, 워크플로 ID 또는 워크플로 파일 이름으로 바꾸세요. 예를 들어 `"Link Checker"`, `1234567`, `"link-check-test.yml"`입니다.

    ```shell
    gh run list --workflow WORKFLOW
    ```

    ## 특정 워크플로 실행의 세부 정보 보기

    특정 워크플로 실행의 세부 정보를 표시하려면 `run view` 하위 명령을 사용합니다. `run-id`를 보려는 실행의 ID로 바꾸세요. `run-id`를 지정하지 않으면 GitHub CLI는 최근 실행을 선택할 수 있는 대화형 메뉴를 반환합니다.

    ```shell
    gh run view RUN_ID
    ```

    출력에 작업 단계를 포함하려면 `-v` 또는 `--verbose` 플래그를 사용합니다.

    ```shell
    gh run view RUN_ID --verbose
    ```

    실행에서 특정 작업의 세부 정보를 보려면 `-j` 또는 `--job` 플래그를 사용합니다. `job-id`를 보려는 작업의 ID로 바꾸세요.

    ```shell
    gh run view --job JOB_ID
    ```

    작업의 전체 로그를 보려면 `--log` 플래그를 사용합니다.

    ```shell
    gh run view --job JOB_ID --log
    ```

    실행이 실패한 경우 0이 아닌 상태로 종료하려면 `--exit-status` 플래그를 사용합니다. 예를 들면 다음과 같습니다.

    ```shell
    gh run view 0451 --exit-status && echo "run pending or passed"
    ```
