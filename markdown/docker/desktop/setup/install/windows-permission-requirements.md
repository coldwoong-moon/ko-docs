<!-- 원문: https://docs.docker.com/desktop/setup/install/windows-permission-requirements/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Windows의 권한 요구 사항 이해하기

이 페이지에는 Windows에서 Docker Desktop을 실행하고 설치하기 위한 권한 요구 사항, 특권 헬퍼 프로세스 `com.docker.service`의 기능, 그리고 이러한 접근 방식을 택한 이유에 대한 정보가 있습니다.

또한 호스트에서 `Administrator` 접근 권한을 갖는 것과 달리 컨테이너를 `root`로 실행하는 것이 무엇을 의미하는지, 그리고 Docker Engine과 Windows 컨테이너의 권한에 대해 명확히 설명합니다.

Windows용 Docker Desktop은 보안을 염두에 두고 설계되었습니다. 관리자 권한은 반드시 필요한 경우에만 요구됩니다.

## 권한 요구 사항

Docker Desktop을 설치하고 실행하는 데 필요한 권한은 사용하는 [설치 모드](windows-install.md#installation-modes)에 따라 다릅니다.

### 사용자별 설치

사용자별 모드에서 Docker Desktop은 `%LOCALAPPDATA%\Programs\DockerDesktop`에 설치되며 현재 사용자 레지스트리 키(`HKCU`)에만 씁니다. 이는 다음을 의미합니다.

- Docker Desktop을 설치하거나 업데이트하는 데 관리자 권한이 필요하지 않습니다.
- 설치 후 관리자 권한 없이 Docker Desktop을 실행할 수 있습니다.
- **Settings**에서 **Requires password**로 표시된 일부 설정은 여전히 권한 상승이 필요합니다. 이러한 설정 중 하나를 변경하고 **Apply**를 선택하면 Docker Desktop이 관리자 접근을 위한 UAC 프롬프트를 엽니다.

사용자별 설치는 특권 헬퍼 서비스 `com.docker.service`를 자동으로 설치하지 않습니다. 따라서 Hyper-V 백엔드와 Windows 컨테이너처럼 이 서비스에 의존하는 기능은 사용할 수 없습니다. Docker VMM은 사용자별 모드에서 사용할 수 있으며 특권 헬퍼가 필요하지 않습니다. 대부분의 사용자에게는 WSL 2 또는 Docker VMM 백엔드가 대다수의 사용 사례를 충족합니다.

### 모든 사용자용 설치

모든 사용자용 모드에서 Docker Desktop은 `C:\Program Files\Docker\Docker`에 설치되며 Local Machine 레지스트리 키(`HKLM`)에 씁니다. 두 위치 모두 수정하려면 관리자 권한이 필요하므로 다음과 같습니다.

- Docker Desktop을 설치하고 업데이트하려면 관리자 권한이 필요합니다.
- 설치 시 특권 헬퍼 서비스 `com.docker.service`의 설치를 허용하는 UAC 프롬프트가 표시됩니다.
- 설치 후 관리자 권한 없이 Docker Desktop을 실행할 수 있습니다.

특권 헬퍼 없이 Docker Desktop을 실행할 때는 사용자에게 `docker-users` 그룹 멤버십이 필요하지 않습니다. 하지만 특권 작업이 필요한 일부 기능에는 이 요구 사항이 있습니다.

설치를 수행한 사용자는 자동으로 `docker-users` 그룹에 추가되지만, 다른 사용자는 수동으로 추가해야 합니다. 이를 통해 관리자는 Hyper-V VM을 만들고 관리하거나 Windows 컨테이너를 사용하는 것처럼 더 높은 권한이 필요한 기능에 누가 접근할 수 있는지 제어할 수 있습니다.

Docker Desktop이 실행되면 다음 사용자만 접근할 수 있도록 모든 비특권 명명된 파이프가 만들어집니다.

- Docker Desktop을 실행한 사용자.
- 로컬 `Administrators` 그룹의 멤버.
- `LOCALSYSTEM` 계정.

### 항상 권한 상승이 필요한 작업

다음 작업은 설치 모드와 관계없이 관리자 권한이 필요합니다.

- WSL 2를 처음 활성화하기: Docker Desktop을 실행하려면 먼저 머신에서 WSL 2를 활성화해야 합니다. 이는 머신당 한 번만 수행하는 작업입니다. WSL 2를 활성화한 후에는 이후 Docker Desktop을 설치하거나 업데이트할 때 다시 활성화할 필요가 없습니다.
- **Requires password**로 표시된 설정: 일부 Docker Desktop 설정은 시스템 수준 구성에 영향을 주므로 적용하려면 관리자 자격 증명이 필요합니다. 이러한 설정은 **Requires password**로 명확히 표시되어 있습니다. 이러한 설정 중 하나를 변경하고 **Apply**를 선택하면 Docker Desktop이 관리자 자격 증명을 요청합니다.

## 특권 헬퍼

Docker Desktop은 제한된 특권 작업을 수행해야 하며, 이는 특권 헬퍼 프로세스 `com.docker.service`가 수행합니다. 이 접근 방식은 최소 권한 원칙에 따라 반드시 필요한 작업에만 `Administrator` 접근 권한을 사용하면서도 비특권 사용자로 Docker Desktop을 사용할 수 있게 합니다.

!!! note "Note"

    `com.docker.service`는 모든 사용자용 설치 모드에서만 설치됩니다. WSL 2 또는 Docker VMM 백엔드에 의존하고 Hyper-V나 Windows 컨테이너를 지원하지 않는 사용자별 설치에서는 사용되지 않습니다.

특권 헬퍼 `com.docker.service`는 `SYSTEM` 권한으로 백그라운드에서 실행되는 Windows 서비스입니다. 명명된 파이프 `//./pipe/dockerBackendV2`에서 수신 대기합니다. 개발자가 Docker Desktop 애플리케이션을 실행하면 애플리케이션이 명명된 파이프에 연결하여 서비스에 명령을 보냅니다. 이 명명된 파이프는 보호되어 있으며 `docker-users` 그룹에 속한 사용자만 접근할 수 있습니다.

이 서비스는 다음 기능을 수행합니다.

- Win32 hosts 파일에 `kubernetes.docker.internal`이 정의되어 있는지 확인합니다. DNS 이름 `kubernetes.docker.internal`을 정의하면 Docker가 Kubernetes 컨텍스트를 컨테이너와 공유할 수 있습니다.
- Win32 hosts 파일에 `host.docker.internal`과 `gateway.docker.internal`이 정의되어 있는지 확인합니다. 이 이름들은 호스트 로컬 IP 주소를 가리키며, 애플리케이션이 호스트 자체 또는 컨테이너에서 같은 이름을 사용하여 호스트 IP를 해석할 수 있게 합니다.
- Hyper-V VM `"DockerDesktopVM"`을 만들고 시작, 중지, 삭제 등 수명 주기를 관리합니다. VM 이름은 서비스 코드에 하드 코딩되어 있으므로 이 서비스를 사용하여 다른 VM을 만들거나 조작할 수 없습니다.
- VHDX 파일이나 폴더를 이동합니다.
- Windows Docker Engine을 시작 및 중지하고 실행 중인지 조회합니다.
- 모든 Windows 컨테이너 데이터 파일을 삭제합니다.
- Hyper-V가 활성화되어 있는지 확인합니다.
- 부트로더가 Hyper-V를 활성화하는지 확인합니다.
- 필요한 Windows 기능이 설치되고 활성화되어 있는지 확인합니다.
- 상태 확인을 수행하고 서비스 자체의 버전을 가져옵니다.
- 개발자에게 읽기 전용인 Registry Access Management 정책을 안전하게 캐시합니다. (버전 4.88.0 이하에 적용됩니다)

서비스 시작 모드는 어떤 컨테이너 엔진을 선택했는지, 그리고 WSL의 경우 Win32 hosts 파일에서 `host.docker.internal`과 `gateway.docker.internal`을 유지 관리하는 데 서비스가 필요한지에 따라 달라집니다. 이는 설정 페이지의 `Use the WSL 2 based engine` 아래에 있는 설정으로 제어됩니다. 이 설정을 지정하면 WSL 엔진은 Hyper-V와 똑같이 동작합니다. 따라서 다음과 같습니다.

- Windows 컨테이너 또는 Hyper-v Linux 컨테이너의 경우, 서비스는 시스템이 부팅될 때 시작되며 Docker Desktop이 실행 중이 아닐 때도 항상 실행됩니다. 이는 관리자 권한 없이 Docker Desktop을 실행할 수 있도록 하는 데 필요합니다.
- WSL2 Linux 컨테이너의 경우, 서비스가 필요하지 않으므로 시스템이 부팅될 때 자동으로 실행되지 않습니다. Windows 컨테이너 또는 Hyper-V Linux 컨테이너로 전환하거나 Win32 hosts 파일에서 `host.docker.internal`과 `gateway.docker.internal`을 유지 관리하도록 선택하면, 서비스를 시작하는 특권 작업을 수락할지 묻는 UAC 프롬프트가 나타납니다. 수락하면 서비스가 시작되고 다음 Windows 부팅 시 자동으로 시작되도록 설정됩니다.

## Linux VM 안에서 root로 실행되는 컨테이너

Linux Docker 데몬과 컨테이너는 Docker가 관리하는 최소한의 특수 목적 Linux VM에서 실행됩니다. 이 VM은 불변이므로 확장하거나 설치된 소프트웨어를 변경할 수 없습니다. 따라서 컨테이너는 기본적으로 `root`로 실행되지만, 이것이 VM을 변경할 수 있게 하거나 Windows 호스트 머신에 대한 `Administrator` 접근 권한을 부여하지는 않습니다. Linux VM은 보안 경계 역할을 하며 호스트에서 접근할 수 있는 리소스를 제한합니다. 파일 공유는 사용자 공간에 구현된 파일 서버를 사용하며, 호스트에서 Docker 컨테이너로 바인드 마운트된 모든 디렉터리는 원래 권한을 그대로 유지합니다. 컨테이너는 명시적으로 공유된 파일 외에는 어떤 호스트 파일에도 접근할 수 없습니다.

## Enhanced Container Isolation

또한 Docker Desktop은 Business 고객만 사용할 수 있는 [Enhanced Container Isolation 모드](../../enterprise/hardened-desktop/enhanced-container-isolation/index.md)(ECI)를 지원하며, 이는 개발자 워크플로에 영향을 주지 않으면서 컨테이너의 보안을 한층 강화합니다.

ECI는 모든 컨테이너를 Linux 사용자 네임스페이스 안에서 자동으로 실행하므로, 컨테이너의 root가 Docker Desktop VM 안의 비특권 사용자로 매핑됩니다. ECI는 이 기법과 기타 고급 기법을 사용하여 Docker Desktop Linux VM 내 컨테이너의 보안을 한층 강화하고, VM 안에서 실행 중인 Docker 데몬과 다른 서비스로부터 컨테이너를 더욱 격리합니다.

## Windows 컨테이너

!!! warning "Warning"

    Windows 컨테이너를 활성화하면 보안에 중요한 영향이 있습니다.

!!! note "Note"

    Windows 컨테이너는 모든 사용자용 설치 모드에서만 지원됩니다. Docker Desktop을 사용자별로 설치한 경우에는 사용할 수 없습니다. [설치 모드](windows-install.md#installation-modes)를 참고하세요.

VM에서 실행되는 Linux Docker Engine 및 컨테이너와 달리, Windows 컨테이너는 운영 체제 기능을 사용하여 구현되며 Windows 호스트에서 직접 실행됩니다. 설치 중에 Windows 컨테이너를 활성화하면 컨테이너 내부 관리에 사용되는 `ContainerAdministrator` 사용자가 호스트 머신의 로컬 관리자가 됩니다. 설치 중에 Windows 컨테이너를 활성화하면 `docker-users` 그룹의 멤버가 호스트의 관리자로 권한을 상승시킬 수 있습니다. 개발자가 Windows 컨테이너를 실행하는 것을 원하지 않는 조직은 `--no-windows-containers` 설치 프로그램 플래그로 그 사용을 비활성화할 수 있습니다.

## 네트워킹

네트워크 연결을 위해 Docker Desktop은 사용자 공간 프로세스(`vpnkit`)를 사용하며, 이 프로세스는 자신을 실행한 사용자로부터 방화벽 규칙, VPN, HTTP 프록시 속성 등의 제약을 상속합니다.
