<!-- 원문: https://docs.docker.com/sandboxes/kits/author/base-images/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 샌드박스 워크로드의 기본 이미지

**제공 상태:** 얼리 액세스

기본 이미지는 워크로드에 운영 체제와 초기 도구 모음을 제공합니다. Docker는 에이전트가 이미 설치된 이미지를 제공합니다. 다른 Linux 이미지에서 시작해 직접 준비할 수도 있습니다. 기본 이미지는 워크로드의 Dockerfile에서 선택합니다. 네트워크 접근, 자격 증명, 그 밖의 샌드박스 동작은 키트 디스크립터로 구성합니다. 키트 세트는 포함된 워크로드의 기본 이미지를 사용합니다.

대화형으로 구성한 환경을 저장하고 재사용하려면 [샌드박스를 템플릿으로 저장하기](../../../sandboxes-cli/usage.md#saving-a-sandbox-as-a-template)를 참고하세요.

## Docker가 제공하는 이미지

기본 제공 에이전트 이름은 `docker.io/sbx/<NAME>:latest`에 있는 Debian 기반 키트로 해석됩니다. 도구 요약과 공개 Docker Hardened Image 정의 링크는 [포함된 내용](../../../sandboxes-cli/agents/index.md#whats-included)을 참고하세요. 이러한 에이전트에 도구를 추가하려면 [믹스인](tool-mixins.md)을 사용하세요.

여기서 설명하는 `docker/sandbox-templates` 이미지는 기본 제공 키트와는 별개인 이전의 Ubuntu 기반 이미지입니다.

기존 에이전트를 사용자 지정하려면 `docker/sandbox-templates:<variant>`로 게시된 Docker의 샌드박스 템플릿 중 하나에서 시작하세요. 이 템플릿은 Ubuntu 기반이며 sudo 권한이 있는 루트가 아닌 `agent` 사용자로 실행됩니다. 대부분의 변형에는 Git, Docker CLI와 Node.js, Python, Go, Java 같은 일반적인 개발 도구가 포함되어 있습니다. 전체 템플릿에는 네이티브 코드를 빌드하기 위한 C/C++ 컴파일러 도구 체인도 포함되어 있습니다.

| 변형                  | 에이전트                                                                |
| --------------------- | -------------------------------------------------------------------- |
| `claude-code`         | [Claude Code](https://claude.ai/download)                            |
| `claude-code-minimal` | 최소 도구 세트가 포함된 Claude Code(Node.js, Python, Go, Java 없음) |
| `codex`               | [OpenAI Codex](https://github.com/openai/codex)                      |
| `copilot`             | [GitHub Copilot](https://github.com/github/copilot-cli)              |
| `cursor-agent`        | [Cursor](https://cursor.com/cli)                                     |
| `devin`               | [Devin CLI](https://docs.devin.ai/work-with-devin/devin-cli)         |
| `docker-agent`        | [Docker Agent](https://github.com/docker/docker-agent)               |
| `droid`               | [Droid](https://www.factory.ai)                                      |
| `kiro`                | [Kiro](https://kiro.dev)                                             |
| `opencode`            | [OpenCode](https://opencode.ai)                                      |

Docker는 `claude-code`, `claude-code-minimal`, `gemini`, `claude-code-docker`, `gemini-docker` 변형을 다시 빌드합니다. 표의 다른 변형은 이전에 게시된 이미지로 계속 사용할 수 있습니다.

### 셸 이미지에서 사용자 지정 에이전트 빌드하기

자신의 에이전트를 패키징하려면 Dockerfile의 `FROM` 명령에 Docker Hardened Image `dhi.io/sbx-templates:shell`을 사용하세요. 워크로드가 샌드박스 안에서 Docker Engine을 필요로 한다면 `dhi.io/sbx-templates:shell-docker`를 사용하세요. 빌드하기 전에 `docker login dhi.io`로 레지스트리에 로그인하세요.

다른 운영 체제가 필요하거나 모든 패키지를 직접 고르고 싶다면 [자신의 Linux 이미지를 사용](#use-your-own-linux-image)하세요. Docker Sandboxes에 필요한 도구와 사용자 계정은 직접 준비해야 합니다.

## 워크로드에서 이미지 사용하기

워크로드의 Dockerfile을 `FROM`으로 시작한 다음 필요한 도구와 구성을 추가합니다. 시스템 패키지는 `root`로 설치하고, 에이전트의 홈 디렉터리에 도구를 설치하기 전에 다시 `agent`로 전환하세요. 이러한 설치 프로그램을 `root`로 실행하면 파일이 에이전트가 사용할 수 없는 `/root/` 아래에 놓입니다.

### 기본 이미지가 제공하는 것

`FROM`은 이미지의 파일과 설정을 상속합니다. 이미지가 게시된 키트이기도 하더라도 그 기능(capability)은 이어지지 않습니다. 네트워크 접근, 자격 증명, 스토리지, 훅은 자신의 디스크립터에 선언하세요. 기존 키트의 기능을 유지하면서 도구를 추가하려면 [키트 세트를 구성](kit-sets.md)하세요.

Docker 템플릿 이미지를 기본 이미지로 사용하더라도 키트 형식은 디스크립터가 결정합니다. [버전 호환성](../index.md#version-compatibility)을 참고하세요.

### 기존 에이전트 이미지 패키징하기

이 예제에서는 Docker의 OpenCode 이미지를 워크로드로 패키징합니다. 이미지에 에이전트가 이미 설치되어 있으므로 시작 명령을 선택하고 실행에 필요한 것을 기술하기만 하면 됩니다. 결과로 만들어진 키트는 직접 실행하거나 추가 도구와 함께 세트에 포함할 수 있습니다.

다음 두 파일이 있는 디렉터리를 만듭니다.

```text
opencode-workload/
├── opencode-workload.yaml
└── opencode-workload.dockerfile
```

Dockerfile은 기본 이미지를 선택하고 Docker Sandboxes에 OpenCode를 `agent` 사용자로 실행하도록 지시합니다.

```dockerfile title="opencode-workload/opencode-workload.dockerfile"
FROM docker/sandbox-templates:opencode
USER agent
ENTRYPOINT ["opencode"]
CMD []
```

템플릿은 OpenCode, Python, uv, `agent` 사용자를 제공합니다. YAML 디스크립터를 만들어 이것이 워크로드임을 나타내고 OpenCode에 필요한 네트워크 접근, Anthropic API 키, 환경에 대한 지침을 선언합니다.

```yaml title="opencode-workload/opencode-workload.yaml"
# syntax=docker/sandbox-kit:3
schemaVersion: "3"
kind: workload

capabilities:
  - type: com.docker.sandbox/sbx@1
  - type: com.docker.sandbox/network-policy@1
    config:
      runtime:
        allow:
          - api.anthropic.com
          - opencode.ai
          - models.dev
          - registry.npmjs.org
          - pypi.org
          - files.pythonhosted.org
  - type: com.docker.sandbox/credential@1
    config:
      service: anthropic
      phase: runtime
      apiKey:
        name: ANTHROPIC_API_KEY
        proxyManaged: true
        inject:
          - domain: api.anthropic.com
            header: x-api-key
            format: "%s"
  - type: com.docker.sandbox/agent-context@1
    config:
      filename: AGENTS.md
      content: |
        OpenCode runs as the agent user. Python and uv are available.
        Use the project's environment and dependency configuration.
```

자격 증명 항목은 서비스의 이름을 지정하고 API 요청을 인증하는 방법을 기술합니다. 실제 API 키는 호스트에 저장하세요.

`sbx`는 샌드박스를 만들 때 이 디렉터리를 빌드할 수 있습니다. 결과물은 키트의 파일과 디스크립터가 담긴 컨테이너 이미지이며, 다른 사람이 사용하도록 레지스트리에 게시할 수도 있습니다.

## 자신의 Linux 이미지 사용하기

다른 운영 체제나 패키지 구성이 필요하다면 원하는 Linux 이미지에서 시작하세요. Docker Sandboxes에 필요한 도구와 사용자 계정을 추가한 다음 에이전트를 설치해야 합니다.

다음 요구 사항은 이미지를 준비하는 데 도움이 됩니다. 단계별 예제는 [에이전트 워크로드 빌드하기](build-an-agent.md)를 따라 하세요.

### 기본 이미지 요구 사항

이미지에 다음을 준비하세요.

- 도구: 소스 저장소에 접근하고 HTTPS 요청을 보내기 위한 `curl`, `git`, 신뢰할 수 있는 CA 인증서를 포함합니다.
- 셸: 설정 명령과 에이전트 시작을 위해 실행 가능한 `/bin/sh` 및 `/bin/bash` 파일을 제공합니다.
- 사용자 계정: UID가 1000이고 홈 디렉터리가 `/home/agent`인 루트가 아닌 `agent` 계정을 만듭니다. 계정을 `/etc/passwd`에 추가하고 이미지에 `USER agent`를 설정합니다.
- 시작 명령: `ENTRYPOINT`나 `CMD`를 샌드박스가 시작할 에이전트나 셸로 설정합니다.

Docker Sandboxes는 명령을 실행하고 파일을 기록할 때 `/etc/passwd`에 있는 계정 항목을 사용해 사용자 ID, 그룹 ID, 홈 디렉터리를 결정합니다.

작업 공간이 마운트된 샌드박스에서는 `WORKDIR`이 마운트 위치를 결정하지 않습니다. 작업 공간이 마운트되지 않은 샌드박스에서는 `sbx`가 이미지의 절대 경로 `WORKDIR`을 작업 디렉터리로 사용합니다. 이미지에 사용할 수 있는 절대 경로가 지정되어 있지 않으면 `sbx`는 대신 `/home/agent/workspace`를 사용합니다.

### 에이전트 시작 계약 선언하기

`sbx`는 샌드박스를 계속 실행하면서 이미지의 시작 명령을 사용해 에이전트를 별도의 프로세스로 시작합니다. `com.docker.sandbox/sbx@1` 기능은 워크로드가 이런 방식으로 실행될 준비가 되었음을 선언합니다.

```yaml
capabilities:
  - type: com.docker.sandbox/sbx@1
```

이 기능은 `config`를 받지 않으며 추가 권한을 요청하지 않습니다. 게시하기 전에 업스트림 적합성 테스트로 이미지가 셸 및 사용자 계정 요구 사항을 충족하는지 확인할 수 있게 해 줍니다.

호스트는 비대화형 Bash를 통해 에이전트를 시작합니다. 시작할 때 영구 환경 설정을 불러오려면 `BASH_ENV`를 절대 경로로 설정하고 그 파일을 이미지에 포함하세요. Bash는 로그인 프로필이나 `.bashrc` 대신 이 파일을 읽습니다.

전체 계약은 업스트림 [`sbx@1` 정의](https://github.com/docker/sandbox-kit-spec/blob/main/docs/spec/capabilities/com.docker.sandbox/sbx@1.md)를 참고하세요.
