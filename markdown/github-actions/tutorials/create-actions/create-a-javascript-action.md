<!-- 원문: https://docs.github.com/en/actions/tutorials/create-actions/create-a-javascript-action | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# JavaScript 액션 만들기

이 튜토리얼에서는 액션 툴킷을 사용해 JavaScript 액션을 빌드하는 방법을 알아봅니다.

## 소개

이 가이드에서는 패키징된 JavaScript 액션을 만들고 사용하는 데 필요한 기본 구성 요소를 알아봅니다. 이 가이드는 액션을 패키징하는 데 필요한 구성 요소에 초점을 맞추기 위해 액션 코드의 기능을 최소화했습니다. 이 액션은 로그에 "Hello World"를 출력하며, 사용자 지정 이름을 제공하면 "Hello [who-to-greet]"를 출력합니다.

이 가이드에서는 개발 속도를 높이기 위해 GitHub Actions Toolkit Node.js 모듈을 사용합니다. 자세한 내용은 [actions/toolkit](https://github.com/actions/toolkit) 리포지토리를 참고하세요.

이 프로젝트를 완료하면 자신만의 JavaScript 액션을 빌드하고 워크플로에서 테스트하는 방법을 이해할 수 있습니다.

JavaScript 액션이 모든 GitHub 호스팅 러너(Ubuntu, Windows, macOS)와 호환되게 하려면, 작성하는 패키징된 JavaScript 코드가 순수 JavaScript여야 하고 다른 바이너리에 의존하지 않아야 합니다. JavaScript 액션은 러너에서 직접 실행되며 러너 이미지에 이미 있는 바이너리를 사용합니다.

!!! warning "Warning"

    워크플로와 액션을 만들 때는 코드가 공격자의 신뢰할 수 없는 입력을 실행할 가능성이 있는지 항상 고려해야 합니다. 공격자가 자신의 악성 콘텐츠를 삽입할 수 있으므로 특정 컨텍스트는 신뢰할 수 없는 입력으로 취급해야 합니다. 자세한 내용은 [안전한 사용 레퍼런스](../../reference/security/secure-use.md#good-practices-for-mitigating-script-injection-attacks)를 참고하세요.

## 사전 요구 사항

시작하기 전에 Node.js를 다운로드하고 공개 GitHub 리포지토리를 만들어야 합니다.

1. npm이 포함된 Node.js 24.x를 다운로드하고 설치합니다.

    https://nodejs.org/en/download/

1. GitHub에 새 공개 리포지토리를 만들고 이름을 "hello-world-javascript-action"으로 지정합니다. 자세한 내용은 [새 리포지토리 만들기](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository)를 참고하세요.

1. 리포지토리를 컴퓨터에 복제합니다. 자세한 내용은 [리포지토리 복제하기](https://docs.github.com/en/repositories/creating-and-managing-repositories/cloning-a-repository)를 참고하세요.

1. 터미널에서 새 리포지토리로 디렉터리를 변경합니다.

    ```shell
    cd hello-world-javascript-action
    ```

1. 터미널에서 npm으로 디렉터리를 초기화해 `package.json` 파일을 생성합니다.

    ```shell
    npm init -y
    ```

## 액션 메타데이터 파일 만들기

`hello-world-javascript-action` 디렉터리에 다음 예제 코드로 `action.yml`이라는 새 파일을 만드세요. 자세한 내용은 [메타데이터 구문 레퍼런스](../../reference/workflows-and-actions/metadata-syntax.md)를 참고하세요.

```yaml
name: Hello World
description: Greet someone and record the time

inputs:
  who-to-greet: # id of input
    description: Who to greet
    required: true
    default: World

outputs:
  time: # id of output
    description: The time we greeted you

runs:
  using: node24
  main: dist/index.js
```

이 파일은 `who-to-greet` 입력과 `time` 출력을 정의합니다. 또한 액션 러너에 이 JavaScript 액션의 실행을 시작하는 방법을 알려 줍니다.

## 액션 툴킷 패키지 추가하기

액션 툴킷은 더 일관된 방식으로 JavaScript 액션을 빠르게 빌드할 수 있게 해 주는 Node.js 패키지 모음입니다.

툴킷의 [`@actions/core`](https://github.com/actions/toolkit/tree/main/packages/core) 패키지는 워크플로 명령, 입력 및 출력 변수, 종료 상태, 디버그 메시지에 대한 인터페이스를 제공합니다.

툴킷은 인증된 Octokit REST 클라이언트와 GitHub Actions 컨텍스트에 대한 접근을 반환하는 [`@actions/github`](https://github.com/actions/toolkit/tree/main/packages/github) 패키지도 제공합니다.

툴킷은 `core`와 `github` 패키지 외에도 더 많은 패키지를 제공합니다. 자세한 내용은 [actions/toolkit](https://github.com/actions/toolkit) 리포지토리를 참고하세요.

터미널에서 액션 툴킷의 `core`와 `github` 패키지를 설치하세요.

```shell
npm install @actions/core @actions/github
```

이제 설치된 종속성과 그 버전을 추적하는 `node_modules` 디렉터리와 `package-lock.json` 파일이 표시됩니다. `node_modules` 디렉터리는 리포지토리에 커밋하지 않아야 합니다.

## 액션 코드 작성하기

이 액션은 툴킷을 사용해 액션의 메타데이터 파일에서 필수인 `who-to-greet` 입력 변수를 가져오고 로그의 디버그 메시지에 "Hello [who-to-greet]"를 출력합니다. 그런 다음 스크립트는 현재 시간을 가져와 작업에서 나중에 실행되는 액션이 사용할 수 있는 출력 변수로 설정합니다.

GitHub Actions는 웹훅 이벤트, Git 참조, 워크플로, 액션, 워크플로를 트리거한 사람에 대한 컨텍스트 정보를 제공합니다. 컨텍스트 정보에 접근하려면 `github` 패키지를 사용할 수 있습니다. 작성할 액션은 웹훅 이벤트 페이로드를 로그에 출력합니다.

다음 코드로 `src/index.js`라는 새 파일을 추가하세요.

```javascript
import * as core from "@actions/core";
import * as github from "@actions/github";

try {
  // `who-to-greet` input defined in action metadata file
  const nameToGreet = core.getInput("who-to-greet");
  core.info(`Hello ${nameToGreet}!`);

  // Get the current time and set it as an output variable
  const time = new Date().toTimeString();
  core.setOutput("time", time);

  // Get the JSON webhook payload for the event that triggered the workflow
  const payload = JSON.stringify(github.context.payload, undefined, 2);
  core.info(`The event payload: ${payload}`);
} catch (error) {
  core.setFailed(error.message);
}
```

위의 `index.js` 예에서 오류가 발생하면 `core.setFailed(error.message);`는 액션 툴킷의 [`@actions/core`](https://github.com/actions/toolkit/tree/main/packages/core) 패키지를 사용해 메시지를 로그에 기록하고 실패 종료 코드를 설정합니다. 자세한 내용은 [액션의 종료 코드 설정하기](../../how-tos/create-and-publish-actions/set-exit-codes.md)를 참고하세요.

## README 만들기

사람들에게 액션 사용 방법을 알리려면 README 파일을 만들면 됩니다. README는 액션을 공개적으로 공유할 계획일 때 가장 유용하지만, 본인이나 팀이 액션 사용 방법을 기억하는 데도 좋은 방법입니다.

`hello-world-javascript-action` 디렉터리에 다음 정보를 명시하는 `README.md` 파일을 만드세요.

- 액션이 수행하는 작업에 대한 자세한 설명.
- 필수 입력 및 출력 인수.
- 선택적 입력 및 출력 인수.
- 액션이 사용하는 시크릿.
- 액션이 사용하는 환경 변수.
- 워크플로에서 액션을 사용하는 방법의 예.

````markdown
# Hello world JavaScript action

This action prints "Hello World" or "Hello" + the name of a person to greet to the log.

## Inputs

### `who-to-greet`

**Required** The name of the person to greet. Default `"World"`.

## Outputs

### `time`

The time we greeted you.

## Example usage

```yaml
uses: actions/hello-world-javascript-action@e76147da8e5c81eaf017dede5645551d4b94427b
with:
  who-to-greet: Mona the Octocat
```
````

## 액션 커밋, 태그 지정 및 푸시하기

GitHub는 런타임에 워크플로에서 실행되는 각 액션을 다운로드하고, 러너 머신과 상호 작용하기 위해 `run` 같은 워크플로 명령을 사용할 수 있게 되기 전에 액션을 완전한 코드 패키지로 실행합니다. 즉, JavaScript 코드를 실행하는 데 필요한 모든 패키지 종속성을 포함해야 합니다. 예를 들어 이 액션은 `@actions/core`와 `@actions/github` 패키지를 사용합니다.

`node_modules` 디렉터리를 체크인하면 문제가 발생할 수 있습니다. 대안으로 [`rollup.js`](https://github.com/rollup/rollup)나 [`@vercel/ncc`](https://github.com/vercel/ncc) 같은 도구를 사용해 코드와 종속성을 배포용 파일 하나로 결합할 수 있습니다.

1. 터미널에서 다음 명령을 실행해 `rollup`과 플러그인을 설치합니다.

    `npm install --save-dev rollup @rollup/plugin-commonjs @rollup/plugin-node-resolve`

1. 리포지토리 루트에 다음 코드로 `rollup.config.js`라는 새 파일을 만듭니다.

    ```javascript
    import commonjs from "@rollup/plugin-commonjs";
    import { nodeResolve } from "@rollup/plugin-node-resolve";

    const config = {
      input: "src/index.js",
      output: {
        esModule: true,
        file: "dist/index.js",
        format: "es",
        sourcemap: true,
      },
      plugins: [commonjs(), nodeResolve({ preferBuiltins: true })],
    };

    export default config;
    ```

1. `dist/index.js` 파일을 컴파일합니다.

    `rollup --config rollup.config.js`

    코드와 모든 종속성이 포함된 새 `dist/index.js` 파일이 표시됩니다.

1. 터미널에서 업데이트를 커밋합니다.

    ```shell
    git add src/index.js dist/index.js rollup.config.js package.json package-lock.json README.md action.yml
    git commit -m "Initial commit of my first action"
    git tag -a -m "My first action release" v1.1
    git push --follow-tags
    ```

코드를 커밋하고 푸시하면 업데이트된 리포지토리는 다음과 같아야 합니다.

```text
hello-world-javascript-action/
├── action.yml
├── dist/
│   └── index.js
├── package.json
├── package-lock.json
├── README.md
├── rollup.config.js
└── src/
    └── index.js
```

## 워크플로에서 액션 테스트하기

이제 워크플로에서 액션을 테스트할 준비가 되었습니다.

공개 액션은 모든 리포지토리의 워크플로에서 사용할 수 있습니다. 액션이 비공개 리포지토리에 있는 경우 리포지토리 설정에 따라 해당 액션을 같은 리포지토리 내에서만 사용할 수 있는지, 같은 사용자나 조직이 소유한 다른 리포지토리에서도 사용할 수 있는지가 결정됩니다. 자세한 내용은 [리포지토리의 GitHub Actions 설정 관리하기](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository)를 참고하세요.

### 공개 액션을 사용하는 예

이 예는 외부 리포지토리 내에서 새 공개 액션을 실행하는 방법을 보여 줍니다.

다음 YAML을 `.github/workflows/main.yml`의 새 파일에 복사하고, `uses: octocat/hello-world-javascript-action@1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b` 줄을 사용자 이름과 위에서 만든 공개 리포지토리의 이름으로 업데이트하세요. `who-to-greet` 입력을 본인의 이름으로 바꿀 수도 있습니다.

```yaml
on:
  push:
    branches:
      - main

jobs:
  hello_world_job:
    name: A job to say hello
    runs-on: ubuntu-latest

    steps:
      - name: Hello world action step
        id: hello
        uses: octocat/hello-world-javascript-action@1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b
        with:
          who-to-greet: Mona the Octocat

      # Use the output from the `hello` step
      - name: Get the output time
        run: echo "The time was ${{ steps.hello.outputs.time }}"
```

이 워크플로가 트리거되면 러너는 공개 리포지토리에서 `hello-world-javascript-action` 액션을 다운로드한 다음 실행합니다.

### 비공개 액션을 사용하는 예

액션 리포지토리의 `.github/workflows/main.yml` 파일에 워크플로 코드를 복사하세요. `who-to-greet` 입력을 본인의 이름으로 바꿀 수도 있습니다.

```yaml
on:
  push:
    branches:
      - main

jobs:
  hello_world_job:
    name: A job to say hello
    runs-on: ubuntu-latest

    steps:
      # To use this repository's private action,
      # you must check out the repository
      - name: Checkout
        uses: actions/checkout@v6

      - name: Hello world action step
        uses: ./ # Uses an action in the root directory
        id: hello
        with:
          who-to-greet: Mona the Octocat

      # Use the output from the `hello` step
      - name: Get the output time
        run: echo "The time was ${{ steps.hello.outputs.time }}"
```

리포지토리에서 **Actions** 탭을 클릭하고 최신 워크플로 실행을 선택하세요. **Jobs** 아래 또는 시각화 그래프에서 **A job to say hello**를 클릭하세요.

**Hello world action step**을 클릭하면 로그에 "Hello Mona the Octocat" 또는 `who-to-greet` 입력에 사용한 이름이 출력된 것을 볼 수 있습니다. 타임스탬프를 보려면 **Get the output time**을 클릭하세요.

## JavaScript 액션을 만들기 위한 템플릿 리포지토리

GitHub는 JavaScript 및 TypeScript 액션을 만들기 위한 템플릿 리포지토리를 제공합니다. 이러한 템플릿을 사용하면 테스트, 린트 및 기타 권장 관행이 포함된 새 액션을 빠르게 만들기 시작할 수 있습니다.

- [`javascript-action` 템플릿 리포지토리](https://github.com/actions/javascript-action)
- [`typescript-action` 템플릿 리포지토리](https://github.com/actions/typescript-action)

## GitHub.com의 JavaScript 액션 예

GitHub.com에서 많은 JavaScript 액션 예를 찾을 수 있습니다.

- [DevExpress/testcafe-action](https://github.com/DevExpress/testcafe-action)
- [duckduckgo/privacy-configuration](https://github.com/duckduckgo/privacy-configuration)
