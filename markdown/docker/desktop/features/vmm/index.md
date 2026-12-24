<!-- 원문: https://docs.docker.com/desktop/features/vmm/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 가상 머신 관리자(Virtual Machine Manager)

Docker Desktop은 컨테이너를 실행하는 Linux VM을 구동하기 위해 여러 가상 머신 관리자(VMM)를 지원합니다. 사용할 수 있는 옵션은 플랫폼에 따라 다릅니다.

## Docker VMM

**요구 사항:** Docker Desktop 4.86 이상

Docker VMM은 컨테이너에 최적화된 가상 머신 관리자입니다. Docker Desktop 4.86부터는 Mac에서 버전 4.35부터 4.85까지 사용되던 `libkrun` 대신 Docker 자체 VMM 구현을 사용합니다. 컨테이너 워크로드를 위해 특별히 만들어진 Docker VMM은 다음과 같은 특징이 있습니다.

- 컨테이너가 활성 상태가 아닐 때 유휴 메모리를 호스트에 반환하므로 Docker Desktop이 사용하지 않는 RAM을 점유하지 않습니다.
- 컨테이너와 호스트 간의 파일 I/O를 개선하여 편집-컴파일-테스트 루프의 지연 시간을 줄입니다.
- 엔진과 컨테이너의 시작 시간을 단축합니다.

Docker가 가상화 계층을 제어하므로 타사 백엔드로는 불가능한 방식으로 모니터링하고 관리할 수 있습니다. Windows에서 Docker VMM은 컨테이너 환경과 호스트 사이에 실제 VM 경계를 두는 WSL 2의 안정적인 대안을 제공합니다.

### 요구 사항

- Mac: Apple silicon. 자세한 내용은
    [Mac에 Docker Desktop 설치하기](../../setup/install/mac-install.md)를 참고하세요.
- Windows: Windows Hypervisor Platform과 Virtual Machine Platform 기능이 켜진
    x86_64(Arm은 지원되지 않음). 자세한 내용은
    [Windows에 Docker Desktop 설치하기](../../setup/install/windows-install.md)를 참고하세요.
- Linux: Docker Desktop 4.98 이상 및 KVM 접근 권한. 자세한 내용은
    [Linux에 Docker Desktop 설치하기](../../setup/install/linux/index.md)를 참고하세요.

### Docker VMM으로 전환하기

Docker VMM을 사용하려면 Docker Linux VM에 최소 4 GB의 메모리가 할당되어 있어야 합니다. 할당된 메모리가 이보다 적으면 Docker Desktop이 확인을 요청한 다음 할당량을 4 GB로 늘립니다.

=== "Mac (Apple Silicon)"

    1. **Settings** > **General** > **Virtual Machine Manager**로 이동합니다.
    2. **Docker VMM**을 선택합니다.
    3. **Apply & restart**를 선택합니다.

    이전에 Docker VMM을 선택한 적이 있다면, 어떤 엔진이 실행되는지는 버전에 따라 다릅니다.

    - Docker Desktop 4.35부터 4.85까지는 `libkrun`을 기반으로 합니다.
    - Docker Desktop 4.86 이상은 Docker 자체 VMM 구현을 사용합니다.

    버전 4.35 이후에서 업그레이드하는 경우 설정이 유지되며, 다시 시작할 때 Docker Desktop이 자동으로 새 Docker VMM으로 전환합니다.

