<!-- 원문: https://docs.github.com/en/actions/tutorials/migrate-to-github-actions/manual-migrations/migrate-from-travis-ci | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Travis CI에서 GitHub Actions로 마이그레이션하기

GitHub Actions와 Travis CI는 여러 유사점이 있어 GitHub Actions로 비교적 간단하게 마이그레이션할 수 있습니다.

## 소개

이 가이드는 Travis CI에서 GitHub Actions로 마이그레이션하는 데 도움을 줍니다. 두 시스템의 개념과 구문을 비교하고, 유사점을 설명하며, 일반적인 태스크에 대한 서로 다른 접근 방식을 보여 줍니다.

## 시작하기 전에

GitHub Actions로 마이그레이션을 시작하기 전에 작동 방식을 익혀 두면 유용합니다.

- GitHub Actions 작업을 보여 주는 간단한 예는 [GitHub Actions 빠른 시작](../../../get-started/quickstart.md)을 참고하세요.
- 필수적인 GitHub Actions 개념을 알아보려면 [워크플로 아티팩트로 데이터 저장하고 공유하기](../../store-and-share-data.md#passing-data-between-jobs-in-a-workflow)를 참고하세요.

## 작업 실행 비교

CI 태스크가 실행되는 시점을 제어할 수 있도록 GitHub Actions *워크플로*는 기본적으로 병렬로 실행되는 *작업*을 사용합니다. 각 작업에는 정의한 순서대로 실행되는 *단계*가 포함됩니다. 작업에 대한 설정 및 정리 작업을 실행해야 하는 경우 각 작업에 이를 수행하는 단계를 정의할 수 있습니다.

## 주요 유사점

GitHub Actions와 Travis CI에는 특정 유사점이 있으며, 이를 미리 이해하면 마이그레이션 프로세스를 원활하게 진행하는 데 도움이 될 수 있습니다.

### YAML 구문 사용하기

Travis CI와 GitHub Actions는 모두 YAML을 사용해 작업과 워크플로를 만들며, 이러한 파일은 코드의 리포지토리에 저장됩니다. GitHub Actions가 YAML을 사용하는 방식에 대한 자세한 내용은 [예제 워크플로 만들기](../../create-an-example-workflow.md)를 참고하세요.

### 사용자 지정 변수

Travis CI를 사용하면 변수를 설정하고 스테이지 간에 공유할 수 있습니다. 마찬가지로 GitHub Actions를 사용하면 워크플로의 변수를 정의할 수 있습니다. 자세한 내용은 [변수에 정보 저장하기](../../../how-tos/write-workflows/choose-what-workflows-do/use-variables.md)를 참고하세요.

### 기본 변수

Travis CI와 GitHub Actions에는 모두 YAML 파일에서 사용할 수 있는 기본 환경 변수가 포함되어 있습니다. GitHub Actions의 경우 [변수 레퍼런스](../../../reference/workflows-and-actions/variables.md#default-environment-variables)에 나열된 기본 환경 변수를 볼 수 있습니다.

### 병렬 작업 처리

Travis CI는 `stages`를 사용해 작업을 병렬로 실행할 수 있습니다. 마찬가지로 GitHub Actions는 `jobs`를 병렬로 실행합니다. 자세한 내용은 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idneeds)을 참고하세요.

### 상태 배지

Travis CI와 GitHub Actions는 모두 빌드의 통과 또는 실패 여부를 나타낼 수 있는 상태 배지를 지원합니다.
자세한 내용은 [워크플로 상태 배지 추가하기](../../../how-tos/monitor-workflows/add-a-status-badge.md)를 참고하세요.

### 매트릭스 사용하기

Travis CI와 GitHub Actions는 모두 매트릭스를 지원하므로 운영 체제와 소프트웨어 패키지의 조합을 사용해 테스트를 수행할 수 있습니다. 자세한 내용은 [워크플로에서 작업의 변형 실행하기](../../../how-tos/write-workflows/choose-what-workflows-do/run-job-variations.md)를 참고하세요.

다음은 각 시스템의 구문을 비교하는 예입니다.

#### 매트릭스에 대한 Travis CI 구문

```yaml
matrix:
  include:
    - rvm: '2.5'
    - rvm: '2.6.3'
```

#### 매트릭스에 대한 GitHub Actions 구문

```yaml
jobs:
  build:
    strategy:
      matrix:
        ruby: ['2.5', '2.6.3']
```

### 특정 브랜치를 대상으로 지정하기

Travis CI와 GitHub Actions를 사용하면 모두 CI의 대상을 특정 브랜치로 지정할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#onpushbranchestagsbranches-ignoretags-ignore)을 참고하세요.

다음은 각 시스템의 구문 예입니다.

#### 특정 브랜치를 대상으로 지정하는 Travis CI 구문

```yaml
branches:
  only:
    - main
    - 'mona/octocat'
```

#### 특정 브랜치를 대상으로 지정하는 GitHub Actions 구문

```yaml
on:
  push:
    branches:
      - main
      - 'mona/octocat'
```

### 하위 모듈 체크아웃하기

Travis CI와 GitHub Actions를 사용하면 모두 리포지토리 복제본에 하위 모듈을 포함할지 제어할 수 있습니다.

다음은 각 시스템의 구문 예입니다.

#### 하위 모듈을 체크아웃하는 Travis CI 구문

```yaml
git:
  submodules: false
```

#### 하위 모듈을 체크아웃하는 GitHub Actions 구문

```yaml
- uses: actions/checkout@v6
  with:
    submodules: false
```

### 매트릭스에서 환경 변수 사용하기

Travis CI와 GitHub Actions는 모두 테스트 매트릭스에 사용자 지정 변수를 추가할 수 있으므로 이후 단계에서 변수를 참조할 수 있습니다.

GitHub Actions에서는 `include` 키를 사용해 매트릭스에 사용자 지정 환경 변수를 추가할 수 있습니다. 이 예에서 `node-version`에 대한 매트릭스 항목은 각각 `site`와 `datacenter` 환경 변수에 서로 다른 값을 사용하도록 구성됩니다. 그런 다음 `Echo site details` 단계는 `env: ${{ matrix.env }}`를 사용해 사용자 지정 변수를 참조합니다.

```yaml
name: Node.js CI
on: [push]
jobs:
  build:
    runs-on: ubuntu-latest
    strategy:
      matrix:
       include:
         - node-version: '14.x'
           site: "prod"
           datacenter: "site-a"
         - node-version: '16.x'
           site: "dev"
           datacenter: "site-b"
    steps:
      - name: Echo site details
        env:
          SITE: ${{ matrix.site }}
          DATACENTER: ${{ matrix.datacenter }}
        run: echo $SITE $DATACENTER
```

## GitHub Actions의 주요 기능

Travis CI에서 마이그레이션할 때는 GitHub Actions의 다음 주요 기능을 고려하세요.

### 시크릿 저장하기

GitHub Actions를 사용하면 시크릿을 저장하고 작업에서 참조할 수 있습니다. GitHub Actions 조직은 조직 시크릿에 접근할 수 있는 리포지토리를 제한할 수 있습니다. 배포 보호 규칙을 통해 워크플로가 환경 시크릿에 접근할 때 수동 승인을 요구할 수 있습니다. 자세한 내용은 [시크릿](../../../concepts/security/secrets.md)을 참고하세요.

### 작업 및 워크플로 간에 파일 공유하기

GitHub Actions에는 아티팩트 저장에 대한 통합 지원이 포함되어 있어 워크플로의 작업 간에 파일을 공유할 수 있습니다. 결과 파일을 저장하고 다른 워크플로와 공유할 수도 있습니다. 자세한 내용은 [GitHub Actions 이해하기](../../../get-started/understand-github-actions.md)를 참고하세요.

### 자체 러너 호스팅하기

작업에 특정 하드웨어나 소프트웨어가 필요한 경우 GitHub Actions를 사용하면 자체 러너를 호스팅하고 처리할 작업을 러너로 보낼 수 있습니다. GitHub Actions를 사용하면 정책을 사용해 이러한 러너에 접근하는 방식을 제어하고 조직 또는 리포지토리 수준에서 접근 권한을 부여할 수도 있습니다. 자세한 내용은 [자체 호스팅 러너 관리하기](../../../how-tos/manage-runners/self-hosted-runners/index.md)를 참고하세요.

### 동시 작업 및 실행 시간

GitHub Actions의 동시 작업과 워크플로 실행 시간은 GitHub 플랜에 따라 달라질 수 있습니다. 자세한 내용은 [청구와 사용량](../../../concepts/billing-and-usage.md)을 참고하세요.

### GitHub Actions에서 여러 언어 사용하기

GitHub Actions에서 여러 언어로 작업할 때는 작업에 언어 종속성을 설정하는 단계를 만들 수 있습니다. 특정 언어로 작업하는 방법에 대한 자세한 내용은 [코드 빌드와 테스트](../../build-and-test-code/index.md)를 참고하세요.

## 스크립트 실행하기

GitHub Actions는 `run` 단계를 사용해 스크립트나 셸 명령을 실행할 수 있습니다. 특정 셸을 사용하려면 스크립트의 경로를 제공할 때 `shell` 유형을 지정하면 됩니다. 자세한 내용은 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idstepsrun)을 참고하세요.

