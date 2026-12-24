<!-- 원문: https://docs.docker.com/ai/docker-agent/configuration/sandbox/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 샌드박스 모드

_격리된 [Docker 샌드박스 VM](../../../../sandboxes/index.md)에서 에이전트를 실행합니다._

## 개요

샌드박스 모드는 Docker Agent를 [Docker Sandboxes](../../../../sandboxes/index.md)와 통합합니다. Docker Agent는 독립 실행형 `sbx` CLI를 사용할 수 있으면 이를 우선 사용하고, 그렇지 않으면 `docker sandbox` CLI 플러그인을 사용합니다. `--sbx=false`는 플러그인 백엔드를 강제합니다. `--sandbox` 플래그는 선택된 백엔드에 VM을 생성하거나 재사용하도록 요청하고 그 안에서 Docker Agent를 시작합니다.

로컬 샌드박스에서는 에이전트 프로세스가 VM 안에서 실행되고 작업 디렉터리가 읽기/쓰기로 마운트됩니다. Docker Agent 구성 디렉터리와 스테이징된 키트는 읽기 전용으로 마운트됩니다. 해석된 내장 에이전트 정의도 읽기 전용으로 스테이징되므로 게스트의 별칭이 선택된 에이전트를 바꿀 수 없습니다. 로컬 에이전트 구성이 작업 디렉터리 밖에 있으면 그 상위 디렉터리도 읽기 전용으로 마운트됩니다. 작업 디렉터리 안의 에이전트 구성은 읽기/쓰기 마운트에 그대로 남습니다. 이러한 마운트로 노출된 파일은 에이전트가 계속 접근할 수 있습니다. Docker Agent는 샌드박스를 직접 구현하거나 `docker run` 컨테이너를 직접 시작하지 않고, 선택된 샌드박스 CLI를 오케스트레이션합니다.

!!! note "Note"

    **요구 사항**

    `--sandbox`를 사용하기 전에 [Docker Sandboxes](../../../../sandboxes/index.md)를 설치하고 구성하세요. `docker sandbox`를 사용할 수 있으면 독립 실행형 `sbx` CLI는 선택 사항입니다. 클라우드 모드에는 선택된 CLI의 클라우드 지원 빌드와 Docker 로그인이 필요하며, 로컬 Docker Desktop VM은 필요하지 않습니다. 키트 v3에는 v3를 지원하는 sbx 릴리스가 필요합니다.

## 사용법

`docker agent run` 명령에 `--sandbox` 플래그를 사용해 샌드박스 모드를 활성화합니다.

```bash
docker agent run --sandbox agent.yaml
```

Docker Agent는 선택된 샌드박스 백엔드에 샌드박스 VM을 시작하거나 재사용하도록 요청하고, 현재 작업 디렉터리를 마운트한 다음, 그 안에서 에이전트를 실행합니다.

## 플래그

