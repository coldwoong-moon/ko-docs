<!-- 원문: https://docs.github.com/en/actions/tutorials/migrate-to-github-actions/manual-migrations/migrate-from-gitlab-cicd | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# GitLab CI/CD에서 GitHub Actions로 마이그레이션하기

GitHub Actions와 GitLab CI/CD는 구성에 여러 유사점이 있으므로 GitHub Actions로의 마이그레이션이 비교적 간단합니다.

## 소개

GitLab CI/CD와 GitHub Actions를 사용하면 모두 코드를 자동으로 빌드, 테스트, 게시, 릴리스, 배포하는 워크플로를 만들 수 있습니다. GitLab CI/CD와 GitHub Actions는 워크플로 구성에 몇 가지 유사점이 있습니다.

- 워크플로 구성 파일은 YAML로 작성되며 코드의 리포지토리에 저장됩니다.
- 워크플로에는 하나 이상의 작업이 포함됩니다.
- 작업에는 하나 이상의 단계나 개별 명령이 포함됩니다.
- 작업은 관리형 머신이나 자체 호스팅 머신에서 실행할 수 있습니다.

몇 가지 차이점이 있으며, 이 가이드에서는 워크플로를 GitHub Actions로 마이그레이션할 수 있도록 중요한 차이점을 보여 줍니다.

## 작업

GitLab CI/CD의 작업은 GitHub Actions의 작업과 매우 비슷합니다. 두 시스템 모두에서 작업에는 다음과 같은 특징이 있습니다.

- 작업에는 순차적으로 실행되는 일련의 단계나 스크립트가 포함됩니다.
- 작업은 별도의 머신이나 별도의 컨테이너에서 실행할 수 있습니다.
- 작업은 기본적으로 병렬로 실행되지만 순차적으로 실행되도록 구성할 수 있습니다.

작업에서 스크립트나 셸 명령을 실행할 수 있습니다. GitLab CI/CD에서는 `script` 키를 사용해 스크립트 단계를 지정합니다. GitHub Actions에서는 모든 스크립트를 `run` 키를 사용해 지정합니다.

다음은 각 시스템의 구문 예입니다.

### 작업에 대한 GitLab CI/CD 구문

```yaml
job1:
  variables:
    GIT_CHECKOUT: "true"
  script:
    - echo "Run your script here"
```

### 작업에 대한 GitHub Actions 구문

```yaml
jobs:
  job1:
    steps:
      - uses: actions/checkout@v6
      - run: echo "Run your script here"
```

## 러너

러너는 작업이 실행되는 머신입니다. GitLab CI/CD와 GitHub Actions는 모두 관리형 및 자체 호스팅 러너를 제공합니다. GitLab CI/CD에서는 `tags`를 사용해 서로 다른 플랫폼에서 작업을 실행하는 반면, GitHub Actions에서는 `runs-on` 키를 사용합니다.

다음은 각 시스템의 구문 예입니다.

### 러너에 대한 GitLab CI/CD 구문

```yaml
windows_job:
  tags:
    - windows
  script:
    - echo Hello, %USERNAME%!

linux_job:
  tags:
    - linux
  script:
    - echo "Hello, $USER!"
```

### 러너에 대한 GitHub Actions 구문

```yaml
windows_job:
  runs-on: windows-latest
  steps:
    - run: echo Hello, %USERNAME%!

linux_job:
  runs-on: ubuntu-latest
  steps:
    - run: echo "Hello, $USER!"
```

자세한 내용은 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idruns-on)을 참고하세요.

## Docker 이미지

GitLab CI/CD와 GitHub Actions는 모두 Docker 이미지에서 작업을 실행하는 것을 지원합니다. GitLab CI/CD에서는 `image` 키로 Docker 이미지를 정의하는 반면, GitHub Actions에서는 `container` 키로 정의합니다.

다음은 각 시스템의 구문 예입니다.

### Docker 이미지에 대한 GitLab CI/CD 구문

```yaml
my_job:
  image: node:20-bookworm-slim
```

### Docker 이미지에 대한 GitHub Actions 구문

```yaml
jobs:
  my_job:
    container: node:20-bookworm-slim
```

