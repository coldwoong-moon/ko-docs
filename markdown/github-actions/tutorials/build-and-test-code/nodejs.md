<!-- 원문: https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Node.js 빌드와 테스트

Node.js 프로젝트를 빌드하고 테스트하는 지속적 통합(CI) 워크플로를 만드는 방법을 알아보세요.

## 소개

이 가이드에서는 Node.js 코드를 빌드하고 테스트하는 지속적 통합(CI) 워크플로를 만드는 방법을 보여 줍니다. CI 테스트가 통과하면 코드를 배포하거나 패키지를 게시할 수 있습니다.

## 사전 요구 사항

Node.js, YAML, 워크플로 구성 옵션, 워크플로 파일을 만드는 방법을 기본적으로 이해하고 있는 것이 좋습니다. 자세한 내용은 다음을 참고하세요.

- [워크플로 작성하기](../../how-tos/write-workflows/index.md)
- [Getting started with Node.js](https://nodejs.org/learn/getting-started/introduction-to-nodejs)

## Node.js 워크플로 템플릿 사용하기

빠르게 시작하려면 리포지토리의 `.github/workflows` 디렉터리에 워크플로 템플릿을 추가하세요.

GitHub는 대부분의 Node.js 프로젝트에서 작동하는 Node.js용 워크플로 템플릿을 제공합니다. 이 가이드의 이후 섹션에서는 이 워크플로 템플릿을 사용자 지정하는 방법의 예를 제공합니다.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

    !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

1. 리포지토리에 이미 워크플로가 있으면 **New workflow**를 클릭합니다.
1. "Choose a workflow" 페이지에 권장 워크플로 템플릿 모음이 표시됩니다. "Node.js"를 검색합니다.
1. **Continuous integration**을 클릭해 워크플로 모음을 필터링합니다.
1. "Node.js" 워크플로에서 **Configure**를 클릭합니다.

1. 워크플로를 필요에 따라 편집합니다. 예를 들어 사용하려는 Node 버전을 변경합니다.
1. **Commit changes**를 클릭합니다.

    `node.js.yml` 워크플로 파일이 리포지토리의 `.github/workflows` 디렉터리에 추가됩니다.

## Node.js 버전 지정하기

Node.js 버전을 지정하는 가장 쉬운 방법은 GitHub에서 제공하는 `setup-node` 액션을 사용하는 것입니다. 자세한 내용은 [`setup-node`](https://github.com/actions/setup-node/)를 참고하세요.

`setup-node` 액션은 Node.js 버전을 입력으로 받아 러너에 해당 버전을 구성합니다. `setup-node` 액션은 각 러너의 도구 캐시에서 특정 버전의 Node.js를 찾아 필요한 바이너리를 `PATH`에 추가하며, 이는 작업의 나머지 기간 동안 유지됩니다. `setup-node` 액션은 여러 러너와 여러 Node.js 버전에서 일관된 동작을 보장하므로 GitHub Actions에서 Node.js를 사용하는 권장 방법입니다. 자체 호스팅 러너를 사용하는 경우 Node.js를 설치하고 `PATH`에 추가해야 합니다.

이 워크플로 템플릿에는 `node-version`에 나열된 Node.js 버전으로 코드를 빌드하고 테스트하는 매트릭스 전략이 포함되어 있습니다. 버전 번호의 'x'는 해당 버전에서 사용할 수 있는 최신 부 릴리스 및 패치 릴리스와 일치하는 와일드카드 문자입니다. `node-version` 배열에 지정된 각 Node.js 버전은 동일한 단계를 실행하는 작업을 만듭니다.

각 작업은 `matrix` 컨텍스트를 사용해 매트릭스 `node-version` 배열에 정의된 값에 접근할 수 있습니다. `setup-node` 액션은 이 컨텍스트를 `node-version` 입력으로 사용합니다. `setup-node` 액션은 코드를 빌드하고 테스트하기 전에 각 작업을 서로 다른 Node.js 버전으로 구성합니다. 매트릭스 전략과 컨텍스트에 대한 자세한 내용은 [GitHub Actions 워크플로 구문](../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idstrategymatrix)과 [컨텍스트 레퍼런스](../../reference/workflows-and-actions/contexts.md)를 참고하세요.

```yaml
strategy:
  matrix:
    node-version: ['18.x', '20.x']

steps:
- uses: actions/checkout@v6
- name: Use Node.js ${{ matrix.node-version }}
  uses: actions/setup-node@v7
  with:
    node-version: ${{ matrix.node-version }}
```

또는 정확한 Node.js 버전으로 빌드하고 테스트할 수 있습니다.

```yaml
strategy:
  matrix:
    node-version: ['10.17.0', '17.9.0']
```

단일 버전의 Node.js를 사용해 빌드하고 테스트할 수도 있습니다.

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
          node-version: '20.x'
      - run: npm ci
      - run: npm run build --if-present
      - run: npm test
```

Node.js 버전을 지정하지 않으면 GitHub는 환경의 기본 Node.js 버전을 사용합니다.
자세한 내용은 [GitHub 호스팅 러너](../../concepts/runners/github-hosted-runners.md#preinstalled-software-for-github-owned-images)를 참고하세요.

## 종속성 설치하기

GitHub 호스팅 러너에는 npm과 Yarn 종속성 관리자가 설치되어 있습니다. 코드를 빌드하고 테스트하기 전에 npm과 Yarn을 사용해 워크플로에서 종속성을 설치할 수 있습니다. Windows 및 Linux GitHub 호스팅 러너에는 Grunt, Gulp, Bower도 설치되어 있습니다.

종속성을 캐시해 워크플로 속도를 높일 수도 있습니다. 자세한 내용은 [종속성 캐싱 레퍼런스](../../reference/workflows-and-actions/dependency-caching.md)를 참고하세요.

### npm을 사용하는 예

이 예는 `package-lock.json` 또는 `npm-shrinkwrap.json` 파일에 있는 버전을 설치하고 잠금 파일이 업데이트되지 않게 합니다. `npm ci`를 사용하는 것이 일반적으로 `npm install`을 실행하는 것보다 빠릅니다. 자세한 내용은 [`npm ci`](https://docs.npmjs.com/cli/ci.html)와 [Introducing `npm ci` for faster, more reliable builds](https://blog.npmjs.org/post/171556855892/introducing-npm-ci-for-faster-more-reliable)를 참고하세요.

```yaml
steps:
- uses: actions/checkout@v6
- name: Use Node.js
  uses: actions/setup-node@v7
  with:
    node-version: '20.x'
- name: Install dependencies
  run: npm ci
```

`npm install`을 사용하면 `package.json` 파일에 정의된 종속성이 설치됩니다. 자세한 내용은 [`npm install`](https://docs.npmjs.com/cli/install)을 참고하세요.

```yaml
steps:
- uses: actions/checkout@v6
- name: Use Node.js
  uses: actions/setup-node@v7
  with:
    node-version: '20.x'
- name: Install dependencies
  run: npm install
```

### Yarn을 사용하는 예

이 예는 `yarn.lock` 파일에 정의된 종속성을 설치하고 `yarn.lock` 파일이 업데이트되지 않게 합니다. 자세한 내용은 [`yarn install`](https://yarnpkg.com/en/docs/cli/install)을 참고하세요.

```yaml
steps:
- uses: actions/checkout@v6
- name: Use Node.js
  uses: actions/setup-node@v7
  with:
    node-version: '20.x'
- name: Install dependencies
  run: yarn --frozen-lockfile
```

또는 `package.json` 파일에 정의된 종속성을 설치할 수 있습니다.

```yaml
steps:
- uses: actions/checkout@v6
- name: Use Node.js
  uses: actions/setup-node@v7
  with:
    node-version: '20.x'
- name: Install dependencies
  run: yarn
```

### 비공개 레지스트리를 사용하고 .npmrc 파일을 만드는 예

`setup-node` 액션을 사용해 러너에 기본 레지스트리와 스코프를 구성하는 로컬 `.npmrc` 파일을 만들 수 있습니다. `setup-node` 액션은 비공개 레지스트리에 접근하거나 노드 패키지를 게시하는 데 사용되는 인증 토큰도 입력으로 받습니다. 자세한 내용은 [`setup-node`](https://github.com/actions/setup-node/)를 참고하세요.

비공개 레지스트리에 인증하려면 npm 인증 토큰을 시크릿으로 저장해야 합니다. 예를 들어 `NPM_TOKEN`이라는 리포지토리 시크릿을 만드세요. 자세한 내용은 [GitHub Actions에서 시크릿 사용하기](../../how-tos/write-workflows/choose-what-workflows-do/use-secrets.md)를 참고하세요.

아래 예에서 시크릿 `NPM_TOKEN`은 npm 인증 토큰을 저장합니다. `setup-node` 액션은 `NODE_AUTH_TOKEN` 환경 변수에서 npm 인증 토큰을 읽도록 `.npmrc` 파일을 구성합니다. `setup-node` 액션을 사용해 `.npmrc` 파일을 만들 때는 npm 인증 토큰이 포함된 시크릿으로 `NODE_AUTH_TOKEN` 환경 변수를 설정해야 합니다.

종속성을 설치하기 전에 `setup-node` 액션을 사용해 `.npmrc` 파일을 만드세요. 이 액션에는 두 개의 입력 매개변수가 있습니다. `node-version` 매개변수는 Node.js 버전을 설정하고, `registry-url` 매개변수는 기본 레지스트리를 설정합니다. 패키지 레지스트리에서 스코프를 사용하는 경우 `scope` 매개변수를 사용해야 합니다. 자세한 내용은 [`npm-scope`](https://docs.npmjs.com/misc/scope)를 참고하세요.

```yaml
steps:
- uses: actions/checkout@v6
- name: Use Node.js
  uses: actions/setup-node@v7
  with:
    always-auth: true
    node-version: '20.x'
    registry-url: https://registry.npmjs.org
    scope: '@octocat'
- name: Install dependencies
  run: npm ci
  env:
    NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
```

위의 예는 다음 내용으로 `.npmrc` 파일을 만듭니다.

```shell
//registry.npmjs.org/:_authToken=${NODE_AUTH_TOKEN}
@octocat:registry=https://registry.npmjs.org/
always-auth=true
```

### 종속성을 캐싱하는 예

[`setup-node` 액션](https://github.com/actions/setup-node)을 사용해 종속성을 캐시하고 복원할 수 있습니다.

다음 예는 npm의 종속성을 캐시합니다.

```yaml
steps:
- uses: actions/checkout@v6
- uses: actions/setup-node@v7
  with:
    node-version: '20'
    cache: 'npm'
- run: npm install
- run: npm test
```

다음 예는 Yarn의 종속성을 캐시합니다.

```yaml
steps:
- uses: actions/checkout@v6
- uses: actions/setup-node@v7
  with:
    node-version: '20'
    cache: 'yarn'
- run: yarn
- run: yarn test
```

다음 예는 pnpm(v6.10+)의 종속성을 캐시합니다.

```yaml
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.

# NOTE: pnpm caching support requires pnpm version >= 6.10.0

steps:
- uses: actions/checkout@v6
- uses: pnpm/action-setup@0609f0983b7a228f052f81ef4c3d6510cae254ad
  with:
    version: 6.10.0
- uses: actions/setup-node@v7
  with:
    node-version: '20'
    cache: 'pnpm'
- run: pnpm install
- run: pnpm test
```

사용자 지정 요구 사항이 있거나 캐싱을 더 세밀하게 제어해야 하는 경우 [`cache` 액션](https://github.com/marketplace/actions/cache)을 사용할 수 있습니다. 자세한 내용은 [종속성 캐싱 레퍼런스](../../reference/workflows-and-actions/dependency-caching.md)를 참고하세요.

## 코드 빌드 및 테스트하기

로컬에서 사용하는 것과 같은 명령을 사용해 코드를 빌드하고 테스트할 수 있습니다. 예를 들어 `npm run build`를 실행해 `package.json` 파일에 정의된 빌드 단계를 실행하고 `npm test`를 실행해 테스트 모음을 실행하는 경우, 이러한 명령을 워크플로 파일에 추가하면 됩니다.

```yaml
steps:
- uses: actions/checkout@v6
- name: Use Node.js
  uses: actions/setup-node@v7
  with:
    node-version: '20.x'
- run: npm install
- run: npm run build --if-present
- run: npm test
```

## 워크플로 데이터를 아티팩트로 패키징하기

빌드 및 테스트 단계의 아티팩트를 저장해 작업이 완료된 후 볼 수 있습니다. 예를 들어 로그 파일, 코어 덤프, 테스트 결과 또는 스크린샷을 저장해야 할 수 있습니다. 자세한 내용은 [워크플로 아티팩트로 데이터 저장하고 공유하기](../store-and-share-data.md)를 참고하세요.

## 패키지 레지스트리에 게시하기

CI 테스트가 통과한 후 Node.js 패키지를 패키지 레지스트리에 게시하도록 워크플로를 구성할 수 있습니다. npm과 GitHub Packages에 게시하는 방법에 대한 자세한 내용은 [Node.js 패키지 게시하기](../publish-packages/publish-nodejs-packages.md)를 참고하세요.
