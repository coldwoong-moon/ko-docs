<!-- 원문: https://docs.docker.com/sandboxes-cli/cloud/usage/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 클라우드 샌드박스 사용하기

지원되는 `sbx` 명령에 `--cloud` 플래그를 사용하여 Docker 관리형 인프라에서 샌드박스를 만들고 관리합니다. 클라우드 작업은 로컬 샌드박스 데몬이 아니라 클라우드 ID, 이름, 리소스, 수명 주기 제어를 사용합니다.

## 샌드박스 만들기

코딩 에이전트의 경우 시작할 때 [모델 소스를 선택](../start.md)하세요. 다음 예제에서는 자신의 제공자로 Claude Code를 사용합니다.

샌드박스를 만들고 에이전트에 연결합니다.

```console
$ sbx --cloud run --new claude --name cloud-project
```

이 종량제 샌드박스에는 기본적으로 1시간의 시간 제한이 있습니다. 기한을 설정하거나 기한 없이 실행하려면 [클라우드 샌드박스 수명 관리하기](lifetimes.md)를 참고하세요.

키트 템플릿을 굽는(bake) 시작 방식도 새 샌드박스를 만듭니다.

에이전트 세션을 열지 않고 샌드박스를 만들려면 `create`를 사용하세요.

```console
$ sbx --cloud create --name cloud-project claude
```

이 명령은 클라우드 샌드박스 ID를 출력합니다.

클라우드 샌드박스 이름은 2~63자여야 하고, ASCII 문자, 숫자, 하이픈만 포함해야 하며, 문자나 숫자로 시작하고 끝나야 합니다. `default`라는 이름은 예약되어 있습니다. 로컬 샌드박스 이름에 허용되는 마침표는 클라우드에서 허용되지 않습니다.

클라우드에서 만들 때는 작업 공간 경로를 받지 않습니다. 예를 들어 `sbx --cloud run claude .`은 `.`이 로컬 파일 시스템을 가리키므로 오류를 반환합니다.

### 리소스와 플랫폼 선택하기

sbx +에서는 계정당 포함된 클라우드 샌드박스 하나를 사용할 수 있습니다. `sbx --cloud run --help`에서 `--type` 값 중에 `included`가 나열되면 `run`, `create`, `env run` 또는 `env create`로 클라우드 샌드박스를 만들 때 이를 선택할 수 있습니다. 예를 들면 다음과 같습니다.

```console
$ sbx run --cloud --type included claude
```