=== "Windows"

    1. **Settings** > **General** > **Virtual Machine Manager**로 이동합니다.
    2. **Docker VMM**을 선택합니다.
    3. **Apply & restart**를 선택합니다.

    모든 사용자용 설치 프로그램에서 Docker VMM을 선택하면 필요한 Windows 기능이 켜집니다. 사용자별 설치에서는 이 기능을 켤 수 없으므로, Windows Hypervisor Platform이 아직 켜져 있지 않다면 관리자가 활성화해야 합니다. 이렇게 하려면 관리자 PowerShell 프롬프트에서 다음을 실행한 다음 Windows를 다시 시작하세요.

    ```powershell
    Enable-WindowsOptionalFeature -Online -FeatureName HypervisorPlatform -All
    ```

    BIOS 또는 UEFI 설정에서 하드웨어 가상화도 활성화되어 있어야 합니다. 가상 머신 안에서 Docker Desktop을 실행하는 경우 호스트가 중첩 가상화를 제공해야 합니다.

    다시 전환하려면 같은 설정에서 **WSL 2**를 선택하거나, 모든 사용자용 설치인 경우 **Hyper-V**를 선택합니다. 이미지, 컨테이너, 볼륨은 VMM 간에 이동하지 않습니다. 자세한 내용은 [이미지, 컨테이너, 디스크](#images-containers-and-disk)를 참고하세요.

    Docker VMM을 사용하면 PowerShell에서 Docker CLI가 작동합니다. 몇 가지 제한이 있지만 WSL 배포판 안에서도 작동합니다. 자세한 내용은 [Docker VMM으로 WSL 배포판에서 Docker 사용하기](../wsl/index.md#use-docker-from-wsl-distributions-with-docker-vmm)를 참고하세요.

=== "Linux"

    Docker VMM은 Linux에서 Docker Desktop 4.98 이상부터 사용할 수 있습니다.

    1. **Settings** > **General** > **Virtual Machine Manager**로 이동합니다.
    2. **Docker VMM**을 선택합니다.
    3. **Apply & restart**를 선택합니다.

### 알려진 문제

- Docker VMM으로 전환한 후 Docker Desktop을 다시 시작해야 할 수 있습니다.
- Windows에서 컨테이너가 공유되지 않은 디렉터리를 바인드 마운트하면 Docker
    Desktop이 해당 디렉터리를 공유할지 묻습니다. 거부하면 `not shared from the
    host` 오류가 표시됩니다. 디렉터리를 공유하려면 **Settings** >
    **File sharing**으로 이동하여 추가하세요.
- Mac과 Linux에서 기본 공유 디렉터리가 아닌 디렉터리를 컨테이너에서 사용하려면
    **Settings** > **File sharing**에서 추가하세요.

#### Mac 전용

- Docker VMM은 현재 Rosetta를 지원하지 않으므로 amd64 아키텍처의 에뮬레이션이 느립니다. Docker는 가능한 해결책을 모색하고 있습니다.
- MongoDB, Cassandra와 같은 일부 데이터베이스는 Docker VMM에서 virtiofs를 사용할 때 실패할 수 있습니다. 이 문제는 향후 릴리스에서 해결될 예정입니다.

#### Windows 전용

- Docker Desktop이 실행 중일 때 드라이브를 연결하면, 컨테이너가 사용할 수 있으려면 먼저 **Settings** > **Resources** > **File sharing**에서 드라이브를 추가하고 **Apply & restart**를 선택해야 합니다. 해당 드라이브에 대한 파일 공유 프롬프트를 수락하는 것만으로는 충분하지 않습니다.
- 바인드 마운트된 디렉터리에 Unix 도메인 소켓을 만들 때 소켓의 전체 Windows 경로가 107바이트보다 길면 `EINVAL` 오류로 실패합니다.

## Linux용 대체 VMM

### QEMU

QEMU는 Linux의 기본 VMM입니다. KVM을 사용하여 Docker Desktop VM을 실행합니다.

## Mac용 대체 VMM

### Apple Virtualization framework

Apple Virtualization framework는 Mac에서 가상 머신을 관리하기 위한 안정적이고 널리 자리 잡은 옵션입니다. 수년간 많은 Mac 사용자에게 신뢰할 수 있는 선택지였습니다.

### Intel 기반 Mac용 HyperKit(레거시)

!!! note "Note"

    HyperKit은 사용 중단되었습니다. Docker는 Apple Virtualization framework로 전환할 것을 권장합니다.

HyperKit은 Intel 기반 Mac을 위한 레거시 가상화 옵션입니다. Docker는 더 나은 성능과 미래에 대비한 설정을 위해 최신 대안으로 전환할 것을 권장합니다.

## Windows용 대체 VMM

### WSL 2

WSL 2(Windows Subsystem for Linux 2)는 Docker Desktop의 기본 Windows 백엔드입니다. 경량 VM 안에서 완전한 Linux 커널을 실행하며 Windows 호스트 파일 시스템 및 네트워킹과 긴밀하게 통합됩니다. WSL 2는 사용자별 설치 모드와 모든 사용자용 설치 모드에서 모두 사용할 수 있으며 관리자 권한이 필요하지 않습니다.

자세한 내용은 [Docker Desktop WSL 2 백엔드](../wsl/index.md)를 참고하세요.

### Hyper-V

Hyper-V는 Windows의 네이티브 하이퍼바이저입니다. 완전히 격리된 가상 머신에서 Docker Linux VM을 실행하여 컨테이너 환경과 Windows 호스트 사이에 강력한 경계를 제공합니다. Hyper-V는 모든 사용자용 설치 모드에서만 사용할 수 있으며 관리자 권한이 필요합니다.

### Docker VMM과 WSL 2 및 Hyper-V 비교

Docker VMM은 컨테이너 실행을 위해 특별히 설계되었으며, Windows의 다른 VMM에 비해 다음과 같은 이점을 제공할 수 있습니다.

- Docker Engine과 컨테이너의 더 빠른 시작
- 유휴 상태일 때 더 적은 메모리 사용, 사용하지 않는 메모리는 Windows에 반환
- 대규모 저장소에서의 Git 작업처럼 바인드 마운트를 통한 Windows 드라이브 파일에 대한 더 빠른 접근
- 컨테이너와 호스트 간의 더 빠른 네트워크 연결
- Docker가 컨테이너를 실행하는 가상화 계층 전체를 제어하므로 향상된 안정성

WSL 2와 달리 Docker VMM은 WSL 배포판과 분리된 자체 VM에서 컨테이너를 실행하므로 WSL을 업데이트하거나 다시 시작해도 컨테이너에 영향을 주지 않습니다. 또한 컨테이너는 공유하도록 선택한 Windows 폴더에만 접근할 수 있습니다.

Docker VMM은 실행하는 데 관리자 권한, 특권 헬퍼 서비스, `docker-users` 그룹 멤버십도 필요하지 않으며, Windows Home과 사용자별 설치에서 사용할 수 있습니다.

다음 표는 Docker VMM이 WSL 2 및 Hyper-V와 어떻게 다른지 요약한 것입니다.

|                                    | WSL 2                                             | Hyper-V                                       | Docker VMM                                    |
| ---------------------------------- | ------------------------------------------------- | --------------------------------------------- | --------------------------------------------- |
| 설치 모드                          | 사용자별 또는 모든 사용자용                       | 모든 사용자용만                               | 사용자별 또는 모든 사용자용                   |
| Windows Home                       | 지원됨                                            | 지원되지 않음                                 | 지원됨                                        |
| `docker-users` 그룹 멤버십         | hosts 파일 업데이트를 켠 경우에만                 | 필요함                                        | 필요하지 않음                                 |
| Linux VM 실행 수단                 | WSL 2 유틸리티 VM                                 | Hyper-V                                       | Windows Hypervisor Platform                   |
| CPU, 메모리, 스왑 제한             | `.wslconfig`에서 설정                             | **Settings** > **VM resources**에서 설정      | **Settings** > **VM resources**에서 설정      |
| WSL 배포판에서의 Docker            | 전체 WSL 통합                                     | 사용할 수 없음                                | Docker CLI만                                  |
| GPU 패스스루(`--gpus`)             | NVIDIA GPU에서 지원됨                             | 지원되지 않음                                 | 지원되지 않음                                 |

#### WSL 배포판 사용 시 메모리와 CPU

WSL 2 엔진을 사용하면 Docker Desktop은 다른 WSL 배포판과 같은 WSL 2 VM에서 실행되므로 [`.wslconfig` 파일](https://learn.microsoft.com/en-us/windows/wsl/wsl-config#configure-global-options-with-wslconfig)에 지정된 하나의 메모리 및 CPU 제한을 공유합니다.

Docker VMM을 사용하면 Hyper-V와 마찬가지로 Docker Desktop이 WSL과 분리된 자체 VM에서 실행됩니다. WSL 배포판도 함께 사용하면 두 개의 Linux VM이 각각 자체 제한을 가지고 동시에 실행됩니다.

- Docker VMM은 **Settings** > **VM resources**의 **CPU limit**, **Memory limit**, **Swap** 설정을 사용합니다.
- WSL 배포판은 `.wslconfig` 파일의 제한을 계속 사용합니다.

둘 중 하나를 설정할 때는 두 VM과 Windows 자체가 모두 충분한 메모리를 갖도록 나머지 하나도 고려하세요.

#### 파일 공유

WSL 2 엔진을 사용하면 컨테이너는 별도의 설정 없이 모든 Windows 경로와 WSL 배포판 내부의 파일을 바인드 마운트할 수 있습니다.

Docker VMM을 사용하면 컨테이너는 **Settings** > **Resources** > **File sharing**에 나열된 디렉터리만 바인드 마운트할 수 있습니다. 이 목록은 항목을 추가하기 전까지 비어 있습니다. Docker VMM은 실행 중인 VM에 디렉터리를 추가하므로 Docker Desktop을 다시 시작할 필요가 없습니다. Hyper-V도 동일한 공유 디렉터리 목록을 사용합니다.

Docker VMM은 `\\wsl.localhost\` 아래의 경로처럼 WSL 배포판 안에 저장된 파일을 바인드 마운트할 수 없습니다. 컨테이너에 바인드 마운트하는 프로젝트는 Windows 드라이브에 보관하세요.

#### WSL 배포판

Docker VMM을 사용하면 WSL 2 배포판에서 Docker CLI를 사용할 수 있지만 전체 WSL 통합은 사용할 수 없습니다. `docker`와 `docker compose`는 별도의 설정 없이 작동하지만, 배포판에는 Docker 소켓이 없으며 Windows 드라이브에 저장된 파일만 바인드 마운트할 수 있습니다. **Settings** > **VM resources**의 **WSL integration** 페이지는 WSL 2 엔진에만 적용됩니다. 자세한 내용과 기타 제한 사항은 [Docker VMM으로 WSL 배포판에서 Docker 사용하기](../wsl/index.md#use-docker-from-wsl-distributions-with-docker-vmm)를 참고하세요.

#### 네트워킹

**Add the \*.docker.internal names to the host's /etc/hosts file** 설정은 WSL 2 엔진에서만 사용할 수 있습니다.

#### GPU 접근

`--gpus`를 사용한 컨테이너로의 GPU 패스스루는 WSL 2 엔진에서만 사용할 수 있습니다. 컨테이너가 NVIDIA GPU에 접근해야 한다면 WSL 2를 사용하세요. 자세한 내용은 [GPU 지원](../gpu.md)을 참고하세요.

#### 이미지, 컨테이너, 디스크

각 VMM은 별도의 디스크 이미지에 데이터를 저장합니다. 한 VMM에서 만든 이미지, 컨테이너, 볼륨은 다른 VMM에서 사용할 수 없습니다. VMM을 전환해도 이전 VMM의 데이터는 디스크에 남아 있으며, 다시 전환하면 다시 사용할 수 있습니다.

기본적으로 Docker VMM은 디스크 이미지를 `%LOCALAPPDATA%\Docker\vm-data`에 저장합니다. 이동하려면 **Settings** > **VM resources**로 이동하여 **Disk image location**을 변경하세요.