예를 들면 다음과 같습니다.

```yaml
steps:
  - name: Run build script
    run: ./.github/scripts/build.sh
    shell: bash
```

## GitHub Actions의 오류 처리

GitHub Actions로 마이그레이션할 때 알아 두어야 할 수 있는 여러 가지 오류 처리 접근 방식이 있습니다.

### 스크립트 오류 처리

GitHub Actions는 단계 중 하나가 오류 코드를 반환하면 작업을 즉시 중지합니다. 자세한 내용은 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#exit-codes-and-error-action-preference)을 참고하세요.

### 작업 오류 처리

GitHub Actions는 `if` 조건문을 사용해 특정 상황에서 작업이나 단계를 실행합니다. 예를 들어 다른 단계의 결과가 `failure()`일 때 단계를 실행할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#example-using-status-check-functions)을 참고하세요. [`continue-on-error`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idcontinue-on-error)를 사용해 작업이 실패할 때 워크플로 실행이 중지되지 않게 할 수도 있습니다.

## 조건문 및 표현식에 대한 구문 마이그레이션하기

조건식에 따라 작업을 실행하기 위해 Travis CI와 GitHub Actions는 비슷한 `if` 조건 구문을 공유합니다. GitHub Actions를 사용하면 `if` 조건문을 사용해 조건이 충족되지 않으면 작업이나 단계가 실행되지 않게 할 수 있습니다. 자세한 내용은 [워크플로와 액션에서 표현식 평가하기](../../../reference/workflows-and-actions/expressions.md)를 참고하세요.

