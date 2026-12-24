<!-- 원문: https://docs.docker.com/sandboxes-cli/configuration/settings/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Sandboxes 설정

`sbx settings`를 사용하여 클립보드 접근, 키트 소스, 샌드박스 생성 기본값 등 호스트의 Docker Sandboxes를 구성합니다. 설정은 모든 로컬 샌드박스에 적용됩니다. 프로젝트별 구성에는 [환경 파일](environment-files.md)을 사용하세요.

이 명령들은 로컬 데몬을 통해 설정을 읽고 쓰며, 필요하면 데몬을 시작합니다. 재정의한 값은 CLI를 다시 호출하거나 데몬을 다시 시작해도 유지됩니다.

## 설정 보기

설정을 유효 값, 유형, 소스, 설명과 함께 나열합니다.

```console
$ sbx settings ls
```

긴 값과 설명은 표에서 잘립니다. 전체 텍스트를 보려면 `sbx settings ls --no-trunc`를, JSON 출력을 얻으려면 `sbx settings ls --json`을 사용합니다. JSON 레코드에는 기본값과, 있는 경우 환경 변수 이름도 포함됩니다.

설정 하나를 확인하려면 다음과 같이 합니다.

```console
$ sbx settings get clipboard.imagePaste
false
$ sbx settings get clipboard.imagePaste --json
```

기본적으로 `get`은 유효 값만 출력합니다. 소스와 기본값을 포함한 전체 설정 레코드를 보려면 `--json` 또는 `--format yaml`을 사용합니다.

## 설정 변경하기

설정 키와 필요한 유형의 값을 전달하여 재정의를 설정합니다. 예를 들어 샌드박스에서 실행되는 에이전트가 호스트 클립보드의 이미지를 읽도록 허용하려면 다음과 같이 합니다.

```console
$ sbx settings set clipboard.imagePaste true
```

JSON 값은 셸이 그대로 전달하도록 인수를 따옴표로 감쌉니다. 다음 예시는 Docker Hub와 조직의 GitHub 저장소에 있는 키트를 허용합니다.

```console
$ sbx settings set kit.allowedSources '["docker.io/","github.com/myorg/"]'
```

JSON 배열과 객체는 전체 값을 대체합니다. 유지할 항목을 모두 포함하세요.

`unset`으로 재정의를 제거합니다.

```console
$ sbx settings unset clipboard.imagePaste
```

설정은 환경 변수가 설정되어 있으면 그 값으로, 아니면 기본값으로 돌아갑니다. 기본 제공 기본값과 같은 값을 설정해도 저장된 재정의가 제거됩니다.

### 값의 우선순위

각 설정에는 사용할 수 있는 첫 번째 값이 적용됩니다.

1. 설정에 환경 변수가 있는 경우 그 환경 변수
2. `sbx settings set`으로 기록한 사용자 재정의
3. 기본 제공 기본값

`sbx settings ls`의 `SOURCE` 열은 선택된 소스를 `envvar`, `override`, `default`로 표시합니다. 환경 변수가 우선하는 경우에도 `set`은 저장된 재정의를 업데이트하고 유효 값이 바뀌지 않은 이유를 알려 줍니다. `unset`은 환경 변수가 아니라 저장된 재정의만 제거합니다.

### 변경 사항이 적용되는 시점

대부분의 변경 사항은 약 5초 안에 적용됩니다. `RESTART` 열에 `yes`로 표시된 설정은 기존 데몬 측 소비자에 적용하려면 데몬을 다시 시작해야 합니다.

```console
$ sbx daemon restart
```

