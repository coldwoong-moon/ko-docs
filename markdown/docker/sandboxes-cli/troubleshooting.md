<!-- 원문: https://docs.docker.com/sandboxes-cli/troubleshooting/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Sandboxes CLI 문제 해결하기

로컬 설치를 확인하려면 `sbx diagnose`를 실행합니다. 클라우드 샌드박스의 경우 [`sbx --cloud diagnose`](cloud/usage.md#diagnose-cloud-access)를 사용하여 연결과 계정 액세스를 확인합니다. 아래의 데몬 재시작 및 초기화 절차는 로컬 설치에만 적용됩니다.

## CLI 문제 진단하기

### 진단 실행하기

특정 문제를 자세히 살펴보기 전에 [`sbx diagnose`](https://docs.docker.com/reference/cli/sbx/diagnose/)를 실행하여 CLI 바이너리 누락, 데몬 연결 문제, CLI와 데몬의 버전 불일치, 스토리지 디렉터리 누락, 인증 손상 같은 일반적인 설치 문제를 확인하세요.

```console
$ sbx diagnose
```

이 명령은 통과, 경고, 실패한 검사의 요약을 제안된 해결 방법과 함께 출력합니다. 기계가 읽을 수 있는 출력에는 `--json` 또는 `--format yaml`을 사용하고, GitHub 이슈에 붙여 넣기 좋은 Markdown 조각을 생성하려면 `--format github-issue`를 사용합니다.

### 데몬 로그 보기

로컬 데몬 오류를 조사하려면 데몬 로그의 마지막 100줄을 표시합니다.

```console
$ sbx daemon logs
```

표시되는 최근 줄 수를 변경하려면 `--tail`을 사용합니다.

```console
$ sbx daemon logs --tail 200
```

문제를 재현하는 동안 로그 줄을 계속 출력하려면 `--follow`를 사용합니다.

```console
$ sbx daemon logs --follow
```

로그 추적을 중지하려면 Ctrl+C를 누릅니다.

## 샌드박스 시작 및 복구

### 샌드박스가 응답하지 않는 경우

`sbx ls`에 `running (not responding)`이 표시되면 Docker Sandboxes가 샌드박스가 명령에 응답하지 않음을 감지한 것입니다. 해당 샌드박스를 중지했다가 시작한 다음 명령을 다시 시도하세요.

```console
$ sbx stop <SANDBOX_NAME>
$ sbx run --name <SANDBOX_NAME>
```

샌드박스에 저장된 파일은 중지했다가 시작해도 유지됩니다.

### 로컬 샌드박스를 로드할 수 없는 경우

데몬이 시작될 때 샌드박스의 네트워크가 없으면 `sbx ls`에서 로컬 샌드박스에 대해 `could not be loaded`라고 보고할 수 있습니다.

샌드박스를 시작하거나 그 안에서 명령을 실행할 수 없으면 컨테이너 파일 시스템을 템플릿으로 저장하여 파일 복구를 시도하세요.

```console
$ sbx template save my-sandbox recovered:v1
```

템플릿에는 마운트된 작업 공간과 볼륨이 제외됩니다. `/var/lib/docker`의 Docker 데이터를 포함하여 이러한 마운트에서 필요한 파일은 별도로 백업하세요.

[템플릿에서 샌드박스를 시작](usage.md#save-and-reuse)하고 파일을 확인합니다. 필요한 것을 모두 복구한 후에만 원래 샌드박스를 제거하세요.

```console
$ sbx rm my-sandbox
```

### 샌드박스 데몬 재시작하기

샌드박스 명령이 멈추거나, 데몬에 연결하지 못하거나, 계속 데몬 오류를 반환하면 샌드박스 상태를 초기화하기 전에 샌드박스 데몬을 재시작하세요.

```console
$ sbx daemon restart
```

그런 다음 실패한 명령을 다시 시도합니다. 데몬을 재시작해도 샌드박스 데이터는 삭제되지 않습니다. 문제가 계속되거나 상태가 손상된 경우 [`sbx reset`](https://docs.docker.com/reference/cli/sbx/reset/)을 사용하세요.

### 다운그레이드 후 데몬이 시작되지 않는 경우

로컬 상태를 마지막으로 관리한 버전보다 오래된 버전으로 `sbx`를 다운그레이드하면 데이터베이스 버전 불일치로 데몬이 시작되지 않을 수 있습니다.

```text
error: failed to start backend in-process: start backend: creating containerd
server: ... database is at major version 6, but this binary only supports up
to major version 1
```

최신 버전의 `sbx`가 로컬 데이터베이스를 이전 바이너리가 이해하지 못하는 스키마로 업그레이드한 것입니다. 복구하려면 모든 샌드박스 상태를 초기화합니다.

```console
$ sbx reset --preserve-secrets
```

이 명령은 모든 VM을 중지하고 모든 샌드박스 데이터를 삭제합니다. 이후 새 샌드박스를 생성해야 합니다. `--preserve-secrets` 플래그는 설정한 시크릿을 유지하므로 다시 구성할 필요가 없습니다.

### 샌드박스 초기화하기

지속적인 문제나 손상된 상태가 발생하면 [`sbx reset`](https://docs.docker.com/reference/cli/sbx/reset/)을 실행하여 모든 VM을 중지하고 모든 샌드박스 데이터를 삭제하세요. 그런 다음 새 샌드박스를 생성합니다.

### 모든 상태 제거하기

`sbx reset`으로 문제가 해결되지 않으면 최후의 수단으로 `sbx` 상태 디렉터리를 완전히 제거할 수 있습니다. 이렇게 하면 모든 샌드박스 데이터, 구성, 캐시된 이미지가 삭제됩니다. 먼저 `sbx reset`으로 실행 중인 모든 샌드박스를 중지하세요.

macOS나 Linux에서 root 상태를 정리하려면 이 명령의 `~`를 root의 등록된 홈 디렉터리로 바꾸세요. `sudo`를 사용해도 셸이 `~`를 확장하는 방식은 바뀌지 않습니다. `sbx`가 무시하는 환경 재정의는 [root로 실행할 때의 스토리지 경로](faq.md#which-storage-paths-are-used-when-running-as-root)를 참고하세요.

=== "macOS"

    ```console
    $ rm -rf ~/Library/Application\ Support/com.docker.sandboxes/
    ```

=== "Windows"

    ```powershell
    > Remove-Item -Recurse -Force "$env:LOCALAPPDATA\DockerSandboxes"
    ```

=== "Linux"

    Linux의 샌드박스 상태는 XDG Base Directory 사양을 따르며 세 개의 디렉터리에 나뉘어 있습니다.

    ```console
    $ rm -rf ~/.local/state/sandboxes/
    $ rm -rf ~/.cache/sandboxes/
    $ rm -rf ~/.config/sandboxes/
    ```

    `sbx`를 일반 사용자로 실행하고 사용자 지정 `XDG_STATE_HOME`, `XDG_CACHE_HOME` 또는 `XDG_CONFIG_HOME` 환경 변수를 설정한 경우 `~/.local/state`, `~/.cache`, `~/.config`를 해당 값으로 바꾸세요.

## 스토리지 및 빌드 리소스

### 샌드박스 디스크 사용량 확인하기

디스크 공간이 부족하면 로컬 샌드박스 이미지, 컨테이너, 관리형 볼륨이 사용하는 스토리지 양을 확인합니다.

```console
$ sbx df
```

요약에는 리소스 유형별 크기와 회수 가능한 예상 공간이 표시됩니다. 공간을 차지하는 개별 이미지, 컨테이너 또는 볼륨을 식별하려면 다음을 실행합니다.

```console
$ sbx df --verbose
```

이미지 합계는 공유 레이어를 한 번만 계산하며, 이미지의 태그를 제거한 후에도 컨테이너가 유지하는 이미지 데이터를 포함합니다. 호스트 바인드 마운트, 로그, 캐시는 제외되므로 보고서가 호스트에서 사용되는 모든 디스크 공간을 나타내지는 않습니다. `unknown`으로 표시된 측정값은 확인할 수 없었던 값입니다.

공간을 회수하려면 제거할 미사용 리소스를 선택합니다.

- 중지된 샌드박스의 경우 `sbx prune --dry-run`으로 [정리를 미리 봅니다](usage.md#start-stop-and-remove).
- 사용하지 않는 로컬 이미지의 경우 `sbx template prune --dry-run`으로 미리 본 다음 `sbx template prune`을 실행하여 제거합니다. 실행 중이거나 중지된 샌드박스가 사용하는 이미지는 보호됩니다.

이미지 정리는 기본적으로 다이제스트만 있는 이미지와 태그가 없는 이미지를 선택합니다. 저장된 템플릿을 포함하여 태그가 있는 미사용 이미지까지 포함하려면 `--all`을 추가합니다. 기간 필터와 기타 옵션은 [`sbx template prune` 참조](https://docs.docker.com/reference/cli/sbx/template/prune/)를 참고하세요.

회수 가능한 예상치는 각 유형의 미사용 리소스를 포함합니다. 공유 스토리지와 아직 사용 중인 리소스로 인해 회수되는 공간이 줄거나 회수가 늦어질 수 있습니다.

### 샌드박스의 디스크 공간이 부족한 경우

샌드박스 루트(`/`) 파일 시스템의 기본 크기는 20 GB입니다. 크기를 늘리려면 샌드박스를 생성하기 전에 `DOCKER_SANDBOXES_ROOT_SIZE`를 설정합니다.

```console
$ DOCKER_SANDBOXES_ROOT_SIZE=40g sbx run claude
```

`DOCKER_SANDBOXES_ROOT_SIZE`는 루트 파일 시스템 크기를 제어합니다. `/var/lib/docker`의 Docker 데이터 디스크는 별개이며 기본 크기는 10 GB입니다. 샌드박스의 Docker 데이터 디스크 크기를 변경하려면 생성할 때 `DOCKER_SANDBOXES_DOCKER_SIZE`를 설정합니다.

```console
$ DOCKER_SANDBOXES_DOCKER_SIZE=20g sbx run claude
```

Docker 데이터 디스크는 512 MiB 이상이어야 합니다. 이 환경 변수는 기존 볼륨의 크기를 조정하지 않습니다.

[클론 모드 샌드박스](usage.md#clone-mode)의 경우 샌드박스를 생성하기 전에 `DOCKER_SANDBOXES_CLONED_WORKSPACE_SIZE`를 설정하여 클론된 작업 공간 볼륨의 용량을 구성합니다. 이 변수에는 `100g`처럼 사람이 읽기 쉬운 크기 문자열을 사용할 수 있습니다.

```console
$ DOCKER_SANDBOXES_CLONED_WORKSPACE_SIZE=100g sbx run --clone claude .
```

### eCryptfs에서 이미지 풀이 실패하는 경우

Linux에서 샌드박스 상태 디렉터리가 eCryptfs에 있으면 I/O 오류로 이미지 풀이 실패할 수 있습니다.

[`sbx diagnose`](#run-diagnostics)가 `state directory is on eCryptfs`를 보고하면 샌드박스 상태에 eCryptfs가 아닌 파일 시스템을 사용하세요.

### 지원되지 않는 메모리 페이지 크기로 인해 빌드가 실패하는 경우

빌드 도구가 4 KB 메모리 페이지를 요구하여 실패하면 `--page-size 4k`로 로컬 샌드박스를 생성하세요. 일부 도구는 arm64 호스트에서 기본적으로 사용하는 더 큰 페이지와 호환되지 않습니다. 페이지 크기를 명시하지 않으면 해당 커널이 설치되어 있을 때 게스트가 호스트의 페이지 크기를 따르고, 그렇지 않으면 `4k`로 대체됩니다.

문제가 발생한 샌드박스 내부에서 페이지 크기를 바이트 단위로 확인합니다.

```console
$ sbx exec <SANDBOX_NAME> getconf PAGESIZE
```

도구가 4 KB 페이지를 요구하는데 샌드박스가 더 큰 값을 보고하면, 4 KB 페이지로 다른 샌드박스를 생성하고 거기에서 빌드를 다시 시도합니다.

```console
$ sbx create --name <NEW_SANDBOX_NAME> --page-size 4k claude .
```

샌드박스를 생성할 때 `sbx run`에 `--page-size 4k`를 전달할 수도 있습니다. 페이지 크기는 재시작해도 유지됩니다. 기존 샌드박스에 다시 연결할 때 플래그를 전달해도 페이지 크기는 변경되지 않습니다.

## 작업 공간 및 파일

### 샌드박스에 프로젝트 파일이 없는 경우

클라우드 샌드박스에는 [자체 파일 시스템](../sandboxes/local-and-cloud.md)이 있습니다. 로컬 샌드박스의 경우 어떻게 시작했는지 확인하세요.

`sbx create`에서 작업 공간 경로는 선택 사항입니다. 생략하면 마운트가 없는 샌드박스가 생성됩니다. 예를 들어 다음 명령은 호스트 프로젝트 파일을 마운트하지 않고 샌드박스를 생성하여 연결합니다.

```console
$ sbx create --name <sandbox-name> <agent>
$ sbx run --name <sandbox-name>
```

반면 `sbx run`은 작업 공간 경로를 전달하지 않으면 현재 디렉터리를 마운트합니다.

```console
$ sbx run <agent>
```

샌드박스의 작업 공간 구성은 샌드박스가 생성될 때 고정됩니다. 마운트가 없는 기존 샌드박스의 이름을 재사용하려면 먼저 [보관하려는 파일을 외부로 복사](usage.md#copy-files-between-host-and-sandbox)한 다음, 샌드박스를 제거하고 작업 공간 경로를 지정하여 다시 생성합니다.

```console
$ sbx stop <sandbox-name>
$ sbx rm <sandbox-name>
$ sbx run --name <sandbox-name> <agent>
```

마운트 없음, 직접, 클론 모드의 동작은 [작업 공간 선택하기](usage.md#choose-a-workspace)를 참고하세요.

### 샌드박스가 마운트 상태 오류를 보고하는 경우

샌드박스가 `saved mount metadata does not match the container`를 보고하면 해당 샌드박스를 제거하고 다시 생성하세요. 샌드박스에 아직 접근할 수 있다면 제거하기 전에 [보관하려는 파일을 외부로 복사](usage.md#copy-files-between-host-and-sandbox)하세요. 샌드박스를 제거하면 샌드박스 데이터가 삭제됩니다.

오류에 `a recorded mount source now resolves to a different path`가 표시되면 원래 호스트 소스 경로를 복원하거나 샌드박스를 제거하고 다시 생성하세요. 소스 디렉터리나 상위 디렉터리 중 하나를 다른 위치를 가리키는 심볼릭 링크로 바꾸면 이런 일이 발생할 수 있습니다.

호스트 심볼릭 링크가 다른 곳을 가리키도록 변경해도 기존 정적 마운트는 이동하지 않습니다. 샌드박스는 원래 소스를 유지하며, 샌드박스를 재사용할 때의 파일 시스템 정책 검사에도 그 소스가 포함됩니다.

### 드라이브 연결이 끊긴 후 샌드박스가 재시작되지 않는 경우

추가 작업 공간이 Windows에서 매핑된 SMB 드라이브를 사용하는 경우 샌드박스를 재시작하기 전에 원래 드라이브 매핑을 복원하세요. 네트워크 공유에 여전히 접근할 수 있더라도 파일 시스템 정책 검사를 위해 저장된 매핑 경로를 사용할 수 있어야 합니다. 드라이브를 다시 매핑해도 저장된 작업 공간 소스는 변경되지 않습니다.

다른 매핑 경로를 사용하려면 샌드박스를 제거하고 업데이트된 작업 공간 경로로 다시 생성하세요. 아직 접근할 수 있다면 샌드박스를 제거하기 전에 [보관하려는 파일을 외부로 복사](usage.md#copy-files-between-host-and-sandbox)하세요. 샌드박스를 제거하면 샌드박스 데이터가 삭제됩니다.

### 대규모 저장소에서 파일 시스템 작업이 느린 경우

작업 공간 경로를 전달하고 직접 모드를 사용하면 `git status`, `git log` 또는 디렉터리 스캔 같은 파일 시스템 작업이 눈에 띄게 느릴 수 있습니다. Virtiofs 캐싱은 이러한 워크로드의 속도를 높입니다. 클론 모드 샌드박스는 항상 이를 활성화하므로 이 조정은 직접 모드에만 적용됩니다.

Virtiofs 캐싱은 모든 운영 체제에서 기본적으로 활성화되어 있습니다. Git 인덱스 손상이나 예상치 못한 파일 내용이 발생하면 킬 스위치로 캐싱을 비활성화하고 샌드박스를 다시 생성하세요.

```console
$ DOCKER_SANDBOXES_ENABLE_VIRTIOFS_CACHE=0 sbx run <agent>
```

### 작업 공간이 Windows/WSL 파일 시스템 경계를 넘는 경우

작업 공간이 Windows와 Windows Subsystem for Linux(WSL) 사이의 경계를 넘으면 파일 액세스가 느려지고 심볼릭 링크 생성이나 권한 변경 같은 Linux 파일 작업이 실패할 수 있습니다. 프로젝트가 저장된 파일 시스템에 맞는 `sbx` 빌드를 사용하세요.

=== "Windows"

    프로젝트가 Windows 드라이브에 있으면 PowerShell에서 Windows 경로로 `sbx.exe`를 사용합니다.

    ```powershell
    sbx.exe create claude 'C:\projects\my-app'
    ```

    WSL의 Linux `sbx`는 `/mnt/c` 같은 마운트를 통해 Windows 드라이브에 접근합니다.

=== "WSL"

    프로젝트가 WSL 파일 시스템에 있으면 WSL 내부에서 Linux 빌드의 `sbx`를 사용합니다.

    ```console
    $ sbx create claude ~/projects/my-app
    ```

    Windows `sbx.exe`는 `\\wsl.localhost\`나 `\\wsl$\` 같은 공유를 통해 WSL 파일 시스템에 접근합니다.

`sbx create`나 `sbx run`이 샌드박스를 생성할 때는 작업 공간, 추가 작업 공간, `--mount`로 전달된 호스트 경로를 검사합니다. `sbx env create`나 `sbx env run` 등으로 [환경 파일](configuration/environment-files.md)에서 샌드박스를 프로비저닝할 때도 같은 검사가 적용됩니다. 경로가 경계를 넘으면 `sbx`는 경고에 해당 경로를 표시하고 확인을 요청합니다. 대화형 터미널이 없거나 `--no-input`을 사용하면 `sbx`는 샌드박스 생성을 거부합니다.

`sbx run --name <SANDBOX_NAME>`으로 다시 연결하면 기존 샌드박스의 작업 공간을 재사용하므로 이 확인을 건너뜁니다.

### WSL에서 클론 모드가 "not in a Git repository"를 보고하는 경우

파일 시스템 간 경로를 확인한 후에도 WSL 파일 시스템의 유효한 Git 저장소에 대해 [`sbx.exe run --clone`](usage.md#clone-mode)이 이 오류를 보고할 수 있습니다.

```console
> sbx.exe run --clone claude \\wsl.localhost\Ubuntu\home\you\repo
error: --clone requires a Git repository, but \\wsl.localhost\Ubuntu\home\you\repo is not in a Git repository
```

원인은 Git의 의심스러운 소유권(dubious ownership) 검사입니다. Windows의 Git은 WSL 경계 너머에서 다른 사용자가 소유한 저장소에 액세스할 때 작업을 거부하므로 내부의 저장소 감지가 실패합니다.

```console
> git -C \\wsl.localhost\Ubuntu\home\you\repo rev-parse --show-toplevel
fatal: detected dubious ownership in repository at '//wsl.localhost/Ubuntu/home/you/repo'
```

저장소를 신뢰하고 Windows에서 계속 사용하려면 Git의 `safe.directory` 목록에 추가한 다음 명령을 다시 실행하세요.

```console
> git config --global --add safe.directory '%(prefix)///wsl.localhost/Ubuntu/home/you/repo'
> sbx.exe run --clone claude \\wsl.localhost\Ubuntu\home\you\repo
```

이 설정은 Git의 소유권 검사만 해결합니다. 이 공유로 샌드박스를 생성하려면 여전히 [파일 시스템 확인](#workspace-crosses-the-windowswsl-filesystem-boundary)이 필요합니다.

## 키트 및 에이전트 설정

### 키트 설치 실패: 소스가 허용 목록에 없는 경우

소스가 허용 목록에 없다는 다음과 같은 메시지와 함께 키트 로드가 실패하는 경우가 있습니다.

```console
$ sbx run claude --kit "git+https://github.com/docker/sbx-kits-contrib.git#dir=vale"
```

`sbx`는 키트 설치를 소스 허용 목록으로 제한하며, 기본값은 Docker Hub(`docker.io/`)뿐입니다. 유지하려는 항목은 그대로 두고 키트 게시자를 [`kit.allowedSources`](configuration/settings.md#kitallowedsources) 설정에 추가합니다.

```console
$ sbx settings set kit.allowedSources '["docker.io/","github.com/docker/"]'
```

그런 다음 명령을 다시 실행합니다. 로컬 키트나 모든 원격 소스를 허용하는 방법을 포함한 자세한 내용은 [키트 소스 제한하기](use-kits.md#restrict-kit-sources)를 참고하세요.

### 키트 설치 또는 시작 명령이 실패하는 경우

`sbx create`나 `sbx run`이 키트의 설치 명령에 ✗를 표시하거나 시작 명령이 실패했다고 경고하면 전체 출력은 샌드박스 내부에 있습니다. `sbx exec`로 읽습니다.

```console
$ sbx exec <sandbox-name> cat /var/log/sbx-kits/<kit>/install-<n>.log
$ sbx exec <sandbox-name> cat /var/log/sbx-kit-startup.log
```

`<n>`은 키트의 `install` 목록에서 설치 명령의 위치이며 0부터 시작합니다. 샌드박스가 생성되는 동안 모든 설치 명령의 출력과 시작 로그를 스트리밍하려면 `sbx -D create` 또는 `sbx -D run`을 실행합니다. 출력을 읽고 일반적인 원인을 해결하는 방법은 [키트 디버그하기](../sandboxes/kits/author/debug.md)를 참고하세요.

## 로그인 및 모델 액세스

### Docker 인증 실패

`You are not authenticated to Docker` 같은 메시지가 표시되면 로그인 세션이 만료된 것입니다. 대화형 터미널에서는 CLI가 다시 로그인하도록 요청합니다. 스크립트나 CI 같은 비대화형 환경에서는 `sbx login`을 실행하여 다시 인증하세요.

### 에이전트 인증 실패

먼저 [모델 제공자에 대한 액세스를 확인](../sandboxes/models.md#if-model-requests-fail)한 다음, 에이전트를 어떻게 시작했는지 확인하세요.

#### Docker 추론

에이전트가 다른 제공자의 자격 증명을 요청하면 `--kit docker/inference`로 샌드박스를 생성했는지 확인하세요. 이 키트는 `docker-managed` 제공자를 구성합니다. 기존 샌드박스로 돌아가면 원래 구성이 유지됩니다. 새 샌드박스로 테스트하려면 사용하지 않은 이름을 사용합니다.

```console
$ sbx run --name inference-check --kit docker/inference claude
```

클라우드 샌드박스의 경우 `sbx --cloud diagnose`로 클라우드 액세스를 확인할 수 있습니다. 이 명령은 모델 요청이 아니라 클라우드 연결을 확인합니다.

모델 요청이 실패하면 로컬 샌드박스는 `sbx policy log`, 클라우드 샌드박스는 `sbx --cloud policy log <SANDBOX_NAME>`으로 네트워크 결정을 검사하세요.

#### 자체 제공자 계정

API 키 오류의 경우 실행 중인 샌드박스에 대한 [시크릿 저장소](configuration/credentials/index.md)의 키를 확인하세요. 구독으로 로그인했다면 [에이전트의 로그인 안내](agents/index.md)를 확인하세요.

자격 증명이 올바르게 구성되었는데도 API 호출이 계속 실패하면 `sbx policy log`를 확인하고 **PROXY** 열을 살펴보세요. `transparent` 프록시를 통해 라우팅된 요청에는 자격 증명이 주입되지 않습니다. Docker 컨테이너의 프로세스처럼 샌드박스 내부의 클라이언트가 포워드 프록시를 사용하도록 구성되지 않은 경우 이런 일이 발생할 수 있습니다. 자세한 내용은 [네트워크 활동 보기](../ai-governance/local/test-monitor.md#view-network-activity)를 참고하세요.

## 네트워크 연결 및 인증서

### 네트워크 액세스 및 정책

차단된 요청, 비활성 허용 규칙, 누락된 감사 기록처럼 네트워크 규칙, 승인 또는 조직 거버넌스로 인한 문제는 [거버넌스 문제 해결하기](../ai-governance/troubleshooting.md)를 참고하세요.

### SSH 및 기타 HTTP가 아닌 연결이 실패하는 경우

SSH 같은 HTTP가 아닌 TCP 연결은 대상에 대한 정책 규칙을 추가하여 허용할 수 있습니다. 프로토콜에 호스트 이름이 포함되지 않은 경우 샌드박스가 DNS 확인자에서 호스트 이름을 복원하므로 이러한 연결에도 호스트 이름 규칙이 작동합니다.

```console
$ sbx policy allow network "myhost:22"
```

DNS 조회 없이 IP 주소로 대상에 접근하면 호스트 이름을 복원할 수 없습니다. 이 경우 주소 기반 규칙을 사용합니다.

```console
$ sbx policy allow network "10.1.2.3:22"
```

UDP에는 [실험적 UDP 송신](../ai-governance/local/network-rules.md#allow-outbound-udp)과 UDP 허용 규칙이 필요합니다. ICMP는 차단되며 정책 규칙으로 차단을 해제할 수 없습니다.

SSH를 통한 Git 작업의 경우 Git 서버의 호스트 이름이나 IP 주소에 대한 허용 규칙을 추가하거나 대신 HTTPS URL을 사용할 수 있습니다.

```console
$ git clone https://github.com/owner/repo.git
```

### 짧은 호스트 이름이 확인되지 않는 경우

`myhost` 같은 짧은 호스트 이름이 호스트에서는 확인되지만 샌드박스 내부에서는 확인되지 않는다면, 샌드박스가 호스트의 DNS 검색 도메인을 사용하지 않는 것입니다. FlexLM 같은 라이선스 관리자는 라이선스 서버가 정규화되지 않은 호스트 이름을 반환할 때 이 문제를 겪을 수 있습니다.

샌드박스의 `/etc/resolv.conf`는 읽기 전용이며 샌드박스 자체의 검색 도메인만 나열합니다. 짧은 이름의 경우 확인자는 먼저 그 도메인을 시도한 다음 이름만으로 시도합니다. 샌드박스는 모든 DNS 조회를 네트워크 정책과 대조하므로 정책에서 짧은 이름 자체를 허용하지 않으면 조회가 차단됩니다. `sbx policy log`는 짧은 이름을 차단된 호스트로 나열합니다.

조직의 도메인을 검색 목록에 추가하려면 다음과 같이 합니다.

1. 전체 호스트 이름을 허용합니다. 포트가 없는 규칙은 해당 호스트의 모든 포트를 허용합니다.

    ```console
    $ sbx policy allow network myhost.example.com
    ```

2. 샌드박스에서 셸을 엽니다.

    ```console
    $ sbx exec -it <sandbox-name> bash
    ```

3. `example.com`을 실제 도메인으로 바꾸어 `/etc/sandbox-persistent.sh`에 `LOCALDOMAIN` 내보내기를 추가합니다.

    ```bash
    cat >> /etc/sandbox-persistent.sh <<'EOF'
    export LOCALDOMAIN="$(awk '$1 == "search" { $1 = ""; print }' /etc/resolv.conf) example.com"
    EOF
    ```

    Bash는 시작할 때 이 파일을 읽으므로 에이전트와 에이전트가 시작하는 프로그램이 변수를 볼 수 있습니다. 이 줄은 샌드박스가 자체 호스트 이름을 확인하는 데 필요한 샌드박스 자체 도메인을 맨 앞에 유지하며, 값을 덧붙이지 않고 매번 다시 만듭니다.

4. 실행 중인 에이전트를 재시작하거나 샌드박스를 중지했다가 시작하여 변수를 적용합니다.

이 우회 방법에는 다음과 같은 제한이 있습니다.

- glibc의 확인자를 사용하는 프로그램만 `LOCALDOMAIN`을 읽습니다. Alpine 기반 이미지의 프로그램과 정적으로 링크된 Go 바이너리는 이를 무시합니다.
- Bash에서 시작된 프로세스만 변수를 상속합니다. 셸 없이 `sbx exec`로 직접 실행한 프로그램은 상속하지 않습니다.
- 파일은 샌드박스에 속하므로 새 샌드박스마다 이 줄을 다시 추가해야 합니다.

가능하면 대신 라이선스 서버가 정규화된 호스트 이름을 반환하도록 구성하세요.

### 호스트에서 실행 중인 서비스에 접근할 수 없는 경우

샌드박스 내부에서 `127.0.0.1`이나 로컬 네트워크 IP로 보낸 요청이 "connection refused"를 반환하면 샌드박스 VM 내부에서 해당 주소에 접근할 수 없는 것입니다. [샌드박스에서 호스트 서비스에 액세스하기](workflows/development.md#accessing-host-services-from-a-sandbox)를 참고하세요.

### MCP 서버 스트림이 멈추는 경우

원격 MCP 서버의 HTTP/2 처리로 인해 오래 지속되는 스트림이 멈추면 `--disable-http2`로 등록하여 HTTP/1.1을 사용합니다.

```console
$ sbx mcp add acme --url https://mcp.acme.com/mcp --disable-http2
```

예제 URL을 실제 MCP 엔드포인트로 바꾸세요. 이 설정은 이후 이 서버에 대한 연결에 적용됩니다. 이 플래그에는 `--url`이 필요하며 `--command`나 `--local`과 함께 사용할 수 없습니다. 등록 옵션은 [MCP 서버 등록하기](mcp-gateway.md#register-an-mcp-server)를 참고하세요.

### 인증서 오류로 API 호출이 실패하는 경우

조직에서 HTTPS 트래픽을 검사하는 프록시를 사용하면 에이전트 요청이 `SSL certificate problem: self-signed certificate in certificate chain` 같은 인증서 오류로 실패할 수 있습니다. 에이전트와 SDK가 프록시에서 서명한 인증서를 신뢰하도록 샌드박스 내부에 조직의 내부 루트 CA를 설치하세요. 인증서 오류가 발생하면 자격 증명 프록시가 자격 증명을 주입하기 전에 요청이 중단될 수 있습니다.

기본 제공 에이전트에서 설정을 반복할 수 있게 하려면 샌드박스가 생성될 때 CA를 설치하는 [믹스인 키트](../sandboxes/kits/author/patterns.md#run-setup-after-combining-kits)를 만드세요. 예제 디스크립터를 `internal-ca/internal-ca.yaml`로 저장하고 인증서를 그 옆에 둡니다.

확장자가 `.crt`인 PEM 인코딩 인증서를 사용하세요. 둘 이상의 내부 프록시가 트래픽에 서명할 수 있으면 `update-ca-certificates`를 실행하기 전에 각 프록시의 루트 CA를 설치하세요.

키트로 샌드박스를 생성합니다.

```console
$ sbx run claude --kit ./internal-ca/
```

기존 샌드박스를 업데이트하려면 인증서를 샌드박스에 복사하고 신뢰 저장소를 업데이트합니다.

```console
$ sbx cp ./internal-ca.crt <sandbox-name>:/tmp/internal-ca.crt
$ sbx exec <sandbox-name> -- sudo install -m 0644 /tmp/internal-ca.crt /usr/local/share/ca-certificates/internal-ca.crt
$ sbx exec <sandbox-name> -- sudo update-ca-certificates
```

!!! important "Important"

    위에 나온 대로 `update-ca-certificates`를 사용하여 CA를 시스템 신뢰 저장소에 설치하세요. 샌드박스의 TLS 신뢰 변수(예: `SSL_CERT_FILE`)가 내부 CA만 가리키도록 재정의하지 마세요. 그렇게 하면 시스템 번들이 대체되고 자격 증명 프록시가 의존하는 신뢰가 깨져 `forward` 송신 경로의 요청이 실패합니다.

CA를 설치한 후에도 API 호출이 계속 실패하면 `sbx policy log`를 실행하고 **PROXY** 열에서 송신 경로를 확인하세요.

- `forward`: 자격 증명 프록시가 TLS를 종료하고 샌드박스가 이미 신뢰하는 자체 인증서를 제시합니다. 이 경로의 요청에는 내부 CA가 필요하지 않으며, 위에서 설명한 것처럼 샌드박스의 신뢰 변수를 재정의하면 요청이 실패합니다.
- `forward-bypass`와 `transparent`: 프록시가 TLS를 종료하지 않고 패킷을 업스트림 프록시로 전달하므로 샌드박스가 조직의 인증서를 직접 보게 됩니다. 내부 CA 설치가 적용되는 것은 이 경로입니다. 두 경로의 유일한 차이는 클라이언트가 프록시와 통신하고 있음을 아는지 여부입니다.

#### Docker 빌드 중 인증서 오류

샌드박스의 Docker Engine이 시작하는 컨테이너에는 자체 신뢰 저장소가 있습니다. 이러한 컨테이너는 샌드박스에 설치된 인증서를 상속하지 않습니다. Dockerfile의 HTTPS 다운로드가 `self signed certificate in certificate chain`으로 실패하면 다운로드하기 전에 빌드 이미지에 프록시 CA를 설치하세요.

샌드박스 내부의 셸에서 프록시 CA를 빌드 컨텍스트에 씁니다.

```console
$ printf '%s' "$PROXY_CA_CERT_B64" | base64 -d > sbx-proxy-ca.crt
```

`ca-certificates`가 설치된 Debian 기반 이미지의 경우 HTTPS 요청을 하는 명령 전에 인증서를 복사하고 신뢰 저장소를 업데이트합니다.

```dockerfile
FROM python:3.13-slim
COPY sbx-proxy-ca.crt /usr/local/share/ca-certificates/sbx-proxy-ca.crt
RUN update-ca-certificates
```

샌드박스의 프록시 설정을 빌드에 전달하여 샌드박스 내부에서 빌드합니다.

```console
$ docker build --build-arg HTTP_PROXY --build-arg HTTPS_PROXY --build-arg NO_PROXY -t my-app .
```

조직에서도 TLS를 검사한다면 `update-ca-certificates` 전에 조직의 루트 CA를 별도의 `.crt` 파일로 빌드 이미지에 설치하세요. 이미지가 두 프록시와 공개 인증 기관을 모두 신뢰하도록 시스템 CA 번들을 그대로 유지하세요. 각 CA가 필요한 프록시 경로는 앞의 [인증서 문제 해결](#api-calls-fail-with-a-certificate-error)에서 설명합니다.

생성된 프록시 인증서는 버전 관리에 포함하지 마세요. 샌드박스 프록시 CA가 변경되면 인증서를 다시 생성하고 이미지를 다시 빌드하세요.

## Git 및 SSH 서명

### SSH 에이전트 소켓이 없는 경우

샌드박스 내부에 `SSH_AUTH_SOCK`이 설정되어 있는데 `ssh-add -L`이 `No such file or directory`를 보고하면 사용자 지정 템플릿에 `socat`이 포함되어 있는지 확인하세요. Docker Sandboxes는 이를 사용하여 요청을 호스트 SSH 에이전트로 전달하는 소켓을 생성합니다. OpenSSH 클라이언트 도구를 설치하는 것만으로는 충분하지 않습니다.

Ubuntu 기반 사용자 지정 템플릿의 경우 Dockerfile에서 root로 설치하는 패키지에 `socat`을 추가한 다음, 템플릿을 다시 빌드하고 그 템플릿으로 샌드박스를 생성하세요. Docker가 제공하는 샌드박스 템플릿에는 이미 `socat`이 포함되어 있습니다.

소켓이 있는데도 전달이 계속 실패하면 [SSH 에이전트 설정](workflows/git.md#configure-ssh-agent-forwarding)을 확인하세요.

### 샌드박스 커밋이 서명되지 않는 경우

Docker Sandboxes는 호스트 에이전트의 SSH 키로 Git 커밋에 서명할 수 있습니다. 설정 단계는 [커밋 서명](workflows/git.md#commit-signing)을 참고하세요.

전달은 기본적으로 활성화되어 있습니다. [`ssh.agentForwardingEnabled`](configuration/settings.md#sshagentforwardingenabled)와 [`ssh.agentSocketPath`](configuration/settings.md#sshagentsocketpath)를 확인하여 전달이 활성화되어 있는지 점검하고 소켓 선택을 살펴보세요.

```console
$ sbx settings get ssh.agentForwardingEnabled
$ sbx settings get ssh.agentSocketPath
```

각 클라이언트의 현재 `SSH_AUTH_SOCK`을 사용하는 경우 이 변수가 의도한 에이전트를 가리키는 셸에서 다시 연결하세요. `ssh.agentSocketPath`가 경로를 반환하면 활성 호스트 에이전트를 가리키는지 확인하세요. 전달이나 소켓 선택을 변경한 후에는 `sbx daemon restart`를 실행하세요.

`ssh-add -L`이 `The agent has no identities.`를 출력하면 샌드박스가 전달된 에이전트에 접근할 수 있지만 호스트 에이전트에 로드된 키가 없는 것입니다. 서명 키를 호스트 SSH 에이전트에 로드합니다.

```console
$ ssh-add ~/.ssh/id_ed25519
```

커밋 서명이 호스트에서는 작동하지만 샌드박스에서 실패하면 Git이 `/Users/me/.ssh/id_ed25519.pub` 같은 호스트 파일 경로로 서명하도록 구성되어 있는지 확인하세요. 샌드박스는 호스트 키 파일 경로가 아니라 전달된 SSH 에이전트를 사용합니다. 대신 인라인 공개 키 형식을 사용합니다.

```console
$ git config --global gpg.format ssh
$ git config --global user.signingkey "key::$(ssh-add -L | head -n 1)"
```

Git이 `ssh-keygen`이 없다고 보고하면 OpenSSH 클라이언트 도구가 포함된 샌드박스 템플릿을 사용하세요.

`git log --show-signature`가 `gpg.ssh.allowedSignersFile`을 구성해야 한다고 보고하면 Git이 로컬에서 SSH 서명을 검증할 수 없는 것입니다. 서명된 커밋을 생성하는 데 이 검증 구성은 필요하지 않습니다. GitHub는 GitHub 계정에 구성된 SSH 서명 키를 사용하여 커밋을 검증합니다.

GPG 및 S/MIME 서명 키는 샌드박스 내부에서 사용할 수 없습니다. 저장소나 조직에서 GPG 또는 S/MIME 서명을 요구하거나 SSH 서명이 구성되어 있지 않으면 다음 우회 방법 중 하나를 사용하세요.

- 샌드박스 외부에서 커밋합니다. 에이전트가 커밋하지 않고 변경만 하게 한 다음 호스트 터미널에서 커밋하고 서명합니다.

- 나중에 서명합니다. 에이전트가 샌드박스 내부에서 커밋하게 한 다음 호스트에서 커밋에 다시 서명합니다.

    ```console
    $ git rebase --exec 'git commit --amend --no-edit -S' origin/main
    ```

    이 명령은 브랜치의 각 커밋을 다시 적용하고 로컬 서명 키로 다시 서명합니다.

## 진단 정보 수집 및 공유하기

### 자동 진단 업로드 활성화하기

특정 데몬 오류가 발생한 후 자동으로 진단 정보를 업로드하도록 선택하려면 [`diagnostics.autoUpload`](configuration/settings.md#diagnosticsautoupload)를 `yes`로 설정합니다.

```console
$ sbx settings set diagnostics.autoUpload yes
```

자동 번들에는 기본 시스템 정보와 클라이언트, 데몬, 크래시, MCP 로그가 포함됩니다. Docker Sandboxes는 인식된 신원 값과 자격 증명 패턴을 삭제 처리하지만, 수집된 로그에는 여전히 사용자 콘텐츠가 포함될 수 있습니다. 실패한 업로드는 나중에 다시 시도할 수 있도록 로컬 대기열에 남습니다.

### 문제 보고하기

위 단계를 모두 시도해도 문제가 계속되면 [github.com/docker/sbx-releases/issues](https://github.com/docker/sbx-releases/issues)에 GitHub 이슈를 등록하세요.

Docker의 조사를 돕기 위해 진단 번들을 생성하고 문제를 보고할 때 공유합니다.

```console
$ sbx diagnose --upload
```

번들에는 데몬 로그, 진단 검사 결과, 기본 시스템 정보가 포함됩니다. `--upload`를 확인하면 번들이 Docker 지원팀에 업로드되고 명령이 진단 ID를 출력합니다. 팀이 업로드된 번들과 연결할 수 있도록 이 ID를 이슈에 포함하세요.

터미널 입력이 없으면 `sbx diagnose --upload`는 번들을 로컬에 저장하고 업로드를 건너뜁니다. 업로드가 성공했는지 확인하려면 진단 ID가 있는지 살펴보세요.