| 플래그        | 기본값                                       | 설명                                                                                                      |
| ------------- | -------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `--sandbox`   | `false`                                      | 샌드박스 모드를 활성화합니다.                                                                             |
| `--template`  | `docker/docker-agent-sbx-templates:latest`   | 로컬 OCI 이미지, 또는 `--cloud`를 사용할 때는 기존 클라우드 템플릿 이름입니다. 로컬 기본값은 클라우드 모드에서 전달되지 않습니다. [샌드박스 템플릿](#sandbox-templates)을 참고하세요. |
| `--sbx` | `true` | 독립 실행형 `sbx`를 사용할 수 있으면 우선 사용합니다. `docker sandbox`를 강제하려면 `--sbx=false`로 설정하세요. |
| `--cloud` | `false` | 클라우드에서 실행합니다. `--sandbox`가 함께 적용됩니다. 호스트의 작업 공간/구성은 자동으로 업로드되지 않습니다. |
| `--sandbox-kit` | 설정되지 않음 | 워크로드 키트 참조로, sbx의 위치 인수인 시작 소스로 전달됩니다. `--template`과 함께 사용할 수 없습니다. |
| `--kit` | 설정되지 않음 | 추가 믹스인 키트 참조이며, 반복해서 지정할 수 있습니다. |
| `--kit-arg` | 설정되지 않음 | 키트 인수 `KEY=VALUE`이며, 반복해서 지정할 수 있습니다. 값은 변경 없이 sbx에 전달됩니다. |
| `--sandbox-ttl` | `1h` | 클라우드 수명입니다(0보다 크고 최대 24h). 만료되면 중지합니다. |
| `--no-kit`    | `false`                                      | [자동 키트](#auto-kit)를 비활성화합니다. 스킬이나 프롬프트 파일을 샌드박스에 스테이징하지 않습니다.       |

```bash
# Use a custom template image
docker agent run --sandbox --template myorg/custom-agent-template:latest agent.yaml

# Run without staging skills / prompt files into the sandbox
docker agent run --sandbox --no-kit agent.yaml
```

## 클라우드 샌드박스

```bash
# Uses sbx's built-in docker-agent workload and cloud credentials.
docker agent run --cloud --exec --model openai/gpt-5.6 default "Explain the sandbox environment"

# Run a published Docker Agent config; it must be self-contained remotely.
docker agent run --cloud --sandbox-ttl 2h myorg/coder:latest

# Use an existing cloud template containing docker-agent (not an OCI image ref).
docker agent run --cloud --template my-cloud-template --model openai/gpt-5.6 default
```

클라우드 실행은 **새로운 원격 작업 공간**을 사용합니다. Docker Agent는 현재 디렉터리, 로컬 YAML, 사용자 구성, 호스트 API 키, 자동 키트를 업로드하지 않습니다. 내장 에이전트, URL 또는 게시된 OCI 에이전트 참조를 사용하세요. 로컬 파일 참조(로컬 파일을 가리키는 별칭 포함)는 프로비저닝 전에 실패합니다. 원격 참조를 가리키는 호스트 별칭은 별칭 구성을 복사하지 않고 해석됩니다. `--working-dir`, `--attach`, `--prompt-file`, `--env-from-file`처럼 호스트에서만 유효한 경로 플래그는 거부됩니다. 대신 원격 설정, 파일, 경로를 워크로드 키트에 넣으세요.

내장 클라우드 에이전트에는 명시적인 `--model`(또는 호스트 별칭에 설정된 모델)이 필요합니다. sbx는 클라우드 시크릿이 구성되지 않은 공급자에 대해서도 프록시가 관리하는 표식 값(sentinel)을 노출할 수 있으므로, 자동 `first_available` 선택으로는 어떤 공급자를 사용할 수 있는지 안정적으로 알아낼 수 없습니다. 같은 이유로 게시된 에이전트는 모델을 고정하거나 명시적인 재정의를 받아들여야 합니다.

시크릿은 `sbx --cloud secret`으로 구성하고 이그레스는 키트/클라우드 정책에 선언하세요. 호스트 사용자 설정, 게이트웨이 기본값, 추론된 도구 호스트 허용, `runtime.network_allowlist`는 클라우드 정책에 다시 적용되지 **않습니다**. 이렇게 하면 키트의 제한이 약해지거나 로컬 자격 증명이 조용히 복사되는 일을 피할 수 있습니다. 에이전트에 필요한 모든 공급자, 레지스트리, 도구 엔드포인트는 클라우드 정책에서 접근할 수 있어야 합니다. CLI로 지정한 모델, 안전, flavor, 프롬프트 옵션은 여전히 적용됩니다.

Docker Agent는 `sbx --cloud run --detached`를 실행한 다음 `exec`를 사용합니다. 이렇게 하면 두 번째 에이전트 TUI를 시작하지 않고도 sbx의 v3 소스 빌드와 다중 키트 조립을 지원할 수 있습니다. 프로비저닝 메시지는 표준 오류로 보내고 표준 출력은 에이전트용으로 남겨 둡니다(`--json` 출력 포함). 파이프로 연결된/헤드리스 실행에서는 TTY를 할당하지 않습니다.

클라우드를 생성할 때마다 해당 호출에 고유한 임의의 이름과 `--new`가 지정되므로 실수로 다른 실행을 재개할 수 없습니다. 프로비저닝이 중단되면 반환된 ID가 있는 경우 이를 보존하고, 없으면 정리를 위해 그 이름을 `sbx --cloud ls`와 대조합니다. 그래도 서버 쪽 결과를 알 수 없으면 이름과 복구 지침을 출력하며, TTL이 최후의 수단으로 남습니다. 관련 없는 샌드박스는 중지하지 않습니다.

에이전트 실패나 취소를 포함해 종료할 때 Docker Agent는 **중지**를 요청하여 원격 파일은 보존하고 컴퓨팅은 해제합니다. 클라이언트가 사라지는 경우에는 `--on-timeout stop`이 지정된 1시간 TTL이 대비책이 됩니다. `--sandbox-ttl`로 재정의하지 않는 한 이 TTL이 실행 시간을 제한합니다. 샌드박스 ID와 정리 힌트는 표준 오류로 출력됩니다. 중지는 비동기적이므로 재개하기 전에 `sbx --cloud ls`를 확인하세요. 중지된 샌드박스와 저장된 데이터에는 여전히 스토리지 요금이 발생할 수 있습니다.

파일을 복구하려면 중지된 샌드박스를 명시적으로 다시 시작하고, 원하는 경로를 복사한 다음, 샌드박스를 중지하거나 제거하세요.

```bash
sbx --cloud exec sbx_ID true
sbx --cloud cp sbx_ID:/home/agent/workspace ./sandbox-output
sbx --cloud stop sbx_ID
# When the data is no longer needed:
sbx --cloud rm --force sbx_ID
```

로컬 체크아웃 위에 자동으로 다시 복사하는 기능은 없습니다. `sbx cp`는 스냅샷이지 동기화 엔진이 아니며, 클라우드 파일 API에는 심볼릭 링크와 빈 디렉터리와 관련된 제한이 있습니다. 키트를 사용해 원격에서 저장소를 클론하거나 파일을 명시적으로 전송하세요.

## 샌드박스 키트 v3

`--sandbox-kit`은 워크로드를 선택하고, 반복 지정한 `--kit` 플래그는 믹스인을 추가합니다. 참조는 명시적인 로컬 경로, ZIP, git 참조, OCI 아티팩트일 수 있습니다. 빌드, 캐싱, 조합 순서, 인수 유효성 검사, 자격 증명 기능, 권한 검사는 sbx가 담당합니다. 하나의 조합에 속한 모든 구성 요소는 같은 키트 문법을 사용해야 합니다. sbx에 내장된 docker-agent 워크로드는 현재 v2이므로, v3 믹스인을 추가할 때는 v3 워크로드를 선택하세요.

```bash
docker agent run --sandbox --sandbox-kit ./my-workload \
  --kit myorg/tooling:3 --kit-arg tool_version=1.2.3 agent.yaml

docker agent run --cloud --sandbox-kit ./my-workload \
  --kit myorg/tooling:3 myorg/coder:latest
```

워크로드는 PATH에 `docker-agent`를 제공해야 합니다. `--template`은 `--sandbox-kit`과 함께 사용할 수 없으며, 클라우드 템플릿 시작에도 믹스인을 사용할 수 없습니다. 네트워크 정책, 공급자 자격 증명, 공유 스킬, 에이전트 컨텍스트, 헤드리스/재개 세션 명령을 선언하는 [v3 워크로드 예제](https://github.com/docker/docker-agent/tree/main/docs/configuration/sandbox/kit)를 참고하세요.

명시적인 워크로드를 사용하면 Docker Agent는 sbx가 제공하는 스킬/컨텍스트를 가리지 않도록 호스트 자동 키트를 비활성화합니다. 또한 생성 후에 허용 항목을 추가하지 않고 네트워크 정책을 키트에 맡깁니다. 로컬 Docker 게이트웨이 인증은 v3 자격 증명/네트워크 믹스인을 사용하며, 기존 기본 시작 방식은 v2 로그인 키트를 유지합니다. 클라우드 게이트웨이 자격 증명은 호스트에서 전달되지 않습니다.

!!! note "Note"

    현재 sbx의 클라우드 업로드/조립 키트 경로는 필수 자격 증명 기능을 거부하며 선택적 바인딩을 누락할 수 있습니다. 공유 호스트 스킬도 클라우드 모드에서는 사용할 수 없습니다. sbx의 진단을 따르고 계정의 클라우드 시크릿/정책을 별도로 구성하세요. Docker Agent는 이러한 검사를 우회하지 않습니다.

### 특정 에이전트를 항상 샌드박스에서 실행하기

[별칭](../../features/cli/index.md#docker-agent-alias)에 `--sandbox`를 추가하면 그 별칭을 호출할 때마다 자동으로 샌드박스 경로를 사용합니다.

```bash
docker agent alias add safe-coder myorg/coder --sandbox
docker agent run safe-coder
```

명령줄의 명시적인 `--sandbox=false`는 여전히 우선하므로, 별칭을 건드리지 않고도 한 번의 실행에서 샌드박스를 사용하지 않을 수 있습니다.

### 에이전트 구성에 기본값 넣기

에이전트 작성자는 YAML 자체에 샌드박스 기본값을 선언할 수 있습니다. 그러면 에이전트를 호출하는 누구나 `--sandbox`를 전달해야 한다는 사실을 알거나 기억할 필요 없이 자동으로 샌드박스 경로를 사용하게 됩니다.

```yaml
# agent.yaml
runtime:
  sandbox: true

agents:
  root:
    model: openai/gpt-4o
    description: A helpful assistant
    instruction: You are a helpful assistant.
    toolsets:
      - type: shell
```

```bash
docker agent run agent.yaml   # runs in a sandbox automatically
```

규칙은 별칭과 같습니다. CLI의 명시적인 `--sandbox=false`가 구성 기본값을 재정의하므로, YAML을 편집하지 않고도 호스트에서 에이전트를 디버깅할 수 있습니다.

### 네트워크 허용 목록 선언하기

러너는 이미 [도구 설치 호스트](#network-allowlist)와 [모델 게이트웨이](#how-local-sandbox-mode-works)를 자동으로 엽니다. 하지만 이러한 리졸버가 추론할 수 없는 엔드포인트(사용자 지정 MCP 서버, 타사 API, aqua 리졸버가 다루지 않는 레지스트리)와 통신하는 에이전트는 처음 접속할 때 샌드박스 프록시로부터 여전히 403을 받게 됩니다.

이러한 호스트를 `runtime.network_allowlist`에 선언하면 추론된 집합과 합쳐지므로, 에이전트가 첫 요청부터 접근할 수 있습니다.

```yaml
# agent.yaml
runtime:
  sandbox: true
  network_allowlist:
    - api.example.com
    - registry.npmjs.org
```

각 항목은 선택적으로 `:port` 접미사가 붙는 호스트 이름입니다. 쉼표나 공백이 포함된 항목은 경고와 함께 무시되므로, 항목 하나로 여러 규칙을 정책 엔진에 몰래 넣을 수 없습니다. 러너는 시작하기 전에 결과 허용 목록을 출력하므로 실행이 정확히 어떤 호스트를 여는지 점검할 수 있습니다.

### 자신만의 허용 목록 유지하기

여러 에이전트에서 계속 필요한 호스트(회사 프록시, 자체 호스팅 레지스트리 등)의 경우, `docker agent sandbox allow`가 항목을 `~/.config/cagent/config.yaml`에 한 번 기록하고 이후의 모든 `--sandbox` 실행에서 추론된 집합 및 에이전트가 선언한 집합과 합칩니다.

```bash
# I just got a `Blocked by network policy` 403 on api.example.com.
docker agent sandbox allow api.example.com

# See what's currently persisted.
docker agent sandbox list

# Drop a host you no longer need.
docker agent sandbox deny api.example.com
```

키트의 도구 세트별 호스트 리졸버가 실패하면(시작 요약의 `! using fallback host set` 줄) 이제 러너가 이 명령을 가리키는 힌트를 출력합니다. 따라서 더 넓게 잡은 보수적인 폴백 호스트 집합에 의존하는 대신, 누락된 호스트를 한 줄로 영구적으로 해결할 수 있습니다.

## 샌드박스 템플릿

샌드박스 템플릿은 샌드박스 VM이 부팅되는 OCI 이미지입니다. 기본 OS와 VM 안에서 사용할 수 있는 도구를 결정하며, `docker-agent` 바이너리가 이미 들어 있는지도 여기에 달려 있습니다. `--template`(또는 샌드박스 백엔드의 `create` 명령에서는 `-t`)으로 선택합니다.

### 기본 템플릿

`--template`의 기본값은 `docker/docker-agent-sbx-templates:latest`입니다. 이 저장소의 자체 CI가 최신 `v*` 릴리스에서 빌드하고 게시하는 템플릿입니다. 포함된 내용과 사용 가능한 다른 태그는 [저장소가 게시하는 템플릿](#the-repo-published-templates)을 참고하세요.

### 저장소가 게시하는 템플릿

이 저장소의 자체 CI는 [`Dockerfile`](https://github.com/docker/docker-agent/blob/main/Dockerfile)의 `template` 스테이지에서 샌드박스 템플릿을 빌드하여 `docker/docker-agent-sbx-templates`로 게시합니다.

| 태그      | 빌드 원본                      | 사용 시점                                                           |
| --------- | ------------------------------ | ------------------------------------------------------------------- |
| `:latest` | 최신 `v*` 릴리스               | 릴리스 수준의 안정성을 갖춘 최신 Docker Agent 템플릿을 원할 때(기본값) |
| `:edge`   | 현재 `main` 브랜치             | 오늘의 `main` 빌드를 원하고 낮은 안정성을 감수할 수 있을 때         |

(릴리스마다 `docker/docker-agent-sbx-templates:1.2.3`처럼 버전이 고정된 해당 태그도 게시됩니다.)

`:latest`가 기본값입니다. 아직 릴리스되지 않은 수정이나 기능이 꼭 필요하고 가끔 발생하는 문제를 감수할 수 있을 때만 `:edge`를 사용하세요. 재현 가능한 실행을 위해서는 태그 대신 `docker/docker-agent-sbx-templates@sha256:...`처럼 다이제스트로 고정하세요.

`--template`으로 선택합니다.

```bash
$ docker agent run --sandbox --template docker/docker-agent-sbx-templates:edge agent.yaml
```

또는 Docker Agent를 거치지 않고 [`sbx`](../../../../sandboxes/index.md) CLI에 직접 지정합니다.

```bash
$ sbx create -t docker/docker-agent-sbx-templates:latest
```

!!! tip "Tip"

    [`sbx` 문서](../../../../sandboxes/index.md)는 Docker Agent와 별개로 샌드박스 CLI와 런타임을 다룹니다.

### 포함된 내용

이 저장소의 [`Dockerfile`](https://github.com/docker/docker-agent/blob/main/Dockerfile)에 있는 `template` 스테이지는 `docker/sandbox-templates:shell-docker` 위에 레이어를 쌓아 다음을 추가합니다.

- `docker-agent` 바이너리
- VM 안에서 대화형으로 디버깅하기 위한 `vim`과 `tmux`
- VM 안에서 Kubernetes 클러스터와 상호 작용하기 위한 `kubectl`
- VM 안에서 AWS로 작업하기 위한 **AWS CLI**(`aws`)
- `~/.docker/cli-plugins/docker-mcp`에 설치된 **`docker-mcp`** Docker CLI 플러그인

이 이미지에는 샌드박스 도구가 식별할 수 있도록 `com.docker.sandboxes.flavor=docker-agent-docker` 레이블이 붙어 있습니다.

## 예

```yaml
# agent.yaml
agents:
  root:
    model: openai/gpt-4o
    description: Agent with sandboxed shell
    instruction: You are a helpful assistant.
    toolsets:
      - type: shell
```

```bash
docker agent run --sandbox agent.yaml
```

## 로컬 샌드박스 모드의 동작 방식

1. `--sandbox`는 Docker Agent에 독립 실행형 `sbx`를 사용할 수 있으면 이를 호출하고, 그렇지 않으면 `docker sandbox`를 호출하도록 지시합니다.
2. `--template`으로 전달된 이미지에서 새 샌드박스 VM이 생성됩니다.
3. 현재 작업 디렉터리가 VM에 마운트되고, 이미지나 워크로드 키트가 에이전트 바이너리를 제공합니다.
4. [자동 키트](#auto-kit)가 호스트에 스테이징되고 VM에 읽기 전용으로 바인드 마운트되므로, 에이전트가 샌드박스 안에서 스킬과 프롬프트 파일을 볼 수 있습니다.
5. 구성된 [모델 게이트웨이](../../features/cli/index.md#runtime-configuration-flags)와 자동 설치 프로그램이 에이전트의 MCP/LSP 도구 세트를 위해 필요로 하는 패키지 호스트에 대해 기본 거부 네트워크 프록시가 열립니다.
6. 모든 도구(셸, 파일 시스템, 백그라운드 작업 등)가 VM 안에서 실행됩니다.
7. Docker Agent는 로컬 샌드박스 수명 주기 관리를 sbx에 맡깁니다. 이름 있는 샌드박스는 시작 구성(작업 공간, 정확한 마운트 모드, 템플릿, 순서가 있는 키트와 인수, 로컬 키트 내용)이 같을 때만 재사용됩니다. 구성이 바뀌면 새 이름이 지정되며, 이전 샌드박스는 절대 자동으로 삭제되지 않습니다. 사용하지 않는 샌드박스는 `sbx rm --force NAME`으로 명시적으로 제거하세요.

### 기본 템플릿에 포함된 것

기본 템플릿(`docker/docker-agent-sbx-templates:latest`)은 이 저장소의 자체 `Dockerfile`에서 빌드됩니다. `docker-mcp` CLI 플러그인을 포함한 정확한 내용은 [포함된 내용](#what-they-contain)을 참고하세요.

## 자동 키트

샌드박스 VM은 자체 파일 시스템과 `$HOME`을 가지므로, 호스트의 `~/.agents/skills/`, `~/.claude/skills/`, 프로젝트 수준의 `.agents/skills/`, `AGENTS.md`와 `CLAUDE.md` 같은 프롬프트 파일은 그 안에서 보이지 않습니다. 이 간극을 메우기 위해 Docker Agent는 자동으로 **키트**를 빌드합니다. 키트는 샌드박스가 시작되기 전에 호스트에 스테이징되고 VM의 같은 경로에 읽기 전용으로 바인드 마운트되는 자체 완결형 디렉터리입니다.

이 호스트 자동 키트는 sbx 워크로드/믹스인 키트와는 다릅니다. 에이전트 참조가 있는 로컬 기본 템플릿 시작에서는 빌드되지만 `--cloud`나 `--sandbox-kit`에서는 빌드되지 않습니다. `--no-kit`으로 사용하지 않을 수 있습니다.

### 스테이징되는 항목

키트는 명령줄에서 참조한 에이전트에 대해 다음을 수집합니다.

- **로컬 [스킬](../../features/skills/index.md)**: 호스트에서 발견된 모든 `SKILL.md`(전역 `~/.codex/skills/`, `~/.claude/skills/`, `~/.agents/skills/`와 프로젝트의 `.claude/skills/`, `.github/skills/`, `.agents/skills/`)가 `<kit>/skills/<skill-name>/` 아래에 복사됩니다. 샌드박스 안의 스킬 로더는 (존재하지 않는) 호스트 `$HOME` 대신 키트에서 읽습니다.
- **프롬프트 파일**: 에이전트의 `add_prompt_files`로 참조된 모든 파일(`AGENTS.md`, `CLAUDE.md` 등)이 수집됩니다. 이미 작업 디렉터리 아래에 있는 파일은 그대로 두고(라이브 작업 공간 마운트로 보입니다), 그 밖에 있는 파일(예: `$HOME`의 `AGENTS.md`)은 `<kit>/prompt_files/` 아래에 복사됩니다.
- **매니페스트**: `<kit>/manifest.json`에 스테이징된 내용이 기록됩니다. 디스크의 사본은 샌드박스 안에서 호스트 파일 시스템을 파악하는 데 쓰일 수 없도록 정제됩니다.

시작하기 전에 Docker Agent는 스테이징된 항목의 요약을 출력하므로, 에이전트가 샌드박스 안에서 정확히 어떤 스킬과 프롬프트 파일에 접근할 수 있는지 확인할 수 있습니다.

키트를 빌드할 때 `add_prompt_files` 항목은 로컬 상대 경로(예: `AGENTS.md` 또는 `instructions/AGENTS.md`)여야 하며, 절대 경로나 `..`로 벗어나는 경로는 사용할 수 없습니다. 대상에 심볼릭 링크가 포함된 경우를 포함해, 스테이징 쓰기는 키트 디렉터리 안으로 제한됩니다.

스킬 탐색과 파일 읽기는 스킬 디렉터리에 고정되므로, 파일이나 상위 디렉터리를 밖으로 벗어나는 심볼릭 링크로 바꿔도 외부 콘텐츠를 키트에 복사할 수 없습니다. 스킬 디렉터리를 가리키는 파일 심볼릭 링크(상대 또는 절대)는 지원되며, 외부를 가리키는 링크, 끊어진 링크, 디렉터리 심볼릭 링크는 건너뜁니다.

### 시크릿 가리기

키트에 복사되는 모든 텍스트 파일은 [portcullis](https://github.com/docker/portcullis)를 거치며, 스테이징된 사본에서 탐지 패턴과 일치하는 시크릿(API 키, 토큰 등)이 가려집니다. 출력되는 키트 요약에는 시크릿이 하나 이상 치환된 파일마다 `(redacted)`가 표시됩니다. 탐지는 최선의 노력 수준입니다. portcullis는 일반적인 시크릿 형식을 인식하지만 새롭거나 난독화된 토큰은 빠져나갈 수 있으므로, 키트는 애초에 스킬 소스에 시크릿을 넣지 않는 것을 대신할 수 없습니다.

### 네트워크 허용 목록

샌드박스 템플릿에는 주요 모델 공급자는 허용하지만 `*.docker.com`과 자동 설치 프로그램이 접근하는 모든 패키지 레지스트리/소스 호스트는 차단하는 기본 거부 네트워크 프록시가 함께 제공됩니다. 에이전트가 `command`와 설치 가능한 `version`이 있는 MCP 또는 LSP 도구 세트를 선언하면, 키트 빌드는 각 도구 세트의 패키지를 [aqua](https://aquaproj.github.io/) 레지스트리에서 확인하고 샌드박스 안의 자동 설치 프로그램에 필요한 최소한의 호스트 집합을 계산합니다(`go_install` 패키지에는 Go 모듈 프록시와 툴체인 부트스트랩, `github_release` 패키지에는 GitHub 릴리스 호스트 등). 그런 다음 이 호스트들과 `models.dev`(샌드박스 안의 에이전트가 컨텍스트 제한, 가격, 기능 같은 모델 메타데이터를 확인하는 데 필요하며, 없으면 첫 카탈로그 조회가 `403 Blocked by network policy` 오류로 실패합니다), 그리고 구성된 [`--models-gateway`](../../features/cli/index.md#runtime-configuration-flags)가 샌드박스 프록시의 허용 목록에 추가됩니다. 도구 세트별 레지스트리 조회가 실패하면 실행이 여전히 성공할 수 있도록 보수적인 폴백 합집합을 사용하며, 영향을 받은 도구 세트는 출력되는 요약에 표시됩니다.

### 캐싱

키트는 Docker Agent 캐시 디렉터리(macOS에서는 `~/Library/Caches/cagent/sandbox-kits/<hash>`) 아래에 에이전트 참조의 콘텐츠 해시를 키로 저장됩니다. 여러 실행에서 같은 에이전트를 재사용하면 같은 키트 디렉터리를 그 자리에서 재사용하며, 디스크 사용량은 실행한 서로 다른 에이전트 수로 제한됩니다. 재사용되는 샌드박스 VM이 키트의 바인드 마운트 경로를 직접 참조하고 있어 이를 삭제하면 샌드박스를 시작할 수 없게 되므로, 키트는 의도적으로 실행 사이에도 디스크에 유지됩니다.

### 키트 비활성화하기

키트 빌드를 완전히 건너뛰려면 `--no-kit`을 전달하세요. 그러면 에이전트는 Docker Agent가 스테이징한 호스트 스킬이나 외부 프롬프트 파일 없이 실행됩니다. 도구 설치 호스트 추론은 건너뛰지만, 게이트웨이, models.dev, 선언된 허용 항목과 사용자 허용 항목은 기본 로컬 시작에 여전히 적용됩니다. 샌드박스 자체를 디버깅할 때나 호스트 스킬에 의존하지 않는 에이전트에 유용합니다.

```bash
docker agent run --sandbox --no-kit agent.yaml
```

!!! warning "Warning"

    **제한 사항**

    - 기존 샌드박스나 사용자가 만든 샌드박스는 작업 공간을 공유한다는 이유만으로 가져다 쓰거나 제거하지 않습니다. 시작 구성이 바뀌어도 이전 샌드박스는 그대로 남습니다. 재현성을 위해 원격 키트/이미지는 다이제스트로 고정하세요. 변경 가능한 태그는 재사용할 때 새로 고쳐지지 않습니다.
    - 작업 디렉터리, 에이전트 구성 디렉터리, 그리고 (스테이징된 경우) 키트 디렉터리만 마운트되며, 다른 호스트 파일은 에이전트에 보이지 않습니다.
    - 네트워크 이그레스는 샌드박스 백엔드의 기본 거부 정책과 위에서 설명한 실행별 허용 목록으로 제한됩니다.

명시적인 로컬 `--data-dir`(또는 `DOCKER_AGENT_DATA_DIR`)과 `--cache-dir` 재정의는 쓰기 가능한 작업 공간 안에 있을 때만 전달됩니다. 그 밖의 경로는 조용히 다른 세션 데이터베이스를 사용하거나 다른 호스트 디렉터리를 노출하는 대신 거부됩니다.
