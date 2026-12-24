<!-- 원문: https://docs.github.com/en/actions/tutorials/migrate-to-github-actions/manual-migrations/migrate-from-circleci | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# CircleCI에서 GitHub Actions로 마이그레이션하기

GitHub Actions와 CircleCI는 구성에 여러 유사점이 있으므로 GitHub Actions로의 마이그레이션이 비교적 간단합니다.

## 소개

CircleCI와 GitHub Actions를 사용하면 모두 코드를 자동으로 빌드, 테스트, 게시, 릴리스, 배포하는 워크플로를 만들 수 있습니다. CircleCI와 GitHub Actions는 워크플로 구성에 몇 가지 유사점이 있습니다.

- 워크플로 구성 파일은 YAML로 작성되며 리포지토리에 저장됩니다.
- 워크플로에는 하나 이상의 작업이 포함됩니다.
- 작업에는 하나 이상의 단계나 개별 명령이 포함됩니다.
- 단계나 태스크는 재사용하고 커뮤니티와 공유할 수 있습니다.

자세한 내용은 [GitHub Actions 이해하기](../../../get-started/understand-github-actions.md)를 참고하세요.

## 주요 차이점

CircleCI에서 마이그레이션할 때는 다음 차이점을 고려하세요.

- CircleCI의 자동 테스트 병렬 처리는 사용자가 지정한 규칙이나 과거 타이밍 정보에 따라 테스트를 자동으로 그룹화합니다. 이 기능은 GitHub Actions에 기본 제공되지 않습니다.
- 컨테이너는 사용자 매핑이 다르므로 Docker 컨테이너에서 실행되는 액션은 권한 문제에 민감합니다. *Dockerfile*에서 `USER` 명령을 사용하지 않으면 이러한 문제를 상당 부분 피할 수 있습니다. GitHub 호스팅 러너의 Docker 파일 시스템에 대한 자세한 내용은 [GitHub 호스팅 러너 레퍼런스](../../../reference/runners/github-hosted-runners.md#docker-container-filesystem)를 참고하세요.

## 워크플로 및 작업 마이그레이션하기

CircleCI는 *config.yml* 파일에 `workflows`를 정의하므로 둘 이상의 워크플로를 구성할 수 있습니다. GitHub에서는 워크플로마다 하나의 워크플로 파일이 필요하므로 `workflows`를 선언할 필요가 없습니다. *config.yml*에 구성된 각 워크플로에 대해 새 워크플로 파일을 만들어야 합니다.

CircleCI와 GitHub Actions는 모두 비슷한 구문을 사용해 구성 파일에 `jobs`를 구성합니다. CircleCI 워크플로에서 `requires`를 사용해 작업 간의 종속성을 구성하는 경우 이에 상응하는 GitHub Actions `needs` 구문을 사용할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idneeds)을 참고하세요.

## orb를 액션으로 마이그레이션하기

CircleCI와 GitHub Actions는 모두 워크플로에서 태스크를 재사용하고 공유하는 메커니즘을 제공합니다. CircleCI는 YAML로 작성된 orb라는 개념을 사용해 사람들이 워크플로에서 재사용할 수 있는 태스크를 제공합니다. GitHub Actions에는 JavaScript 파일이나 Docker 이미지로 빌드하는 액션이라는 강력하고 유연한 재사용 가능한 구성 요소가 있습니다. GitHub의 API 및 공개적으로 사용할 수 있는 타사 API와의 통합을 포함해 원하는 방식으로 리포지토리와 상호 작용하는 사용자 지정 코드를 작성해 액션을 만들 수 있습니다. 예를 들어 액션은 npm 모듈을 게시하거나, 긴급한 이슈가 만들어질 때 SMS 알림을 보내거나, 프로덕션에 사용할 준비가 된 코드를 배포할 수 있습니다. 자세한 내용은 [자동화 재사용하기](../../../how-tos/reuse-automations/index.md)를 참고하세요.

CircleCI는 YAML 앵커와 별칭을 사용해 워크플로의 일부를 재사용할 수 있습니다. GitHub Actions는 재사용을 위해 YAML 앵커와 별칭을 지원하며, 서로 다른 구성으로 작업을 실행하기 위한 매트릭스도 제공합니다. 매트릭스에 대한 자세한 내용은 [워크플로에서 작업의 변형 실행하기](../../../how-tos/write-workflows/choose-what-workflows-do/run-job-variations.md)를 참고하세요.

## Docker 이미지 사용하기

CircleCI와 GitHub Actions는 모두 Docker 이미지 내에서 단계를 실행하는 것을 지원합니다.

CircleCI는 일반적인 종속성이 포함된 미리 빌드된 이미지 집합을 제공합니다. 이러한 이미지는 `USER`가 `circleci`로 설정되어 있어 GitHub Actions와 권한이 충돌합니다.

