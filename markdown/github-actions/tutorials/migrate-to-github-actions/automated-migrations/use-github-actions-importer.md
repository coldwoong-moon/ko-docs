<!-- 원문: https://docs.github.com/en/actions/tutorials/migrate-to-github-actions/automated-migrations/use-github-actions-importer | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# GitHub Actions Importer를 사용한 마이그레이션 자동화

GitHub Actions Importer를 사용해 GitHub Actions로의 마이그레이션을 계획하고 자동화하세요.

## GitHub Actions Importer 정보

GitHub Actions Importer를 사용해 지원되는 CI/CD 파이프라인을 GitHub Actions로 마이그레이션하는 작업을 계획하고 자동으로 수행할 수 있습니다.

GitHub Actions Importer는 Docker 컨테이너로 배포되며 [GitHub CLI](https://cli.github.com) 확장을 사용해 컨테이너와 상호 작용합니다.

GitHub Actions Importer로 변환한 모든 워크플로는 프로덕션 워크로드로 사용하기 전에 정확한지 검사해야 합니다. 목표는 모든 워크플로에 대해 80%의 변환율을 달성하는 것이지만, 실제 변환율은 변환되는 각 파이프라인의 구성에 따라 달라집니다.

## 지원되는 CI 플랫폼

GitHub Actions Importer를 사용해 다음 플랫폼에서 마이그레이션할 수 있습니다.

- Azure DevOps
- Bamboo
- Bitbucket Pipelines
- CircleCI
- GitLab(클라우드 및 자체 호스팅 모두)
- Jenkins
- Travis CI

## 사전 요구 사항

GitHub Actions Importer에는 다음 요구 사항이 있습니다.

- Linux 기반 컨테이너를 실행하고 필요한 도구를 설치할 수 있는 환경.

    - Docker가 [설치](https://docs.docker.com/get-docker/)되어 실행 중이어야 합니다.
    - [GitHub CLI](https://cli.github.com)가 설치되어 있어야 합니다.

    !!! note "Note"

        GitHub Actions Importer 컨테이너와 CLI를 CI 플랫폼과 같은 서버에 설치할 필요는 없습니다.

### GitHub Actions Importer CLI 확장 설치하기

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

### GitHub Actions Importer CLI 업데이트하기

최신 버전의 GitHub Actions Importer를 실행하고 있는지 확인하려면 `update` 명령을 정기적으로 실행해야 합니다.

```bash
gh actions-importer update
```

### 명령줄에서 인증하기

GitHub Actions Importer가 GitHub 및 현재 CI 서버와 통신할 수 있게 하는 자격 증명을 구성해야 합니다. 환경 변수나 `.env.local` 파일을 사용해 이러한 자격 증명을 구성할 수 있습니다. 환경 변수는 다음 명령을 실행해 대화형 프롬프트에서 구성할 수 있습니다.

```bash
gh actions-importer configure
```

## GitHub Actions Importer CLI 사용하기

`audit`, `forecast`, `dry-run`, `migrate` 등 `gh actions-importer`의 하위 명령을 사용해 GitHub Actions로의 마이그레이션을 시작하세요.

### 기존 CI 파이프라인 감사하기

`audit` 하위 명령을 사용하면 현재 CI/CD 사용 현황을 분석해 CI/CD 마이그레이션을 계획할 수 있습니다. 이 분석을 사용해 GitHub Actions로 마이그레이션하기 위한 일정을 계획할 수 있습니다.

감사를 실행하려면 다음 명령을 사용해 사용할 수 있는 옵션을 확인하세요.

```bash
$ gh actions-importer audit -h
Description:
  Plan your CI/CD migration by analyzing your current CI/CD footprint.

[...]

Commands:
  azure-devops  An audit will output a list of data used in an Azure DevOps instance.
  bamboo        An audit will output a list of data used in a Bamboo instance.
  circle-ci     An audit will output a list of data used in a CircleCI instance.
  gitlab        An audit will output a list of data used in a GitLab instance.
  jenkins       An audit will output a list of data used in a Jenkins instance.
  travis-ci     An audit will output a list of data used in a Travis CI instance.
```

### 사용량 예측하기

`forecast` 하위 명령은 과거 파이프라인 사용량을 검토해 GitHub Actions 사용량 예측을 만듭니다.

예측을 실행하려면 다음 명령을 사용해 사용할 수 있는 옵션을 확인하세요.

```bash
$ gh actions-importer forecast -h
Description:
  Forecasts GitHub Actions usage from historical pipeline utilization.

[...]

Commands:
  azure-devops  Forecasts GitHub Actions usage from historical Azure DevOps pipeline utilization.
  bamboo        Forecasts GitHub Actions usage from historical Bamboo pipeline utilization.
  jenkins       Forecasts GitHub Actions usage from historical Jenkins pipeline utilization.
  gitlab        Forecasts GitHub Actions usage from historical GitLab pipeline utilization.
  circle-ci     Forecasts GitHub Actions usage from historical CircleCI pipeline utilization.
  travis-ci     Forecasts GitHub Actions usage from historical Travis CI pipeline utilization.
  github        Forecasts GitHub Actions usage from historical GitHub pipeline utilization.
```

### 마이그레이션 프로세스 테스트하기

`dry-run` 하위 명령을 사용하면 파이프라인을 이에 상응하는 GitHub Actions 워크플로로 변환한 다음 로컬 파일 시스템에 워크플로를 쓸 수 있습니다.

모의 실행을 수행하려면 다음 명령을 사용해 사용할 수 있는 옵션을 확인하세요.

```bash
$ gh actions-importer dry-run -h
Description:
  Convert a pipeline to a GitHub Actions workflow and output its yaml file.

[...]

Commands:
  azure-devops  Convert an Azure DevOps pipeline to a GitHub Actions workflow and output its yaml file.
  bamboo        Convert a Bamboo pipeline to GitHub Actions workflows and output its yaml file.
  circle-ci     Convert a CircleCI pipeline to GitHub Actions workflows and output the yaml file(s).
  gitlab        Convert a GitLab pipeline to a GitHub Actions workflow and output the yaml file.
  jenkins       Convert a Jenkins job to a GitHub Actions workflow and output its yaml file.
  travis-ci     Convert a Travis CI pipeline to a GitHub Actions workflow and output its yaml file.
```

### 파이프라인을 GitHub Actions로 마이그레이션하기

`migrate` 하위 명령을 사용하면 파이프라인을 이에 상응하는 GitHub Actions 워크플로로 변환한 다음 해당 내용으로 풀 리퀘스트를 만들 수 있습니다.

마이그레이션을 실행하려면 다음 명령을 사용해 사용할 수 있는 옵션을 확인하세요.

```bash
$ gh actions-importer migrate -h
Description:
  Convert a pipeline to a GitHub Actions workflow and open a pull request with the changes.

[...]

Commands:
  azure-devops  Convert an Azure DevOps pipeline to a GitHub Actions workflow and open a pull request with the changes.
  bamboo        Convert a Bamboo pipeline to GitHub Actions workflows and open a pull request with the changes.
  circle-ci     Convert a CircleCI pipeline to GitHub Actions workflows and open a pull request with the changes.
  gitlab        Convert a GitLab pipeline to a GitHub Actions workflow and open a pull request with the changes.
  jenkins       Convert a Jenkins job to a GitHub Actions workflow and open a pull request with the changes.
  travis-ci     Convert a Travis CI pipeline to a GitHub Actions workflow and open a pull request with the changes.
```

## IssueOps를 사용해 셀프서비스 마이그레이션 수행하기

GitHub Actions와 GitHub Issues를 사용해 GitHub Actions Importer의 CLI 명령을 실행할 수 있습니다. 이를 통해 로컬 머신에 소프트웨어를 설치하지 않고도 CI/CD 워크플로를 마이그레이션할 수 있습니다. 이 접근 방식은 GitHub Actions로의 셀프서비스 마이그레이션을 지원하려는 조직에 특히 유용합니다. IssueOps가 구성되면 사용자는 관련 템플릿으로 이슈를 열어 파이프라인을 GitHub Actions로 마이그레이션할 수 있습니다.

IssueOps로 셀프서비스 마이그레이션을 설정하는 방법에 대한 자세한 내용은 [`actions/importer-issue-ops`](https://github.com/actions/importer-issue-ops) 템플릿 리포지토리를 참고하세요.

## GitHub Actions Importer 실습 리포지토리 사용하기

GitHub Actions Importer 실습 리포지토리에는 GitHub Actions Importer를 사용하는 방법과 GitHub Actions로의 마이그레이션에 접근하는 방법을 가르쳐 주는 플랫폼별 학습 경로가 포함되어 있습니다. 이 리포지토리를 사용해 GitHub Actions Importer로 GitHub Actions로의 마이그레이션을 계획, 예측, 자동화하는 방법을 배울 수 있습니다.

자세한 내용은 [GitHub Actions Importer 실습 리포지토리](https://github.com/actions/importer-labs/tree/main#readme)를 참고하세요.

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
