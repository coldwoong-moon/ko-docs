<!-- 원문: https://docs.docker.com/desktop/settings-and-maintenance/settings/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Desktop 설정 변경하기

Docker Desktop의 설정으로 Docker Desktop의 동작을 사용자 지정하고 성능과 리소스 사용을 최적화하세요.

**Settings**를 열려면 다음 중 하나를 수행합니다.

- Docker 메뉴를 선택한 다음 **Settings**를 선택합니다.
- 버전 4.103 이상에서 사용할 수 있는 새 UI에서는 Docker Desktop Dashboard의 왼쪽 사이드바에서 **Settings**를 선택합니다.
- 클래식 UI에서는 Docker Desktop Dashboard의 오른쪽 상단 모서리에 있는 **Settings** 아이콘을 선택합니다.

`settings-store.json` 파일은 다음 위치에서도 찾을 수 있습니다.

- Mac: `~/Library/Group\ Containers/group.com.docker/settings-store.json`
- Windows: `C:\Users\[USERNAME]\AppData\Roaming\Docker\settings-store.json`
- Linux: `~/.docker/desktop/settings-store.json`

조직 수준에서 설정을 강제하는 방법에 대한 정보는 [Settings Management](../enterprise/hardened-desktop/settings-management/settings-reference.md)를 참고하세요.

## 일반

Docker Desktop의 시작 동작, UI 모양, 터미널 환경설정, 기능 기본값을 구성합니다.

