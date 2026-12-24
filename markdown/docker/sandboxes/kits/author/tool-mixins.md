<!-- 원문: https://docs.docker.com/sandboxes/kits/author/tool-mixins/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 도구 믹스인 빌드하기

**제공 상태:** 얼리 액세스

도구 믹스인은 기존 워크로드에 실행 파일과 그에 필요한 설정을 추가합니다. 이 튜토리얼에서는 Claude Code를 믹스인으로 패키징하고, 셸 워크로드에 추가한 다음, Anthropic API에 대한 요청을 테스트합니다. 샌드박스는 셸을 시작하며, Claude Code를 언제 실행할지는 사용자가 선택합니다.

이 예제는 업스트림 [Claude Code 믹스인](https://github.com/docker/sandbox-kit-spec/tree/main/examples/claude-mixin)을 API 키 인증을 사용하도록 변형한 것입니다. 업스트림 예제에는 OAuth, 세션 스토리지, MCP 구성도 포함되어 있습니다.

`sbx`, Buildx가 포함된 Docker, Anthropic API 키가 필요합니다. 믹스인을 게시하려면 푸시할 수 있는 레지스트리 네임스페이스도 필요합니다. `shell`처럼 Claude Code를 아직 제공하지 않는 워크로드를 선택하세요. 믹스인은 `provides`에 `claude`를 선언하며, 같은 기능을 제공하는 두 키트는 충돌합니다. [버전 호환성](../index.md#version-compatibility)을 참고하세요.

## 실행 파일 패키징하기

Dockerfile과 YAML 디스크립터가 있는 `claude-mixin` 디렉터리를 만듭니다.

```text
claude-mixin/
├── claude-mixin.dockerfile
└── claude-mixin.yaml
```

Dockerfile은 빌드 스테이지에서 네이티브 Claude Code 실행 파일을 다운로드한 다음 빈 이미지로 복사합니다.

```dockerfile title="claude-mixin/claude-mixin.dockerfile"
FROM debian:trixie-slim AS build
ARG CLAUDE_VERSION
ARG TARGETARCH
RUN apt-get update && apt-get install -y --no-install-recommends curl ca-certificates
RUN case "$TARGETARCH" in \
      amd64) platform=linux-x64 ;; \
      arm64) platform=linux-arm64 ;; \
      *) echo "unsupported TARGETARCH: $TARGETARCH" >&2; exit 1 ;; \
    esac \
    && mkdir -p /out/usr/local/bin \
    && curl -fsSL "https://downloads.claude.ai/claude-code-releases/${CLAUDE_VERSION}/${platform}/claude" \
        -o /out/usr/local/bin/claude \
    && chmod 0755 /out/usr/local/bin/claude

FROM scratch
COPY --from=build /out/ /
```

BuildKit은 이미지의 Linux 아키텍처에 맞는 다운로드를 선택할 수 있도록 `TARGETARCH`를 제공합니다. `CLAUDE_VERSION`은 디스크립터에 설정합니다. 최종 스테이지에는 실행 파일만 들어 있으므로 믹스인은 워크로드에 Debian이나 다운로드 도구를 추가하지 않습니다.

Docker Sandboxes는 믹스인의 파일을 워크로드의 환경에 추가합니다. 워크로드는 자체 시작 명령, 사용자, 작업 디렉터리를 유지합니다. 이 예제에서는 Docker의 셸 워크로드를 사용합니다. 다른 워크로드를 선택할 때는 도구에 필요한 Linux 라이브러리와 셸을 제공하는지 확인하세요.

믹스인에는 Dockerfile이 추가하거나 변경한 파일만 포함됩니다. `scratch` 대신 더 큰 기본 이미지를 사용하면 그 이미지에서 바뀌지 않은 파일은 믹스인에 포함되지 않습니다.

## 런타임 접근 선언하기

설치할 버전과 Claude Code에 필요한 API 접근을 지정해 디스크립터를 만듭니다.

```yaml title="claude-mixin/claude-mixin.yaml"
# syntax=docker/sandbox-kit:3
schemaVersion: "3"
kind: mixin
displayName: Claude Code mixin

args:
  version:
    default: "2.1.278"
    pattern: '^[0-9]+\.[0-9]+\.[0-9]+$'
    buildArg: CLAUDE_VERSION

provides: ["claude@${{ kit.args.version }}"]

capabilities:
  - type: com.docker.sandbox/network-policy@1
    config:
      runtime:
        allow:
          - api.anthropic.com:443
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
```

`version` 인수는 Dockerfile에 `CLAUDE_VERSION`을 제공합니다. `provides` 항목은 다른 키트가 요구 사항을 확인할 수 있도록 설치된 Claude Code 버전을 나타냅니다.

네트워크 규칙은 Anthropic API에 대한 HTTPS 요청을 허용합니다. 자격 증명 항목은 호스트에 `anthropic`으로 저장된 키를 요청합니다. 샌드박스 안에서 `ANTHROPIC_API_KEY`에는 자리표시자가 들어 있습니다. Claude Code가 API를 호출하면 호스트 프록시가 실제 키를 `x-api-key` 헤더에 삽입합니다.

네트워크 접근과 자격 증명 접근은 별개입니다. 자격 증명을 선언해도 해당 서비스에 대한 연결이 허용되지는 않습니다. 이 예제에서는 `phase: runtime`을 `runtime.allow`와 함께 사용합니다. Dockerfile의 다운로드는 빌더의 네트워크를 사용하므로 디스크립터에 규칙이 필요하지 않습니다.

다른 워크로드와 함께 사용할 때도 따라가도록 도구의 접근 요구 사항은 믹스인에 두세요. 패키지 레지스트리처럼 프로젝트의 도구들이 공유하는 접근은 [키트 세트](kit-sets.md)에 넣을 수 있습니다.

## 믹스인 사용해 보기

호스트에 Anthropic API 키를 저장합니다.

```console
$ sbx secret set anthropic
```

`claude-mixin`이 있는 디렉터리에서 Docker가 게시한 셸 워크로드에 믹스인을 추가합니다.

```console
$ sbx run shell --name claude-mixin-test \
    --kit ./claude-mixin
```

메시지가 표시되면 믹스인의 자격 증명 요청을 승인합니다. `sbx`는 믹스인을 빌드하고, 실행 파일을 워크로드에 추가하고, 셸을 엽니다. 믹스인은 워크로드의 시작 명령을 대체하지 않습니다.

샌드박스 안에서 Claude Code가 실행되는지 확인합니다.

```console
$ claude --version
```

그런 다음 요청을 보내 네트워크 접근과 인증을 확인합니다. 이 명령은 Anthropic API를 사용하므로 사용 요금이 발생합니다.

```console
$ claude -p "Reply with the word hello."
```

응답이 오면 Claude Code가 API에 연결하고 저장된 키로 인증할 수 있다는 뜻입니다. 인증이 실패하면 키를 저장했는지, 키트의 키 사용 요청을 승인했는지 확인하세요. [자격 증명 바인딩](../../../sandboxes-cli/configuration/credentials/kit-approval.md)을 참고하세요. 네트워크 요청은 믹스인의 네트워크 규칙과 개발자 자신의 규칙을 결합한 샌드박스의 네트워크 정책도 충족해야 합니다. 자세한 내용은 [규칙이 결합되는 방식](../../../ai-governance/local/index.md#how-rules-combine)을 참고하세요.

대화형 세션을 시작하려면 인수 없이 `claude`를 실행합니다. 첫 실행 안내를 따르세요. 호스트로 돌아가려면 Claude Code와 셸을 종료합니다.

키트의 파일을 편집한 뒤에는 다른 이름으로 샌드박스를 만들어 변경 사항을 테스트하세요. 기존 샌드박스를 다시 열면 만들어질 때의 키트를 사용합니다.

## 믹스인 게시하기

다른 사람이 소스에서 빌드하지 않고도 사용할 수 있도록 믹스인을 빌드하고 게시합니다.

```console
$ docker login
$ docker buildx build ./claude-mixin -f ./claude-mixin/claude-mixin.yaml \
    -t docker.io/<NAMESPACE>/claude-mixin:1.0.0 --push
```

`<NAMESPACE>`를 푸시할 수 있는 Docker Hub 네임스페이스로 바꾸세요. `--kit`에 `./claude-mixin` 대신 게시된 참조를 사용하세요.

셸 워크로드와 이 믹스인을 하나의 키트로 공유하려면 [키트 세트 구성하기](kit-sets.md)를 참고하세요.

## 더 많은 소스 예제

[sandbox-kit-spec 예제](https://github.com/docker/sandbox-kit-spec/tree/main/examples)에는 살펴보고 응용할 수 있는 완전한 키트가 있습니다.

- [Claude Code 믹스인](https://github.com/docker/sandbox-kit-spec/tree/main/examples/claude-mixin)에는 추가 인증 옵션, 세션 스토리지, 에이전트 지침이 포함되어 있습니다.
- [GitHub CLI](https://github.com/docker/sandbox-kit-spec/tree/main/examples/gh)는 `gh`와 그 의존성을 네트워크 규칙, 자격 증명, 에이전트 지침과 함께 패키징합니다.
- [오늘의 메시지](https://github.com/docker/sandbox-kit-spec/tree/main/examples/motd)는 단일 파일 믹스인에서 인라인 Dockerfile과 빌드 인수를 사용합니다.

소스에서 도구를 빌드하거나, 설정 스크립트를 실행하거나, 그 밖에 재사용할 수 있는 방식의 예제는 [키트 작성 패턴](patterns.md)을 참고하세요.
