<!-- 원문: https://docs.docker.com/build/buildkit/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# BuildKit

[BuildKit](https://github.com/moby/buildkit)은 Docker가 사용하는 빌더 백엔드입니다. BuildKit은 이전 버전의 Docker에서 사용하던 레거시 빌더보다 개선된 기능을 제공하고 빌드 성능을 향상합니다. 또한 더 복잡한 시나리오를 처리하는 지원을 도입합니다.

- 사용하지 않는 빌드 단계를 감지하고 실행을 건너뜁니다.
- 독립적인 빌드 단계를 병렬로 빌드합니다.
- 빌드 간에 [빌드 컨텍스트](../concepts/context.md)에서 변경된 파일만 증분 방식으로 전송합니다.
- [빌드 컨텍스트](../concepts/context.md)에서 사용하지 않는 파일을 감지하고 전송을 건너뜁니다.
- 많은 추가 기능이 있는 [Dockerfile 프런트엔드](frontend.md) 구현을 사용합니다.
- API의 나머지 부분에 대한 부작용(중간 이미지와 컨테이너)을 피합니다.
- 자동 정리를 위해 빌드 캐시의 우선순위를 정합니다.

BuildKit이 레거시 빌더보다 개선한 주요 영역은 성능, 스토리지 관리, 확장성입니다. 성능 측면에서 중요한 변화는 완전히 동시적인 빌드 그래프 솔버입니다. 가능한 경우 빌드 단계를 병렬로 실행하고 최종 결과에 영향을 주지 않는 명령을 최적화로 제거할 수 있습니다. 로컬 소스 파일에 대한 접근도 최적화되었습니다. 반복되는 빌드 호출 사이에 이 파일들에 이루어진 업데이트만 추적하므로, 로컬 파일을 읽거나 업로드할 때까지 기다리지 않고 작업을 시작할 수 있습니다.

## LLB

BuildKit의 핵심에는 [저수준 빌드(LLB)](https://github.com/moby/buildkit#exploring-llb) 정의 형식이 있습니다. LLB는 개발자가 BuildKit을 확장할 수 있게 하는 중간 바이너리 형식입니다. LLB는 복잡한 빌드 정의를 구성하는 데 사용할 수 있는 콘텐츠 주소 지정 의존성 그래프를 정의합니다. 직접 데이터 마운트와 중첩 호출처럼 Dockerfile에 노출되지 않은 기능도 지원합니다.

![독립적인 브랜치가 하나의 출력으로 병합되는 빌드 의존성 그래프](../../../../docker/build/images/buildkit-dag.svg)

빌드의 실행과 캐싱에 관한 모든 것은 LLB에 정의됩니다. 캐싱 모델은 레거시 빌더에 비해 완전히 다시 작성되었습니다. LLB는 휴리스틱으로 이미지를 비교하는 대신 빌드 그래프와 특정 작업에 마운트된 콘텐츠의 체크섬을 직접 추적합니다. 그래서 훨씬 빠르고 정확하며 이식성이 좋습니다. 빌드 캐시를 레지스트리로 내보낼 수도 있으며, 이후 어떤 호스트에서든 호출할 때 필요에 따라 가져올 수 있습니다.

LLB는 Go 언어의 기본 요소를 사용해 빌드 작업 간의 관계를 정의할 수 있는 [golang 클라이언트 패키지](https://pkg.go.dev/github.com/moby/buildkit/client/llb)를 사용해 직접 생성할 수 있습니다. 이렇게 하면 상상할 수 있는 모든 것을 실행할 수 있지만, 대부분의 사람이 빌드를 정의하는 방식은 아닐 것입니다. 대신 대부분의 사용자는 프런트엔드 구성 요소나 LLB 중첩 호출을 사용해 준비된 빌드 단계 집합을 실행합니다.

## 프런트엔드

프런트엔드는 사람이 읽을 수 있는 빌드 형식을 받아 BuildKit이 실행할 수 있도록 LLB로 변환하는 구성 요소입니다. 프런트엔드는 이미지로 배포할 수 있으며, 사용자는 정의에서 사용하는 기능에 대해 동작이 보장되는 특정 버전의 프런트엔드를 지정할 수 있습니다.

예를 들어 BuildKit으로 [Dockerfile](../../reference/dockerfile.md)을 빌드하려면 [외부 Dockerfile 프런트엔드를 사용](frontend.md)합니다.

## 시작하기

BuildKit은 Docker Desktop과 Docker Engine 사용자의 기본 빌더입니다. Windows 컨테이너를 빌드하는 경우에는 대신 레거시 빌더가 사용됩니다.

## Windows의 BuildKit

!!! warning "Warning"

    BuildKit은 Linux 컨테이너 빌드만 완전히 지원합니다. Windows 컨테이너 지원은 실험적입니다.

BuildKit은 버전 0.13부터 Windows 컨테이너(WCOW)를 실험적으로 지원합니다. 이 절에서는 이를 시험해 보는 단계를 안내합니다. 의견을 공유하려면, 특히 `buildkitd.exe`에 관해서는 [저장소에 이슈를 열어 주세요](https://github.com/moby/buildkit/issues/new).

### 알려진 제한 사항

Windows의 BuildKit과 관련된 열린 버그와 제한 사항에 대한 정보는 [GitHub 이슈](https://github.com/moby/buildkit/issues?q=is%3Aissue%20state%3Aopen%20label%3Aarea%2Fwindows-wcow)를 참고하세요.

### 사전 요구 사항

- 아키텍처: `amd64`, `arm64`(바이너리를 사용할 수 있지만 아직 공식적으로 테스트되지 않음)
- 지원하는 OS: Windows Server 2019, Windows Server 2022, Windows 11
- 베이스 이미지: `ServerCore:ltsc2019`, `ServerCore:ltsc2022`, `NanoServer:ltsc2022`. [호환성 표는 여기](https://learn.microsoft.com/en-us/virtualization/windowscontainers/deploy-containers/version-compatibility?tabs=windows-server-2019%2Cwindows-11#windows-server-host-os-compatibility)를 참고하세요.
- Docker Desktop 버전 4.29 이상

### 단계

!!! note "Note"

    다음 명령에는 PowerShell 터미널의 관리자(상승된) 권한이 필요합니다.

1. **Hyper-V**와 **Containers** Windows 기능을 활성화합니다.

    ```console
    > Enable-WindowsOptionalFeature -Online -FeatureName Microsoft-Hyper-V, Containers -All
    ```

    `RestartNeeded`가 `True`로 표시되면 머신을 다시 시작하고 관리자로 PowerShell 터미널을 다시 엽니다. 그렇지 않으면 다음 단계로 계속 진행합니다.

2. Docker Desktop에서 Windows 컨테이너로 전환합니다.

    작업 표시줄에서 Docker 아이콘을 선택한 다음 **Switch to Windows containers...**를 선택합니다.

3. [설정 안내](https://github.com/containerd/containerd/blob/main/docs/getting-started.md#installing-containerd-on-windows)에 따라 containerd 버전 1.7.7 이상을 설치합니다.

4. 최신 BuildKit 릴리스를 다운로드하고 압축을 풉니다.

    ```powershell
    $version = "v0.22.0" # specify the release version, v0.13+
    $arch = "amd64" # arm64 binary available too
    curl.exe -LO https://github.com/moby/buildkit/releases/download/$version/buildkit-$version.windows-$arch.tar.gz
    # there could be another `.\bin` directory from containerd instructions
    # you can move those
    mv bin bin2
    tar.exe xvf .\buildkit-$version.windows-$arch.tar.gz
    ## x bin/
    ## x bin/buildctl.exe
    ## x bin/buildkitd.exe
    ```

5. BuildKit 바이너리를 `PATH`에 설치합니다.

    ```powershell
    # after the binaries are extracted in the bin directory
    # move them to an appropriate path in your $Env:PATH directories or:
    Copy-Item -Path ".\bin" -Destination "$Env:ProgramFiles\buildkit" -Recurse -Force
    # add `buildkitd.exe` and `buildctl.exe` binaries in the $Env:PATH
    $Path = [Environment]::GetEnvironmentVariable("PATH", "Machine") + `
        [IO.Path]::PathSeparator + "$Env:ProgramFiles\buildkit"
    [Environment]::SetEnvironmentVariable( "Path", $Path, "Machine")
    $Env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + `
        [System.Environment]::GetEnvironmentVariable("Path","User")
    ```

6. BuildKit 데몬을 시작합니다.

    ```console
    > buildkitd.exe
    ```

    !!! note "Note"

        _dockerd가 관리하는_ `containerd` 프로세스를 실행하고 있다면 다음과 같이 주소를 제공해 대신 그것을 사용하세요. `buildkitd.exe --containerd-worker-addr "npipe:////./pipe/docker-containerd"`

7. 관리자 권한이 있는 다른 터미널에서 로컬 BuildKit 데몬을 사용하는 원격 빌더를 만듭니다.

    !!! note "Note"

        Docker Desktop 버전 4.29 이상이 필요합니다.

    ```console
    > docker buildx create --name buildkit-exp --use --driver=remote npipe:////./pipe/buildkitd
    buildkit-exp
    ```

8. `docker buildx inspect`를 실행해 빌더 연결을 확인합니다.

    ```console
    > docker buildx inspect
    ```

    출력에는 빌더 플랫폼이 Windows이고 빌더의 엔드포인트가 명명된 파이프라고 표시되어야 합니다.

    ```text
    Name:          buildkit-exp
     Driver:        remote
     Last Activity: 2024-04-15 17:51:58 +0000 UTC
     Nodes:
     Name:             buildkit-exp0
     Endpoint:         npipe:////./pipe/buildkitd
     Status:           running
     BuildKit version: v0.13.1
     Platforms:        windows/amd64
    ...
    ```

9. Dockerfile을 만들고 `hello-buildkit` 이미지를 빌드합니다.

    ```console
    > mkdir sample_dockerfile
    > cd sample_dockerfile
    > Set-Content Dockerfile @"
    FROM mcr.microsoft.com/windows/nanoserver:ltsc2022
    USER ContainerAdministrator
    COPY hello.txt C:/
    RUN echo "Goodbye!" >> hello.txt
    CMD ["cmd", "/C", "type C:\\hello.txt"]
    "@
    Set-Content hello.txt @"
    Hello from BuildKit!
    This message shows that your installation appears to be working correctly.
    "@
    ```

10. 이미지를 빌드하고 레지스트리로 푸시합니다.

    ```console
    > docker buildx build --push -t <username>/hello-buildkit .
    ```

11. 레지스트리로 푸시한 뒤 `docker run`으로 이미지를 실행합니다.

    ```console
    > docker run <username>/hello-buildkit
    ```
