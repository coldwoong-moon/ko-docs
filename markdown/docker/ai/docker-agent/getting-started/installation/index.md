<!-- 원문: https://docs.docker.com/ai/docker-agent/getting-started/installation/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 설치

*몇 분 안에 시스템에서 Docker Agent를 실행할 수 있습니다.*

## 사전 요구 사항

- 공급자 API 키, 계정 로그인, [Docker Model Runner](../../providers/dmr/index.md) 또는 [코딩 하네스](../../features/harnesses/index.md)를 통한 모델 액세스
- **선택 사항:** [Docker Desktop](https://www.docker.com/products/docker-desktop/)(컨테이너화된 MCP 도구와 Docker Model Runner 실행용)

## Docker Desktop(사전 설치됨)

[Docker Desktop 4.63](https://docs.docker.com/desktop/release-notes/#4630)부터는 **Docker Agent를 바로 사용할 수 있습니다**. 별도로 설치할 필요 없이 터미널을 열고 다음을 실행하면 됩니다.

```bash
$ docker agent version
```

!!! tip "Tip"

    Docker Desktop은 Docker Agent를 번들로 제공하고 최신 상태로 유지합니다. 특히 Docker MCP 도구와 Docker Model Runner를 사용하려는 경우 가장 쉽게 시작하는 방법입니다.

## Homebrew(macOS / Linux)

[Homebrew](https://brew.sh/)를 사용하여 Docker Agent를 설치합니다.

```bash
# Install
$ brew install docker-agent

# Verify
$ docker-agent version
```

`docker-agent` 바이너리를 `~/.docker/cli-plugins`에 복사하여 Docker Agent를 docker CLI 플러그인으로 설치할 수도 있습니다. 그러면 `docker agent version`을 실행할 수 있습니다.

## 바이너리 릴리스 다운로드

GitHub Releases 페이지에서 Windows, macOS, Linux용 [미리 빌드된 바이너리 릴리스](https://github.com/docker/docker-agent/releases)를 다운로드합니다.

### macOS / Linux

```bash
# Download the latest release
OS=$(uname -s | tr '[:upper:]' '[:lower:]')
ARCH=$(uname -m); case "$ARCH" in x86_64) ARCH=amd64;; aarch64) ARCH=arm64;; esac
curl -L "https://github.com/docker/docker-agent/releases/latest/download/docker-agent-${OS}-${ARCH}" -o docker-agent
chmod +x docker-agent
sudo mv docker-agent /usr/local/bin/
docker-agent version

# or alternatively, instead of moving to /usr/local/bin:
mkdir -p ~/.docker/cli-plugins
sudo mv docker-agent ~/.docker/cli-plugins
docker agent version
```

### Windows

[릴리스 페이지](https://github.com/docker/docker-agent/releases)에서 `docker-agent-windows-amd64.exe`를 다운로드하고 이름을 `docker-agent.exe`로 바꾼 다음 PATH에 추가합니다. 또는 `~/.docker/cli-plugins`로 옮겨도 됩니다.

## 선택적 자체 업데이트

Docker Agent를 GitHub 릴리스의 독립 실행형 바이너리로 설치한 경우, `DOCKER_AGENT_AUTO_UPDATE`를 참으로 평가되는 값(`1`, `true`, `yes` 또는 `on`)으로 설정하여 자동 자체 업데이트를 사용할 수 있습니다.

```bash
# Enable for one command
DOCKER_AGENT_AUTO_UPDATE=1 docker agent run

# Or enable for the current shell session
export DOCKER_AGENT_AUTO_UPDATE=1
docker agent run
```

자체 업데이트를 활성화하면 Docker Agent는 일반 명령을 실행하기 전에 최신 GitHub 릴리스를 확인합니다. 더 새로운 릴리스가 있고 세션이 대화형이면, 새 버전을 설치할지 현재 버전을 계속 실행할지 묻습니다. 설치를 선택하면(또는 CI나 파이프 입력처럼 세션이 비대화형이어서 업데이트가 자동으로 진행되는 경우) 사용 중인 OS와 아키텍처에 맞는 애셋을 다운로드하고, 릴리스에서 제공하는 SHA-256 다이제스트/체크섬을 검증하고, 현재 바이너리를 교체한 다음, 같은 인수로 명령을 다시 시작합니다.

자체 업데이트는 실패해도 안전합니다. 확인, 다운로드, 검증, 설치, 재시작 중 어느 하나라도 실패하면 Docker Agent는 현재 바이너리를 계속 실행합니다. 버전/도움말/자동 완성 명령과 Docker CLI 플러그인 메타데이터 핸드셰이크는 자체 업데이트를 트리거하지 않습니다.

!!! note "Note"

    **패키지 관리자로 설치한 경우**

    Docker Desktop과 Homebrew는 이미 Docker Agent 업데이트를 관리합니다. 이러한 방법으로 Docker Agent를 설치했다면 해당 업데이트 메커니즘을 사용하는 것이 좋습니다. 자체 업데이트는 주로 독립 실행형 릴리스 바이너리를 위한 기능입니다.

## 소스에서 빌드하기

최신 기능을 사용하거나 기여하려면 소스에서 빌드합니다.

### 사전 요구 사항

- [Go 1.27](https://go.dev/dl/) 이상
- [Task](https://taskfile.dev/installation/)(빌드 도구)
- [golangci-lint](https://golangci-lint.run/docs/welcome/install/local/)(린트용)

```bash
# Clone the repository
git clone https://github.com/docker/docker-agent.git
cd docker-agent

# Build the binary
task build

# The binary is at ./bin/docker-agent
./bin/docker-agent --help
```

!!! tip "Tip"

    **Windows에서 빌드하기**

    Windows에서는 `task build` 대신 `task build-local`을 사용합니다. 이 명령은 Docker Buildx를 사용하여 Docker 컨테이너 안에서 바이너리를 빌드하므로 Windows 전용 툴체인 설정과 CGo 크로스 컴파일 관련 문제를 피할 수 있습니다. 출력은 `./dist` 디렉터리에 저장됩니다.

## API 키 설정하기

API 키를 사용하는 공급자의 경우 키를 환경 변수로 설정합니다. 계정 로그인과 로컬 모델 옵션은 [모델 설정하기](../set-up-a-model/index.md)에서 다룹니다.

```bash
# Pick one (or more) depending on your provider
export OPENAI_API_KEY="sk-..."           # OpenAI
export ANTHROPIC_API_KEY="sk-ant-..."    # Anthropic
export GOOGLE_API_KEY="AI..."            # Google Gemini (or GEMINI_API_KEY)
export GITHUB_TOKEN="ghp-..."            # GitHub Copilot (PAT with copilot scope)
export MISTRAL_API_KEY="..."             # Mistral
export OPENROUTER_API_KEY="..."          # OpenRouter
```

지원되는 공급자와 인증 방법의 전체 목록은 [공급자 자격 증명](../../providers/overview/index.md#provider-credentials)을 참고하세요.

!!! note "Note"

    에이전트 YAML에 구성한 공급자의 키만 있으면 됩니다. Docker Model Runner(DMR)를 사용하면 모델이 로컬에서 실행되므로 API 키가 필요하지 않습니다.

## 설치 확인하기

```bash
# Check the version
$ docker agent version

# Run the default agent
$ docker agent run

# Or run an agent from an OCI registry
$ docker agent run myorg/agent:tag
```

## 다음 단계는 무엇인가요?

- [**빠른 시작**](../quickstart/index.md): 5분 안에 첫 번째 에이전트를 만들고 실행합니다.
- [**문제 해결**](../../guides/troubleshooting/index.md): 무언가 동작하지 않나요? 디버그 모드, 일반적인 문제와 해결 방법을 설명합니다.
