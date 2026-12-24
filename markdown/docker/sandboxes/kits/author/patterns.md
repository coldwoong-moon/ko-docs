<!-- 원문: https://docs.docker.com/sandboxes/kits/author/patterns/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 키트 작성 패턴

**제공 상태:** 얼리 액세스

에이전트가 도구를 사용하려면 먼저 자격 증명, 네트워크 규칙, 설정 명령이 필요할 수 있습니다. 이러한 요구 사항을 키트에 함께 두면 팀원이 설정을 반복하지 않고도 도구를 워크로드에 추가할 수 있습니다.

## 런타임 접근을 도구와 함께 두기

도구의 네트워크 규칙과 자격 증명 요청은 그 도구를 설치하는 믹스인에 두세요. 예를 들어 Claude Code 믹스인은 실행 파일을 패키징하고, Anthropic API에 대한 접근을 허용하고, API 키를 요청할 수 있습니다. 도구를 다른 워크로드에 추가하면 이러한 요구 사항도 함께 따라갑니다.

사용자는 여전히 자격 증명을 제공하고 접근을 승인해야 합니다. 전체 예제는 [도구 믹스인 빌드하기](tool-mixins.md)를 참고하세요.

## 개발 서비스 게시하기

로컬 샌드박스에서 개발 서버를 시작하는 키트의 경우, 사용자가 게시할 때마다 승인하지 않고도 서비스에 연결할 수 있도록 자동 할당되는 호스트 포트를 요청하세요. 키트 디스크립터에 다음 권한 부여를 추가하고 샌드박스를 만들 때 키트를 포함합니다.

```yaml
capabilities:
  - type: com.docker.sandbox/api@1
    config:
      operation: ports.publish
      approval: none
```

서비스가 포트 8080에서 수신 대기하는 상태에서 샌드박스 안에서 다음 요청을 실행합니다.

```console
$ curl --noproxy '*' --max-time 60 --fail-with-body \
    -H 'Content-Type: application/json' \
    --data '[{"sandbox_port":8080}]' \
    "${HTTP_PROXY%/}/_sbx/api/ports"
```

응답에는 할당된 `host_ip`와 `host_port`가 담겨 있습니다. 호스트 바인딩은 루프백 전용이며, `host_port`를 생략했으므로 임시 포트를 사용합니다. 샌드박스를 중지하면 바인딩이 제거됩니다. 샌드박스를 다시 시작해도 포트가 다시 게시되지는 않습니다.

## 믹스인에서 빌드 도구 제외하기

한 Dockerfile 스테이지에서 도구를 빌드한 다음 실행 파일을 빈 스테이지로 복사하세요. 그러면 각 샌드박스는 컴파일러와 소스 코드 없이 도구만 받습니다.

```yaml title="gojq/gojq.yaml"
# syntax=docker/sandbox-kit:3
schemaVersion: "3"
kind: mixin
provides: ["gojq@0.12.17"]

build: |
  FROM golang:1.25 AS build
  RUN CGO_ENABLED=0 go install github.com/itchyny/gojq/cmd/gojq@v0.12.17

  FROM scratch
  COPY --from=build /go/bin/gojq /usr/local/bin/gojq
```

`CGO_ENABLED=0`은 워크로드의 C 라이브러리에 의존하지 않도록 gojq를 빌드합니다. `FROM scratch`는 최종 스테이지를 빈 상태로 시작하므로 복사한 바이너리만 들어 있습니다. `provides` 항목은 이 믹스인이 설치하는 gojq 버전을 다른 키트에 알려 줍니다.

## 키트를 결합한 뒤 설정 실행하기

일부 설정에는 워크로드의 도구나 파일이 필요합니다. 가능한 것은 믹스인에 패키징한 다음, 모든 키트의 파일이 준비되면 install 훅으로 설정을 마무리하세요. 예를 들어 내부 인증 기관(CA) 인증서를 믹스인에 담아 워크로드의 신뢰 저장소에 등록할 수 있습니다.

```yaml title="internal-ca/internal-ca.yaml"
# syntax=docker/sandbox-kit:3
schemaVersion: "3"
kind: mixin

build: |
  FROM scratch
  COPY internal-ca.crt /usr/local/share/ca-certificates/team-internal-ca.crt

capabilities:
  - type: com.docker.sandbox/lifecycle@1
    config:
      install:
        - command: update-ca-certificates
          user: "0"
```

