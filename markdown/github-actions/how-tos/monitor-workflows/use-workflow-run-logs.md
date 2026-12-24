<!-- 원문: https://docs.github.com/en/actions/how-tos/monitor-workflows/use-workflow-run-logs | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 워크플로 실행 로그 사용하기

워크플로 실행의 각 작업에 대한 로그를 보고, 검색하고, 다운로드할 수 있습니다.

워크플로 실행 페이지에서 워크플로 실행이 진행 중인지 완료되었는지 확인할 수 있습니다. 공개 리포지토리를 포함해 워크플로 실행 정보를 보려면 GitHub 계정에 로그인되어 있어야 합니다. 자세한 내용은 [GitHub의 접근 권한](https://docs.github.com/en/get-started/learning-about-github/access-permissions-on-github)을 참고하세요.

실행이 완료되면 결과가 성공, 실패, 취소, 중립 중 무엇인지 확인할 수 있습니다. 실행이 실패한 경우 빌드 로그를 보고 검색해 실패를 진단하고 워크플로를 다시 실행할 수 있습니다. 청구 가능 작업 실행 시간(분)을 보거나 로그와 빌드 아티팩트를 다운로드할 수도 있습니다.

GitHub Actions는 Checks API를 사용해 워크플로의 상태, 결과, 로그를 출력합니다. GitHub는 각 워크플로 실행에 대해 새 검사 도구 모음을 만듭니다. 검사 도구 모음에는 워크플로의 각 작업에 대한 검사 실행이 포함되며 각 작업에는 단계가 포함됩니다. GitHub Actions는 워크플로의 단계로 실행됩니다. Checks API에 대한 자세한 내용은 [검사용 REST API 엔드포인트](https://docs.github.com/en/rest/checks)를 참고하세요.

!!! note "Note"

    리포지토리에 유효한 워크플로 파일만 커밋해야 합니다. `.github/workflows`에 유효하지 않은 워크플로 파일이 있으면 GitHub Actions는 새 커밋마다 실패한 워크플로 실행을 생성합니다.

## 로그를 보고 실패 진단하기

워크플로 실행이 실패하면 어떤 단계가 실패를 일으켰는지 확인하고 실패한 단계의 빌드 로그를 검토해 문제를 해결할 수 있습니다. 각 단계가 실행되는 데 걸린 시간을 볼 수 있습니다. 로그 파일의 특정 줄에 대한 영구 링크를 복사해 팀과 공유할 수도 있습니다. 이 단계를 수행하려면 리포지토리에 대한 읽기 액세스 권한이 필요합니다.

워크플로 파일에 구성된 단계 외에도 GitHub는 작업의 실행을 설정하고 완료하기 위해 각 작업에 두 개의 단계를 추가합니다. 이러한 단계는 워크플로 실행에 "Set up job"과 "Complete job"이라는 이름으로 기록됩니다.

GitHub 호스팅 러너에서 실행되는 작업의 경우 "Set up job"은 러너 이미지의 세부 정보를 기록하며, 러너 머신에 미리 설치되어 있던 도구 목록에 대한 링크를 포함합니다.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

    !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

1. 왼쪽 사이드바에서 보려는 워크플로를 클릭합니다.

    !["Actions" 탭의 왼쪽 사이드바 스크린샷. "CodeQL" 워크플로가 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../github-actions/img/help/actions/superlinter-workflow-sidebar.png.webp)

1. 워크플로 실행 목록에서 실행의 이름을 클릭해 워크플로 실행 요약을 확인합니다.
1. **Jobs** 아래 또는 시각화 그래프에서 보려는 작업을 클릭합니다.
1. 실패한 단계는 결과를 표시하도록 자동으로 확장됩니다.
1. 선택적으로 로그의 특정 줄에 대한 링크를 가져오려면 단계의 줄 번호를 클릭합니다. 그런 다음 웹 브라우저의 주소 표시줄에서 링크를 복사할 수 있습니다.

    ![작업 로그의 스크린샷. 실패한 단계의 로그가 확장되어 있고 줄 번호가 주황색 윤곽선으로 강조 표시되어 있습니다.](../../../../github-actions/img/help/repository/copy-link-button-updated-2.png.webp)

## 로그 검색하기

특정 단계의 빌드 로그를 검색할 수 있습니다. 로그를 검색하면 확장된 단계만 결과에 포함됩니다. 이 단계를 수행하려면 리포지토리에 대한 읽기 액세스 권한이 필요합니다.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

    !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

1. 왼쪽 사이드바에서 보려는 워크플로를 클릭합니다.

    !["Actions" 탭의 왼쪽 사이드바 스크린샷. "CodeQL" 워크플로가 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../github-actions/img/help/actions/superlinter-workflow-sidebar.png.webp)

1. 워크플로 실행 목록에서 실행의 이름을 클릭해 워크플로 실행 요약을 확인합니다.
1. **Jobs** 아래 또는 시각화 그래프에서 보려는 작업을 클릭합니다.
1. 로그 출력의 오른쪽 위 모서리에 있는 **Search logs** 검색 상자에 검색어를 입력합니다.

## 로그 다운로드하기

워크플로 실행에서 로그 파일을 다운로드할 수 있습니다. 워크플로의 아티팩트를 다운로드할 수도 있습니다. 자세한 내용은 [워크플로 아티팩트로 데이터 저장하고 공유하기](../../tutorials/store-and-share-data.md)를 참고하세요. 이 단계를 수행하려면 리포지토리에 대한 읽기 액세스 권한이 필요합니다.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

    !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

1. 왼쪽 사이드바에서 보려는 워크플로를 클릭합니다.

    !["Actions" 탭의 왼쪽 사이드바 스크린샷. "CodeQL" 워크플로가 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../github-actions/img/help/actions/superlinter-workflow-sidebar.png.webp)

1. 워크플로 실행 목록에서 실행의 이름을 클릭해 워크플로 실행 요약을 확인합니다.
1. **Jobs** 아래 또는 시각화 그래프에서 보려는 작업을 클릭합니다.
1. 로그의 오른쪽 위 모서리에서 ![옵션 표시](../../../../github-actions/img/octicon-gear.svg){width="16"} 드롭다운 메뉴를 선택한 다음 **Download log archive**를 클릭합니다.

    ![작업 로그의 스크린샷. 헤더에 있는 톱니바퀴 아이콘이 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../github-actions/img/help/actions/download-logs-drop-down.png.webp)

    !!! note "Note"

        일부만 다시 실행된 워크플로의 로그 아카이브를 다운로드하면 아카이브에는 다시 실행된 작업만 포함됩니다. 워크플로에서 실행된 작업의 전체 로그를 얻으려면 다른 작업을 실행한 이전 실행 시도의 로그 아카이브를 다운로드해야 합니다.

## 로그 삭제하기

GitHub 웹 인터페이스를 통해 또는 프로그래밍 방식으로 워크플로 실행의 로그 파일을 삭제할 수 있습니다. 이 단계를 수행하려면 리포지토리에 대한 쓰기 액세스 권한이 필요합니다.

### GitHub 웹 인터페이스를 통해 로그 삭제하기

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

    !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

1. 왼쪽 사이드바에서 보려는 워크플로를 클릭합니다.

    !["Actions" 탭의 왼쪽 사이드바 스크린샷. "CodeQL" 워크플로가 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../github-actions/img/help/actions/superlinter-workflow-sidebar.png.webp)

1. 워크플로 실행 목록에서 실행의 이름을 클릭해 워크플로 실행 요약을 확인합니다.
1. 오른쪽 위 모서리에서 ![워크플로 옵션 표시](../../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"} 드롭다운 메뉴를 선택한 다음 **Delete all logs**를 클릭합니다.

    ![워크플로 실행 페이지의 스크린샷. 오른쪽 위 모서리에 케밥 아이콘 레이블이 있는 버튼이 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../github-actions/img/help/actions/workflow-run-kebab-horizontal-icon.png.webp)

1. 확인 메시지를 검토합니다.

로그를 삭제하면 워크플로 실행에 로그 파일이 남아 있지 않음을 나타내기 위해 **Delete all logs** 버튼이 제거됩니다.

### 프로그래밍 방식으로 로그 삭제하기

다음 스크립트를 사용해 워크플로의 모든 로그를 자동으로 삭제할 수 있습니다. 이는 여러 워크플로 실행의 로그를 정리하는 유용한 방법이 될 수 있습니다.

아래의 예제 스크립트를 실행하려면 다음과 같이 합니다.

1. 코드 예제를 복사해 `delete-logs.sh`라는 파일에 저장합니다.
1. `chmod +x delete-logs.sh`로 실행 권한을 부여합니다.
1. 다음 명령을 실행합니다. 여기서 `REPOSITORY_NAME`은 리포지토리의 이름이고 `WORKFLOW_NAME`은 워크플로의 파일 이름입니다.

    ```shell
    ./delete-logs.sh REPOSITORY_NAME WORKFLOW_NAME
    ```

    예를 들어 `monalisa/octocat` 리포지토리에서 `.github/workflows/ci.yaml` 워크플로의 모든 로그를 삭제하려면 `./delete-logs.sh monalisa/octocat ci.yaml`을 실행합니다.

#### 예제 스크립트

```bash
#!/usr/bin/env bash

# Delete all logs for a given workflow
# Usage: delete-logs.sh <repository> <workflow-name>

set -oe pipefail

REPOSITORY=$1
WORKFLOW_NAME=$2

# Validate arguments
if [[ -z "$REPOSITORY" ]]; then
  echo "Repository is required"
  exit 1
fi

if [[ -z "$WORKFLOW_NAME" ]]; then
  echo "Workflow name is required"
  exit 1
fi

echo "Getting all completed runs for workflow $WORKFLOW_NAME in $REPOSITORY"

RUNS=$(
  gh api \
    -H "Accept: application/vnd.github+json" \
    -H "X-GitHub-Api-Version: 2022-11-28" \
    "/repos/$REPOSITORY/actions/workflows/$WORKFLOW_NAME/runs" \
    --paginate \
    --jq '.workflow_runs[] | select(.conclusion != "") | .id'
)

echo "Found $(echo "$RUNS" | wc -l) completed runs for workflow $WORKFLOW_NAME"

# Delete logs for each run
for RUN in $RUNS; do
  echo "Deleting logs for run $RUN"
  gh api \
    --silent \
    --method DELETE \
    -H "Accept: application/vnd.github+json" \
    -H "X-GitHub-Api-Version: 2022-11-28" \
    "/repos/$REPOSITORY/actions/runs/$RUN/logs" || echo "Failed to delete logs for run $RUN"

  # Sleep for 100ms to avoid rate limiting
  sleep 0.1
done
```

## GitHub CLI로 로그 보기

!!! note "Note"

    GitHub CLI에 대해 더 알아보려면 [GitHub CLI 소개](https://docs.github.com/en/github-cli/github-cli/about-github-cli)를 참고하세요.

특정 작업의 로그를 보려면 `run view` 하위 명령을 사용합니다. `run-id`를 로그를 보려는 실행의 ID로 바꾸세요. GitHub CLI는 실행에서 작업을 선택할 수 있는 대화형 메뉴를 반환합니다. `run-id`를 지정하지 않으면 GitHub CLI는 최근 실행을 선택할 수 있는 대화형 메뉴를 반환한 다음, 실행에서 작업을 선택할 수 있는 또 다른 대화형 메뉴를 반환합니다.

```shell
gh run view RUN_ID --log
```

`--job` 플래그를 사용해 작업 ID를 지정할 수도 있습니다. `job-id`를 로그를 보려는 작업의 ID로 바꾸세요.

```shell
gh run view --job JOB_ID --log
```

`grep`을 사용해 로그를 검색할 수 있습니다. 예를 들어 다음 명령은 `error`라는 단어가 포함된 모든 로그 항목을 반환합니다.

```shell
gh run view --job JOB_ID --log | grep error
```

실패한 단계의 로그만 필터링하려면 `--log` 대신 `--log-failed`를 사용합니다.

```shell
gh run view --job JOB_ID --log-failed
```