| 설정                                                              | 설명                                                                       | 기본값             | 플랫폼       | 참고                                  |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------ | ------------ | ------------------------------------- |
| **Classic UI**                                          | 작업할 UI 버전을 선택할 수 있습니다. | 새 UI 표시 | 모두 | 버전 4.103 이상에서 사용할 수 있습니다. |
| **Start Docker Desktop when you sign in to your computer**        | 머신에 로그인할 때 Docker Desktop을 자동으로 시작합니다.        | 비활성화           | 모두          | 자주 사용하는 사용자에게 권장합니다.        |
| **Open Docker Dashboard when Docker Desktop starts**              | Docker Desktop을 시작할 때 대시보드를 자동으로 엽니다.              | 비활성화           | 모두          |                                       |
| **Dashboard theme**                               | Docker Desktop에 **Light** 또는 **Dark** 테마를 적용합니다. | **Use system settings**. | 모두 |                                   |
| **Configure shell completions**                                  | 터미널에서 `<Tab>`을 누를 때 명령, 플래그, Docker 객체의 단어 자동 완성이 가능하도록 셸 구성을 편집합니다. 자세한 내용은 [자동 완성](../../engine/cli/completion.md)을 참고하세요. | 비활성화 | 모두 | |
| **Choose container terminal** | 컨테이너 터미널을 선택할 때 열리는 터미널을 설정합니다. 통합 터미널을 사용하면 Dashboard에서 실행 중인 컨테이너에 명령을 실행할 수 있습니다. 자세한 내용은 [컨테이너 살펴보기](../use-desktop/container.md)를 참고하세요. | 통합 터미널 | 모두 | |
| **Enable integrated terminal**.                                       | Docker Desktop에서 직접 호스트 머신과 상호 작용하고 명령을 실행합니다.  | 비활성화 | 모두 | |
| **Enable Docker Debug by default**                                | 통합 터미널을 열 때 기본적으로 Docker Debug를 사용합니다. 자세한 내용은 [컨테이너 살펴보기](../use-desktop/container.md#integrated-terminal)를 참고하세요.   | 비활성화 | 모두 | |
| **Include VM in Time Machine backups**                            | Docker Desktop 가상 머신을 백업합니다. | 비활성화 | Mac | |
| **Use containerd for pulling and storing images**     | 클래식 이미지 스토어 대신 containerd 이미지 스토어를 사용합니다. 자세한 내용은 [containerd 이미지 스토어](../features/containerd.md)를 참고하세요.| 활성화  | 모두   |           |
| **Expose daemon on tcp://localhost:2375 without TLS** | 레거시 클라이언트가 Docker 데몬에 연결할 수 있게 합니다. TLS 없이 데몬을 노출하면 원격 코드 실행 공격으로 이어질 수 있으므로 주의해서 사용하세요. | 비활성화                  | Windows(Hyper-V 백엔드만) | |
| **Use the WSL 2 based engine** | WSL 2는 Hyper-V 백엔드보다 더 나은 성능을 제공합니다. 자세한 내용은 [Docker Desktop WSL 2 백엔드](../features/wsl/index.md)를 참고하세요. | 비활성화 | Windows | |
| **Add \*.docker.internal to host file**                | 내부 DNS 항목을 추가합니다.                                  | 활성화                   | Windows                        | Docker 내부 도메인을 해석하는 데 도움이 됩니다. |
| **Choose Virtual Machine Manager (VMM)**              | Docker Desktop Linux VM을 만들고 관리할 VMM을 선택합니다. 자세한 내용은 [Virtual Machine Manager](../features/vmm/index.md)를 참고하세요. | | Mac, Windows, Linux(버전 4.98 이상) | 최적화된 컨테이너 성능을 위해 **Docker VMM**을 선택하세요. |
| **Choose file sharing implementation for your containers**(Apple Virtualization framework VMM에서 사용 가능) | 파일 공유에 **VirtioFS** 또는 **gRPC FUSE** 중 무엇을 사용할지 선택합니다. | **VirtioFS** | Mac | 빠른 파일 공유를 위해 VirtioFS를 사용하세요. VirtioFS는 파일 시스템 작업을 완료하는 데 걸리는 시간을 [최대 98%](https://github.com/docker/roadmap/issues/7#issuecomment-1044452206) 줄였습니다. Docker VMM이 지원하는 유일한 파일 공유 구현입니다. |
|**Use Rosetta for x86_64/amd64 emulation on Apple Silicon**(Apple Virtualization framework VMM에서 사용 가능) | Apple Silicon에서 x86/AMD64 바이너리 에뮬레이션을 가속합니다. | 비활성화 | Mac | |
| **Send usage statistics** | 애플리케이션을 개선하고 문제를 해결하기 위해 진단, 충돌 보고서, 사용 데이터를 Docker에 보냅니다. Docker가 주기적으로 추가 정보를 요청할 수 있습니다. | 활성화 | 모두 | |
| **Use Enhanced Container Isolation** | 컨테이너가 Linux VM을 침해하지 못하게 합니다. 자세한 내용은 [Enhanced Container Isolation](../enterprise/hardened-desktop/enhanced-container-isolation/index.md)을 참고하세요. | 비활성화 | 모두 | 로그인되어 있고 Docker Business 구독이 있어야 합니다. |
| **Show CLI hints**                                   | 터미널에 유용한 CLI 제안을 표시합니다.               | 활성화                  | 모두        | 기능을 발견하기 쉬워집니다.              |
| **Enable Docker Scout image analysis**                | 이미지를 검사할 때 Docker Scout로 이미지를 분석하는 **Start analysis** 버튼을 표시합니다.         | 활성화                   | 모두   | |
| **Enable background SBOM indexing** | 빌드하거나 풀한 이미지를 자동으로 분석합니다. | 비활성화 | 모두 | |
| **Automatically check configuration** | 다른 애플리케이션이 예상치 못하게 구성을 변경하지 않았는지 정기적으로 확인합니다. 변경 사항이 발견되면 알림을 표시하며, 알림에서 직접 구성을 복원할 수 있는 옵션을 제공합니다. 자세한 내용은 [FAQ](../troubleshoot-and-support/faqs/macfaqs.md#why-do-i-keep-getting-a-notification-telling-me-an-application-has-changed-my-desktop-configurations)를 참고하세요. | 활성화 | Mac | Docker Desktop은 설치 중에 구성된 설정이 Orbstack과 같은 외부 앱에 의해 변경되었는지 확인합니다. Docker Desktop은 `/usr/local/bin`에 대한 Docker 바이너리의 심볼릭 링크와 기본 Docker 소켓의 심볼릭 링크를 확인합니다. 또한 Docker Desktop은 시작 시 컨텍스트가 `desktop-linux`로 전환되도록 합니다. |

## VM 리소스

Docker Desktop이 사용할 수 있는 CPU, 메모리, 디스크, 파일 공유, 프록시, 네트워크 리소스를 제어합니다.

### 고급

| 설정                | 설명                                      | 플랫폼   | 참고                                  |
| ------------------- | ----------------------------------------- | -------- | ------------------------------------- |
| **CPU limit** | Docker Desktop이 사용할 최대 CPU 수를 지정합니다. | Mac, Linux, Windows Hyper-V | |
| **Memory limit** | Docker VM에 할당되는 RAM | Mac, Linux, Windows Hyper-V | 기본값은 호스트 메모리의 50%입니다. |
| **Swap** | 필요에 따라 스왑 파일 크기를 구성합니다. | Mac, Linux, Windows Hyper-V | 기본값은 1 GB입니다. |
| **Disk usage limit** | 엔진이 사용할 수 있는 최대 디스크 공간을 지정합니다. | Mac, Linux, Windows Hyper-V | |
|  **Disk image location** | 컨테이너와 이미지가 저장되는 Linux 볼륨의 위치를 지정합니다. **Advanced** 섹션에서 Docker Linux VM이 사용할 수 있는 리소스를 제한할 수 있습니다. | Mac, Linux, Windows Hyper-V | 디스크 이미지를 다른 위치로 이동할 수도 있습니다. 이미 디스크 이미지가 있는 위치로 이동하려고 하면 기존 이미지를 사용할지 아니면 교체할지 묻습니다. |
| **Resource saver** | Docker Desktop이 유휴 상태일 때 Linux VM을 자동으로 꺼서 호스트의 CPU 및 메모리 사용률을 크게 줄이는 [리소스 절약 모드](../use-desktop/resource-saver.md)를 활성화하거나 비활성화합니다. | Mac, Linux, Windows Hyper-V | 컨테이너가 실행되면 자동으로 다시 시작합니다. 다시 시작하는 데 3-10초가 걸릴 수 있습니다. |

WSL 2 모드에서는 [WSL 2 유틸리티 VM](https://docs.microsoft.com/en-us/windows/wsl/wsl-config#configure-global-options-with-wslconfig)에서 메모리, CPU, 스왑 제한을 구성하세요.

!!! tip "Tip"

    Docker Desktop이 느려지기 시작한다고 느끼거나 다중 컨테이너 워크로드를 실행하고 있다면 메모리와 디스크 이미지 공간 할당을 늘리세요.

### 파일 공유

파일 공유를 사용하면 머신의 로컬 디렉터리를 Linux 컨테이너와 공유할 수 있습니다. 이는 호스트의 IDE에서 소스 코드를 편집하면서 컨테이너에서 코드를 실행하고 테스트할 때 특히 유용합니다.

| 설정                | 설명                                      | 플랫폼   | 참고                                  |
| ------------------- | ----------------------------------------- | -------- | ------------------------------------- |
| **Synchronized file shares** | 동기화된 파일 시스템 캐시를 사용하여 바인드 마운트 성능을 향상시키는 빠르고 유연한 호스트-VM 간 파일 공유입니다. 자세한 내용은 [동기화된 파일 공유](../features/synchronized-file-sharing.md)를 참고하세요. | Mac, Linux, Windows Hyper-V | Pro, Team, Business 구독에서 사용할 수 있습니다. |
| **Virtual file shares** | 로컬 디렉터리를 Linux 컨테이너와 공유합니다. 기본적으로 `/Users`, `/Volumes`, `/private`, `/tmp`, `/var/folders` 디렉터리가 공유됩니다. 프로젝트가 이 디렉터리 밖에 있다면 목록에 추가해야 합니다. 그렇지 않으면 런타임에 `Mounts denied` 또는 `cannot start service` 오류가 발생할 수 있습니다. | Mac, Linux, Windows Hyper-V | |

- 컨테이너에 필요한 디렉터리만 공유하세요. 호스트의 파일이 변경될 때마다 Linux VM에
    알려야 하므로 파일 공유에는 오버헤드가 따릅니다. 너무 많은 파일을 공유하면 CPU 부하가
    높아지고 파일 시스템 성능이
    느려질 수 있습니다.
- 공유 폴더는 애플리케이션 코드를 컨테이너에서 실행하면서 호스트에서 편집할 수 있도록
    설계되었습니다. 캐시 디렉터리나 데이터베이스처럼 코드가 아닌 항목은
    [데이터 볼륨](../../engine/storage/volumes.md)(명명된 볼륨)이나
    [데이터 컨테이너](../../engine/storage/volumes.md)를 사용하여 Linux VM에 저장하면
    성능이 훨씬 좋습니다.
- 홈 디렉터리 전체를 컨테이너에 공유하면 Mac에서 미리 알림이나 다운로드와 같은 홈
    디렉터리의 개인 영역에 대한 접근 권한을 Docker에 부여할지 묻는 메시지가 표시될 수
    있습니다.
- 기본적으로 Mac 파일 시스템은 대소문자를 구분하지 않지만 Linux는 구분합니다.
    Linux에서는 `test`와 `Test`라는 두 개의 별도 파일을 만들 수 있지만,
    Mac에서는 이 파일 이름들이 실제로 같은 기본 파일을
    가리킵니다. 이로 인해 앱이 개발자의 머신(파일 내용이 공유되는 곳)에서는
    올바르게 작동하지만 프로덕션의 Linux(파일 내용이 서로 다른 곳)에서 실행하면
    실패하는 문제가 발생할 수 있습니다. 이를 방지하기 위해 Docker Desktop은
    모든 공유 파일에 원래의 대소문자로 접근할 것을 요구합니다. 따라서
    `test`라는 파일을 만들었다면 `test`로 열어야 합니다. `Test`를
    열려고 하면 "No such file or directory" 오류로 실패합니다. 마찬가지로
    `test`라는 파일을 만든 후에는 `Test`라는 두 번째 파일을 만들려는 시도가
    실패합니다.

자세한 내용은 [`/Users` 밖의 프로젝트 디렉터리를 볼륨 마운트하려면 파일 공유가 필요함](../troubleshoot-and-support/troubleshoot/topics.md)을 참고하세요.

### 프록시

Docker Desktop은 HTTP/HTTPS 및 SOCKS5 프록시를 지원합니다. SOCKS5를 사용하려면 Business 구독이 필요합니다.

개발자가 실수로 프록시 설정을 변경하지 못하게 하려면 [Settings Management](../enterprise/hardened-desktop/settings-management/index.md#what-features-can-i-configure-with-settings-management)를 참고하세요.

#### Docker Desktop 프록시

Docker 로그인, Desktop 애플리케이션, CLI, 확장 프로그램 등 Docker Desktop의 호스트 수준 트래픽에 사용됩니다. [Containers 프록시](#containers-proxy)가 구성되지 않은 경우에만 `docker image pull`의 대체 수단으로 작동합니다.

| 프록시 모드 | 설명 |
|------------|-------------|
| **System proxy** | 호스트에 구성된 프록시(정적 또는 프록시 자동 구성(PAC, Proxy Auto-Configuration))를 사용합니다. Docker Desktop이 이를 자동으로 읽습니다. |
| **No proxy** | 프록시 없이 직접 연결합니다. |
| **Manual configuration** | **Web Server (HTTP)** 및 **Secure Web Server (HTTPS)** URL을 수동으로 입력합니다. `http://proxy:port` 또는 `https://proxy:port` 형식을 사용합니다. 프록시를 우회할 호스트와 도메인도 지정할 수 있습니다. 예: `registry-1.docker.com,*.docker.com,10.0.0.0/8`. |

Docker Desktop은 호스트에 정적으로 구성된 프록시나 PAC URL을 읽습니다. 예를 들면 수동 프록시 설정, 정적 PAC 파일 URL, GPO로 관리되는 재정의 등입니다. WPAD(Web Proxy Auto-Discovery Protocol) 자동 검색은 Windows와 Mac 모두에서 테스트되지 않았으며 공식적으로 지원되지 않습니다. 프록시를 WPAD(DHCP 옵션 252 또는 `wpad.<domain>` DNS 규칙)를 통해서만 검색할 수 있다면 대신 정적 PAC URL이나 프록시 주소를 구성하세요.

!!! note "Note"

    웹 서버에 호스팅된 PAC 파일을 사용한다면 `.pac` 확장자에 대한 MIME 유형 `application/x-ns-proxy-autoconfig`를 추가하세요. 이 설정이 없으면 PAC 파일이 올바르게 파싱되지 않을 수 있습니다. [Hardened Docker Desktop](../enterprise/hardened-desktop/air-gapped-containers.md#proxy-auto-configuration-files)을 참고하세요.

#### Containers 프록시

`docker image pull`(항상 적용됨. 모든 `docker pull` 및 Compose 풀 작업이 이 프록시를 거침)과, 에어갭 컨테이너 강제 적용이 구성된 경우 실행 중인 컨테이너의 아웃바운드 트래픽에 사용됩니다. 여기에 PAC 파일을 구성했다면 Docker 레지스트리 엔드포인트에 적절한 프록시 서버를 반환하는지 확인하세요. 그렇지 않으면 이미지 풀이 실패합니다.

| 프록시 모드 | 설명 |
|------------|-------------|
| **Same as host proxy** | Docker Desktop 프록시와 같은 프록시 구성을 사용합니다. |
| **System proxy** | 호스트에 구성된 프록시를 사용합니다. |
| **No proxy** | 프록시 없이 직접 연결합니다. |
| **Manual configuration** | **Web Server (HTTP)** 및 **Secure Web Server (HTTPS)** URL을 수동으로 입력합니다. `http://proxy:port` 또는 `https://proxy:port` 형식을 사용합니다. 프록시를 우회할 호스트와 도메인도 지정할 수 있습니다. 예: `registry-1.docker.com,*.docker.com,10.0.0.0/8`. |

!!! note "Note"

    이미지 스캔에 사용되는 HTTPS 프록시는 `HTTPS_PROXY` 환경 변수를 사용하여 구성합니다.

#### Windows Docker 데몬 프록시

Windows 컨테이너를 실행할 때 **Use proxy for Windows Docker daemon**을 활성화하면 Windows Docker 데몬이 Docker Desktop의 내부 프록시에 연결할 수 있습니다. 이렇게 하면 Windows 컨테이너가 구성된 Docker Desktop 프록시를 사용할 수 있으며, Windows 이미지 작업에 [Registry Access Management](../enterprise/hardened-desktop/registry-access-management.md) 제한을 적용하려면 이 설정이 필요합니다. 관리자는 [**Override Windows "dockerd" port**](../enterprise/hardened-desktop/settings-management/settings-reference.md#override-windows-dockerd-port)로 같은 동작을 관리할 수 있습니다.

#### 프록시 인증

| 방법 |  동작 | 참고 |
|--------|-----------| ----- |
| **Basic** | Docker Desktop이 자격 증명을 요청하고 OS 자격 증명 저장소에 캐시합니다. | 전송 중인 비밀번호를 보호하려면 `https://` 프록시 URL을 사용하세요. TLS 1.3을 지원합니다. |
| **Kerberos / NTLM** |  인증을 중앙에서 처리하므로 개발자에게 자격 증명을 요청하지 않아 계정 잠금 위험이 줄어듭니다. 프록시가 407 응답에서 여러 스킴을 반환하면 Docker Desktop은 기본적으로 Basic을 사용합니다. | Business 구독이 필요합니다. Kerberos 또는 NTLM 프록시 인증을 활성화하려면 명령줄을 통한 설치 중에 `--proxy-enable-kerberosntlm` 설치 프로그램 플래그를 전달하고, 프록시 서버가 Kerberos 또는 NTLM 인증용으로 올바르게 구성되어 있는지 확인해야 합니다. |

### 네트워크

!!! note "Note"

    Windows에서는 Windows가 네트워킹을 관리하므로 Windows 컨테이너 모드에서 **Network** 탭을 사용할 수 없습니다.

| 설정 | 설명 | 플랫폼 |
|---------|-------------|----------|
| **Docker subnet** | 환경의 IP와 충돌하지 않도록 사용자 지정 서브넷을 설정합니다. Docker Desktop은 DNS 서버와 HTTP 프록시를 포함한 내부 서비스에 사설 IPv4 네트워크를 사용합니다. 기본값: `192.168.65.0/24`. | 모두 |
| **Use kernel networking for UDP** | UDP 트래픽에 더 효율적인 커널 네트워킹 경로를 사용합니다. VPN 소프트웨어와 호환되지 않을 수 있습니다. | Mac |
| **Enable host networking** | `--net=host`로 시작한 컨테이너가 `localhost`를 사용하여 호스트의 TCP 및 UDP 서비스에 연결할 수 있게 합니다. 또한 호스트 소프트웨어가 `localhost`를 사용하여 컨테이너의 TCP 및 UDP 서비스에 연결할 수 있게 합니다. | Mac |

Windows와 Mac에서는 기본 네트워킹 모드와 DNS 해석 동작도 설정할 수 있습니다. 자세한 내용은 [네트워킹](../features/networking/networking-how-tos.md#network-how-tos-for-mac-and-windows)을 참고하세요.

### WSL 통합(Windows 전용)

| 설정                | 설명                                      | 참고                                |
| ------------------- | ----------------------------------------- | ------------------------------------- |
| WSL 배포판 통합| Docker WSL 통합을 활성화할 WSL 2 배포판을 선택합니다. | 기본적으로 기본 WSL 배포판에서 통합이 활성화됩니다. 기본 배포판을 변경하려면 `wsl --set-default <distribution name>`을 실행하세요. |

WSL 2를 사용하도록 Docker Desktop을 구성하는 방법에 대한 자세한 내용은 [Docker Desktop WSL 2 백엔드](../features/wsl/index.md)를 참고하세요.

## AI 기능

AI 기능 섹션에서 다음에 대한 설정을 구성할 수 있습니다.

- [Gordon](../../ai/gordon/index.md). Docker 워크플로에 대해 직접 작업을 수행하는 AI 기반 어시스턴트입니다.
- [Docker Model Runner](../../ai/model-runner/index.md). Docker를 사용하여 AI 모델을 쉽게 관리하고, 실행하고, 배포할 수 있게 해 줍니다. Docker Model Runner 보기는 클래식 UI에서만 표시됩니다.

## 베타 기능

베타 기능을 통해 향후 제품 기능에 미리 접근할 수 있습니다.
이러한 기능은 테스트와 피드백만을 위한 것으로, 예고 없이 릴리스 간에 변경되거나 향후 릴리스에서 완전히 제거될 수 있습니다. 베타 기능을 프로덕션 환경에서 사용해서는 안 됩니다.
Docker는 베타 기능에 대한 지원을 제공하지 않습니다.

**Beta features** 섹션에서 [Developer Preview 프로그램](https://www.docker.com/community/get-involved/developer-preview/)에 가입할 수도 있습니다.

Docker CLI의 현재 실험적 기능 목록은 [Docker CLI 실험적 기능](https://github.com/docker/cli/blob/master/experimental/README.md)을 참고하세요.

## 빌더

Docker Desktop 설정의 **Builders** 섹션을 사용하여 빌더를 검사하고 관리합니다.

### 검사

빌더를 검사하려면 검사하려는 빌더를 찾아 확장 아이콘을 선택합니다. 활성 상태인 빌더만 검사할 수 있습니다.

활성 빌더를 검사하면 다음이 표시됩니다.

- BuildKit 버전
- 상태
- 드라이버 유형
- 지원되는 기능과 플랫폼
- 디스크 사용량
- 엔드포인트 주소

### 다른 빌더 선택하기

**Selected builder** 섹션에는 선택된 빌더가 표시됩니다.
다른 빌더를 선택하려면 다음과 같이 합니다.

1. **Available builders** 아래에서 사용하려는 빌더를 찾습니다.
2. 빌더 이름 옆의 드롭다운 메뉴를 엽니다.
3. **Use**를 선택하여 이 빌더로 전환합니다.

이제 빌드 명령이 기본적으로 선택된 빌더를 사용합니다.

### 빌더 만들기

빌더를 만들려면 Docker CLI를 사용합니다. [새 빌더 만들기](../../build/builders/manage.md#create-a-new-builder)를 참고하세요.

### 빌더 제거하기

다음의 경우 빌더를 제거할 수 있습니다.

- 빌더가 [선택된 빌더](../../build/builders/index.md#selected-builder)가 아닌 경우
- 빌더가 [Docker 컨텍스트와 연결](../../build/builders/index.md#default-builder)되어 있지 않은 경우

    Docker 컨텍스트와 연결된 빌더를 제거하려면 `docker context rm` 명령을 사용하여 컨텍스트를 제거하세요.

빌더를 제거하려면 다음과 같이 합니다.

1. **Available builders** 아래에서 제거하려는 빌더를 찾습니다.
2. 드롭다운 메뉴를 엽니다.
3. **Remove**를 선택하여 이 빌더를 제거합니다.

빌더가 `docker-container` 또는 `kubernetes` 드라이버를 사용하는 경우 빌더와 함께 빌드 캐시도 제거됩니다.

### 빌더 중지 및 시작하기

[`docker-container` 드라이버](../../build/builders/drivers/docker-container.md)를 사용하는 빌더는 컨테이너에서 BuildKit 데몬을 실행합니다.
드롭다운 메뉴를 사용하여 BuildKit 컨테이너를 시작하고 중지할 수 있습니다.

컨테이너가 중지되어 있으면 빌드를 실행할 때 자동으로 시작됩니다.

`docker-container` 드라이버를 사용하는 빌더만 시작하고 중지할 수 있습니다.

## Docker Engine

JSON 구성 파일을 사용하여 Docker 데몬을 구성합니다.

파일은 `$HOME/.docker/daemon.json`에 있습니다. Docker Desktop Dashboard에서 직접 편집하거나 텍스트 편집기에서 편집하세요.

가능한 구성 옵션의 전체 목록은 [dockerd 명령 레퍼런스](../../reference/cli/dockerd.md)를 참고하세요.

## 확장

!!! note "Note"

    Docker Extensions는 클래식 UI의 사이드바에서만 표시됩니다.

Docker Extensions를 활성화하고 설치 및 실행할 수 있는 확장을 제어합니다.

| 설정                | 설명                                      |
| ------------------- | ----------------------------------------- |
| **Enable Docker Extensions** | Docker Extensions를 켜거나 끕니다. 기본적으로 꺼져 있습니다. |
| **Allow only extensions distributed through the Docker Marketplace** | 확장을 Marketplace에서 승인된 출처로만 제한합니다. |
| **Show Docker Extensions system containers** | Docker Extensions가 사용하는 컨테이너를 표시합니다. |

Docker 확장에 대한 자세한 내용은 [Docker Extensions](../../extensions/index.md)를 참고하세요.

## Docker Offload

[Docker Offload v1](../../offload/v1/index.md)을 활성화하고 클라우드 기반 워크로드의 유휴 타임아웃과 GPU 지원을 구성합니다.

| 설정                | 설명                                      | 참고                                  |
| ------------------- | ----------------------------------------- | ------------------------------------- |
| **Enable Docker Offload** | [Docker Offload v1](../../offload/v1/index.md)을 사용하여 클라우드에서 컨테이너를 실행합니다.  | 로그인과 Offload 구독이 필요합니다. |
| **Idle timeout** | 활동이 없는 시점부터 Docker Offload가 유휴 모드로 들어갈 때까지의 시간을 설정합니다. 유휴 타임아웃에 대한 자세한 내용은 [세션 관리와 유휴 상태](../../offload/v1/core-concepts.md#session-management-and-idle-state)를 참고하세요. | |
| **Enable GPU support** | 워크로드가 사용 가능한 경우 클라우드 GPU를 사용할 수 있게 합니다. | |

## Kubernetes

!!! note "Note"

    Windows에서는 Windows 컨테이너 모드에서 **Kubernetes** 섹션을 사용할 수 없습니다.

컨테이너 배포를 테스트하기 위한 내장 독립형 Kubernetes 클러스터를 활성화하고 구성합니다.

| 설정                | 설명                                      |
| ------------------- | ----------------------------------------- |
| **Enable Kubernetes** | 배포를 테스트하기 위해 독립형 Kubernetes 서버를 Docker 컨테이너로 설치하고 실행합니다. |
| **Cluster provisioning method** | Docker Desktop이 버전을 정하는 단일 노드 클러스터인 **Kubeadm** 또는 버전과 노드 수를 설정할 수 있는 다중 노드 클러스터인 **Kind** 중에서 선택합니다. |
| **Show system containers (advanced)** | Docker 명령을 사용할 때 내부 컨테이너를 표시합니다. |
| **Reset Kubernetes cluster** | 모든 스택과 Kubernetes 리소스를 삭제합니다. |

Docker Desktop에서 Kubernetes 통합을 사용하는 방법에 대한 자세한 내용은 [Kubernetes 보기 살펴보기](../use-desktop/kubernetes.md)를 참고하세요.

## 고급(Mac 전용)

CLI 도구 설치 경로와 특권 시스템 권한을 다시 구성합니다. Docker Desktop 버전 4.88.0 이하에서는 설치 중에 이를 설정할 수 있습니다.

| 설정                | 설명                                      | 참고                                |
| ------------------- | ----------------------------------------- | ------------------------------------- |
| CLI 도구 설치: **System** | Docker CLI 도구를 `/usr/local/bin`에 설치합니다. | 버전 4.89.0 이상에서는 비밀번호가 필요합니다. |
| CLI 도구 설치: **User** | Docker CLI 도구를 `$HOME/.docker/bin`에 설치합니다. 버전 4.89.0 이상에서는 이것이 기본값입니다. | 버전 4.89.0 이상에서는 PATH에 자동으로 추가됩니다. |
| **Allow the default Docker socket to be used** | 일부 타사 클라이언트가 Docker Desktop과 통신하는 데 사용할 수 있는 `/var/run/docker.sock`을 만듭니다. 자세한 내용은 [macOS의 권한 요구 사항](../setup/install/mac-permission-requirements.md#installing-symlinks)을 참고하세요. | 비밀번호가 필요합니다. |
| **Allow privileged port mapping** | 1에서 1024 사이의 포트를 바인딩하는 특권 헬퍼 프로세스를 시작합니다. 자세한 내용은 [macOS의 권한 요구 사항](../setup/install/mac-permission-requirements.md#binding-privileged-ports)을 참고하세요. | 버전 4.88.0 이하에서 사용할 수 있습니다. 비밀번호가 필요합니다. |
| **Allow privileged port forwarding to external machines** | 특권 포트(1에서 1024)를 로컬 네트워크의 다른 머신에 노출할 수 있게 합니다. 끄면 특권 포트는 루프백 주소를 통해서만 도달할 수 있습니다. 자세한 내용은 [Mac의 권한 요구 사항](../setup/install/mac-permission-requirements.md#binding-privileged-ports)을 참고하세요. | 버전 4.97 이상에서 사용할 수 있습니다. 비밀번호가 필요하지 않습니다. |

## 알림

받으려는 Docker Desktop 알림 유형을 선택합니다.

| 알림 유형 | 기본값|
| ----------------- | ------ |
| 작업 및 프로세스의 상태 업데이트 | 활성화 |
| Docker의 권장 사항 | 활성화 |
| Docker 공지 | 활성화 |
| Docker 설문 조사 | 활성화 |
| 오류 알림 | 항상 활성화(변경할 수 없음) |
| 새 릴리스 | 항상 활성화(변경할 수 없음) |

알림은 Docker Desktop Dashboard의 오른쪽 하단에 잠시 나타났다가, Dashboard의 오른쪽 상단에서 접근할 수 있는 **Notifications** 서랍으로 이동합니다.

## 업데이트

Docker Desktop이 업데이트를 확인하고 다운로드하는 방법과 시기를 관리합니다.

| 설정                | 설명                                      | 기본값                              |
| ------------------- | ----------------------------------------- | ------------------------------------- |
| **Automatically check for updates** | Docker 메뉴와 Dashboard 바닥글에서 사용 가능한 업데이트를 알립니다. | 활성화 |
| **Always download updates** | 새 버전의 Docker Desktop을 백그라운드에서 자동으로 다운로드합니다. | 비활성화 |
