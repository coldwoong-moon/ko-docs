<!-- 원문: https://docs.github.com/en/actions/tutorials/create-actions/create-a-composite-action | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 복합 액션 만들기

이 튜토리얼에서는 복합 액션을 빌드하는 방법을 알아봅니다.

## 소개

이 가이드에서는 패키징된 복합 액션을 만들고 사용하는 데 필요한 기본 구성 요소를 알아봅니다. 이 가이드는 액션을 패키징하는 데 필요한 구성 요소에 초점을 맞추기 위해 액션 코드의 기능을 최소화했습니다. 이 액션은 "Hello World"를 출력한 다음 "Goodbye"를 출력하며, 사용자 지정 이름을 제공하면 "Hello [who-to-greet]"를 출력한 다음 "Goodbye"를 출력합니다. 또한 이 액션은 임의의 숫자를 `random-number` 출력 변수에 매핑하고 `goodbye.sh`라는 스크립트를 실행합니다.

이 프로젝트를 완료하면 자신만의 복합 액션을 빌드하고 워크플로에서 테스트하는 방법을 이해할 수 있습니다.

!!! warning "Warning"

    워크플로와 액션을 만들 때는 코드가 공격자의 신뢰할 수 없는 입력을 실행할 가능성이 있는지 항상 고려해야 합니다. 공격자가 자신의 악성 콘텐츠를 삽입할 수 있으므로 특정 컨텍스트는 신뢰할 수 없는 입력으로 취급해야 합니다. 자세한 내용은 [안전한 사용 레퍼런스](../../reference/security/secure-use.md#good-practices-for-mitigating-script-injection-attacks)를 참고하세요.

### 복합 액션과 재사용 가능한 워크플로

복합 액션을 사용하면 일련의 워크플로 작업 단계를 단일 액션으로 모은 다음 여러 워크플로에서 단일 작업 단계로 실행할 수 있습니다. 재사용 가능한 워크플로는 다른 워크플로 내에서 전체 워크플로를 실행할 수 있게 해 중복을 피하는 또 다른 방법을 제공합니다. 자세한 내용은 [워크플로 구성 재사용](../../concepts/workflows-and-actions/reusing-workflow-configurations.md)을 참고하세요.

## 사전 요구 사항

!!! note "Note"

    이 예에서는 별도의 리포지토리에 복합 액션을 만드는 방법을 설명합니다. 그러나 같은 리포지토리 내에 복합 액션을 만들 수도 있습니다. 자세한 내용은 [복합 액션 만들기](#creating-a-composite-action-within-the-same-repository)를 참고하세요.

시작하기 전에 GitHub에 리포지토리를 만듭니다.

1. GitHub에 새 공개 리포지토리를 만듭니다. 원하는 리포지토리 이름을 선택하거나 다음 `hello-world-composite-action` 예를 사용할 수 있습니다. 프로젝트가 GitHub에 푸시된 후 이러한 파일을 추가할 수 있습니다. 자세한 내용은 [새 리포지토리 만들기](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository)를 참고하세요.

1. 리포지토리를 컴퓨터에 복제합니다. 자세한 내용은 [리포지토리 복제하기](https://docs.github.com/en/repositories/creating-and-managing-repositories/cloning-a-repository)를 참고하세요.

1. 터미널에서 새 리포지토리로 디렉터리를 변경합니다.

    ```shell
    cd hello-world-composite-action
    ```

1. `hello-world-composite-action` 리포지토리에 다음 예제 코드로 `goodbye.sh`라는 새 파일을 만듭니다.

    ```shell
    echo "echo Goodbye" > goodbye.sh
    ```

1. 터미널에서 `goodbye.sh`를 실행 가능하게 만듭니다.

    === "Linux"

        ```shell
        chmod +x goodbye.sh
        ```

    === "macOS"

        ```shell
        chmod +x goodbye.sh
        ```

    === "Windows"

        ```shell
        git add --chmod=+x -- goodbye.sh
        ```

1. 터미널에서 `goodbye.sh` 파일을 체크인합니다.

    === "Linux"

        ```shell
        git add goodbye.sh
        git commit -m "Add goodbye script"
        git push
        ```

    === "macOS"

        ```shell
        git add goodbye.sh
        git commit -m "Add goodbye script"
        git push
        ```

    === "Windows"

        ```shell
        git commit -m "Add goodbye script"
        git push
        ```

## 액션 메타데이터 파일 만들기

1. `hello-world-composite-action` 리포지토리에 `action.yml`이라는 새 파일을 만들고 다음 예제 코드를 추가합니다. 이 구문에 대한 자세한 내용은 [메타데이터 구문 레퍼런스](../../reference/workflows-and-actions/metadata-syntax.md#runs-for-composite-actions)를 참고하세요.

    ```yaml
    name: 'Hello World'
    description: 'Greet someone'
    inputs:
      who-to-greet:  # id of input
        description: 'Who to greet'
        required: true
        default: 'World'
    outputs:
      random-number:
        description: "Random number"
        value: ${{ steps.random-number-generator.outputs.random-number }}
    runs:
      using: "composite"
      steps:
        - name: Set Greeting
          run: echo "Hello $INPUT_WHO_TO_GREET."
          shell: bash
          env:
            INPUT_WHO_TO_GREET: ${{ inputs.who-to-greet }}

        - name: Random Number Generator
          id: random-number-generator
          run: echo "random-number=$(echo $RANDOM)" >> $GITHUB_OUTPUT
          shell: bash

        - name: Set GitHub Path
          run: echo "$GITHUB_ACTION_PATH" >> $GITHUB_PATH
          shell: bash
          env:
            GITHUB_ACTION_PATH: ${{ github.action_path }}

        - name: Run goodbye.sh
          run: goodbye.sh
          shell: bash

    ```

    이 파일은 `who-to-greet` 입력을 정의하고, 임의로 생성된 숫자를 `random-number` 출력 변수에 매핑하고, (실행 중에 `goodbye.sh` 스크립트를 찾을 수 있도록) 액션의 경로를 러너 시스템 경로에 추가하고, `goodbye.sh` 스크립트를 실행합니다.

    출력 관리에 대한 자세한 내용은 [메타데이터 구문 레퍼런스](../../reference/workflows-and-actions/metadata-syntax.md#outputs-for-composite-actions)를 참고하세요.

    `github.action_path`를 사용하는 방법에 대한 자세한 내용은 [컨텍스트 레퍼런스](../../reference/workflows-and-actions/contexts.md#github-context)를 참고하세요.

1. 터미널에서 `action.yml` 파일을 체크인합니다.

    ```shell
    git add action.yml
    git commit -m "Add action"
    git push
    ```

1. 터미널에서 태그를 추가합니다. 이 예에서는 `v1`이라는 태그를 사용합니다. 자세한 내용은 [사용자 지정 액션 관리하기](../../how-tos/create-and-publish-actions/manage-custom-actions.md#using-release-management-for-actions)를 참고하세요.

    ```shell
    git tag -a -m "Description of this release" v1
    git push --follow-tags
    ```

## 워크플로에서 액션 테스트하기

다음 워크플로 코드는 [복합 액션 만들기](#creating-an-action-metadata-file)에서 만든 완성된 hello world 액션을 사용합니다.

다른 리포지토리의 `.github/workflows/main.yml` 파일에 워크플로 코드를 복사하고, `OWNER`와 `SHA`를 각각 리포지토리 소유자와 사용하려는 커밋의 SHA로 바꾸세요. `who-to-greet` 입력을 본인의 이름으로 바꿀 수도 있습니다.

```yaml
on: [push]

jobs:
  hello_world_job:
    runs-on: ubuntu-latest
    name: A job to say hello
    steps:
      - uses: actions/checkout@v6
      - id: foo
        uses: OWNER/hello-world-composite-action@SHA
        with:
          who-to-greet: 'Mona the Octocat'
      - run: echo random-number "$RANDOM_NUMBER"
        shell: bash
        env:
          RANDOM_NUMBER: ${{ steps.foo.outputs.random-number }}
```

리포지토리에서 **Actions** 탭을 클릭하고 최신 워크플로 실행을 선택하세요. 출력에는 "Hello Mona the Octocat", "Goodbye" 스크립트의 결과, 임의의 숫자가 포함되어야 합니다.

## 같은 리포지토리 내에 복합 액션 만들기

1. `hello-world-composite-action`이라는 새 하위 폴더를 만듭니다. 이 폴더는 리포지토리 내의 모든 하위 폴더에 둘 수 있습니다. 하지만 쉽게 정리할 수 있도록 `.github/actions` 하위 폴더에 두는 것이 좋습니다.
1. `hello-world-composite-action` 폴더에서 같은 단계를 수행해 `goodbye.sh` 스크립트를 만듭니다.

    ```shell
    echo "echo Goodbye" > goodbye.sh
    ```

    === "Linux"

        ```shell
        chmod +x goodbye.sh
        ```

    === "macOS"

        ```shell
        chmod +x goodbye.sh
        ```

    === "Windows"

        ```shell
        git add --chmod=+x -- goodbye.sh
        ```

    ===! "Linux"

        ```shell
        git add goodbye.sh
        git commit -m "Add goodbye script"
        git push
        ```

    === "macOS"

        ```shell
        git add goodbye.sh
        git commit -m "Add goodbye script"
        git push
        ```

    === "Windows"

        ```shell
        git commit -m "Add goodbye script"
        git push
        ```

1. `hello-world-composite-action` 폴더에서 [복합 액션 만들기](#creating-an-action-metadata-file)의 단계에 따라 `action.yml` 파일을 만듭니다.
1. 액션을 사용할 때는 `uses` 키에 복합 액션의 `action.yml` 파일이 있는 폴더의 상대 경로를 사용합니다. 아래 예에서는 `.github/actions/hello-world-composite-action` 폴더에 있다고 가정합니다.

```yaml
on: [push]

jobs:
  hello_world_job:
    runs-on: ubuntu-latest
    name: A job to say hello
    steps:
      - uses: actions/checkout@v6
      - id: foo
        uses: ./.github/actions/hello-world-composite-action
        with:
          who-to-greet: 'Mona the Octocat'
      - run: echo random-number "$RANDOM_NUMBER"
        shell: bash
        env:
          RANDOM_NUMBER: ${{ steps.foo.outputs.random-number }}
```
