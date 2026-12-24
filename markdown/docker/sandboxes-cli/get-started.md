<!-- 원문: https://docs.docker.com/sandboxes-cli/get-started/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# CLI로 로컬 샌드박스 살펴보기

로컬 프로젝트에서 Claude Code를 실행한 다음 에이전트가 접근할 수 있는 파일과 네트워크 대상을 살펴봅니다. 샌드박스에는 자체 Docker 데몬과 파일 시스템이 있으므로 에이전트가 샌드박스 안에서 컨테이너를 빌드하고 패키지를 설치할 수 있습니다. Docker 관리형 인프라에서 시작하려면 [클라우드 안내](cloud/index.md#get-started)를 따르세요.

## 사전 요구 사항

[`sbx` CLI를 설치](install.md)하고 Docker에 로그인하세요.

## 첫 샌드박스 실행하기

공유해도 괜찮은 프로젝트 디렉터리를 여세요. Claude Code는 [승인을 요청하지 않고](agents/claude-code.md#default-startup-command) 이 디렉터리의 파일을 편집하거나 삭제할 수 있습니다. 파일로 작업하는 다른 방법은 [작업 공간과 파일](../sandboxes/workspaces.md)을 참고하세요.

예제에서는 `my-sandbox`를 사용합니다. 이미 사용 중인 이름이라면 다른 이름을 선택하여 안내 전체에서 사용하세요.

- Docker AI Models를 사용하려면 `sbx run --name my-sandbox --kit docker/inference claude`를 실행하세요.
- Anthropic API 키를 사용하려면 `sbx secret set anthropic`을 실행하여 키를 저장한 다음 `sbx run --name my-sandbox claude`를 실행하세요.
- 지원되는 Claude 구독을 사용하려면 `sbx run --name my-sandbox claude`를 실행하고 Claude Code에서 `/login`을 입력하세요.

GitHub 접근은 선택 사항입니다. 에이전트가 인증된 GitHub CLI를 사용하여 저장소로 작업하게 하려면 [GitHub 토큰 구성하기](workflows/authentication.md#github-cli)를 참고하세요.

대화형 터미널에서 전역 네트워크 정책이 초기화되지 않았으면 CLI가 프리셋을 선택하라는 프롬프트를 표시합니다. 일반적인 개발 서비스로의 트래픽은 허용하고, 승인하지 않은 다른 대상은 차단하려면 **Balanced**를 선택하세요. 정책이 이미 구성되어 있으면 CLI는 프롬프트 없이 해당 정책을 사용합니다.

대화형 프롬프트 없이 정책을 초기화하려면 `sbx run` 전에 `sbx policy init balanced`를 실행하세요. 사용할 수 있는 프리셋과 기존 정책을 변경하는 방법은 [프리셋으로 시작하기](../ai-governance/local/index.md#start-from-a-preset)를 참고하세요.

Docker AI Models 지원은 [모델 소스 선택하기](../sandboxes/models.md)를, 에이전트별 설정은 [에이전트](agents/index.md)를 참고하세요.

첫 실행은 CLI가 에이전트 이미지를 다운로드하므로 조금 더 오래 걸립니다. Claude Code가 열리면 테스트 스위트 실행 등 프로젝트 작업을 에이전트에 요청할 수 있습니다.

## 에이전트가 접근할 수 있는 항목 확인하기

다른 터미널에서 샌드박스 목록을 표시합니다.

```console
$ sbx ls
SANDBOX      AGENT    STATUS      PORTS   WORKSPACE      CREATED
my-sandbox   claude   ● running           ~/my-project   2m
```

`WORKSPACE` 열에는 에이전트를 시작할 때 공유한 프로젝트 디렉터리가 표시됩니다. 기본적으로 `sbx run`은 현재 디렉터리를 읽기-쓰기로 마운트합니다. 에이전트와 편집기는 같은 파일을 봅니다. Git 저장소에서는 추적되는 파일에 대한 에이전트의 편집을 `git diff`로 검토할 수 있습니다.

에이전트가 사용할 수 있는 다른 리소스는 [기본 보안 상태](../sandboxes/security/defaults.md)를 참고하세요.

샌드박스는 경량 가상 머신(microVM)에서 실행됩니다.

- 에이전트에는 자체 파일 시스템, Docker 데몬, 네트워크가 있습니다.
- 에이전트가 설치하는 패키지, 풀하는 이미지, 시작하는 컨테이너는 샌드박스 안에 머뭅니다. 샌드박스를 제거하면 이러한 항목도 폐기됩니다.

같은 저장소에서 여러 에이전트를 실행할 때처럼 에이전트가 작업 트리를 전혀 건드리지 않게 하려면 대신 에이전트에 비공개 클론을 제공하는 [클론 모드](usage.md#clone-mode)를 사용하세요.

## 에이전트가 접근할 수 있는 대상 제어하기

격리는 파일 시스템에만 해당하지 않습니다. 샌드박스가 네트워크에서 접근할 수 있는 대상도 제어합니다. 활성 정책은 언제든지 살펴보거나 조정할 수 있습니다.

적용 중인 규칙을 확인합니다.

```console
$ sbx policy ls
```

특정 호스트를 허용하려면 다음과 같이 합니다.

```console
$ sbx policy allow network registry.npmjs.org
```

Balanced에서는 일반적인 개발 서비스가 기본적으로 허용됩니다. Locked Down에서는 대상마다 사용자나 키트가 추가한 허용 규칙이 필요합니다. 기본 제공 에이전트 키트는 모델 제공자에 대한 규칙을 추가할 수 있습니다. 전체 규칙 집합과 사용자 지정 방법은 [로컬 정책](../ai-governance/local/index.md)을 참고하세요.

## 정리하기

샌드박스는 에이전트가 종료된 후에도 유지되므로 중지했다가 나중에 중단한 지점부터 이어서 작업할 수 있습니다.

```console
$ sbx stop my-sandbox
```

설치된 패키지, Docker 이미지, 구성 변경 사항은 재시작해도 보존됩니다. 샌드박스를 다 사용했으면 제거하여 디스크 공간을 회수하세요.

```console
$ sbx rm my-sandbox
```

샌드박스를 제거하면 설치된 패키지와 Docker 이미지가 삭제됩니다. 공유한 프로젝트 디렉터리의 변경 사항은 컴퓨터에 남아 있습니다.

## 다음 단계

인수 없이 `sbx`를 실행하면 대화형 대시보드가 열립니다. 모든 샌드박스를 실시간으로 보여 주는 화면으로, 한곳에서 에이전트에 연결하고, 셸을 열고, 네트워크 규칙을 관리할 수 있습니다.

![샌드박스 상태, 리소스 사용량, 네트워크 거버넌스 제어를 보여 주는 대화형 대시보드.](../../../docker/sandboxes-cli/images/sbx-dashboard.png.webp)

이어서 다음을 살펴보세요.

- [사용 가이드](usage.md): 기본 명령, 재연결, 작업 공간, 포트 게시.
- [워크플로 패턴](workflows/index.md): Git 전략, 로컬 서비스, CI, 인증된 도구.
- [샌드박스 환경 파일](configuration/environment-files.md): `sbxenv.yaml`로 반복 가능한 로컬 샌드박스 구성을 선언하고 공유합니다.
- [키트로 사용자 지정하기](../sandboxes/kits/index.md): 에이전트와 그 도구, 네트워크 규칙을 플래그 하나로 시작하는 재사용 가능한 정의로 패키징합니다.
- [에이전트](agents/index.md): 지원되는 에이전트의 전체 목록과 각 에이전트의 구성 방법.
- [샌드박스 거버넌스](../ai-governance/index.md): 팀 전체의 네트워크, 파일 시스템, MCP 정책을 중앙에서 관리합니다.
