<!-- 원문: https://docs.docker.com/sandboxes/kits/author/build-an-agent/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 에이전트 워크로드 빌드하기

**제공 상태:** 얼리 액세스

원하는 Linux 기본 이미지에서 Claude Code를 실행하는 키트를 빌드합니다. 에이전트를 설치하고, Anthropic API에 대한 접근 권한을 부여하고, 팀을 위한 모델 설정과 지침을 추가합니다. 결과물은 로컬에서 실행하거나 다른 사람이 사용하도록 게시할 수 있는 워크로드 키트입니다. 다른 에이전트나 조직의 자체 기본 이미지에도 같은 단계를 따를 수 있습니다.

적합한 에이전트 이미지가 이미 있다면 [기존 에이전트 이미지 패키징하기](base-images.md#package-an-existing-agent-image)를 참고하세요. 게시된 에이전트 키트를 도구와 결합하려면 [키트 세트를 작성](kit-sets.md)하세요.

키트를 처음 접한다면 [키트 작성하기](index.md)에서 만들게 될 파일에 대한 소개를 읽어 보세요. 필드 정의는 [Docker Sandbox Kit Specification](https://github.com/docker/sandbox-kit-spec/blob/main/docs/spec/SPEC-v3.md)에 있습니다.

## 키트 디렉터리 준비하기

`sbx`, Buildx가 포함된 Docker, Anthropic API 키가 필요합니다. 에이전트가 작업할 프로젝트 옆에 디렉터리를 만듭니다.

```console
$ mkdir claude-team
```

완성된 디렉터리에는 파일 세 개가 있습니다.

```text
claude-team/
├── claude-team.yaml
├── claude-team.dockerfile
└── context.md
```

Dockerfile은 에이전트를 설치하고 이를 실행할 명령을 설정합니다. 디스크립터라고 하는 YAML 파일은 네트워크 접근과 자격 증명 등 에이전트를 실행하는 데 필요한 것을 Docker Sandboxes에 알려 줍니다. Markdown 파일에는 에이전트를 위한 지침이 들어 있습니다. 빌드가 두 파일을 모두 찾을 수 있도록 YAML 파일과 Dockerfile의 확장자 앞 이름을 같게 하세요.

이 키트는 기본 제공 `claude` 키트와 독립적으로 실행됩니다.

## 자신의 기본 이미지 사용하기

이 튜토리얼은 Red Hat Universal Base Image(UBI) 9에서 시작합니다. 다음 단계에서는 샌드박스에 필요한 도구, 사용자 계정, 인증서를 추가합니다. 조직에서 관리하는 이미지를 포함해 다른 Linux 이미지를 사용할 수도 있습니다. 같은 [기본 이미지 요구 사항](base-images.md#base-image-requirements)을 따르면서 해당 이미지에 맞게 패키지 명령과 계정 명령을 조정하세요.

### 시스템 패키지 설치하기

기본 이미지와 패키지를 지정해 `claude-team/claude-team.dockerfile`을 만듭니다.

```dockerfile title="claude-team/claude-team.dockerfile"
FROM registry.access.redhat.com/ubi9/ubi:9.8

USER root
RUN dnf install -y bash ca-certificates curl-minimal git shadow-utils tar gzip \
    && dnf clean all
```

Bash는 셸 명령을 실행하고, Git은 소스 저장소에 접근하며, curl은 CA 인증서를 사용해 HTTPS 요청을 보냅니다. 나머지 패키지는 에이전트의 사용자 계정을 만들고 설치 프로그램의 압축을 푸는 데 사용합니다. 프로젝트에 필요한 컴파일러, 라이브러리, 기타 도구가 있으면 여기에 추가하세요.

### 에이전트 계정 만들기

샌드박스에는 UID가 1000이고 홈 디렉터리가 `/home/agent`인 루트가 아닌 `agent` 사용자가 필요합니다. 이 계정과 작업 공간, 구성, 상태를 위한 쓰기 가능한 디렉터리를 만들려면 Dockerfile에 다음을 덧붙입니다.

```dockerfile title="Append to claude-team/claude-team.dockerfile"
RUN groupadd --gid 1000 agent \
    && useradd --uid 1000 --gid 1000 --create-home --shell /bin/bash agent \
    && mkdir -p /home/agent/workspace /home/agent/.local/bin \
        /home/agent/.local/share /home/agent/.local/state \
        /home/agent/.config/claude-team /home/agent/.docker/sandbox/locks \
    && chown -R agent:agent /home/agent
```

빌드 중에 이 디렉터리들을 만들면 Docker Sandboxes가 작업 공간과 스토리지를 마운트하기 전에 에이전트가 소유자가 됩니다. 이 예제에서 에이전트는 `sudo` 없이 실행되므로 시스템 패키지는 Dockerfile에서 설치하세요. 개별 샌드박스에 따라 달라지는 설정에는 install 훅을 사용하세요.

### 인증서 신뢰 준비하기

샌드박스의 HTTPS 요청은 프록시를 거칩니다. Docker Sandboxes는 샌드박스가 시작될 때 프록시의 인증 기관(CA)을 샌드박스의 신뢰할 수 있는 인증서에 추가합니다. UBI는 `sbx`가 사용하는 것과 다른 경로에 인증서를 보관합니다. 인증서를 예상 경로로 복사한 다음, 도구가 공개 인증서와 프록시를 모두 신뢰하도록 그 파일을 사용하게 지정합니다.

```dockerfile title="Append to claude-team/claude-team.dockerfile"
RUN update-ca-trust \
    && mkdir -p /usr/local/share/ca-certificates /etc/ssl/certs \
    && cp /etc/pki/tls/certs/ca-bundle.crt /etc/ssl/certs/ca-certificates.crt

ENV SSL_CERT_FILE=/etc/ssl/certs/ca-certificates.crt \
    CURL_CA_BUNDLE=/etc/ssl/certs/ca-certificates.crt \
    REQUESTS_CA_BUNDLE=/etc/ssl/certs/ca-certificates.crt \
    NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt
```

빌드 중에 회사 CA 인증서를 추가한다면 `update-ca-trust`를 실행하고 번들을 복사하기 전에 `/etc/pki/ca-trust/source/anchors/`에 추가하세요. 다른 배포판에서는 해당 배포판의 인증서 관리 명령과 원본 번들 경로를 사용하세요.

### 셸 환경 준비하기

한 셸에서 내보낸 환경 변수는 다른 셸에서 자동으로 사용할 수 없습니다. 에이전트가 이후 셸 세션에서 쓸 변수를 저장할 수 있는 파일을 제공하세요. 다음 줄은 그 파일을 만들고 로그인 셸, 대화형 셸, 비대화형 Bash 셸이 이를 읽도록 설정합니다.

```dockerfile title="Append to claude-team/claude-team.dockerfile"
RUN touch /etc/sandbox-persistent.sh \
    && chown agent:agent /etc/sandbox-persistent.sh \
    && chmod 0644 /etc/sandbox-persistent.sh \
    && printf '%s\n' '. /etc/sandbox-persistent.sh' \
        > /etc/profile.d/sandbox-persistent.sh \
    && printf '%s\n' '. /etc/sandbox-persistent.sh' >> /home/agent/.bashrc

ENV HOME=/home/agent \
    PATH="/home/agent/.local/bin:${PATH}" \
    BASH_ENV=/etc/sandbox-persistent.sh
```

`BASH_ENV`는 비대화형 Bash에 이 파일을 읽도록 지시합니다. 에이전트가 이를 사용하도록 하는 지침은 튜토리얼 뒷부분에서 포함합니다.

## 이미지에 에이전트 빌드하기

Claude Code를 `agent`로 설치하고 시작 명령을 설정하려면 Dockerfile에 다음을 덧붙입니다.

```dockerfile title="Append to claude-team/claude-team.dockerfile"
USER agent
ENV CLAUDE_ENV_FILE=/etc/sandbox-persistent.sh \
    IS_SANDBOX=1
ARG CLAUDE_VERSION
RUN curl -fsSL https://claude.ai/install.sh -o /tmp/install-claude.sh \
    && bash /tmp/install-claude.sh "${CLAUDE_VERSION}" \
    && rm /tmp/install-claude.sh

WORKDIR /home/agent/workspace
ENTRYPOINT ["claude", "--settings", "/home/agent/.config/claude-team/settings.json"]
CMD []
```

`agent`로 설치하면 Claude Code가 해당 사용자가 접근할 수 있는 `/home/agent/` 아래에 놓입니다. `CLAUDE_ENV_FILE`은 영구 환경 변수를 위해 준비한 파일을 Claude Code에 알려 줍니다. `CLAUDE_VERSION`은 다음 단계에서 디스크립터에 설정합니다.

Dockerfile은 사용자, 작업 디렉터리, 환경 변수, 시작 명령도 설정합니다. `CMD []`는 기본 이미지에서 상속된 인수를 모두 지웁니다. `--settings` 옵션은 각 샌드박스에 대해 선택한 모델을 불러옵니다. 해당 설정 파일은 [모델 설정 작성하기](#write-the-model-settings)에서 만듭니다.

이 이미지로 만든 샌드박스에는 모두 같은 Claude Code 바이너리가 들어 있습니다. 다음 단계에서는 Docker Sandboxes가 이를 실행하는 방식을 구성합니다. 추가하는 믹스인은 워크로드의 운영 체제 및 아키텍처와 호환되는 도구를 제공해야 합니다.

## 워크로드와 입력 기술하기

`claude-team/claude-team.yaml`을 만듭니다. 먼저 워크로드를 식별하고 인수 두 개를 선언합니다.

- `version`은 이미지를 빌드할 때 설치할 Claude Code 버전을 선택합니다.
- `model`은 샌드박스를 만들 때 사용할 모델을 선택합니다.

```yaml title="claude-team/claude-team.yaml"
# syntax=docker/sandbox-kit:3
schemaVersion: "3"
kind: workload
displayName: Team Claude Code
description: Claude Code with team defaults and API-key authentication

args:
  version:
    default: "2.1.278"
    pattern: '^[0-9]+\.[0-9]+\.[0-9]+$'
    buildArg: CLAUDE_VERSION
  model:
    default: sonnet
    enum: [sonnet, opus, haiku]

provides: ["claude@${{ kit.args.version }}"]
```

`version`은 Dockerfile의 `CLAUDE_VERSION` 빌드 인수를 설정합니다. 빌드는 버전을 `pattern`과 대조한 다음, 다른 키트가 어떤 Claude Code 버전이 설치되어 있는지 확인할 수 있도록 `provides`에 포함합니다.

`model`을 사용하면 각 샌드박스를 만들 때 모델을 선택할 수 있습니다. 선택 내용은 설정 파일에 들어가므로 설치된 에이전트는 바뀌지 않습니다.

## API 접근 허용하기

에이전트를 설치했으니 다음 단계는 Anthropic API에 대한 접근 권한을 부여하는 것입니다. `claude-team.yaml`의 최상위 수준에서 `provides` 뒤에 `capabilities` 목록을 추가합니다.

```yaml title="Add to claude-team/claude-team.yaml"
capabilities:
  - type: com.docker.sandbox/sbx@1
  - type: com.docker.sandbox/network-policy@1
    config:
      runtime:
        allow:
          - api.anthropic.com:443
```

네트워크 규칙은 샌드박스가 실행되는 동안 Anthropic API에 대한 HTTPS 요청을 허용합니다. Dockerfile에서 Claude Code를 다운로드할 때는 빌더의 네트워크를 사용하므로 여기에 규칙이 필요하지 않습니다.

`sbx@1` 항목은 `sbx`가 에이전트의 시작을 관리할 수 있도록 워크로드가 준비되었음을 선언합니다. 이에 필요한 셸과 사용자 계정은 [에이전트 시작 계약 선언하기](base-images.md#declare-the-agent-launch-contract)를 참고하세요.

## 자격 증명 선언하기

Claude Code는 API에 연결할 수 있지만 인증도 필요합니다. 자격 증명 기능을 추가해 어떤 키를 사용하고 요청에 어떻게 포함할지 Docker Sandboxes에 알려 줍니다. 키는 키트 외부의 호스트에 저장합니다.

같은 `capabilities` 목록에 다음 항목을 덧붙입니다.

```yaml title="Append under capabilities"
  - type: com.docker.sandbox/credential@1
    description: Anthropic API access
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
```

샌드박스는 `ANTHROPIC_API_KEY`에 자리표시자를 받습니다. Claude Code가 `api.anthropic.com`에 요청을 보내면 호스트 프록시가 실제 API 키를 `x-api-key` 헤더에 삽입합니다. 키는 호스트에 머무릅니다. 키트를 시작할 때 키의 값을 제공하고 사용을 승인하게 됩니다.

## 모델 설정 작성하기

Dockerfile의 시작 명령은 `/home/agent/.config/claude-team/settings.json`을 읽습니다. 수명 주기 기능을 사용해 샌드박스에 선택한 모델로 이 파일을 만듭니다.

`capabilities`에 다음 항목을 덧붙입니다.

```yaml title="Append under capabilities"
  - type: com.docker.sandbox/lifecycle@1
    config:
      files:
        - path: /home/agent/.config/claude-team/settings.json
          content: |
            {"model": "${{ kit.args.model }}"}
          mode: "0644"
```

Docker Sandboxes는 Claude Code가 시작되기 전에 선택한 `model`을 채워 파일을 기록합니다. 이 시점에 파일을 만들면 같은 이미지를 사용하면서도 샌드박스마다 다른 모델을 사용할 수 있습니다.

Docker Sandboxes는 install 훅을 실행한 뒤 UID 1000으로 이 파일들을 기록합니다. 이 예제처럼 에이전트가 쓸 수 있는 절대 경로를 사용하세요. `$HOME` 같은 셸 변수는 경로에서 확장되지 않습니다.

## 에이전트 지침 추가하기

키트는 Claude Code에 환경에 대한 지침도 제공할 수 있습니다. 다음 Markdown을 디스크립터 및 Dockerfile과 함께 저장합니다.

```markdown title="claude-team/context.md"
## Team workflow

Read the project's README before changing code. Run the project's checks
before reporting a task complete, and report any checks you couldn't run.

Claude Code is installed in this sandbox. Its additional settings are at
`/home/agent/.config/claude-team/settings.json`.

Use `/etc/sandbox-persistent.sh` for environment exports needed by later
Bash commands. Keep shell completion scripts out of that file because
non-interactive commands also source it.
```

이 지침을 포함하려면 `capabilities`에 agent-context 항목을 덧붙입니다.

```yaml title="Append under capabilities"
  - type: com.docker.sandbox/agent-context@1
    config:
      filename: CLAUDE.md
      contentFile: ./context.md
```

빌드는 `context.md`를 이미지에 포함합니다. 샌드박스가 실행되면 `sbx`는 마운트된 작업 공간의 상위 디렉터리에 `CLAUDE.md` 파일을 기록합니다. 이 파일은 Claude Code가 `context.md`를 참조하게 합니다. 프로젝트에 있는 `CLAUDE.md`는 그대로 유지됩니다.

긴 지침을 별도의 Markdown 파일로 관리하려면 이 예제처럼 `contentFile`을 사용하세요. `contentFile` 대신 `content`를 사용해 워크로드의 디스크립터에 지침을 직접 작성할 수도 있습니다. 여러 키트의 지침이 함께 작동하는 방식은 [런타임 접근과 지침](../../../sandboxes-cli/use-kits.md#runtime-access-and-instructions)을 참고하세요.

## 키 저장 및 실행하기

호스트에 Anthropic API 키를 저장합니다.

```console
$ sbx secret set anthropic
```

`claude-team`이 있는 디렉터리에서 프로젝트 경로를 지정해 키트를 시작합니다. 아래 명령에서 `./my-project`를 해당 경로로 바꾸세요.

```console
$ sbx run --name claude-team ./claude-team ./my-project
```

`sbx`는 키트를 빌드하고, 프로젝트를 작업 공간으로 마운트하고, Claude Code를 시작합니다. 메시지가 표시되면 저장된 키를 사용하겠다는 키트의 요청을 승인한 다음 Claude Code의 첫 실행 안내를 따르세요. 에이전트가 키를 사용하려면 저장된 키와 사용자의 승인이 모두 필요합니다. [자격 증명 바인딩](../../../sandboxes-cli/configuration/credentials/kit-approval.md)을 참고하세요.

샌드박스를 만들 때 다른 모델을 선택합니다.

```console
$ sbx run --name claude-team-opus ./claude-team ./my-project \
    --kit-arg claude-team.model=opus
```

`claude-team` 접두사는 로컬 키트 디렉터리의 이름과 일치합니다. Docker Sandboxes는 `opus`가 `enum`의 선택지 중 하나인지 확인한 다음 Claude Code가 시작되기 전에 설정 파일에 기록합니다.

## 반복 개선 및 게시하기

디스크립터, Dockerfile, 컨텍스트 파일을 편집하고 다른 이름으로 샌드박스를 하나 더 만들어 변경 사항을 테스트합니다.

```console
$ sbx run --name claude-team-test-2 ./claude-team ./my-project
```

기존 샌드박스를 다시 시작해도 편집 내용은 반영되지 않습니다. 로컬에서 다른 에이전트 버전을 시험하려면 디스크립터의 `args.version.default`를 업데이트하고 다른 샌드박스를 만드세요.

`sbx`는 로컬 빌드가 남아 있고 소스 파일과 키트 인수가 바뀌지 않았다면 그 빌드를 재사용합니다. 사용하지 않는 빌드는 [7일 후 정리](../../../sandboxes-cli/use-kits.md#choose-a-kit-source)될 수 있으며, 나중에 사용할 때 복원하거나 다시 빌드해야 할 수 있습니다. 소스 파일이나 키트 인수를 변경하면 `model`처럼 샌드박스 설정에만 영향을 주는 인수라도 빌드가 시작될 수 있습니다. 이때도 BuildKit은 바뀌지 않은 이미지 레이어를 재사용할 수 있습니다.

### 워크로드 게시하기

키트를 공유할 준비가 되면 Docker Hub에 로그인한 다음 Docker Buildx로 빌드하고 푸시합니다. `<NAMESPACE>`를 푸시할 수 있는 Docker Hub 네임스페이스로 바꾸세요.

```console
$ docker login
$ docker buildx build ./claude-team \
    --file ./claude-team/claude-team.yaml \
    --tag docker.io/<NAMESPACE>/claude-team:1.0.0 \
    --push
```

`--file` 옵션은 Buildx에 디스크립터를 읽도록 지시합니다. 디스크립터의 `syntax` 줄은 키트 프런트엔드를 선택하며, 이 프런트엔드는 함께 있는 Dockerfile을 읽고 게시된 이미지에 디스크립터를 포함합니다. 다른 에이전트 버전을 게시하려면 `--build-arg version=<CLAUDE_VERSION>`을 추가하세요. 이 플래그는 키트 인수 이름인 `version`을 사용하며, 디스크립터가 이를 Dockerfile의 `CLAUDE_VERSION`에 매핑합니다.

게시된 키트를 이미지 참조로 실행합니다.

```console
$ sbx run --name claude-team-shared docker.io/<NAMESPACE>/claude-team:1.0.0 ./my-project
```

멀티 플랫폼 이미지와 배포에 대한 자세한 내용은 [키트 빌드 및 배포하기](distribute.md)를 참고하세요. 도구를 워크로드와 별도로 패키징하는 방법은 [도구 믹스인 빌드하기](tool-mixins.md)를 참고하세요. 그 튜토리얼에서도 Claude Code를 패키징하므로 해당 믹스인은 셸 워크로드와 함께 사용하세요. 이 워크로드와 결합하면 `claude`를 제공하는 키트가 두 개가 되어 Docker Sandboxes가 거부합니다. 게시된 워크로드를 [키트 세트](kit-sets.md)에 포함하고 그곳에 설정과 지침을 추가할 수도 있습니다. 기본 이미지를 준비하고, 에이전트를 설치하고, 시작하는 방법은 여전히 워크로드가 정의합니다.
