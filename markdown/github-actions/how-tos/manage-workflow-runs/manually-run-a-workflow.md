<!-- 원문: https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 워크플로 수동 실행하기

워크플로가 `workflow_dispatch` 이벤트에서 실행되도록 구성되어 있으면 GitHub의 Actions 탭, GitHub CLI 또는 REST API를 사용해 워크플로를 실행할 수 있습니다.

## 수동으로 실행되도록 워크플로 구성하기

워크플로를 수동으로 실행하려면 워크플로가 `workflow_dispatch` 이벤트에서 실행되도록 구성되어 있어야 합니다.

`workflow_dispatch` 이벤트를 트리거하려면 워크플로가 기본 브랜치에 있어야 합니다. `workflow_dispatch` 이벤트를 구성하는 방법에 대한 자세한 내용은 [워크플로를 트리거하는 이벤트](../../reference/workflows-and-actions/events-that-trigger-workflows.md#workflow_dispatch)를 참고하세요.

이 단계를 수행하려면 리포지토리에 대한 쓰기 액세스 권한이 필요합니다.

## 워크플로 실행하기

=== "Web browser"

    1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
    1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

        !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

    1. 왼쪽 사이드바에서 실행하려는 워크플로의 이름을 클릭합니다.

        !["Actions" 페이지의 스크린샷. 왼쪽 사이드바에서 워크플로 이름이 진한 주황색 윤곽선으로 강조 표시되어 있습니다.](../../../../github-actions/img/help/repository/actions-select-workflow-2022.png.webp)

    1. 워크플로 실행 목록 위에서 **Run workflow** 버튼을 클릭합니다.

        !!! note "Note"

            **Run workflow** 버튼을 보려면 워크플로 파일이 `workflow_dispatch` 이벤트 트리거를 사용해야 합니다. `workflow_dispatch` 이벤트 트리거를 사용하는 워크플로 파일에만 **Run workflow** 버튼을 사용해 워크플로를 수동으로 실행하는 옵션이 있습니다. `workflow_dispatch` 이벤트를 구성하는 방법에 대한 자세한 내용은 [워크플로를 트리거하는 이벤트](../../reference/workflows-and-actions/events-that-trigger-workflows.md#workflow_dispatch)를 참고하세요.

        ![워크플로 페이지의 스크린샷. 워크플로 실행 목록 위에 있는 "Run workflow"라는 레이블의 버튼이 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../github-actions/img/help/actions/actions-workflow-dispatch.png.webp)

    1. **Branch** 드롭다운 메뉴를 선택하고 워크플로를 실행할 브랜치를 클릭합니다.
    1. 워크플로에 입력이 필요하면 필드를 작성합니다.
    1. **Run workflow**를 클릭합니다.

=== "GitHub CLI"

    !!! note "Note"

        GitHub CLI에 대해 더 알아보려면 [GitHub CLI 소개](https://docs.github.com/en/github-cli/github-cli/about-github-cli)를 참고하세요.

    워크플로를 실행하려면 `workflow run` 하위 명령을 사용합니다. `workflow` 매개변수를 실행하려는 워크플로의 이름, ID 또는 파일 이름으로 바꾸세요. 예를 들어 `"Link Checker"`, `1234567`, `"link-check-test.yml"`입니다. 워크플로를 지정하지 않으면 GitHub CLI는 워크플로를 선택할 수 있는 대화형 메뉴를 반환합니다.

    ```shell
    gh workflow run WORKFLOW
    ```

    워크플로가 입력을 받으면 GitHub CLI에서 입력하라는 메시지가 표시됩니다. 또는 `-f`나 `-F`를 사용해 `key=value` 형식으로 입력을 추가할 수 있습니다. 파일에서 읽으려면 `-F`를 사용하세요.

    ```shell
    gh workflow run greet.yml -f name=mona -f greeting=hello -F data=@myfile.txt
    ```

    표준 입력을 사용해 입력을 JSON으로 전달할 수도 있습니다.

    ```shell
    echo '{"name":"mona", "greeting":"hello"}' | gh workflow run greet.yml --json
    ```

    리포지토리의 기본 브랜치가 아닌 브랜치에서 워크플로를 실행하려면 `--ref` 플래그를 사용합니다.

    ```shell
    gh workflow run WORKFLOW --ref BRANCH
    ```

    워크플로 실행의 진행 상황을 보려면 `run watch` 하위 명령을 사용하고 대화형 목록에서 실행을 선택합니다.

    ```shell
    gh run watch
    ```

## REST API를 사용해 워크플로 실행하기

REST API를 사용할 때는 `inputs`와 `ref`를 요청 본문 매개변수로 구성합니다. 입력을 생략하면 워크플로 파일에 정의된 기본값이 사용됩니다.

!!! note "Note"

    `workflow_dispatch` 이벤트에 대해 최대 25개의 `inputs`를 정의할 수 있습니다.

REST API 사용에 대한 자세한 내용은 [워크플로용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/workflows#create-a-workflow-dispatch-event)를 참고하세요.
