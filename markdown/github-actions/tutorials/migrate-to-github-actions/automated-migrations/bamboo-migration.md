<!-- 원문: https://docs.github.com/en/actions/tutorials/migrate-to-github-actions/automated-migrations/bamboo-migration | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# GitHub Actions Importer로 Bamboo에서 마이그레이션하기

GitHub Actions Importer를 사용해 Bamboo 파이프라인을 GitHub Actions로 자동으로 마이그레이션하는 방법을 알아보세요.

## GitHub Actions Importer를 사용한 Bamboo 마이그레이션 정보

아래 지침은 GitHub Actions Importer를 사용해 Bamboo 파이프라인을 GitHub Actions로 마이그레이션하도록 환경을 구성하는 과정을 안내합니다.

### 사전 요구 사항

- GitHub Actions 워크플로로 변환하려는 프로젝트와 파이프라인이 있는 Bamboo 계정 또는 조직.
- Bamboo 버전 7.1.1 이상.
- 계정 또는 조직에 대한 Bamboo 개인용 액세스 토큰을 만들 수 있는 접근 권한.
- Linux 기반 컨테이너를 실행하고 필요한 도구를 설치할 수 있는 환경.

    - Docker가 [설치](https://docs.docker.com/get-docker/)되어 실행 중이어야 합니다.
    - [GitHub CLI](https://cli.github.com)가 설치되어 있어야 합니다.

    !!! note "Note"

        GitHub Actions Importer 컨테이너와 CLI를 CI 플랫폼과 같은 서버에 설치할 필요는 없습니다.

### 제한 사항

GitHub Actions Importer를 사용해 Bamboo에서 GitHub Actions로 마이그레이션할 때 몇 가지 제한 사항이 있습니다.

- GitHub Actions Importer는 Bamboo Server에서 생성한 YAML 명세를 사용해 마이그레이션을 수행합니다. Bamboo가 어떤 항목을 YAML로 내보내는 것을 지원하지 않으면 누락된 정보는 마이그레이션되지 않습니다.
- 트리거 조건은 지원되지 않습니다. GitHub Actions Importer가 조건이 있는 트리거를 발견하면 조건은 주석으로 표시되고 트리거는 조건 없이 변환됩니다.
- 아티팩트 저장을 위한 사용자 지정 설정이 있는 Bamboo 플랜은 변환되지 않습니다. 대신 [`upload-artifact`](https://github.com/actions/upload-artifact)와 [`download-artifact`](https://github.com/actions/download-artifact) 액션을 사용해 아티팩트를 저장하고 가져옵니다.
- 비활성화된 플랜은 GitHub UI에서 수동으로 비활성화해야 합니다. 자세한 내용은 [워크플로 비활성화 및 활성화하기](../../../how-tos/manage-workflow-runs/disable-and-enable-workflows.md)를 참고하세요.
- 비활성화된 작업은 실행되지 않도록 하는 `if: false` 조건과 함께 변환됩니다. 작업을 다시 활성화하려면 이 조건을 제거해야 합니다.
- 비활성화된 태스크는 Bamboo API를 사용할 때 내보낸 플랜에 포함되지 않으므로 변환되지 않습니다.
- Bamboo는 빌드가 완료된 후 빌드 작업 공간을 정리하는 옵션을 제공합니다. GitHub 호스팅 러너나 임시 자체 호스팅 러너가 이를 자동으로 처리한다고 가정하므로 이러한 옵션은 변환되지 않습니다.
- GitHub Actions에 해당하는 기능이 없으므로 중단된 빌드 감지 옵션은 변환되지 않습니다. 가장 가까운 옵션은 작업의 `timeout-minutes`이며, 이를 사용해 작업을 실행할 최대 시간(분)을 설정할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idtimeout-minutes)을 참고하세요.
- GitHub Actions에 해당하는 기능이 없으므로 패턴 일치 레이블 지정은 변환되지 않습니다.
- 모든 아티팩트는 `shared` 여부와 관계없이 `actions/upload-artifact`로 변환되므로 워크플로의 모든 작업에서 다운로드할 수 있습니다.
- GitHub Actions에 적합한 해당 기능이 없으므로 권한은 변환되지 않습니다.
- Bamboo 버전이 7.1.1과 8.1.1 사이인 경우 프로젝트 및 플랜 변수는 마이그레이션되지 않습니다.

#### 수동 태스크

특정 Bamboo 구성은 수동으로 마이그레이션해야 합니다. 여기에는 다음이 포함됩니다.

- 마스킹된 변수
- 아티팩트 만료 설정

## GitHub Actions Importer CLI 확장 설치하기

1. GitHub Actions Importer CLI 확장을 설치합니다.

    ```bash
    gh extension install github/gh-actions-importer
    ```

1. 확장이 설치되었는지 확인합니다.

    ```bash
    $ gh actions-importer -h
    Options:
      -?, -h, --help  Show help and usage information

    Commands:
      update     Update to the latest version of GitHub Actions Importer.
      version    Display the version of GitHub Actions Importer.
      configure  Start an interactive prompt to configure credentials used to authenticate with your CI server(s).
      audit      Plan your CI/CD migration by analyzing your current CI/CD footprint.
      forecast   Forecast GitHub Actions usage from historical pipeline utilization.
      dry-run    Convert a pipeline to a GitHub Actions workflow and output its yaml file.
      migrate    Convert a pipeline to a GitHub Actions workflow and open a pull request with the changes.
    ```

## 자격 증명 구성하기

`configure` CLI 명령은 Bamboo 및 GitHub에서 작업할 때 GitHub Actions Importer에 필수 자격 증명과 옵션을 설정하는 데 사용됩니다.

1. GitHub 개인용 액세스 토큰(클래식)을 만듭니다. 자세한 내용은 [개인용 액세스 토큰 관리하기](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens#creating-a-personal-access-token-classic)를 참고하세요.

    토큰에는 `workflow` 스코프가 있어야 합니다.

    토큰을 만든 후 복사해서 나중에 사용할 수 있도록 안전한 위치에 저장합니다.

1. Bamboo 개인용 액세스 토큰을 만듭니다. 자세한 내용은 Bamboo 문서의 [Personal Access Tokens](https://confluence.atlassian.com/bamboo/personal-access-tokens-976779873.html)를 참고하세요.

    변환할 리소스에 따라 토큰에 다음 권한이 있어야 합니다.

    | 리소스 유형 | 보기 | 구성 보기 | 편집 |
    |:--- | :---: | :---: | :---: |
    | 빌드 플랜 | ![필수](../../../../../github-actions/img/octicon-check.svg){width="16"} | ![필수](../../../../../github-actions/img/octicon-check.svg){width="16"} | ![필수](../../../../../github-actions/img/octicon-check.svg){width="16"} |
    | 배포 프로젝트 | ![필수](../../../../../github-actions/img/octicon-check.svg){width="16"} | ![필수](../../../../../github-actions/img/octicon-check.svg){width="16"} | ![필수 아님](../../../../../github-actions/img/octicon-x.svg){width="16"} |
    | 배포 환경 | ![필수](../../../../../github-actions/img/octicon-check.svg){width="16"} |![필수 아님](../../../../../github-actions/img/octicon-x.svg){width="16"}| ![필수 아님](../../../../../github-actions/img/octicon-x.svg){width="16"} |

    토큰을 만든 후 복사해서 나중에 사용할 수 있도록 안전한 위치에 저장합니다.

1. 터미널에서 GitHub Actions Importer `configure` CLI 명령을 실행합니다.

    ```shell
    gh actions-importer configure
    ```

    `configure` 명령은 다음 정보를 묻는 메시지를 표시합니다.

    - "Which CI providers are you configuring?"에서는 화살표 키를 사용해 `Bamboo`로 이동하고 <kbd>Space</kbd>를 눌러 선택한 다음 <kbd>Enter</kbd>를 누릅니다.
    - "Personal access token for GitHub"에는 앞에서 만든 개인용 액세스 토큰(클래식)의 값을 입력하고 <kbd>Enter</kbd>를 누릅니다.
    - "Base url of the GitHub instance"에서는 <kbd>Enter</kbd>를 눌러 기본값(`https://github.com`)을 사용합니다.
    - "Personal access token for Bamboo"에는 앞에서 만든 Bamboo 개인용 액세스 토큰의 값을 입력하고 <kbd>Enter</kbd>를 누릅니다.
    - "Base url of the Bamboo instance"에는 Bamboo Server 또는 Bamboo Data Center 인스턴스의 URL을 입력하고 <kbd>Enter</kbd>를 누릅니다.

    `configure` 명령의 예는 다음과 같습니다.

    ```shell
    $ gh actions-importer configure
    ✔ Which CI providers are you configuring?: Bamboo
    Enter the following values (leave empty to omit):
    ✔ Personal access token for GitHub: ***************
    ✔ Base url of the GitHub instance: https://github.com
    ✔ Personal access token for Bamboo: ********************
    ✔ Base url of the Bamboo instance: https://bamboo.example.com
    Environment variables successfully updated.
    ```

1. 터미널에서 GitHub Actions Importer `update` CLI 명령을 실행해 GitHub Packages Container registry에 연결하고 컨테이너 이미지가 최신 버전으로 업데이트되었는지 확인합니다.

    ```shell
    gh actions-importer update
    ```

    명령의 출력은 아래와 비슷합니다.

    ```shell
    Updating ghcr.io/actions-importer/cli:latest...
    ghcr.io/actions-importer/cli:latest up-to-date
    ```

## Bamboo 감사 수행하기

`audit` 명령을 사용해 Bamboo 조직의 모든 프로젝트를 개략적으로 볼 수 있습니다.

`audit` 명령은 다음 단계를 수행합니다.

1. Bamboo 조직에 정의된 모든 프로젝트를 가져옵니다.
1. 각 파이프라인을 이에 상응하는 GitHub Actions 워크플로로 변환합니다.
1. GitHub Actions Importer로 가능한 마이그레이션의 완성도와 복잡성을 요약하는 보고서를 생성합니다.

### audit 명령 실행하기

Bamboo 인스턴스의 감사를 수행하려면 터미널에서 다음 명령을 실행하세요.

```shell
gh actions-importer audit bamboo --output-dir tmp/audit
```

### 감사 결과 검사하기

지정된 출력 디렉터리의 파일에는 감사 결과가 포함됩니다. 감사 결과의 요약은 `audit_summary.md` 파일을 참고하세요.

감사 요약에는 다음 섹션이 있습니다.

#### 파이프라인

"Pipelines" 섹션에는 GitHub Actions Importer가 수행한 변환율에 대한 개략적인 통계가 포함됩니다.

"Pipelines" 섹션에 표시될 수 있는 몇 가지 주요 용어는 다음과 같습니다.

- **성공한(Successful)** 파이프라인은 파이프라인 구성과 개별 항목이 100% 자동으로 해당 GitHub Actions 항목으로 변환된 파이프라인입니다.
- **부분적으로 성공한(Partially successful)** 파이프라인은 모든 파이프라인 구성이 변환되었지만 일부 개별 항목이 해당 GitHub Actions 항목으로 자동 변환되지 않은 파이프라인입니다.
- **지원되지 않는(Unsupported)** 파이프라인은 GitHub Actions Importer에서 지원하지 않는 정의 유형입니다.
- **실패한(Failed)** 파이프라인은 변환 중에 치명적인 오류가 발생한 파이프라인입니다. 이는 다음 세 가지 이유 중 하나로 발생할 수 있습니다.

    - 파이프라인이 원래 잘못 구성되어 유효하지 않았습니다.
    - 변환하는 동안 GitHub Actions Importer에 내부 오류가 발생했습니다.
    - 네트워크 응답이 실패해 파이프라인에 접근할 수 없었습니다. 이는 잘못된 자격 증명 때문인 경우가 많습니다.

#### 빌드 단계

"Build steps" 섹션에는 모든 파이프라인에서 사용되는 개별 빌드 단계의 개요와 GitHub Actions Importer가 자동으로 변환한 빌드 단계의 수가 포함됩니다.

"Build steps" 섹션에 표시될 수 있는 몇 가지 주요 용어는 다음과 같습니다.

- **알려진(known)** 빌드 단계는 상응하는 액션으로 자동 변환된 단계입니다.
- **알 수 없는(unknown)** 빌드 단계는 상응하는 액션으로 자동 변환되지 않은 단계입니다.
- **지원되지 않는(unsupported)** 빌드 단계는 다음 중 하나에 해당하는 단계입니다.

    - GitHub Actions에서 근본적으로 지원되지 않는 단계입니다.
    - GitHub Actions와 호환되지 않는 방식으로 구성된 단계입니다.

- **액션(action)**은 변환된 워크플로에서 사용된 액션의 목록입니다. 이는 다음과 같은 경우에 중요할 수 있습니다.

    - GitHub Enterprise Server를 사용하는 경우 인스턴스에 동기화할 액션 목록을 수집할 때.
    - 사용되는 액션의 조직 수준 허용 목록을 정의할 때. 이 액션 목록은 보안 팀이나 규정 준수 팀에서 검토해야 할 수 있는 액션의 포괄적인 목록입니다.

#### 수동 태스크

"Manual tasks" 섹션에는 GitHub Actions Importer가 자동으로 완료할 수 없어 직접 수동으로 완료해야 하는 태스크의 개요가 포함됩니다.

"Manual tasks" 섹션에 표시될 수 있는 몇 가지 주요 용어는 다음과 같습니다.

- **시크릿(secret)**은 변환된 파이프라인에서 사용되는 리포지토리 또는 조직 수준 시크릿입니다. 이러한 파이프라인이 제대로 작동하려면 GitHub Actions에서 이러한 시크릿을 수동으로 만들어야 합니다. 자세한 내용은 [GitHub Actions에서 시크릿 사용하기](../../../how-tos/write-workflows/choose-what-workflows-do/use-secrets.md)를 참고하세요.
- **자체 호스팅 러너(self-hosted runner)**는 변환된 파이프라인에서 참조되는 러너 중 GitHub 호스팅 러너가 아닌 러너의 레이블을 의미합니다. 이러한 파이프라인이 제대로 작동하려면 이러한 러너를 수동으로 정의해야 합니다.

#### 파일

감사 보고서의 마지막 섹션은 감사 중에 디스크에 기록된 모든 파일의 매니페스트를 제공합니다.

각 파이프라인 파일에는 다음을 포함해 감사에 포함된 다양한 파일이 있습니다.

- GitHub에 정의된 원래 파이프라인.
- 파이프라인을 변환하는 데 사용된 모든 네트워크 응답.
- 변환된 워크플로 파일.
- 실패한 파이프라인 변환 문제를 해결하는 데 사용할 수 있는 스택 추적.

또한 `workflow_usage.csv` 파일에는 성공적으로 변환된 각 파이프라인에서 사용하는 모든 액션, 시크릿, 러너의 쉼표로 구분된 목록이 포함됩니다. 이는 어떤 워크플로가 어떤 액션, 시크릿 또는 러너를 사용하는지 확인하는 데 유용하며 보안 검토를 수행하는 데도 유용할 수 있습니다.

## 사용량 예측하기

`forecast` 명령을 사용하면 Bamboo 인스턴스에서 완료된 파이프라인 실행의 메트릭을 계산해 잠재적인 GitHub Actions 사용량을 예측할 수 있습니다.

### forecast 명령 실행하기

잠재적인 GitHub Actions 사용량 예측을 수행하려면 터미널에서 다음 명령을 실행하세요. 기본적으로 GitHub Actions Importer는 예측 보고서에 이전 7일을 포함합니다.

```shell
gh actions-importer forecast bamboo --output-dir tmp/forecast_reports
```

### 프로젝트 예측하기

예측을 프로젝트와 연결된 플랜 및 배포 환경으로 제한하려면 값이 빌드 프로젝트 키로 설정된 `--project` 옵션을 사용할 수 있습니다.

예를 들면 다음과 같습니다.

```shell
gh actions-importer forecast bamboo --project PAN --output-dir tmp/forecast_reports
```

### 예측 보고서 검사하기

지정된 출력 디렉터리의 `forecast_report.md` 파일에는 예측 결과가 포함됩니다.

예측 보고서에 표시될 수 있는 몇 가지 주요 용어는 다음과 같습니다.

- **작업 수(job count)**는 완료된 작업의 총수입니다.
- **파이프라인 수(pipeline count)**는 사용된 고유 파이프라인의 수입니다.
- **실행 시간(Execution time)**은 러너가 작업에 사용한 시간을 나타냅니다. 이 메트릭을 사용해 GitHub 호스팅 러너의 비용을 계획할 수 있습니다.

    - 이 메트릭은 GitHub Actions에 지출할 것으로 예상되는 금액과 관련이 있습니다. 이는 해당 시간(분)에 사용되는 하드웨어에 따라 달라집니다. [GitHub Actions 요금 계산기](https://github.com/pricing/calculator)를 사용해 비용을 추정할 수 있습니다.

- **대기열 시간(Queue time)** 메트릭은 작업을 실행할 러너를 사용할 수 있을 때까지 작업이 대기한 시간을 나타냅니다.
- **동시 작업(Concurrent jobs)** 메트릭은 특정 시점에 실행 중인 작업의 수를 나타냅니다. 이 메트릭을 사용할 수 있습니다.

## Bamboo 파이프라인의 모의 실행 마이그레이션 수행하기

`dry-run` 명령을 사용해 Bamboo 파이프라인을 이에 상응하는 GitHub Actions 워크플로로 변환할 수 있습니다. 모의 실행은 지정된 디렉터리에 출력 파일을 만들지만 파이프라인을 마이그레이션하기 위한 풀 리퀘스트를 열지는 않습니다.

### 빌드 플랜에 대해 모의 실행 마이그레이션 실행하기

Bamboo 빌드 플랜을 GitHub Actions로 마이그레이션하는 모의 실행을 수행하려면 터미널에서 다음 명령을 실행하세요. 이때 `:my_plan_slug`를 `<projectKey>-<planKey>` 형식의 플랜 프로젝트 및 플랜 키(예: `PAN-SCRIP`)로 바꾸세요.

```shell
gh actions-importer dry-run bamboo build --plan-slug :my_plan_slug --output-dir tmp/dry-run
```

### 배포 프로젝트에 대해 모의 실행 마이그레이션 실행하기

Bamboo 배포 프로젝트를 GitHub Actions로 마이그레이션하는 모의 실행을 수행하려면 터미널에서 다음 명령을 실행하세요. 이때 `:my_deployment_project_id`를 변환하는 배포 프로젝트의 ID로 바꾸세요.

```shell
gh actions-importer dry-run bamboo deployment --deployment-project-id :my_deployment_project_id --output-dir tmp/dry-run
```

지정된 출력 디렉터리에서 모의 실행의 로그와 변환된 워크플로 파일을 볼 수 있습니다.

알 수 없는 빌드 단계나 부분적으로 성공한 파이프라인처럼 GitHub Actions Importer가 자동으로 변환할 수 없는 항목이 있는 경우 사용자 지정 변환기를 만들어 변환 프로세스를 추가로 사용자 지정할 수 있습니다. 자세한 내용은 [사용자 지정 변환기로 GitHub Actions Importer 확장하기](../../../reference/github-actions-importer/custom-transformers.md)를 참고하세요.

## Bamboo 파이프라인의 프로덕션 마이그레이션 수행하기

`migrate` 명령을 사용해 Bamboo 파이프라인을 변환하고 이에 상응하는 GitHub Actions 워크플로로 풀 리퀘스트를 열 수 있습니다.

### 빌드 플랜에 대해 migrate 명령 실행하기

Bamboo 빌드 플랜을 GitHub Actions로 마이그레이션하려면 터미널에서 다음 명령을 실행하세요. 이때 `target-url` 값은 GitHub 리포지토리의 URL로, `:my_plan_slug`는 `<projectKey>-<planKey>` 형식의 플랜 프로젝트 및 플랜 키로 바꾸세요.

```shell
gh actions-importer migrate bamboo build --plan-slug :my_plan_slug --target-url :target_url --output-dir tmp/migrate
```

명령의 출력에는 변환된 워크플로를 리포지토리에 추가하는 풀 리퀘스트의 URL이 포함됩니다. 성공적인 출력의 예는 다음과 비슷합니다.

```shell
$ gh actions-importer migrate bamboo build --plan-slug :PROJECTKEY-PLANKEY --target-url https://github.com/octo-org/octo-repo --output-dir tmp/migrate
[2022-08-20 22:08:20] Logs: 'tmp/migrate/log/actions-importer-20220916-014033.log'
[2022-08-20 22:08:20] Pull request: 'https://github.com/octo-org/octo-repo/pull/1'
```

### 배포 프로젝트에 대해 migrate 명령 실행하기

Bamboo 배포 프로젝트를 GitHub Actions로 마이그레이션하려면 터미널에서 다음 명령을 실행하세요. 이때 `target-url` 값은 GitHub 리포지토리의 URL로, `:my_deployment_project_id`는 변환하는 배포 프로젝트의 ID로 바꾸세요.

```shell
gh actions-importer migrate bamboo deployment --deployment-project-id :my_deployment_project_id --target-url :target_url --output-dir tmp/migrate
```

명령의 출력에는 변환된 워크플로를 리포지토리에 추가하는 풀 리퀘스트의 URL이 포함됩니다. 성공적인 출력의 예는 다음과 비슷합니다.

```shell
$ gh actions-importer migrate bamboo deployment --deployment-project-id 123 --target-url https://github.com/octo-org/octo-repo --output-dir tmp/migrate
[2023-04-20 22:08:20] Logs: 'tmp/migrate/log/actions-importer-20230420-014033.log'
[2023-04-20 22:08:20] Pull request: 'https://github.com/octo-org/octo-repo/pull/1'
```

### 풀 리퀘스트 검사하기

`migrate` 명령이 성공적으로 실행되면 출력에 변환된 워크플로를 리포지토리에 추가하는 새 풀 리퀘스트의 링크가 포함됩니다.

풀 리퀘스트의 몇 가지 중요한 요소는 다음과 같습니다.

- 풀 리퀘스트 설명에는 파이프라인을 GitHub Actions로 마이그레이션하는 작업을 마치기 전에 수동으로 완료해야 하는 단계를 나열하는 **Manual steps**라는 섹션이 있습니다. 예를 들어 이 섹션에서는 워크플로에서 사용하는 시크릿을 만들도록 안내할 수 있습니다.
- 변환된 워크플로 파일이 있습니다. 풀 리퀘스트에서 **Files changed** 탭을 선택하면 GitHub 리포지토리에 추가될 워크플로 파일을 볼 수 있습니다.

풀 리퀘스트 검사를 마치면 병합해서 GitHub 리포지토리에 워크플로를 추가할 수 있습니다.

## 참조

이 섹션에는 GitHub Actions Importer를 사용해 Bamboo에서 마이그레이션할 때 사용하는 환경 변수, 선택적 인수, 지원되는 구문에 대한 참조 정보가 포함되어 있습니다.

### 환경 변수 사용하기

GitHub Actions Importer는 인증 구성에 환경 변수를 사용합니다. 이러한 변수는 `configure` 명령을 사용하는 구성 프로세스를 따를 때 설정됩니다. 자세한 내용은 [자격 증명 구성하기](#configuring-credentials) 섹션을 참고하세요.

GitHub Actions Importer는 다음 환경 변수를 사용해 Bamboo 인스턴스에 연결합니다.

- `GITHUB_ACCESS_TOKEN`: 변환된 워크플로로 풀 리퀘스트를 만드는 데 사용되는 개인용 액세스 토큰(클래식)입니다(`repo` 및 `workflow` 스코프 필요).
- `GITHUB_INSTANCE_URL`: 대상 GitHub 인스턴스의 URL입니다(예: `https://github.com`).
- `BAMBOO_ACCESS_TOKEN`: Bamboo 인스턴스에 인증하는 데 사용되는 Bamboo 개인용 액세스 토큰입니다.
- `BAMBOO_INSTANCE_URL`: Bamboo 인스턴스의 URL입니다(예: `https://bamboo.example.com`).

이러한 환경 변수는 GitHub Actions Importer가 실행될 때 로드하는 `.env.local` 파일에 지정할 수 있습니다.

### 선택적 인수

GitHub Actions Importer 하위 명령과 함께 사용해 마이그레이션을 사용자 지정할 수 있는 선택적 인수가 있습니다.

#### `--source-file-path`

`--source-file-path` 인수는 `dry-run` 또는 `migrate` 하위 명령과 함께 사용할 수 있습니다.

기본적으로 GitHub Actions Importer는 Bamboo 인스턴스에서 파이프라인 내용을 가져옵니다. `--source-file-path` 인수는 GitHub Actions Importer가 대신 지정된 소스 파일 경로를 사용하도록 지시합니다.

예를 들면 다음과 같습니다.

```shell
gh actions-importer dry-run bamboo build --plan-slug IN-COM -o tmp/bamboo --source-file-path ./path/to/my/bamboo/file.yml
```

#### `--config-file-path`

`--config-file-path` 인수는 `audit`, `dry-run`, `migrate` 하위 명령과 함께 사용할 수 있습니다.

기본적으로 GitHub Actions Importer는 Bamboo 인스턴스에서 파이프라인 내용을 가져옵니다. `--config-file-path` 인수는 GitHub Actions Importer가 대신 지정된 소스 파일을 사용하도록 지시합니다.

##### 감사 예

이 예에서 GitHub Actions Importer는 지정된 YAML 구성 파일을 사용해 감사를 수행합니다.

```bash
gh actions-importer audit bamboo -o tmp/bamboo --config-file-path "./path/to/my/bamboo/config.yml"
```

구성 파일을 사용해 Bamboo 인스턴스를 감사하려면 구성 파일이 다음 형식이어야 하고 각 `repository_slug`는 고유해야 합니다.

```yaml
source_files:
  - repository_slug: IN/COM
    path: path/to/one/source/file.yml
  - repository_slug: IN/JOB
    path: path/to/another/source/file.yml
```

##### 모의 실행 예

이 예에서 GitHub Actions Importer는 지정된 YAML 구성 파일을 소스 파일로 사용해 모의 실행을 수행합니다.

리포지토리 슬러그는 `--plan-slug` 옵션을 사용해 만들어집니다. 소스 파일 경로가 일치하면 지정된 소스 파일에서 가져옵니다.

```bash
gh actions-importer dry-run bamboo build --plan-slug IN-COM -o tmp/bamboo --config-file-path "./path/to/my/bamboo/config.yml"
```

### Bamboo 파이프라인에 지원되는 구문

다음 표는 GitHub Actions Importer가 현재 변환할 수 있는 프로퍼티의 유형을 보여 줍니다.

| Bamboo                              | GitHub Actions                                  |  상태                |
| :---------------------------------- | :-----------------------------------------------| ---------------------: |
| `environments`                      | `jobs`                                          |  지원됨             |
| `environments.<environment_id>`     | `jobs.<job_id>`                                 |  지원됨             |
| `<job_id>.artifacts`                | `jobs.<job_id>.steps.actions/upload-artifact`   |  지원됨             |
| `<job_id>.artifact-subscriptions`   | `jobs.<job_id>.steps.actions/download-artifact` |  지원됨             |
| `<job_id>.docker`                   | `jobs.<job_id>.container`                       |  지원됨             |
| `<job_id>.final-tasks`              | `jobs.<job_id>.steps.if`                        |  지원됨             |
| `<job_id>.requirements`             | `jobs.<job_id>.runs-on`                         |  지원됨             |
| `<job_id>.tasks`                    | `jobs.<job_id>.steps`                           |  지원됨             |
| `<job_id>.variables`                | `jobs.<job_id>.env`                             |  지원됨             |
| `stages`                            | `jobs.<job_id>.needs`                           |  지원됨             |
| `stages.<stage_id>.final`           | `jobs.<job_id>.if`                              |  지원됨             |
| `stages.<stage_id>.jobs`            | `jobs`                                          |  지원됨             |
| `stages.<stage_id>.jobs.<job_id>`   | `jobs.<job_id>`                                 |  지원됨             |
| `stages.<stage_id>.manual`          | `jobs.<job_id>.environment`                     |  지원됨             |
| `triggers`                          | `on`                                            |  지원됨             |
| `dependencies`                      | `jobs.<job_id>.steps.<gh cli step>`             |  부분적으로 지원됨   |
| `branches`                          |  해당 없음                                 |  지원되지 않음           |
| `deployment.deployment-permissions` | 해당 없음                                  |  지원되지 않음           |
| `environment-permissions`           | 해당 없음                                  |  지원되지 않음           |
| `notifications`                     | 해당 없음                                  |  지원되지 않음           |
| `plan-permissions`                  | 해당 없음                                  |  지원되지 않음           |
| `release-naming`                    | 해당 없음                                  |  지원되지 않음           |
| `repositories`                      | 해당 없음                                  |  지원되지 않음           |

지원되는 Bamboo 개념 및 플러그인 매핑에 대한 자세한 내용은 [`github/gh-actions-importer` 리포지토리](https://github.com/github/gh-actions-importer/blob/main/docs/bamboo/index.md)를 참고하세요.

### 환경 변수 매핑

GitHub Actions Importer는 아래 표의 매핑을 사용해 기본 Bamboo 환경 변수를 GitHub Actions에서 가장 가까운 값으로 변환합니다.

| Bamboo                                           | GitHub Actions                                      |
| :----------------------------------------------- | :-------------------------------------------------- |
| `bamboo.agentId`                                 | `${{ github.runner_name }}` |
| `bamboo.agentWorkingDirectory`                   | `${{ github.workspace }}` |
| `bamboo.buildKey`                                | `${{ github.workflow }}-${{ github.job }}` |
| `bamboo.buildNumber`                             | `${{ github.run_id }}` |
| `bamboo.buildPlanName`                           | `${{ github.repository }}-${{ github.workflow }}-${{ github.job }` |
| `bamboo.buildResultKey`                          | `${{ github.workflow }}-${{ github.job }}-${{ github.run_id }}` |
| `bamboo.buildResultsUrl`                         | `${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }}` |
| `bamboo.build.working.directory`                 | `${{ github.workspace }}` |
| `bamboo.deploy.project`                          | `${{ github.repository }}` |
| `bamboo.ManualBuildTriggerReason.userName`       | `${{ github.actor }}` |
| `bamboo.planKey`                                 | `${{ github.workflow }}` |
| `bamboo.planName`                                | `${{ github.repository }}-${{ github.workflow }}` |
| `bamboo.planRepository.branchDisplayName`        | `${{ github.ref }}` |
| `bamboo.planRepository.<position>.branch`        | `${{ github.ref }}` |
| `bamboo.planRepository.<position>.branchName`    | `${{ github.ref }}` |
| `bamboo.planRepository.<position>.name`          | `${{ github.repository }}` |
| `bamboo.planRepository.<position>.repositoryUrl` | `${{ github.server }}/${{ github.repository }}` |
| `bamboo.planRepository.<position>.revision`      | `${{ github.sha }}` |
| `bamboo.planRepository.<position>.username`      | `${{ github.actor}}` |
| `bamboo.repository.branch.name`                  | `${{ github.ref }}` |
| `bamboo.repository.git.branch`                   | `${{ github.ref }}` |
| `bamboo.repository.git.repositoryUrl`            | `${{ github.server }}/${{ github.repository }}` |
| `bamboo.repository.pr.key`                       | `${{ github.event.pull_request.number }}` |
| `bamboo.repository.pr.sourceBranch`              | `${{ github.event.pull_request.head.ref }}` |
| `bamboo.repository.pr.targetBranch`              | `${{ github.event.pull_request.base.ref }}` |
| `bamboo.resultsUrl`                              | `${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }}` |
| `bamboo.shortJobKey`                             | `${{ github.job }}` |
| `bamboo.shortJobName`                            | `${{ github.job }}` |
| `bamboo.shortPlanKey`                            | `${{ github.workflow }}` |
| `bamboo.shortPlanName`                           | `${{ github.workflow }}` |

!!! note "Note"

    알 수 없는 변수는 `${{ env.<variableName> }}`로 변환되며, 제대로 작동하려면 이를 바꾸거나 `env` 아래에 추가해야 합니다. 예를 들어 `${bamboo.jira.baseUrl}`은 `${{ env.jira_baseUrl }}`이 됩니다.

### 시스템 변수

태스크에서 사용되는 시스템 변수는 상응하는 bash 셸 변수로 변환되며 사용할 수 있다고 가정합니다. 예를 들어 `${system.<variable.name>}`은 `$variable_name`으로 변환됩니다. 워크플로가 제대로 작동하도록 이를 확인하는 것이 좋습니다.

## 법적 고지

일부 내용은 MIT 라이선스에 따라 https://github.com/github/gh-actions-importer/ 에서 가져와 수정했습니다.

```text
MIT License

Copyright (c) 2022 GitHub

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
