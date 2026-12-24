<!-- 원문: https://docs.github.com/en/actions/tutorials/migrate-to-github-actions/manual-migrations/migrate-from-jenkins | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Jenkins에서 GitHub Actions로 마이그레이션하기

GitHub Actions와 Jenkins는 여러 유사점이 있으므로 GitHub Actions로의 마이그레이션이 비교적 간단합니다.

## 소개

Jenkins와 GitHub Actions를 사용하면 모두 코드를 자동으로 빌드, 테스트, 게시, 릴리스, 배포하는 워크플로를 만들 수 있습니다. Jenkins와 GitHub Actions는 워크플로 구성에 몇 가지 유사점이 있습니다.

- Jenkins는 GitHub Actions 워크플로 파일과 비슷한 *선언적 파이프라인*(Declarative Pipelines)을 사용해 워크플로를 만듭니다.
- Jenkins는 *스테이지*를 사용해 단계 모음을 실행하는 반면, GitHub Actions는 작업을 사용해 하나 이상의 단계나 개별 명령을 그룹화합니다.
- Jenkins와 GitHub Actions는 컨테이너 기반 빌드를 지원합니다. 자세한 내용은 [Docker 컨테이너 액션 만들기](../../use-containerized-services/create-a-docker-container-action.md)를 참고하세요.
- 단계나 태스크는 재사용하고 커뮤니티와 공유할 수 있습니다.

자세한 내용은 [GitHub Actions 이해하기](../../../get-started/understand-github-actions.md)를 참고하세요.

## 주요 차이점

- Jenkins에는 파이프라인을 만드는 두 가지 유형의 구문인 선언적 파이프라인(Declarative Pipeline)과 스크립트 방식 파이프라인(Scripted Pipeline)이 있습니다. GitHub Actions는 YAML을 사용해 워크플로와 구성 파일을 만듭니다. 자세한 내용은 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md)을 참고하세요.
- Jenkins 배포는 일반적으로 자체 호스팅되며 사용자가 자체 데이터 센터에서 서버를 유지 관리합니다. GitHub Actions는 작업을 실행하는 데 사용할 수 있는 자체 러너를 호스팅하는 동시에 자체 호스팅 러너도 지원해 하이브리드 클라우드 접근 방식을 제공합니다. 자세한 내용은 [자체 호스팅 러너](../../../concepts/runners/self-hosted-runners.md)를 참고하세요.

## 기능 비교

### 빌드 분산하기

Jenkins를 사용하면 빌드를 단일 빌드 에이전트로 보내거나 여러 에이전트에 분산할 수 있습니다. 운영 체제 유형 같은 다양한 특성에 따라 이러한 에이전트를 분류할 수도 있습니다.