이 유형의 리소스는 서비스가 할당합니다. `--type`을 사용할 때는 `--cpus`와 `--memory`를 생략하세요. `claude` 같은 게시된 단일 워크로드 키트는 클라우드 서비스가 이미지를 풀할 수 있으면 포함된 컴퓨팅에서 실행할 수 있습니다. CLI가 이미지를 업로드해야 한다면 종량제 크기를 선택하세요. v3 워크로드 키트를 `docker/inference` 같은 v3 믹스인과 결합하는 경우가 이에 해당합니다. [포함된 컴퓨팅에서 Docker AI Models를 사용](../../sandboxes/get-started.md#use-your-included-sandbox)하려면 웹 콘솔에서 시작하세요.

종량제 컴퓨팅의 기본값은 CPU 2개와 메모리 4 GiB입니다. 다른 구성을 선택하려면 `--type`에 크기 이름을 사용하세요. 클라우드의 `schedule create`, `schedule update`, `template load`는 이 표의 종량제 크기만 받습니다.

| 크기 | CPU | 메모리 |
| --- | --- | --- |
| micro | 1 | 2 GiB |
| small | 2 | 4 GiB |
| medium | 4 | 8 GiB |
| large | 8 | 16 GiB |
| xl | 16 | 32 GiB |

예를 들어 `--type medium`은 CPU 4개와 메모리 8 GiB를 선택합니다.

```console
$ sbx --cloud create --name cloud-project --type medium claude
```

`--cpus`와 `--memory`로 리소스를 지정할 수도 있습니다. 하나만 지정하면 CLI가 다른 하나에 맞는 값을 선택합니다. 지원되지 않는 조합은 거부됩니다.

계정에서 지원하는 아키텍처를 선택하려면 `--platform linux/amd64` 또는 `--platform linux/arm64`를 사용하세요. [샌드박스를 컴퓨터로 이동](move.md)할 계획이라면 아키텍처가 일치해야 하므로 이 선택이 중요합니다.

## 샌드박스 재사용하기

ID나 이름으로 기존 샌드박스에 연결합니다.

```console
$ sbx --cloud attach cloud-project
```

기존 샌드박스를 재사용하려면 `--name`과 함께 에이전트를 실행하세요. 샌드박스가 없으면 명령이 샌드박스를 만듭니다.

```console
$ sbx --cloud run claude --name cloud-project
```

`--name`이 없으면 대화형 실행에서 해당 에이전트의 기존 샌드박스와 새로 만드는 옵션을 제시합니다.

샌드박스를 재사용하면 생성 설정이 유지됩니다. `--cpus`, `--memory`, `--platform`, `--ttl`, `--env`, `--allow-network` 같은 플래그는 재개할 때 거부됩니다. 다른 설정으로 샌드박스를 만들려면 `--new`를 사용하세요. `--name`도 전달한다면 이름 충돌을 피하도록 사용하지 않은 이름을 선택하세요.

## 연결하지 않고 실행하기

스크립트나 대화형 입력이 없는 터미널에서는 에이전트 세션을 열지 않고 샌드박스를 시작하세요.

```console
$ sbx --cloud run --detach claude --name cloud-task
```

`--name`을 사용한 분리 실행은 이름이 지정된 샌드박스를 재사용하며, 중지되어 있으면 시작합니다. 샌드박스가 없거나 `--name`을 생략하면 샌드박스를 만듭니다. 명령을 실행하려면 `sbx --cloud exec`를, 무인 정리에는 `sbx --cloud rm --force`를 사용하세요. 대화형 에이전트 세션을 사용하려면 터미널에서 `run` 또는 `attach`를 실행해야 합니다.

에이전트를 계속 실행 상태로 두고 대화형 `run` 또는 `attach` 세션에서 분리하려면 `Ctrl+\`를 누르세요. `sbx --cloud attach <sandbox-name>`으로 다시 연결합니다. 다시 연결하면 기존 에이전트 세션에 참여합니다. 분리 키 조합을 변경하려면 `run` 또는 `attach`에 `--detach-keys`를 사용하세요. 예를 들면 `--detach-keys ctrl-x,ctrl-d`입니다.

## 샌드박스 목록 표시와 살펴보기

로컬 샌드박스와 별도로 클라우드 샌드박스의 목록을 표시합니다.

```console
$ sbx --cloud ls
```

대부분의 클라우드 명령은 샌드박스 이름 또는 출력에 표시되는 `sbx_` 접두사가 붙은 ID를 받습니다.

[유지 관리 재시작](../../sandboxes/lifecycle.md#maintenance-restarts) 중에 `sbx --cloud ls`는 샌드박스를 `stopping`, 이어서 `starting`으로 표시한 후 `running`으로 돌아갑니다.

샌드박스의 상태, 템플릿, 리소스, 타임아웃 설정, 게시된 포트 URL을 살펴봅니다.

```console
$ sbx --cloud inspect cloud-project
```

구조화된 출력을 얻으려면 `--format json` 또는 `--format yaml`을 사용하세요. 예를 들어 스크립트에서 게시된 포트 URL을 가져옵니다.

```console
$ sbx --cloud inspect cloud-project --format json | jq -r '.ports[]? | .url // empty'
```

## 명령 실행하기

클라우드 샌드박스 안에서 명령을 실행합니다.

```console
$ sbx --cloud exec cloud-project pwd
```

## SSH로 연결하기

클라우드 SSH 접근을 구성하고 SSH 클라이언트로 연결합니다.

```console
$ sbx --cloud setup ssh
$ ssh sbx_01abc123@sbx_cloud
```

예제를 `ssh <sandbox-id>@sbx_cloud`로 바꾸고, `sbx --cloud ls`에 나오는 `sbx_` 접두사가 붙은 ID를 사용하세요.

CLI를 업그레이드한 후에는 `sbx --cloud setup ssh`를 다시 실행하여 생성된 클라우드 SSH 구성을 새로 고치세요.

클라우드 SSH는 호스트에 구성된 업스트림 프록시를 따릅니다. 프록시가 SSH 연결을 거부하면 [클라우드 SSH 프록시 구성](../configuration/upstream-proxy.md#cloud-ssh)을 참고하세요.

## 파일 전송하기

클라이언트 컴퓨터와 클라우드 샌드박스 사이에 파일이나 디렉터리를 복사하려면 `sbx --cloud cp`를 사용하세요. 샌드박스 경로는 절대 경로를 사용합니다.

```console
$ sbx --cloud cp ./src cloud-project:/home/agent/workspace/src
$ sbx --cloud cp cloud-project:/home/agent/workspace/result.json ./result.json
```

클라우드 복사는 권한이나 타임스탬프를 보존하지 않습니다. 프로그램을 다운로드한 후 실행 권한을 설정하세요.

클라우드 복사는 빈 디렉터리나 심볼릭 링크 자체를 보존하지 않습니다. 심볼릭 링크는 전송 방식에 따라 다르게 처리됩니다.

- 심볼릭 링크를 소스로 업로드하면 링크의 대상이 자동으로 복사됩니다.
- 디렉터리를 업로드할 때는 대상을 복사하도록 `-L`(`--follow-link`)을 전달하지 않는 한 그 안의 심볼릭 링크를 건너뜁니다.
- 파일에 대한 심볼릭 링크를 다운로드할 때 대상을 복사하려면 `-L`이 필요합니다.
- 디렉터리를 다운로드할 때는 `-L`을 사용해도 심볼릭 링크를 건너뜁니다.

복사는 특정 시점의 전송입니다. 로컬 경로를 마운트하거나 동기화하지 않습니다. 소스 제어 워크플로에서는 샌드박스 안에서 원격 저장소를 클론하고 변경 사항을 원격 저장소로 푸시할 수도 있습니다. 비공개 저장소에 접근해야 하는 샌드박스를 만들기 전에 [클라우드 자격 증명](../configuration/credentials/index.md#store-a-secret)을 구성하세요. 공개 저장소 예제는 [클라우드 안내](index.md#get-started)에 있습니다.

## 포트 노출하기

샌드박스 포트를 지정하여 TCP 서비스를 노출합니다.

```console
$ sbx --cloud port publish cloud-project 8080
```

이 명령은 클라우드 컨트롤 플레인이 할당한 공개 HTTPS URL을 반환합니다. 클라우드 모드는 `8080/tcp`처럼 선택적으로 `/tcp` 접미사를 붙인 샌드박스 포트 번호를 받습니다. 호스트 IP 주소, 호스트 포트 바인딩, 기타 프로토콜은 거부됩니다.

노출된 포트의 목록을 표시하거나 제거합니다.

```console
$ sbx --cloud port ls cloud-project
$ sbx --cloud port unpublish cloud-project 8080
```

노출된 URL은 공개 엔드포인트로 취급하세요. 서비스에 인증을 적용하고 더 이상 필요하지 않으면 노출을 제거하세요.

## 샌드박스 중지 또는 제거하기

이름이 지정된 클라우드 샌드박스를 중지하거나, 다시 연결하거나, 제거하려면 [CLI 수명 주기 명령](../usage.md#start-stop-and-remove)을 사용하세요. `sbx --cloud ls`에 나오는 ID를 사용할 수도 있습니다.

재개한 후 `sbx --cloud ttl cloud-project`로 수명을 확인하세요. 터미널을 열지 않고 재개하려면 `sbx --cloud run --detach claude --name cloud-project`를 사용하세요.

중지하거나 재개할 때 기존 샌드박스를 찾을 수 없다고 나오면 해당 작업이 계정에서 비활성화되어 있을 수 있습니다.

무인으로 제거하려면 `sbx --cloud rm --force cloud-project`를 사용하여 확인을 건너뛰세요. `sbx --cloud ls`를 확인하여 제거되었는지 검증하세요.

### 에이전트가 종료될 때 샌드박스 제거하기

에이전트 세션이 끝날 때 샌드박스를 제거하려면 대화형 `run`에 `--rm`을 전달하세요.

```console
$ sbx --cloud run --rm claude
```

해당 세션에서는 분리 키 조합이 꺼지며, `--rm`을 `--detach`와 함께 사용할 수 없습니다. 연결이 끊어지는 등 세션이 완료되지 않고 끝나면 샌드박스가 유지되고 CLI가 제거 명령을 출력합니다.

## 영구 볼륨 사용하기

클라우드 볼륨은 실험적 기능이며 샌드박스와 독립적으로 데이터를 보존합니다. 각 샌드박스는 볼륨 하나를 지원하고, 각 볼륨은 한 번에 하나의 샌드박스에만 연결할 수 있습니다.

볼륨을 만든 다음 샌드박스를 만들 때 연결합니다.

```console
$ sbx --cloud volume create dependency-cache
$ sbx --cloud create --name cloud-project \
    --volume dependency-cache:/workspace/cache claude
```

기본 볼륨에는 약 100 MiB를 저장할 수 있습니다. 볼륨이 연결된 경우 사용할 수 있는 수명 옵션은 [기한 설정하기](lifetimes.md#set-a-deadline)를 참고하세요.

`/workspace/cache`처럼 `..` 구성 요소나 끝의 슬래시가 없는 절대 마운트 경로를 사용하세요.

새로 만든 볼륨의 루트 디렉터리는 `root`가 소유합니다. 에이전트가 쓸 수 있도록 볼륨을 연결한 후 소유권을 변경하세요.

```console
$ sbx --cloud exec cloud-project \
    sudo chown agent:agent /workspace/cache
```

볼륨 데이터는 지속적으로 저장되지 않고 샌드박스가 종료될 때 스냅샷으로 저장됩니다. 호스트에 장애가 발생하면 마지막 스냅샷 이후의 변경 사항이 손실될 수 있습니다. 샌드박스를 중지해도 볼륨은 연결된 상태로 유지됩니다. 다른 샌드박스에서 볼륨을 사용할 수 있도록 해제하려면 샌드박스를 제거하세요.

## 클라우드 샌드박스 사용자 지정하기

### 템플릿 저장과 재사용

구성된 파일 시스템을 재사용하려면 실행 중인 클라우드 샌드박스를 템플릿으로 저장하세요. 스냅샷에는 샌드박스 파일 시스템에 기록된 자격 증명 파일이 포함되므로 저장하기 전에 해당 자격 증명을 제거하세요. 관리형 클라우드 시크릿은 시크릿 저장소에 그대로 남습니다. [클라우드 에이전트 인증하기](../configuration/credentials/index.md#store-a-secret)를 참고하세요.

```console
$ sbx --cloud template save cloud-project cloud-template
$ sbx --cloud create --name cloud-copy --template cloud-template
```

기본적으로 템플릿을 저장하면 디스크 상태가 캡처되며, 이 템플릿으로 만든 샌드박스는 해당 파일 시스템에서 콜드 부팅합니다. 대신 실행 중인 샌드박스의 상태에서 재개하려면 `template save`에 `--capture-mode all`을 추가하세요. 이 모드는 메모리, 디스크, microVM 체크포인트를 캡처하며 로드하는 데 시간이 더 걸립니다.

템플릿이 CPU와 메모리 구성을 제공합니다. `--template`을 에이전트 이름, `--cpus` 또는 `--memory`와 함께 사용하지 마세요. 대신 OCI 이미지를 직접 시작하려면 명시적인 CPU 및 메모리 값과 함께 `--image-ref`를 사용하세요.

### 로컬 템플릿 가져오기

클라우드 템플릿은 별도의 저장소에 있습니다. 로컬 템플릿을 클라우드에서 사용하려면 계정에서 고유한 이름을 지정하여 tar 파일을 업로드하세요.

```console
$ sbx --cloud template load my-template.tar cloud-template \
  --cpus 2 --memory-mib 4096
```

`--type`으로 [종량제 크기](#choose-resources-and-platform)를 지정하거나, 지원되는 크기와 일치하도록 `--cpus`와 `--memory-mib`를 함께 사용하세요. 이 예제에서 `--type small`은 `--cpus 2 --memory-mib 4096`과 같습니다.

`template save`와 마찬가지로 `template load`는 기본적으로 디스크 캡처를 사용하며, 메모리와 체크포인트 상태도 캡처하는 `--capture-mode all`을 받습니다. 큰 템플릿을 업로드하거나 저장하는 데 몇 분이 걸릴 수 있습니다.

### 키트로 사용자 지정하기

워크로드 키트를 사용하고 `--kit`로 호환되는 도구를 추가하세요. 로컬 및 클라우드 시작 명령은 [키트 실행하기](../use-kits.md#run-a-kit)를, 샌드박스를 만들 때 인수를 전달하려면 [특정 키트 지정하기](../use-kits.md#target-a-specific-kit)를 참고하세요. 키트에 필요한 서비스의 [클라우드 시크릿](../configuration/credentials/index.md)을 구성하세요.

재사용 가능한 클라우드 구성을 파일에 선언하려면 [환경 파일로 클라우드 샌드박스에서 프로젝트 작업하기](environment-files.md)를 참고하세요.

## MCP 서버 로드하기

Docker MCP Catalog에 있는 원격 서버의 ID를 사용하세요. 게이트웨이가 있는 샌드박스를 만들려면 [시작할 때 서버를 선택](../mcp-gateway.md#quick-start)하세요. 그런 다음 [서버를 더 연결](../mcp-gateway.md#add-a-server-to-a-running-sandbox)할 수 있습니다.

요청된 서버와 건너뛴 서버를 포함하여 특정 샌드박스의 게이트웨이를 살펴보려면 다음과 같이 합니다.

```console
$ sbx --cloud mcp ls cloud-project
```

클라우드 샌드박스 게이트웨이 전체에서 사용 중인 서버의 목록을 표시하려면 샌드박스 이름 없이 `sbx --cloud mcp ls`를 실행하세요. 이 보기에는 건너뛴 서버와 어떤 샌드박스도 사용하지 않는 연결이 나오지 않습니다.

## 클라우드 접근 진단하기

CLI, Docker 로그인, 클라우드 API 연결, 계정 접근 권한을 확인합니다.

```console
$ sbx --cloud diagnose
```

이러한 확인에는 로컬 샌드박스 데몬이 필요하지 않습니다. 로컬 진단은 [문제 해결](../troubleshooting.md)을 참고하세요.

## 로컬 시작 명령 조정하기

로컬 `sbx run` 또는 `sbx create` 명령을 조정할 때는 호스트 작업 공간 경로를 생략하세요. 샌드박스에서 프로젝트를 클론하거나 [파일을 전송](#transfer-files)하세요. 클라우드 시작에서는 클론 모드와 Git 워크트리(`--clone` 및 `--branch`), 호스트 기반 스킬, GPU, USB, 디스플레이, 중첩 가상화를 위한 로컬 옵션도 거부됩니다. 샌드박스 밖에서 접근하려는 서비스는 [클라우드 포트를 게시](#expose-a-port)하세요.

로컬 시작 명령에서 `--model` 또는 `--provider`를 사용한다면 해당 플래그를 제거하고 클라우드 에이전트의 [모델 소스를 선택](../start.md)하세요. 파일로 시작한다면 [클라우드 환경 사용하기](../configuration/environment-files.md#use-a-cloud-environment)를 참고하세요. 워크로드가 의존하는 [네트워크 규칙](network-policy.md#add-network-rules), 특히 HTTP 메서드나 경로를 제한하는 규칙을 확인하세요.
