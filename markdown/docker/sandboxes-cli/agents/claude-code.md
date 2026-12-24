<!-- 원문: https://docs.docker.com/sandboxes-cli/agents/claude-code/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Claude Code

다음 지침은 로컬 샌드박스에 적용됩니다. 클라우드에서 Claude Code를 시작하려면 [클라우드 샌드박스 시작하기](../cloud/index.md#get-started)를 참고하세요.

공식 문서: [Claude Code](https://code.claude.com/docs)

## 빠른 시작

프로젝트 디렉터리를 지정하여 샌드박스에서 Claude Code를 시작합니다.

```console
$ sbx run claude ~/my-project
```

현재 디렉터리에서 특정 프롬프트로 Claude를 시작하려면 다음과 같이 합니다.

```console
$ sbx run --name my-sandbox claude -- "Add error handling to the login function"
```

`--` 뒤의 모든 내용은 Claude Code에 직접 전달됩니다. `-- "$(cat prompt.txt)"`로 파일의 프롬프트를 전달할 수도 있습니다.

[마운트 없는 샌드박스](../usage.md#choose-a-workspace)를 만들려면 작업 공간 경로 없이 `sbx create`를 사용한 다음 이름으로 연결하세요.

## 샌드박스 제거 후 대화 보존하기

로컬 샌드박스를 제거하고 다시 만들 때 Claude Code 대화를 유지하려면 샌드박스를 만들 때 세션 믹스인을 추가하세요. 명령과 대화를 재개하는 단계는 [Claude Code 및 Codex 대화 보존하기](../use-kits.md#preserve-claude-code-and-codex-conversations)를 참고하세요.

## 인증

Docker 추론 크레딧을 사용하려면 [추론 키트로 시작](../start.md#use-docker-inference)하세요.

기본 Anthropic 모델을 사용하려면 Claude Code에 Anthropic API 키 또는 Claude 구독이 필요합니다. 다른 모델은 [로컬 모델 사용하기](#use-a-local-model)를 참고하세요.

**API 키**: [저장된 시크릿](../configuration/credentials/index.md#store-a-secret)을 사용하여 키를 저장하세요.

```console
$ sbx secret set anthropic
```

**Claude 구독**: API 키가 설정되어 있지 않으면 Claude Code 안에서 `/login` 명령을 사용하여 OAuth로 인증하세요.

## 구성

샌드박스는 `~/.claude` 같은 호스트의 사용자 수준 구성을 가져오지 않습니다. 작업 디렉터리의 프로젝트 수준 구성만 샌드박스 안에서 사용할 수 있습니다. 해결 방법은 [샌드박스가 사용자 수준 에이전트 구성을 사용하지 않는 이유는 무엇인가요?](../faq.md#why-doesnt-the-sandbox-use-my-user-level-agent-configuration)를 참고하세요.

### 원격 제어

샌드박스 안에서 Claude Code의 `/remote-control` 명령을 사용하려면 [`claude.remoteControl`](../configuration/settings.md#clauderemotecontrol)을 켜세요.

```console
$ sbx settings set claude.remoteControl true
```

Remote Control 환경과 세션 자격 증명은 호스트에 남습니다. Docker Sandboxes는 원격에서 제공된 환경 변수나 MCP 구성을 샌드박스로 전달하지 않습니다. 프록시가 실행 중인 샌드박스에 Remote Control 자격 증명을 제공하지 않게 하려면 `claude.remoteControl`을 `false`로 설정하세요.

### Claude in Chrome

Claude in Chrome을 사용하면 샌드박스의 Claude Code가 호스트 브라우저의 탭으로 작업할 수 있습니다. 접근은 기본적으로 꺼져 있습니다. 사용하려면 다음과 같이 합니다.

1. 호스트 브라우저에 Claude in Chrome 확장을 설치하고 로그인합니다. 확장과 Claude Code의 구독 OAuth 로그인에 같은 계정을 사용하세요. 조직에서 확장을 허용해야 합니다. API 키만으로는 충분하지 않습니다.
2. 호스트에서 [`claude.chrome`](../configuration/settings.md#claudechrome)을 활성화합니다.

    ```console
    $ sbx settings set claude.chrome true
    ```

3. Claude 샌드박스에서 `--chrome`으로 Claude Code를 시작합니다.

    ```console
    $ sbx run --name <sandbox-name> -- --chrome
    ```

Claude에게 탭을 열거나, 페이지로 이동하거나, 페이지 내용을 읽도록 요청하세요. Docker Sandboxes는 샌드박스 안에 토큰을 노출하지 않고 저장된 Claude OAuth 로그인으로 브라우저 연결을 인증합니다.

이후의 브라우저 연결을 차단하려면 호스트에서 다음을 실행하세요.

```console
$ sbx settings set claude.chrome false
```

이렇게 하면 샌드박스를 다시 만들지 않고도 실행 중인 샌드박스의 새 연결이 차단됩니다. 이미 맺어진 브라우저 연결은 끊지 않습니다. 활성 접근 권한을 취소하려면 기존 Claude 브라우저 세션을 종료하세요.

### 기본 시작 명령

추가 인수가 없으면 샌드박스는 다음을 실행합니다.

```text
claude --dangerously-skip-permissions
```

권한 설정을 검토하려면 Claude Code에서 `/permissions`를 사용하세요. 이후 샌드박스에 다른 시작 명령을 선택하려면 [환경 파일](../configuration/environment-files.md#set-the-launch-command)이나 [자신의 워크로드 키트](../../sandboxes/kits/author/build-an-agent.md)에서 설정하세요.

`--` 뒤의 첫 번째 인수가 플래그이면(`-`로 시작하면) 인수가 기본 플래그 뒤에 추가되므로 `--dangerously-skip-permissions`가 유지됩니다.

```console
$ sbx run --name <sandbox-name> -- -c   # runs claude --dangerously-skip-permissions -c
```

프롬프트와 하위 명령은 [에이전트에 인수 전달하기](../usage.md#pass-arguments-to-an-agent)를 참고하세요.

사용할 수 있는 옵션은 [Claude Code CLI 레퍼런스](https://code.claude.com/docs/en/cli-reference)를 참고하세요.

## 에이전트 보기

Claude Code의 [에이전트 보기](https://code.claude.com/docs/en/agent-view)는 작업을 병렬로 실행하는 백그라운드 세션을 시작합니다. 변경 사항을 샌드박스 안에 유지하려면 [클론 모드](../workflows/git.md#clone-mode)와 함께 사용하세요.

```console
$ sbx run --clone claude . -- agents
```

`agents` 하위 명령에서 권한 우회(bypass-permissions) 모드를 사용하려면 플래그를 명시적으로 전달하세요.

```console
$ sbx run --clone claude . -- --dangerously-skip-permissions agents
```

동시에 작업을 실행하려면 각 백그라운드 세션에 별도의 워크트리나 클론이 필요합니다. 브랜치만으로는 한 작업 디렉터리에서의 편집이 격리되지 않습니다. Claude Code가 작업 디렉터리를 관리하는 방식은 작업, 구성, 프로젝트 지침에 따라 달라집니다. `--clone` 플래그는 이 동작을 제어하지 않습니다. 샌드박스 안에서 작업마다 별도의 워크트리를 만들도록 Claude Code에 요청하세요.

세션이 만든 브랜치를 검토하려면 호스트에서 `sandbox-<sandbox-name>` 원격 저장소를 페치하세요.

```console
$ git fetch sandbox-<sandbox-name>
$ git diff main..sandbox-<sandbox-name>/<branch>
```

클론 모드에 대한 자세한 내용은 [Git 워크플로](../workflows/git.md)를 참고하세요.

## 기본 이미지

샌드박스는 `docker/sandbox-templates:claude-code`를 사용합니다. 이 기본 이미지 위에 자신의 이미지를 빌드하려면 [기본 이미지](../../sandboxes/kits/author/base-images.md)를 참고하세요.

## 로컬 모델 사용하기

로컬 모델, 호스팅 제공자, 사용자 지정 추론 엔드포인트는 [로컬 및 호스팅 모델 사용하기](../configuration/models.md)를 참고하세요.
