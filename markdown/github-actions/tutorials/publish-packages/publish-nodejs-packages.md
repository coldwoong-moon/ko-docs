<!-- 원문: https://docs.github.com/en/actions/tutorials/publish-packages/publish-nodejs-packages | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Node.js 패키지 게시하기

이 튜토리얼에서는 지속적 통합(CI) 워크플로의 일부로 Node.js 패키지를 레지스트리에 게시하는 방법을 알아봅니다.

## 소개

이 가이드에서는 지속적 통합(CI) 테스트가 통과한 후 Node.js 패키지를 GitHub Packages 및 npm 레지스트리에 게시하는 워크플로를 만드는 방법을 보여 줍니다.

## 사전 요구 사항

워크플로 구성 옵션과 워크플로 파일을 만드는 방법을 기본적으로 이해하고 있는 것이 좋습니다. 자세한 내용은 [워크플로 작성하기](../../how-tos/write-workflows/index.md)를 참고하세요.

Node.js 프로젝트의 CI 워크플로를 만드는 방법에 대한 자세한 내용은 [Node.js 빌드와 테스트](../build-and-test-code/nodejs.md)를 참고하세요.

다음 항목도 기본적으로 이해하고 있으면 도움이 될 수 있습니다.

- [npm 레지스트리 사용하기](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-npm-registry)
- [변수에 정보 저장하기](../../how-tos/write-workflows/choose-what-workflows-do/use-variables.md)
- [GitHub Actions에서 시크릿 사용하기](../../how-tos/write-workflows/choose-what-workflows-do/use-secrets.md)
- [워크플로에서 GITHUB_TOKEN으로 인증하기](../authenticate-with-github_token.md)

## 패키지 구성 정보