마찬가지로 GitHub Actions는 GitHub 호스팅 러너나 자체 호스팅 러너로 작업을 보낼 수 있으며, 레이블을 사용해 다양한 특성에 따라 러너를 분류할 수 있습니다. 자세한 내용은 [GitHub Actions 이해하기](../../../get-started/understand-github-actions.md#runners)와 [자체 호스팅 러너](../../../concepts/runners/self-hosted-runners.md)를 참고하세요.

### 섹션을 사용해 파이프라인 구성하기

Jenkins는 선언적 파이프라인을 여러 섹션으로 나눕니다. 마찬가지로 GitHub Actions는 워크플로를 별도의 섹션으로 구성합니다. 아래 표는 Jenkins 섹션을 GitHub Actions 워크플로와 비교합니다.

| Jenkins 지시문 | GitHub Actions |
| ------------- | ------------- |
| [`agent`](https://jenkins.io/doc/book/pipeline/syntax/#agent)   | [`jobs.<job_id>.runs-on`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idruns-on) <br> [`jobs.<job_id>.container`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idcontainer) |
| [`post`](https://jenkins.io/doc/book/pipeline/syntax/#post)     | 없음  |
| [`stages`](https://jenkins.io/doc/book/pipeline/syntax/#stages) | [`jobs`](../../../reference/workflows-and-actions/workflow-syntax.md#jobs) |
| [`steps`](https://jenkins.io/doc/book/pipeline/syntax/#steps)   | [`jobs.<job_id>.steps`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idsteps) |

## 지시문 사용하기

Jenkins는 지시문을 사용해 *선언적 파이프라인*을 관리합니다. 이러한 지시문은 워크플로의 특성과 실행 방식을 정의합니다. 아래 표는 이러한 지시문이 GitHub Actions의 개념에 어떻게 매핑되는지 보여 줍니다.

| Jenkins 지시문 | GitHub Actions |
| ------------- | ------------- |
| [`environment`](https://jenkins.io/doc/book/pipeline/syntax/#environment)                  | [`jobs.<job_id>.env`](../../../reference/workflows-and-actions/workflow-syntax.md#env) <br> [`jobs.<job_id>.steps[*].env`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idstepsenv) |
| [`options`](https://jenkins.io/doc/book/pipeline/syntax/#options)                       | [`jobs.<job_id>.strategy`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idstrategy) <br> [`jobs.<job_id>.strategy.fail-fast`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idstrategyfail-fast) <br> [`jobs.<job_id>.timeout-minutes`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idtimeout-minutes) |
| [`parameters`](https://jenkins.io/doc/book/pipeline/syntax/#options)                    | [`inputs`](../../../reference/workflows-and-actions/metadata-syntax.md#inputs) <br> [`outputs`](../../../reference/workflows-and-actions/metadata-syntax.md#outputs-for-docker-container-and-javascript-actions) |
| [`triggers`](https://jenkins.io/doc/book/pipeline/syntax/#triggers)                        | [`on`](../../../reference/workflows-and-actions/workflow-syntax.md#on) <br> [`on.<event_name>.types`](../../../reference/workflows-and-actions/workflow-syntax.md#onevent_nametypes) <br> [<code>on.&lt;push&gt;.&lt;branches\|tags&gt;</code>](../../../reference/workflows-and-actions/workflow-syntax.md#onpushbranchestagsbranches-ignoretags-ignore) <br> [<code>on.&lt;pull_request&gt;.&lt;branches&gt;</code>](../../../reference/workflows-and-actions/workflow-syntax.md#onpull_requestpull_request_targetbranchesbranches-ignore) <br> [<code>on.&lt;push\|pull_request&gt;.paths</code>](../../../reference/workflows-and-actions/workflow-syntax.md#onpushpull_requestpull_request_targetpathspaths-ignore) |
| [`triggers { upstreamprojects() }`](https://jenkins.io/doc/book/pipeline/syntax/#triggers) | [`jobs.<job_id>.needs`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idneeds) |
| [Jenkins cron 구문](https://jenkins.io/doc/book/pipeline/syntax/#cron-syntax)            | [`on.schedule`](../../../reference/workflows-and-actions/workflow-syntax.md#onschedule) |
| [`stage`](https://jenkins.io/doc/book/pipeline/syntax/#stage)                              | [`jobs.<job_id>`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_id) <br> [`jobs.<job_id>.name`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idname) |
| [`tools`](https://jenkins.io/doc/book/pipeline/syntax/#tools)                              | [GitHub 호스팅 러너 사양](../../../concepts/runners/github-hosted-runners.md#preinstalled-software-for-github-owned-images) |
| [`input`](https://jenkins.io/doc/book/pipeline/syntax/#input)                              | [`inputs`](../../../reference/workflows-and-actions/metadata-syntax.md#inputs) |
| [`when`](https://jenkins.io/doc/book/pipeline/syntax/#when)                                | [`jobs.<job_id>.if`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idif) |

## 순차 스테이지 사용하기

### 병렬 작업 처리

Jenkins는 `stages`와 `steps`를 병렬로 실행할 수 있습니다. GitHub Actions는 작업을 병렬로 실행하며, 단계 수준 구문을 사용해 작업 내에서 단계를 동시에 실행할 수도 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idstepsbackground)을 참고하세요.

| Jenkins 병렬 | GitHub Actions |
| ------------- | ------------- |
| [`parallel`](https://jenkins.io/doc/book/pipeline/syntax/#parallel) | [`jobs.<job_id>.strategy.max-parallel`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idstrategymax-parallel) |

### 매트릭스

GitHub Actions와 Jenkins를 사용하면 모두 매트릭스를 사용해 다양한 시스템 조합을 정의할 수 있습니다.

| Jenkins       | GitHub Actions |
| ------------- | ------------- |
| [`axis`](https://jenkins.io/doc/book/pipeline/syntax/#matrix-axes)       | [`strategy/matrix`](../../../how-tos/write-workflows/choose-what-workflows-do/run-job-variations.md#about-matrix-strategies) <br> [`context`](../../../reference/workflows-and-actions/contexts.md) |
| [`stages`](https://jenkins.io/doc/book/pipeline/syntax/#matrix-stages)   | [`steps-context`](../../../reference/workflows-and-actions/contexts.md#steps-context) |
| [`excludes`](https://jenkins.io/doc/book/pipeline/syntax/#matrix-stages) | 없음 |

### 단계를 사용해 태스크 실행하기

Jenkins는 `steps`를 `stages`로 그룹화합니다. 이러한 각 단계는 스크립트, 함수, 명령 등이 될 수 있습니다. 마찬가지로 GitHub Actions는 `jobs`를 사용해 특정 `steps` 그룹을 실행합니다.

| Jenkins       | GitHub Actions |
| ------------- | ------------- |
| [`steps`](https://jenkins.io/doc/book/pipeline/syntax/#steps) | [`jobs.<job_id>.steps`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idsteps) |

## 일반적인 태스크의 예

### `cron`으로 파이프라인 실행 예약하기

#### `cron`을 사용하는 Jenkins 파이프라인

```yaml
pipeline {
  agent any
  triggers {
    cron('H/15 * * * 1-5')
  }
}
```

#### `cron`을 사용하는 GitHub Actions 워크플로

```yaml
on:
  schedule:
    - cron: '*/15 * * * 1-5'
```

`schedule` 이벤트와 허용되는 cron 구문에 대한 자세한 내용은 [워크플로를 트리거하는 이벤트](../../../reference/workflows-and-actions/events-that-trigger-workflows.md#schedule)를 참고하세요.

### 파이프라인에서 환경 변수 구성하기

#### 환경 변수가 있는 Jenkins 파이프라인

```yaml
pipeline {
  agent any
  environment {
    MAVEN_PATH = '/usr/local/maven'
  }
}
```

#### 환경 변수가 있는 GitHub Actions 워크플로

```yaml
jobs:
  maven-build:
    env:
      MAVEN_PATH: '/usr/local/maven'
```

### 업스트림 프로젝트에서 빌드하기

#### 업스트림 프로젝트에서 빌드하는 Jenkins 파이프라인

```yaml
pipeline {
  triggers {
    upstream(
      upstreamProjects: 'job1,job2',
      threshold: hudson.model.Result.SUCCESS
    )
  }
}
```

#### 업스트림 프로젝트에서 빌드하는 GitHub Actions 워크플로

```yaml
jobs:
  job1:
  job2:
    needs: job1
  job3:
    needs: [job1, job2]
```

### 여러 운영 체제로 빌드하기

#### 여러 운영 체제로 빌드하는 Jenkins 파이프라인

```yaml
pipeline {
  agent none
  stages {
    stage('Run Tests') {
      matrix {
        axes {
          axis {
            name: 'PLATFORM'
            values: 'macos', 'linux'
          }
        }
        agent { label "${PLATFORM}" }
        stages {
          stage('test') {
            tools { nodejs "node-20" }
            steps {
              dir("scripts/myapp") {
                sh(script: "npm install -g bats")
                sh(script: "bats tests")
              }
            }
          }
        }
      }
    }
  }
}
```

#### 여러 운영 체제로 빌드하는 GitHub Actions 워크플로

```yaml
name: demo-workflow
on:
  push:
jobs:
  test:
    runs-on: ${{ matrix.os }}
    strategy:
      fail-fast: false
      matrix:
        os: [macos-latest, ubuntu-latest]
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v7
        with:
          node-version: 20
      - run: npm install -g bats
      - run: bats tests
        working-directory: ./scripts/myapp
```