자세한 내용은 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idcontainer)을 참고하세요.

## 조건 및 표현식 구문

GitLab CI/CD는 `rules`를 사용해 특정 조건에서 작업을 실행할지 결정합니다. GitHub Actions는 `if` 키워드를 사용해 조건이 충족되지 않으면 작업이 실행되지 않게 합니다.

다음은 각 시스템의 구문 예입니다.

### 조건 및 표현식에 대한 GitLab CI/CD 구문

```yaml
deploy_prod:
  stage: deploy
  script:
    - echo "Deploy to production server"
  rules:
    - if: '$CI_COMMIT_BRANCH == "master"'
```

### 조건 및 표현식에 대한 GitHub Actions 구문

```yaml
jobs:
  deploy_prod:
    if: contains( github.ref, 'master')
    runs-on: ubuntu-latest
    steps:
      - run: echo "Deploy to production server"
```

자세한 내용은 [워크플로와 액션에서 표현식 평가하기](../../../reference/workflows-and-actions/expressions.md)를 참고하세요.

## 작업 간의 종속성

GitLab CI/CD와 GitHub Actions를 사용하면 모두 작업의 종속성을 설정할 수 있습니다. 두 시스템 모두에서 작업은 기본적으로 병렬로 실행되지만, GitHub Actions에서는 `needs` 키로 작업 종속성을 명시적으로 지정할 수 있습니다. GitLab CI/CD에는 `stages`라는 개념도 있습니다. 스테이지의 작업은 동시에 실행되지만 다음 스테이지는 이전 스테이지의 모든 작업이 완료되었을 때 시작됩니다. GitHub Actions에서는 `needs` 키로 이 시나리오를 재현할 수 있습니다.

다음은 각 시스템의 구문 예입니다. 워크플로는 `build_a`와 `build_b`라는 두 작업을 병렬로 실행하며 시작하고, 이 작업들이 완료되면 `test_ab`라는 다른 작업이 실행됩니다. 마지막으로 `test_ab`가 완료되면 `deploy_ab` 작업이 실행됩니다.

### 작업 간의 종속성에 대한 GitLab CI/CD 구문

```yaml
stages:
  - build
  - test
  - deploy

build_a:
  stage: build
  script:
    - echo "This job will run first."

build_b:
  stage: build
  script:
    - echo "This job will run first, in parallel with build_a."

test_ab:
  stage: test
  script:
    - echo "This job will run after build_a and build_b have finished."

deploy_ab:
  stage: deploy
  script:
    - echo "This job will run after test_ab is complete"
```

### 작업 간의 종속성에 대한 GitHub Actions 구문

```yaml
jobs:
  build_a:
    runs-on: ubuntu-latest
    steps:
      - run: echo "This job will be run first."

  build_b:
    runs-on: ubuntu-latest
    steps:
      - run: echo "This job will be run first, in parallel with build_a"

  test_ab:
    runs-on: ubuntu-latest
    needs: [build_a,build_b]
    steps:
      - run: echo "This job will run after build_a and build_b have finished"

  deploy_ab:
    runs-on: ubuntu-latest
    needs: [test_ab]
    steps:
      - run: echo "This job will run after test_ab is complete"
```

자세한 내용은 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idneeds)을 참고하세요.

## 워크플로 예약하기

GitLab CI/CD와 GitHub Actions를 사용하면 모두 특정 간격으로 워크플로를 실행할 수 있습니다. GitLab CI/CD에서는 UI로 파이프라인 일정을 구성하는 반면, GitHub Actions에서는 "on" 키를 사용해 예약된 간격으로 워크플로를 트리거할 수 있습니다.

