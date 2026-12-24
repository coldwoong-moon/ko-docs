<!-- 원문: https://docs.docker.com/desktop/features/networking/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Desktop의 네트워킹

이 페이지에서는 Docker Desktop이 컨테이너, VM, 호스트 사이에서 네트워크 트래픽과 파일 I/O를 어떻게 라우팅하는지, 그리고 이 동작이 방화벽과 엔드포인트 보호 도구에 어떻게 보이는지 설명합니다.

## 개요

Docker Desktop은 경량 Linux 가상 머신(VM) 안에서 Docker Engine을 실행합니다. 시스템 구성과 운영 체제에 따라 Docker Desktop은 서로 다른 백엔드 구성 요소를 사용하여 Docker VM과 호스트 사이의 네트워크 및 파일 작업을 라우팅합니다.

### 백엔드 구성 요소와 역할

백엔드는 다음과 같은 역할을 합니다.

- 네트워크 프록시: 호스트와 Linux VM 사이의 트래픽을 변환합니다.

    - Windows와 Mac에서는 `com.docker.backend` 프로세스가 이를 처리합니다.
    - Linux에서는 `qemu` 프로세스가 이 기능을 수행합니다.

- 파일 서버: 컨테이너에서 호스트 파일 시스템으로의 파일 접근을 처리합니다.

    - gRPC FUSE를 사용할 때는 백엔드가 파일 공유를 수행합니다.
    - `virtiofs` 또는 `krun`을 사용할 때는 백엔드 프로세스가 아니라 해당 데몬이 파일 접근을 처리합니다.

- 컨트롤 플레인: Docker API 호출, 포트 포워딩, 프록시 구성을 관리합니다.

다음 표는 일반적인 설정을 더 자세히 요약한 것입니다.

| 플랫폼          | 설정                                  | 네트워킹 처리 주체       | 파일 공유 처리 주체                    | 참고                                                       |
| --------------- | ------------------------------------- | ------------------------ | -------------------------------------- | ---------------------------------------------------------- |
| Windows         | Hyper-V                               | `com.docker.backend.exe` | `com.docker.backend.exe`               | EDR/방화벽 도구에 완전히 보이는 가장 단순한 설정           |
| Windows (WSL 2) | WSL 2                                 | `com.docker.backend.exe` | WSL 2 커널(호스트에서 보이지 않음)     | WSL 2 통합이 필요할 때만 권장                              |
| Mac             | Virtualization framework + gRPC FUSE  | `com.docker.backend`     | `com.docker.backend`                   | 성능과 가시성을 위해 권장                                  |
| Mac             | Virtualization framework + `virtiofs` | `com.docker.backend`     | Apple의 Virtualization framework       | 성능은 더 높지만 호스트에서 파일 접근이 보이지 않음        |
| Mac             | DockerVMM + `virtiofs`                | `com.docker.backend`     | `krun`                                 |                                         |
| Linux           | 네이티브 Linux VM                     | `qemu`                   | `virtiofsd`                            | Linux에는 `com.docker.backend` 프로세스가 없음             |

## 컨테이너가 인터넷에 연결되는 방식

Docker Desktop의 각 Linux 컨테이너는 Docker가 관리하는 작은 가상 네트워크 안에서 실행되며, 모든 컨테이너는 Docker가 관리하는 네트워크에 연결되어 자체 내부 IP 주소를 받습니다. `docker network ls`, `docker network create`, `docker network inspect`로 이러한 네트워크를 확인하고 관리할 수 있습니다. 이 네트워크는 [`daemon.json`](../../../engine/daemon/index.md)으로 관리됩니다.

예를 들어 `apt-get update`나 `docker pull`처럼 컨테이너가 네트워크 요청을 시작하면 다음과 같이 진행됩니다.

