<!-- 원문: https://docs.docker.com/ai/docker-agent/concepts/distribution/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 에이전트 배포

*컨테이너 이미지처럼 OCI 호환 레지스트리를 통해 에이전트를 패키징, 공유, 실행합니다.*

## 개요

Docker Agent 에이전트는 모든 OCI 호환 레지스트리(Docker Hub, GitHub Container Registry 등)에 푸시하고 어디서나 풀하거나 실행할 수 있습니다. 덕분에 Docker 이미지를 공유하는 것만큼 쉽게 에이전트를 공유할 수 있습니다.

!!! tip "Tip"

    배포와 관련된 CLI 명령은 [CLI 레퍼런스](../../features/cli/index.md)(`docker agent share push`, `docker agent share pull`, `docker agent alias`)를 참고하세요.

## 에이전트 푸시하기

```bash
# Push to Docker Hub
$ docker agent share push ./agent.yaml docker.io/username/my-agent:latest

# Push to GitHub Container Registry
$ docker agent share push ./agent.yaml ghcr.io/username/my-agent:v1.0
```

## 에이전트 풀하기

```bash
# Pull an agent
$ docker agent share pull docker.io/username/my-agent:latest

# Pull from Docker Hub shorthand
$ docker agent share pull myorg/agent:tag
```

## 에이전트 서명 및 암호화하기

`share push --key <key>`는 일치하는 키를 가진 사람이 에이전트를 풀할 때, 해당 에이전트를 여러분이 게시했으며 변경되지 않았음을 확인할 수 있도록 에이전트를 보호합니다. YAML은 **항상 평문으로 푸시되며**, 증거만 OCI 매니페스트 어노테이션에 들어갑니다. `share pull --key <key>`는 검사를 수행하고 실패하면 아티팩트를 거부합니다.

키는 인라인으로 지정하거나 `file://` 접두사를 붙인 경로로 지정합니다(URL이 아닌 단순 접두사입니다. `file://./agent.key`, `file:///etc/agent.key`, `file://~/.ssh/id_ed25519`, `file://C:\keys\agent.key`가 모두 동작하며 퍼센트 디코딩은 하지 않습니다). `file://`로 시작하는 키 자료는 인라인으로 전달할 수 없으므로 대신 파일 형식을 사용하세요. `DOCKER_AGENT_ENCRYPT_KEY`도 같은 형식을 받으며 `--key`가 설정되지 않았을 때 사용됩니다.

```bash
# Asymmetric: sign with a private key, verify with the public key
$ docker agent share push ./agent.yaml myorg/agent:v1 --key file://~/.ssh/id_ed25519
$ docker agent share pull myorg/agent:v1 --key file://~/.ssh/id_ed25519.pub

# Symmetric: same secret on both sides
$ openssl rand -hex 32 > agent.key
$ docker agent share push ./agent.yaml myorg/agent:v1 --key file://agent.key
$ docker agent share pull myorg/agent:v1 --key file://agent.key

# Symmetric, inline
$ docker agent share push ./agent.yaml myorg/agent:v1 --key "$(openssl rand -hex 32)"
```

### 키 형식

키 종류는 내용에서 감지됩니다.

| 키 내용                                               | 종류       | 서명 | 검증 | `--encrypt` |
| ---------------------------------------------------------- | ---------- | ---- | ------ | ----------- |
| PEM / OpenSSH **Ed25519** 개인 키                      | 비대칭 | ✓    | ✓      | ✗           |
| PEM / OpenSSH **ECDSA** 또는 **RSA** 개인 키             | 비대칭 | ✓    | ✓      | ✓           |
| PEM / OpenSSH 공개 키(`.pub`)                          | 비대칭 | ✗    | ✓      | ✗           |
| 그 외: 16바이트 이상의 원시 **시크릿**       | 대칭  | ✓    | ✓      | ✓           |

