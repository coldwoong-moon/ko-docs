<!-- 원문: https://docs.github.com/en/actions/tutorials/migrate-to-github-actions/automated-migrations/gitlab-migration | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# GitHub Actions Importer로 GitLab에서 마이그레이션하기

GitHub Actions Importer를 사용해 GitLab 파이프라인을 GitHub Actions로 자동으로 마이그레이션하는 방법을 알아보세요.

## GitHub Actions Importer를 사용한 GitLab 마이그레이션 정보

아래 지침은 GitHub Actions Importer를 사용해 GitLab 파이프라인을 GitHub Actions로 마이그레이션하도록 환경을 구성하는 과정을 안내합니다.

### 사전 요구 사항

- GitHub Actions 워크플로로 변환하려는 파이프라인과 작업이 있는 GitLab 계정 또는 조직.
- 계정 또는 조직에 대한 GitLab 개인용 액세스 토큰을 만들 수 있는 접근 권한.
- Linux 기반 컨테이너를 실행하고 필요한 도구를 설치할 수 있는 환경.

    - Docker가 [설치](https://docs.docker.com/get-docker/)되어 실행 중이어야 합니다.
    - [GitHub CLI](https://cli.github.com)가 설치되어 있어야 합니다.

    !!! note "Note"

        GitHub Actions Importer 컨테이너와 CLI를 CI 플랫폼과 같은 서버에 설치할 필요는 없습니다.

### 제한 사항

GitHub Actions Importer를 사용해 GitLab 파이프라인에서 GitHub Actions로 프로세스를 자동으로 마이그레이션하는 데는 몇 가지 제한 사항이 있습니다.

- 서로 다른 워크플로의 작업 간 자동 캐싱은 지원되지 않습니다.
- `audit` 명령은 조직 계정을 사용하는 경우에만 지원됩니다. 그러나 `dry-run`과 `migrate` 명령은 조직 또는 사용자 계정과 함께 사용할 수 있습니다.

#### 수동 태스크

특정 GitLab 구성은 수동으로 마이그레이션해야 합니다. 여기에는 다음이 포함됩니다.

- 마스킹된 프로젝트 또는 그룹 변수 값
- 아티팩트 보고서

수동 마이그레이션에 대한 자세한 내용은 [GitLab CI/CD에서 GitHub Actions로 마이그레이션하기](../manual-migrations/migrate-from-gitlab-cicd.md)를 참고하세요.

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

`configure` CLI 명령은 GitLab 및 GitHub에서 작업할 때 GitHub Actions Importer에 필수 자격 증명과 옵션을 설정하는 데 사용됩니다.

1. GitHub 개인용 액세스 토큰(클래식)을 만듭니다. 자세한 내용은 [개인용 액세스 토큰 관리하기](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens#creating-a-personal-access-token-classic)를 참고하세요.

    토큰에는 `workflow` 스코프가 있어야 합니다.

    토큰을 만든 후 복사해서 나중에 사용할 수 있도록 안전한 위치에 저장합니다.

1. GitLab 개인용 액세스 토큰을 만듭니다. 자세한 내용은 GitLab 문서의 [Personal access tokens](https://docs.gitlab.com/ee/user/profile/personal_access_tokens.html#create-a-personal-access-token)를 참고하세요.

    토큰에는 `read_api` 스코프가 있어야 합니다.

    토큰을 만든 후 복사해서 나중에 사용할 수 있도록 안전한 위치에 저장합니다.

1. 터미널에서 GitHub Actions Importer `configure` CLI 명령을 실행합니다.

    ```shell
    gh actions-importer configure
    ```

    `configure` 명령은 다음 정보를 묻는 메시지를 표시합니다.

    - "Which CI providers are you configuring?"에서는 화살표 키를 사용해 `GitLab`으로 이동하고 <kbd>Space</kbd>를 눌러 선택한 다음 <kbd>Enter</kbd>를 누릅니다.
    - "Personal access token for GitHub"에는 앞에서 만든 개인용 액세스 토큰(클래식)의 값을 입력하고 <kbd>Enter</kbd>를 누릅니다.
    - "Base url of the GitHub instance"에서는 <kbd>Enter</kbd>를 눌러 기본값(`https://github.com`)을 사용합니다.
    - "Private token for GitLab"에는 앞에서 만든 GitLab 개인용 액세스 토큰의 값을 입력하고 <kbd>Enter</kbd>를 누릅니다.
    - "Base url of the GitLab instance"에는 GitLab 인스턴스의 URL을 입력하고 <kbd>Enter</kbd>를 누릅니다.

    `configure` 명령의 출력 예는 다음과 같습니다.

    ```shell
    $ gh actions-importer configure
    ✔ Which CI providers are you configuring?: GitLab
    Enter the following values (leave empty to omit):
    ✔ Personal access token for GitHub: ***************
    ✔ Base url of the GitHub instance: https://github.com
    ✔ Private token for GitLab: ***************
    ✔ Base url of the GitLab instance: http://localhost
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

## GitLab 감사 수행하기

`audit` 명령을 사용해 GitLab 서버의 모든 파이프라인을 개략적으로 볼 수 있습니다.

`audit` 명령은 다음 단계를 수행합니다.

1. GitLab 서버에 정의된 모든 프로젝트를 가져옵니다.
1. 각 파이프라인을 이에 상응하는 GitHub Actions 워크플로로 변환합니다.
1. GitHub Actions Importer로 가능한 마이그레이션의 완성도와 복잡성을 요약하는 보고서를 생성합니다.

### audit 명령의 필수 조건

`audit` 명령을 사용하려면 GitLab 조직 계정으로 구성된 개인용 액세스 토큰이 있어야 합니다.

### audit 명령 실행하기

GitLab 서버의 감사를 수행하려면 터미널에서 다음 명령을 실행하세요. 이때 `my-gitlab-namespace`를 감사하는 네임스페이스나 그룹으로 바꾸세요.

```shell
gh actions-importer audit gitlab --output-dir tmp/audit --namespace my-gitlab-namespace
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

## 잠재적인 빌드 러너 사용량 예측하기

`forecast` 명령을 사용하면 GitLab 서버에서 완료된 파이프라인 실행의 메트릭을 계산해 잠재적인 GitHub Actions 사용량을 예측할 수 있습니다.

### forecast 명령 실행하기

잠재적인 GitHub Actions 사용량 예측을 수행하려면 터미널에서 다음 명령을 실행하세요. 이때 `my-gitlab-namespace`를 예측하는 네임스페이스나 그룹으로 바꾸세요. 기본적으로 GitHub Actions Importer는 예측 보고서에 이전 7일을 포함합니다.

```shell
gh actions-importer forecast gitlab --output-dir tmp/forecast --namespace my-gitlab-namespace
```

### 전체 네임스페이스 예측하기

전체 네임스페이스와 모든 하위 그룹을 예측하려면 `--namespace` 인수나 `NAMESPACE` 환경 변수에 각 하위 그룹을 지정해야 합니다.

예를 들면 다음과 같습니다.

```shell
gh actions-importer forecast gitlab --namespace my-gitlab-namespace my-gitlab-namespace/subgroup-one my-gitlab-namespace/subgroup-two ...
```

### 예측 보고서 검사하기

지정된 출력 디렉터리의 `forecast_report.md` 파일에는 예측 결과가 포함됩니다.

예측 보고서에 표시될 수 있는 몇 가지 주요 용어는 다음과 같습니다.

- **작업 수(job count)**는 완료된 작업의 총수입니다.
- **파이프라인 수(pipeline count)**는 사용된 고유 파이프라인의 수입니다.
- **실행 시간(Execution time)**은 러너가 작업에 사용한 시간을 나타냅니다. 이 메트릭을 사용해 GitHub 호스팅 러너의 비용을 계획할 수 있습니다.

    - 이 메트릭은 GitHub Actions에 지출할 것으로 예상되는 금액과 관련이 있습니다. 이는 해당 시간(분)에 사용되는 하드웨어에 따라 달라집니다. [GitHub Actions 요금 계산기](https://github.com/pricing/calculator)를 사용해 비용을 추정할 수 있습니다.

- **대기열 시간(Queue time)** 메트릭은 작업을 실행할 러너를 사용할 수 있을 때까지 작업이 대기한 시간을 나타냅니다.
- **동시 작업(Concurrent jobs)** 메트릭은 특정 시점에 실행 중인 작업의 수를 나타냅니다. 이 메트릭을 사용해 구성해야 하는 러너 수를 정할 수 있습니다.

또한 이러한 메트릭은 GitLab의 각 러너 대기열에 대해 정의됩니다. 이는 호스팅 러너와 자체 호스팅 러너 또는 고사양 머신과 저사양 머신이 혼합된 경우 여러 유형의 러너에 대한 메트릭을 볼 수 있으므로 특히 유용합니다.

## GitLab 파이프라인의 모의 실행 마이그레이션 수행하기

`dry-run` 명령을 사용해 GitLab 파이프라인을 이에 상응하는 GitHub Actions 워크플로로 변환할 수 있습니다.

### dry-run 명령 실행하기

`dry-run` 명령을 사용해 GitLab 파이프라인을 이에 상응하는 GitHub Actions 워크플로로 변환할 수 있습니다. 모의 실행은 지정된 디렉터리에 출력 파일을 만들지만 파이프라인을 마이그레이션하기 위한 풀 리퀘스트를 열지는 않습니다.

GitLab 파이프라인을 GitHub Actions로 마이그레이션하는 모의 실행을 수행하려면 터미널에서 다음 명령을 실행하세요. 이때 `my-gitlab-project`는 GitLab 프로젝트 슬러그로, `my-gitlab-namespace`는 모의 실행을 수행하는 네임스페이스나 그룹(하위 그룹의 경우 전체 그룹 경로, 예: `my-org/my-team`)으로 바꾸세요.

```shell
gh actions-importer dry-run gitlab --output-dir tmp/dry-run --namespace my-gitlab-namespace --project my-gitlab-project
```

### 변환된 워크플로 검사하기

지정된 출력 디렉터리에서 모의 실행의 로그와 변환된 워크플로 파일을 볼 수 있습니다.

알 수 없는 빌드 단계나 부분적으로 성공한 파이프라인처럼 GitHub Actions Importer가 자동으로 변환할 수 없는 항목이 있는 경우 사용자 지정 변환기를 만들어 변환 프로세스를 추가로 사용자 지정할 수 있습니다. 자세한 내용은 [사용자 지정 변환기로 GitHub Actions Importer 확장하기](../../../reference/github-actions-importer/custom-transformers.md)를 참고하세요.

## GitLab 파이프라인의 프로덕션 마이그레이션 수행하기

`migrate` 명령을 사용해 GitLab 파이프라인을 변환하고 이에 상응하는 GitHub Actions 워크플로로 풀 리퀘스트를 열 수 있습니다.

### migrate 명령 실행하기

GitLab 파이프라인을 GitHub Actions로 마이그레이션하려면 터미널에서 다음 값을 바꾸어 다음 명령을 실행하세요.

- `target-url` 값을 GitHub 리포지토리의 URL로
- `my-gitlab-project`를 GitLab 프로젝트 슬러그로
- `my-gitlab-namespace`를 마이그레이션하는 네임스페이스나 그룹(하위 그룹의 경우 전체 경로, 예: `my-org/my-team`)으로

```shell
gh actions-importer migrate gitlab --target-url https://github.com/:owner/:repo --output-dir tmp/migrate --namespace my-gitlab-namespace --project my-gitlab-project
```

명령의 출력에는 변환된 워크플로를 리포지토리에 추가하는 풀 리퀘스트의 URL이 포함됩니다. 성공적인 출력의 예는 다음과 비슷합니다.

```shell
$ gh actions-importer migrate gitlab --target-url https://github.com/octo-org/octo-repo --output-dir tmp/migrate --namespace octo-org --project monas-project
[2022-08-20 22:08:20] Logs: 'tmp/migrate/log/actions-importer-20220916-014033.log'
[2022-08-20 22:08:20] Pull request: 'https://github.com/octo-org/octo-repo/pull/1'
```

### 풀 리퀘스트 검사하기

`migrate` 명령이 성공적으로 실행되면 출력에 변환된 워크플로를 리포지토리에 추가하는 새 풀 리퀘스트의 링크가 포함됩니다.

풀 리퀘스트의 몇 가지 중요한 요소는 다음과 같습니다.

- 풀 리퀘스트 설명에는 파이프라인을 GitHub Actions로 마이그레이션하는 작업을 마치기 전에 수동으로 완료해야 하는 단계를 나열하는 **Manual steps**라는 섹션이 있습니다. 예를 들어 이 섹션에서는 워크플로에서 사용하는 시크릿을 만들도록 안내할 수 있습니다.
- 변환된 워크플로 파일이 있습니다. 풀 리퀘스트에서 **Files changed** 탭을 선택하면 GitHub 리포지토리에 추가될 워크플로 파일을 볼 수 있습니다.

풀 리퀘스트 검사를 마치면 병합해서 GitHub 리포지토리에 워크플로를 추가할 수 있습니다.

## 참조

이 섹션에는 GitHub Actions Importer를 사용해 GitLab에서 마이그레이션할 때 사용하는 환경 변수, 선택적 인수, 지원되는 구문에 대한 참조 정보가 포함되어 있습니다.

### 환경 변수 사용하기

GitHub Actions Importer는 인증 구성에 환경 변수를 사용합니다. 이러한 변수는 `configure` 명령을 사용하는 구성 프로세스를 따를 때 설정됩니다. 자세한 내용은 [자격 증명 구성하기](#configuring-credentials) 섹션을 참고하세요.

GitHub Actions Importer는 다음 환경 변수를 사용해 GitLab 인스턴스에 연결합니다.

- `GITHUB_ACCESS_TOKEN`: 변환된 워크플로로 풀 리퀘스트를 만드는 데 사용되는 개인용 액세스 토큰(클래식)입니다(`workflow` 스코프 필요).
- `GITHUB_INSTANCE_URL`: 대상 GitHub 인스턴스의 URL입니다(예: `https://github.com`).
- `GITLAB_ACCESS_TOKEN`: GitLab 리소스를 보는 데 사용되는 GitLab 개인용 액세스 토큰입니다.
- `GITLAB_INSTANCE_URL`: GitLab 인스턴스의 URL입니다.
- `NAMESPACE`: GitLab 파이프라인이 포함된 네임스페이스나 그룹입니다.

이러한 환경 변수는 GitHub Actions Importer가 실행될 때 로드하는 `.env.local` 파일에 지정할 수 있습니다.

### 선택적 인수 사용하기

GitHub Actions Importer 하위 명령과 함께 사용해 마이그레이션을 사용자 지정할 수 있는 선택적 인수가 있습니다.

#### `--source-file-path`

`--source-file-path` 인수는 `forecast`, `dry-run` 또는 `migrate` 하위 명령과 함께 사용할 수 있습니다.

기본적으로 GitHub Actions Importer는 소스 제어에서 파이프라인 내용을 가져옵니다. `--source-file-path` 인수는 GitHub Actions Importer가 대신 지정된 소스 파일 경로를 사용하도록 지시합니다.

예를 들면 다음과 같습니다.

```shell
gh actions-importer dry-run gitlab --output-dir output/ --namespace my-gitlab-namespace --project my-gitlab-project --source-file-path path/to/.gitlab-ci.yml
```

`forecast` 하위 명령을 실행할 때 여러 소스 파일을 제공하려면 파일 경로 값에 패턴 일치를 사용할 수 있습니다. 다음 예는 `./tmp/previous_forecast/jobs/*.json` 파일 경로와 일치하는 모든 소스 파일을 GitHub Actions Importer에 제공합니다.

```shell
gh actions-importer forecast gitlab --output-dir output/ --namespace my-gitlab-namespace --project my-gitlab-project --source-file-path ./tmp/previous_forecast/jobs/*.json
```

#### `--config-file-path`

`--config-file-path` 인수는 `audit`, `dry-run`, `migrate` 하위 명령과 함께 사용할 수 있습니다.

기본적으로 GitHub Actions Importer는 소스 제어에서 파이프라인 내용을 가져옵니다. `--config-file-path` 인수는 GitHub Actions Importer가 대신 지정된 소스 파일을 사용하도록 지시합니다.

`--config-file-path` 인수를 사용해 변환된 재사용 가능한 워크플로를 마이그레이션할 리포지토리를 지정할 수도 있습니다.

##### 감사 예

이 예에서 GitHub Actions Importer는 지정된 YAML 구성 파일을 사용해 감사를 수행합니다.

```shell
gh actions-importer audit gitlab --output-dir path/to/output/ --namespace my-gitlab-namespace --config-file-path path/to/gitlab/config.yml
```

구성 파일을 사용해 GitLab 인스턴스를 감사하려면 파일이 다음 형식이어야 하고 각 `repository_slug` 값은 고유해야 합니다.

```yaml
source_files:
  - repository_slug: namespace/project-name
    path: path/to/.gitlab-ci.yml
  - repository_slug: namespace/some-other-project-name
    path: path/to/.gitlab-ci.yml
```

##### 모의 실행 예

이 예에서 GitHub Actions Importer는 지정된 YAML 구성 파일을 소스 파일로 사용해 모의 실행을 수행합니다.

구성 파일의 `repository_slug`를 `--namespace` 및 `--project` 옵션의 값과 일치시켜 파이프라인을 선택합니다. 그런 다음 `path`를 사용해 지정된 소스 파일을 가져옵니다.

```shell
gh actions-importer dry-run gitlab --namespace my-gitlab-namespace --project my-gitlab-project-name --output-dir ./output/ --config-file-path ./path/to/gitlab/config.yml
```

##### 변환된 재사용 가능한 워크플로의 리포지토리 지정하기

GitHub Actions Importer는 `--config-file-path` 인수에 제공된 YAML 파일을 사용해 변환된 재사용 가능한 워크플로를 마이그레이션할 리포지토리를 결정합니다.

시작하려면 `--config-file-path` 인수 없이 감사를 실행해야 합니다.

```shell
gh actions-importer audit gitlab --output-dir ./output/
```

이 명령의 출력에는 GitHub Actions Importer가 변환한 모든 복합 액션의 목록이 포함된 `config.yml`이라는 파일이 있습니다. 예를 들어 `config.yml` 파일의 내용은 다음과 같을 수 있습니다.

```yaml
reusable_workflows:
  - name: my-reusable-workflow.yml
    target_url: https://github.com/octo-org/octo-repo
    ref: main
```

이 파일을 사용해 재사용 가능한 워크플로나 복합 액션을 추가할 리포지토리와 참조를 지정할 수 있습니다. 그런 다음 `--config-file-path` 인수를 사용해 GitHub Actions Importer에 `config.yml` 파일을 제공할 수 있습니다. 예를 들어 `migrate` 명령을 실행할 때 이 파일을 사용해 구성 파일에 정의된 고유한 각 리포지토리에 대해 풀 리퀘스트를 열 수 있습니다.

```shell
gh actions-importer migrate gitlab --project my-project-name --output-dir output/ --config-file-path config.yml --target-url https://github.com/my-org/my-repo
```

### GitLab 파이프라인에 지원되는 구문

다음 표는 GitHub Actions Importer가 현재 변환할 수 있는 프로퍼티의 유형을 보여 줍니다. GitLab 파이프라인 구문이 GitHub Actions와 어떻게 대응되는지에 대한 자세한 내용은 [GitLab CI/CD에서 GitHub Actions로 마이그레이션하기](../manual-migrations/migrate-from-gitlab-cicd.md)를 참고하세요.

| GitLab Pipelines                        | GitHub Actions                  | 상태                      |
| :-------------------------------------- | :------------------------------ | :-------------------------- |
| `after_script`                          | `jobs.<job_id>.steps`           |                   지원됨 |
| `auto_cancel_pending_pipelines`         | `concurrency`                   |                   지원됨 |
| `before_script`                         | `jobs.<job_id>.steps`           |                   지원됨 |
| `build_timeout` 또는 `timeout`            | `jobs.<job_id>.timeout-minutes` |                   지원됨 |
| `default`                               |  해당 없음                 |                   지원됨 |
| `image`                                 | `jobs.<job_id>.container`       |                   지원됨 |
| `job`                                   | `jobs.<job_id>`                 |                   지원됨 |
| `needs`                                 | `jobs.<job_id>.needs`           |                   지원됨 |
| `only_allow_merge_if_pipeline_succeeds` | `on.pull_request`               |                   지원됨 |
| `resource_group`                        | `jobs.<job_id>.concurrency`     |                   지원됨 |
| `schedule`                              | `on.schedule`                   |                   지원됨 |
| `script`                                | `jobs.<job_id>.steps`           |                   지원됨 |
| `stages`                                | `jobs`                          |                   지원됨 |
| `tags`                                  | `jobs.<job_id>.runs-on`         |                   지원됨 |
| `variables`                             | `env`, `jobs.<job_id>.env`      |                   지원됨 |
| 새 커밋에 대해 파이프라인 실행           | `on.push`                       |                   지원됨 |
| 수동으로 파이프라인 실행                  | `on.workflow_dispatch`          |                   지원됨 |
| `environment`                           | `jobs.<job_id>.environment`     |         부분적으로 지원됨 |
| `include`                               | `include` 문에서 참조된 파일은 변환되기 전에 단일 작업 그래프로 병합됩니다. |         부분적으로 지원됨 |
| `only` 또는 `except`                      | `jobs.<job_id>.if`              |         부분적으로 지원됨 |
| `parallel`                              | `jobs.<job_id>.strategy`        |         부분적으로 지원됨 |
| `rules`                                 | `jobs.<job_id>.if`              |         부분적으로 지원됨 |
| `services`                              | `jobs.<job_id>.services`        |         부분적으로 지원됨 |
| `workflow`                              | `if`                            |         부분적으로 지원됨 |

지원되는 GitLab 구성에 대한 자세한 내용은 [`github/gh-actions-importer` 리포지토리](https://github.com/github/gh-actions-importer/blob/main/docs/gitlab/index.md)를 참고하세요.

### 환경 변수 구문

GitHub Actions Importer는 아래 표의 매핑을 사용해 기본 GitLab 환경 변수를 GitHub Actions에서 가장 가까운 값으로 변환합니다.

| GitLab                                     | GitHub Actions                                                                        |
| :-------------------------------------------- | :------------------------------------------------------------------------------------ |
| `CI_API_V4_URL`                               | `${{ github.api_url }}`                                                               |
| `CI_BUILDS_DIR`                               | `${{ github.workspace }}`                                                        |
| `CI_COMMIT_BRANCH`                            | `${{ github.ref }}`                                                                |
| `CI_COMMIT_REF_NAME`                          | `${{ github.ref }}`                                                                  |
| `CI_COMMIT_REF_SLUG`                          | `${{ github.ref }}`                                                                  |
| `CI_COMMIT_SHA`                               | `${{ github.sha }}`                                                                 |
| `CI_COMMIT_SHORT_SHA`                         | `${{ github.sha }}`                                                                 |
| `CI_COMMIT_TAG`                               | `${{ github.ref }}`                                                                 |
| `CI_JOB_ID`                                   | `${{ github.job }}`                                                                 |
| `CI_JOB_MANUAL`                               | `${{ github.event_name == 'workflow_dispatch' }}`                                   |
| `CI_JOB_NAME`                                 | `${{ github.job }}`                                                                 |
| `CI_JOB_STATUS`                               | `${{ job.status }}`                                                                   |
| `CI_JOB_URL`                                  | `${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }}` |
| `CI_JOB_TOKEN`                                | `${{ github.token }}`                                                                 |
| `CI_NODE_INDEX`                               | `${{ strategy.job-index }}`                                                           |
| `CI_NODE_TOTAL`                               | `${{ strategy.job-total }}`                                                           |
| `CI_PIPELINE_ID`                              | `${{ github.repository}}/${{ github.workflow }}`                                      |
| `CI_PIPELINE_IID`                             | `${{ github.workflow }}`                                                              |
| `CI_PIPELINE_SOURCE`                          | `${{ github.event_name }}`                                                            |
| `CI_PIPELINE_TRIGGERED`                       | `${{ github.actions }}`                                                               |
| `CI_PIPELINE_URL`                             | `${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }}` |
| `CI_PROJECT_DIR`                              | `${{ github.workspace }}`                                                             |
| `CI_PROJECT_ID`                               | `${{ github.repository }}`                                                            |
| `CI_PROJECT_NAME`                             | `${{ github.event.repository.name }}`                                                 |
| `CI_PROJECT_NAMESPACE`                        | `${{ github.repository_owner }}`                                                      |
| `CI_PROJECT_PATH_SLUG`                        | `${{ github.repository }}`                                                            |
| `CI_PROJECT_PATH`                             | `${{ github.repository }}`                                                            |
| `CI_PROJECT_ROOT_NAMESPACE`                   | `${{ github.repository_owner }}`                                                      |
| `CI_PROJECT_TITLE`                            | `${{ github.event.repository.full_name }}`                                            |
| `CI_PROJECT_URL`                              | `${{ github.server_url }}/${{ github.repository }}`                                   |
| `CI_REPOSITORY_URL`                           | `${{ github.event.repository.clone_url }}`                                            |
| `CI_RUNNER_EXECUTABLE_ARCH`                   | `${{ runner.os }}`                                                                    |
| `CI_SERVER_HOST`                              | `${{ github.server_url }}`                                                            |
| `CI_SERVER_URL`                               | `${{ github.server_url }}`                                                            |
| `CI_SERVER`                                   | `${{ github.actions }}`                                                               |
| `GITLAB_CI`                                   | `${{ github.actions }}`                                                               |
| `GITLAB_USER_EMAIL`                           | `${{ github.actor }}`                                                                 |
| `GITLAB_USER_ID`                              | `${{ github.actor }}`                                                                 |
| `GITLAB_USER_LOGIN`                           | `${{ github.actor }}`                                                                 |
| `GITLAB_USER_NAME`                            | `${{ github.actor }}`                                                                 |
| `TRIGGER_PAYLOAD`                             | `${{ github.event_path }}`                                                            |
| `CI_MERGE_REQUEST_ASSIGNEES`                  | `${{ github.event.pull_request.assignees }}`                                          |
| `CI_MERGE_REQUEST_ID`                         | `${{ github.event.pull_request.number }}`                                             |
| `CI_MERGE_REQUEST_IID`                        | `${{ github.event.pull_request.number }}`                                             |
| `CI_MERGE_REQUEST_LABELS`                     | `${{ github.event.pull_request.labels }}`                                             |
| `CI_MERGE_REQUEST_MILESTONE`                  | `${{ github.event.pull_request.milestone }}`                                          |
| `CI_MERGE_REQUEST_PROJECT_ID`                 | `${{ github.repository }}`                                                            |
| `CI_MERGE_REQUEST_PROJECT_PATH`               | `${{ github.repository }}`                                                            |
| `CI_MERGE_REQUEST_PROJECT_URL`                | `${{ github.server_url }}/${{ github.repository }}`                                   |
| `CI_MERGE_REQUEST_REF_PATH`                   | `${{ github.ref }}`                                                                   |
| `CI_MERGE_REQUEST_SOURCE_BRANCH_NAME`         | `${{ github.event.pull_request.head.ref }}`                                           |
| `CI_MERGE_REQUEST_SOURCE_BRANCH_SHA`          | `${{ github.event.pull_request.head.sha}}`                                            |
| `CI_MERGE_REQUEST_SOURCE_PROJECT_ID`          | `${{ github.event.pull_request.head.repo.full_name }}`                                |
| `CI_MERGE_REQUEST_SOURCE_PROJECT_PATH`        | `${{ github.event.pull_request.head.repo.full_name }}`                                |
| `CI_MERGE_REQUEST_SOURCE_PROJECT_URL`         | `${{ github.event.pull_request.head.repo.url }}`                                      |
| `CI_MERGE_REQUEST_TARGET_BRANCH_NAME`         | `${{ github.event.pull_request.base.ref }}`                                           |
| `CI_MERGE_REQUEST_TARGET_BRANCH_SHA`          | `${{ github.event.pull_request.base.sha }}`                                           |
| `CI_MERGE_REQUEST_TITLE`                      | `${{ github.event.pull_request.title }}`                                              |
| `CI_EXTERNAL_PULL_REQUEST_IID`                | `${{ github.event.pull_request.number }}`                                             |
| `CI_EXTERNAL_PULL_REQUEST_SOURCE_REPOSITORY`  | `${{ github.event.pull_request.head.repo.full_name }}`                                |
| `CI_EXTERNAL_PULL_REQUEST_TARGET_REPOSITORY`  | `${{ github.event.pull_request.base.repo.full_name }}`                                |
| `CI_EXTERNAL_PULL_REQUEST_SOURCE_BRANCH_NAME` | `${{ github.event.pull_request.head.ref }}`                                           |
| `CI_EXTERNAL_PULL_REQUEST_SOURCE_BRANCH_SHA`  | `${{ github.event.pull_request.head.sha }}`                                           |
| `CI_EXTERNAL_PULL_REQUEST_TARGET_BRANCH_NAME` | `${{ github.event.pull_request.base.ref }}`                                           |
| `CI_EXTERNAL_PULL_REQUEST_TARGET_BRANCH_SHA`  | `${{ github.event.pull_request.base.sha }}`                                           |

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