- 컨테이너의 `eth0` 인터페이스가 VM 내부의 가상 브리지(`docker0`)에 연결됩니다.
- 컨테이너의 아웃바운드 트래픽은 가상 어댑터(일반적으로 `192.168.65.3`과 같은 내부 IP를 가짐)를 사용하여 네트워크 주소 변환(NAT, Network Address Translation)을 거쳐 전송됩니다. [Docker Desktop 설정](../../settings-and-maintenance/settings.md#network)에서 이를 확인하거나 변경할 수 있습니다.
- 트래픽은 기존의 가상 네트워크 인터페이스가 아니라 공유 메모리 채널을 통해 호스트 시스템으로 전달됩니다. 이 방식은 안정적인 통신을 보장하고 호스트 수준의 네트워크 어댑터나 방화벽 구성과의 충돌을 방지합니다.
- 호스트에서는 Docker Desktop의 백엔드 프로세스가 트래픽을 받아 다른 애플리케이션과 동일한 네트워킹 API를 사용하여 표준 TCP/IP 연결을 만듭니다.

컨테이너의 모든 아웃바운드 네트워크 트래픽은 `com.docker.backend` 프로세스에서 시작됩니다. 방화벽, VPN, 그리고 CrowdStrike 같은 보안 도구에는 트래픽이 VM이나 알 수 없는 출처가 아니라 이 프로세스에서 오는 것으로 보이므로, 방화벽과 엔드포인트 보안 소프트웨어는 `com.docker.backend`에 직접 규칙을 적용할 수 있습니다.

## 노출된 포트가 작동하는 방식

`-p` 또는 `--publish` 플래그를 사용하여 컨테이너 포트를 게시하면 Docker Desktop은 호스트 시스템이나 로컬 네트워크에서 해당 컨테이너 포트에 접근할 수 있게 합니다.

예를 들어 `docker run -p 80:80 nginx`의 경우 다음과 같습니다.

- Docker Desktop의 백엔드 프로세스가 지정된 호스트 포트, 이 경우 포트 `80`에서 수신 대기합니다.
- 웹 브라우저와 같은 애플리케이션이 해당 포트에 연결하면 Docker Desktop은 공유 메모리 채널을 통해 컨테이너가 실행 중인 Linux VM으로 연결을 전달합니다.
- VM 내부에서 연결은 컨테이너의 내부 IP 주소와 포트(예: `172.17.0.2:80`)로 라우팅됩니다.
- 컨테이너는 같은 경로로 응답하므로 다른 로컬 서비스와 똑같이 호스트에서 접근할 수 있습니다.

기본적으로 `docker run -p`는 모든 네트워크 인터페이스(`0.0.0.0`)에서 수신 대기하지만, `127.0.0.1`(`localhost`)과 같은 특정 주소나 특정 네트워크 어댑터로 제한할 수 있습니다. [Docker Desktop의 네트워크 설정](../../settings-and-maintenance/settings.md#network)에서 기본적으로 `localhost`에 바인딩하도록 이 동작을 변경할 수 있습니다.

호스트 방화벽은 `com.docker.backend`를 기준으로 필터링하여 인바운드 연결을 허용하거나 거부할 수 있습니다.

## 프록시와 함께 Docker Desktop 사용하기

Docker Desktop은 시스템의 기본 프록시 설정을 사용하거나 [Docker Desktop의 프록시 설정](../../settings-and-maintenance/settings.md#proxies)에서 구성한 사용자 지정 설정을 사용할 수 있습니다.

Docker Desktop은 두 개의 별도 프록시를 통해 트래픽을 라우팅합니다. Containers 프록시는 모든 `docker image pull` 작업을 관장하며, 에어갭 컨테이너 강제 적용이 활성화된 경우에는 실행 중인 컨테이너의 트래픽도 관장합니다. Docker Desktop 프록시는 Desktop 애플리케이션, Docker CLI, 확장 프로그램 등 호스트 수준의 트래픽을 관장하며, Containers 프록시가 명시적으로 구성되지 않은 경우에만 이미지 풀의 대체 수단으로 사용됩니다.

다음 사항에 유의하세요.

- 프록시는 시스템 또는 수동 프록시 구성을 따릅니다.
- Windows에서는 Basic, NTLM, Kerberos 인증이 지원됩니다.
- Mac에서는 NTLM/Kerberos가 기본적으로 지원되지 않습니다. 해결 방법으로 `localhost`에서 로컬 프록시를 실행하세요.
- CLI 플러그인과 Docker API를 직접 사용하는 기타 도구는 `HTTP_PROXY`, `HTTPS_PROXY`, `NO_PROXY` 환경 변수로 별도로 구성해야 합니다.

## 방화벽과 엔드포인트 가시성

모든 VM 네트워킹은 `com.docker.backend.exe`(Windows), `com.docker.backend`(Mac) 또는 `qemu`(Linux) 프로세스를 거치므로, VM이나 컨테이너의 네트워킹을 제한하려면 이 프로세스에 규칙을 적용하세요.

제어에는 Windows Defender Firewall이나 엔터프라이즈 엔드포인트 방화벽을 사용하세요. 이렇게 하면 Docker Engine을 수정하지 않고도 호스트 수준에서 트래픽을 검사하고 제한할 수 있습니다.

CrowdStrike와 유사한 도구는 백엔드 프로세스를 통과하는 모든 트래픽과 파일 접근을 관찰할 수 있습니다.

| 동작                                         | 호스트 EDR에 보이는가? | 이유                                   |
| -------------------------------------------- | -------------------- | -------------------------------------- |
| 컨테이너가 호스트 파일을 읽음                | 예                   | `com.docker.backend`가 접근을 처리함   |
| 컨테이너가 호스트 파일에 씀                  | 예                   | 같은 프로세스가 쓰기를 수행함          |
| 컨테이너가 자체 파일 시스템 레이어에 접근함  | 아니요               | VM 내부에만 존재함                     |
