<!-- 원문: https://docs.docker.com/desktop/previous-versions/archive-mac/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 이전 버전 릴리스 노트

이 페이지에는 이전 버전 Docker Desktop for Mac의 릴리스 노트가 있습니다.

## 2018년 안정 릴리스

### Docker Community Edition 18.06.1-ce-mac73 2018-08-29

* 업그레이드

    - [Docker 18.06.1-ce](https://github.com/docker/docker-ce/releases/tag/v18.06.1-ce)

* 버그 수정과 사소한 변경

    - 컨테이너 안에서 로컬 DNS 확인이 실패하던 문제를 수정했습니다.

### Docker Community Edition 18.06.0-ce-mac70 2018-07-25

* 업그레이드

    - [Docker 18.06.0-ce](https://github.com/docker/docker-ce/releases/tag/v18.06.0-ce)
    - [Docker Machine 0.15.0](https://github.com/docker/machine/releases/tag/v0.15.0)
    - [Docker compose 1.22.0](https://github.com/docker/compose/releases/tag/1.22.0)
    - [LinuxKit v0.5](https://github.com/linuxkit/linuxkit/releases/tag/v0.5)
    - CEPH, DRBD, RBD, MPLS_ROUTING, MPLS_IPTUNNEL을 활성화한 Linux Kernel 4.9.93

* 새 기능

    - Kubernetes를 지원합니다. 이제 Docker For Mac Preferences의 "Kubernetes" 창에서 단일 노드 Kubernetes 클러스터를 실행하고 docker 명령과 함께 kubectl 명령을 사용할 수 있습니다. [Kubernetes 절](../use-desktop/kubernetes.md)을 참고하세요.
    - 컨테이너 네트워크에 접근할 수 있도록 실험적 SOCKS 서버를 추가했습니다. [docker/for-mac#2670](https://github.com/docker/for-mac/issues/2670#issuecomment-372365274)을 참고하세요. [docker/for-mac#2721](https://github.com/docker/for-mac/issues/2721)도 참고하세요.
    - macOS 10.13.4 이상을 실행하는 사용자에게 raw를 다시 기본 디스크 형식으로 활성화했습니다. 이 변경은 "reset to factory defaults" 또는 "remove all data"(Whale 메뉴 -> Preferences -> Reset)를 실행한 뒤에만 적용됩니다. [docker/for-mac#2625](https://github.com/docker/for-mac/issues/2625)와 관련이 있습니다.

* 버그 수정과 사소한 변경

    - Docker Desktop에서 AUFS 스토리지 드라이버가 사용 중단되었으며 다음 주 릴리스에서 AUFS 지원이 제거됩니다. Docker Desktop 18.06.x에서는 AUFS를 계속 사용할 수 있지만, 다음 주 업데이트로 업데이트하기 전에 Preferences > Reset 메뉴에서 디스크 이미지를 재설정해야 합니다. [이미지 저장](../../reference/cli/docker/image/save.md#examples)과 [볼륨 백업](../../engine/storage/volumes.md#back-up-restore-or-migrate-data-volumes) 문서를 확인할 수 있습니다.
    - Docker Desktop에서 OS X El Captain 10.11이 사용 중단되었습니다. Docker Desktop 18.06.x 이후의 업데이트는 설치할 수 없습니다. 최신 버전의 macOS로 업그레이드하는 것을 권장합니다.
    - 경우에 따라 VM 로그가 디스크가 아닌 RAM에 기록되어 VM이 멈추던 버그를 수정했습니다. [docker/for-mac#2984](https://github.com/docker/for-mac/issues/2984)를 참고하세요.
    - haproxy TCP 상태 확인으로 발생하던 네트워크 연결 누수를 수정했습니다. [docker/for-mac#1132](https://github.com/docker/for-mac/issues/1132)
    - vmnetd가 비활성화되었을 때 재설정하라는 메시지를 개선했습니다. [docker/for-mac#3035](https://github.com/docker/for-mac/issues/3035)를 참고하세요.
    - VPNKit 메모리 누수를 수정했습니다. [moby/vpnkit#371](https://github.com/moby/vpnkit/issues/371) 이슈를 해결합니다.
    - 가상 머신의 기본 디스크 경로를 $HOME 기준 상대 경로로 저장합니다. [docker/for-mac#2928](https://github.com/docker/for-mac/issues/2928), [docker/for-mac#1209](https://github.com/docker/for-mac/issues/1209) 이슈를 해결합니다.
    - VM과 호스트 사이의 시계 드리프트를 최소화하기 위해 Simple NTP를 사용합니다. [docker/for-mac#2076](https://github.com/docker/for-mac/issues/2076) 이슈를 해결합니다.
    - 파일에 대한 stat 호출과 그 파일을 참조하는 파일 디스크립터의 close 호출 사이에 발생하던 경쟁 상태를 수정했습니다. 이 경쟁 상태로 인해 stat이 EBADF로 실패할 수 있었습니다(흔히 "File not found"로 표시됨). [docker/for-mac#2870](https://github.com/docker/for-mac/issues/2870) 이슈를 해결합니다.
    - macOS Yosemite 10.10에 Docker for Mac을 설치할 수 없도록 했습니다. 이 버전은 Docker for Mac 17.09.0부터 지원되지 않습니다.
    - 재설정 대화 상자 창의 버튼 순서를 수정했습니다. [docker/for-mac#2827](https://github.com/docker/for-mac/issues/2827) 이슈를 해결합니다.
    - 17.12 이전 버전에서 바로 업그레이드하면 업그레이드를 수행한 뒤 Docker for Mac이 다시 시작되지 않던 문제를 수정했습니다. [docker/for-mac#2739](https://github.com/docker/for-mac/issues/2739) 이슈를 해결합니다.
    - 가상 머신 안의 docker-ce 로그에 로그 순환을 추가했습니다.

### Docker Community Edition 18.03.1-ce-mac65 2018-04-30

* 업그레이드

    - [Docker 18.03.1-ce](https://github.com/docker/docker-ce/releases/tag/v18.03.1-ce)
    - [Docker compose 1.21.1](https://github.com/docker/compose/releases/tag/1.21.1)
    - [Notary 0.6.1](https://github.com/docker/notary/releases/tag/v0.6.1)

* 버그 수정과 사소한 변경

    - 소켓 파일 경로가 너무 길어(보통 HOME 폴더 경로가 너무 긴 경우) Docker for Mac이 시작되지 않던 문제를 수정했습니다. [docker/for-mac#2727](https://github.com/docker/for-mac/issues/2727), [docker/for-mac#2731](https://github.com/docker/for-mac/issues/2731) 이슈를 해결합니다.

### Docker Community Edition 18.03.1-ce-mac64 2018-04-26

* 업그레이드

    - [Docker 18.03.1-ce](https://github.com/docker/docker-ce/releases/tag/v18.03.1-ce)
    - [Docker compose 1.21.0](https://github.com/docker/compose/releases/tag/1.21.0)
    - [Notary 0.6.1](https://github.com/docker/notary/releases/tag/v0.6.1)

* 버그 수정과 사소한 변경

    - 소켓 파일 경로가 너무 길어(보통 HOME 폴더 경로가 너무 긴 경우) Docker for Mac이 시작되지 않던 문제를 수정했습니다. [docker/for-mac#2727](https://github.com/docker/for-mac/issues/2727), [docker/for-mac#2731](https://github.com/docker/for-mac/issues/2731) 이슈를 해결합니다.

### Docker Community Edition 18.03.0-ce-mac60 2018-03-30

* 버그 수정과 사소한 변경

    - 17.09 버전에서 바로 업그레이드하면 업그레이드를 수행한 뒤 Docker for Mac이 다시 시작되지 않던 문제를 수정했습니다. [docker/for-mac#2739](https://github.com/docker/for-mac/issues/2739) 이슈를 해결합니다.

### Docker Community Edition 18.03.0-ce-mac59 2018-03-26

* 업그레이드

    - [Docker 18.03.0-ce](https://github.com/docker/docker-ce/releases/tag/v18.03.0-ce)
    - [Docker Machine 0.14.0](https://github.com/docker/machine/releases/tag/v0.14.0)
    - [Docker compose 1.20.1](https://github.com/docker/compose/releases/tag/1.20.1)
    - [Notary 0.6.0](https://github.com/docker/notary/releases/tag/v0.6.0)
    - Linux Kernel 4.9.87
    - AUFS 20180312

* 새 기능

    - 설정에서 VM 스왑 크기를 변경할 수 있습니다. [docker/for-mac#2566](https://github.com/docker/for-mac/issues/2566), [docker/for-mac#2389](https://github.com/docker/for-mac/issues/2389)를 참고하세요.
    - Docker를 다시 시작하는 메뉴 항목을 추가했습니다.
    - NFS 볼륨 공유를 지원합니다.
    - 디스크 이미지를 보관하는 디렉터리의 이름을 변경했습니다(`~/Library/Containers/com.docker.docker/Data/com.docker.driver.amd64-linux`에서 ~/Library/Containers/com.docker.docker/Data/vms/0`으로).

* 버그 수정과 사소한 변경

    - TLS 관련 옵션을 설정할 때 데몬이 제대로 시작되지 않던 문제를 수정했습니다. [docker/for-mac#2663](https://github.com/docker/for-mac/issues/2663) 이슈를 해결합니다.
    - 컨테이너에서 호스트를 확인할 때는 DNS 이름 `host.docker.internal`을 사용해야 합니다. 이전 별칭은 아직 유효하지만 이 이름으로 대체되어 사용 중단되었습니다. (<https://tools.ietf.org/html/draft-west-let-localhost-be-localhost-06> 참고)
    - "localhost" 이름(예: `host.docker.internal`)을 사용할 때의 HTTP/S 투명 프록시를 수정했습니다.
    - 경우에 따라 Preference Daemon 창에 빈 레지스트리가 실수로 추가되던 문제를 수정했습니다. [docker/for-mac#2537](https://github.com/docker/for-mac/issues/2537) 이슈를 해결합니다.
    - 호환되지 않는 하드웨어를 감지했을 때의 오류 메시지를 더 명확하게 했습니다.
    - 오류 발생 후 "Reset"을 선택해도 제대로 재설정되지 않던 일부 경우를 수정했습니다.
    - 잘못된 NTP 구성을 수정했습니다. [docker/for-mac#2529](https://github.com/docker/for-mac/issues/2529) 이슈를 해결합니다.
    - Docker For Mac 설치 프로그램에서 더 이상 Docker Toolbox 이미지 마이그레이션을 제안하지 않습니다(Toolbox 이미지를 수동으로 마이그레이션하는 것은 여전히 가능합니다).

### Docker Community Edition 17.12.0-ce-mac55 2018-02-27

* 버그 수정과 사소한 변경

    - macOS 10.13(High Sierra)을 실행하는 사용자의 기본 디스크 형식을 qcow2로 되돌렸습니다. APFS에서 스파스 파일을 사용하는 raw 형식을 쓸 때 파일이 손상된다는 확인된 보고가 있습니다. 이 변경은 공장 기본값으로 재설정(Whale 메뉴 -> Preferences -> Reset)한 뒤에만 적용됩니다. [docker/for-mac#2625](https://github.com/docker/for-mac/issues/2625)와 관련이 있습니다.
    - docker.for.mac.http.internal의 VPNKit 프록시를 수정했습니다.

### Docker Community Edition 17.12.0-ce-mac49 2018-01-19

* 버그 수정과 사소한 변경

    - 경우에 따라 Docker.raw 디스크 이미지의 크기를 조정하거나 이미지를 만들 때 발생하던 오류를 수정했습니다. [docker/for-mac#2383](https://github.com/docker/for-mac/issues/2383), [docker/for-mac#2447](https://github.com/docker/for-mac/issues/2447), [docker/for-mac#2453], (https://github.com/docker/for-mac/issues/2453), [docker/for-mac#2420](https://github.com/docker/for-mac/issues/2420) 이슈를 해결합니다.
    - 추가로 할당한 디스크 공간을 컨테이너에서 사용할 수 없던 문제를 수정했습니다. [docker/for-mac#2449](https://github.com/docker/for-mac/issues/2449) 이슈를 해결합니다.
    - Vpnkit 포트 최대 유휴 시간의 기본값을 300초로 복원했습니다. [docker/for-mac#2442](https://github.com/docker/for-mac/issues/2442) 이슈를 해결합니다.
    - 인증이 필요한 HTTP 프록시를 사용할 때의 문제를 수정했습니다. [docker/for-mac#2386](https://github.com/docker/for-mac/issues/2386) 이슈를 해결합니다.
    - HTTP 프록시 제외 항목을 *.docker.com뿐 아니라 .docker.com으로도 쓸 수 있습니다.
    - HTTP 프록시 제외 항목에 개별 IP 주소를 추가할 수 있습니다.
    - 업스트림 DNS 서버가 느리거나 없을 때 docker.for.mac.*를 조회하면서 DNS 타임아웃이 발생하지 않도록 했습니다.

### Docker Community Edition 17.12.0-ce-mac47 2018-01-12

* 버그 수정과 사소한 변경

    - 안전하지 않은 레지스트리로의 `docker push`를 수정했습니다. [docker/for-mac#2392](https://github.com/docker/for-mac/issues/2392) 이슈를 해결합니다.
    - HTTP와 HTTPS 콘텐츠를 프록시하는 데 사용하는 내부 포트를 분리했습니다.

### Docker Community Edition 17.12.0-ce-mac46 2018-01-09

* 업그레이드

    - [Docker 17.12.0-ce](https://github.com/docker/docker-ce/releases/tag/v17.12.0-ce)
    - [Docker compose 1.18.0](https://github.com/docker/compose/releases/tag/1.18.0)
    - [Docker Machine 0.13.0](https://github.com/docker/machine/releases/tag/v0.13.0)
    - Linux Kernel 4.9.60

* 새 기능

    - VM을 전부 Linuxkit으로 빌드합니다.
    - 디스크 환경설정에서 VM 디스크 크기를 변경할 수 있습니다. ([docker/for-mac#1037](https://github.com/docker/for-mac/issues/1037) 참고)
    - High Sierra의 SSD에서 APFS를 실행하는 시스템에서는 기본적으로 `raw` 형식의 VM 디스크를 사용합니다. 이렇게 하면 디스크 처리량(2015년형 MacBook Pro의 `dd` 기준 320MiB/초에서 600MiB/초로)과 디스크 공간 처리가 개선됩니다.
        기존 디스크는 qcow 형식으로 유지됩니다. raw 형식으로 전환하려면 "Remove all data" 또는 "Reset to factory defaults"를 실행해야 합니다.
    - localhost의 하위 도메인 사용을 금지하는 RFC가 있으므로, 컨테이너에서 호스트를 확인할 때는 `docker.for.mac.localhost`(아직 유효함) 대신 DNS 이름 `docker.for.mac.host.internal`을 사용해야 합니다. <https://tools.ietf.org/html/draft-west-let-localhost-be-localhost-06>을 참고하세요.

* 버그 수정과 사소한 변경

    - About 상자에 여러 구성 요소의 버전을 표시합니다.
    - 호스트 프록시 설정을 변경할 때 VM을 재부팅하지 않도록 했습니다.
    - 컨테이너 사이의 HTTP 트래픽을 외부 프록시로 전달해 통신이 끊어지는 일이 없도록 했습니다. ([docker/for-mac#981](https://github.com/docker/for-mac/issues/981) 참고)
    - 이제 파일 공유 설정을 settings.json에 저장합니다.
    - 데몬 재시작 버튼을 설정의 Reset 탭으로 옮겼습니다.
    - VM이 비정상 종료될 때의 VM 상태 처리와 오류 메시지를 개선했습니다.
    - 인증서 문제가 있는 비공개 저장소에 로그인할 때의 문제를 수정했습니다. ([docker/for-mac#2201](https://github.com/docker/for-mac/issues/2201) 참고)

## 2017년 안정 릴리스

### Docker Community Edition 17.09.1-ce-mac42 2017-12-11

* 업그레이드

    - [Docker 17.09.1-ce](https://github.com/docker/docker-ce/releases/tag/v17.09.1-ce)
    - [Docker compose 1.17.1](https://github.com/docker/compose/releases/tag/1.17.1)
    - [Docker Machine 0.13.0](https://github.com/docker/machine/releases/tag/v0.13.0)

* 버그 수정과 사소한 변경

    - 경우에 따라 qcow 디스크를 옮길 수 없던 버그를 수정했습니다.

### Docker Community Edition 17.09.0-ce-mac35 2017-10-06

* 버그 수정

    - 경우에 따라 Docker For Mac을 시작할 수 없던 문제를 수정했습니다. 간혹 vpnkit 프로세스를 종료시키던 libgmp의 사용을 제거했습니다.

### Docker Community Edition 17.09.0-ce-mac33 2017-10-03

- 기존 Docker For Mac 데이터가 있으면 Toolbox 마이그레이션 도우미를 표시하지 않습니다.

### Docker Community Edition 17.09.0-ce-mac32 2017-10-02

* 업그레이드

    - [Docker 17.09.0-ce](https://github.com/docker/docker-ce/releases/tag/v17.09.0-ce)
    - [Docker Compose 1.16.1](https://github.com/docker/compose/releases/tag/1.16.1)
    - [Docker Machine 0.12.2](https://github.com/docker/machine/releases/tag/v0.12.2)
    - [Docker Credential Helpers 0.6.0](https://github.com/docker/docker-credential-helpers/releases/tag/v0.6.0)
    - Linux Kernel 4.9.49
    - AUFS 20170911
    - DataKit 업데이트(High Sierra의 불안정 문제 수정)

* 새 기능

    - 데몬 옵션 유효성 검사를 추가했습니다.
    - VPNKit: ping 지원을 추가했습니다!
    - VPNKit: 타임아웃을 조정하거나 아예 비활성화할 수 있도록 slirp/port-max-idle-timeout을 추가했습니다.
    - VPNKit: 이제 모든 곳에서 브리지 모드가 기본값입니다.
    - 투명 프록시가 macOS 시스템 프록시(정의된 경우)를 직접 사용합니다.
    - 이제 GUI 설정을 ~/Library/Group\ Containers/group.com.docker/settings.json에 저장합니다. daemon.json은 이제 ~/.docker/에 있는 파일입니다.
    - 이제 Hyperkit이 사용하는 기본 IP 주소가 사용 중인 네트워크와 충돌하면 변경할 수 있습니다.

* 버그 수정과 사소한 변경

    - High Sierra의 불안정 문제를 수정했습니다(docker/for-mac#2069, docker/for-mac#2062, docker/for-mac#2052, docker/for-mac#2029, docker/for-mac#2024).
    - 비밀번호 인코딩/디코딩을 수정했습니다(docker/for-mac#2008, docker/for-mac#2016, docker/for-mac#1919, docker/for-mac#712, docker/for-mac#1220).
    - 커널: TASK_XACCT와 TASK_IO_ACCOUNTING을 활성화했습니다(docker/for-mac#1608).
    - VM의 로그를 더 자주 순환합니다.
    - VPNKit: 서버가 되돌려 보내는 오류 메시지를 지원하도록 프로토콜을 변경했습니다.
    - VPNKit: 해당 TCP 연결이 5분 넘게 유휴 상태이면 소켓이 누수되던 버그를 수정했습니다([docker/for-mac#1374](https://github.com/docker/for-mac/issues/1374) 관련).
    - VPNKit: Unix 도메인 소켓 연결에 관한 로깅을 개선했습니다.
    - VPNKit: int 또는 bool 데이터베이스 키에서 공백을 자동으로 제거합니다.
    - 진단을 취소할 수 있으며 도움말 정보를 개선했습니다. docker/for-mac#1134, docker/for-mac#1474 이슈를 해결합니다.
    - docker-cloud 저장소와 조직의 페이지 나누기를 지원합니다. docker/for-mac#1538 이슈를 해결합니다.

### Docker Community Edition 17.06.2-ce-mac27 2017-09-06

**업그레이드**

- [Docker 17.06.2-ce](https://github.com/docker/docker-ce/releases/tag/v17.06.2-ce)
- [Docker Machine 0.12.2](https://github.com/docker/machine/releases/tag/v0.12.2)

### Docker Community Edition 17.06.1-ce-mac24, 2017-08-21

**업그레이드**

- [Docker 17.06.1-ce-rc1](https://github.com/docker/docker-ce/releases/tag/v17.06.1-ce-rc1)
- Linux Kernel 4.9.36
- AUFS 20170703

**버그 수정과 사소한 변경**

- DNS를 수정했습니다. [docker/for-mac#1763](https://github.com/docker/for-mac/issues/176), [docker/for-mac#1811](https://github.com/docker/for-mac/issues/1811), [docker/for-mac#1803](https://github.com/docker/for-mac/issues/1803) 이슈를 해결합니다.

- 불필요한 VM 재부팅을 방지합니다(프록시 제외 항목을 변경했지만 프록시가 설정되지 않은 경우). [docker/for-mac#1809](https://github.com/docker/for-mac/issues/1809), [docker/for-mac#1801](https://github.com/docker/for-mac/issues/1801) 이슈를 해결합니다.

### Docker Community Edition 17.06.0-ce-mac18, 2017-06-28s

**업그레이드**

- [Docker 17.06.0-ce](https://github.com/docker/docker-ce/releases/tag/v17.06.0-ce)
- [Docker Credential Helpers 0.5.2](https://github.com/docker/docker-credential-helpers/releases/tag/v0.5.2)
- [Docker Machine 0.12.0](https://github.com/docker/machine/releases/tag/v0.12.0)
- [Docker compose 1.14.0](https://github.com/docker/compose/releases/tag/1.14.0)
- qcow-tool v0.10.0(`compact`의 성능 개선: mirage/ocaml-qcow#94)
- OSX Yosemite 10.10을 사용 중단으로 표시했습니다.
- Linux Kernel 4.9.31

**새 기능**

- Docker Cloud 통합: 로컬 CLI에서 원격 Swarm을 제어하고 저장소를 볼 수 있습니다.
- 자격 증명 저장소를 사용하지 않도록 하는 GUI 옵션을 추가했습니다.
- 모든 설정을 잃지 않고 Docker 데이터를 재설정하는 GUI 옵션을 추가했습니다([docker/for-mac#1309](https://github.com/docker/for-mac/issues/1309) 해결).
- 호스트의 실험적 DNS 이름 `docker.for.mac.localhost`를 추가했습니다.
- 레지스트리 접근을 인증하는 클라이언트(즉 "login") 인증서를 지원합니다([docker/for-mac#1320](https://github.com/docker/for-mac/issues/1320) 해결).
- OSXFS: 엄격한 일관성이 필요하지 않을 때 macOS 마운트의 성능을 높이는 `cached` 마운트 플래그를 지원합니다.

**버그 수정과 사소한 변경**

- 애플리케이션을 시작할 때 HTTP(S) 프록시 설정을 다시 동기화합니다.
- `localhost`로 된 시스템 프록시 설정을 올바르게 해석합니다([docker/for-mac#1511](https://github.com/docker/for-mac/issues/1511) 참고).
- 이제 Docker for Mac에 포함된 모든 Docker 바이너리에 서명합니다.
- 고래 메뉴에 모든 Docker Cloud 조직과 저장소를 표시합니다([docker/for-mac#1538](https://github.com/docker/for-mac/issues/1538) 해결).
- OSXFS: 읽기와 쓰기 등 많은 일반 작업의 지연 시간을 약 25% 개선했습니다.
- 텍스트 테이블 보기를 선택한 상태에서 창을 다시 열면 GUI가 비정상 종료되던 문제를 수정했습니다([docker/for-mac#1477](https://github.com/docker/for-mac/issues/1477) 해결).
- 기본값으로 재설정하거나 제거할 때 `config.json`과 `osxkeychain` 자격 증명도 제거합니다.
- VirtualBox 제거 요구 사항을 더 자세히 설명합니다([docker/for-mac#1343](https://github.com/docker/for-mac/issues/1343)).
- [docker/for-mac#17](https://github.com/docker/for-mac/issues/17)을 개선하기 위해 절전 모드에서 깨어난 뒤 시간 동기화를 요청합니다.
- VPNKit: DNS 타임아웃 처리를 개선했습니다([docker/for-mac#202](https://github.com/docker/vpnkit/issues/202) 해결).
- VPNKit: 기본적으로 DNSServiceRef API를 사용합니다(새로 설치하거나 공장 초기화한 뒤에만 활성화됨).
- 애플리케이션이 비정상 종료될 때 공장 기본값으로 재설정하는 버튼을 추가했습니다.
- 이제 Toolbox 가져오기 대화 상자의 기본값이 "Skip"입니다.
- Docker 클라이언트 요청이 원시 스트림으로 업그레이드될 때 버퍼링된 데이터가 올바르게 처리됩니다.
- 실험적 기능 처리와 관련된 오류 메시지를 출력에서 제거했습니다.
- 사용자 홈 디렉터리가 외장 드라이브에 있어도 `vmnetd`가 비정상 종료되지 않습니다.
- 설정 데이터베이스 스키마 처리를 개선했습니다.
- 디스크 트리밍이 예상대로 작동합니다.
- 이제 진단 정보에 더 많은 설정 데이터가 포함됩니다.

### Docker Community Edition 17.03.1-ce-mac12, 2017-05-12s

**업그레이드**

- CVE-2017-7308 보안 수정

### Docker Community Edition 17.03.1-ce-mac5, 2017-03-29s

**업그레이드**

- [Docker Credential Helpers 0.4.2](https://github.com/docker/docker-credential-helpers/releases/tag/v0.4.2)

### Docker Community Edition 17.03.0-ce-mac1, 2017-03-02- Docker Community Edition으로 이름 변경

**새 기능**

- Docker Cloud 통합: 로컬 CLI에서 원격 Swarm을 제어하고 저장소를 볼 수 있습니다. 이 기능은 모든 사용자에게 점진적으로 배포될 예정입니다.
- 이제 Docker가 ID를 macOS 키체인에 안전하게 저장합니다.

**업그레이드**

- [Docker 17.03.0-ce](https://github.com/docker/docker/releases/tag/v17.03.0-ce)
- [Docker Compose 1.11.2](https://github.com/docker/compose/releases/tag/1.11.2)
- [Docker Machine 0.10.0](https://github.com/docker/machine/releases/tag/v0.10.0)
- Linux kernel 4.9.12

**버그 수정과 사소한 변경**

- 고급 하위 패널의 링크로 잘못된 daemon.json을 재설정할 수 있습니다.
- 디스크 이미지를 옮길 때 더 많은 옵션을 제공합니다.
- 실험적 기능으로 연결되는 링크를 추가했습니다.
- 파일 공유와 데몬 테이블의 빈 필드를 편집할 수 있습니다.
- 설정 창에서 재시작 버튼을 숨깁니다.
- 앱에 포커스가 없으면 업데이트 창이 숨겨지던 버그를 수정했습니다.
- Linux VM 안에서 포트 4222를 사용하지 않습니다.
- 부팅 인수에 page_poison=1을 추가했습니다.
- 새 디스크 플러시 옵션을 추가했습니다.
- DNS 전달자가 오작동하는 서버의 응답을 무시합니다(docker/for-mac#1025).
- DNS 전달자가 모든 쿼리를 병렬로 보내고 결과를 순서대로 처리합니다.
- DNS 전달자가 일반 검색에 영역(zone)이 있는 서버를 포함합니다(docker/for-mac#997).
- /etc/hosts의 별칭을 파싱합니다(docker/for-mac#983).
- 호스트의 /etc/resolver 디렉터리에 나열된 서버를 통해 DNS 요청을 확인할 수 있습니다.
- vCPU를 64개로 제한합니다.
- 스왑이 마운트되지 않던 문제를 수정했습니다.
- aufs xattr 삭제 문제를 수정했습니다(docker/docker#30245).
- osxfs: 파일이 아닌 항목의 확장 속성을 읽을 때 EPERM을 처리합니다.
- VPNKit: 레이블 포인터를 가리키는 포인터가 포함된 DNS 패킷의 언마샬링을 수정했습니다.
- VPNKit: 캐시에서 보내는 DNS 응답에 Recursion Available 비트를 설정합니다.
- VPNKit: 진단에서 너무 많은 데이터를 캡처하지 않도록 했습니다.
- VPNKit: 가상 이더넷 링크에서 간혹 발생하던 패킷 손실(잘림)의 원인을 수정했습니다.
- HyperKit: 상태를 덤프할 때 VMCS에서 게스트의 물리 주소와 선형 주소를 덤프합니다.
- HyperKit: 커널이 panic=1 인수로 부팅합니다.

### Docker for Mac 1.13.1, 2017-02-09s

**업그레이드**

- [Docker 1.13.1](https://github.com/docker/docker/releases/tag/v1.13.1)
- [Docker Compose 1.11.1](https://github.com/docker/compose/releases/tag/1.11.1)
- Linux kernel 4.9.8

**버그 수정과 사소한 변경**

- 실험적 기능으로 연결되는 링크를 추가했습니다.
- 이제 1.13의 새로운 취소 가능한 작업을 Docker for desktop이 제대로 처리합니다.
- `daemon.json`이 UI에 보기 좋게 렌더링됩니다.
- 고급 하위 패널의 링크로 잘못된 `daemon.json`을 재설정할 수 있습니다.

### Docker for Mac 1.13.0, 2017-01-19s

**업그레이드**

- [Docker 1.13.0](https://github.com/docker/docker/releases/tag/v1.13.0)
- [Docker Compose 1.10](https://github.com/docker/compose/releases/tag/1.10.0)
- [Docker Machine 0.9.0](https://github.com/docker/machine/releases/tag/v0.9.0)
- [Notary 0.4.3](https://github.com/docker/notary/releases/tag/v0.4.3)
- Linux kernel 4.9.4
- qcow-tool 0.7.2

**새 기능**

- 이제 Linux 볼륨의 저장 위치를 옮길 수 있습니다.
- 재부팅할 때 디스크 크기를 회수합니다.
- 이제 파일 공유 경로를 편집할 수 있습니다.
- 메모리를 256MiB 단위로 할당할 수 있습니다.
- 이제 프록시를 완전히 비활성화할 수 있습니다.
- qemu를 사용해 arm, aarch64, ppc64le 아키텍처를 지원합니다.
- docker 데몬의 고급 구성(`daemon.json` 편집)을 위한 전용 환경설정 창을 제공합니다.
- Docker 실험적 모드를 켜고 끌 수 있습니다.
- Split DNS VPN 구성을 더 잘 지원합니다.
- 더 많은 DNS 서버를 사용하고 순서를 지킵니다.

**버그 수정과 사소한 변경**

- docker가 다시 시작되는 동안에는 설정을 편집할 수 없습니다.
- About 상자에서 복사/붙여넣기를 지원합니다.
- 24시간마다 자동 업데이트를 폴링합니다.
- 커널이 vsyscall=emulate 인수로 부팅하며 Moby에서 CONFIG_LEGACY_VSYSCALL을 NONE으로 설정합니다.
- 쓰기 부하가 클 때 발생하던 vsock 교착 상태를 수정했습니다.
- 분석을 사용하지 않도록 설정하면 버그 보고서를 보내기 전에 승인을 요청합니다.
- 검색 도메인을 `DomainName`으로 읽을 수 있던 버그를 수정했습니다.
- HTTP 프록시 설정을 위한 전용 환경설정 창을 제공합니다.
- CPU와 메모리 컴퓨팅 리소스를 위한 전용 환경설정 창을 제공합니다.
- 개인 정보 설정을 일반 환경설정 창으로 옮겼습니다.
- 환영 고래 메뉴를 닫으면 환경설정 창이 사라지던 문제를 수정했습니다.
- HyperKit: 코드를 정리하고 사소한 수정을 했습니다.
- 로깅과 진단을 개선했습니다.
- osxfs: 지연 시간을 개선하기 위해 libev/kqueue로 전환했습니다.
- VPNKit: DNS 처리를 개선했습니다.
- VPNKit: 진단을 개선했습니다.
- VPNKit: 전달된 UDP 데이터그램의 소스 포트 번호가 올바르게 지정됩니다.
- VPNKit: DNS 응답의 로컬 캐시를 추가했습니다.
- VPNKit: 한 요청이 실패해도 동시에 진행 중인 다른 요청은 성공할 수 있습니다.
    예를 들어 IPv6가 작동하지 않아도 IPv4 서버는 작동할 수 있습니다.
- VPNKit: 연결 추적에서 활성 연결 수를 실제보다 적게 추정할 수 있던 버그를 수정했습니다.

## 2016년 안정 릴리스

### Docker for Mac 1.12.5, 2016-12-20s

**업그레이드**

- Docker 1.12.5
- Docker Compose 1.9.0

### 건너뛴 Docker for Mac 1.12.4

1.12.4 안정 릴리스는 배포하지 않았습니다.

### Docker for Mac 1.12.3, 2016-11-09s

**업그레이드**

- Docker 1.12.3
- Linux Kernel 4.4.27
- Notary 0.4.2
- Docker Machine 0.8.2
- Docker Compose 1.8.1
- 커널 vsock 드라이버 v7
- aufs 20160912

**버그 수정과 사소한 변경**

**일반**

- 설정을 변경하는 동안 고래 애니메이션이 일관되지 않던 문제를 수정했습니다.

- 일부 창이 다른 앱 뒤에 숨겨진 채로 남던 문제를 수정했습니다.

- VM이 올바르게 시작된 뒤에도 Docker 상태가 계속 노란색이거나 애니메이션으로 표시되던 문제를 수정했습니다.

- Docker for Mac이 업데이트되었다고 잘못 보고되던 문제를 수정했습니다.

- 이제 About 상자에 채널을 표시합니다.

- 비정상 종료 보고서를 HockeyApp 대신 Bugsnag로 보냅니다.

- 일부 창이 포커스를 올바르게 가져오지 못하던 문제를 수정했습니다.

- 채널을 전환할 때 컨테이너와 설정을 잃지 않도록 UI를 추가했습니다.

- Toolbox를 가져오기 전에 디스크 용량을 확인합니다.

- `etc/ssl/certs/ca-certificates.crt`의 인증서를 가져옵니다.

- disk: 데이터베이스와 유사한 워크로드를 위해 "flush" 동작을 구성할 수 있게 했습니다. 이를 통해 1.12.1의 성능 회귀를 우회합니다.

**네트워킹**

- Proxy: 컨테이너를 다시 시작할 때 시스템 프록시 설정이나 사용자 지정 프록시 설정이 적용되도록 수정했습니다.

- DNS: 호스트에서 사용하는 UDP 소켓 수를 줄였습니다.

- VPNkit: 호스트의 소켓이 고갈되지 않도록 연결 제한 코드를 개선했습니다.

- UDP: 구성된 macOS 커널 한도까지 2035보다 큰 데이터그램을 처리합니다.

- UDP: 전달을 더 견고하게 했습니다. 중지하는 대신 패킷을 버리고 계속 진행합니다.

**파일 공유**

- osxfs: 읽기 전용이거나 모드가 0인 파일에서 chown이 금지되던 문제를 수정했습니다([docker/for-mac#117](https://github.com/docker/for-mac/issues/117), [docker/for-mac#263](https://github.com/docker/for-mac/issues/263), [docker/for-mac#633](https://github.com/docker/for-mac/issues/633) 해결).

- osxfs: 일부 읽기가 끝없이 실행되던 경쟁 상태를 수정했습니다.

- osxfs: 비정상 종료를 일으킬 수 있는 동시 볼륨 마운트 경쟁 상태를 수정했습니다.

**Moby**

- memlock의 기본 ulimit을 늘렸습니다([docker/for-mac#801](https://github.com/docker/for-mac/issues/801) 해결).

### Docker for Mac 1.12.1, 2016-09-16

**새 기능**

* macOS 10.12 Sierra를 지원합니다.

**업그레이드**

* Docker 1.12.1
* Docker machine 0.8.1
* Linux kernel 4.4.20
* aufs 20160905

**버그 수정과 사소한 변경**

**일반**

* UI가 com.docker.vmnetd와 통신할 때 발생하던 통신 결함을 수정했습니다.
    [docker/for-mac#90](https://github.com/docker/for-mac/issues/90) 이슈를 해결합니다.

* `docker-diagnose`: 진단을 캡처한 시간을 표시하고 기록합니다.

* `com.docker.vmnetd`에서 컨테이너 폴더를 계산하지 않습니다.
    [docker/for-mac#47](https://github.com/docker/for-mac/issues/47) 이슈를 해결합니다.

* BlueStacks가 설치되어 있으면 사용자에게 경고합니다(커널 패닉 가능성).

* 자동 업데이트 간격을 1시간에서 24시간으로 변경했습니다.

* Zsh 자동 완성을 포함합니다.

* UI를 수정했습니다.

**네트워킹**

* VPNKit이 검색 도메인을 지원합니다.

* slirp: 외부 DNS 서버를 최대 8개까지 지원합니다.

* slirp: UDP NAT에서 사용하는 소켓 수를 줄이고, NAT 규칙이 예상보다 일찍 타임아웃될 가능성을 줄였습니다.

* 이제 컨테이너 안에서 `/etc/hosts`의 항목을 확인할 수 있습니다.

* `0.0.0.0`과 `127.0.0.1` 이외의 호스트 주소에 포트를 바인딩할 수 있습니다.
    [docker/for-mac#68](https://github.com/docker/for-mac/issues/68)에 보고된 문제를 해결합니다.

* Mac 시스템 구성 데이터베이스를 사용해 DNS를 감지합니다.

**파일 공유(osxfs)**

* 스레드 누수를 수정했습니다.

* 아직 열려 있는 이전 디렉터리와 이름이 같은 새 디렉터리가 오작동하던 문제를 수정했습니다.

* 이제 이름 변경 이벤트가 DELETE 및/또는 MODIFY `inotify` 이벤트를 트리거합니다(이제 TextEdit으로 저장할 수 있음).

* `inotify` 실패와 비정상 종료를 일으키던 문제를 수정했습니다.

* 디렉터리 파일 디스크립터 누수를 수정했습니다.

* 소켓 `chowns`를 수정했습니다.

**Moby**

* 기본 `sysfs` 설정을 사용하며 transparent huge pages를 비활성화했습니다.

* 컨테이너에서 `systemd`를 지원하기 위해 `cgroup`을 마운트합니다.

* Moby의 `fs.file-max`를 524288로 늘렸습니다.

* Moby 진단을 수정하고 커널을 업데이트했습니다.

**HyperKit**

* `dtrace` 지원과 잠금 수정을 포함해 HyperKit을 업데이트했습니다.

### Docker for Mac 2016-08-11 1.12.0-a 수정 릴리스에는 osxfs 개선 사항이 포함됩니다.

수정된 문제는 컨테이너에서 apt-get과 npm이 실패하거나, inotify 이벤트가 누락되거나, 예기치 않게 마운트가 해제되는 증상으로 나타났을 수 있습니다.

**버그 수정**

* osxfs: 이름이 변경된 디렉터리의 하위 항목에 접근하지 못하던 문제를 수정했습니다(증상: npm 실패, apt-get 실패).

* osxfs: 일부 ATTRIB 및 CREATE inotify 이벤트가 전달되지 않고 다른 inotify 이벤트가 중지되던 문제를 수정했습니다.

* osxfs: 마운트된 디렉터리의 상위 디렉터리가 마운트되면 모든 inotify 이벤트가 중지되던 문제를 수정했습니다.

* osxfs: 다른 마운트 아래에 마운트된 볼륨이 저절로 마운트 해제되던 문제를 수정했습니다.

### Docker for Mac 1.12.0, 2016-07-28 안정 릴리스

**구성 요소**

* Docker 1.12.0
* Docker Machine 0.8.0
* Docker Compose 1.8.0