암호문으로 보호된 키는 지원되지 않습니다. PEM 경계(`-----BEGIN`)나 OpenSSH 키 타입 표시(`ssh-`, `ecdsa-sha2-`, `sk-ssh-`, `sk-ecdsa-`)가 어디에든 포함되어 있으면 키로 취급하며, 파싱되지 않으면 거부합니다. 손상된 공개 키가 조용히 시크릿으로 사용되는 일은 없습니다. 대칭 시크릿은 공개된 YAML을 대상으로 오프라인에서 추측할 수 있으므로 비밀번호가 아닌 무작위 자료(`openssl rand -hex 32`)를 사용하세요.

### 모드

- **서명**(기본값): 아티팩트를 설명하는 in-toto 스테이트먼트에 대한 서명(개인 키) 또는 HMAC(시크릿)을 기록합니다. 공개 키나 시크릿을 가진 사람은 누구나 무결성과 출처 증명, 그리고 아티팩트가 게시될 때의 참조에서 제공되고 있는지를 검증할 수 있습니다.
- **암호화**(`--encrypt`): 전체 YAML의 인증된 암호화 사본을 추가로 기록합니다. 시크릿이나 개인 키를 가진 사람은 레이어 없이 어노테이션만으로 YAML을 복구할 수 있습니다. 비대칭 키를 사용할 때는 개인 키가 필요하며 서명도 계속 기록됩니다. 공개 키로 암호화한 사본은 누구나 만들 수 있으므로 그 자체로는 아무것도 증명하지 못합니다.

풀하는 쪽에서는 모드를 선택할 필요가 없습니다. 무엇이 기록되었는지는 어노테이션이 설명하며, 검증은 존재하는 항목을 모두 확인합니다. 비대칭 키를 사용할 때는 아티팩트에 반드시 서명이 있어야 하며, 이는 서명된 아티팩트를 암호화 전용 아티팩트로 다운그레이드하는 것도 막습니다.

### 서명된 메타데이터(DSSE + in-toto)

