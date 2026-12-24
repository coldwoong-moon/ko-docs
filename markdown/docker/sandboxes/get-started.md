<!-- 원문: https://docs.docker.com/sandboxes/get-started/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Sandboxes 시작하기

로컬 샌드박스에서 코딩 에이전트를 시작하고 컴퓨터에 있는 파일로 작업합니다. 클라우드에서 별도의 샌드박스를 시작할 수도 있습니다.

브라우저에서 작업하고 싶다면 [웹 콘솔에서 에이전트를 시작](../sandboxes-web/start.md)해 CLI를 설치하지 않고 클라우드 샌드박스를 사용하세요.

## 로컬에서 시작하기

[CLI를 설치](../sandboxes-cli/install.md)하고 Docker에 로그인합니다.

```console
$ sbx login
```

터미널에서 에이전트가 작업할 프로젝트 디렉터리를 엽니다. 에이전트는 이 디렉터리의 파일을 편집할 수 있습니다.

아래에서 에이전트를 선택하세요. [선불 추론 크레딧](../subscription-billing/plans/docker-sandboxes.md#add-funds)으로 [Docker AI Models](models.md)를 사용하거나, API 키 또는 지원되는 구독으로 자신의 모델 제공업체를 연결할 수 있습니다.

=== "Claude Code"

    Docker AI Models를 사용하려면 `docker/inference` [키트](kits/index.md)를 추가합니다.

    ```console
    $ sbx run --name first-local --kit docker/inference claude
    ```

    Anthropic API 키를 사용하려면 프롬프트에서 [키를 시크릿으로 저장](../sandboxes-cli/configuration/credentials/index.md#store-a-secret)한 다음 Claude Code를 시작합니다.

    ```console
    $ sbx secret set anthropic
    $ sbx run --name first-local claude
    ```

    Claude 구독을 사용한다면 `sbx run --name first-local claude`를 실행하고 Claude Code 프롬프트에서 `/login`을 입력합니다.

=== "Codex"

    Docker AI Models를 사용하려면 `docker/inference` [키트](kits/index.md)를 추가합니다.

    ```console
    $ sbx run --name first-local --kit docker/inference codex
    ```

    OpenAI API 키를 사용하려면 프롬프트에서 [키를 시크릿으로 저장](../sandboxes-cli/configuration/credentials/index.md#store-a-secret)한 다음 Codex를 시작합니다.

    ```console
    $ sbx secret set openai
    $ sbx run --name first-local codex
    ```

    ChatGPT 구독을 사용하려면 API 키 명령 대신 `sbx secret set openai --oauth`를 실행한 다음 Codex를 시작합니다.

=== "OpenCode"

    Docker AI Models를 사용하려면 `docker/inference` [키트](kits/index.md)를 추가합니다.

    ```console
    $ sbx run --name first-local --kit docker/inference opencode
    ```

    OpenAI API 키를 사용하려면 프롬프트에서 [키를 시크릿으로 저장](../sandboxes-cli/configuration/credentials/index.md#store-a-secret)한 다음 OpenCode를 시작합니다.

    ```console
    $ sbx secret set openai
    $ sbx run --name first-local opencode
    ```

    OpenCode는 저장된 키를 감지합니다. 모델 선택기에서 OpenAI를 선택하거나 [다른 제공업체를 구성](../sandboxes-cli/agents/opencode.md#authentication)하세요.

CLI가 [네트워크 정책](network-access.md#starting-policies)을 묻는 메시지를 표시하면 **Balanced**를 선택해 일반적인 개발 서비스에 대한 연결을 허용합니다.

에이전트의 프롬프트가 나타나면 샌드박스 안에서 작업하고 있는 것입니다. 에이전트가 설치하는 도구는 샌드박스 안에 머무릅니다. 프로젝트 파일에 대한 편집은 편집기에 나타납니다.

### 로컬 샌드박스로 돌아가기

에이전트를 종료한 뒤에도 터미널에서 같은 샌드박스를 다시 열 수 있습니다.

```console
$ sbx run --name first-local
```

샌드박스가 더 이상 필요하지 않으면 `sbx rm first-local`을 실행합니다. 그러면 샌드박스 자체의 파일이 삭제됩니다. 공유한 프로젝트 디렉터리의 변경 사항은 컴퓨터에 남습니다.

## 클라우드 샌드박스 사용해 보기

클라우드 샌드박스는 컴퓨터가 오프라인인 동안에도 계속 작업할 수 있습니다. 시작하려면 CLI에서 사용하는 Docker 계정의 [요금제를 선택](../sandboxes-web/signup.md#choose-a-plan)하세요. sbx flex와 sbx + 모두 [종량제 컴퓨팅](#use-pay-as-you-go-compute)을 제공합니다. sbx + 요금제에는 추가 컴퓨팅 요금이 없는 클라우드 샌드박스 하나도 포함됩니다.

### 요금제에 포함된 샌드박스 사용하기

Docker AI Models를 사용하려면 [웹 콘솔에서 샌드박스를 시작](../sandboxes-web/start.md)합니다. 에이전트와 모델을 선택한 다음 컴퓨팅 크기로 **Included**를 선택합니다.

Anthropic API 키로 Claude Code를 실행하려면 CLI(`sbx` v0.57.0 이상)에서 `--type included`를 사용합니다.

```console
$ sbx --cloud secret set anthropic
$ sbx run --cloud --type included claude
```

CLI에서 에이전트를 `--kit docker/inference`와 함께 사용하려면 [종량제 컴퓨팅](#use-pay-as-you-go-compute)이 필요합니다. [요금제에 포함된 컴퓨팅에서 실행할 수 있는 키트](../sandboxes-cli/cloud/usage.md#choose-resources-and-platform)를 참고하세요.

### 종량제 컴퓨팅 사용하기

Docker가 관리하는 인프라에서 별도의 샌드박스를 시작하려면 `--cloud`를 추가합니다. [컴퓨팅 요금은 크기와 실행 시간에 따라 달라집니다](../subscription-billing/plans/docker-sandboxes.md#sandbox-compute). 예제에서는 기본 [1시간 제한](../sandboxes-cli/cloud/lifetimes.md#set-a-deadline)을 사용합니다.

=== "Claude Code"

    Docker AI Models를 사용하려면 다음을 실행합니다.

    ```console
    $ sbx --cloud run --name first-cloud --kit docker/inference claude
    ```

    Anthropic API 키를 사용하려면 [클라우드 시크릿 저장소](credentials/storage.md)에 저장하고 Claude Code를 시작합니다.

    ```console
    $ sbx --cloud secret set anthropic
    $ sbx --cloud run --name first-cloud claude
    ```

=== "Codex"

    Docker AI Models를 사용하려면 다음을 실행합니다.

    ```console
    $ sbx --cloud run --name first-cloud --kit docker/inference codex
    ```

    OpenAI API 키를 사용하려면 [클라우드 시크릿 저장소](credentials/storage.md)에 저장하고 Codex를 시작합니다.

    ```console
    $ sbx --cloud secret set openai
    $ sbx --cloud run --name first-cloud codex
    ```

    ChatGPT 구독을 사용하려면 API 키 명령 대신 `sbx --cloud secret set openai --oauth`를 실행한 다음 Codex를 시작합니다.

=== "OpenCode"

    Docker AI Models를 사용하려면 다음을 실행합니다.

    ```console
    $ sbx --cloud run --name first-cloud --kit docker/inference opencode
    ```

    OpenAI API 키를 사용하려면 [클라우드 시크릿 저장소](credentials/storage.md)에 저장하고 OpenCode를 시작합니다.

    ```console
    $ sbx --cloud secret set openai
    $ sbx --cloud run --name first-cloud opencode
    ```

    OpenCode 모델 선택기에서 OpenAI를 선택합니다.

클라우드 샌드박스는 로컬 프로젝트 파일 없이 시작됩니다. 샌드박스에서 저장소를 클론하거나 [컴퓨터에서 파일을 복사](../sandboxes-cli/cloud/usage.md#transfer-files)하세요.

연결을 끊고 에이전트를 계속 실행하려면 `Ctrl+\`를 누릅니다. 다시 연결하려면 `sbx --cloud attach first-cloud`를 실행합니다.

샌드박스가 실행되는 동안에는 컴퓨팅 요금이 계속 부과됩니다. 시간이 다 되면 샌드박스가 삭제될 수 있으므로 기한 전에 [작업을 저장](lifecycle.md#keep-your-files)하세요.

작업이 끝나면 `sbx --cloud stop first-cloud`를 실행하고 `sbx --cloud ls`로 상태를 확인합니다. 샌드박스를 제거하려면 `sbx --cloud rm first-cloud`를 실행합니다.

## 다음에 볼 내용

- [Docker Sandboxes 학습 경로](https://docs.docker.com/learn/paths/get-started-with-docker-sandboxes/)를 따라가며 자신의 프로젝트에서 에이전트가 샌드박스 안에서 접근할 수 있는 것을 살펴봅니다.
- [파일이 저장되는 위치](workspaces.md)와 변경 사항을 보존하는 방법을 알아봅니다.
- [샌드박스를 클라우드로 옮겨](local-handoff.md) 샌드박스 안에 설치된 도구와 저장된 파일을 복사합니다. 공유한 프로젝트 디렉터리는 컴퓨터에 남습니다.
- [로컬 샌드박스와 클라우드 샌드박스](local-and-cloud.md)를 비교해 각 환경에서 에이전트가 사용할 수 있는 파일과 리소스를 확인합니다.
- [키트](kits/index.md)를 살펴보고 에이전트에 추가 도구를 제공하거나 팀을 위한 환경을 패키징합니다.
