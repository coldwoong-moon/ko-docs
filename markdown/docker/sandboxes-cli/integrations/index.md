<!-- 원문: https://docs.docker.com/sandboxes-cli/integrations/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 편집기 및 앱 통합

**제공 상태:** 정식 출시<br>
**요구 사항:** Docker Sandboxes 0.37.0 이상

SSH를 통해 편집기나 데스크톱 앱을 로컬 샌드박스에 연결합니다. 컴퓨터에서 VS Code, Cursor 또는 다른 클라이언트를 사용하면서 빌드 명령과 터미널은 샌드박스 내부에서 실행할 수 있습니다. 클라우드 샌드박스의 경우 [클라우드 SSH 설정](../cloud/usage.md#connect-with-ssh)을 따르세요.

각 샌드박스는 `<name>.sbx`로 접근할 수 있으며, 여기서 `<name>`은 샌드박스 이름입니다. SSH를 설정하고 나면 `<name>.sbx`는 다른 SSH 호스트와 똑같이 동작하므로 SSH를 통한 원격 개발을 지원하는 모든 도구로 연결할 수 있습니다.

## 사전 요구 사항

- 설치 및 로그인된 `sbx` CLI. [시작하기](../get-started.md)를 참고하세요.
- SSH 클라이언트. macOS와 대부분의 Linux 배포판에는 OpenSSH가 포함되어 있습니다. Windows에서는 OpenSSH 클라이언트를 설치하세요.
- 연결하려는 편집기 또는 앱. SSH를 통한 원격 지원이 설치되어 있어야 합니다.

## 모델 액세스 설정하기

샌드박스의 에이전트에 연결하는 통합의 경우 샌드박스를 생성할 때 [해당 에이전트의 모델 액세스](../start.md)를 설정하세요. SSH 연결은 편집기에 샌드박스에 대한 액세스를 제공합니다. 에이전트의 모델 소스를 구성하지는 않습니다. 자체 샌드박스를 생성하는 데스크톱 앱에는 추가 설정 단계가 있으며, 해당 통합 가이드에서 설명합니다.

## SSH 액세스 활성화하기

SSH 설정 명령을 실행합니다.

```console
$ sbx setup ssh
```

이 명령은 필요하면 Docker Sandboxes 데몬을 시작하고 SSH 클라이언트를 구성합니다. CLI를 업그레이드한 후에는 이 명령을 다시 실행하여 생성된 SSH 구성을 새로 고치세요.

## 데스크톱 앱 연결 설정하기

macOS와 Windows에서 Docker Sandboxes는 처음 사용할 때 전용 샌드박스를 생성하는 연결을 ChatGPT와 Claude Desktop에 추가할 수 있습니다. 이 워크플로는 샌드박스 내부의 작업 공간을 사용합니다. 마운트된 호스트 프로젝트에서 직접 작업하려면 대신 [샌드박스를 생성](#create-or-identify-a-sandbox)하고 해당 호스트 이름에 연결하세요.

이 설정에는 Docker Sandboxes v0.48.0 이상이 필요합니다. 설치된 각 앱을 한 번 이상 실행한 다음 앱을 종료하고 다음을 실행합니다.

```console
$ sbx setup ssh --auto-create
```

설정은 앱에 다음 연결을 추가하고 SSH 호스트 이름을 구성합니다. 샌드박스는 연결을 사용할 때 생성됩니다.

| 앱 | 연결 이름 | SSH 호스트 이름 | 샌드박스 이름 |
| --- | --- | --- | --- |
| ChatGPT | Docker Sandbox (Codex) | `codex.sbx` | `ssh-codex` |
| Claude Desktop | Docker Sandbox (Claude) | `claude.sbx` | `ssh-claude` |

각 앱을 다시 열고 추가된 연결을 선택합니다. 처음 연결하면 해당 샌드박스가 생성됩니다. 이후 연결은 그 샌드박스와 파일을 재사용하며, 샌드박스가 중지되어 있으면 시작합니다.

이러한 샌드박스에는 호스트 작업 공간이 마운트되지 않습니다. 샌드박스 내부에서 프로젝트를 클론하고 앱의 원격 폴더 선택기에서 해당 디렉터리를 선택하세요. 변경 사항은 원격 저장소로 푸시하거나 외부로 복사할 때까지 샌드박스 내부에 유지됩니다.

`sbx rm`으로 샌드박스를 제거해도 앱 연결은 계속 사용할 수 있습니다. 다음에 연결하면 대체 샌드박스가 생성되며 삭제된 파일은 복원되지 않습니다.

설정에서 앱이 실행 중이라고 보고하면 앱을 종료하고 `sbx setup ssh`를 다시 실행하세요. Docker 인증이나 에이전트 인증이 없는 경우 설정에서 로그인 안내도 제공합니다.

### 데스크톱 앱 연결 제거하기

ChatGPT와 Claude Desktop을 종료한 다음 실행합니다.

```console
$ sbx setup ssh remove
```

이 명령은 관리형 SSH 구성과 앱 연결을 제거합니다. 기존 샌드박스는 실행 중이든 중지 상태든 그대로 둡니다. 더 이상 필요하지 않으면 `sbx rm`으로 샌드박스를 별도로 제거하세요.

## 샌드박스 생성 또는 확인하기

샌드박스 이름을 `<name>.sbx`로 사용하여 연결하려면 먼저 샌드박스를 생성하세요. ChatGPT와 Claude Desktop은 [처음 연결할 때 전용 샌드박스를 생성하는 방식](#set-up-desktop-app-connections)도 지원합니다. 현재 디렉터리에 대해 이름이 지정된 셸 샌드박스를 생성하려면 다음과 같이 합니다.

```console
$ sbx create --name demo shell .
```

기존 샌드박스를 확인하려면 샌드박스 목록을 표시합니다.

```console
$ sbx ls
```

## SSH로 샌드박스에 연결하기

샌드박스 이름에 `.sbx` 접미사를 붙여 사용합니다. 예를 들어 `demo`라는 샌드박스에 연결하려면 다음과 같이 합니다.

```console
$ ssh demo.sbx
```

## 작업 공간 폴더 선택하기

앱을 샌드박스에 연결하면 원격 환경이 선택되지만 기본 작업 공간이 자동으로 열리지 않을 수 있습니다. 처음 열리는 폴더는 클라이언트에 따라 다릅니다. 대화형 SSH 셸은 `sbx exec`와 마찬가지로 샌드박스 작업 공간에서 시작됩니다. 편집기의 원격 폴더 선택기는 샌드박스 사용자의 홈 디렉터리인 `/home/agent`에서 열릴 수 있습니다. 처음 위치에 의존하지 말고 편집기에서 원하는 폴더를 명시적으로 선택하세요.

원격 폴더 선택기에서 샌드박스 내부의 작업 공간 경로를 선택합니다. `/Users/bob/src/my-project`에서 마운트된 작업 공간은 기본적으로 같은 경로를 사용합니다. `/workspace/data` 같은 사용자 지정 마운트 대상이 있으면 편집기에서 그 경로를 엽니다.

Docker가 제공하는 에이전트 템플릿은 마운트가 없는 샌드박스의 작업 공간 폴더로 `/home/agent/workspace`를 사용합니다.

## 특정 도구 연결하기

- [VS Code](vscode.md)
- [Cursor](cursor.md)
- [Claude Desktop](claude-desktop.md)
- [ChatGPT](chatgpt.md)
- [T3 Code](t3-code.md)
- [Orca](orca.md)

## SSH 연결 작동 방식

### 관리형 SSH 구성

`sbx setup ssh`는 관리형 SSH 구성을 작성하고 SSH 구성 파일에 `Include`를 추가합니다. SSH 구성 파일은 macOS와 Linux에서는 `~/.ssh/config`, Windows에서는 `%USERPROFILE%\.ssh\config`입니다. macOS와 Linux에서 생성되는 블록은 다음과 비슷합니다(경로는 설치에 따라 다름).

```text
# >>> docker sandboxes (managed) >>>
Match originalhost "*.sbx,!*'*"
    User _default_user_
    ProxyCommand "sbx" ssh proxy '%n'
    IdentityAgent none
    IdentityFile /dev/null
    IdentitiesOnly yes
    ControlMaster no
    ControlPath none
    UserKnownHostsFile "~/.ssh/sbx_known_hosts"
    KnownHostsCommand "sbx" ssh known-hosts %H
    StrictHostKeyChecking yes
# <<< docker sandboxes (managed) <<<
```

이 블록은 직접 편집하지 않습니다. 주요 항목은 다음과 같이 작동합니다.

- `Match originalhost "*.sbx,!*'*"`는 SSH 명령줄에 입력한 대로의 샌드박스 호스트 이름을 선택하고 작은따옴표가 포함된 이름을 제외합니다.
- 통합을 구성할 때는 `demo.sbx` 같은 호스트 이름을 직접 입력하세요. `Host` 항목을 나열하는 호스트 선택기에는 이러한 `Match` 블록이 표시되지 않습니다.
- `User _default_user_`는 데몬에 샌드박스 이미지의 기본 사용자를 사용하도록 지시하므로 호스트 사용자 이름이 전송되지 않습니다.

### 연결과 인증

연결에는 네트워크 포트나 SSH 키를 사용하지 않습니다.

- `ProxyCommand`가 로컬 소켓(macOS와 Linux에서는 Unix 도메인 소켓, Windows에서는 명명된 파이프)을 통해 SSH 스트림을 데몬으로 중계합니다.
- 데몬은 활성 Docker 로그인이 있는 동안에만 연결을 수락합니다. 인증은 저장된 키가 아니라 로그인에 연결됩니다.
- 호스트 키는 연결할 때마다 검증되므로 데몬 키가 교체되어도 호스트 키 불일치가 발생하지 않습니다.

SSH는 데몬에서 종료되므로 샌드박스 내부에서는 SSH 서버가 실행되지 않습니다. 일반적인 `<name>.sbx` 연결의 경우 먼저 샌드박스를 생성하세요. [데스크톱 앱 연결](#set-up-desktop-app-connections)은 처음 사용할 때 전용 샌드박스를 생성합니다. 샌드박스가 중지되어 있으면 연결할 때 자동으로 시작됩니다.

### 환경 변수

SSH 연결은 클라이언트 환경 변수를 샌드박스로 전달하지 않습니다. 데몬은 호환성을 위해 SSH 환경 요청을 수락하지만 이름과 값은 무시합니다.

### 포트 포워딩

SSH 클라이언트는 로컬 포트 포워딩을 사용하여 샌드박스의 루프백 인터페이스에서 수신 대기하는 서비스를 호스트에서 사용할 수 있게 합니다. 예를 들어 원격 개발 클라이언트는 사용 가능한 호스트 포트를 자동으로 선택하여 샌드박스의 `127.0.0.1:4321`을 호스트의 `127.0.0.1:55565`에 매핑할 수 있습니다. 트래픽은 게시된 Docker 포트 대신 SSH 연결을 통해 전달됩니다.

샌드박스 데몬은 `localhost`, `127.0.0.0/8`, `::1`을 포함한 샌드박스 내 루프백 주소로 전달되는 연결만 수락합니다. 호스트에서 수신 대기하는 리스너의 바인드 주소는 SSH 클라이언트가 선택합니다. `127.0.0.1`이나 `::1`에 바인딩된 리스너는 호스트에서만 접근할 수 있습니다. 루프백이 아닌 주소에 바인딩하도록 구성된 클라이언트를 사용하면 호스트의 네트워크 및 방화벽 구성에 따라 전달된 서비스를 다른 시스템에서도 접근할 수 있게 됩니다.
