<!-- 원문: https://docs.docker.com/sandboxes/kits/author/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 키트 작성하기

**제공 상태:** 얼리 액세스

v3 키트를 빌드해 팀에 반복 가능한 샌드박스 환경을 제공하세요. 에이전트를 패키징하거나, 여러 에이전트와 함께 사용할 도구를 추가하거나, 기존 키트를 팀이 실행할 수 있는 하나의 키트로 결합할 수 있습니다.

## 작성할 대상 선택하기

- [키트 세트를 구성](kit-sets.md)해 직접 게시했거나 레지스트리에서 고른 키트를 결합합니다. 세트에는 네트워크 접근, 설정 명령, 에이전트 지침도 추가할 수 있으며, 사용할 모델 같은 설정을 사용자가 선택하게 할 수도 있습니다.
- [도구 믹스인을 빌드](tool-mixins.md)해 재사용할 수 있는 도구를 네트워크 접근 및 자격 증명과 함께 패키징합니다.
- [에이전트 워크로드를 빌드](build-an-agent.md)해 기본 환경, 에이전트 설치, 시작 명령을 제어합니다. [기존 에이전트 이미지를 사용](base-images.md#use-an-image-in-a-workload)할 수도 있습니다.
- [키트를 v2에서 v3로 마이그레이션](../migrate.md)해 v3 워크로드 및 믹스인과 함께 사용합니다.
- 키트의 설치 명령이나 시작 명령이 실패하면 [키트를 디버깅](debug.md)합니다. 진행 상황 출력과 샌드박스 안의 로그를 읽어 보세요.

살펴보고 응용할 수 있는 완전한 키트는 Docker Sandbox Kit Specification 저장소의 [키트 예제](https://github.com/docker/sandbox-kit-spec/tree/main/examples)를 참고하세요.

## 디렉터리와 빌드 구성

각 키트의 소스는 별도의 디렉터리에 보관하세요. [키트 세트](kit-sets.md)에는 구성 요소를 나열하는 YAML 디스크립터만 있으면 됩니다. 별도의 Dockerfile로 워크로드나 믹스인을 빌드할 때는 다음 두 파일로 시작합니다.

- YAML 디스크립터는 키트가 워크로드인지 믹스인인지 나타내고 설정과 요구 사항을 선언합니다.
- Dockerfile은 소프트웨어를 설치하고 파일을 이미지로 복사합니다.

디렉터리와 디스크립터에는 키트의 이름을 사용합니다. 키트에 Dockerfile이 있다면 디스크립터와 확장자를 뺀 파일 이름을 같게 합니다. 예를 들어 `my-kit.yaml`은 `my-kit.dockerfile`과 짝을 이룹니다.

예를 들면 다음과 같습니다.

```text
my-kit/
├── my-kit.yaml
├── my-kit.dockerfile
├── context.md
└── files/
    └── settings.json
```

보조 파일은 키트에 맞는 방식으로 자유롭게 정리하세요. 이 예제에서는 에이전트 지침을 `context.md`에, 구성 파일을 `files/` 아래에 둡니다.

### 파일이 함께 작동하는 방식

Dockerfile은 설치된 도구와 구성 파일 등 이미지에 들어가는 내용을 정의합니다. 워크로드의 경우 시작할 명령도 설정합니다. YAML 디스크립터는 네트워크 접근, 자격 증명, 에이전트 지침 같은 키트의 설정과 요구 사항을 정의합니다.

디스크립터는 구문 선언으로 시작합니다.

```yaml
# syntax=docker/sandbox-kit:3
```

이 선언은 디스크립터와 짝이 되는 Dockerfile을 읽는 키트 빌드 프런트엔드를 선택합니다. 빌드하면 소프트웨어, 보조 파일, 유효성이 검사된 디스크립터가 담긴 컨테이너 이미지가 만들어집니다.

### 키트 빌드 및 사용하기

Docker Buildx로 빌드할 때는 YAML 디스크립터를 `-f`에 전달하고 소스 디렉터리를 빌드 컨텍스트로 전달합니다.

```console
$ docker buildx build -f my-kit/my-kit.yaml -t my-kit:dev my-kit/
```

로컬 키트 디렉터리를 `sbx`에 전달하면 CLI가 샌드박스를 만드는 동안 키트를 빌드합니다. 이미지를 레지스트리에 게시한 뒤에는 대신 이미지 참조를 사용할 수 있습니다.

빌드 옵션과 게시 방법은 [키트 빌드 및 배포하기](distribute.md)를 참고하세요.

### 다른 소스 구성

디스크립터와 Dockerfile을 분리하는 것은 키트를 구성하는 한 가지 방법입니다. `build: |` 아래에 Dockerfile을 인라인으로 작성하거나, `dockerfile:`로 Dockerfile을 선택하거나, 디스크립터를 Dockerfile 주석에 포함할 수도 있습니다.

구문은 [작성 형식](https://github.com/docker/sandbox-kit-spec/blob/main/docs/spec/SPEC-v3.md#3-authoring-forms)을 참고하세요.

## 키트가 서로 맞물리는 방식

일부 믹스인에는 다른 키트가 제공하는 도구가 필요합니다. 예를 들어 스크립트에서 `gojq`를 호출하는 믹스인은 그 의존성을 선언할 수 있습니다.

```yaml
requires: [gojq]
```

[gojq 믹스인 예제](patterns.md#leave-build-tools-out-of-the-mixin)는 자신이 제공하는 기능을 선언합니다.

```yaml
provides: ["gojq@0.12.17"]
```

샌드박스를 만들 때 두 믹스인을 모두 포함하세요. gojq 믹스인을 두 번째로 나열하더라도 Docker Sandboxes는 이를 먼저 적용합니다. 선택한 키트 중 `gojq`를 제공하는 것이 없으면 만들기가 실패합니다. 각 의존성을 어떤 키트로 충족할지는 사용자가 선택합니다. 키트는 최소 기능 버전을 요구하거나 호환되지 않는 키트를 배제할 수도 있습니다.

Docker Sandboxes는 믹스인이 있는 샌드박스를 만들 때 의존성을 확인합니다. 게시된 키트 세트의 경우 게시자가 세트를 빌드할 때 이 확인이 이루어집니다. 게시된 세트에는 각 구성 요소의 이미지 다이제스트가 기록됩니다.

자신의 키트에서 이러한 관계를 선언하는 방법은 [구성 필드](https://github.com/docker/sandbox-kit-spec/blob/main/docs/spec/SPEC-v3.md#5-provides-requires-integrates-conflicts)를 참고하세요.

## 기능(capability)

도구를 설치하는 것은 작업의 일부에 불과한 경우가 많습니다. 도구가 API에 연결하거나, 자격 증명으로 인증하거나, 에이전트가 시작되기 전에 설정 명령을 실행해야 할 수도 있습니다. 이러한 요구 사항은 디스크립터의 `capabilities` 목록에 기술합니다. 각 항목은 Docker Sandboxes에 이러한 기능 중 하나를 제공하도록 요청합니다.

Dockerfile은 키트 이미지를 빌드하는 방법을 정의합니다. 키트 디스크립터의 기능은 샌드박스를 준비하고 실행할 때 Docker Sandboxes가 해야 할 일을 지정합니다. 예를 들어 도구 믹스인은 Dockerfile로 API 클라이언트를 설치하고 네트워크 기능으로 해당 API에 대한 접근을 요청할 수 있습니다. Docker만으로 이미지를 빌드하거나 실행하면 이러한 기능 설정이 적용되지 않습니다.

기능은 워크로드, 믹스인, 세트에 추가할 수 있습니다. 도구의 접근 규칙은 그 도구를 제공하는 키트에 선언하세요. 그러면 키트를 사용하는 모든 에이전트에 해당 규칙이 적용됩니다.

각 기능 항목은 `type`으로 기능을 식별합니다. 설정이 필요한 기능은 `config`로 설정을 받습니다. 예를 들어 `com.docker.sandbox/network-policy@1`은 네트워크 접근을 요청하며, `config`에는 허용할 도메인을 나열합니다.

`@1`은 기능의 버전을 나타냅니다. 이 버전은 키트 형식 버전이나 `sbx` 릴리스와 별개입니다. [업스트림 기능 정의](https://github.com/docker/sandbox-kit-spec/blob/main/docs/spec/SPEC-v3.md#72-well-known-types)에서 사용할 수 있는 기능과 설정을 설명합니다.

로컬 및 클라우드 지원 여부, 최소 `sbx` 버전, Docker 관련 제한은 [기능 지원](https://docs.docker.com/sandboxes/kits/author/capabilities/)을 참고하세요.

여기의 가이드에서는 Docker Sandboxes에서 기능을 사용하는 방법을 보여 줍니다. 모든 디스크립터 필드와 키트 결합 규칙은 [Docker Sandbox Kit Specification](https://github.com/docker/sandbox-kit-spec/blob/main/docs/spec/SPEC-v3.md)을 참고하세요.

## 설정 실행 시점 선택하기

모든 샌드박스에서 재사용할 수 있도록 이미지를 빌드하는 동안 도구를 설치하고 정적 파일을 복사하세요. 일부 설정은 샌드박스가 만들어진 뒤에야 할 수 있습니다. 예를 들어 믹스인이 CA 인증서를 가져올 수는 있지만 그 인증서를 등록하려면 워크로드의 도구가 필요합니다. 수명 주기 기능을 사용하면 적절한 시점에 명령을 실행하거나 파일을 생성할 수 있습니다.

| 작업을 넣을 위치 | `sbx`에서 실행되는 시점 | 예 |
| --- | --- | --- |
| Dockerfile `RUN` 및 `COPY` | 이미지 빌드 | 도구를 설치하고 기본 구성을 복사 |
| 수명 주기 `install` 훅 | 샌드박스를 만드는 동안 에이전트가 시작되기 전 한 번 | CA를 등록하거나 마운트된 디렉터리를 채우기 |
| 수명 주기 `files` | 만드는 동안 install 훅 이후, 에이전트가 시작되기 전 | 키트 인수로 설정 생성 |
| 수명 주기 `startup` 훅 | 샌드박스가 시작될 때마다 에이전트와 함께 | 백그라운드 서비스를 시작하거나 재시작 후 상태 새로 고침 |

수명 주기 훅은 샌드박스를 만들거나 시작할 때 실행되는 명령입니다. startup 훅은 여러 번 실행해도 안전하도록 만드세요. `sbx`에서는 startup 훅이 에이전트와 함께 실행되므로 훅이 끝나기 전에 에이전트가 시작될 수 있습니다. 에이전트가 시작될 때마다 그 전에 반드시 끝나야 하는 명령은 워크로드의 엔트리포인트에 넣으세요.

### 훅에 환경 변수 전달하기

`sbx`에서 install 훅은 기본 프로세스 변수, 프록시 설정, 인증서 경로 등 제한된 환경 변수만 받습니다. 명령에 다른 변수가 필요하면 훅의 `env` 목록에 이름을 지정하세요.

로컬 샌드박스에서는 startup 훅이 사용하는 샌드박스 제공 식별 변수를 각각 훅의 `env` 필드에 나열하세요. 이는 `WORKSPACE_DIR`, `SANDBOX_NAME`, `SANDBOX_ID`, `IS_SANDBOX`에 적용됩니다. 그 밖의 샌드박스 환경 변수는 startup 훅이 상속합니다.

이 예제에서는 샌드박스 안의 작업 공간 경로를 출력하는 startup 훅에 그 경로를 전달합니다.

```yaml
capabilities:
  - type: com.docker.sandbox/lifecycle@1
    config:
      startup:
        - command: printf '%s\n' "$WORKSPACE_DIR"
          description: Print the workspace path
          env: [WORKSPACE_DIR]
```

출력된 경로를 보려면 [startup 훅 로그](debug.md#find-the-logs-inside-the-sandbox)를 확인하세요.

샌드박스 컨테이너는 `SBX_AGENT`를 `claude`나 `codex` 같은 프로비저닝된 에이전트의 이름으로 설정합니다. 레지스트리에서 가져온 워크로드의 경우 값은 키트 저장소 이름의 마지막 구성 요소입니다. 예를 들어 `sbx run --name foo docker.io/me/my-custom-kit`은 `SBX_AGENT`를 `my-custom-kit`으로 설정합니다. `--name` 플래그는 샌드박스의 이름을 지정하며 `SBX_AGENT`를 바꾸지 않습니다.

에이전트마다 다르게 동작해야 하는 훅이나 스크립트에서 `SBX_AGENT`를 사용하세요. install 훅에서 사용하려면 그 훅의 `env` 목록에 `SBX_AGENT`를 추가합니다. startup 훅은 선언하지 않아도 이 변수를 받습니다.

설정 예제는 [키트 작성 패턴](patterns.md#run-setup-after-combining-kits)을, 필드는 업스트림 [수명 주기 정의](https://github.com/docker/sandbox-kit-spec/blob/main/docs/spec/capabilities/com.docker.sandbox/lifecycle@1.md)를 참고하세요.

### 생성되는 파일

수명 주기 `files` 내용에 컨테이너 환경 변수를 삽입하려면 `${{ kit.env.NAME }}`을 씁니다. 예를 들어 작업 공간 경로에는 `${{ kit.env.WORKSPACE_DIR }}`을 씁니다. 일반 `$VAR`와 `${VAR}`는 값으로 치환되지 않고 그대로 기록됩니다. 훅 명령에서는 대신 `$WORKSPACE_DIR` 같은 셸 구문을 사용하세요.

Docker Sandboxes는 샌드박스를 만들 때 `${{ kit.env.NAME }}`을 한 번 치환합니다. `kit.env`는 훅의 `env` 목록과 관계없이 최종 컨테이너 환경을 읽습니다.

## 워크로드 컴퓨팅 요구 사항 설정하기

디스크립터의 [`resources@1` 기능](https://github.com/docker/sandbox-kit-spec/blob/main/docs/spec/capabilities/com.docker.sandbox/resources@1.md)으로 워크로드의 기본 CPU 및 메모리 할당을 설정합니다. CPU 코어 수는 정수로 지정하세요. 키트를 실행하는 사람은 누구나 샌드박스를 만들 때 `--cpus`와 `--memory`로 이 기본값을 재정의할 수 있습니다.

이 설정은 워크로드에 넣으세요. `sbx`는 별도로 추가한 믹스인의 리소스 설정을 무시하며, GPU를 선택할 때 이 기능의 `gpu` 필드를 사용하지 않습니다.

## 세션이 끝난 뒤에도 샌드박스 계속 실행하기

기본적으로 로컬 샌드박스는 마지막 세션의 연결이 끊어진 직후 자동으로 중지됩니다. 게시된 포트의 개발 서버처럼 서비스를 실행하는 키트는 샌드박스가 계속 실행되도록 요청할 수 있습니다. `config`를 받지 않는 [`long-running@1` 기능](https://github.com/docker/sandbox-kit-spec/blob/main/docs/spec/capabilities/com.docker.sandbox/long-running@1.md)을 선언하세요.

```yaml
capabilities:
  - type: com.docker.sandbox/long-running@1
```

이 키트로 만든 샌드박스는 [`sbx run --detach`](../../../sandboxes-cli/usage.md#keep-a-sandbox-running-in-the-background)로 시작한 샌드박스처럼 동작합니다. 연결했다가 연결을 끊은 뒤를 포함해 누군가 중지하거나 제거할 때까지 계속 실행됩니다. 워크로드, 믹스인, 세트 중 하나가 이 기능을 선언하면 샌드박스 전체에 적용됩니다.

로컬 샌드박스는 이 기능을 지원합니다. 세션이 끝난 뒤 샌드박스가 중지되어도 키트가 작동한다면 항목에 `optional: true`를 설정하세요. `sbx --cloud`는 선택적 항목을 건너뛰며, 이 기능을 필수로 요구하는 키트는 거부합니다.