서명은 YAML을 직접 대상으로 하지 않습니다. 서명 대상은 [DSSE 봉투](https://github.com/secure-systems-lab/dsse)(`application/vnd.dsse.envelope.v1+json`)에 담긴 [in-toto Statement v1](https://github.com/in-toto/attestation/blob/main/spec/v1/statement.md)이며, `io.docker.agent.attestation` 어노테이션에 평문으로 기록됩니다. 이 형식은 cosign과 in-toto 도구가 사용하는 형식이므로 Docker Agent 없이도 증명을 읽고 검증할 수 있습니다.

매니페스트에는 이를 위한 두 개의 어노테이션이 있습니다.

| 어노테이션                     | 내용                                                              |
| ------------------------------ | --------------------------------------------------------------------- |
| `io.docker.agent.attestation`  | DSSE 봉투(`application/vnd.dsse.envelope.v1+json`)의 base64 |
| `in-toto.io/predicate-type`    | 스테이트먼트의 `predicateType`. 소비자가 디코딩하지 않고 필터링할 수 있게 함 |

`in-toto.io/predicate-type`은 BuildKit이 in-toto 증명 레이어에 넣는 것과 같은 키입니다. 이는 서명 범위 밖에 있는 편의용 힌트입니다. 검증은 항상 서명된 스테이트먼트 안의 `predicateType`을 사용하고 어노테이션은 무시합니다.

```json
{
  "_type": "https://in-toto.io/Statement/v1",
  "subject": [
    {
      "name": "index.docker.io/myorg/agent:v1",
      "digest": { "sha256": "889871ef7773a7f535b04b7c79c456ce7f0f70983a3f073d33b2cee07f9939dc" }
    }
  ],
  "predicateType": "https://docker.com/docker-agent/share/publication/v1",
  "predicate": {
    "registry": "index.docker.io",
    "repository": "myorg/agent",
    "tag": "v1",
    "created": "2026-09-11T08:30:00Z"
  }
}
```

`subject`는 보안에 가장 중요한 부분입니다. `name`은 아티팩트가 게시될 때의 정규화된 전체 참조이고, `digest`(in-toto의 요구에 따라 접두사 없는 16진수)는 레이어에 저장된 에이전트 YAML을 대상으로 합니다. 다이제스트는 스테이트먼트를 YAML에 결합하므로 유효한 스테이트먼트라도 다른 레이어와 짝지어지면 거부됩니다. 이름은 스테이트먼트를 위치에 결합하므로, 서명된 아티팩트가 다른 저장소나 태그로 복사된 것을 감지할 수 있습니다. `predicate`에는 게시 메타데이터가 담깁니다.

봉투는 평문으로 저장되므로 누구나 메타데이터를 읽을 수 있고, 서명되어 있으므로 키를 가진 사람만 만들 수 있습니다. 서명은 DSSE 사전 인증 인코딩 `PAE("application/vnd.in-toto+json", <statement bytes>)`을 대상으로 하며, 검증은 항상 다시 직렬화한 사본이 아니라 받은 바이트를 그대로 사용합니다. 봉투의 `keyid`는 인증되지 않은 힌트이며 검증 결정을 좌우하지 않습니다.

풀할 때 검증에 성공하면 메타데이터가 출력됩니다.

```console
$ docker agent share pull myorg/agent:v1 --key file://~/.ssh/id_ed25519.pub
Pulling agent myorg/agent:v1
Verified signature (ed25519)
  image:   index.docker.io/myorg/agent:v1
  digest:  sha256:889871ef7773a7f535b04b7c79c456ce7f0f70983a3f073d33b2cee07f9939dc
  created: 2026-09-11T08:30:00Z
Agent saved to myorg_agent:v1.yaml
```

메타데이터는 키 없이도 읽을 수 있지만, 서명을 확인해야만 신뢰할 수 있습니다.

```bash
$ docker buildx imagetools inspect docker.io/myorg/agent:v1 --raw \
    | jq -r '.annotations["io.docker.agent.attestation"]' | base64 -d \
    | jq -r .payload | base64 -d | jq .
```

대칭 시크릿을 사용하는 암호화 모드는 암호화된 사본만 기록합니다. 사본 자체가 증거이므로 이러한 아티팩트에는 서명도 증명도 없습니다(predicate-type 어노테이션도 없음).

#### 나중에 메타데이터 추가하기

스테이트먼트의 두 부분은 의도적으로 다르게 취급됩니다.

- **스테이트먼트**는 엄격합니다. `_type`, `subject`(다이제스트 집합 포함), `predicateType`은 아티팩트를 바이트와 위치에 결합하는 항목이므로, 검증기는 여기에 있는 알 수 없는 필드를 거부합니다.
- **프레디케이트**는 관대합니다. 향후 버전에서 추가되는 필드는 거부하지 않고 불투명한 값으로 표시하며, 알 수 없는 `predicateType`은 실패 대신 "서명은 유효하지만 프레디케이트를 이해할 수 없음"이라는 결과를 냅니다.

따라서 이미 배포된 검증기를 손상시키지 않고 새로운 게시 메타데이터를 추가할 수 있습니다. `predicateType` URI가 곧 버전입니다. 프레디케이트 형태에 호환되지 않는 변경이 생기면 새 URI를 사용하며, 이전 검증기는 서명과 subject 결합을 계속 확인하면서 프레디케이트를 이해할 수 없다고 보고합니다.

### 실행 시 검증하기

Docker Agent를 내장하는 프로그램은 `sources.Resolve` 또는 `ocisource.New`에 `ocisource.WithVerificationKey(key)`를 전달할 수 있습니다. 그러면 OCI에서 가져온 에이전트를 읽을 때마다 검증하며, 증명이 현재 읽는 참조를 가리키는지도 확인합니다. `github.com/docker/docker-agent`에서 `pkg/config/sources`와 `pkg/config/ocisource`를 임포트하세요.

### 서명이 보호하는 범위와 보호하지 않는 범위

증명은 에이전트 YAML과 게시된 위치를 인증하며, 매니페스트의 다른 항목은 인증하지 않습니다.

| 인증됨(서명된 스테이트먼트에 포함)                     | 인증되지 않음                                                                                                                                                             |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 에이전트 YAML 바이트(subject의 `digest`를 통해)              | `org.opencontainers.image.authors`, `.licenses`, `.revision`, `.description`                                                                                                    |
| 게시된 참조(subject의 `name`을 통해)             | `io.docker.agent.tags`, `io.docker.agent.version`, `io.docker.cagent.version`                                                                                                   |
| `predicateType`과 프레디케이트(레지스트리, 저장소, 태그, 생성 날짜) | `in-toto.io/predicate-type`(힌트이며, 서명된 값은 봉투 안에 있음) 및 `org.opencontainers.image.created` 어노테이션(서명된 사본은 프레디케이트에 있음) |

subject 다이제스트는 매니페스트가 아니라 에이전트 YAML 레이어를 대상으로 합니다. 어노테이션은 매니페스트의 일부이므로, 매니페스트 다이제스트를 어노테이션 안에 기록하면 순환 의존성이 생길 수밖에 없습니다.

실질적인 결과로, 저장소에 푸시할 수 있는 사람은 누구나 서명된 아티팩트의 인증되지 않은 어노테이션을 다시 쓸 수 있고 서명은 여전히 검증됩니다. 어노테이션이 설명하는 에이전트 YAML은 변경할 수 없지만 그 주변의 메타데이터는 변경할 수 있습니다. **이러한 어노테이션을 기반으로 정책을 만들지 마세요.** 풀하는 쪽에서 검증 후 출력하는 값은 서명된 스테이트먼트에서 가져온 것이므로 이 값을 사용하고, 매니페스트의 나머지는 모두 참고용으로 취급하세요. `created`는 두 곳에 모두 나타납니다. `share pull --key`는 서명된 값을 보고하므로 어노테이션을 다시 써도 검증하는 클라이언트가 보는 값은 바뀌지 않습니다.

전체 매니페스트를 인증하려면 봉투를 참조 아티팩트(OCI Referrers API)로 게시하여 subject가 매니페스트 다이제스트가 되도록 해야 하며, 이 경우 모든 어노테이션도 보호됩니다. 또한 그렇게 해야 `cosign verify-attestation`이 증명을 찾을 수 있습니다. 여기서 사용하는 봉투는 규격을 준수하는 DSSE/in-toto 객체이지만, 증명이 참조 아티팩트로 제공되기를 기대하는 도구는 어노테이션에 있는 증명을 찾지 못합니다.

### 기타 제한 사항

프레디케이트의 메타데이터는 게시자가 선언한 내용이며 검증된 신원이 아닙니다. 유효한 서명은 키를 가진 사람이 해당 메타데이터를 주장하는 아티팩트를 게시했음을 증명할 뿐, 그 주장이 사실임을 증명하지는 않습니다.

같은 태그로 이전에 서명된 버전을 제공하는 것은 감지되지 않습니다. 증명은 태그를 기록할 뿐, 어떤 버전이 최신인지는 기록하지 않습니다. 롤백 방지가 중요하다면 다이제스트(`myorg/agent@sha256:…`)로 고정하세요.

## 레지스트리에서 실행하기

먼저 풀하지 않고 레지스트리에서 에이전트를 직접 실행합니다.

```bash
# Run directly from Docker Hub
$ docker agent run docker.io/username/my-agent:latest

# Docker Hub shorthand (docker.io is implied)
$ docker agent run myorg/agent:tag

# Run with a specific agent from a multi-agent config
$ docker agent run docker.io/username/dev-team:latest -a developer
```

## 하위 에이전트로 사용하기

레지스트리 에이전트는 멀티 에이전트 구성에서 하위 에이전트로 직접 사용할 수 있으며, 로컬에 정의할 필요가 없습니다.

```yaml
agents:
  root:
    model: openai/gpt-5
    description: Coordinator
    instruction: Delegate tasks to the right sub-agent.
    sub_agents:
      - myorg/agent:tag             # auto-named "agent"
      - my_reviewer:myorg/reviewer  # explicitly named "my_reviewer"
```

외부 하위 에이전트의 이름은 경로의 마지막 세그먼트에서 자동으로 정해집니다. 사용자 지정 이름을 부여하려면 `name:reference` 구문을 사용합니다.

태그 참조는 `docker agent run`을 실행할 때마다 레지스트리에서 확인되므로 시작할 때 하위 에이전트마다 네트워크 왕복이 추가됩니다. 캐시에서 제공하려면 다이제스트(`myorg/agent@sha256:…`)로 고정하세요.

자세한 내용은 [외부 하위 에이전트를 다이제스트로 고정하기](../multi-agent/index.md#pin-external-sub-agents-to-a-digest)와 [외부 하위 에이전트](../multi-agent/index.md#external-sub-agents-from-registries)를 참고하세요.

## 별칭과 함께 사용하기

OCI 참조를 별칭과 결합하면 편리하게 액세스할 수 있습니다.

```bash
# Create an alias for a registry agent
$ docker agent alias add coder myorg/coder --yolo

# Now just run
$ docker agent run coder
```

## API 서버와 함께 사용하기

API 서버는 자동 새로 고침 기능과 함께 OCI 참조를 지원합니다.

```bash
# Start API from registry, auto-pull every 10 minutes
$ docker agent serve api docker.io/username/agent:latest --pull-interval 10
```

## 비공개 저장소

Docker Agent는 인증이 필요한 비공개 GitHub 저장소와 레지스트리에서 풀하는 기능을 지원합니다. 표준 Docker 로그인 또는 GitHub 인증을 사용합니다.

```bash
# Login to a registry
$ docker login docker.io

# Now push/pull works with private repos
$ docker agent share push ./agent.yaml docker.io/myorg/private-agent:latest
$ docker agent run docker.io/myorg/private-agent:latest
```

!!! note "Note"

    **Docker 인증**

    `docker.com` 또는 `*.docker.com` HTTPS URL(예: `desktop.docker.com`)에서 에이전트를 풀하거나 실행하면 Docker Agent가 인증을 위해 Docker 토큰을 자동으로 전달합니다. Docker Desktop이 실행 중이고 로그인되어 있으면 그 토큰을 사용합니다. 그렇지 않으면 Docker Agent가 `docker login`이 저장한 액세스 토큰을 새로운 Docker 토큰으로 교환합니다. 어느 경우든 `docker login`(또는 Docker Desktop 로그인) 외에 명시적인 로그인 단계는 필요하지 않습니다.

    참고: `docker.io`(표준 Docker Hub 레지스트리 도메인)는 별개의 도메인이며 자동 토큰 전달 대상이 **아닙니다**. `docker.io` 또는 `registry-1.docker.io`에서 풀하는 에이전트의 경우 비공개 저장소에는 여전히 `docker login docker.io`가 필요합니다.

!!! note "Note"

    **문제 해결**

    푸시나 풀에 문제가 있나요? 일반적인 레지스트리 문제는 [문제 해결](../../guides/troubleshooting/index.md)을 참고하세요.

## 로컬 개발

로컬 개발과 테스트를 위해 레지스트리 없이 로컬 HTTP 서버에서 에이전트를 직접 실행할 수 있습니다.

```bash
# Serve an agent config locally
$ python3 -m http.server 8080

# Run it directly via HTTP
$ docker agent run http://localhost:8080/agent.yaml
$ docker agent run http://127.0.0.1:8080/agent.yaml
```

레지스트리에 푸시하기 전에 로컬 개발 서버에서 제공하는 에이전트 구성을 반복해서 다듬을 때 유용합니다. `localhost`와 `127.0.0.1` 주소 모두 일반 `http://` URL로 지원됩니다.

HTTP(S) URL이나 OCI 아티팩트에서 로드하는 에이전트 구성은 압축 해제 후 32 MiB로 제한됩니다.