자세한 내용은 [워크플로를 트리거하는 이벤트](../../../reference/workflows-and-actions/events-that-trigger-workflows.md#schedule)를 참고하세요.

## 변수 및 시크릿

GitLab CI/CD와 GitHub Actions는 파이프라인 또는 워크플로 구성 파일에서 변수를 설정하고 GitLab 또는 GitHub UI를 사용해 시크릿을 만드는 것을 지원합니다.

자세한 내용은 [변수에 정보 저장하기](../../../how-tos/write-workflows/choose-what-workflows-do/use-variables.md)와 [시크릿](../../../concepts/security/secrets.md)을 참고하세요.

## 캐싱

GitLab CI/CD와 GitHub Actions는 구성 파일에서 워크플로 파일을 수동으로 캐시하는 방법을 제공합니다.

다음은 각 시스템의 구문 예입니다.

### 캐싱에 대한 GitLab CI/CD 구문

```yaml
image: node:latest

cache:
  key: $CI_COMMIT_REF_SLUG
  paths:
    - .npm/

before_script:
  - npm ci --cache .npm --prefer-offline

test_async:
  script:
    - node ./specs/start.js ./specs/async.spec.js
```

### 캐싱에 대한 GitHub Actions 구문

```yaml
jobs:
  test_async:
    runs-on: ubuntu-latest
    steps:
    - name: Cache node modules
      uses: actions/cache@v4
      with:
        path: ~/.npm
        key: v1-npm-deps-${{ hashFiles('**/package-lock.json') }}
        restore-keys: v1-npm-deps-
```

## 아티팩트

GitLab CI/CD와 GitHub Actions는 모두 작업에서 만든 파일과 디렉터리를 아티팩트로 업로드할 수 있습니다. GitHub Actions에서는 아티팩트를 사용해 여러 작업에 걸쳐 데이터를 유지할 수 있습니다.

다음은 각 시스템의 구문 예입니다.

### 아티팩트에 대한 GitLab CI/CD 구문

```yaml
script:
artifacts:
  paths:
    - math-homework.txt
```

### 아티팩트에 대한 GitHub Actions 구문

```yaml
- name: Upload math result for job 1
  uses: actions/upload-artifact@v4
  with:
    name: homework
    path: math-homework.txt
```

자세한 내용은 [워크플로 아티팩트로 데이터 저장하고 공유하기](../../store-and-share-data.md)를 참고하세요.

## 데이터베이스 및 서비스 컨테이너

두 시스템 모두 데이터베이스, 캐싱 또는 기타 종속성을 위한 추가 컨테이너를 포함할 수 있습니다.

GitLab CI/CD에서는 `image` 키로 작업의 컨테이너를 지정하는 반면, GitHub Actions는 `container` 키를 사용합니다. 두 시스템 모두에서 추가 서비스 컨테이너는 `services` 키로 지정합니다.

다음은 각 시스템의 구문 예입니다.

### 데이터베이스 및 서비스 컨테이너에 대한 GitLab CI/CD 구문

```yaml
container-job:
  variables:
    POSTGRES_PASSWORD: postgres
    # The hostname used to communicate with the
    # PostgreSQL service container
    POSTGRES_HOST: postgres
    # The default PostgreSQL port
    POSTGRES_PORT: 5432
  image: node:20-bookworm-slim
  services:
    - postgres
  script:
    # Performs a clean installation of all dependencies
    # in the `package.json` file
    - npm ci
    # Runs a script that creates a PostgreSQL client,
    # populates the client with data, and retrieves data
    - node client.js
  tags:
    - docker
```

### 데이터베이스 및 서비스 컨테이너에 대한 GitHub Actions 구문

```yaml
jobs:
  container-job:
    runs-on: ubuntu-latest
    container: node:20-bookworm-slim

    services:
      postgres:
        image: postgres
        env:
          POSTGRES_PASSWORD: postgres

    steps:
      - name: Check out repository code
        uses: actions/checkout@v6

      # Performs a clean installation of all dependencies
      # in the `package.json` file
      - name: Install dependencies
        run: npm ci

      - name: Connect to PostgreSQL
        # Runs a script that creates a PostgreSQL client,
        # populates the client with data, and retrieves data
        run: node client.js
        env:
          # The hostname used to communicate with the
          # PostgreSQL service container
          POSTGRES_HOST: postgres
          # The default PostgreSQL port
          POSTGRES_PORT: 5432
```

자세한 내용은 [Docker 서비스 컨테이너와 통신하기](../../use-containerized-services/use-docker-service-containers.md)를 참고하세요.
