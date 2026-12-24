<!-- 원문: https://docs.docker.com/desktop/previous-versions/archive-windows/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 이전 버전의 릴리스 노트

이 페이지에는 Docker Desktop for Windows 이전 버전의 릴리스 노트가 있습니다.

## 2018년 안정(Stable) 릴리스

### Docker Community Edition 18.06.1-ce-win73 2018년 8월 29일

* 업그레이드

    - [Docker 18.06.1-ce](https://github.com/docker/docker-ce/releases/tag/v18.06.1-ce)

* 버그 수정과 사소한 변경

    - Docker Desktop이 시작되지 못하게 하던 VM 활동 감지 버그를 수정했습니다. [docker/for-win#2404](https://github.com/docker/for-win/issues/2404)를 해결합니다.
    - Windows 서비스가 실행 중이 아닐 때의 감지 버그를 수정하고, 서비스를 다시 시작하도록 제안합니다.
    - 컨테이너 안에서 로컬 DNS가 이름을 확인하지 못하던 문제를 수정했습니다. [docker/for-win#2301](https://github.com/docker/for-win/issues/2301), [docker/for-win#2304](https://github.com/docker/for-win/issues/2304)를 해결합니다.
    - 공장 기본값으로 재설정한 뒤의 Kubernetes 상태 표시를 수정했습니다.
    - 일부 경우에 `host.docker.internal`이 확인되지 않던 버그를 수정했습니다. [docker/for-win#2402](https://github.com/docker/for-win/issues/2402)를 해결합니다.
    - 기본값인 32MB 대신 1MB vhdx 블록 크기를 사용합니다. [docker/for-win#244](https://github.com/docker/for-win/issues/244)를 참고하세요. [Hyper-V에서 Linux를 실행하기 위한 Microsoft 모범 사례](https://docs.microsoft.com/en-us/windows-server/virtualization/hyper-v/best-practices-for-running-linux-on-hyper-v)도 참고하세요.
    - Windows 서비스가 시작되지 않은 특정 경우의 진단을 수정했습니다.
    - 권한이 지나치게 열려 있던 문제를 피하도록 samba 기본 파일 권한을 변경했습니다. [docker/for-win#2170](https://github.com/docker/for-win/issues/2170)을 해결합니다.
    - RS5 insider에서 "Containers" 기능이 없다고 잘못 감지하여 기능을 설치하고 재부팅하도록 요구하던 문제를 수정했습니다.

### Docker Community Edition 18.06.0-ce-win72 2018년 7월 26일

* 새 기능

    - 서명 인증서를 갱신했습니다. 갱신된 인증서가 허용 목록에 오를 때까지 설치 프로그램이 Windows Defender 팝업을 표시할 수 있습니다. "More info"를 클릭하면 앱 게시자가 "Docker Inc"임을 확인하고 실행할 수 있습니다.

* 버그 수정과 사소한 변경

    - Docker Desktop을 시작할 때 Windows 기능인 "Hyper-V"와 "Containers"가 아직 활성화되어 있지 않은 경우의 자동 기능 활성화 버그를 수정했습니다.

### Docker Community Edition 18.06.0-ce-win70 2018년 7월 25일

* 업그레이드

    - [Docker 18.06.0-ce](https://github.com/docker/docker-ce/releases/tag/v18.06.0-ce)
    - [Docker Machine 0.15.0](https://github.com/docker/machine/releases/tag/v0.15.0)
    - [Docker compose 1.22.0](https://github.com/docker/compose/releases/tag/1.22.0)
    - [LinuxKit v0.4](https://github.com/linuxkit/linuxkit/releases/tag/v0.4)
    - CEPH, DRBD, RBD, MPLS_ROUTING, MPLS_IPTUNNEL이 활성화된 Linux 커널 4.9.93

* 새 기능

    - Kubernetes 지원. 이제 Docker for Windows 설정의 "Kubernetes" 창에서 단일 노드 Kubernetes 클러스터를 실행하고 Docker 명령뿐 아니라 kubectl 명령도 사용할 수 있습니다. [Kubernetes 절](../use-desktop/kubernetes.md)을 참고하세요.

* 버그 수정과 사소한 변경

    - AUFS 스토리지 드라이버는 Docker Desktop에서 사용 중단되었으며 AUFS 지원은 다음 주요 릴리스에서 제거될 예정입니다. Docker Desktop 18.06.x에서는 AUFS를 계속 사용할 수 있지만, 다음 주요 업데이트로 업데이트하기 전에 디스크 이미지를 재설정해야 합니다(Settings > Reset 메뉴). [이미지 저장](../../reference/cli/docker/image/save.md#examples)과 [볼륨 백업](../../engine/storage/volumes.md#back-up-restore-or-migrate-data-volumes) 문서를 확인할 수 있습니다.
    - 일부 경우에 가상 머신 로그가 디스크가 아닌 RAM에 기록되어 가상 머신이 멈추던 버그를 수정했습니다.
    - docker 서비스에 대한 명명된 파이프 연결의 보안 문제를 수정했습니다.
    - VPNKit 메모리 누수를 수정했습니다. [docker/for-win#2087](https://github.com/docker/for-win/issues/2087), [moby/vpnkit#371](https://github.com/moby/vpnkit/issues/371)을 해결합니다.
    - 최신 1709 Windows 업데이트에서 Windows 빠른 시작을 사용할 때의 재시작 문제를 수정했습니다. [docker/for-win#1741](https://github.com/docker/for-win/issues/1741), [docker/for-win#1741](https://github.com/docker/for-win/issues/1741)을 해결합니다.
    - Windows 컨테이너에서 호스트 이름 확인에 DNS 이름 `host.docker.internal`을 사용할 수 있습니다. [docker/for-win#1976](https://github.com/docker/for-win/issues/1976)을 해결합니다.
    - 진단 창의 깨진 링크를 수정했습니다.
    - 가상 머신 안의 docker-ce 로그에 로그 순환을 추가했습니다.
    - 컨테이너에서 서로 다른 사용자로 파일을 다루려고 할 때 생기는 문제를 피하도록 smb 권한을 변경했습니다. [docker/for-win#2170](https://github.com/docker/for-win/issues/2170)을 해결합니다.

### Docker Community Edition 18.03.1-ce-win65 2018년 4월 30일

* 업그레이드

    - [Docker 18.03.1-ce](https://github.com/docker/docker-ce/releases/tag/v18.03.1-ce)
    - [Docker compose 1.21.1](https://github.com/docker/compose/releases/tag/1.21.1)
    - [Notary 0.6.1](https://github.com/docker/notary/releases/tag/v0.6.1)

* 버그 수정과 사소한 변경

    - HOME 환경 변수가 이미 정의되어 있을 때(보통 명령줄에서 시작한 경우) 시작에 실패하던 문제를 수정했습니다. [docker/for-win#1880](https://github.com/docker/for-win/issues/1880)을 해결합니다.
    - 다른 프로그램(Razer Synapse 3 등)과의 비호환성 때문에 시작에 실패하던 문제를 수정했습니다. [docker/for-win#1723](https://github.com/docker/for-win/issues/1723)을 해결합니다.

### Docker Community Edition 18.03.1-ce-win64 2018년 4월 26일

* 업그레이드

    - [Docker 18.03.1-ce](https://github.com/docker/docker-ce/releases/tag/v18.03.1-ce)
    - [Docker compose 1.21.0](https://github.com/docker/compose/releases/tag/1.21.0)
    - [Notary 0.6.1](https://github.com/docker/notary/releases/tag/v0.6.1)

* 버그 수정과 사소한 변경

    - HOME 환경 변수가 이미 정의되어 있을 때(보통 명령줄에서 시작한 경우) 시작에 실패하던 문제를 수정했습니다. [docker/for-win#1880](https://github.com/docker/for-win/issues/1880)을 해결합니다.
    - 다른 프로그램(Razer Synapse 3 등)과의 비호환성 때문에 시작에 실패하던 문제를 수정했습니다. [docker/for-win#1723](https://github.com/docker/for-win/issues/1723)을 해결합니다.

### Docker Community Edition 18.03.0-ce-win59 2018년 3월 26일

* 업그레이드

    - [Docker 18.03.0-ce](https://github.com/docker/docker-ce/releases/tag/v18.03.0-ce)
    - [Docker Machine 0.14.0](https://github.com/docker/machine/releases/tag/v0.14.0)
    - [Docker compose 1.20.1](https://github.com/docker/compose/releases/tag/1.20.1)
    - [Notary 0.6.0](https://github.com/docker/notary/releases/tag/v0.6.0)
    - Linux 커널 4.9.87
    - AUFS 20180312

* 새 기능

    - 설정에서 가상 머신 디스크 크기를 변경할 수 있습니다. [docker/for-win#105](https://github.com/docker/for-win/issues/105)를 해결합니다.
    - 설정에서 가상 머신 스왑 크기를 변경할 수 있습니다.
    - Docker를 다시 시작하는 새 메뉴 항목이 추가되었습니다.
    - NFS 볼륨 공유를 지원합니다. [docker/for-win#1700](https://github.com/docker/for-win/issues/1700)을 참고하세요.
    - 설치 중에 Windows 컨테이너를 활성화할 수 있습니다(Windows 컨테이너로만 작업할 때 가상 머신 디스크 생성과 가상 머신 부팅을 피할 수 있습니다). [docker/for-win#217](https://github.com/docker/for-win/issues/217)을 참고하세요.
    - 실험적 기능: 이제 LCOW 컨테이너를 Windows 컨테이너와 나란히 실행할 수 있습니다(Windows RS3 빌드 16299 이상). Windows에서 Linux 컨테이너를 실행하려면 Windows 컨테이너 모드에서 `--platform=linux`를 사용하세요. LCOW는 실험적 기능이며 데몬의 `experimental` 옵션이 필요합니다.

* 버그 수정과 사소한 변경

    - KB4074588 적용 후 Windows 10 빌드 16299에서의 Windows 컨테이너 포트 포워딩을 수정했습니다. [docker/for-win#1707](https://github.com/docker/for-win/issues/1707), [docker/for-win#1737](https://github.com/docker/for-win/issues/1737)을 해결합니다.
    - TLS 관련 옵션을 설정할 때 데몬이 제대로 시작되지 않던 문제를 수정했습니다.
    - 컨테이너에서 호스트 이름을 확인할 때는 DNS 이름 `host.docker.internal`을 사용해야 합니다. 이전 별칭은 여전히 유효하지만 이 이름으로 대체되어 사용 중단되었습니다. (<https://tools.ietf.org/html/draft-west-let-localhost-be-localhost-06> 참고)
    - "localhost" 이름(예: `host.docker.internal`)을 사용할 때의 HTTP/S 투명 프록시를 수정했습니다. [docker/for-win#1130](https://github.com/docker/for-win/issues/1130)을 해결합니다.
    - Windows RS4 Insider에서의 Linuxkit 시작을 수정했습니다. [docker/for-win#1458](https://github.com/docker/for-win/issues/1458), [docker/for-win#1514](https://github.com/docker/for-win/issues/1514), [docker/for-win#1640](https://github.com/docker/for-win/issues/1640)을 해결합니다.
    - 권한 상승 위험을 수정했습니다. (https://www.tenable.com/sc-report-templates/microsoft-windows-unquoted-service-path-vulnerability)
    - 이제 docker-users 그룹에 있는 모든 사용자가 Docker를 사용할 수 있습니다. [docker/for-win#1732](https://github.com/docker/for-win/issues/1732)를 해결합니다.
    - Docker For Windows 설치 프로그램에서 Docker Toolbox 이미지 마이그레이션을 제안하지 않습니다(Toolbox 이미지를 수동으로 마이그레이션하는 것은 여전히 가능합니다).
    - 재설정/제거 시 Windows 컨테이너와 이미지를 더 잘 정리합니다. [docker/for-win#1580](https://github.com/docker/for-win/issues/1580), [docker/for-win#1544](https://github.com/docker/for-win/issues/1544), [docker/for-win#191](https://github.com/docker/for-win/issues/191)을 해결합니다.
    - 설치 프로그램에서 바탕 화면 아이콘 생성을 선택할 수 있으며, 업그레이드할 때 바탕 화면 아이콘을 다시 만들지 않습니다(다음 업그레이드부터 적용). [docker/for-win#246](https://github.com/docker/for-win/issues/246), [docker/for-win#925](https://github.com/docker/for-win/issues/925), [docker/for-win#1551](https://github.com/docker/for-win/issues/1551)을 해결합니다.

### Docker Community Edition 17.12.0-ce-win47 2018년 1월 12일

* 버그 수정과 사소한 변경

    - linuxkit port-forwarder가 가끔 시작되지 못하던 문제를 수정했습니다. [docker/for-win#1506](https://github.com/docker/for-win/issues/1506)을 해결합니다.
    - 비공개 레지스트리에 연결할 때의 인증서 관리를 수정했습니다. [docker/for-win#1512](https://github.com/docker/for-win/issues/1512)를 해결합니다.
    - `-v //c/...`로 드라이브를 마운트할 때의 마운트 호환성을 수정했습니다. 이제 linuxkit 가상 머신의 /host_mnt/c에 마운트됩니다. [docker/for-win#1509](https://github.com/docker/for-win/issues/1509), [docker/for-win#1516](https://github.com/docker/for-win/issues/1516), [docker/for-win#1497](https://github.com/docker/for-win/issues/1497)을 해결합니다.
    - 아이콘 표시 가장자리를 수정했습니다. [docker/for-win#1508](https://github.com/docker/for-win/issues/1508)을 해결합니다.

### Docker Community Edition 17.12.0-ce-win46 2018년 1월 9일

* 업그레이드

    - [Docker 17.12.0-ce](https://github.com/docker/docker-ce/releases/tag/v17.12.0-ce)
    - [Docker compose 1.18.0](https://github.com/docker/compose/releases/tag/1.18.0)
    - [Docker Machine 0.13.0](https://github.com/docker/machine/releases/tag/v0.13.0)
    - Linux 커널 4.9.60

* 새 기능

    - 가상 머신을 전부 linuxkit으로 빌드합니다.
    - Windows용 localhost 포트 포워더를 추가했습니다(@simonferquel 님께 감사드립니다). Microsoft localhost 포트 포워더를 사용할 수 있으면(insider 빌드 RS4) 그것을 사용합니다.

* 버그 수정과 사소한 변경

    - About 상자에 여러 구성 요소의 버전을 표시합니다.
    - 사용자 이름에 공백이 있을 때의 vpnkit 문제를 수정했습니다. [docker/for-win#1429](https://github.com/docker/for-win/issues/1429)를 참고하세요.
    - VM이 종료되기 전에 VM 로그를 가져오도록 진단을 개선했습니다.
    - 지원되지 않는 Windows `CoreCountrySpecific` 에디션에 대한 설치 프로그램 검사를 수정했습니다.
    - 데이터베이스가 시작되지 않는 유형의 시작 실패를 수정했습니다. [docker/for-win#498](https://github.com/docker/for-win/issues/498)을 참고하세요.
    - 이제 업데이트 변경 로그의 링크가 IE 대신 기본 브라우저에서 열립니다. ([docker/for-win#1311](https://github.com/docker/for-win/issues/1311)을 해결합니다)

## 2017년 안정(Stable) 릴리스

### Docker Community Edition 17.09.1-ce-win42 2017년 12월 11일

* 업그레이드

    - [Docker 17.09.1-ce](https://github.com/docker/docker-ce/releases/tag/v17.09.1-ce)
    - [Docker compose 1.17.1](https://github.com/docker/compose/releases/tag/1.17.1)
    - [Docker Machine 0.13.0](https://github.com/docker/machine/releases/tag/v0.13.0)

* 버그 수정과 사소한 변경

    - Windows 빠른 시작 과정의 버그를 수정했습니다. [for-win/#953](https://github.com/docker/for-win/issues/953)을 해결합니다.
    - 제거 프로그램 문제를 수정했습니다(일부 특정한 경우에 dockerd 프로세스가 제대로 종료되지 않았습니다).
    - Net Promoter Score GUI 버그를 수정했습니다. [for-win/#1277](https://github.com/docker/for-win/issues/1277)을 해결합니다.
    - 프록시 설정에서 `docker.for.win.localhost`가 작동하지 않던 문제를 수정했습니다. [for-win/#1130](https://github.com/docker/for-win/issues/1130)을 해결합니다.
    - 가상 머신 부팅 시작의 타임아웃을 2분으로 늘렸습니다.

### Docker Community Edition 17.09.0-ce-win33 2017년 10월 6일

* 버그 수정

    - 일부 경우에 Docker For Windows를 시작할 수 없던 문제를 수정했습니다. 가끔 vpnkit 프로세스가 종료되게 하던 libgmp를 더 이상 사용하지 않습니다.

### Docker Community Edition 17.09.0-ce-win32 2017년 10월 2일

* 업그레이드

    - [Docker 17.09.0-ce](https://github.com/docker/docker-ce/releases/tag/v17.09.0-ce)
    - [Docker Compose 1.16.1](https://github.com/docker/compose/releases/tag/1.16.1)
    - [Docker Machine 0.12.2](https://github.com/docker/machine/releases/tag/v0.12.2)
    - [Docker Credential Helpers 0.6.0](https://github.com/docker/docker-credential-helpers/releases/tag/v0.6.0)
    - Linux 커널 4.9.49
    - AUFS 20170911

* 새 기능

    - 더 나은 수명 주기 관리를 위해 이제 Windows Docker 데몬이 서비스로 시작됩니다.
    - Linux 데몬 구성을 설정 파일 대신 ~\.docker\daemon.json에 저장합니다.
    - Windows 데몬 구성을 설정 파일 대신 C:\ProgramData\Docker\config\daemon.json에 저장합니다.
    - VPNKit: ping 지원을 추가했습니다!
    - VPNKit: 타임아웃을 조정하거나 비활성화할 수 있도록 slirp/port-max-idle-timeout을 추가했습니다.
    - VPNKit: 이제 모든 곳에서 브리지 모드가 기본값입니다.
    - 업데이트 창에 `Skip This Version` 버튼을 추가했습니다.

* 보안 수정

    - VPNKit: DNS 캐시 포이즈닝 공격의 위험을 줄이는 보안 수정입니다(Hannes Mehnert <https://hannes.nqsb.io/> 보고).

* 버그 수정과 사소한 변경

    - 커널: TASK_XACCT와 TASK_IO_ACCOUNTING을 활성화했습니다.
    - 가상 머신의 로그를 더 자주 순환합니다. (docker/for-win#244)
    - 기본값으로 재설정하면 모든 엔진을 중지하고 모든 daemon.json 파일을 포함한 설정을 제거합니다.
    - 백엔드 서비스 검사를 개선했습니다. (<https://github.com/docker/for-win/issues/953> 관련)
    - 자동 업데이트 확인란을 수정하여 애플리케이션을 다시 시작할 필요가 없습니다.
    - 자동 업데이트가 비활성화되어 있을 때의 업데이트 확인 메뉴를 수정했습니다.
    - VPNKit: ICMP 권한이 거부되어도 시작을 막지 않습니다. (docker/for-win#1036, docker/for-win#1035, docker/for-win#1040을 해결합니다)
    - VPNKit: 서버가 다시 보고하는 오류 메시지를 지원하도록 프로토콜을 변경했습니다.
    - VPNKit: 해당 TCP 연결이 5분 넘게 유휴 상태이면 소켓이 누수되던 버그를 수정했습니다. ([docker/for-mac#1374](https://github.com/docker/for-mac/issues/1374) 관련)
    - VPNKit: UNIX 도메인 소켓 연결 관련 로깅을 개선했습니다.
    - VPNKit: int 또는 bool 데이터베이스 키에서 공백을 자동으로 잘라 냅니다.
    - 시작할 때 자격 증명을 자격 증명 저장소로 옮기지 않습니다.

### Docker Community Edition 17.06.2-ce-win27 2017년 9월 6일

* 업그레이드

    - [Docker 17.06.2-ce](https://github.com/docker/docker-ce/releases/tag/v17.06.2-ce)
    - [Docker Machine 0.12.2](https://github.com/docker/machine/releases/tag/v0.12.2)

### Docker Community Edition 17.06.1-ce-rc1-win24 2017년 8월 24일

**업그레이드**

- [Docker 17.06.1-ce-rc1](https://github.com/docker/docker-ce/releases/tag/v17.06.1-ce-rc1)
- Linux 커널 4.9.36
- AUFS 20170703

**버그 수정과 사소한 변경**

- 잠긴 컨테이너 ID 파일 문제를 수정했습니다. ([docker/for-win#818](https://github.com/docker/for-win/issues/818)을 해결합니다)
- PATH 환경 변수의 변수를 확장하지 않습니다. ([docker/for-win#859](https://github.com/docker/for-win/issues/859)를 해결합니다)

### Docker Community Edition 17.06.0-ce-win18 2017년 6월 28일

**업그레이드**

- [Docker 17.06.0-ce](https://github.com/docker/docker-ce/releases/tag/v17.06.0-ce)
- [Docker Credential Helpers 0.5.2](https://github.com/docker/docker-credential-helpers/releases/tag/v0.5.2)
- [Docker Machine 0.12.0](https://github.com/docker/machine/releases/tag/v0.12.0)
- [Docker compose 1.14.0](https://github.com/docker/compose/releases/tag/1.14.0)
- Linux 커널 4.9.31

**새 기능**

- Windows Server 2016을 지원합니다.
- Windows 10586은 사용 중단으로 표시되었으며, 앞으로 안정 릴리스에서 지원되지 않습니다.
- Docker Cloud와 통합되어 로컬 명령줄 인터페이스(CLI)에서 원격 Swarm을 제어하고 저장소를 볼 수 있습니다.
- Docker CLI와 Docker Hub, Docker Cloud의 로그인을 통합했습니다.
- 마운트가 처음 요청될 때 필요에 따라 드라이브를 공유할 수 있습니다.
- 호스트의 실험적 DNS 이름 docker.for.win.localhost를 추가했습니다.
- 레지스트리 접근을 인증하기 위한 클라이언트(즉 "login") 인증서를 지원합니다. ([docker/for-win#569](https://github.com/docker/for-win/issues/569)를 해결합니다)
- 새로운 설치 프로그램 환경을 제공합니다.

**버그 수정과 사소한 변경**

- Active Directory로 로그인한 사용자의 그룹 접근 검사를 수정했습니다. ([docker/for-win#785](https://github.com/docker/for-win/issues/785)를 해결합니다)
- 환경 변수를 검사하고, docker 실패를 일으킬 수 있으면 로그에 경고를 추가합니다.
- 관리자 모드로 실행되던 많은 프로세스가 이제 사용자 ID로 실행됩니다.
- 이제 클라우드 페더레이션 명령줄이 사용자 홈 디렉터리에서 열립니다.
- 보안을 개선하기 위해 이제 명명된 파이프가 더 제한된 보안 설명자로 생성됩니다.
- 보안 수정: Docker for Windows를 실행하려면 사용자가 특정 그룹인 "docker-users"에 속해야 합니다.
- 기본값으로 재설정하거나 제거하면 Docker CLI 설정도 재설정되고 사용자가 Docker Cloud와 레지스트리에서 로그아웃됩니다.
- Windows 컨테이너가 작동하지 못하게 하는 bitlocker 정책을 감지합니다.
- vmswitch 인터페이스에서 명시적으로 비활성화했을 때의 파일 공유 문제를 수정했습니다.
- 머신 이름이 매우 길 때 가상 머신이 시작되지 않던 문제를 수정했습니다.
- Windows daemon.json 파일이 기록되지 않던 버그를 수정했습니다. ([docker/for-win#670](https://github.com/docker/for-win/issues/670)을 해결합니다)
- VMBus 크래시를 수정하기 위해 커널에 패치를 추가했습니다.
- stdin에 데이터가 있는 `docker run`에서 명명된 파이프 클라이언트 연결이 더 이상 교착 상태를 일으키지 않습니다.
- docker 클라이언트 요청이 원시 스트림으로 업그레이드될 때 버퍼링된 데이터가 올바르게 처리됩니다.

### Docker Community Edition 17.03.1-ce-win12 2017년 5월 12일

**업그레이드**

- CVE-2017-7308에 대한 보안 수정

### Docker Community Edition 17.03.0, 2017년 3월 2일

**새 기능**

- 이름을 Docker Community Edition으로 변경했습니다.
- Docker Cloud와 통합: 로컬 CLI에서 원격 Swarm을 제어하고 저장소를 볼 수 있습니다. 이 기능은 모든 사용자에게 점진적으로 배포될 예정입니다.

**업그레이드**

- [Docker 17.03.0-ce](https://github.com/docker/docker/releases/tag/v17.03.0-ce)
- [Docker Compose 1.11.2](https://github.com/docker/compose/releases/tag/1.11.2)
- [Docker Machine 0.10.0](https://github.com/docker/machine/releases/tag/v0.10.0)
- Linux 커널 4.9.12

**버그 수정과 사소한 변경**

- Hyper-V Integration Services를 이름이 아니라 ID로 일치시킵니다.
- 서비스가 중지되었을 때 CPU를 100% 사용하지 않습니다.
- 업로드할 때 진단 ID를 로그에 기록합니다.
- 방화벽 처리를 개선했습니다. 시간이 많이 걸릴 수 있으므로 규칙을 나열하지 않습니다.
- 원하는 엔진이 시작되지 않을 때 이전 엔진으로 롤백하지 않습니다.
- Linux 가상 머신 안에서 포트 4222를 사용하지 않습니다.
- Set-VMFirmware에서 발생하던 ObjectNotFound 시작 오류를 수정했습니다.
- 방화벽이 구성될 때의 상세 로그를 추가했습니다.
- Experimental Features 문서로 가는 링크를 추가했습니다.
- About 대화 상자의 저작권 표시를 수정했습니다.
- VPNKit: 레이블을 가리키는 포인터에 대한 포인터가 들어 있는 DNS 패킷의 언마샬링을 수정했습니다.
- VPNKit: 캐시에서 보내는 DNS 응답에 Recursion Available 비트를 설정합니다.
- VPNKit: 진단이 너무 많은 데이터를 캡처하지 않게 합니다.
- VPNKit: 가상 이더넷 링크에서 가끔 패킷 손실(잘림)이 발생하던 원인을 수정했습니다.
- TimeSync 프로토콜 버전 협상을 수정했습니다(커널 업데이트를 통해).

### Docker for Windows 1.13.1, 2017년 2월 9일

- [Docker 1.13.1](https://github.com/docker/docker/releases/tag/v1.13.1)
- [Docker Compose 1.11.1](https://github.com/docker/compose/releases/tag/1.11.1)
- Linux 커널 4.9.8

**버그 수정과 사소한 변경**

- 실험적 기능으로 가는 링크를 추가했습니다.
- 이제 Docker for desktop이 1.13의 새로운 취소 가능한 작업을 제대로 처리합니다.
- 여러 오타를 수정했습니다.
- Hyper-V VM 설정을 수정했습니다(`ObjectNotFound` 오류가 해결될 것입니다).

### Docker for Windows 1.13.0, 2017년 1월 19일

- [Docker 1.13.0](https://github.com/docker/docker/releases/tag/v1.13.0)
- [Docker Compose 1.10](https://github.com/docker/compose/releases/tag/1.10.0)
- [Docker Machine 0.9.0](https://github.com/docker/machine/releases/tag/v0.9.0)
- [Notary 0.4.3](https://github.com/docker/notary/releases/tag/v0.4.3)
- Linux 커널 4.9.4

**새 기능**

- Windows 컨테이너
- Daemon.json 편집 UI를 개선했습니다.
- 이미지와 호스트에 마운트되지 않은 볼륨이 들어 있는 VHDX 파일을 옮길 수 있습니다(UI의 "advanced" 탭 사용).
- qemu를 사용한 arm, aarch64, ppc64le 아키텍처를 지원합니다.
- 디스크의 TRIM을 지원합니다(가상 디스크를 축소합니다).
- 호스트가 절전 모드에서 깨어난 뒤 가상 머신의 시간 동기화를 강제합니다.
- Docker Experimental 모드를 켜고 끌 수 있습니다.

**버그 수정과 사소한 변경**

- 프록시 UI를 개선했습니다.
- 로깅과 진단을 개선했습니다.
- 이제 About 상자에서 복사/붙여넣기를 할 수 있습니다.
- 드라이브 공유 코드를 개선했습니다.
- 부팅 과정을 최적화했습니다.
- Trend Micro Office Scan 때문에 API 프록시가 공유된 드라이브가 없다고 판단하던 문제입니다.
- 가상화 문서로 가는 링크를 표시합니다.
- 공장 초기화할 때 항상 디스크를 제거합니다.
- VPNKit: 진단을 개선했습니다.
- VPNKit: 전달된 UDP 데이터그램이 올바른 소스 포트 번호를 갖습니다.
- VPNKit: 요청 하나가 실패해도 동시에 진행 중인 다른 요청은 성공할 수 있게 합니다. 예를 들어 IPv6이 고장 나도 IPv4 서버가 작동할 수 있습니다.
- VPNKit: 연결 추적이 활성 연결 수를 실제보다 적게 추정할 수 있던 버그를 수정했습니다.
- VPNKit: DNS 응답의 로컬 캐시를 추가했습니다.

## 2016년 안정(Stable) 릴리스

### Docker for Windows 1.12.5, 2016년 12월 20일

- Docker 1.12.5
- Docker Compose 1.9.0

### 건너뛴 Docker for Windows 1.12.4

1.12.4 안정 릴리스는 배포하지 않았습니다.

### Docker for Windows 1.12.3, 2016년 11월 9일

**새 기능**

- 사용자가 변경한 뒤 가상 머신의 구성을 복원합니다.

- 파일 공유를 차단할 수 있는 방화벽 구성을 감지합니다.

- 제품 개선에 도움이 되도록 GUI 사용 통계를 더 많이 전송합니다.

- HyperV 디스크 경로가 더 이상 하드코딩되지 않아 비표준 경로에서도 Toolbox 가져오기가 작동합니다.

- 모든 HyperV 기능이 활성화되어 있는지 확인합니다.

- 로그에 Moby 콘솔을 추가했습니다.

- 현재 엔진을 다른 설정과 함께 저장합니다.

- Notary 버전 0.4.2가 설치됩니다.

- 파일 공유 대화 상자와 기반 메커니즘을 다시 만들었습니다.

    - 사용자 이름을 미리 채웁니다.
    - 사용자/비밀번호가 유효하지 않을 때 더 빠르고 안정적으로 피드백을 제공합니다.
    - 도메인 사용자를 더 잘 지원합니다.
    - 다른 이유로 파일 공유가 실패하면 로그에 오류 메시지를 남깁니다.

**업그레이드**

- Docker 1.12.3
- Linux 커널 4.4.27
- Docker Machine 0.8.2
- Docker Compose 1.8.1
- aufs 20160912

**버그 수정과 사소한 변경**

**일반**

- 진단에 설정을 추가했습니다.

- GAC에 있는 오래된 Nlog 라이브러리를 사용하지 않도록 했습니다.

- 비밀번호 이스케이프 회귀를 수정했습니다.

- 데이터베이스에 큰 값을 쓰는 것을 지원합니다. 특히 신뢰할 수 있는 CA에 해당합니다.

- Powershell 스택 트레이스를 보존합니다.

- 각 로그 파일의 맨 위에 OS와 애플리케이션 버전을 기록합니다.

- DNS 서버만 설정된 경우 가상 머신을 다시 만들지 않습니다.

- 이제 제거 프로그램이 서비스를 제대로 중지하지 못하면 강제로 종료합니다.

- 디버그 정보를 개선했습니다.

**네트워킹**

- 이제 VpnKit이 중지되면 다시 시작됩니다.

- VpnKit: 파일 디스크립터가 고갈되지 않도록 연결 수를 제한합니다.

- VpnKit: 2035바이트보다 큰 UDP 데이터그램을 처리합니다.

- VpnKit: DNS가 사용하는 파일 디스크립터 수를 줄였습니다.

**파일 공유**

- 공유 드라이브의 마운트/마운트 해제가 더 빨라졌습니다.

- 공유 드라이브의 마운트/마운트 해제에 타임아웃을 추가했습니다.

**Hyper-V**

- 유효하지 않은 "DockerNat" 스위치가 사용되지 않도록 합니다.

**Moby**

- memlock의 기본 ulimit을 늘렸습니다. ([https://github.com/docker/for-mac/issues/801](https://github.com/docker/for-mac/issues/801)을 해결합니다)

### Docker for Windows 1.12.1, 2016년 9월 16일

**새 기능**

* 신뢰할 수 있는 레지스트리를 투명하게 지원하도록 Windows 호스트의 모든 신뢰할 수 있는 CA(루트 또는 중간)를 Moby에 자동으로 복사합니다.

* `Reset Credentials`가 공유 드라이브의 공유도 해제합니다.

* 이제 로그가 매일 순환됩니다.

* 여러 DNS 서버를 지원합니다.

* 바인드 마운트된 폴더에서 심볼릭 링크를 지원하도록 `mfsymlinks` SMB 옵션을 추가했습니다.

* 바인드 마운트된 폴더에서 `sqlite`를 지원하도록 `nobrl` SMB 옵션을 추가했습니다.

* 오래된 버전의 Kitematic을 감지합니다.

**업그레이드**

* Docker 1.12.1
* Docker machine 0.8.1
* Linux 커널 4.4.20
* aufs 20160905

**버그 수정과 사소한 변경**

**일반**

* 이제 진단을 업로드하면 Settings에 올바른 상태 메시지가 표시됩니다.

* 업그레이드한 뒤 Docker가 Toolbox에서 가져올지 더 이상 묻지 않습니다.

* 이제 HyperV가 활성화된 직후 Docker가 Toolbox에서 가져올 수 있습니다.

* 진단에 디버그 정보를 더 추가했습니다.

* Mixpanel을 사용할 수 없을 때 익명 통계 전송이 더 이상 멈추지 않습니다.

* 릴리스 노트에서 줄바꿈을 지원합니다.

* Docker 데몬이 응답하지 않을 때의 오류 메시지를 개선했습니다.

* 이제 구성 데이터베이스가 메모리에 저장됩니다.

* PowerShell 오류의 스택 트레이스를 보존합니다.

* 오류 창에 서비스 스택 트레이스를 표시합니다.

**네트워킹**

* 네임 서버 검색을 개선했습니다.
* VpnKit이 검색 도메인을 지원합니다.
* 이제 VpnKit을 OCaml 4.02.3이 아닌 4.03으로 컴파일합니다.

**파일 공유**

* `cifs` 버전을 3.02로 설정했습니다.

* VnpKit: UDP NAT가 사용하는 소켓 수를 줄이고, 확률을 줄였습니다.

* `slirp`: UDP NAT가 사용하는 소켓 수를 줄이고, NAT 규칙이 예상보다 일찍 타임아웃될 확률을 줄였습니다.

* 호스트 파일 시스템 공유의 비밀번호 처리를 수정했습니다.

**Hyper-V**

* Docker가 시작되거나 네트워크를 사용하지 못하게 하는 남아 있는 네트워크 어댑터를 자동으로 비활성화합니다.

* `reset to factory defaults`를 실행하면 중복된 MobyLinuxVM을 자동으로 삭제합니다.

* HyperV 감지와 활성화 메커니즘을 개선했습니다.

**Moby**

* Moby 진단을 수정하고 커널을 업데이트했습니다.

* 기본 `sysfs` 설정을 사용하며 transparent huge pages를 비활성화했습니다.

* 컨테이너에서 `systemd`를 지원하도록 `Cgroup`을 마운트합니다.

**알려진 문제**

* Docker가 남아 있는 네트워크 어댑터를 자동으로 비활성화합니다. 이를 제거하는 유일한 방법은 `devmgmt.msc`를 사용해 수동으로 제거하는 것입니다.

### Docker for Windows 1.12.0, 2016년 7월 28일

- 첫 안정 릴리스

**구성 요소**

* Docker 1.12.0
* Docker Machine 0.8.0
* Docker Compose 1.8.0
