<!-- 원문: https://docs.docker.com/sandboxes-cli/integrations/claude-desktop/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Claude Desktop을 샌드박스에 연결하기

**제공 상태:** 정식 출시<br>
**요구 사항:** Docker Sandboxes 0.37.0 이상

이 연결 안내에서는 로컬 샌드박스를 사용합니다. 클라우드 SSH 설정은 [SSH로 연결하기](../cloud/usage.md#connect-with-ssh)를 참고하세요.

Claude Desktop은 SSH를 통해 원격 시스템에서 Claude Code를 실행할 수 있습니다. 샌드박스를 가리키도록 설정하면 에이전트가 호스트 대신 격리된 환경 내부에서 작업합니다.

!!! note "Note"

    이 페이지에서는 Claude Desktop을 SSH로 샌드박스에 연결하는 방법을 설명합니다. 샌드박스 내부에서 Claude Code CLI를 직접 실행하려면 [Claude Code](../agents/claude-code.md)를 참고하세요.

## 사전 요구 사항

- Docker Sandboxes에 구성된 Claude 자격 증명. [Claude Code 인증](../agents/claude-code.md#authentication)을 참고하세요.
- SSH 액세스 설정. [편집기 및 앱 통합](index.md#enable-ssh-access)을 참고하세요.
- 설치된 Claude Desktop.

Claude 에이전트 유형으로 생성한 샌드박스를 사용하세요. Claude 샌드박스 템플릿은 원격 Claude Code 세션을 위한 자격 증명 주입과 네트워크 액세스를 구성합니다. 연결하기 전에 자격 증명을 제공해야 합니다.

!!! warning "Warning"

    Claude Desktop은 OAuth 새로 고침 중에 Anthropic 자격 증명을 샌드박스에 직접 쓸 수 있습니다. 이 경우 요청은 프록시 자격 증명 주입 대신 해당 자격 증명을 사용합니다. 자격 증명이 샌드박스 내부에 노출되어 격리 보장이 약해집니다.

## 연결하기

처음 연결할 때 생성되는 전용 샌드박스는 [데스크톱 앱 연결 설정하기](index.md#set-up-desktop-app-connections)를 참고하세요. 다음 단계에서는 호스트 작업 공간이 마운트된 샌드박스에 연결합니다.

아직 없다면 현재 디렉터리에 대해 이름이 지정된 Claude 샌드박스를 생성합니다.

```console
$ sbx create --name demo claude .
```

터미널에서 샌드박스에 연결할 수 있는지 확인합니다.

```console
$ ssh demo.sbx
```

Claude Desktop에서 세션을 시작하기 전에 환경 드롭다운을 열고 **+ Add SSH connection**을 선택합니다. 연결 이름을 입력하고 **SSH Host**에 `demo.sbx` 같은 샌드박스 호스트 이름을 입력합니다. **SSH Port**와 **Identity File**은 관리형 SSH 구성이 제공하므로 비워 둡니다.

환경 드롭다운에서 연결을 선택한 다음 원격 폴더 선택기를 사용하여 [마운트된 작업 공간을 선택](index.md#select-the-workspace-folder)합니다. 선택기는 처음에 `/home/agent`에서 열릴 수 있습니다.

더 많은 연결 옵션은 Claude Desktop의 [SSH 세션](https://code.claude.com/docs/en/desktop#ssh-sessions) 안내를 참고하세요.

## 토큰 새로 고침 후 끊어진 SSH 연결 문제 해결하기

Anthropic 토큰이 만료되어 새로 고쳐야 할 때 SSH 연결이 끊어집니다. 이 문제를 우회하려면 호스트에서 샌드박스를 수동으로 실행하세요.

```console
$ sbx run --name <sandbox-name>
```

## Windows에서 SSH 연결 타임아웃 문제 해결하기

Claude Desktop을 Windows에서 사용하려면 Git이 필요합니다. SSH 연결이 타임아웃되고 Claude Desktop 로그에 `ProxyCommand error: spawn sh ENOENT`가 있으면 [Git for Windows](https://git-scm.com/download/win)를 설치하세요.

Git이 이미 설치되어 있으면 `PATH`에서 `sh.exe`를 사용할 수 있는지 확인합니다.

```powershell
PS> where.exe sh
```

명령이 `sh.exe`를 찾지 못하면 Git `bin` 디렉터리를 사용자 `Path`에 추가하세요. 기본 디렉터리는 `C:\Program Files\Git\bin`입니다. `Path`를 업데이트한 후 Claude Desktop을 종료하고 다시 시작하세요.

## 관련 문서

- [편집기 및 앱 통합](index.md): SSH 액세스의 작동 방식과 설정 방법
- [Claude Code](../agents/claude-code.md): 샌드박스 내부에서 Claude Code CLI 실행하기