`set`과 `unset` 명령은 필요할 때 다시 시작하라는 알림을 출력합니다. 일부 설정은 샌드박스를 만들 때만 적용됩니다. 예를 들어 템플릿 기본값이나 디스크 크기를 바꿔도 기존 샌드박스는 업데이트되지 않습니다. 프록시 설정은 CLI 요청, 데몬 트래픽, 샌드박스 트래픽마다 적용 시점이 다릅니다. [프록시 변경 사항이 적용되는 시점](upstream-proxy.md#when-changes-take-effect)을 참고하세요.

## 환경 변수

일부 설정에는 해당하는 환경 변수가 있으며 아래 레퍼런스 항목에 나와 있습니다. 이 변수들은 호스트의 Docker Sandboxes를 구성합니다. 샌드박스 안의 환경 변수를 설정하지는 않습니다.

데몬은 시작할 때 환경 변수를 상속합니다. 첫 `sbx` 명령을 실행하기 전에 변수를 내보내거나, 변수를 설정한 셸에서 기존 데몬을 다시 시작하세요. 예를 들면 다음과 같습니다.

```console
$ export DOCKER_SANDBOXES_TLS_ALLOW_NEGATIVE_SERIAL=true
$ sbx daemon restart
$ sbx settings get tls.allowNegativeSerial
true
```

셸 환경을 바꿔도 실행 중인 데몬의 환경은 바뀌지 않습니다. 평소 다시 시작하지 않아도 적용되는 설정도 마찬가지입니다. 저장된 재정의나 기본값으로 돌아가려면 변수를 제거하고 다시 시작합니다.

```console
$ unset DOCKER_SANDBOXES_TLS_ALLOW_NEGATIVE_SERIAL
$ sbx daemon restart
```

설정을 로컬에서 읽는 CLI 작업은 호출할 때마다 자체 환경을 사용합니다. 이러한 변수를 사용할 때는 CLI와 데몬의 환경을 일관되게 유지하세요. `sbx settings set`으로 영구 재정의를 설정하면 셸마다 변수를 내보낼 필요가 없습니다.

### 폐기된 환경 변수 재정의 마이그레이션하기

Docker Sandboxes v0.55는 다음 표의 환경 변수 재정의를 무시합니다. 업그레이드하기 전에 필요한 값을 `sbx settings set`으로 저장하세요. 예를 들어 변수가 아직 설정되어 있는 Bash 또는 Zsh 셸에서는 다음과 같이 합니다.

```console
$ sbx settings set clipboard.imagePaste "$DOCKER_SANDBOXES_CLIPBOARD_IMAGE_PASTE"
```

JSON 배열과 객체가 하나의 인수로 보존되도록 값을 따옴표로 감쌉니다. 값을 저장한 후에는 셸 시작 파일이나 서비스 구성에서 폐기된 내보내기를 제거하세요.

| 폐기된 환경 변수 | 설정 키 |
| --- | --- |
| `DOCKER_SANDBOXES_CLIPBOARD_IMAGE_PASTE` | `clipboard.imagePaste` |
| `DOCKER_SANDBOXES_KIT_ALLOWED_SOURCES` | `kit.allowedSources` |
| `DOCKER_SANDBOXES_KIT_ALLOW_LOCAL` | `kit.allowLocalKits` |
| `DOCKER_SANDBOXES_KIT_IGNORE_TLOG` | `kit.ignoreTransparencyLog` |
| `DOCKER_SANDBOXES_KIT_REQUIRE_SIGNATURE` | `kit.requireSignature` |
| `DOCKER_SANDBOXES_KIT_TRUSTED_SIGNERS` | `kit.trustedSigners` |
| `DOCKER_SANDBOXES_MODEL_PROVIDERS` | `model.providers` |
| `DOCKER_SANDBOXES_SSH_AUTO_CREATE` | `ssh.autoCreate` |
| `DOCKER_SANDBOXES_SSH_DEFAULT_AGENT` | `ssh.defaultAgent` |
| `DOCKER_SANDBOXES_SSH_DEFAULT_TEMPLATE` | `ssh.defaultTemplate` |
| `DOCKER_SANDBOXES_SSH_WORKSPACE_ROOT` | `ssh.workspaceRoot` |


업그레이드하기 전에 키트 소스 제한, 신뢰할 수 있는 서명자, 서명 요구 사항을 모두 보존하세요. 저장된 설정이나 관리자 정책이 없으면 로컬 키트가 허용되고 서명은 선택 사항입니다. 관리자 제약은 계속 적용됩니다.

SSH 설정을 변경한 후에는 `sbx daemon restart`로 데몬을 다시 시작하세요. 지원되는 다른 환경 변수 바인딩은 바뀌지 않았습니다.

## 설정 레퍼런스

각 항목에는 재정의하기 전의 기본 제공 기본값이 나와 있습니다. 환경 변수는 설정에 직접 해당하는 변수가 있을 때만 표시됩니다. 설치된 버전에서 지원하는 값을 확인하려면 `sbx settings ls`를 사용하세요.

### 에이전트와 호스트 접근

#### browser.enabled

- 유형: boolean
- 기본값: true

샌드박스의 프로세스가 호스트 브라우저에서 URL을 열지 못하게 하려면 `false`로 설정합니다.

```console
$ sbx settings set browser.enabled false
```

이렇게 하면 localhost로 리디렉션하는 샌드박스 안의 OAuth 로그인도 차단됩니다.

#### clipboard.imagePaste

- 유형: boolean
- 기본값: false

이 설정을 켜면 `Ctrl+V`로 스크린샷과 기타 호스트 클립보드 이미지를 Claude Code, Codex 같은 에이전트에 붙여 넣을 수 있습니다. 텍스트 붙여넣기에는 이 설정이 필요하지 않습니다.

```console
$ sbx settings set clipboard.imagePaste true
```

샌드박스의 프로세스가 붙여넣기를 요청하면 호스트 프록시가 클립보드 이미지를 읽어 `image/png`로 반환합니다. 64 MiB보다 큰 이미지는 빈 클립보드로 나타납니다. 프록시는 클립보드 내용을 캐시하거나 로그에 기록하지 않습니다.

변경 사항은 몇 초 안에 실행 중인 샌드박스에 적용됩니다. 이미지 붙여넣기를 끄려면 값을 `false`로 설정합니다.

#### clipboard.textCopy

- 유형: boolean
- 기본값: false

호스트에서 이 설정을 켜면 로컬 샌드박스의 프로세스가 호스트 클립보드로 텍스트를 복사할 수 있습니다.

```console
$ sbx settings set clipboard.textCopy true
```

Docker Sandboxes가 제공하는 `xclip` 명령이 포함된 샌드박스를 대상으로 호스트에서 다음 예시를 실행합니다. Linux에서는 호스트에 그래픽 세션과 클립보드 도구(Wayland의 `wl-copy`, X11의 `xclip` 등)도 필요합니다.

```console
$ sbx exec --tty my-sandbox sh -c 'printf "%s" "Hello from sandbox" | xclip -selection clipboard'
```

호스트 애플리케이션에 붙여 넣어 명령이 텍스트를 복사했는지 확인합니다. 변경 사항은 몇 초 안에 실행 중인 샌드박스에 적용됩니다. 이후의 쓰기를 차단하려면 값을 `false`로 설정합니다. 이 설정이 터미널의 복사 및 붙여넣기와 어떤 관계인지는 [호스트 클립보드 격리](../../sandboxes/security/isolation.md#host-clipboard)를 참고하세요.

#### claude.chrome

- 유형: boolean
- 기본값: false

이 설정을 켜면 샌드박스에서 실행되는 Claude Code가 Claude in Chrome을 통해 호스트 브라우저 탭에 접근할 수 있습니다.

```console
$ sbx settings set claude.chrome true
```

변경 사항은 실행 중인 샌드박스의 새 브라우저 연결에 적용됩니다. 이후의 연결을 차단하려면 `false`로 설정합니다. 이미 설정된 연결은 Claude 브라우저 세션을 끝낼 때까지 활성 상태로 유지됩니다. 인증 요구 사항과 설정 방법은 [Claude in Chrome](../agents/claude-code.md#claude-in-chrome)을 참고하세요.

#### claude.remoteControl

- 유형: boolean
- 기본값: false

샌드박스 안에서 Claude Code의 `/remote-control` 명령을 사용하기 전에 이 설정을 켭니다.

```console
$ sbx settings set claude.remoteControl true
```

Docker Sandboxes는 Remote Control 환경 및 세션 자격 증명을 호스트에 보관합니다. 샌드박스는 자리표시자를 받으며, 프록시는 이 설정이 활성화되어 있는 동안 해당 자격 증명이 속한 환경이나 세션에만 실제 자격 증명을 제공합니다. 원격으로 제공된 환경 변수와 MCP 구성은 샌드박스로 전달되지 않습니다.

프록시가 Remote Control 자격 증명을 제공하지 않게 하려면 `false`로 설정합니다. 변경 사항은 실행 중인 샌드박스의 요청에 적용됩니다. [Claude Code 원격 제어](../agents/claude-code.md#remote-control)를 참고하세요.

#### env.rememberHostCommands

- 유형: boolean
- 기본값: false

신뢰할 수 있는 환경 파일을 반복해서 실행하며, 호스트 명령이 바뀔 때까지 한 번만 승인하려는 경우에 사용합니다.

```console
$ sbx settings set env.rememberHostCommands true
```

첫 번째 승인은 여전히 필요합니다. 명령은 샌드박스 밖의 호스트에서 사용자의 권한으로 실행됩니다. 호출할 때마다 승인을 요구하려면 설정을 `false`로 두고, 한 번의 호출만 승인하려면 `--force`를 사용하세요. [환경 수명 주기 명령](environment-files.md#lifecycle)을 참고하세요.

#### mounts.allowSensitiveState

- 유형: boolean
- 기본값: false

로컬 샌드박스는 해석된 경로가 Docker Sandboxes의 구성, 상태, 파일 시스템 자격 증명 디렉터리와 겹치는 호스트 마운트를 거부합니다. 여기에는 읽기 전용 마운트와, 보호된 디렉터리가 들어 있는 홈 디렉터리 같은 넓은 작업 공간도 포함됩니다.

보호된 경로에는 `sbx`가 [자격 증명 바인딩](credentials/index.md#credential-bindings)을 저장하는 `credentials.yaml`이 있는 디렉터리가 포함됩니다. macOS와 Linux에서 이 디렉터리는 `~/.config/sbx`이며, `XDG_CONFIG_HOME`을 설정했다면 `$XDG_CONFIG_HOME/sbx`입니다. Windows에서는 `%APPDATA%\sbx`입니다.

예를 들어 `~/.config`에 보호된 `sbx` 디렉터리가 들어 있으면 `sbx`는 이 디렉터리의 마운트를 거부합니다. `~/.config/nvim`처럼 필요한 하위 디렉터리만 마운트하세요.

보호된 디렉터리에 대한 접근을 허용하려면 샌드박스를 만들거나, 마운트를 추가하거나, 키트 변경으로 보호된 마운트를 도입하기 전에 이 설정을 활성화합니다.

```console
$ sbx settings set mounts.allowSensitiveState true
```

[조직 파일 시스템 정책](../../ai-governance/organization/policies/filesystem.md)은 계속 적용되며, 이 설정이 활성화되어 있어도 마운트를 차단할 수 있습니다. 이 설정을 활성화하면 민감한 호스트 데이터가 샌드박스의 프로세스에 노출될 수 있습니다.

보호된 디렉터리와 겹치는 이후의 마운트를 차단하려면 `false`로 설정합니다.

```console
$ sbx settings set mounts.allowSensitiveState false
```

이 설정을 비활성화해도 이미 허용된 마운트를 통한 접근은 취소되지 않습니다. 접근을 철회하려면 해당 마운트를 제거하거나 샌드박스를 제거하세요. 보호된 마운트가 있는 샌드박스를 만들거나 다시 만들려면 설정을 다시 활성화해야 합니다.

#### sandbox.fuse

- 유형: boolean
- 기본값: true

로컬 샌드박스에서 프로세스가 FUSE 파일 시스템을 마운트할 수 있도록 `/dev/fuse`를 노출하고 `SYS_ADMIN` 기능(capability)을 부여합니다. 앞으로 만드는 샌드박스에서 FUSE 접근을 비활성화하려면 `false`로 설정합니다.

```console
$ sbx settings set sandbox.fuse false
```

변경 사항은 새로 만든 샌드박스에만 적용됩니다. 기존 샌드박스는 다시 시작한 후에도 FUSE 구성을 유지합니다. 샌드박스 하나의 접근을 비활성화하려면 해당 환경 파일에서 [`sandboxOptions.fuse`](environment-files.md#sandboxoptions)를 `false`로 설정합니다. 이 설정이 `false`이면 환경 파일에서 FUSE 접근을 활성화할 수 없습니다. 클라우드 샌드박스는 FUSE를 지원하지 않습니다.

#### ssh.agentForwardingEnabled

- 유형: boolean
- 기본값: true

샌드박스가 Git 인증과 커밋 서명을 포함하여 호스트 SSH 에이전트에 서명을 요청할 수 없게 하려면 `false`로 설정합니다.

```console
$ sbx settings set ssh.agentForwardingEnabled false
$ sbx daemon restart
```

데몬을 다시 시작하면 기존 전달자(forwarder)에 변경 사항이 적용됩니다. 전달이 활성화되어 있으면 개인 키는 호스트에 남아 있지만, 샌드박스의 프로세스가 에이전트에 키 사용을 요청할 수 있습니다. [SSH 에이전트 자격 증명](../workflows/git.md#configure-ssh-agent-forwarding)을 참고하세요.

#### ssh.agentSocketPath

- 유형: string
- 기본값: 빈 문자열

어떤 셸에서 샌드박스를 시작하든 모든 샌드박스가 비밀번호 관리자의 에이전트 같은 동일한 호스트 SSH 에이전트를 사용해야 한다면 고정 경로를 사용합니다.

```console
$ sbx settings set ssh.agentSocketPath "$SSH_AUTH_SOCK"
$ sbx daemon restart
```

`SSH_AUTH_SOCK`이 원하는 에이전트를 가리키는 셸에서 실행하세요. 이 명령은 변수에 대한 참조가 아니라 해당 경로를 저장합니다.

이 설정이 비어 있으면 Docker Sandboxes는 각 클라이언트가 제공하는 `SSH_AUTH_SOCK` 값을 사용합니다. Windows에서는 `SSH_AUTH_SOCK`도 설정되어 있지 않으면 `\\.\pipe\openssh-ssh-agent` 명명된 파이프를 사용합니다. 이는 Windows OpenSSH와, 이 파이프를 제공하는 경우 1Password의 SSH 에이전트에서 작동합니다. 호스트 에이전트가 실행 중이어야 합니다. 다른 에이전트를 사용하려면 `SSH_AUTH_SOCK`을 설정하거나 `ssh.agentSocketPath`를 구성하세요.

`sbx settings unset ssh.agentSocketPath`로 고정 경로를 제거하고 데몬을 다시 시작하여 기존 전달자를 업데이트합니다.

### 클론 모드 Git 원격 저장소

#### clone.originFromSource

- 유형: boolean
- 기본값: false

로컬 클론 모드 샌드박스의 `origin`이 `/run/sandbox/source`에 있는 읽기 전용 호스트 저장소를 가리키게 하려면 호스트에서 `true`로 설정합니다.

```console
$ sbx settings set clone.originFromSource true
```

기본적으로 샌드박스는 호스트의 `origin` URL을 상속합니다. 이 설정은 `origin`만 변경하며, 전달된 다른 원격 저장소는 바뀌지 않습니다. 샌드박스 안에서 `git fetch origin`은 병합하거나 리베이스할 수 있도록 커밋된 호스트 변경 사항을 가져옵니다. 샌드박스는 읽기 전용 호스트 저장소로 푸시할 수 없습니다.

변경 사항은 다음에 샌드박스를 시작할 때 적용됩니다. 상속된 호스트 `origin` URL을 복원하려면 `false`로 설정하고 샌드박스를 다시 시작하세요. 이 설정에는 재정의용 환경 변수가 없습니다.

#### clone.legacyTcpRemote

- 유형: boolean
- 기본값: false

원격 저장소의 `uploadpack` 설정을 무시하여 기본 데몬 소켓 전송을 사용할 수 없는 Git 클라이언트에만 `true`로 설정합니다.

```console
$ sbx settings set clone.legacyTcpRemote true
```

변경 사항은 다음에 샌드박스를 시작할 때 적용됩니다. 이 설정에는 재정의용 환경 변수가 없으며 `sbx settings ls`에도 나타나지 않습니다. 값을 확인하려면 `sbx settings get clone.legacyTcpRemote`를 사용하세요.

TCP 호환 모드는 호스트의 다른 로컬 계정이 접근할 수 있는 인증 없는 localhost Git 포트를 통해 저장소와 그 기록을 노출합니다. 데몬 소켓을 사용하려면 `false`로 두세요. [샌드박스 원격 저장소 동작](../workflows/git.md#sandbox-remote-behavior)을 참고하세요.

### 이미지와 스토리지

#### platform.images.registryMirror

- 유형: string
- 기본값: 빈 문자열

조직이 Docker Hub 풀을 레지스트리 미러를 통해 라우팅하는 경우에 사용합니다. URL 스킴 없이 호스트를 지정하며, 선택적으로 포트와 경로 접두사를 붙입니다.

```console
$ sbx settings set platform.images.registryMirror registry.example.com/docker-remote
```

미러는 Docker Hub로 해석되는 템플릿과 키트 참조에 적용됩니다. 다른 레지스트리에 대한 참조는 바뀌지 않습니다. 값이 비어 있으면 미러링이 비활성화됩니다.

루프백이 아닌 단순 호스트를 지정하면 변경 이후에 만든 샌드박스 안의 Docker 풀도 구성할 수 있습니다. 경로 접두사가 있는 미러는 이러한 풀을 구성하지 않습니다. 인증, 인증서 요구 사항, 기존 샌드박스에 변경 사항을 적용하는 방법은 [레지스트리 미러](registry-mirror.md)를 참고하세요.

#### platform.images.useDHI

- 유형: boolean
- 기본값: false

기본 에이전트 템플릿으로 샌드박스를 만들 때 Docker Hardened Image 변형을 사용하려면 이 설정을 켭니다.

```console
$ sbx settings set platform.images.useDHI true
```

예를 들어 기본 템플릿 `docker/sandbox-templates:claude-code-docker`는 `dhi/sbx-templates:claude-code-docker`가 됩니다. 이미지 태그는 그대로 유지됩니다. 명시적인 `--template`이나 사용자 지정 키트 이미지가 우선합니다.

기존 샌드박스는 자신의 템플릿을 유지합니다. 선택한 이미지 변형을 사용하려면 설정을 변경한 후 샌드박스를 만드세요.

#### sandbox.disk.dockerVolume

- 유형: string
- 기본값: 10g

샌드박스에 `/var/lib/docker` 아래의 Docker 이미지, 컨테이너, 볼륨을 위한 공간이 더 필요하면 이 기본값을 늘립니다. 최솟값은 512 MiB입니다.

```console
$ sbx settings set sandbox.disk.dockerVolume 20g
```

크기는 샌드박스를 만들 때 적용됩니다. 기존 볼륨의 크기를 조정하거나 샌드박스 작업 공간의 크기를 늘리지는 않습니다.

기본값을 바꾸지 않고 샌드박스 하나의 크기만 선택하려면 다음과 같이 합니다.

```console
$ DOCKER_SANDBOXES_DOCKER_SIZE=30g sbx create claude ~/my-project
```

이 변수는 해당 생성 명령에 적용됩니다. `sbx settings get sandbox.disk.dockerVolume`이 보고하는 값은 바뀌지 않습니다.

### 키트

#### kit.allowedSources

- 유형: JSON
- 기본값: [\"docker.io/\"]

원격 레지스트리나 Git 저장소에서 키트를 설치하기 전에 여기에 게시자를 추가합니다. 값이 허용 목록 전체를 대체하므로 계속 필요한 소스는 모두 유지하세요.

```console
$ sbx settings set kit.allowedSources '["docker.io/","github.com/myorg/"]'
```

접두사는 경로 세그먼트 경계에서 일치합니다. `github.com/myorg/`는 해당 조직의 저장소를 허용하지만 `github.com/myorg-other/`는 허용하지 않습니다. `["*"]` 값은 모든 원격 소스를 허용합니다. 로컬 디렉터리와 ZIP 파일은 [kit.allowLocalKits](#kitallowlocalkits)로 제어합니다.

소스 형식과 예시는 [키트 소스 제한하기](../use-kits.md#restrict-kit-sources)를 참고하세요.

#### kit.allowLocalKits

- 유형: boolean
- 기본값: true

키트를 로컬 디렉터리나 ZIP 파일이 아닌 원격 소스에서만 가져오게 하려면 `false`로 설정합니다.

```console
$ sbx settings set kit.allowLocalKits false
```

원격 소스는 여전히 [kit.allowedSources](#kitallowedsources)를 충족해야 합니다. 로컬에서 키트를 개발하는 동안에는 이 설정을 활성화해 두세요. 로컬 키트를 허용하더라도 [kit.requireSignature](#kitrequiresignature)가 활성화되어 있으면 서명 요구 사항이 면제되지 않습니다.

#### kit.requireSignature

- 유형: boolean
- 기본값: false

서명되지 않은 키트와 서명이 신뢰할 수 있는 서명자와 일치하지 않는 키트를 거부하려면 이 설정을 켭니다. 먼저 [kit.trustedSigners](#kittrustedsigners)를 구성한 다음 서명을 필수로 설정합니다.

```console
$ sbx settings set kit.requireSignature true
```

v3 키트에는 서명된 OCI 이미지를 사용하세요. 로컬 디렉터리와 Git 소스는 v3 서명을 지원하지 않습니다. [키트 서명 검증하기](../use-kits.md#verify-kit-signatures)를 참고하세요.

v2 키트에서 서명은 키트의 `spec.yaml`과 `files/` 콘텐츠를 대상으로 합니다. 이미지 태그를 고정하거나 키트의 명령이 수행하는 다운로드를 검증하지는 않습니다. ZIP 키트는 검증 가능한 서명을 담을 수 없으므로 거부됩니다.

#### kit.trustedSigners

- 유형: JSON
- 기본값: Docker 직원 ID

키트 서명을 신뢰할 ID나 공개 키를 설정합니다. 값은 JSON 배열입니다. 각 항목은 키리스(keyless) 서명자 또는 공개 키를 나타내며, 서명은 어느 항목과든 일치하면 됩니다.

키리스 서명자에는 ID와 해당 OpenID Connect 발급자를 모두 지정합니다.

```console
$ sbx settings set kit.trustedSigners \
    '[{"identity":"release-bot@example.com","issuer":"https://accounts.google.com"}]'
```

공개 키의 경우는 다음과 같습니다.

```console
$ sbx settings set kit.trustedSigners '[{"key":"/path/to/cosign.pub"}]'
```

각 명령은 목록 전체를 대체합니다. 둘 다 신뢰하려면 하나의 배열에 두 객체를 모두 포함하세요. 기본 정책은 Google의 발급자가 증명한, `@docker.com`으로 끝나는 Docker 직원 ID를 신뢰합니다. 신뢰할 수 있는 서명자를 설정하는 것만으로는 서명이 필수가 되지 않으므로 [kit.requireSignature](#kitrequiresignature)도 활성화하세요.

#### kit.ignoreTransparencyLog

- 유형: boolean
- 기본값: false

키리스 서명을 `--tlog-upload=false`로 만든 비공개 키트에 사용합니다. 이렇게 하면 검증에 공개 Rekor 투명성 로그 항목이 필요하지 않습니다.

```console
$ sbx settings set kit.ignoreTransparencyLog true
```

서명과 서명자 검증은 계속 적용됩니다. 이러한 서명은 투명성 로그 타임스탬프 대신 타임스탬프 기관의 타임스탬프를 제공해야 합니다. 서명 워크플로에서 공개 투명성 로그를 사용한다면 `false`로 두세요. 공개 키로 검증하는 서명에는 영향을 주지 않습니다.

### 자격 증명 전송

#### secret.allowPlaintextHTTP

- 유형: string
- 기본값: none

프록시가 로컬 샌드박스의 평문 HTTP 요청에 호스트 자격 증명을 주입할 수 있는지를 제어합니다.

- `none`(기본값)은 주입을 HTTPS로 제한합니다.
- `localhost`는 `localhost`와 `host.docker.internal`로 향하는 HTTP에도 주입을 허용합니다. HTTP URL에 이 호스트 이름 중 하나를 사용하세요. 루프백 IP 주소에 대한 평문 HTTP 요청은 이 모드에 포함되지 않습니다.
- `all`은 자격 증명의 규칙과 일치하고 네트워크 정책을 통과하는 모든 호스트로 향하는 HTTP에도 주입을 허용합니다.

예를 들어 HTTP를 사용하는 로컬 서비스에 대한 주입을 허용합니다.

```console
$ sbx settings set secret.allowPlaintextHTTP localhost
```

경로상의 업스트림 프록시를 포함하여 평문 HTTP 요청을 관찰할 수 있는 사람은 누구나 자격 증명을 읽을 수 있습니다. 서비스에 필요한 가장 좁은 모드를 사용하세요. 샌드박스의 요청에 레지스트리 자격 증명과 Docker 로그인 토큰을 주입하려면 모든 모드에서 HTTPS가 필요합니다. 관리형 OAuth 토큰 교환에도 HTTPS가 필요합니다.

변경 사항은 다시 시작하지 않아도 실행 중인 로컬 샌드박스에 적용됩니다. HTTPS 전용 주입을 복원하려면 값을 `none`으로 설정하거나 `sbx settings unset secret.allowPlaintextHTTP`를 실행하세요. 허용되는 요청에 관한 자세한 내용은 [자격 증명 주입의 작동 방식](../../sandboxes/credentials/injection.md)을 참고하세요.

### 사용자 지정 시크릿

#### secret.custom.defaultHeaders

- 유형: JSON
- 기본값: [\"Authorization\",\"X-Api-Key\",\"Api-Key\",\"X-Auth-Token\",\"Private-Token\",\"X-Goog-Api-Key\",\"DD-API-KEY\"]

명시적인 헤더 바인딩 없이 저장된 로컬 사용자 지정 시크릿을 프록시가 어떤 요청 헤더에 치환해 넣을지 선택합니다. 값은 HTTP 헤더 이름의 JSON 배열입니다. 예를 들어 이러한 시크릿을 `Authorization`으로 제한하려면 다음과 같이 합니다.

```console
$ sbx settings set secret.custom.defaultHeaders '["Authorization"]'
```

배열은 목록 전체를 대체합니다. 명시적인 `sbx secret set-custom --header` 바인딩을 요구하려면 `[]`로 설정합니다. 그러면 기본값을 따르는 시크릿은 어떤 헤더에도 치환되지 않습니다. 명시적 바인딩과 클라우드 사용자 지정 시크릿은 영향을 받지 않습니다. 바인딩 명령과 프록시가 거부하는 헤더는 [요청 헤더 선택하기](credentials/custom-secrets.md#choose-request-headers)를 참고하세요.

변경 사항은 다시 시작하지 않아도 기존 로컬 샌드박스에 적용됩니다. 설정을 읽을 수 없거나 설정에 잘못된 목록이 들어 있으면, 유효한 설정을 다시 읽을 수 있을 때까지 이 설정에 의존하는 시크릿은 치환되지 않습니다.

### 모델 서버

#### model.server.enabled

- 유형: boolean
- 기본값: true

번들로 제공되는 모델 서비스를 끄고 런타임 다운로드를 건너뛰려면 `false`로 설정합니다. 변경 사항을 적용하려면 데몬을 다시 시작해야 합니다. 이 설정에는 재정의용 환경 변수가 없습니다.

명령과 이 설정이 모델 선택에 미치는 영향은 [번들 서비스 비활성화하기](models.md#disable-the-bundled-service)를 참고하세요.

### MCP 게이트웨이

#### mcp.forceLocalGateway

- 유형: boolean
- 기본값: false

계정이 원래 SaaS 게이트웨이를 사용하는 경우에도 로컬 MCP 게이트웨이를 사용하려면 `true`로 설정합니다.

```console
$ sbx settings set mcp.forceLocalGateway true
$ sbx daemon restart
```

데몬은 게이트웨이 선택을 캐시하므로 이 설정을 변경한 후에는 다시 시작해야 합니다. 조직 거버넌스가 선택한 게이트웨이는 재정의하지 않습니다. 자동 선택으로 돌아가려면 다시 `false`로 설정하고 다시 시작하세요. 서버 등록과 에이전트 설정은 [MCP 게이트웨이](../mcp-gateway.md)를 참고하세요.

### 데몬 로깅

이 설정은 CLI나 샌드박스 안의 프로세스가 기록하는 로그가 아니라 `daemon.log`의 로테이션을 제어합니다. 변경 사항은 `sbx daemon restart` 후에 적용됩니다. 백업 개수와 보관 기간 제한은 함께 적용되며, 로테이션된 로그는 둘 중 하나라도 초과하면 제거됩니다.

#### daemon.log.maxSizeMB

- 유형: integer
- 기본값: 50

데몬 로그가 로테이션되는 크기를 MB 단위로 설정합니다. 최솟값은 `1`입니다.

```console
$ sbx settings set daemon.log.maxSizeMB 100
$ sbx daemon restart
```

#### daemon.log.maxBackups

- 유형: integer
- 기본값: 3

보관할 로테이션된 데몬 로그의 최대 개수를 설정합니다. 값은 0 이상이어야 합니다. `0`이면 개수 제한이 없어지지만 보관 기간 제한은 계속 적용됩니다.

```console
$ sbx settings set daemon.log.maxBackups 5
$ sbx daemon restart
```

#### daemon.log.maxAgeDays

- 유형: integer
- 기본값: 0

로테이션된 데몬 로그를 보관할 일수를 `0`에서 `3650` 사이로 설정합니다. `0`이면 보관 기간 제한이 없어지지만 백업 개수 제한은 계속 적용됩니다.

```console
$ sbx settings set daemon.log.maxAgeDays 30
$ sbx daemon restart
```

### 원격 측정

#### telemetry.disabled

- 유형: boolean
- 기본값: false

로컬 CLI와 데몬의 원격 측정을 영구적으로 비활성화하려면 `true`로 설정합니다.

```console
$ sbx settings set telemetry.disabled true
$ sbx daemon restart
```

다음 CLI 호출부터 저장된 설정을 사용합니다. 실행 중인 데몬은 다시 시작할 때까지 이전 원격 측정 설정을 유지합니다.

CLI가 수집하는 항목은 [원격 측정 수집](../faq.md#does-the-cli-collect-telemetry)을 참고하세요.

### 진단

#### diagnostics.autoUpload

- 유형: string
- 기본값: 빈 문자열

해당하는 데몬 오류가 발생한 후 Docker Sandboxes가 진단 번들을 자동으로 업로드할 수 있는지 선택합니다.

- `yes`: 자동 업로드에 동의합니다.
- `no`: 자동 업로드를 거부하고 이후 동의 요청을 표시하지 않습니다.
- 빈 문자열: 기록된 결정이 없습니다. Docker Sandboxes가 동의를 요청할 수 있지만 동의 없이 자동으로 업로드하지는 않습니다.

예를 들어 자동 업로드를 거부하려면 다음과 같이 합니다.

```console
$ sbx settings set diagnostics.autoUpload no
```

결정을 지우려면 `sbx settings unset diagnostics.autoUpload`를 사용합니다. 동의하기 전에 [자동 진단 업로드](../troubleshooting.md#enable-automatic-diagnostics-uploads)에서 번들에 무엇이 들어 있는지 읽어 보세요. 이 설정은 명시적인 `sbx diagnose --upload` 요청이 아니라 자동 업로드를 제어합니다.

#### diagnostics.autoUploadErrorCooldownInDays

- 유형: integer
- 기본값: 1

자동 진단 번들을 덜 자주 업로드하려면 이 값을 늘립니다. 예를 들어 7일에 최대 한 번만 자동 업로드를 허용하려면 다음과 같이 합니다.

```console
$ sbx settings set diagnostics.autoUploadErrorCooldownInDays 7
```

대기 기간은 오류 유형마다 따로 적용되지 않고 해당하는 모든 오류에 걸쳐 적용됩니다. 1보다 작은 값은 하루로 처리됩니다. 이 설정은 업로드 동의를 부여하지 않으므로 [diagnostics.autoUpload](#diagnosticsautoupload)가 `yes`여야 합니다.

### 나가는 연결

#### egress.stalledConnectionTimeoutSeconds

- 유형: integer
- 기본값: 30

로컬 샌드박스에서 나가는 TCP 연결에서 원격 측이 데이터를 확인 응답하지 않을 때 연결이 닫히기까지의 시간을 초 단위로 설정합니다. 이는 VPN 연결 같은 호스트 네트워크 변경으로 고립된 연결이 멈춰 있을 수 있는 시간을 제한합니다.

`0`에서 `3600` 사이의 값을 사용합니다. 타임아웃을 비활성화하려면 `0`으로 설정합니다. 예를 들어 더 긴 네트워크 중단을 견디도록 타임아웃을 늘리려면 다음과 같이 합니다.

```console
$ sbx settings set egress.stalledConnectionTimeoutSeconds 90
$ sbx daemon restart
```

변경 사항은 변경 이후에 만든 샌드박스에 적용됩니다. 기존 샌드박스의 경우 데몬을 다시 시작하여 업데이트된 값으로 네트워크 프록시를 다시 구성하세요.

타임아웃보다 긴 네트워크 중단이 발생하면 스트림과 업로드를 포함한 수명이 긴 연결이 닫힐 수 있습니다. Linux에서는 원격 측이 타임아웃보다 오래 데이터 읽기를 멈춰도 연결이 닫힙니다. 이러한 일시 중지에도 연결이 유지되어야 한다면 값을 늘리거나 타임아웃을 비활성화하세요.

### 업스트림 프록시와 TLS

업스트림 프록시 지원은 실험적 기능입니다. 이 설정들을 사용하여 나가는 트래픽이 네트워크에 도달하는 방식을 제어합니다. 설정 방법은 [업스트림 프록시](upstream-proxy.md)를, 적용 시점은 [변경 사항이 적용되는 시점](upstream-proxy.md#when-changes-take-effect)을 참고하세요.

표준 `HTTP_PROXY`, `HTTPS_PROXY`, `NO_PROXY` 변수와 그 소문자 형태는 프록시 선택의 대체 수단이며, `proxy`와 `no_proxy` 설정을 직접 재정의하지 않습니다.

#### proxy

- 유형: string
- 기본값: 빈 문자열

샌드박스 트래픽과 호스트 측 Docker Sandboxes 트래픽이 모두 업스트림 프록시를 거쳐야 한다면 공유 프록시를 설정합니다.

```console
$ sbx settings set proxy http://proxy.corp:3128
$ sbx daemon restart
```

값은 HTTP, HTTPS, SOCKS5 프록시 URL, PAC 소스, 운영 체제의 프록시를 사용하는 `system`, 업스트림 프록시를 우회하는 `direct` 중 하나입니다. 값이 비어 있으면 표준 프록시 환경 변수, 그다음 운영 체제의 프록시 설정을 차례로 사용합니다.

아래의 범위별 설정이 이 공유 값보다 우선합니다. [프록시 값 형식](upstream-proxy.md#set-a-proxy-manually)과 [프록시 우선순위](upstream-proxy.md#precedence)를 참고하세요.

#### proxy.sandbox

- 유형: string
- 기본값: 빈 문자열
- 환경 변수: `DOCKER_SANDBOXES_PROXY`

샌드박스 안의 트래픽에 데몬 및 CLI와 다른 경로가 필요할 때 사용합니다. 예를 들어 샌드박스 트래픽을 SOCKS5 프록시로 보내려면 다음과 같이 합니다.

```console
$ sbx settings set proxy.sandbox socks5h://proxy.corp:1080
$ sbx daemon restart
```

`socks5h://`를 사용하면 프록시가 대상 이름을 해석합니다. 샌드박스 트래픽이 공유 프록시를 우회하게 하려면 `direct`를 사용하고, `proxy`를 상속하려면 이 설정을 해제합니다. 데몬 트래픽에는 영향을 주지 않습니다. 변경 이후에 만든 샌드박스는 업데이트된 값을 사용하며, 기존 샌드박스 프록시에 적용하려면 데몬을 다시 시작해야 합니다.

#### proxy.daemon

- 유형: string
- 기본값: 빈 문자열

이미지 풀과 같은 데몬의 요청을 샌드박스 트래픽과 별도로 라우팅하려면 이 설정을 사용합니다. 클라우드 샌드박스 연결을 포함한 호스트 CLI 연결도 이 범위를 사용합니다. [트래픽 범위](upstream-proxy.md)를 참고하세요.

예를 들어 샌드박스 트래픽에는 공유 프록시를 유지하면서 데몬은 직접 연결하게 하려면 다음과 같이 합니다.

```console
$ sbx settings set proxy.daemon direct
$ sbx daemon restart
```

`proxy`를 상속하려면 이 설정을 해제합니다. 지원되는 CLI 요청은 다음 호출부터 변경 사항을 사용하며, 데몬 자체의 요청에는 다시 시작이 필요합니다.

#### proxy.sshDirect

- 유형: boolean
- 기본값: false

클라우드 SSH 연결에서 업스트림 프록시를 우회하려면 `true`로 설정합니다. 다른 호스트 CLI 요청은 구성된 프록시를 계속 사용합니다. 변경 사항은 데몬을 다시 시작하지 않아도 다음 SSH 연결부터 적용됩니다. 설정 방법은 [클라우드 SSH](upstream-proxy.md#cloud-ssh)를 참고하세요.

#### no_proxy

- 유형: string
- 기본값: 빈 문자열

선택한 업스트림 프록시를 우회할 대상을 나열합니다. 호스트, 도메인 접미사, IP 주소, CIDR 범위를 쉼표로 구분한 문자열을 사용합니다.

```console
$ sbx settings set no_proxy "registry.internal,10.0.0.0/8"
$ sbx daemon restart
```

이 공유 목록은 범위별 목록이 대체하지 않는 한 샌드박스와 데몬 트래픽에 적용됩니다. 값이 `*`이면 모든 대상에서 업스트림 프록시를 우회합니다. 프록시 제외가 네트워크 접근 권한을 부여하지는 않으므로 샌드박스 요청은 여전히 네트워크 정책을 통과해야 합니다. 네트워크 정책이 설정되는 방식은 [샌드박스 거버넌스](../../ai-governance/index.md)를 참고하세요.

#### no_proxy.sandbox

- 유형: string
- 기본값: 빈 문자열
- 환경 변수: `DOCKER_SANDBOXES_NO_PROXY`

일부 대상에 대해 샌드박스 트래픽만 업스트림 프록시를 우회해야 할 때 사용합니다. 예를 들어 클러스터 서비스에 직접 연결하려면 다음과 같이 합니다.

```console
$ sbx settings set no_proxy.sandbox "*.svc.cluster.local"
$ sbx daemon restart
```

비어 있지 않은 값은 샌드박스 트래픽에 대해 공유 `no_proxy` 목록에 추가되는 것이 아니라 목록을 대체합니다. 샌드박스에 여전히 필요한 공유 제외 항목을 모두 포함하세요. `no_proxy`를 다시 상속하려면 설정을 해제합니다. 기존 샌드박스 프록시에 적용하려면 데몬을 다시 시작해야 합니다.

#### no_proxy.daemon

- 유형: string
- 기본값: 빈 문자열

데몬과 지원되는 CLI 요청에 샌드박스 트래픽과 다른 프록시 제외가 필요할 때 사용합니다. 예를 들어 내부 레지스트리에서 이미지를 직접 풀하려면 다음과 같이 합니다.

```console
$ sbx settings set no_proxy.daemon "registry.internal"
$ sbx daemon restart
```

비어 있지 않은 값은 이 범위에서 공유 `no_proxy` 목록을 대체합니다. 샌드박스 제외 항목은 바뀌지 않습니다. `no_proxy`를 다시 상속하려면 설정을 해제합니다. 지원되는 CLI 요청은 다음 호출부터 변경 사항을 사용하며, 데몬 요청에는 다시 시작이 필요합니다.

#### proxy.integratedAuth

- 유형: boolean
- 기본값: false

회사 프록시가 Windows 로그인 ID를 사용하는 NTLM 또는 Kerberos 인증을 요구하면 이 설정을 켭니다.

```console
$ sbx settings set proxy.integratedAuth true
$ sbx daemon restart
```

샌드박스와 데몬 프록시 트래픽 모두에 적용됩니다. 인증은 호스트에서 이루어지므로 Windows 자격 증명은 샌드박스에 들어가지 않습니다. macOS나 Linux에서는 효과가 없습니다. 프록시 URL의 자격 증명을 사용하는 크로스 플랫폼 인증은 [프록시 인증](upstream-proxy.md#authentication)을 참고하세요.

#### tls.allowNegativeSerial

- 유형: boolean
- 기본값: false
- 환경 변수: `DOCKER_SANDBOXES_TLS_ALLOW_NEGATIVE_SERIAL`

TLS 검사 프록시가 음수 일련번호가 있는 인증서를 발급하여 HTTPS 요청이 `x509: negative serial number`로 실패할 때 이 호환성 설정을 사용합니다.

```console
$ sbx settings set tls.allowNegativeSerial true
$ sbx daemon restart
```

이러한 일련번호를 허용하도록 인증서 유효성 검사를 완화합니다. 신뢰할 수 없는 인증 기관을 신뢰하게 만들거나 다른 인증서 오류를 해결하지는 않습니다. 신뢰할 수 없는 내부 CA는 [인증서 문제 해결](../troubleshooting.md#api-calls-fail-with-a-certificate-error)을 참고하세요.

#### tls.postQuantumKeyExchange

- 유형: boolean
- 기본값: true

방화벽이나 TLS 검사 프록시가 양자 내성 키 교환을 처리하지 못해 Docker Sandboxes의 HTTPS 연결을 끊거나 지연시킨다면 `false`로 설정합니다.

```console
$ sbx settings set tls.postQuantumKeyExchange false
$ sbx daemon restart
```

이렇게 하면 호스트 CLI와 데몬이 맺는 TLS 연결에서 양자 내성 키 교환이 비활성화됩니다. 변경 사항은 다음 CLI 호출부터 적용되며 데몬은 다시 시작해야 합니다. 기본값을 복원하려면 다시 `true`로 설정하고 데몬을 다시 시작하세요.

### 공유 에이전트 스킬

공유 에이전트 스킬은 실험적 기능입니다.

#### skills.defaultMode

- 유형: string
- 기본값: readonly

`--skills`를 생략했을 때 앞으로 만들 샌드박스가 공유 에이전트 스킬 저장소를 사용하는 방식을 선택합니다.

- `readonly`: 에이전트가 공유 스킬을 읽을 수 있지만 저장소를 변경할 수 없습니다.
- `readwrite`: 에이전트가 다른 샌드박스에서 사용하는 스킬을 읽고 수정할 수 있습니다.
- `off`: 공유 저장소를 마운트하지 않습니다.

예를 들어 기본적으로 공유 저장소를 생략하려면 다음과 같이 합니다.

```console
$ sbx settings set skills.defaultMode off
```

명시적인 `--skills` 값이나 환경 파일의 `skills` 값은 이 기본값을 재정의합니다. 기존 샌드박스는 마운트를 유지하므로 접근 모드를 바꾸려면 다시 만드세요. 설정 방법과 쓰기 가능한 저장소를 공유할 때의 결과는 [에이전트 스킬 공유하기](../workflows/agent-skills.md)를 참고하세요.

## 명령 레퍼런스

### sbx settings ls

설정을 나열합니다. 별칭: `sbx settings list`.

전체 레코드를 JSON으로 보려면 `--json`을, 전체 텍스트를 보려면 `--no-trunc`를 사용합니다. 이 옵션들은 함께 사용할 수 없습니다.

### sbx settings get \<KEY\>

유효 값 하나를 출력합니다.

전체 설정 레코드를 보려면 `--json`을 사용합니다.

### sbx settings set \<KEY\> \<VALUE\>

사용자 재정의를 기록합니다.

값은 설정의 유형에 따라 `bool`, `int`, `float`, `string`, `json`으로 파싱됩니다.

### sbx settings unset \<KEY\>

사용자 재정의를 제거합니다.

명령 도움말을 보려면 `sbx settings <COMMAND> --help`를 사용합니다.