PEM으로 인코딩된 CA를 디스크립터 옆에 `internal-ca.crt`로 저장하고, Docker의 셸 키트처럼 `update-ca-certificates`를 제공하는 워크로드와 함께 믹스인을 사용하세요. 이 훅은 모든 키트 파일이 준비된 뒤, 에이전트가 시작되기 전에 루트로 워크로드의 신뢰 저장소를 업데이트합니다.

```console
$ sbx run docker.io/sbx/shell:1.0.0 --kit ./internal-ca
```

## 스토리지를 마운트한 뒤 초기 데이터 넣기

어떤 경로에 스토리지를 마운트하면 이미지가 그 경로에 이미 가지고 있던 파일은 가려집니다. 도구에 초기 데이터를 제공하려면 그 데이터를 이미지의 다른 곳에 두고 install 훅에서 마운트된 디렉터리로 복사하세요. 사용자가 변경한 내용을 보존할 수 있도록 먼저 대상 파일이 있는지 확인합니다.

```yaml title="tool-state/tool-state.yaml"
# syntax=docker/sandbox-kit:3
schemaVersion: "3"
kind: mixin

build: |
  FROM scratch
  COPY defaults.json /usr/share/company-cli/defaults.json

capabilities:
  - type: com.docker.sandbox/volume@1
    config:
      path: /home/agent/.company-cli
      size: 1g
  - type: com.docker.sandbox/lifecycle@1
    config:
      install:
        - command: |
            set -eu
            if [ ! -e /home/agent/.company-cli/config.json ]; then
              chown 1000:1000 /home/agent/.company-cli
              install -o 1000 -g 1000 -m 0644 /usr/share/company-cli/defaults.json /home/agent/.company-cli/config.json
            fi
          user: "0"
```

도구의 초기 구성을 디스크립터 옆에 `defaults.json`으로 저장하세요. Docker의 셸 키트처럼 `chown`과 `install`이 있는 워크로드를 사용하세요. 이 훅은 에이전트가 디렉터리와 구성 파일에 쓸 수 있게 합니다. 볼륨에 구성 파일이 이미 있으면 훅은 그 내용을 그대로 둡니다.

### 볼륨 구성하기

로컬 샌드박스에서 `volume@1` 블록 볼륨은 재시작하거나 샌드박스를 제거해도 데이터를 유지합니다. 사용자가 같은 이름으로 샌드박스를 다시 만들면 키트 소스가 바뀌었더라도 Docker Sandboxes는 일치하는 경로에 볼륨을 다시 연결합니다. 기존 데이터를 재사용할 수 있도록 키트 릴리스 간에 경로와 `size`, `mode`, `tmpfs` 설정의 호환성을 유지하세요. 유지된 볼륨은 다시 연결될 때 내용과 권한을 그대로 보존합니다.

마운트 경로를 변경하면 이전 볼륨은 호스트에 남아 원래 마운트 경로와 계속 연결되어 있습니다. 기존 경로의 스토리지 설정을 변경하려면 다른 샌드박스 이름을 선택하거나, 필요한 데이터를 저장한 뒤 유지된 볼륨을 제거하세요. [유지된 키트 볼륨 나열 및 제거하기](../../../sandboxes-cli/use-kits.md#list-and-remove-retained-kit-volumes)를 참고하세요.

이 예제에서는 용량 제한을 `1g`로 설정합니다. `size`를 생략하면 제한은 `512m`입니다. 볼륨은 데이터가 기록되는 만큼 호스트 디스크 공간을 사용합니다.

이 예제처럼 도구에 특정 소유권이나 권한이 필요하면 install 훅을 사용하세요. 볼륨을 재사용할 때 초기화 작업이 기존 파일과 권한을 보존하도록 만드세요. 스토리지 옵션은 업스트림 [볼륨 정의](https://github.com/docker/sandbox-kit-spec/blob/main/docs/spec/capabilities/com.docker.sandbox/volume@1.md)를 참고하세요.

대신 마운트된 작업 공간으로 초기 파일을 복사하려면 `WORKSPACE_DIR`을 대상으로 사용하고 [훅의 환경에 이를 선언](index.md#choose-when-setup-runs)하세요.

## 구성 가능한 옵션과 함께 고정된 구성 요소 게시하기

팀에 맞는 호환되는 에이전트와 도구 버전을 선택한 다음 세트로 게시하세요. 모델이나 린터 모드처럼 구성 요소를 교체하지 않고도 사용자가 변경할 수 있는 설정은 인수로 노출하세요. 버전 선택은 게시된 이미지에 고정해 두세요.

인수 구문과 제약은 [구성 요소 인수 구성하기](kit-sets.md#configure-component-arguments)를 참고하세요.