`package.json` 파일의 `name`과 `version` 필드는 레지스트리에서 패키지를 레지스트리에 연결하는 데 사용하는 고유 식별자를 만듭니다. `package.json` 파일에 `description` 필드를 포함하면 패키지 목록 페이지에 요약을 추가할 수 있습니다. 자세한 내용은 npm 문서의 [Creating a package.json file](https://docs.npmjs.com/creating-a-package-json-file)과 [Creating Node.js modules](https://docs.npmjs.com/creating-node-js-modules)를 참고하세요.

로컬 `.npmrc` 파일이 있고 `registry` 값이 지정되어 있으면 `npm publish` 명령은 `.npmrc` 파일에 구성된 레지스트리를 사용합니다. `setup-node` 액션을 사용해 러너에 기본 레지스트리와 스코프를 구성하는 로컬 `.npmrc` 파일을 만들 수 있습니다. `setup-node` 액션은 비공개 레지스트리에 접근하거나 노드 패키지를 게시하는 데 사용되는 인증 토큰도 입력으로 받습니다. 자세한 내용은 [`setup-node`](https://github.com/actions/setup-node/)를 참고하세요.

`setup-node` 액션을 사용해 러너에 설치되는 Node.js 버전을 지정할 수 있습니다.

워크플로에 `package.json` 파일의 `publishConfig` 필드를 구성하는 단계를 추가하면 `setup-node` 액션을 사용해 registry-url을 지정할 필요가 없지만, 패키지를 하나의 레지스트리에만 게시할 수 있습니다. 자세한 내용은 npm 문서의 [publishConfig](https://docs.npmjs.com/cli/v9/configuring-npm/package-json#publishconfig)를 참고하세요.

## npm 레지스트리에 패키지 게시하기

새 릴리스를 게시할 때마다 워크플로를 트리거해 패키지를 게시할 수 있습니다. 다음 예의 프로세스는 `published` 유형의 release 이벤트가 트리거될 때 실행됩니다. CI 테스트가 통과하면 이 프로세스가 패키지를 npm 레지스트리에 업로드합니다. 자세한 내용은 [리포지토리의 릴리스 관리하기](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository#creating-a-release)를 참고하세요.

워크플로에서 npm 레지스트리에 대해 인증된 작업을 수행하려면 npm 인증 토큰을 시크릿으로 저장해야 합니다. 예를 들어 `NPM_TOKEN`이라는 리포지토리 시크릿을 만드세요. 자세한 내용은 [GitHub Actions에서 시크릿 사용하기](../../how-tos/write-workflows/choose-what-workflows-do/use-secrets.md)를 참고하세요.

기본적으로 npm은 `package.json` 파일의 `name` 필드를 사용해 게시되는 패키지의 이름을 결정합니다. 전역 네임스페이스에 게시할 때는 패키지 이름만 포함하면 됩니다. 예를 들어 `my-package`라는 패키지는 `https://www.npmjs.com/package/my-package`에 게시됩니다.

스코프 접두사가 포함된 패키지를 게시하는 경우 `package.json` 파일의 이름에 스코프를 포함하세요. 예를 들어 npm 스코프 접두사가 "octocat"이고 패키지 이름이 "hello-world"인 경우 `package.json` 파일의 `name`은 `@octocat/hello-world`여야 합니다. npm 패키지가 스코프 접두사를 사용하고 패키지가 공개인 경우 `npm publish --access public` 옵션을 사용해야 합니다. 이는 누군가 의도치 않게 비공개 패키지를 게시하는 것을 방지하기 위해 npm에서 요구하는 옵션입니다.

출처 증명과 함께 패키지를 게시하려면 `npm publish` 명령에 `--provenance` 플래그를 포함하세요. 이렇게 하면 패키지가 어디서 어떻게 빌드되었는지를 공개적이고 확인 가능한 방식으로 입증할 수 있어 패키지를 사용하는 사람들의 공급망 보안이 강화됩니다. 자세한 내용은 npm 문서의 [Generating provenance statements](https://docs.npmjs.com/generating-provenance-statements)를 참고하세요.

이 예는 `NPM_TOKEN` 시크릿을 `NODE_AUTH_TOKEN` 환경 변수에 저장합니다. `setup-node` 액션이 `.npmrc` 파일을 만들 때 `NODE_AUTH_TOKEN` 환경 변수의 토큰을 참조합니다.

```yaml
name: Publish Package to npmjs
on:
  release:
    types: [published]
jobs:
  build:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      id-token: write
    steps:
      - uses: actions/checkout@v6
      # Setup .npmrc file to publish to npm
      - uses: actions/setup-node@v7
        with:
          node-version: '20.x'
          registry-url: 'https://registry.npmjs.org'
      - run: npm ci
      - run: npm publish --provenance --access public
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
```

위의 예에서 `setup-node` 액션은 러너에 다음 내용으로 `.npmrc` 파일을 만듭니다.

```shell
//registry.npmjs.org/:_authToken=${NODE_AUTH_TOKEN}
registry=https://registry.npmjs.org/
always-auth=true
```

자격 증명을 올바르게 구성하려면 `setup-node`에서 `registry-url`을 `https://registry.npmjs.org/`로 설정해야 합니다.

## GitHub Packages에 패키지 게시하기

새 릴리스를 게시할 때마다 워크플로를 트리거해 패키지를 게시할 수 있습니다. 다음 예의 프로세스는 `published` 유형의 release 이벤트가 트리거될 때 실행됩니다. CI 테스트가 통과하면 이 프로세스가 패키지를 GitHub Packages에 업로드합니다. 자세한 내용은 [리포지토리의 릴리스 관리하기](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository#creating-a-release)를 참고하세요.

### 대상 리포지토리 구성하기

`repository` 키를 사용해 패키지를 GitHub Packages에 연결하는 것은 선택 사항입니다. `package.json` 파일에 `repository` 키를 제공하지 않기로 선택하면 패키지가 게시될 때 리포지토리에 연결되지 않지만, 나중에 패키지를 리포지토리에 연결하도록 선택할 수 있습니다.

`package.json` 파일에 `repository` 키를 제공하면 해당 키의 리포지토리가 GitHub Packages의 대상 npm 레지스트리로 사용됩니다. 예를 들어 아래 `package.json`을 게시하면 `my-package`라는 패키지가 `octocat/my-other-repo` GitHub 리포지토리에 게시됩니다.

```json
{
  "name": "@octocat/my-package",
  "repository": {
    "type": "git",
    "url": "https://github.com/octocat/my-other-repo.git"
  }
}
```

### 대상 리포지토리에 인증하기

워크플로에서 GitHub Packages 레지스트리에 대해 인증된 작업을 수행하려면 `GITHUB_TOKEN`을 사용할 수 있습니다. `GITHUB_TOKEN` 시크릿은 워크플로의 작업이 시작될 때마다 리포지토리에 대한 액세스 토큰으로 설정됩니다. 워크플로 파일에서 이 액세스 토큰의 권한을 설정해 `contents` 권한에 대해서는 읽기 권한을, `packages` 권한에 대해서는 쓰기 권한을 부여해야 합니다. 자세한 내용은 [워크플로에서 GITHUB_TOKEN으로 인증하기](../authenticate-with-github_token.md)를 참고하세요.

패키지를 다른 리포지토리에 게시하려면 대상 리포지토리의 패키지에 쓸 수 있는 권한이 있는 개인용 액세스 토큰(클래식)을 사용해야 합니다. 자세한 내용은 [개인용 액세스 토큰 관리하기](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens)와 [GitHub Actions에서 시크릿 사용하기](../../how-tos/write-workflows/choose-what-workflows-do/use-secrets.md)를 참고하세요.

### 예제 워크플로

이 예는 `GITHUB_TOKEN` 시크릿을 `NODE_AUTH_TOKEN` 환경 변수에 저장합니다. `setup-node` 액션이 `.npmrc` 파일을 만들 때 `NODE_AUTH_TOKEN` 환경 변수의 토큰을 참조합니다.

```yaml
name: Publish package to GitHub Packages
on:
  release:
    types: [published]
jobs:
  build:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@v6
      # Setup .npmrc file to publish to GitHub Packages
      - uses: actions/setup-node@v7
        with:
          node-version: '20.x'
          registry-url: 'https://npm.pkg.github.com'
          # Defaults to the user or organization that owns the workflow file
          scope: '@octocat'
      - run: npm ci
      - run: npm publish
        env:
          NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

`setup-node` 액션은 러너에 `.npmrc` 파일을 만듭니다. `setup-node` 액션에 `scope` 입력을 사용하면 `.npmrc` 파일에 스코프 접두사가 포함됩니다. 기본적으로 `setup-node` 액션은 `.npmrc` 파일의 스코프를 해당 워크플로 파일이 포함된 계정으로 설정합니다.

```shell
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
@octocat:registry=https://npm.pkg.github.com
always-auth=true
```

## Yarn을 사용해 패키지 게시하기

Yarn 패키지 관리자를 사용하는 경우 Yarn을 사용해 패키지를 설치하고 게시할 수 있습니다.

```yaml
name: Publish Package to npmjs
on:
  release:
    types: [published]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      # Setup .npmrc file to publish to npm
      - uses: actions/setup-node@v7
        with:
          node-version: '20.x'
          registry-url: 'https://registry.npmjs.org'
          # Defaults to the user or organization that owns the workflow file
          scope: '@octocat'
      - run: yarn
      - run: yarn npm publish // for Yarn version 1, use `yarn publish` instead
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
```

게시 중에 레지스트리에 인증하려면 `yarnrc.yml` 파일에도 인증 토큰이 정의되어 있는지 확인하세요. 자세한 내용은 Yarn 문서의 [Settings](https://yarnpkg.com/configuration/yarnrc#npmAuthToken) 문서를 참고하세요.