이 예는 `if` 조건문으로 단계의 실행 여부를 제어하는 방법을 보여 줍니다.

```yaml
jobs:
  conditional:
    runs-on: ubuntu-latest
    steps:
      - run: echo "This step runs with str equals 'ABC' and num equals 123"
        if: env.str == 'ABC' && env.num == 123
```

## 페이즈를 단계로 마이그레이션하기

Travis CI는 *페이즈*(phases)를 사용해 *단계*를 실행하는 반면, GitHub Actions에는 *액션*을 실행하는 *단계*가 있습니다. [GitHub Marketplace](https://github.com/marketplace?type=actions)에서 미리 빌드된 액션을 찾거나 자신만의 액션을 만들 수 있습니다. 자세한 내용은 [자동화 재사용하기](../../../how-tos/reuse-automations/index.md)를 참고하세요.

다음은 각 시스템의 구문 예입니다.

### 페이즈 및 단계에 대한 Travis CI 구문

```yaml
language: python
python:
  - "3.7"

script:
  - python script.py
```

### 단계 및 액션에 대한 GitHub Actions 구문

```yaml
jobs:
  run_python:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/setup-python@v5
        with:
          python-version: '3.12'
          architecture: 'x64'
      - run: python script.py
```

## 종속성 캐싱하기

Travis CI와 GitHub Actions를 사용하면 나중에 재사용할 수 있도록 종속성을 수동으로 캐시할 수 있습니다.

다음 예는 각 시스템의 캐시 구문을 보여 줍니다.

### 캐싱에 대한 Travis CI 구문

```yaml
language: node_js
cache: npm
```

### 캐싱에 대한 GitHub Actions 구문

```yaml
- name: Cache node modules
  uses: actions/cache@v4
  with:
    path: ~/.npm
    key: v1-npm-deps-${{ hashFiles('**/package-lock.json') }}
    restore-keys: v1-npm-deps-
```

## 일반적인 태스크의 예

이 섹션에서는 GitHub Actions와 Travis CI가 일반적인 태스크를 수행하는 방식을 비교합니다.

### 환경 변수 구성하기

GitHub Actions 작업에서 사용자 지정 환경 변수를 만들 수 있습니다.

#### 환경 변수에 대한 Travis CI 구문

```yaml
env:
  - MAVEN_PATH="/usr/local/maven"
```

#### 환경 변수가 있는 GitHub Actions 워크플로

```yaml
jobs:
  maven-build:
    env:
      MAVEN_PATH: '/usr/local/maven'
```

### Node.js로 빌드하기

#### Node.js로 빌드하는 Travis CI

```yaml
install:
  - npm install
script:
  - npm run build
  - npm test
```

#### Node.js로 빌드하는 GitHub Actions 워크플로

```yaml
name: Node.js CI
on: [push]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - name: Use Node.js
        uses: actions/setup-node@v7
        with:
          node-version: '16.x'
      - run: npm install
      - run: npm run build
      - run: npm test
```

## 다음 단계

GitHub Actions의 주요 기능에 대해 계속 알아보려면 [워크플로 작성하기](../../../how-tos/write-workflows/index.md)를 참고하세요.