GitHub Actions로 마이그레이션할 때는 CircleCI의 미리 빌드된 이미지를 더 이상 사용하지 않는 것이 좋습니다. 많은 경우 액션을 사용해 필요한 추가 종속성을 설치할 수 있습니다.

Docker 파일 시스템에 대한 자세한 내용은 [GitHub 호스팅 러너 레퍼런스](../../../reference/runners/github-hosted-runners.md#docker-container-filesystem)를 참고하세요.

GitHub 호스팅 러너 이미지에서 사용할 수 있는 도구와 패키지에 대한 자세한 내용은 [GitHub 호스팅 러너](../../../concepts/runners/github-hosted-runners.md#preinstalled-software-for-github-owned-images)를 참고하세요.

## 변수 및 시크릿 사용하기

CircleCI와 GitHub Actions는 구성 파일에서 변수를 설정하고 CircleCI 또는 GitHub UI를 사용해 시크릿을 만드는 것을 지원합니다.

자세한 내용은 [변수 레퍼런스](../../../reference/workflows-and-actions/variables.md#default-environment-variables)와 [GitHub Actions에서 시크릿 사용하기](../../../how-tos/write-workflows/choose-what-workflows-do/use-secrets.md)를 참고하세요.

## 캐싱

CircleCI와 GitHub Actions는 구성 파일에서 파일을 수동으로 캐시하는 방법을 제공합니다.

다음은 각 시스템의 구문 예입니다.

### 캐싱에 대한 CircleCI 구문

```yaml
- restore_cache:
    keys:
      - v1-npm-deps-{{ checksum "package-lock.json" }}
      - v1-npm-deps-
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

GitHub Actions에는 CircleCI의 Docker 레이어 캐싱(DLC)에 해당하는 기능이 없습니다.

## 작업 간에 데이터 유지하기

CircleCI와 GitHub Actions는 모두 작업 간에 데이터를 유지하는 메커니즘을 제공합니다.

다음은 CircleCI 및 GitHub Actions 구성 구문의 예입니다.

### 작업 간에 데이터를 유지하는 CircleCI 구문

```yaml
- persist_to_workspace:
    root: workspace
    paths:
      - math-homework.txt

...

- attach_workspace:
    at: /tmp/workspace
```

### 작업 간에 데이터를 유지하는 GitHub Actions 구문

```yaml
- name: Upload math result for job 1
  uses: actions/upload-artifact@v4
  with:
    name: homework
    path: math-homework.txt

...

- name: Download math result for job 1
  uses: actions/download-artifact@v5
  with:
    name: homework
```

자세한 내용은 [워크플로 아티팩트로 데이터 저장하고 공유하기](../../store-and-share-data.md)를 참고하세요.

## 데이터베이스 및 서비스 컨테이너 사용하기

두 시스템 모두 데이터베이스, 캐싱 또는 기타 종속성을 위한 추가 컨테이너를 포함할 수 있습니다.

CircleCI에서는 *config.yaml*에 나열된 첫 번째 이미지가 명령을 실행하는 데 사용되는 기본 이미지입니다. GitHub Actions는 명시적인 섹션을 사용합니다. 기본 컨테이너에는 `container`를 사용하고 추가 컨테이너는 `services`에 나열하세요.

다음은 CircleCI 및 GitHub Actions 구성 구문의 예입니다.

### 데이터베이스 및 서비스 컨테이너를 사용하는 CircleCI 구문

```yaml
---
version: 2.1

jobs:

  ruby-26:
    docker:
      - image: circleci/ruby:2.6.3-node-browsers-legacy
        environment:
          PGHOST: localhost
          PGUSER: administrate
          RAILS_ENV: test
      - image: postgres:10.1-alpine
        environment:
          POSTGRES_USER: administrate
          POSTGRES_DB: ruby26
          POSTGRES_PASSWORD: ""

    working_directory: ~/administrate

    steps:
      - checkout

      # Bundle install dependencies
      - run: bundle install --path vendor/bundle

      # Wait for DB
      - run: dockerize -wait tcp://localhost:5432 -timeout 1m

      # Setup the environment
      - run: cp .sample.env .env

      # Setup the database
      - run: bundle exec rake db:setup

      # Run the tests
      - run: bundle exec rake

workflows:
  version: 2
  build:
    jobs:
      - ruby-26
...

- attach_workspace:
    at: /tmp/workspace
```

### 데이터베이스 및 서비스 컨테이너를 사용하는 GitHub Actions 구문

```yaml
name: Containers

on: [push]

jobs:
  build:

    runs-on: ubuntu-latest
    container: circleci/ruby:2.6.3-node-browsers-legacy

    env:
      PGHOST: postgres
      PGUSER: administrate
      RAILS_ENV: test

    services:
      postgres:
        image: postgres:10.1-alpine
        env:
          POSTGRES_USER: administrate
          POSTGRES_DB: ruby25
          POSTGRES_PASSWORD: ""
        ports:
          - 5432:5432
        # Add a health check
        options: --health-cmd pg_isready --health-interval 10s --health-timeout 5s --health-retries 5

    steps:
      # This Docker file changes sets USER to circleci instead of using the default user, so we need to update file permissions for this image to work on GH Actions.
      # See https://docs.github.com/actions/using-github-hosted-runners/about-github-hosted-runners#docker-container-filesystem

      - name: Setup file system permissions
        run: sudo chmod -R 777 $GITHUB_WORKSPACE /github /__w/_temp
      - uses: actions/checkout@v6
      - name: Install dependencies
        run: bundle install --path vendor/bundle
      - name: Setup environment configuration
        run: cp .sample.env .env
      - name: Setup database
        run: bundle exec rake db:setup
      - name: Run tests
        run: bundle exec rake
```

자세한 내용은 [Docker 서비스 컨테이너와 통신하기](../../use-containerized-services/use-docker-service-containers.md)를 참고하세요.

## 전체 예

다음은 실제 예입니다. 왼쪽은 [thoughtbot/administrator](https://github.com/thoughtbot/administrate) 리포지토리의 실제 CircleCI *config.yml*을 보여 줍니다. 오른쪽은 이에 상응하는 GitHub Actions 워크플로를 보여 줍니다.

### CircleCI의 전체 예

```yaml
---
version: 2.1

commands:
  shared_steps:
    steps:
      - checkout

      # Restore Cached Dependencies
      - restore_cache:
          name: Restore bundle cache
          key: administrate-{{ checksum "Gemfile.lock" }}

      # Bundle install dependencies
      - run: bundle install --path vendor/bundle

      # Cache Dependencies
      - save_cache:
          name: Store bundle cache
          key: administrate-{{ checksum "Gemfile.lock" }}
          paths:
            - vendor/bundle

      # Wait for DB
      - run: dockerize -wait tcp://localhost:5432 -timeout 1m

      # Setup the environment
      - run: cp .sample.env .env

      # Setup the database
      - run: bundle exec rake db:setup

      # Run the tests
      - run: bundle exec rake

default_job: &default_job
  working_directory: ~/administrate
  steps:
    - shared_steps
    # Run the tests against multiple versions of Rails
    - run: bundle exec appraisal install
    - run: bundle exec appraisal rake

jobs:
  ruby-25:
    <<: *default_job
    docker:
      - image: circleci/ruby:2.5.0-node-browsers
        environment:
          PGHOST: localhost
          PGUSER: administrate
          RAILS_ENV: test
      - image: postgres:10.1-alpine
        environment:
          POSTGRES_USER: administrate
          POSTGRES_DB: ruby25
          POSTGRES_PASSWORD: ""

  ruby-26:
    <<: *default_job
    docker:
      - image: circleci/ruby:2.6.3-node-browsers-legacy
        environment:
          PGHOST: localhost
          PGUSER: administrate
          RAILS_ENV: test
      - image: postgres:10.1-alpine
        environment:
          POSTGRES_USER: administrate
          POSTGRES_DB: ruby26
          POSTGRES_PASSWORD: ""

workflows:
  version: 2
  multiple-rubies:
    jobs:
      - ruby-26
      - ruby-25
```

### GitHub Actions의 전체 예

```yaml
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.

# GitHub recommends pinning actions to a commit SHA.
# To get a newer version, you will need to update the SHA.
# You can also reference a tag or branch, but the action may change without warning.

name: Containers

on: [push]

jobs:
  build:

    strategy:
      matrix:
        ruby: ['2.5', '2.6.3']

    runs-on: ubuntu-latest

    env:
      PGHOST: localhost
      PGUSER: administrate
      RAILS_ENV: test

    services:
      postgres:
        image: postgres:10.1-alpine
        env:
          POSTGRES_USER: administrate
          POSTGRES_DB: ruby25
          POSTGRES_PASSWORD: ""
        ports:
          - 5432:5432
        # Add a health check
        options: --health-cmd pg_isready --health-interval 10s --health-timeout 5s --health-retries 5

    steps:
      - uses: actions/checkout@v6
      - name: Setup Ruby
        uses: eregon/use-ruby-action@ec02537da5712d66d4d50a0f33b7eb52773b5ed1
        with:
          ruby-version: ${{ matrix.ruby }}
      - name: Cache dependencies
        uses: actions/cache@v4
        with:
          path: vendor/bundle
          key: administrate-${{ matrix.image }}-${{ hashFiles('Gemfile.lock') }}
      - name: Install postgres headers
        run: |
          sudo apt-get update
          sudo apt-get install libpq-dev
      - name: Install dependencies
        run: bundle install --path vendor/bundle
      - name: Setup environment configuration
        run: cp .sample.env .env
      - name: Setup database
        run: bundle exec rake db:setup
      - name: Run tests
        run: bundle exec rake
      - name: Install appraisal
        run: bundle exec appraisal install
      - name: Run appraisal
        run: bundle exec appraisal rake
```
