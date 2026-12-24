<!-- 원문: https://docs.github.com/en/actions/tutorials/use-containerized-services/create-a-docker-container-action | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Docker 컨테이너 액션 만들기

이 튜토리얼에서는 Docker 컨테이너 액션을 빌드하는 방법을 알아봅니다.

## 소개

이 가이드에서는 패키징된 Docker 컨테이너 액션을 만들고 사용하는 데 필요한 기본 구성 요소를 알아봅니다. 이 가이드는 액션을 패키징하는 데 필요한 구성 요소에 초점을 맞추기 위해 액션 코드의 기능을 최소화했습니다. 이 액션은 로그에 "Hello World"를 출력하며, 사용자 지정 이름을 제공하면 "Hello [who-to-greet]"를 출력합니다.

이 프로젝트를 완료하면 자신만의 Docker 컨테이너 액션을 빌드하고 워크플로에서 테스트하는 방법을 이해할 수 있습니다.

자체 호스팅 러너에서 Docker 컨테이너 액션을 실행하려면 Linux 운영 체제를 사용하고 Docker가 설치되어 있어야 합니다. 자체 호스팅 러너의 요구 사항에 대한 자세한 내용은 [자체 호스팅 러너 레퍼런스](../../reference/runners/self-hosted-runners.md#requirements-for-self-hosted-runner-machines)를 참고하세요.

!!! warning "Warning"

    워크플로와 액션을 만들 때는 코드가 공격자의 신뢰할 수 없는 입력을 실행할 가능성이 있는지 항상 고려해야 합니다. 공격자가 자신의 악성 콘텐츠를 삽입할 수 있으므로 특정 컨텍스트는 신뢰할 수 없는 입력으로 취급해야 합니다. 자세한 내용은 [안전한 사용 레퍼런스](../../reference/security/secure-use.md#good-practices-for-mitigating-script-injection-attacks)를 참고하세요.

## 사전 요구 사항

- GitHub에 리포지토리를 만들고 워크스테이션에 복제해야 합니다. 자세한 내용은 [새 리포지토리 만들기](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository)와 [리포지토리 복제하기](https://docs.github.com/en/repositories/creating-and-managing-repositories/cloning-a-repository)를 참고하세요.
- 리포지토리에서 Git LFS를 사용하는 경우 리포지토리 아카이브에 객체를 포함해야 합니다. 자세한 내용은 [리포지토리 아카이브의 Git LFS 객체 관리하기](https://docs.github.com/en/enterprise-cloud@latest/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/managing-git-lfs-objects-in-archives-of-your-repository)를 참고하세요.
- GitHub Actions, 환경 변수, Docker 컨테이너 파일 시스템을 기본적으로 이해하고 있으면 도움이 될 수 있습니다. 자세한 내용은 [변수에 정보 저장하기](../../how-tos/write-workflows/choose-what-workflows-do/use-variables.md)와 [GitHub 호스팅 러너 레퍼런스](../../reference/runners/github-hosted-runners.md#docker-container-filesystem)를 참고하세요.

## Dockerfile 만들기

새 `hello-world-docker-action` 디렉터리에 새 `Dockerfile` 파일을 만드세요. 문제가 있으면 파일 이름의 대소문자가 올바른지 확인하세요(`D`는 대문자를 사용하고 `f`는 대문자를 사용하지 않습니다). 자세한 내용은 [GitHub Actions의 Dockerfile 지원](../../reference/workflows-and-actions/dockerfile-support.md)을 참고하세요.

**Dockerfile**

```dockerfile
# Container image that runs your code
FROM alpine:3.10

# Copies your code file from your action repository to the filesystem path `/` of the container
COPY entrypoint.sh /entrypoint.sh

# Code file to execute when the docker container starts up (`entrypoint.sh`)
ENTRYPOINT ["/entrypoint.sh"]
```

## 액션 메타데이터 파일 만들기

위에서 만든 `hello-world-docker-action` 디렉터리에 새 `action.yml` 파일을 만드세요. 자세한 내용은 [메타데이터 구문 레퍼런스](../../reference/workflows-and-actions/metadata-syntax.md)를 참고하세요.

**action.yml**

```yaml
# action.yml
name: 'Hello World'
description: 'Greet someone and record the time'
inputs:
  who-to-greet:  # id of input
    description: 'Who to greet'
    required: true
    default: 'World'
outputs:
  time: # id of output
    description: 'The time we greeted you'
runs:
  using: 'docker'
  image: 'Dockerfile'
  args:
    - ${{ inputs.who-to-greet }}
```

이 메타데이터는 하나의 `who-to-greet` 입력 매개변수와 하나의 `time` 출력 매개변수를 정의합니다. Docker 컨테이너에 입력을 전달하려면 `inputs`를 사용해 입력을 선언하고 `args` 키워드에 입력을 전달해야 합니다. `args`에 포함하는 모든 내용은 컨테이너에 전달되지만, 액션 사용자가 더 쉽게 찾을 수 있도록 입력을 사용하는 것이 좋습니다.

GitHub는 `Dockerfile`에서 이미지를 빌드하고 이 이미지를 사용해 새 컨테이너에서 명령을 실행합니다.

## 액션 코드 작성하기

모든 기본 Docker 이미지를 선택할 수 있으므로 액션에 원하는 언어를 사용할 수 있습니다. 다음 셸 스크립트 예는 `who-to-greet` 입력 변수를 사용해 로그 파일에 "Hello [who-to-greet]"를 출력합니다.

그런 다음 스크립트는 현재 시간을 가져와 작업에서 나중에 실행되는 액션이 사용할 수 있는 출력 변수로 설정합니다. GitHub가 출력 변수를 인식하게 하려면 `$GITHUB_OUTPUT` 환경 파일에 `echo "<output name>=<value>" >> $GITHUB_OUTPUT`으로 써야 합니다. 자세한 내용은 [GitHub Actions 워크플로 명령](../../reference/workflows-and-actions/workflow-commands.md#setting-an-output-parameter)을 참고하세요.

1. `hello-world-docker-action` 디렉터리에 새 `entrypoint.sh` 파일을 만듭니다.

1. `entrypoint.sh` 파일에 다음 코드를 추가합니다.

    **entrypoint.sh**

    ```shell
    #!/bin/sh -l

    echo "Hello $1"
    time=$(date)
    echo "time=$time" >> $GITHUB_OUTPUT

    ```

    `entrypoint.sh`가 오류 없이 실행되면 액션의 상태는 `success`로 설정됩니다. 액션의 코드에서 종료 코드를 명시적으로 설정해 액션의 상태를 제공할 수도 있습니다. 자세한 내용은 [액션의 종료 코드 설정하기](../../how-tos/create-and-publish-actions/set-exit-codes.md)를 참고하세요.

1. `entrypoint.sh` 파일을 실행 가능하게 만듭니다. Git은 복제하거나 포크할 때마다 파일의 권한 모드가 재설정되지 않도록 명시적으로 변경하는 방법을 제공합니다.

    ```shell
    git add entrypoint.sh
    git update-index --chmod=+x entrypoint.sh
    ```

1. 선택적으로 git 인덱스에 있는 파일의 권한 모드를 확인하려면 다음 명령을 실행합니다.

    ```shell
    git ls-files --stage entrypoint.sh
    ```

    `100755 e69de29bb2d1d6434b8b29ae775ad8c2e48c5391 0       entrypoint.sh` 같은 출력은 파일에 실행 권한이 있음을 의미합니다. 이 예에서 `755`는 실행 권한을 나타냅니다.

## README 만들기

사람들에게 액션 사용 방법을 알리려면 README 파일을 만들면 됩니다. README는 액션을 공개적으로 공유할 계획일 때 가장 유용하지만, 본인이나 팀이 액션 사용 방법을 기억하는 데도 좋은 방법입니다.

`hello-world-docker-action` 디렉터리에 다음 정보를 명시하는 `README.md` 파일을 만드세요.

- 액션이 수행하는 작업에 대한 자세한 설명.
- 필수 입력 및 출력 인수.
- 선택적 입력 및 출력 인수.
- 액션이 사용하는 시크릿.
- 액션이 사용하는 환경 변수.
- 워크플로에서 액션을 사용하는 방법의 예.

**README.md**

```markdown
# Hello world docker action

This action prints "Hello World" or "Hello" + the name of a person to greet to the log.

## Inputs

## `who-to-greet`

**Required** The name of the person to greet. Default `"World"`.

## Outputs

## `time`

The time we greeted you.

## Example usage

uses: actions/hello-world-docker-action@v2
with:
  who-to-greet: 'Mona the Octocat'
```

## 액션 커밋, 태그 지정 및 푸시하기

터미널에서 `action.yml`, `entrypoint.sh`, `Dockerfile`, `README.md` 파일을 커밋하세요.

액션의 릴리스에 버전 태그도 추가하는 것이 가장 좋습니다. 액션의 버전 관리에 대한 자세한 내용은 [사용자 지정 액션 관리하기](../../how-tos/create-and-publish-actions/manage-custom-actions.md#using-release-management-for-actions)를 참고하세요.

```shell
git add action.yml entrypoint.sh Dockerfile README.md
git commit -m "My first action is ready"
git tag -a -m "My first action release" v1
git push --follow-tags
```

## 워크플로에서 액션 테스트하기

이제 워크플로에서 액션을 테스트할 준비가 되었습니다.

- 액션이 비공개 리포지토리에 있는 경우 접근할 수 있는 사람을 제어할 수 있습니다. 자세한 내용은 [리포지토리의 GitHub Actions 설정 관리하기](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository#allowing-access-to-components-in-a-private-repository)를 참고하세요.
- 액션이 내부 리포지토리에 있는 경우 같은 리포지토리의 워크플로에서만 액션을 사용할 수 있습니다.
- 공개 액션은 모든 리포지토리의 워크플로에서 사용할 수 있습니다.

### 공개 액션을 사용하는 예

다음 워크플로 코드는 공개 [`actions/hello-world-docker-action`](https://github.com/actions/hello-world-docker-action) 리포지토리에 있는 완성된 *hello world* 액션을 사용합니다. 다음 워크플로 예제 코드를 `.github/workflows/main.yml` 파일에 복사하되 `actions/hello-world-docker-action`을 리포지토리와 액션 이름으로 바꾸세요. `who-to-greet` 입력을 본인의 이름으로 바꿀 수도 있습니다. 공개 액션은 GitHub Marketplace에 게시되지 않았더라도 사용할 수 있습니다. 자세한 내용은 [GitHub Marketplace에 액션 게시하기](../../how-tos/create-and-publish-actions/publish-in-github-marketplace.md#publishing-an-action)를 참고하세요.

**.github/workflows/main.yml**

```yaml
on: [push]

jobs:
  hello_world_job:
    runs-on: ubuntu-latest
    name: A job to say hello
    steps:
      - name: Hello world action step
        id: hello
        uses: actions/hello-world-docker-action@v2
        with:
          who-to-greet: 'Mona the Octocat'
      # Use the output from the `hello` step
      - name: Get the output time
        run: echo "The time was ${{ steps.hello.outputs.time }}"
```

### 비공개 액션을 사용하는 예

다음 예제 워크플로 코드를 액션 리포지토리의 `.github/workflows/main.yml` 파일에 복사하세요. `who-to-greet` 입력을 본인의 이름으로 바꿀 수도 있습니다. 이 비공개 액션은 GitHub Marketplace에 게시할 수 없으며 이 리포지토리에서만 사용할 수 있습니다.

**.github/workflows/main.yml**

```yaml
on: [push]

jobs:
  hello_world_job:
    runs-on: ubuntu-latest
    name: A job to say hello
    steps:
      # To use this repository's private action,
      # you must check out the repository
      - name: Checkout
        uses: actions/checkout@v6
      - name: Hello world action step
        uses: ./ # Uses an action in the root directory
        id: hello
        with:
          who-to-greet: 'Mona the Octocat'
      # Use the output from the `hello` step
      - name: Get the output time
        run: echo "The time was ${{ steps.hello.outputs.time }}"
```

리포지토리에서 **Actions** 탭을 클릭하고 최신 워크플로 실행을 선택하세요. **Jobs** 아래 또는 시각화 그래프에서 **A job to say hello**를 클릭하세요.

**Hello world action step**을 클릭하면 로그에 "Hello Mona the Octocat" 또는 `who-to-greet` 입력에 사용한 이름이 출력된 것을 볼 수 있습니다. 타임스탬프를 보려면 **Get the output time**을 클릭하세요.

## 컨테이너 액션이 만든 파일에 접근하기

컨테이너 액션이 실행되면 러너의 기본 작업 디렉터리(`GITHUB_WORKSPACE`)가 컨테이너의 `/github/workspace` 디렉터리에 자동으로 매핑됩니다. 컨테이너에서 이 디렉터리에 추가된 모든 파일은 같은 작업의 이후 단계에서 사용할 수 있습니다. 예를 들어 프로젝트를 빌드하는 컨테이너 액션이 있고 빌드 출력을 아티팩트로 업로드하려는 경우 다음 단계를 사용할 수 있습니다.

**workflow.yml**

```yaml
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v6

      # Output build artifacts to /github/workspace on the container.
      - name: Containerized Build
        uses: ./.github/actions/my-container-action

      - name: Upload Build Artifacts
        uses: actions/upload-artifact@v4
        with:
          name: workspace_artifacts
          path: ${{ github.workspace }}
```

빌드 출력을 아티팩트로 업로드하는 방법에 대한 자세한 내용은 [워크플로 아티팩트로 데이터 저장하고 공유하기](../store-and-share-data.md)를 참고하세요.

## GitHub.com의 Docker 컨테이너 액션 예

GitHub.com에서 많은 Docker 컨테이너 액션 예를 찾을 수 있습니다.

- [github/issue-metrics](https://github.com/github/issue-metrics)
- [microsoft/infersharpaction](https://github.com/microsoft/infersharpaction)
- [microsoft/ps-docs](https://github.com/microsoft/ps-docs)
