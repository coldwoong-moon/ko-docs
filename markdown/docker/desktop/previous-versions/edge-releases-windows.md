<!-- 원문: https://docs.docker.com/desktop/previous-versions/edge-releases-windows/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Desktop for Windows Edge 릴리스 노트

이 페이지에는 Docker Desktop Edge 릴리스에 관한 정보가 있습니다. Edge 릴리스를 사용하면 최신 기능을 먼저 사용해 볼 수 있습니다. 일부 기능은 실험적일 수 있으며, 일부는 Stable 릴리스에 포함되지 않을 수도 있습니다.

Docker Desktop 시스템 요구 사항은 [설치하기 전에 알아야 할 사항](../setup/install/windows-install.md#system-requirements)을 참고하세요.

## Docker Desktop Community 2.5.4

2020-12-07

### 업그레이드

- [Docker Engine 20.10.0-rc2](https://github.com/docker/docker-ce/blob/master/CHANGELOG.md#20100)
- [Go 1.15.6](https://github.com/golang/go/issues?q=milestone%3AGo1.15.6+label%3ACherryPickApproved+)

### 버그 수정과 사소한 변경

- 현재 사용자가 관리자가 아닐 때 백그라운드 업데이트가 실패하던 문제를 수정했습니다.
- hyperkit의 CPU 사용량을 줄이기 위해 커널을 [4.19.121](https://hub.docker.com/layers/docker/for-desktop-kernel/4.19.121-2a1dbedf3f998dac347c499808d7c7e029fbc4d3-amd64/images/sha256-4e7d94522be4f25f1fbb626d5a0142cbb6e785f37e437f6fd4285e64a199883a?context=repo)로 다운그레이드했습니다. [docker/for-mac#5044](https://github.com/docker/for-mac/issues/5044) 문제를 해결했습니다.

## Docker Desktop Community 2.5.3

2020-11-30

### 업그레이드

- [Compose CLI v1.0.3](https://github.com/docker/compose-cli/releases/tag/v1.0.3)

## Docker Desktop Community 2.5.2

2020-11-26

### 새 기능

- 세 자리 버전 번호를 사용합니다.
- Docker Desktop 2.5.2부터는 업데이트를 델타 패치로 적용하므로 업데이트 크기가 훨씬 작아집니다.

### 버그 수정과 사소한 변경

- `-v /var/run/docker.sock:`을 사용하여 존재하지 않는 컨테이너를 시작하려 할 때 발생하던 예기치 않은 EOF 오류를 수정했습니다. [docker/for-mac#5025](https://github.com/docker/for-mac/issues/5025) 이슈를 참고하세요.

## Docker Desktop Community 2.5.1.0

2020-11-18

이 릴리스에는 Kubernetes 업그레이드가 포함되어 있습니다. Docker Desktop을 설치하면 로컬 Kubernetes 클러스터가 재설정됩니다.

### 업그레이드

- [Docker Engine 20.10.0-rc1](https://github.com/docker/docker-ce/blob/master/CHANGELOG.md#20100)
- [Compose CLI v1.0.2](https://github.com/docker/compose-cli/releases/tag/v1.0.2)
- [Snyk v1.424.4](https://github.com/snyk/snyk/releases/tag/v1.424.4)
- [Kubernetes 1.19.3](https://github.com/kubernetes/kubernetes/releases/tag/v1.19.3)

### 버그 수정과 사소한 변경

- 'Run Diagnostics'의 이름을 'Get support'로 바꿨습니다.
- WSL 2 백엔드에서 일부 네트워크 플러그인을 로드하지 못해 Docker 데몬이 비정상 종료될 수 있던 문제를 수정했습니다.
- 존재하지 않는 컨테이너를 시작하려 할 때 발생하던 예기치 않은 EOF 오류를 수정했습니다. [docker/for-mac#5025](https://github.com/docker/for-mac/issues/5025) 이슈를 참고하세요.

## Docker Desktop Community 2.4.2.0

2020-10-19

### 새 기능

- Docker Hub에서 [취약점 스캔](../../docker-hub/repos/manage/vulnerability-scanning.md)을 활성화했다면 이제 스캔 결과가 Docker Desktop에 표시됩니다.

### 업그레이드

- [Docker Engine 20.10.0 beta1](https://github.com/docker/docker-ce/blob/0fc7084265b3786a5867ec311d3f916af7bf7a23/CHANGELOG.md)
- [Docker Compose CLI - 0.1.22](https://github.com/docker/compose-cli/releases/tag/v0.1.22)
- [Linux kernel 5.4.39](https://hub.docker.com/layers/linuxkit/kernel/5.4.39-f39f83d0d475b274938c86eaa796022bfc7063d2/images/sha256-8614670219aca0bb276d4749e479591b60cd348abc770ac9ecd09ee4c1575405?context=explore)
- [Kubernetes 1.19.2](https://github.com/kubernetes/kubernetes/releases/tag/v1.19.2)
- [Go 1.15.2](https://github.com/golang/go/issues?q=milestone:Go1.15.2+label:CherryPickApproved)

* 사용 중단

    - 더 이상 Windows 1703(빌드 15063)에 Docker Desktop을 설치할 수 없습니다.

### 버그 수정과 사소한 변경

- 간헐적으로 WSL 2 백엔드가 시작되지 않을 수 있던 문제를 수정했습니다.
- NFS 마운트와 관련된 문제를 수정했습니다. [docker/for-mac#4958](https://github.com/docker/for-mac/issues/4958) 이슈를 참고하세요.
- http 프록시 제외 목록에 `localhost`나 `127.0.0.1` 같은 항목이 있을 때 발생하던 문제를 수정했습니다. [docker/for-win#8750](https://github.com/docker/for-win/issues/8750) 문제를 해결했습니다.
- 이제 WSL 통합 프로세스가 예기치 않게 중지되면 계속 반복해서 재시작을 시도하는 대신 사용자에게 알리고, 사용자가 재시작 여부를 결정할 수 있습니다. [docker/for-win#8968](https://github.com/docker/for-win/issues/8968) 문제를 해결했습니다.
- 부하가 클 때 컨테이너 로그가 지연되던 문제를 수정했습니다. [docker/for-win#8216](https://github.com/docker/for-win/issues/8216) 문제를 해결했습니다.
- 진단: Kubernetes가 손상된 상태일 때 멈추지 않도록 했습니다.
- 파일을 컨테이너에 공유할 때(예: `docker run -v ~/.gitconfig`) Docker Desktop이 상위 디렉터리를 감시하지 않습니다. [docker/for-mac#4981](https://github.com/docker/for-mac/issues/4981) 문제를 해결했습니다.
- 컨테이너를 시작할 때 항상 파일 시스템 캐시를 동기적으로 플러시합니다. [docker/for-mac#4943](https://github.com/docker/for-mac/issues/4943) 이슈를 참고하세요.

## Docker Desktop Community 2.4.1.0

2020-10-01

### 업그레이드

- [Docker Compose CLI - 0.1.18](https://github.com/docker/compose-cli)
- [Docker Compose 1.27.4](https://github.com/docker/compose/releases/tag/1.27.4)
- [Snyk v1.399.1](https://github.com/snyk/snyk/releases/tag/v1.399.1)
- [Docker Engine 19.03.13](https://github.com/docker/docker-ce/releases/tag/v19.03.13)

### 버그 수정과 사소한 변경

- 사용자 이름에 공백이 있을 때 설치 프로그램 로그 파일의 기본 위치 경로가 잘못되던 문제를 수정했습니다. [docker/for-win#7941](https://github.com/docker/for-win/issues/7941) 문제를 해결했습니다.

## Docker Desktop Community 2.3.7.0

2020-09-17

### 새 기능

- [Amazon ECR Credential Helper](https://github.com/awslabs/amazon-ecr-credential-helper/releases/tag/v0.4.0)

### 업그레이드

- [Docker ACI integration 0.1.15](https://github.com/docker/aci-integration-beta/releases/tag/v0.1.15)
- [Snyk v0.393.0](https://github.com/snyk/snyk/releases/tag/v1.393.0)

### 버그 수정과 사소한 변경

**WSL 2**

- 간헐적으로 백엔드가 시작되지 않던 문제를 수정했습니다.
- glibc가 호환되지 않을 때 발생하던 프록시 비정상 종료를 수정했습니다. [docker/for-win#8183](https://github.com/docker/for-win/issues/8183) 이슈를 참고하세요.
- Docker Desktop을 재시작하면 컨테이너에 마운트된 파일이 삭제될 수 있던 문제를 수정했습니다.
- 단일 파일이 컨테이너에 마운트되어 있을 때 Docker Desktop을 재시작하면 파일이 잘리던 문제를 수정했습니다. [docker/for-win#8439](https://github.com/docker/for-win/issues/8439) 이슈를 참고하세요.

**기타 수정 사항**

- 저수준 디버깅에 사용하는 VM 디버그 셸을 수정했습니다.
- Go 1.15 클라이언트와의 호환성을 수정했습니다. [docker/for-mac#4855](https://github.com/docker/for-mac/issues/4855) 이슈를 참고하세요.
- `docker container inspect`와 `docker volume inspect`에 `/host_mnt` 경로가 노출되지 않도록 했습니다. [docker/for-mac#4859](https://github.com/docker/for-mac/issues/4859) 문제를 해결했습니다.
- 부하가 클 때 컨테이너 로그가 지연되던 문제를 수정했습니다. [docker/for-win#8216](https://github.com/docker/for-win/issues/8216) 이슈를 참고하세요.

### 알려진 문제

- i386 이미지에서 `clock_gettime64` 시스템 호출이 `ENOSYS`가 아니라 `EPERM`을 반환합니다. 이 문제를 우회하려면 `--privileged` 플래그를 사용하여 `seccomp`를 비활성화하세요. [docker/for-win#8326](https://github.com/docker/for-win/issues/8326) 이슈를 참고하세요.

## Docker Desktop Community 2.3.6.2

2020-09-09

### 업그레이드

- [Docker Compose 1.27.0](https://github.com/docker/compose/releases/tag/1.27.0)

### 버그 수정과 사소한 변경

- WSL 2의 마운트 섀도잉 문제를 수정했습니다. [docker/for-win#8183](https://github.com/docker/for-win/issues/8183), [docker/for-win#8316](https://github.com/docker/for-win/issues/8316) 이슈를 참고하세요.

## Docker Desktop Community 2.3.6.0

2020-09-01

### 새 기능

- Snyk와의 파트너십을 통해 Docker Desktop에 Docker 로컬 이미지의 취약점 스캔을 도입했습니다.
- Docker ECS 플러그인이 ECS 클라우드 통합으로 대체되었습니다.
- Docker UI:

    - 이제 Images 보기에 검색과 필터 옵션이 있습니다.
    - 이제 Remote repositories 드롭다운 메뉴를 사용하여 이미지를 Docker Hub에 푸시할 수 있습니다.

### 업그레이드

- [Alpine 3.12](https://alpinelinux.org/posts/Alpine-3.12.0-released.html)
- [Kubernetes 1.18.8](https://github.com/kubernetes/kubernetes/releases/tag/v1.18.8)

### 버그 수정과 사소한 변경

- Docker Desktop과 다른 WSL 2 배포판의 통합 문제를 수정했습니다. [docker/for-win#6894](https://github.com/docker/for-win/issues/6894) 이슈를 참고하세요.
- 짧은 이름의 DNS 확인을 수정했습니다. [docker/for-win#4425](https://github.com/docker/for-win/issues/4425) 이슈를 참고하세요.

## Docker Desktop Community 2.3.5.1

2020-08-25

### 버그 수정과 사소한 변경

- 바인드 마운트를 사용하는 컨테이너가 있는 상태에서 Docker Desktop을 중지하면 WSL 2 통합이 손상되던 문제를 수정했습니다. [docker/for-win#8164](https://github.com/docker/for-win/issues/8164) 이슈를 참고하세요.

## Docker Desktop Community 2.3.5.0

2020-08-20

### 새 기능

- 이제 대시보드의 **Images** 보기에서 Docker Hub의 이미지를 다룰 수 있습니다. Docker Hub에서 특정 태그를 지정하여 원격 저장소를 풀하거나 Docker Hub 페이지에서 저장소의 세부 정보를 볼 수 있습니다. 새 Images 보기에 접근하려면 Docker 메뉴에서 **Dashboard** > **Images**를 선택합니다.

- 이제 공장 기본값으로 재설정하면 Docker Desktop이 기본적으로 BuildKit을 활성화합니다. 이전 docker build 환경으로 되돌리려면 **Preferences** > **Docker Engine**으로 이동한 다음 BuildKit 기능을 비활성화합니다.

- 이제 Docker Desktop이 최신 업데이트가 적용된 Windows 10 버전 1903과 1909의 WSL 2에서 실행하는 것을 지원합니다(기존에 지원하던 버전 2004에 추가). 따라서 해당 빌드의 Windows 10 Home에도 Docker Desktop을 설치할 수 있습니다.

### 업그레이드

- [Go 1.14.7](https://github.com/golang/go/issues?q=milestone:Go1.14.7+label:CherryPickApproved)
- [Docker ECS integration v1.0.0-beta.5](https://github.com/docker/ecs-plugin/releases/tag/v1.0.0-beta.5)
- [Docker Engine 19.03.13-beta2](https://github.com/docker/docker-ce/releases/tag/v19.03.13-beta2)
- [Docker ACI integration 0.1.12](https://github.com/docker/aci-integration-beta/releases/tag/v0.1.12)

### 버그 수정과 사소한 변경

- **Dashboard**를 고래 메뉴의 맨 위로 옮겼습니다.
- 이제 시스템 트레이 아이콘이 다크 모드와 라이트 모드에 반응합니다. [docker/for-win#4113](https://github.com/docker/for-win/issues/4113) 이슈를 참고하세요.
- `dockerd`가 비정상 종료될 때의 오류 처리를 개선했습니다.
- **Images** 보기의 사소한 버그를 수정했습니다.

## Docker Desktop Community 2.3.4.0

2020-07-28

### 새 기능

- Docker Desktop이 Docker Dashboard에 새로운 **Images** 보기를 도입했습니다. 사용자는 Images 보기에서 디스크에 있는 Docker 이미지 목록을 보고, 이미지를 컨테이너로 실행하고, Docker Hub에서 이미지의 최신 버전을 풀하고, 이미지를 검사하고, 필요 없는 이미지를 디스크에서 제거할 수 있습니다.

    새 Images 보기에 접근하려면 Docker 메뉴에서 **Dashboard** > **Images**를 선택합니다.

### 업그레이드

- [Docker ECS integration v1.0.0-beta.4](https://github.com/docker/ecs-plugin/releases/tag/v1.0.0-beta.4)
- [Kubernetes 1.18.6](https://github.com/kubernetes/kubernetes/releases/tag/v1.18.6)

### 버그 수정과 사소한 변경

- Windows 기본 앱 모드에 따라 UI가 다크 테마 또는 라이트 테마로 바뀝니다.
- 대시보드에서 컨테이너 로그를 복사할 때 더 이상 ANSI 색상 코드가 클립보드에 복사되지 않습니다.

## Docker Desktop Community 2.3.3.2

2020-07-21

### 업그레이드

- [Docker ECS integration v1.0.0-beta.2](https://github.com/docker/ecs-plugin/releases/tag/v1.0.0-beta.2)
- [Docker ACI integration 0.1.10](https://github.com/docker/aci-integration-beta/releases/tag/v0.1.10)

## Docker Desktop Community 2.3.3.1

2020-07-10

### 버그 수정과 사소한 변경

- WSL 2에서 ECS 플러그인이 보이지 않던 버그를 수정했습니다.

## Docker Desktop Community 2.3.3.0

2020-07-09

### 업그레이드

- Docker ECS 통합 v1.0.0-beta.1의 베타 릴리스.
- [Docker ACI integration v0.1.7](https://github.com/docker/aci-integration-beta/releases/tag/v0.1.7)
- [Docker Compose 1.26.2](https://github.com/docker/compose/releases/tag/1.26.2)

### 버그 수정과 사소한 변경

- Compose-on-Kubernetes가 더 이상 Docker Desktop 설치 프로그램에 포함되지 않습니다. compose-on-kubernetes [릴리스 페이지](https://github.com/docker/compose-on-kubernetes/releases)에서 별도로 다운로드할 수 있습니다.

## Docker Desktop Community 2.3.2.1

2020-06-29

### 보안

- Windows용 Docker Desktop Edge 2.3.2.0에서 Docker API가 기본적으로 모든 인터페이스의 임의 포트에 노출되던 회귀 문제를 수정했습니다.

## Docker Desktop Community 2.3.2.0

2020-06-25

### 업그레이드

- [Docker 19.03.12](https://github.com/docker/docker-ce/releases/tag/v19.03.12)
- [Docker Compose 1.26.0](https://github.com/docker/compose/releases/tag/1.26.0)
- [Kubernetes 1.18.3](https://github.com/kubernetes/kubernetes/releases/tag/v1.18.3)
- [Docker ACI 통합](../../retired.md)의 베타 릴리스

### 버그 수정과 사소한 변경

- Docker `daemon.json` 안에 `hosts`가 지정되어 있을 때의 애플리케이션 시작 문제를 수정했습니다. [docker/for-win#6895](https://github.com/docker/for-win/issues/6895#issuecomment-637429117) 이슈를 참고하세요.
- Windows 컨테이너의 대시보드에서 CLI를 여는 기능을 수정했습니다. [docker/for-win#7079](https://github.com/docker/for-win/issues/7079) 이슈를 참고하세요.
- 설정에서 존재하지 않는 드라이브의 폴더를 추가하면 빈 항목이 생기던 문제를 수정했습니다. [docker/for-win#6797](https://github.com/docker/for-win/issues/6797) 이슈를 참고하세요.
- Windows를 WSL 2를 지원하는 버전으로 업데이트할 때 이전 Hyper-V VM이 구성 파일을 잠그던 문제를 수정했습니다.
- 애플리케이션을 작업 표시줄에 고정하고 클릭하면 Docker가 이미 실행 중일 때 컨테이너 보기가 열립니다.
- 이제 시스템 트레이의 Docker 아이콘을 마우스 왼쪽 버튼으로 클릭하면 대시보드의 컨테이너 보기가 열립니다. [docker/for-win#6650](https://github.com/docker/for-win/issues/6650) 이슈를 참고하세요.
- 다른 프로그램이 `localhost:2375`를 사용 중이면 Docker Desktop이 시작되지 않던 문제를 수정했습니다. [docker/for-win#6929](https://github.com/docker/for-win/issues/6929), [docker/for-win#6961](https://github.com/docker/for-win/issues/6961) 이슈를 참고하세요.
- 이제 Docker 컨텍스트가 Windows와 WSL 2 배포판 사이에서 동기화됩니다.
- 이제 Docker Desktop이 `C:\Users\foo`와 `C:/Users/foo` 같은 경로뿐 아니라 `////c/Users/foo` 같은 경로에 대해서도 드라이브를 공유할지 묻습니다.
- 이제 오류가 발생하거나 사용자가 설치를 취소하면 설치 프로그램이 0이 아닌 종료 코드를 반환합니다.
- 공유 볼륨에서 파일 I/O를 수행하는 동안 Docker Desktop이 `Function not implemented` 오류로 실패하던 문제를 수정했습니다. [docker/for-win#5955](https://github.com/docker/for-win/issues/5955) 이슈를 참고하세요.
- 컨테이너 안에서 마운트된 호스트 디렉터리를 바인드 마운트할 때 발생하던 문제를 수정했습니다. [docker/for-win#5089](https://github.com/docker/for-win/issues/5089) 이슈를 참고하세요.
- 레거시 Kubernetes 컨텍스트 `docker-for-desktop`을 제거했습니다. 대신 컨텍스트 `docker-desktop`을 사용해야 합니다. [docker/for-win#5089](https://github.com/docker/for-win/issues/5089) 이슈를 참고하세요.

## Docker Desktop Community 2.3.1.0

2020-05-20

### 업그레이드

- [Docker Compose 1.26.0-rc4](https://github.com/docker/compose/releases/tag/1.26.0-rc4)
- Qemu 4.2.0으로 업그레이드하고 Risc-V 지원을 추가했습니다.

### 버그 수정과 사소한 변경

**Hyper-V**

- 드라이브 심볼릭 링크를 사용하던 설정이 손상되지 않도록 시작할 때 VM에 드라이브 심볼릭 링크를 만듭니다. [docker/for-win#6628](https://github.com/docker/for-win/issues/6628) 문제를 해결했습니다.
- 공유 파일 시스템에 `fallocate`를 구현했습니다. [docker/for-win#6658](https://github.com/docker/for-win/issues/6658#issuecomment-627736820) 이슈를 참고하세요.

**WSL 2**

- CLI가 Docker Desktop 자격 증명 저장소를 사용하도록 구성했습니다.
- Linux 커널을 설치하라고 안내하는 팝업에 재시작 버튼을 추가했습니다.
- 부트스트랩의 안정성을 높였습니다. 경로 변환에 `wslpath`를 사용하지 않으며, 시작할 때 오류가 발생하면 마운트를 다시 시도합니다.

**대시보드**

- 컨테이너 로그가 때때로 잘리던 문제를 수정했습니다. [docker/for-win#5954](https://github.com/docker/for-win/issues/5954) 문제를 해결했습니다.
- WSL 2 Linux 작업 공간에서 배포한 Compose 앱의 `open with vs code` 버튼을 수정했습니다.

**기타 수정 사항**

- 시스템에 이전 버전의 Docker Desktop이나 일부만 제거된 Docker Desktop이 있을 때 설치 프로그램이 비정상 종료되던 문제를 수정했습니다. [docker/for-win/6536 문제를 해결했습니다](https://github.com/docker/for-win/issues/6536).
- 바인드 마운트 소스에 물결표를 사용할 때의 홈 디렉터리 확장을 수정했습니다(예: `-v ~/dir:/vm-dir`).
- 이제 프록시 설정에서 `localhost`와 `127.0.0.1`을 모두 사용하여 호스트의 프록시로 리디렉션할 수 있습니다. [docker/for-win#5715](https://github.com/docker/for-win/issues/5715) 문제를 해결했습니다.
- 백엔드 삭제 알림의 오타를 수정했습니다. [docker/for-win#6739](https://github.com/docker/for-win/issues/6739) 문제를 해결했습니다.
- Docker Desktop이 손상된 Docker CLI 구성 파일을 로드할 때 가끔 발생하던 비정상 종료를 수정했습니다. [docker/for-win#6657](https://github.com/docker/for-win/issues/6657) 문제를 해결했습니다.
- 시스템 트레이 메뉴를 열 때의 지연을 수정했습니다. [docker/for-win#1011](https://github.com/docker/for-win/issues/1011) 문제를 해결했습니다.

### 알려진 문제

**WSL 2**

- Swarm 서비스의 바인드 마운트가 항상 올바르게 복원되지는 않습니다.
- 루트 마운트 지점 밖에 있는 파일(`/mnt/c`, `/tmp`, `/run...` 안의 파일)의 바인드 마운트는 여러 컨테이너가 마운트하면 올바르게 작동하지 않습니다.

## Docker Desktop Community 2.3.0.1

2020-04-28

### 버그 수정과 사소한 변경

- 아직 PowerShell 기반 VM 관리를 사용하는 버전의 사용자에게 제거 과정이 조용히 비정상 종료되어 Docker Desktop이 업그레이드되지 않고 제거되던 업그레이드 버그를 수정했습니다.
- 인터넷에 연결되지 않아 로그인에 실패할 때 발생하던 비정상 종료를 수정했습니다.
- `..` 문자가 있는 공유 볼륨 경로를 처리할 때의 버그를 수정했습니다. [docker/for-win#5375](https://github.com/docker/for-win/issues/5375) 문제를 해결했습니다.
- WSL 2: Docker Desktop이 wsl-distribution이 중지된 것을 감지하고 조치할 수 있는 오류 메시지를 표시합니다.
- [libgit2sharp](https://github.com/libgit2/libgit2sharp)이 공유 볼륨에서 저장소를 클론하지 못하게 하던 `ftruncate`의 버그를 수정했습니다. [docker/for-win#5808](https://github.com/docker/for-win/issues/5808#issuecomment-610996272) 이슈를 참고하세요.
- 경로에 공백이 있을 때 UI에서 Compose 애플리케이션을 시작하거나 중지하지 못하던 버그를 수정했습니다.

## Docker Desktop Community 2.3.0.0

2020-04-20

### 업그레이드

- [Docker Compose 1.25.5](https://github.com/docker/compose/releases/tag/1.25.5)
- [Go 1.13.10](https://github.com/golang/go/issues?q=milestone%3AGo1.13.10+label%3ACherryPickApproved)
- [Linux kernel 4.19.76](https://hub.docker.com/layers/docker/for-desktop-kernel/4.19.76-ce15f646db9b062dc947cfc0c1deab019fa63f96-amd64/images/sha256-6c252199aee548e4bdc8457e0a068e7d8e81c2649d4c1e26e4150daa253a85d8?context=repo)
- LinuxKit [init](https://hub.docker.com/layers/linuxkit/init/1a80a9907b35b9a808e7868ffb7b0da29ee64a95/images/sha256-64cc8fa50d63940dbaa9979a13c362c89ecb4439bcb3ab22c40d300b9c0b597e?context=explore), [runc](https://hub.docker.com/layers/linuxkit/runc/69b4a35eaa22eba4990ee52cccc8f48f6c08ed03/images/sha256-57e3c7cbd96790990cf87d7b0f30f459ea0b6f9768b03b32a89b832b73546280?context=explore), [containerd](https://hub.docker.com/layers/linuxkit/containerd/09553963ed9da626c25cf8acdf6d62ec37645412/images/sha256-866be7edb0598430709f88d0e1c6ed7bfd4a397b5ed220e1f793ee9067255ff1?context=explore)

### 버그 수정과 사소한 변경

> Docker Desktop Edge 2.3.0.0은 [docker/for-win](https://github.com/docker/for-win/issues) GitHub 저장소에 보고된 문제 10건을 수정합니다.

**WSL 2**

- WSL 2 백엔드가 중지되면 이를 감지하고 사용자가 재시작할 수 있게 합니다.
- WSL 2 바인드 마운트에 chmod/chown 지원을 추가했습니다. [docker/for-win#6284](https://github.com/docker/for-win/issues/6284) 문제를 해결했습니다.
- 포트를 노출할 때의 경쟁 상태를 수정했습니다.
- WSL 2 대화 상자가 다른 창을 가로막지 않도록 했습니다.
- BIOS에서 가상화가 활성화되어 있는지 확인하는 검사를 추가했습니다.

**파일 공유**

- 공유 폴더의 상위 디렉터리 이름을 바꾸면 잘못된 `File not found` 오류가 발생하던 버그를 수정했습니다. [docker/for-win#6200](https://github.com/docker/for-win/issues/6200) 문제를 해결했습니다.
- 루트 폴더 이름이 문자 하나와 숫자 두 개로 되어 있으면 Docker Compose가 볼륨 안에 디렉터리를 만들지 못하던 버그를 수정했습니다. [docker/for-win#6248](https://github.com/docker/for-win/issues/6248) 문제를 해결했습니다.
- 부하가 걸린 상태에서 컨테이너가 재시작될 때 컨테이너가 공유 볼륨의 파일 업데이트를 보지 못하던 버그를 수정했습니다. [docker/for-win#5530](https://github.com/docker/for-win/issues/5530#issuecomment-608804192) 문제를 해결했습니다.
- 호스트 경로가 VM 경로로 잘못 변환되던 버그를 수정했습니다. [docker/for-win#6209](https://github.com/docker/for-win/issues/6209) 문제를 해결했습니다.
- 긴 경로(260자 초과)에서 파일 이벤트를 받을 때의 버그를 수정했습니다. [docker/for-win#6337](https://github.com/docker/for-win/issues/6337) 문제를 해결했습니다.

**기타 수정 사항**

- Kubernetes 컨텍스트가 유효하지 않을 때 컨테이너가 UI에서 사라지던 버그를 수정했습니다. [docker/for-win#6037](https://github.com/docker/for-win/issues/6037) 문제를 해결했습니다.
- Windows 이벤트 로그를 Docker Desktop 로그 파일로 복사할 때의 필터링을 수정했습니다. [docker/for-win#6258](https://github.com/docker/for-win/issues/6258) 문제를 해결했습니다.
- `vpnkit-bridge`의 핸들 누수를 수정했습니다. [docker/for-win#5841](https://github.com/docker/for-win/issues/5841) 문제를 해결했습니다.
- Docker Desktop 가상 스위치를 제거할 때의 버그를 수정했습니다.
- Docker Desktop UI에 Stable 채널 링크를 추가했습니다.
- 내장 Linux 커널에서 IPv6를 다시 활성화하여 IPv6 주소에서 수신 대기하는 기능이 다시 작동합니다. [docker/for-win#6206](https://github.com/docker/for-win/issues/6206), [docker/for-mac#4415](https://github.com/docker/for-mac/issues/4415) 문제를 해결했습니다.
- 내장 터미널의 크기를 조절할 수 있게 했습니다.
- 애플리케이션을 재시작해야만 Docker 엔진 API의 "expose on TCP" 설정이 반영되던 버그를 수정했습니다. 이제 Apply 버튼을 클릭하면 설정이 적용됩니다.
- 사용자 이름에 공백이 있으면 진단 정보 업로드가 실패하던 버그를 수정했습니다.

## Docker Desktop Community 2.2.3.0

2020-04-02

### 업그레이드

- [Docker 19.03.8](https://github.com/docker/docker-ce/releases/tag/v19.03.8)
- [Docker Compose 1.26.0-rc3](https://github.com/docker/compose/releases/tag/1.26.0-rc3)
- [Linux 4.19.76](https://hub.docker.com/layers/docker/for-desktop-kernel/4.19.76-4e5d9e5f3bde0abf236f97e4a81b029ae0f5f6e7-amd64/images/sha256-11dc0f6ee3187088219ba1463ebb378f5093a7d98f176ddfd62dd6b741c2dd2d?context=repo)

### 새 기능

- Docker Desktop이 처음 시작할 때 표시되는 새로운 온보딩 튜토리얼을 도입했습니다. Quick Start 튜토리얼은 몇 가지 쉬운 단계로 Docker를 시작하는 방법을 안내합니다. 예제 Docker 이미지를 빌드하고, 컨테이너로 실행하고, Docker Hub에 이미지를 푸시하여 저장하는 간단한 실습이 포함되어 있습니다.

### 버그 수정과 사소한 변경

> Docker Desktop Edge 2.2.3.0은 [docker/for-win](https://github.com/docker/for-win/issues) GitHub 저장소에 보고된 문제 28건을 수정합니다.

**WSL 2**

- Docker Desktop은 Windows 포트를 사용할 수 있을 때만 Linux에서 호스트 포트를 노출합니다.
- 이제 Docker Desktop에서 사용자가 Linux 배포판 목록을 새로 고칠 수 있습니다.
- 호환되는 OS 버전에 설치하면 Docker Desktop이 기본적으로 WSL 2를 사용합니다.
- Docker Desktop이 Linux 커널이 없는 것을 감지하고, 커널을 다운로드할 수 있도록 Microsoft 문서로 연결되는 안내를 추가합니다.

**파일 공유**

- Kubernetes: 이제 클레임으로 생성된 영구 볼륨이 가상 머신에 저장됩니다. [for-win/issues/5665](https://github.com/docker/for-win/issues/5665) 문제를 해결했습니다.
- Docker Desktop이 컨테이너가 접근하는 호스트 경로가 공유 폴더 목록에 있는지 확인합니다.
- 읽기 전용 파일을 열면 `Operation not permitted error`로 실패하던 버그를 수정했습니다. [docker/for-win#6016](https://github.com/docker/for-win/issues/6016), [docker/for-win#6017](https://github.com/docker/for-win/issues/6017) 문제를 해결했습니다.
- `docker volume create -o type=none -o o=bind -o device=C:\Some\Windows\path`의 경로 처리를 수정했습니다.
- 열려 있는 파일을 삭제할 수 없던 버그를 수정했습니다. [docker/for-win#5565](https://github.com/docker/for-win/issues/5565) 문제를 해결했습니다.
- 이제 Docker Desktop이 컨테이너에서 열려 있는 호스트의 파일을 잠그지 않습니다.
- 호스트에서 파일이 변경되면 Docker Desktop이 Linux 컨테이너에 `fsnotify.WRITE` 이벤트를 생성합니다. [docker/for-win#5530](https://github.com/docker/for-win/issues/5530#issuecomment-585572414)
- 이제 Docker Desktop이 공유 볼륨의 숨김 파일을 표시합니다. [docker/for-win#5808](https://github.com/docker/for-win/issues/5808) 문제를 해결했습니다.
- 경로가 긴 공유 볼륨의 캐시 무효화와 이벤트 주입을 수정했습니다.
- 이제 Docker Desktop이 파일을 만들 때 대소문자를 구분하지 않는 동작을 올바르게 처리합니다.
- Docker Desktop이 유효한 디렉터리 정션을 심볼릭 링크가 아닌 디렉터리로 나타내고, 캐시 무효화와 이벤트 주입을 올바르게 처리합니다. [docker/for-win#5582](https://github.com/docker/for-win/issues/5582) 문제를 해결했습니다.
- "mfsymlinks"를 사용하는 공유 볼륨에서 `readlink`의 경쟁 상태를 수정했습니다. [docker/for-win#5793](https://github.com/docker/for-win/issues/5793) 문제를 해결했습니다.
- docker-compose.yml에서 `volumes_from`을 사용할 때 공유 볼륨의 파일이 변경되지 않던 버그를 수정했습니다. [docker/for-win#5530](https://github.com/docker/for-win/issues/5530) 문제를 해결했습니다.

**기타 수정 사항**

- Docker Desktop 설치 프로그램의 크기를 960 MB에서 400 MB로 줄였습니다.
- **Troubleshoot** 화면에 컨테이너와 이미지 데이터를 삭제하는 옵션을 추가했습니다.
- 이제 Docker Desktop이 시작할 때 Hyper-V VM 디스크의 최대 크기를 읽어 Settings에 표시할 값으로 사용합니다.
- Hyper-V에서 사용 중인 디스크 이미지 크기가 잘못 보고되던 문제를 수정했습니다.
- Hyper-V VM 디스크 크기 늘리기를 수정했습니다. [docker/for-win#5881](https://github.com/docker/for-win/issues/5881) 문제를 해결했습니다.
- 시스템이 최대 절전 모드로 들어갈 때 컨테이너 시간이 어긋나던 문제를 수정했습니다. [docker/for-win#4526](https://github.com/docker/for-win/issues/4526) 문제를 해결했습니다.
- 엔진 없이 Docker Desktop UI가 시작될 수 있던 버그를 수정했습니다. [docker/for-win#5376](https://github.com/docker/for-win/issues/5376) 문제를 해결했습니다.
- 이제 Docker Desktop이 `Server service`를 조회할 때 가능한 한 최소한의 권한을 사용합니다. [docker/for-win#5150](https://github.com/docker/for-win/issues/5150) 문제를 해결했습니다.
- 진단 정보 업로드가 아무 알림 없이 실패할 수 있던 버그를 수정했습니다.
- 이제 진단 정보를 더 빠르고 쉽게 수집할 수 있습니다.
- 컨테이너 포트를 특정 호스트 IP에 노출할 수 없던 문제를 수정했습니다. [docker/for-win#5546](https://github.com/docker/for-mac/issues/5546) 이슈를 참고하세요.
- 대시보드에서 포트 탐지를 제거했습니다. 이제 사용할 수 있어야 하는 포트의 링크를 무조건 표시합니다. [docker/for-win#5903](https://github.com/docker/for-win/issues/5903) 문제를 해결했습니다.

### 알려진 문제

- 컨테이너 안의 루프백 IPv6 주소와 지정되지 않은 IPv6 주소(`::`와 `::1`)가 현재 작동하지 않습니다. 일부 웹 서버와 기타 프로그램은 구성 파일에서 이 주소를 사용할 수 있습니다.

## Docker Desktop Community 2.2.2.0

2020-03-02

이 릴리스에는 Kubernetes 업그레이드가 포함되어 있습니다. Docker Desktop을 설치하면 로컬 Kubernetes 클러스터가 재설정됩니다.

### 업그레이드

- [Kubernetes 1.16.5](https://github.com/kubernetes/kubernetes/releases/tag/v1.16.5)
- [Go 1.13.8](https://golang.org/doc/devel/release.html#go1.13)

### 새 기능

- 이제 Windows 10 Home 사용자가 실험적 WSL 2 지원을 통해 Docker Desktop을 사용할 수 있습니다. Windows Insider Preview 빌드 19018 이상이 필요합니다.
- 이제 Docker Desktop에서 드라이브 전체가 아니라 개별 폴더를 공유할 수 있어 사용자가 공유 대상을 더 세밀하게 제어할 수 있습니다.

### 버그 수정과 사소한 변경

- 설치 프로그램에 `LanmanServer` 서비스의 사전 요구 사항 검사를 추가했습니다. [docker/for-win#5150](https://github.com/docker/for-win/issues/5150) 문제를 해결했습니다.
- IP 주소를 사용하여 호스트에서 컨테이너로 통신하는 것은 지원되는 기능이 아니므로 Docker Desktop에서 DockerNAT를 제거했습니다. 컨테이너에서 호스트로 통신하려면 특수 DNS 이름 `host.docker.internal`을 사용해야 합니다. 호스트에서 컨테이너로 통신할 때는 포트를 사용하는 것도 권장합니다. 자세한 내용은 [네트워킹](../features/networking/index.md)을 참고하세요.
- 디스크 공간을 절약하기 위해 Docker Desktop에서 Ceph 지원을 제거했습니다.
- Windows 로그 파일 아카이브가 무한히 커지던 문제를 수정했습니다. [docker/for-win#5113](https://github.com/docker/for-win/issues/5113) 문제를 해결했습니다.

## Docker Desktop Community 2.2.1.0

2020-02-12

### 업그레이드

- [Docker Compose 1.25.4](https://github.com/docker/compose/releases/tag/1.25.4)
- [Go 1.12.16](https://golang.org/doc/devel/release.html#go1.12)

### 버그 수정과 사소한 변경

- 공유 볼륨 안에서 파일 이름에 특수 문자가 있는 파일을 만들 수 없던 문제를 수정했습니다. [docker/for-win#5520](https://github.com/docker/for-win/issues/5520) 문제를 해결했습니다.
- `docker-compose.yml`에서 상대 경로를 사용하는 공유 볼륨의 처리를 수정했습니다. [docker/for-win#5516](https://github.com/docker/for-win/issues/5516) 문제를 해결했습니다.
- 경로의 대소문자가 호스트와 정확히 일치하지 않는 공유 볼륨의 처리를 수정했습니다. [docker/for-win#5516](https://github.com/docker/for-win/issues/5516) 문제를 해결했습니다.
- Windows 파일 시스템에서 파일을 변경해도 컨테이너 안의 파일이 업데이트되지 않던 문제를 수정했습니다. [docker/for-win#5530](https://github.com/docker/for-win/issues/5530), [docker/for-win#5550](https://github.com/docker/for-win/issues/5550), [docker/for-win#5318](https://github.com/docker/for-win/issues/5318) 문제를 해결했습니다.
- 사용자가 드라이브를 공유할 수 없고 때로는 파일 시스템 자격 증명을 입력하라는 메시지가 잘못 표시되던 문제를 수정했습니다. [docker/for-win#5567](https://github.com/docker/for-win/issues/5567) 문제를 해결했습니다.
- 중첩된 볼륨을 마운트할 수 없던 문제를 수정했습니다. [docker/for-win#5540](https://github.com/docker/for-win/issues/5540) 문제를 해결했습니다.
- 바인드 마운트의 파일 동기화 문제를 수정했습니다. [docker/for-win#5533](https://github.com/docker/for-win/issues/5533) 문제를 해결했습니다.
- 공유 볼륨에 있는 파일의 타임스탬프가 0으로 재설정되던 문제를 수정했습니다. [docker/for-win#5528](https://github.com/docker/for-win/issues/5528), [docker/for-win#5543](https://github.com/docker/for-win/issues/5543) 문제를 해결했습니다.
- 260자보다 긴 파일 경로를 공유하면 Docker Desktop이 실패하던 버그를 수정했습니다. [docker/for-win#5572](https://github.com/docker/for-win/issues/5572) 문제를 해결했습니다.
- 공유 볼륨에 심볼릭 링크가 있으면 일부 사용자가 컨테이너를 시작할 수 없던 문제를 수정했습니다. [docker/for-win#5582](https://github.com/docker/for-win/issues/5582) 문제를 해결했습니다.
- Docker Desktop UI에서 **Manual proxy configuration** 설정을 수정할 수 없던 버그를 수정했습니다. [docker/for-win#5606](https://github.com/docker/for-win/issues/5606), [docker/for-win#5548](https://github.com/docker/for-win/issues/5548) 문제를 해결했습니다.
- `no_proxy` 환경 변수에 점(.)으로 시작하는 항목이 있으면 Docker Desktop UI가 시작되지 않던 문제를 수정했습니다. [docker/for-win/5551](https://github.com/docker/for-win/issues/5551) 문제를 해결했습니다.
- Windows 레지스트리에 대한 접근을 막는 정책이 있는 컴퓨터에서 사용자가 Docker Desktop UI에 접근할 수 없던 버그를 수정했습니다. [docker/for-win#5536](https://github.com/docker/for-win/issues/5536) 문제를 해결했습니다.
- WSL2 통합을 비활성화했다가 나중에 다시 활성화하면 심볼릭 링크가 깨지던 문제를 수정했습니다. [docker/for-win#5613](https://github.com/docker/for-win/issues/5613) 문제를 해결했습니다.
- WSL 엔진을 시작할 때 Docker Desktop이 컨테이너가 종료되었다고 잘못 보고하게 하던 경쟁 상태를 수정했습니다. [docker/for-win#5607](https://github.com/docker/for-win/issues/5607) 문제를 해결했습니다.
- 컨테이너 안에서 코드를 편집하면 오류가 발생하던 문제를 수정했습니다. [docker/for-win#5528](https://github.com/docker/for-win/issues/5528) 문제를 해결했습니다.
- `DockerCli.exe -SharedDrives` 명령을 실행해도 공유된 드라이브 목록이 표시되지 않던 버그를 수정했습니다. [docker/for-win#5625](https://github.com/docker/for-win/issues/5625) 문제를 해결했습니다.

### 알려진 문제

- IP 주소를 사용하여 호스트에서 컨테이너로 통신하는 것은 지원되는 기능이 아니므로 Docker Desktop 2.2.0.0에서 DockerNAT를 제거했습니다. 컨테이너에서 호스트로 통신하려면 특수 DNS 이름 `host.docker.internal`을 사용해야 합니다. 호스트에서 컨테이너로 통신할 때는 포트를 사용하는 것도 권장합니다. 자세한 내용은 [네트워킹](../features/networking/index.md)을 참고하세요.

    다만 현재 설정이 IP 주소를 사용한 통신에 의존한다면 임시 우회 방법으로 DockerNAT를 복원할 수 있습니다. `C:\Program Files\Docker\Docker\resources\MobyLinux.ps1`을 열고 175행과 176행 사이에 `$SwitchName = "DockerNAT"`를 추가하세요. DockerNAT를 복원하는 이 임시 우회 방법은 향후 릴리스에서 제거될 수 있습니다.

- 공유 볼륨 밖을 가리키는 공유 볼륨 안의 디렉터리 정션이 작동하지 않습니다.
- 현재 공유 볼륨 안에서 열려 있는 파일의 이름을 바꿀 수 없습니다.
- 경우에 따라 호스트 컴퓨터가 절전 모드로 들어가면 Docker 컨테이너가 호스트와 시간을 동기화하지 않습니다.
- 프록시 설정에서 `localhost`를 사용할 수 없습니다. 이 문제를 우회하려면 대신 `host.docker.internal`을 사용하세요.

## Docker Desktop Community 2.1.7.0

2019-12-11

!!! note "Note"

    Docker Desktop Edge 2.1.7.0은 곧 나올 주요 Stable 릴리스의 릴리스 후보입니다. 더 널리 릴리스되기 전에 이 버전을 테스트하는 데 도움을 주시고, 문제가 있으면 [docker/for-win](https://github.com/docker/for-win/issues) GitHub 저장소에 보고해 주세요.

### 업그레이드

- [Docker Compose 1.25.1-rc1](https://github.com/docker/compose/releases/tag/1.25.1-rc1)

### 새 기능

- WSL 2 배포판을 선택할 수 있도록 **Settings** > **Resources**에 **WSL Integration** 옵션을 추가했습니다. 이 옵션은 컴퓨터에서 WSL 2를 활성화한 후에만 표시됩니다.
- 파일 공유: 새로운 gRPC FUSE 시스템은 더 이상 실험적 기능이 아니며, 실험적 기능을 꺼도 기본적으로 활성화됩니다.

### 버그 수정과 사소한 변경

- 이제 Docker Desktop 대시보드가 컨테이너 상태와 같은 줄에 포트 정보를 표시합니다.
- 컨테이너 세부 정보와 Settings 창 사이를 반복해서 전환할 때 대시보드 UI의 'back' 버튼이 일관되지 않게 동작하던 문제를 수정했습니다.
- 대시보드 UI를 여러 가지로 조금씩 개선했습니다.
- Docker Desktop을 제거할 때 드물게 비정상 종료되던 버그를 수정했습니다.
- kubectl 등 WSL 2 CLI 번들로 기존 파일을 덮어쓸 때 발생하던 문제를 수정했습니다.
- 배포판 디렉터리가 압축되거나 암호화되어 있으면 WSL 2가 시작되지 않던 문제를 수정했습니다. [docker/for-win#5256](https://github.com/docker/for-win/issues/5256) 문제를 해결했습니다.
- 불완전한 Kubernetes 구성 파일이 있으면 Docker Desktop이 시작할 때 실패하던 문제를 수정했습니다.
- 다양한 안정성 문제를 수정했습니다.

### 알려진 문제

- 컨테이너 모드를 Linux와 Windows 사이에서 전환하면 대시보드가 업데이트되지 않습니다. 이 문제를 우회하려면 대시보드를 닫았다가 다시 여세요.
- 새로운 gRPC FUSE 파일 공유 구현은 Docker Desktop이 시작된 후 새 드라이브(예: USB 드라이브)에 연결하는 것을 지원하지 않습니다. Docker Desktop에서 새 드라이브를 공유하려면 Docker Desktop을 종료한 다음 애플리케이션을 시작하여 Settings의 드라이브 목록을 새로 고쳐야 합니다.

## Docker Desktop Community 2.1.6.1

2019-11-20

### 버그 수정과 사소한 변경

- CPU 코어가 여러 개인 컴퓨터에서 WSL 2를 사용할 때 Kubernetes가 시작되지 않던 문제를 수정했습니다.
- Docker Desktop이 드물게 `Unable to stop Hyper-V VM: Cannot validate argument on parameter 'SwitchName'. The argument is null or empty.` 오류와 함께 비정상 종료되던 문제를 수정했습니다.

### 알려진 문제

19025보다 오래된 OS 빌드를 실행하는 Windows Insider Preview Slow Ring 사용자는 Docker Desktop Edge 2.1.6.1로 업그레이드한 후 WSL 2를 실행할 수 없습니다. WSL 2에는 Windows 10 Insider Preview 빌드 19018 이상이 필요합니다.

### Docker Desktop Community 2.1.6.0

2019-11-18

### 업그레이드

- [Docker 19.03.5](https://github.com/docker/docker-ce/releases/tag/v19.03.5)
- [Go 1.12.13](https://golang.org/doc/devel/release.html#go1.12)

### 새 기능

Docker Desktop **Dashboard** UI에서 Compose 기반 애플리케이션을 시작하고 중지하며 통합 로그를 볼 수 있는 기능을 추가했습니다.

### 버그 수정과 사소한 변경

- 이제 업데이트 후 Docker Desktop이 자동으로 재시작됩니다.
- 일부 컴퓨터에서 Docker Desktop 자동 시작이 제대로 비활성화되지 않던 문제를 수정했습니다.
- 임의의 외부 포트 번호를 사용하거나 외부 포트 번호가 아직 구성되지 않은 포트가 컨테이너에 두 개 이상 있을 때 발생하던 컨테이너 시작 오류를 수정했습니다(예: `docker run -p 80 -p 443 nginx`). [docker/for-win#4935](https://github.com/docker/for-win/issues/4935), [docker/compose#6998](https://github.com/docker/compose/issues/6998) 문제를 해결했습니다.
- Windows 컨테이너를 실행하는 동안 공장 기본값으로 재설정하면 Docker Desktop이 비정상 종료되던 문제를 수정했습니다.
- 빠른 시작(Fast Startup)과 관련된 여러 문제를 수정했습니다.
- Docker Desktop WSL 통합이 활성화되어 있으면 Docker CLI, CLI 플러그인, Docker Compose, Notary, kubectl을 WSL 배포판에 주입합니다.
- WSL 배포판에서 Docker Compose로 만든 바인드 마운트가 잘못 변환되던 문제를 수정했습니다. [docker/for-win#5084](https://github.com/docker/for-win/issues/5084) 문제를 해결했습니다.
- 이제 Docker Desktop이 Windows 파일 공유의 공유 파일 시스템에서 inotify 이벤트를 지원합니다.
- Windows 파일 공유에서 공유 볼륨에 있는 파일의 이름을 호스트에서 바꿀 때 발생하던 캐시 무효화 버그를 수정했습니다.
- Windows 파일 공유에서 공유 볼륨에 `Mknod`를 호출할 때 발생하던 핸들 누수를 수정했습니다.
- VM 시작의 안정성을 높이기 위해, 이제 Windows 파일 공유에 Samba가 아닌 Hypervisor 소켓을 사용할 때 Docker Desktop이 Windows VM에 Hyper-V NIC를 추가하지 않습니다.

### 알려진 문제

19025보다 오래된 OS 빌드를 실행하는 Windows Insider Preview Slow Ring 사용자는 Docker Desktop Edge 2.1.6.0으로 업그레이드한 후 WSL 2를 실행할 수 없습니다. WSL 2에는 Windows 10 Insider Preview 빌드 19018 이상이 필요합니다.

## Docker Desktop Community 2.1.5.0

2019-11-04

이 릴리스에는 Kubernetes 업그레이드가 포함되어 있습니다. 설치하면 로컬 Kubernetes 클러스터가 재설정됩니다.

### 업그레이드

- [Kubernetes 1.15.5](https://github.com/kubernetes/kubernetes/releases/tag/v1.15.5)
- [Docker Compose 1.25.0-rc4](https://github.com/docker/compose/releases/tag/1.25.0-rc4)
- Linux kernel 4.19.76

### 새 기능

- **Docker Desktop Dashboard:** 새로운 Docker Desktop **Dashboard**는 UI에서 직접 컨테이너와 애플리케이션을 다루고 애플리케이션의 수명 주기를 관리할 수 있는 사용하기 쉬운 인터페이스를 제공합니다. 또한 로그에 접근하고, 컨테이너 세부 정보를 보고, 리소스 사용률을 모니터링하여 컨테이너의 동작을 살펴볼 수 있습니다.

    Dashboard UI에 접근하려면 시스템 트레이에서 Docker 메뉴를 선택한 다음 **Dashboard**를 클릭합니다.

- **WSL 2 백엔드:** 새로운 Docker Desktop WSL 2 백엔드가 Docker Desktop WSL 2 Tech Preview를 대체합니다. WSL 2 백엔드 아키텍처는 Kubernetes 지원을 도입하고, 업데이트된 Docker 데몬, VPN 친화적인 네트워킹, 추가 기능을 제공합니다. 자세한 내용은 [Docker Desktop WSL 2 백엔드](../features/wsl/index.md)를 참고하세요.

- **새로운 파일 공유 구현:** Docker Desktop이 Samba, CIFS, Hyper-V 네트워킹 대신 gRPC, FUSE, Hypervisor 소켓을 사용하는 새로운 파일 공유 구현을 도입했습니다. 새 구현은 향상된 I/O 성능을 제공합니다. 또한 새 파일 시스템을 사용하면 다음과 같은 이점이 있습니다.

    - 사용자가 Samba 포트를 노출할 필요가 없으므로 IT 방화벽이나 드라이브 공유 정책과 관련된 문제를 겪지 않습니다.
    - Docker Desktop에 사용자 자격 증명을 제공할 필요가 없습니다. 컨테이너를 통해 마운트된 폴더에 접근할 때 파일 접근 권한이 자동으로 적용됩니다.

    > Samba 파일 시스템으로 다시 전환하려면 다음과 같이 합니다.
    >
    > Docker 메뉴에서 **Settings** > **Command line**을 선택한 다음 **Enable experimental features** 확인란의 선택을 해제합니다. 또는 Docker Desktop Stable 릴리스를 설치합니다.

### 알려진 문제

- Docker Compose 애플리케이션을 시작한 다음 그 Compose 애플리케이션과 이름이 같은 Docker App을 시작하면 Docker Desktop이 대시보드에 애플리케이션을 하나만 표시합니다. 하지만 애플리케이션을 펼치면 두 애플리케이션에 속한 컨테이너가 모두 대시보드에 표시됩니다.

- Kubernetes에 컨테이너가 여러 개인 Docker App을 배포하면 Docker Desktop이 각 Pod를 대시보드에 애플리케이션으로 표시합니다.

## Docker Desktop Community 2.1.4.0

2019-10-15

### 업그레이드

- [Docker 19.03.3](https://github.com/docker/docker-ce/releases/tag/v19.03.3)
- [Kubernetes 1.15.4](https://github.com/kubernetes/kubernetes/releases/tag/v1.15.4)
- [CVE-2019-16276](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2019-16276)을 위한 [Go 1.12.10](https://github.com/golang/go/issues?q=milestone%3AGo1.12.10+label%3ACherryPickApproved)
- [Kitematic 0.17.9](https://github.com/docker/kitematic/releases/tag/v0.17.9)

### 버그 수정과 사소한 변경

- **Settings**와 **Troubleshoot** UI의 탐색을 개선했습니다.
- 사용자가 WSL 2 Tech Preview에 접근할 수 없던 버그를 수정했습니다. [docker/for-win#4734](https://github.com/docker/for-win/issues/4734) 문제를 해결했습니다.
- Docker Machine이 더 이상 Docker Desktop 설치 프로그램에 포함되지 않습니다. [Docker Machine 릴리스](https://github.com/docker/machine/releases) 페이지에서 별도로 다운로드할 수 있습니다.

## Docker Desktop Community 2.1.3.0

2019-09-16

### 버그 수정과 사소한 변경

- 편집 충돌을 막기 위해 **Settings**와 **Troubleshoot** 창에 로딩 오버레이를 추가했습니다.
- Kubernetes가 활성화되어 있지 않으면 **Reset Kubernetes** 버튼을 비활성화합니다.

## Docker Desktop Community 2.1.2.0

2019-09-09

#### 업그레이드

- [Docker 19.03.2](https://github.com/docker/docker-ce/releases/tag/v19.03.2)
- [Kubernetes 1.14.6](https://github.com/kubernetes/kubernetes/releases/tag/v1.14.6)
- [Go 1.12.9](https://github.com/golang/go/issues?q=milestone%3AGo1.12.9+label%3ACherryPickApproved)
- [Qemu 4.0.1](https://github.com/docker/binfmt)
- [Docker Machine 0.16.2](https://github.com/docker/machine/releases/tag/v0.16.2)
- [Kitematic 0.17.8](https://github.com/docker/kitematic/releases/tag/v0.17.8)

#### 버그 수정과 사소한 변경

- 가상 머신(VM) 시작 시간을 줄였습니다.
- Docker API 프록시에 `Expect: 100-continue` 헤더 지원을 추가했습니다. `curl` 같은 일부 HTTP 클라이언트는 컨테이너를 만들 때처럼 페이로드가 크면 이 헤더를 보냅니다. [moby/moby#39693](https://github.com/moby/moby/issues/39693) 문제를 해결했습니다.

## Docker Desktop Community 2.1.1.0

2019-08-12

#### 업그레이드

- Linux Kernel 4.14.131

#### 새 기능

- [Docker Desktop WSL 2 Tech Preview](../features/wsl/index.md)

#### 버그 수정과 사소한 변경

- PowerShell 스크립트 서명에 엄격한 그룹 정책을 적용한 컴퓨터에서 `AuthorizationManager check failed` 오류를 일으키던 PowerShell 스크립트 서명 문제를 수정했습니다. [docker/for-win#4376](https://github.com/docker/for-win/issues/4376)
- Docker Desktop을 버전 2.1.0.0으로 업그레이드하려 할 때 가끔 값이 null일 수 없다는(value cannot be null) 오류와 함께 실패하던 문제를 수정했습니다. [docker/for-win#3375](https://github.com/docker/for-win/issues/3375), [docker/for-win#4381](https://github.com/docker/for-win/issues/4381), [docker/for-win#4343](https://github.com/docker/for-win/issues/4343), [docker/for-win#4359](https://github.com/docker/for-win/issues/4359)
- UAC가 비활성화되어 있을 때 Docker Desktop Community 설치 프로그램이 UAC를 요청하지 않도록 문제를 수정했습니다.
- VM 수명 주기 작업 중에 표시되는 오류 메시지를 개선했습니다. [docker/for-win#4348](https://github.com/docker/for-win/issues/4348)
- 이제 Docker Desktop이 느린 컴퓨터의 VM을 위해 사용자가 구성할 수 있는 타임아웃을 지원합니다. [docker/for-win#4393](https://github.com/docker/for-win/issues/4393)
- 설치 중에 Hyper-V와 Containers 같은 Windows 기능을 활성화하여 설치 후 다시 시작해야 하는 일을 줄였습니다.

## Docker Desktop Community 2.1.0.0

2019-07-30

이 릴리스에는 Kubernetes 보안 개선 사항이 포함되어 있습니다. 설치하면 로컬 Kubernetes PKI와 클러스터가 재설정됩니다.

#### 업그레이드

- [Docker 19.03.1](https://github.com/docker/docker-ce/releases/tag/v19.03.1)
- [Docker Compose 1.24.1](https://github.com/docker/compose/releases/tag/1.24.1)
- [Alpine 3.10](https://alpinelinux.org/posts/Alpine-3.10.0-released.html)
- Linux Kernel 4.9.184
- [Docker Credential Helpers 0.6.3](https://github.com/docker/docker-credential-helpers/releases/tag/v0.6.3)

#### 새 기능

- Docker Desktop **Settings** 메뉴에 새로운 사용자 인터페이스를 도입했습니다.
- 이제 **Troubleshoot** 메뉴에서 **Restart**와 **Reset** 옵션을 사용할 수 있습니다.

#### 버그 수정과 사소한 변경

- `docker run -v .kube:kube ... kubectl`이 작동하도록 호스트의 kubernetes 컨텍스트를 변경했습니다.
- 로컬 Kubernetes 클러스터의 `cluster-admin` 역할을 `kube-system` 네임스페이스로 제한했습니다.
- VPNkit 서브넷을 사용하는 Kubernetes 설치를 수정했습니다.
- 사용자가 Windows에서 로그아웃했다가 다시 로그인하면 Docker Desktop이 재시작되어 컨테이너에 내보낸 포트가 그대로 유지되던 문제를 수정했습니다.
- VM 시작 시간을 줄였습니다. 가상 머신이 부팅될 때마다 `swap`을 만들지 않습니다.
- 사용자가 Windows 사용자 계정 컨트롤(UAC) 설정을 사용하여 버전 전환을 취소하면 Docker Desktop이 비정상 종료되던 버그를 수정했습니다.
- Windows에서 진단 정보를 수집할 때 프로세스 출력이 stdout으로 리디렉션되지 않아 가끔 비정상 종료되던 버그를 수정했습니다.

## Docker Community Edition 2.0.5.0 2019-06-12

Edge 채널에서는 최신 기능을 먼저 사용해 볼 수 있습니다. 일부 기능은 실험적일 수 있으며, 일부는 Stable 릴리스에 포함되지 않을 수도 있습니다.

이 릴리스에는 Kubernetes 업그레이드가 포함되어 있습니다. 설치하면 로컬 Kubernetes 클러스터가 재설정됩니다.

* 업그레이드

    - [Docker 19.03.0-rc2](https://github.com/docker/docker-ce/releases/tag/v19.03.0-rc2)
    - [Kubernetes 1.14.3](https://github.com/kubernetes/kubernetes/releases/tag/v1.14.3)
    - [Compose on Kubernetes 0.4.23](https://github.com/docker/compose-on-kubernetes/releases/tag/v0.4.23)
    - [linuxkit v0.7](https://github.com/linuxkit/linuxkit/releases/tag/v0.7)
    - ARM용 크로스 컴파일을 위한 [Qemu 4.0.0](https://github.com/docker/binfmt)

* 새 기능

    - Docker Desktop에 `buildx` 플러그인이 포함됩니다(현재 실험적).
    - Docker Desktop 설정의 Daemon 페이지에서 `Experimental features` 확인란을 선택하면 Docker 데몬과 Docker CLI의 실험적 기능이 활성화됩니다.
    - 이제 Docker Desktop이 시작할 때 공유 드라이브를 마운트하기 전에 저장된 자격 증명을 확인합니다. 자격 증명이 유효하지 않으면 사용자에게 다시 입력하라는 메시지를 표시합니다.

* 버그 수정과 사소한 변경

    - 앱을 재시작한 후 가끔 Kubernetes가 시작되지 않던 경쟁 상태를 수정했습니다.
    - 이제 시스템 트레이 아이콘을 마우스 왼쪽 또는 오른쪽 버튼으로 클릭하면 Docker Desktop 메뉴가 열립니다.
    - 비정상 종료 보고서 창을 표시할 때, 사용자가 진단 정보를 업로드하는 데 보고서가 필요한 경우가 아니면 Docker Desktop이 bugsnag 비정상 종료 보고서를 보내지 않습니다.
    - Docker 명령줄이 지원하지 않으므로 이메일 주소를 사용자 이름으로 사용하여 로그인하는 기능을 Docker Desktop에서 제거했습니다.
    - Windows의 Linux 컨테이너(LCOW)를 사용하려면 Windows 10 Professional 또는 Windows 10 Enterprise 버전 1809 이상을 실행하는 물리적 컴퓨터가 한 대 이상 필요합니다.
    - Docker Desktop for Windows(Community)에서 `Send usage statistics` 확인란이 기본적으로 선택되어 있습니다. 이 옵션은 수정할 수 없습니다.
    - 공유 드라이브 마운트에 실패한 후 다시 시도하거나 공유 드라이브 목록에서 해당 드라이브를 제거할 수 있는 새 대화 상자를 Docker Desktop 시작 과정에 추가했습니다.

* 알려진 문제

    - Windows 1903에서 Windows 컨테이너 네트워킹이 제대로 작동하지 않습니다.

## Docker Community Edition 2.0.4.1 2019-05-07

* 버그 수정과 사소한 변경

    - Arm64 장치에서 Java 애플리케이션을 빌드하고 실행할 때의 에뮬레이션 문제를 수정하기 위해 QEMU를 2.8.0에서 3.1.0으로 업그레이드했습니다.

## Docker Community Edition 2.0.4.0 2019-04-30

* 업그레이드

    - [Docker 19.03.0-beta3](https://github.com/docker/docker-ce/releases/tag/v19.03.0-beta3)
    - [Docker Compose 1.24.0](https://github.com/docker/compose/releases/tag/1.24.0)
    - [Compose on Kubernetes 0.4.22](https://github.com/docker/compose-on-kubernetes/releases/tag/v0.4.22)
    - [Kubernetes 1.14.1](https://github.com/kubernetes/kubernetes/blob/master/CHANGELOG-1.14.md#changelog-since-v1141)

* 새 기능

    - App: 애플리케이션을 구성, 공유, 설치하는 Docker CLI 플러그인

        - 메타데이터와 매개변수로 Compose 파일 확장
        - 여러 환경(개발/QA/스테이징/프로덕션)에서 같은 애플리케이션 재사용
        - 여러 오케스트레이터에 설치(Swarm 또는 Kubernetes)
        - 이미지와 같은 워크플로로 애플리케이션의 푸시/풀/승격/서명 지원
        - CNAB 완전 준수
        - Docker 컨텍스트 완전 지원

    - Buildx(Tech Preview): BuildKit으로 확장된 빌드 기능을 제공하는 Docker CLI 플러그인

        - docker build와 같은 익숙한 UI
        - 컨테이너 드라이버로 BuildKit의 모든 기능 제공
        - 여러 빌더 인스턴스 지원
        - 크로스 플랫폼 이미지를 위한 다중 노드 빌드(linux/arm/v7과 linux/arm64를 별도 설정 없이 지원)
        - compose 파일의 동시 빌드
        - `bake`를 사용한 고수준 빌드 구성

* 버그 수정과 사소한 변경

    - 영구 볼륨 클레임의 `Delete`를 수정했습니다.
    - 크기가 512바이트를 넘는 UDP DNS 응답을 자릅니다.

## Docker Community Edition 2.0.3.0 2019-03-05

* 업그레이드

    - [Docker 18.09.3](https://github.com/docker/docker-ce/releases/tag/v18.09.3)

* 버그 수정과 사소한 변경

    - 경우에 따라 설치 후 docker가 PATH에 추가되지 않던 문제를 수정했습니다.
    - Kubernetes를 시작할 때 localhost에서 포트 8080을 사용하던 문제를 수정했습니다.
    - 진단 창의 "create issue" 링크를 수정했습니다.

## Docker Community Edition 2.0.2.1 2019-02-15

* 업그레이드

    - [Docker 18.09.2](https://github.com/docker/docker-ce/releases/tag/v18.09.2), [CVE-2019-5736](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2019-5736) 수정

## Docker Community Edition 2.0.2.0 2019-02-06

* 업그레이드

    - [Docker Compose 1.24.0-rc1](https://github.com/docker/compose/releases/tag/1.24.0-rc1)
    - [Docker Machine 0.16.1](https://github.com/docker/machine/releases/tag/v0.16.1)
    - [Compose on Kubernetes 0.4.18](https://github.com/docker/compose-on-kubernetes/releases/tag/v0.4.18)

* 새 기능

    - UI 브랜드 변경

* 버그 수정과 사소한 변경

    - Kubernetes: kubelet에 기본 최대 pod 수를 사용합니다. [docker/for-mac#3453](https://github.com/docker/for-mac/issues/3453)

## Docker Community Edition 2.0.1.0 2019-01-11

* 업그레이드

    - [Docker 18.09.1](https://github.com/docker/docker-ce/releases/tag/v18.09.1)
    - [Kubernetes 1.13.0](https://github.com/kubernetes/kubernetes/blob/master/CHANGELOG-1.13.md#v1130)
    - [Kitematic 0.17.6](https://github.com/docker/kitematic/releases/tag/v0.17.6)
    - Golang 1.10.6, 다음 CVE 수정: [CVE-2018-16875](https://www.cvedetails.com/cve/CVE-2018-16875), [CVE-2018-16873](https://www.cvedetails.com/cve/CVE-2018-16873), [CVE-2018-16874](https://www.cvedetails.com/cve/CVE-2018-16874)

    경고: Docker Desktop으로 만든 기존 Kubernetes 클러스터가 있으면 이 업그레이드가 클러스터를 재설정합니다. Kubernetes 클러스터나 영구 볼륨을 백업해야 한다면 [Ark](https://github.com/heptio/ark)를 사용할 수 있습니다.

* 버그 수정과 사소한 변경

    - 진단에서 서비스 로그를 수집하는 기능을 수정했습니다.
    - 진단에 도움이 되도록 /etc/hosts를 수집합니다.
    - 18.09에서 빠진 데몬 옵션을 추가했습니다.
    - Docker for Windows의 이름을 Docker Desktop으로 바꿨습니다.
    - 가능하면 서비스 포트를 부분적으로 엽니다.
    - 종료할 때 더 이상 서비스가 실행 중인지 확인하지 않습니다.
    - kubernetes 상태를 변경할 때 UI가 잠기던 문제를 수정했습니다.

## 2018년 Edge 릴리스

### Docker Community Edition 2.0.0.0-win82 2018-12-07

* 업그레이드

    - [Docker compose 1.23.2](https://github.com/docker/compose/releases/tag/1.23.2)

* 버그 수정과 사소한 변경

    - Compose: Windows에서 빌드 컨텍스트 URL이 빌드되지 않던 버그를 수정했습니다. [docker/for-win#2918](https://github.com/docker/for-win/issues/2918) 문제를 해결했습니다.

### Docker Community Edition 2.0.0.0-win77 2018-11-14

* 업그레이드

    - [Docker 18.09.0](https://github.com/docker/docker-ce-packaging/releases/tag/v18.09.0)
    - [Docker compose 1.23.1](https://github.com/docker/compose/releases/tag/1.23.1)
    - [Docker Machine 0.16.0](https://github.com/docker/machine/releases/tag/v0.16.0)
    - [Kitematic 0.17.5](https://github.com/docker/kitematic/releases/tag/v0.17.5)

* 버그 수정과 사소한 변경

    - Windows 컨테이너: group 데몬 옵션 설정을 수정했습니다. [docker/for-win#2647](https://github.com/docker/for-win/issues/2647) 문제를 해결했습니다.
    - Windows 컨테이너: host.docker.internal의 IP 확인을 개선했습니다.
    - Windows 컨테이너를 사용할 때 samba 공유 마운트를 업데이트하려고 시도하지 않습니다.
    - 로그에서 너무 장황하던 dns 업데이트를 개선했습니다.
    - VPNKit: 포트 포워딩의 확장성을 개선했습니다.
    - VPNKit: UDP NAT 테이블의 크기를 제한합니다. 이렇게 하면 통신량이 매우 많은 UDP 프로토콜을 실행할 때도 포트 포워딩과 일반 TCP 트래픽이 계속 작동합니다.

### Docker Community Edition 2.0.0.0-beta1-win75 2018-09-14

* 업그레이드

    - [Docker 18.09.0-ce-beta1](https://github.com/docker/docker-ce/releases/tag/v18.09.0-ce-beta1)
    - Linux Kernel 4.9.125

* 새 기능

    - 새로운 버전 체계

* 사용 중단

    - AUFS 지원을 제거했습니다.

* 버그 수정과 사소한 변경

    - LCOW에서 멀티 아키텍처 이미지에 더 이상 --platform 플래그가 필요하지 않습니다.
    - 호스트에서 WCOW의 host.docker.internal 확인을 개선했으며, 수정되지 않았으면 다시 쓰지 않습니다. [docker/for-win#1976](https://github.com/docker/for-win/issues/1976)에서 가져왔습니다.
    - 이제 디스크 크기를 32GiB부터 드라이브 공간까지 조정할 수 있습니다.
    - 로그에서 dns 업데이트가 너무 장황하던 문제를 수정했습니다.
    - 진단의 패닉을 수정했습니다.

### Docker Community Edition 18.06.1-ce-win74 2018-08-29

* 업그레이드

    - [Docker 18.06.1-ce](https://github.com/docker/docker-ce/releases/tag/v18.06.1-ce)

* 버그 수정과 사소한 변경

    - Docker Desktop이 시작되지 못하게 하던 가상 머신 활동 감지의 버그를 수정했습니다. [docker/for-win#2404](https://github.com/docker/for-win/issues/2404) 문제를 해결했습니다.
    - Windows 서비스가 실행 중이 아닐 때의 감지 버그를 수정하고, 서비스를 재시작하도록 제안합니다.
    - 컨테이너 안에서 로컬 DNS 확인이 실패하던 문제를 수정했습니다. [docker/for-win#2301](https://github.com/docker/for-win/issues/2301), [docker/for-win#2304](https://github.com/docker/for-win/issues/2304) 문제를 해결했습니다.
    - 공장 기본값으로 재설정한 후의 Kubernetes 상태 표시를 수정했습니다.
    - 경우에 따라 `host.docker.internal`이 확인되지 않던 버그를 수정했습니다. [docker/for-win#2402](https://github.com/docker/for-win/issues/2402) 문제를 해결했습니다.
    - 기본값인 32MB 대신 1MB vhdx 블록 크기를 사용합니다. [docker/for-win#244](https://github.com/docker/for-win/issues/244) 이슈를 참고하세요. [Hyper-V에서 Linux를 실행하기 위한 Microsoft 모범 사례](https://docs.microsoft.com/en-us/windows-server/virtualization/hyper-v/best-practices-for-running-linux-on-hyper-v)도 참고하세요.
    - Windows 서비스가 시작되지 않은 특정 상황의 진단을 수정했습니다.
    - 권한이 너무 개방되는 문제를 피하기 위해 samba 기본 파일 권한을 되돌렸습니다. [docker/for-win#2170](https://github.com/docker/for-win/issues/2170) 문제를 해결했습니다.
    - RS5 insider에서 "Containers" 기능이 없다고 잘못 감지하여 기능 설치와 재부팅을 요구하던 문제를 수정했습니다.

### Docker Community Edition 18.06.0-ce-win71 2018-07-27

* 버그 수정과 사소한 변경

    - Docker Desktop을 시작할 때 "Hyper-V"와 "Containers" Windows 기능이 아직 활성화되어 있지 않은 경우의 자동 기능 활성화 버그를 수정했습니다.

### Docker Community Edition 18.06.0-ce-win69 2018-07-25

* 업그레이드

    - [Docker 18.06.0-ce](https://github.com/docker/docker-ce/releases/tag/v18.06.0-ce)

### Docker Community Edition 18.06.0-ce-rc3-win68 2018-07-19

* 업그레이드

    - [Docker 18.06.0-ce-rc3](https://github.com/docker/docker-ce/releases/tag/v18.06.0-ce-rc3)
    - [Docker Machine 0.15.0](https://github.com/docker/machine/releases/tag/v0.15.0)
    - [Docker compose 1.22.0](https://github.com/docker/compose/releases/tag/1.22.0)

* 새 기능

    - Kubernetes 컨텍스트를 전환하고 로컬 클러스터가 아닌 다른 클러스터에 연결할 수 있는 새 Kubernetes 메뉴 항목을 추가했습니다.

* 버그 수정과 사소한 변경

    - Docker Desktop에서 AUFS 스토리지 드라이버는 사용 중단되었으며 다음 주요 릴리스에서 AUFS 지원이 제거됩니다. Docker Desktop 18.06.x에서는 AUFS를 계속 사용할 수 있지만, 다음 주요 업데이트로 업데이트하기 전에 디스크 이미지를 재설정해야 합니다(Settings > Reset 메뉴). [이미지 저장](../../reference/cli/docker/image/save.md#examples)과 [볼륨 백업](../../engine/storage/volumes.md#back-up-restore-or-migrate-data-volumes) 문서를 확인할 수 있습니다.
    - AUFS의 시작 문제를 수정했습니다.
    - kubernetes 클러스터가 시작되지 못하게 할 수 있던 상태 버그를 수정했습니다.
    - 경우에 따라 VM 로그가 디스크가 아닌 RAM에 기록되어 VM이 멈추던 버그를 수정했습니다.
    - docker 서비스에 대한 명명된 파이프 연결의 보안 문제를 수정했습니다.

### Docker Community Edition 18.05.0-ce-win67 2018-06-07

* 업그레이드

    - [LinuxKit v0.4](https://github.com/linuxkit/linuxkit/releases/tag/v0.4)
    - CEPH, DRBD, RBD, MPLS_ROUTING, MPLS_IPTUNNEL이 활성화된 Linux Kernel 4.9.93
    - [Kubernetes 1.10.3](https://github.com/kubernetes/kubernetes/blob/master/CHANGELOG-1.10.md#v1103). Kubernetes가 활성화되어 있으면 Docker for Windows를 시작할 때 업그레이드가 자동으로 수행됩니다.

* 버그 수정과 사소한 변경

    - VPNKit 메모리 누수를 수정했습니다. [docker/for-win#2087](https://github.com/docker/for-win/issues/2087), [moby/vpnkit#371](https://github.com/moby/vpnkit/issues/371) 문제를 해결했습니다.
    - 재부팅할 때 Kubernetes 로컬 클러스터 인증서가 손실될 수 있던 문제를 수정했습니다.

### Docker Community Edition 18.05.0-ce-win66 2018-05-17

* 업그레이드

    - [Docker 18.05.0-ce](https://github.com/docker/docker-ce/releases/tag/v18.05.0-ce)
    - [Docker compose 1.21.2](https://github.com/docker/compose/releases/tag/1.21.2)

* 새 기능

    - Docker for Windows에서 Kubernetes가 활성화되어 있어도 "docker stack" 명령으로 swarm 클러스터에 배포할 수 있도록 "Kubernetes" 창의 UI에서 오케스트레이터를 선택할 수 있습니다.

* 버그 수정과 사소한 변경

    - 최신 1709 Windows 업데이트에서 Windows 빠른 시작을 사용할 때의 재시작 문제를 수정했습니다. [docker/for-win#1741](https://github.com/docker/for-win/issues/1741), [docker/for-win#1741](https://github.com/docker/for-win/issues/1741) 문제를 해결했습니다.
    - Windows 컨테이너에서 DNS 이름 `host.docker.internal`을 사용하여 호스트를 확인할 수 있습니다. [docker/for-win#1976](https://github.com/docker/for-win/issues/1976) 문제를 해결했습니다.
    - 진단 창의 깨진 링크를 수정했습니다.

### Docker Community Edition 18.05.0-ce-rc1-win63 2018-04-26

* 업그레이드

    - [Docker 18.05.0-ce-rc1](https://github.com/docker/docker-ce/releases/tag/v18.05.0-ce-rc1)
    - [Notary 0.6.1](https://github.com/docker/notary/releases/tag/v0.6.1)

* 버그 수정과 사소한 변경

    - 다른 프로그램(예: Razer Synapse 3)과의 비호환성으로 인한 시작 문제를 수정했습니다. [docker/for-win#1723](https://github.com/docker/for-win/issues/1723) 문제를 해결했습니다.
    - PersistentVolumeClaim(PVC)의 Kubernetes hostPath 변환을 수정했습니다. 이전에 실패한 PVC는 삭제하고 다시 만들어야 합니다. [docker/for-win#1758](https://github.com/docker/for-win/issues/1758) 문제를 해결했습니다.
    - 공장 기본값으로 재설정할 때의 Kubernetes 상태를 수정했습니다.

### Docker Community Edition 18.04.0-ce-win62 2018-04-12

* 업그레이드

    - [Docker 18.04.0-ce](https://github.com/docker/docker-ce/releases/tag/v18.04.0-ce)
    - [Docker compose 1.21.0](https://github.com/docker/compose/releases/tag/1.21.0)

### Docker Community Edition 18.04.0-ce-rc2-win61 2018-04-09

* 업그레이드

    - [Docker 18.04.0-ce-rc2](https://github.com/docker/docker-ce/releases/tag/v18.04.0-ce-rc2)
    - [Kubernetes 1.9.6](https://github.com/kubernetes/kubernetes/blob/master/CHANGELOG-1.9.md#v196). Kubernetes가 활성화되어 있으면 Docker for Windows를 시작할 때 업그레이드가 자동으로 수행됩니다.

* 새 기능

    - LinuxKit VM에서 ceph와 rbd 모듈을 활성화했습니다.

* 버그 수정과 사소한 변경

    - `HOME` 환경 변수가 이미 정의된 상태로 Docker for Windows를 시작하면(보통 명령줄에서 시작한 경우) ApyProxy가 제대로 시작되지 않던 문제를 수정했습니다. [docker/for-win#1880](https://github.com/docker/for-win/issues/1880) 문제를 해결했습니다.

### Docker Community Edition 18.03.0-ce-win58 2018-03-26

* 업그레이드

    - [Docker 18.03.0-ce](https://github.com/docker/docker-ce/releases/tag/v18.03.0-ce)
    - [Docker compose 1.20.1](https://github.com/docker/compose/releases/tag/1.20.1)

* 버그 수정과 사소한 변경

    - 설치 프로그램에서 바탕 화면에 Docker for Windows 아이콘을 추가할지 선택할 수 있습니다. [docker/for-win#246](https://github.com/docker/for-win/issues/246) 문제를 해결했습니다.

### Docker Community Edition 18.03.0-ce-rc4-win57 2018-03-15

* 업그레이드

    - [Docker 18.03.0-ce-rc4](https://github.com/docker/docker-ce/releases/tag/v18.03.0-ce-rc4)
    - AUFS 20180312

* 버그 수정과 사소한 변경

    - AUFS 지원을 수정했습니다. [docker/for-win#1831](https://github.com/docker/for-win/issues/1831) 문제를 해결했습니다.

### Docker Community Edition 18.03.0-ce-rc3-win56 2018-03-13

* 업그레이드

    - [Docker 18.03.0-ce-rc3](https://github.com/docker/docker-ce/releases/tag/v18.03.0-ce-rc3)
    - [Docker Machine 0.14.0](https://github.com/docker/machine/releases/tag/v0.14.0)
    - [Docker compose 1.20.0-rc2](https://github.com/docker/compose/releases/tag/1.20.0-rc2)
    - [Notary 0.6.0](https://github.com/docker/notary/releases/tag/v0.6.0)
    - Linux Kernel 4.9.87

* 버그 수정과 사소한 변경

    - KB4074588 이후 windows 10 빌드 16299에서 Windows 컨테이너의 포트 포워딩을 수정했습니다. [docker/for-win#1707](https://github.com/docker/for-win/issues/1707), [docker/for-win#1737](https://github.com/docker/for-win/issues/1737) 문제를 해결했습니다.
    - "localhost" 이름(예: "host.docker.internal", "docker.for.win.host.internal", "docker.for.win.localhost")을 사용할 때의 HTTP/S 투명 프록시를 수정했습니다.
    - Kubernetes가 활성화되어 있으면 Windows 컨테이너로 전환할 때 CLI 오케스트레이터 옵션을 다시 "swarm"으로 전환합니다.
    - TLS 관련 옵션을 설정할 때 데몬이 제대로 시작되지 않던 문제를 수정했습니다.

### Docker Community Edition 18.03.0-ce-rc1-win54 2018-02-27

* 업그레이드

    - [Docker 18.03.0-ce-rc1](https://github.com/docker/docker-ce/releases/tag/v18.03.0-ce-rc1)

* 새 기능

    - 설정에서 VM 스왑 크기를 변경할 수 있습니다.
    - NFS 볼륨 공유를 지원합니다. Kubernetes에서도 작동합니다. [docker/for-win#1700](https://github.com/docker/for-win/issues/1700) 이슈를 참고하세요.
    - 설치 중에 Windows 컨테이너를 활성화할 수 있습니다(win 컨테이너로만 작업할 때 vm 디스크 생성과 vm 부팅을 피할 수 있음). [docker/for-win#217](https://github.com/docker/for-win/issues/217) 이슈를 참고하세요.

* 버그 수정과 사소한 변경

    - 컨테이너에서 호스트를 확인할 때는 DNS 이름 `host.docker.internal`을 사용해야 합니다. 이전 별칭은 여전히 유효하지만 이 이름을 위해 사용 중단되었습니다. (<https://tools.ietf.org/html/draft-west-let-localhost-be-localhost-06> 참고)
    - Windows Insider에서 Linuxkit 시작을 수정했습니다. [docker/for-win#1458](https://github.com/docker/for-win/issues/1458), [docker/for-win#1514](https://github.com/docker/for-win/issues/1514), [docker/for-win#1640](https://github.com/docker/for-win/issues/1640) 문제를 해결했습니다.
    - 권한 상승 위험을 수정했습니다. (https://www.tenable.com/sc-report-templates/microsoft-windows-unquoted-service-path-vulnerability)
    - 이제 docker-users 그룹에 있는 모든 사용자가 docker를 사용할 수 있습니다. [docker/for-win#1732](https://github.com/docker/for-win/issues/1732) 문제를 해결했습니다.
    - Kubernetes 부하 분산 서비스가 더 이상 `Pending`으로 표시되지 않습니다.
    - Kubernetes의 hostPath 마운트를 수정했습니다.
    - Compose on Kubernetes를 v0.3.0 rc4로 업데이트했습니다. 기존 Kubernetes 스택은 마이그레이션 중에 제거되므로 클러스터에 다시 배포해야 합니다.

### Docker Community Edition 18.02.0-ce-win52 2018-02-08

* 업그레이드

    - [Docker 18.02.0-ce](https://github.com/docker/docker-ce/releases/tag/v18.02.0-ce)
    - [Docker compose 1.19.0](https://github.com/docker/compose/releases/tag/1.19.0)

### Docker Community Edition 18.02.0-ce-rc2-win51 2018-02-02

* 업그레이드

    - [Docker 18.02.0-ce-rc2](https://github.com/docker/docker-ce/releases/tag/v18.02.0-ce-rc2)
    - [Docker compose 1.19.0-rc2](https://github.com/docker/compose/releases/tag/1.19.0-rc2)
    - [Kubernetes 1.9.2](https://github.com/kubernetes/kubernetes/blob/master/CHANGELOG-1.9.md#v192). Kubernetes가 활성화되어 있으면 Docker for Windows를 시작할 때 업그레이드가 자동으로 수행됩니다.

* 새 기능

    - 설정에서 가상 머신 디스크 크기를 변경할 수 있습니다. [docker/for-win#105](https://github.com/docker/for-win/issues/105) 문제를 해결했습니다.
    - Docker를 재시작하는 새 메뉴 항목을 추가했습니다.

* 버그 수정과 사소한 변경

    - Docker For Windows 설치 프로그램에서 더 이상 Docker Toolbox 이미지 마이그레이션을 제안하지 않습니다(Toolbox 이미지를 수동으로 마이그레이션하는 것은 여전히 가능).

### Docker Community Edition 18.02.0-ce-rc1-win50 2018-01-26

* 업그레이드

    - [Docker 18.02.0-ce-rc1](https://github.com/docker/docker-ce/releases/tag/v18.02.0-ce-rc1)

* 새 기능

    - 실험적 Kubernetes 지원. 이제 Docker for Windows 설정의 "Kubernetes" 창에서 단일 노드 Kubernetes 클러스터를 실행하고 docker 명령뿐 아니라 kubectl 명령도 사용할 수 있습니다. [Kubernetes 절](../use-desktop/kubernetes.md)을 참고하세요.
    - 이제 LCOW 컨테이너를 Windows 컨테이너와 나란히 실행할 수 있습니다(Windows RS3 빌드 16299 이상). Windows에서 Linux 컨테이너를 실행하려면 Windows 컨테이너 모드에서 `--platform=linux`를 사용하세요. LCOW는 아직 실험적이며 데몬의 `experimental` 옵션이 필요합니다.

* 버그 수정과 사소한 변경

    - 재설정하거나 제거할 때 Windows 컨테이너와 이미지를 더 잘 정리합니다. [docker/for-win#1580](https://github.com/docker/for-win/issues/1580), [docker/for-win#1544](https://github.com/docker/for-win/issues/1544), [docker/for-win#191](https://github.com/docker/for-win/issues/191) 문제를 해결했습니다.
    - 업그레이드할 때 바탕 화면 아이콘을 다시 만들지 않습니다(다음 업그레이드부터 적용). [docker/for-win#246](https://github.com/docker/for-win/issues/246), [docker/for-win#925](https://github.com/docker/for-win/issues/925), [docker/for-win#1551](https://github.com/docker/for-win/issues/1551) 문제를 해결했습니다.
    - docker.for.win.localhost와 docker.for.win.host.internal의 프록시를 수정했습니다. [docker/for-win#1130](https://github.com/docker/for-win/issues/1130) 문제를 해결했습니다.

### Docker Community Edition 18.01.0-ce-win48 2018-01-19

* 업그레이드

    - [Docker 18.01.0-ce](https://github.com/docker/docker-ce/releases/tag/v18.01.0-ce)
    - Linux Kernel 4.9.75

* 버그 수정과 사소한 변경

    - 가끔 linuxKit 포트 포워더가 시작되지 않던 문제를 수정했습니다. [docker/for-win#1506](https://github.com/docker/for-win/issues/1506) 문제를 해결했습니다.
    - 비공개 레지스트리에 연결할 때의 인증서 관리를 수정했습니다. [docker/for-win#1512](https://github.com/docker/for-win/issues/1512) 문제를 해결했습니다.
    - `-v //c/...`로 드라이브를 마운트할 때의 마운트 호환성을 수정했습니다. 이제 LinuxKit VM의 /host_mnt/c에 마운트됩니다. [docker/for-win#1509](https://github.com/docker/for-win/issues/1509), [docker/for-win#1516](https://github.com/docker/for-win/issues/1516), [docker/for-win#1497](https://github.com/docker/for-win/issues/1497) 문제를 해결했습니다.

### Docker Community Edition 17.12.0-ce-win45 2018-01-05

* 업그레이드

    - [Docker 17.12.0-ce](https://github.com/docker/docker-ce/releases/tag/v17.12.0-ce)

## 2017년 Edge 릴리스

### Docker Community Edition 17.12.0-ce-rc4-win44 2017-12-21

* 업그레이드

    - [Docker 17.12.0-ce-rc4](https://github.com/docker/docker-ce/releases/tag/v17.12.0-ce-rc4)
    - [Docker compose 1.18.0](https://github.com/docker/compose/releases/tag/1.18.0)

* 버그 수정과 사소한 변경

    - DNS "search domain"과 "domain name" 설정을 수정했습니다. [docker/for-win#1437](https://github.com/docker/for-win/issues/1437) 이슈를 참고하세요.
    - 사용자 이름에 공백이 있을 때의 VPNkit 문제를 수정했습니다. [docker/for-win#1429](https://github.com/docker/for-win/issues/1429) 이슈를 참고하세요.
    - 가상 머신이 종료되기 전에 가상 머신 로그를 가져오도록 진단을 개선했습니다.

### Docker Community Edition 17.12.0-ce-rc3-win43 2017-12-15

* 업그레이드

    - [Docker 17.12.0-ce-rc3](https://github.com/docker/docker-ce/releases/tag/v17.12.0-ce-rc3)

* 버그 수정과 사소한 변경

    - 지원되지 않는 Windows `CoreCountrySpecific` 에디션에 대한 설치 프로그램 검사를 수정했습니다.

### Docker Community Edition 17.12.0-ce-rc2-win41 2017-12-13

* 업그레이드

    - [Docker 17.12.0-ce-rc2](https://github.com/docker/docker-ce/releases/tag/v17.12.0-ce-rc2)
    - [Docker compose 1.18.0-rc2](https://github.com/docker/compose/releases/tag/1.18.0-rc2)

* 버그 수정과 사소한 변경

    - 데이터베이스가 시작되지 않는 유형의 시작 실패를 수정했습니다. [docker/for-win#498](https://github.com/docker/for-win/issues/498) 이슈를 참고하세요.
    - About 상자에 다양한 구성 요소의 버전을 표시합니다.
    - Docker를 제거할 때 LCOW 이미지와 컨테이너를 더 잘 제거합니다.
    - 업데이트 변경 로그의 링크가 IE 대신 기본 브라우저에서 열립니다([docker/for-win#1311](https://github.com/docker/for-win/issues/1311) 문제 해결).

### Docker Community Edition 17.11.0-ce-win40 2017-11-22

* 업그레이드

    - [Docker 17.11.0-ce](https://github.com/docker/docker-ce/releases/tag/v17.11.0-ce)

### Docker Community Edition 17.11.0-ce-rc4-win39 2017-11-17

* 업그레이드

    - [Docker 17.11.0-ce-rc4](https://github.com/docker/docker-ce/releases/tag/v17.11.0-ce-rc4)
    - [Docker compose 1.17.1](https://github.com/docker/compose/releases/tag/1.17.1)
    - Linux Kernel 4.9.60

* 버그 수정과 사소한 변경

    - 가상 머신 부팅 시작의 타임아웃을 2분으로 늘렸습니다.

### Docker Community Edition 17.11.0-ce-rc3-win38 2017-11-09

* 업그레이드

    - [Docker 17.11.0-ce-rc3](https://github.com/docker/docker-ce/releases/tag/v17.11.0-ce-rc3)

* 새 기능

    - 사용할 수 있는 경우(insider 빌드 RS4) Windows 컨테이너와 LCOW 컨테이너에 Microsoft localhost 포트 포워더를 사용합니다.

* 버그 수정과 사소한 변경

    - docker build가 성공적으로 종료되지만 이미지를 빌드하지 못하던 문제를 수정했습니다. [moby/#35413](https://github.com/moby/moby/issues/35413)
    - Windows 빠른 시작 과정의 버그를 수정했습니다. [for-win/#953](https://github.com/docker/for-win/issues/953) 문제를 해결했습니다.
    - 제거 프로그램 문제를 수정했습니다(특정한 경우에 dockerd 프로세스가 제대로 종료되지 않음).
    - 처음 시작할 때 "Try LCOW"를 클릭한 후 toolbox 마이그레이션 팝업을 제안하지 않습니다.
    - 프록시 설정에서 `docker.for.win.localhost`가 작동하지 않던 문제를 수정했습니다. [for-win/#1130](https://github.com/docker/for-win/issues/1130) 문제를 해결했습니다.

### Docker Community Edition 17.11.0-ce-rc2-win37 2017-11-02

* 업그레이드

    - [Docker 17.11.0-ce-rc2](https://github.com/docker/docker-ce/releases/tag/v17.11.0-ce-rc2)
    - [Docker compose 1.17.0](https://github.com/docker/compose/releases/tag/1.17.0)
    - Linuxkit 블루프린트를 [linuxkit/linuxkit#2633](https://github.com/linuxkit/linuxkit/pull/2633)으로 업데이트하여 CVE-2017-15650을 수정했습니다.

* 새 기능

    - Windows 컨테이너와 LCOW 컨테이너용 localhost 포트 포워더를 추가했습니다(@simonferquel 님께 감사드립니다).

* 버그 수정과 사소한 변경

    - LinuxKit 가상 머신에서 centos:5와 centos:6 이미지가 제대로 시작되지 않던 문제를 수정했습니다([docker/for-win#1245](https://github.com/docker/for-win/issues/1245) 수정).

### Docker Community Edition 17.10.0-ce-win36 2017년 10월 24일

* 업그레이드

    - [Docker 17.10.0-ce](https://github.com/docker/docker-ce/releases/tag/v17.10.0-ce)
    - [Docker Machine 0.13.0](https://github.com/docker/machine/releases/tag/v0.13.0)
    - [Docker compose 1.17.0-rc1](https://github.com/docker/compose/releases/tag/1.17.0-rc1)

* 새 기능

    - 가상 머신을 전부 Linuxkit으로 빌드합니다.
    - Windows 10 RS3에서 Microsoft Linux Containers On Windows를 실험적으로 지원합니다.

### Docker Community Edition 17.09.0-ce-win34 2017년 10월 6일

* 버그 수정

    - 일부 경우에 Docker For Windows가 시작되지 않던 문제를 수정했습니다. 가끔 VPNkit 프로세스를 종료시키던 libgmp를 더 이상 사용하지 않습니다.

### Docker Community Edition 17.09.0-ce-win31 2017년 9월 29일

* 업그레이드

    - [Docker 17.09.0-ce](https://github.com/docker/docker-ce/releases/tag/v17.09.0-ce)

* 버그 수정과 사소한 변경

    - VPNKit: DNS 캐시 포이즈닝 공격 위험을 줄이는 보안 수정을 적용했습니다(Hannes Mehnert <https://hannes.nqsb.io/> 제보).

### Docker Community Edition 17.09.0-ce-rc3-win30 2017년 9월 22일

* 업그레이드

    - [Docker 17.09.0-ce-rc3](https://github.com/docker/docker-ce/releases/tag/v17.09.0-ce-rc3)

### Docker Community Edition 17.09.0-ce-rc2-win29 2017년 9월 19일

* 업그레이드

    - [Docker 17.09.0-ce-rc2](https://github.com/docker/docker-ce/releases/tag/v17.09.0-ce-rc2)
    - Linux Kernel 4.9.49
    - AUFS 20170911

* 버그 수정과 사소한 변경

    - 커널: TASK_XACCT와 TASK_IO_ACCOUNTING을 활성화했습니다.
    - VM의 로그를 더 자주 순환합니다(docker/for-win#244).
    - VPNkit: ICMP 권한이 거부되어도 시작을 막지 않습니다. (docker/for-win#1036, docker/for-win#1035, docker/for-win#1040 수정)
    - 업데이트 확인의 사소한 버그를 수정했습니다.

### Docker Community Edition 17.09.0-ce-rc1-win28 2017년 9월 7일

* 업그레이드

    - [Docker 17.09.0-ce-rc1](https://github.com/docker/docker-ce/releases/tag/v17.09.0-ce-rc1)
    - [Docker compose 1.16.1](https://github.com/docker/compose/releases/tag/1.16.1)
    - Linux Kernel 4.9.46

* 새 기능

    - 업데이트 창에 `Skip this version` 버튼을 추가했습니다.

* 버그 수정과 사소한 변경

    - VPNKit: 서버가 보고하는 오류 메시지를 지원하도록 프로토콜을 변경했습니다.
    - 기본값으로 재설정하면 모든 엔진을 중지하고 모든 daemon.json 파일을 포함한 설정을 제거합니다.
    - 백엔드 서비스 검사를 개선했습니다(<https://github.com/docker/for-win/issues/953> 관련).
    - 자동 업데이트 확인란을 수정하여 애플리케이션을 다시 시작할 필요가 없습니다.
    - 자동 업데이트가 비활성화되었을 때의 업데이트 확인 메뉴를 수정했습니다.

### Docker Community Edition 17.07.0-win26 릴리스 노트(2017년 9월 1일 17.07.0-win26)

* 업그레이드

    - [Docker 17.07.0-ce](https://github.com/docker/docker-ce/releases/tag/v17.07.0-ce)
    - [Docker compose 1.16.0](https://github.com/docker/compose/releases/tag/1.16.0)
    - [Docker Credential Helpers 0.6.0](https://github.com/docker/docker-credential-helpers/releases/tag/v0.6.0)

### Docker Community Edition 17.07.0-rc4-win25 릴리스 노트(2017년 8월 24일 17.07.0-win25)

**업그레이드**

- [Docker 17.07.0-ce-rc4](https://github.com/docker/docker-ce/releases/tag/v17.07.0-ce-rc4)
- [Docker compose 1.16.0-rc1](https://github.com/docker/compose/releases/tag/1.16.0-rc1)

**버그 수정과 사소한 변경**

- VPNKit: 해당 TCP 연결이 5분 넘게 유휴 상태이면 소켓이 누수되던 버그를 수정했습니다([docker/for-mac#1374](https://github.com/docker/for-mac/issues/1374) 관련).

!!! note "Note"

    위 링크는 Docker for Mac 이슈로 연결됩니다. Mac 사용자가 이 문제를 제보했기 때문이며, 이 문제는 Mac과 Windows 모두에 해당했고 양쪽 모두에서 수정되었습니다.

### Docker Community Edition 17.07.0-rc3-win23 릴리스 노트(2017년 8월 21일 17.07.0-win23)

**업그레이드**

- [Docker 17.07.0-ce-rc3](https://github.com/docker/docker-ce/releases/tag/v17.07.0-ce-rc3)

**새 기능**

- Linux 데몬 구성을 설정 파일 대신 `~\.docker\daemon.json`에 저장합니다.
- Windows 데몬 구성을 설정 파일 대신 `C:\ProgramData\Docker\config\daemon.json`에 저장합니다.
- VPNKit: ping 지원을 추가했습니다!
- VPNKit: 타임아웃을 조정하거나 비활성화할 수도 있도록 `slirp/port-max-idle-timeout`을 추가했습니다.
- VPNKit: 이제 모든 곳에서 브리지 모드가 기본값입니다.

**버그 수정과 사소한 변경**

- VPNKit: UNIX 도메인 소켓 연결과 관련된 로깅을 개선했습니다.
- VPNKit: `int` 또는 `bool` 데이터베이스 키의 공백을 자동으로 잘라냅니다.

### Docker Community Edition 17.07.0-ce-rc2-win22 릴리스 노트(2017년 8월 11일 17.06.0-win22)

**업그레이드**

- [Docker 17.07.0-ce-rc2](https://github.com/docker/docker-ce/releases/tag/v17.07.0-ce-rc2)
- Linux Kernel 4.9.41

### Docker Community Edition 17.07.0-ce-rc1-win21 릴리스 노트(2017년 7월 31일 17.07.0-win21)

**업그레이드**

- [Docker 17.07.0-ce-rc1](https://github.com/docker/docker-ce/releases/tag/v17.07.0-ce-rc1)
- [Docker compose 1.15.0](https://github.com/docker/compose/releases/tag/1.15.0)
- [Docker Machine 0.12.2](https://github.com/docker/machine/releases/tag/v0.12.2)
- Linux Kernel 4.9.38

**새 기능**

- 수명 주기를 더 잘 관리하도록 이제 Windows Docker 데몬을 서비스로 시작합니다.

**버그 수정과 사소한 변경**

- Visual Studio 2017이 사용하는 Docker 정보를 레지스트리에서 이전과 같은 위치에 유지합니다([docker/for-win#939](https://github.com/docker/for-win/issues/939) 수정).
- `config.json`이 제대로 해제되지 않던 문제를 수정했습니다([docker/for-win#867](https://github.com/docker/for-win/issues/867) 수정).
- 시작할 때 더 이상 자격 증명을 자격 증명 저장소로 옮기지 않습니다.

### Docker Community Edition 17.06.1-ce-rc1-win20 릴리스 노트(2017년 7월 18일 17.06.1-win20)

**업그레이드**

- [Docker 17.06.1-ce-rc1](https://github.com/docker/docker-ce/releases/tag/v17.06.1-ce-rc1)
- Linux Kernel 4.9.36
- AUFS 20170703

**버그 수정과 사소한 변경**

- 컨테이너 ID 파일이 잠기던 문제를 수정했습니다([docker/for-win#818](https://github.com/docker/for-win/issues/818) 수정).
- PATH 환경 변수 안의 변수를 확장하지 않습니다([docker/for-win#859](https://github.com/docker/for-win/issues/859) 수정).

### Docker Community Edition 17.06.0-win17 릴리스 노트(2017년 6월 28일 17.06.0-win17)

**업그레이드**

- [Docker 17.06.0-ce](https://github.com/docker/docker-ce/releases/tag/v17.06.0-ce)

### Docker Community Edition 17.06.0-win16 릴리스 노트(2017년 6월 21일 17.06.0-rc5-ce-win16)

**업그레이드**

- [Docker 17.06.0-ce-rc5](https://github.com/docker/docker-ce/releases/tag/v17.06.0-ce-rc5)
- [Docker compose 1.14.0](https://github.com/docker/compose/releases/tag/1.14.0)

### Docker Community Edition 17.06.0-win15 릴리스 노트(2017년 6월 16일 17.06.0-rc4-ce-win15)

**업그레이드**

- [Docker 17.06.0-rc4-ce](https://github.com/docker/docker-ce/releases/tag/v17.06.0-ce-rc4)
- [Docker Credential Helpers 0.5.2](https://github.com/docker/docker-credential-helpers/releases/tag/v0.5.2)
- Linux Kernel 4.9.31

### Docker Community Edition 17.06.0-win14 릴리스 노트(2017년 6월 8일 17.06.0-rc2-ce-win14)

**업그레이드**

- [Docker 17.06.0-rc2-ce](https://github.com/docker/docker-ce/releases/tag/v17.06.0-ce-rc2)
- [Docker Machine 0.12.0](https://github.com/docker/machine/releases/tag/v0.12.0)
- [Docker compose 1.14.0-rc2](https://github.com/docker/compose/releases/tag/1.14.0-rc2)

**새 기능**

- 오류 보고 창에 기본값으로 재설정하는 버튼을 추가했습니다.
- Docker CLI와 Docker Hub, Docker Cloud의 로그인을 통합했습니다.

**버그 수정과 사소한 변경**

- Active Directory로 로그인한 사용자의 그룹 접근 검사를 수정했습니다([docker/for-win#785](https://github.com/docker/for-win/issues/785) 수정).
- 환경 변수를 검사하고 Docker 실패를 일으킬 수 있는 경우 로그에 경고를 추가합니다.

### Docker Community Edition 17.06.0-win13 릴리스 노트(2017년 6월 1일 17.06.0-rc1-ce-win13)

**업그레이드**

- [Docker 17.06.0-rc1-ce](https://github.com/docker/docker-ce/releases/tag/v17.06.0-ce-rc1)
- [Docker Credential Helpers 0.5.1](https://github.com/docker/docker-credential-helpers/releases/tag/v0.5.1)
- Linux Kernel 4.9.30

**새 기능**

- 마운트를 처음 요청할 때 필요에 따라 드라이브를 공유할 수 있습니다.
- 호스트의 실험적 DNS 이름 `docker.for.win.localhost`를 추가했습니다.
- 레지스트리 접근을 인증하는 클라이언트(즉, "로그인") 인증서를 지원합니다([docker/for-win#569](https://github.com/docker/for-win/issues/569) 수정).

**버그 수정과 사소한 변경**

- 관리자 모드로 실행되던 많은 프로세스가 이제 사용자 ID로 실행됩니다.
- 이제 클라우드 페더레이션 명령줄이 사용자 홈 디렉터리에서 열립니다.
- 보안을 강화하도록 이제 명명된 파이프를 더 제한적인 보안 설명자로 생성합니다.
- 보안 수정: Docker for Windows를 실행하려면 사용자가 특정 그룹 "docker-users"에 속해야 합니다.

### Docker Community Edition 17.0.5-win11 릴리스 노트(2017년 5월 12일 17.05.0-ce-win11)

**업그레이드**

- CVE-2017-7308 보안 수정

### Docker Community Edition 17.0.5-win9 릴리스 노트(2017년 5월 9일 17.05.0-ce-win9)

**업그레이드**

- [Docker 17.05.0-ce](https://github.com/docker/docker/releases/tag/v17.05.0-ce)
- [Docker Compose 1.13.0](https://github.com/docker/compose/releases/tag/1.13.0)
- [Docker Machine 1.11.0](https://github.com/docker/machine/releases/tag/v0.11.0)

**보안**

- 데몬의 TCP 노출(tcp://localhost:2375)을 비활성화했습니다. 이제 사용자가 직접 켜야 하는 기능입니다.

**버그 수정과 사소한 변경**

- 기본값으로 재설정하거나 제거하면 Docker CLI 설정도 재설정하고 Docker Cloud와 레지스트리에서 사용자를 로그아웃합니다.
- Windows 컨테이너의 작동을 막는 BitLocker 정책을 감지합니다.
- VMswitch 인터페이스에서 파일 공유를 명시적으로 비활성화했을 때의 문제를 수정했습니다.
- 컴퓨터 이름이 매우 길 때 가상 머신이 시작되지 않던 문제를 수정했습니다.
- Windows daemon.json 파일이 기록되지 않던 버그를 수정했습니다([docker/for-win#670](https://github.com/docker/for-win/issues/670) 수정).

### Docker Community Edition 17.0.5-win8 릴리스 노트(2017년 4월 13일 17.05.0-ce-rc1-win8)

**업그레이드**

- [Docker 17.05.0-ce-rc1](https://github.com/docker/docker/releases/tag/v17.05.0-ce-rc1)

### Docker Community Edition 17.0.4-win7 릴리스 노트(2017년 4월 6일 17.04.0-ce-win7)

**새 기능**

- 새로운 설치 프로그램 환경
- Windows Server 2016 실험적 지원

**업그레이드**

- [Docker 17.04.0-ce](https://github.com/docker/docker/releases/tag/v17.04.0-ce)
- [Docker Compose 1.12.0](https://github.com/docker/compose/releases/tag/1.12.0)
- Linux Kernel 4.9.19

**버그 수정과 사소한 변경**

- VMBus 크래시를 수정하는 패치를 커널에 추가했습니다.

### Docker Community Edition 17.04.0-ce-win6 릴리스 노트(2017년 4월 3일 17.04.0-ce-rc2-win6)

**업그레이드**

- [Docker 17.04.0-ce-rc2](https://github.com/docker/docker/releases/tag/v17.04.0-ce-rc2)
- [Docker Compose 1.12.0-rc2](https://github.com/docker/compose/releases/tag/1.12.0-rc2)
- Linux Kernel 4.9.18

**버그 수정과 사소한 변경**

- stdin에 데이터가 있는 상태로 `docker run`을 실행할 때 명명된 파이프 클라이언트 연결이 더 이상 교착 상태를 일으키지 않습니다.
- Docker 클라이언트 요청이 원시 스트림으로 업그레이드될 때 버퍼에 있던 데이터를 올바르게 처리합니다.

### Docker Community Edition 17.03.1 릴리스 노트(2017년 3월 28일 17.03.1-ce-rc1-win3)

**업그레이드**

- [Docker 17.03.1-ce-rc1](https://github.com/docker/docker/releases/tag/v17.03.1-ce-rc1)
- [Docker Credential Helpers 0.5.0](https://github.com/docker/docker-credential-helpers/releases/tag/v0.5.0)
- Linux Kernel 4.9.14

**버그 수정과 사소한 변경**

- VPNKit: 진단을 위해 NTP 트래픽을 최대 64KiB까지 캡처하고 DNS 처리를 개선했습니다.

### Docker Community Edition 17.03.0 릴리스 노트(2017년 3월 6일 17.03.0-ce-win1)

**새 기능**

- 이름을 Docker Community Edition으로 변경했습니다.
- Docker Cloud와 통합되었습니다. 로컬 CLI에서 원격 Swarm을 제어하고 저장소를 볼 수 있습니다. 이 기능은 모든 사용자에게 점진적으로 배포될 예정입니다.

**업그레이드**

- [Docker 17.03.0-ce](https://github.com/docker/docker/releases/tag/v17.03.0-ce)
- [Docker Compose 1.11.2](https://github.com/docker/compose/releases/tag/1.11.2)
- [Docker Machine 0.10.0](https://github.com/docker/machine/releases/tag/v0.10.0)
- Linux Kernel 4.9.12

**버그 수정과 사소한 변경**

- VPNKit: 레이블 포인터를 가리키는 포인터가 포함된 DNS 패킷의 언마샬링을 수정했습니다.
- Hyper-V Integration Services를 이름이 아닌 ID로 찾습니다.
- 서비스가 중지되었을 때 CPU를 100% 사용하지 않습니다.
- 업로드할 때 진단 ID를 로그에 기록합니다.
- 방화벽 처리를 개선했습니다. 시간이 오래 걸릴 수 있으므로 규칙 목록을 더 이상 조회하지 않습니다.
- 원하는 엔진이 시작되지 않아도 이전 엔진으로 롤백하지 않습니다.

### Docker Community Edition 17.03.0 릴리스 노트(2017년 2월 22일 17.03.0-ce-rc1-win1)

**새 기능**

- Docker Community Edition을 도입했습니다.
- Docker Cloud와 통합되었습니다. 로컬 CLI에서 원격 Swarm을 제어하고 저장소를 볼 수 있습니다. 이 기능은 모든 사용자에게 점진적으로 배포되고 있습니다.

**업그레이드**

- Docker 17.03.0-ce-rc1
- Linux Kernel 4.9.11

**버그 수정과 사소한 변경**

- VPNKit: 레이블 포인터를 가리키는 포인터가 포함된 DNS 패킷의 언마샬링을 수정했습니다.
- Hyper-V Integration Services를 이름이 아닌 ID로 찾습니다.
- 서비스가 중지되었을 때 CPU를 100% 사용하지 않습니다.
- 업로드할 때 진단 ID를 로그에 기록합니다.
- 방화벽 처리를 개선했습니다. 시간이 오래 걸릴 수 있으므로 규칙 목록을 더 이상 조회하지 않습니다.
- 원하는 엔진이 시작되지 않아도 이전 엔진으로 롤백하지 않습니다.

### Beta 41 릴리스 노트(2017년 2월 7일 1.13.1-rc2-beta41)

**업그레이드**

- Docker 1.13.1-rc2
- [Docker Compose 1.11.0-rc1](https://github.com/docker/compose/releases/tag/1.11.0-rc1)
- Linux kernel 4.9.8

**버그 수정과 사소한 개선**

- VPNKit: 캐시에서 보내는 DNS 응답에 Recursion Available 비트를 설정합니다.
- Linux VM 안에서 4222 포트를 사용하지 않습니다.

### Beta 40 릴리스 노트(2017년 1월 31일 1.13.1-rc1-beta40)

**업그레이드**

- [Docker 1.13.1-rc1](https://github.com/docker/docker/releases/tag/v1.13.1-rc1)
- Linux kernel 4.9.6

**버그 수정과 사소한 개선**

- Set-VMFirmware의 `ObjectNotFound` 시작 오류를 수정했습니다.
- 방화벽을 구성할 때 자세한 로그를 추가합니다.
- 실험적 기능 문서 링크를 추가했습니다.
- About 대화 상자의 저작권 표시를 수정했습니다.
- VPNKit: 진단이 지나치게 많은 데이터를 캡처하지 않게 했습니다.
- VPNKit: 가상 이더넷 링크에서 가끔 패킷 손실(잘림)을 일으키던 원인을 수정했습니다.
- TimeSync 프로토콜 버전 협상을 수정했습니다(커널 업데이트를 통해).

### Beta 39 릴리스 노트(2017년 1월 26일 1.13.0-beta39)

**업그레이드**

- Linux kernel 4.9.5

**새 기능**

- DNS 포워더가 오작동하는 서버의 응답을 무시합니다.
- DNS 포워더가 모든 쿼리를 병렬로 보내고 결과를 순서대로 처리합니다.
- DNS 포워더가 일반 검색에 영역이 지정된 서버를 포함합니다.
- 단일 스트림 TCP 처리량을 크게 높였습니다.

**버그 수정과 사소한 개선**

- 포트 포워딩의 일부 타임아웃 문제를 수정했습니다.
- 스왑이 마운트되지 않던 문제를 수정했습니다([docker/for-win#403](https://github.com/docker/for-win/issues/403)).
- aufs xattr 삭제 문제를 수정했습니다([docker/docker#30245](https://github.com/docker/docker/issues/30245)).

### Beta 38 릴리스 노트(2017년 1월 20일 1.13.0-beta38)

**업그레이드**

- [Docker 1.13.0](https://github.com/docker/docker/releases/tag/v1.13.0)
- [Docker Compose 1.10](https://github.com/docker/compose/releases/tag/1.10.0)
- [Docker Machine 0.9.0](https://github.com/docker/machine/releases/tag/v0.9.0)
- [Notary 0.4.3](https://github.com/docker/notary/releases/tag/v0.4.3)
- Linux kernel 4.9.4
- qcow-tool 0.7.2

**새 기능**

- 이제 Linux 볼륨의 저장 위치를 옮길 수 있습니다.
- 재부팅할 때 디스크 공간을 회수합니다.
- 이제 파일 공유 경로를 편집할 수 있습니다.
- 메모리를 256MiB 단위로 할당할 수 있습니다.
- 이제 프록시를 완전히 비활성화할 수 있습니다.
- qemu를 사용하여 arm, aarch64, ppc64le 아키텍처를 지원합니다.
- Docker 데몬의 고급 구성을 위한 전용 환경설정 창을 추가했습니다(daemon.json 편집).
- Docker 실험 모드를 켜고 끌 수 있습니다.
- 분할 DNS VPN 구성을 더 잘 지원합니다.
- 더 많은 DNS 서버를 사용하고 순서를 지킵니다.

**버그 수정과 사소한 변경**

- Docker가 다시 시작되는 동안에는 설정을 편집할 수 없습니다.
- About 상자에서 복사/붙여넣기를 지원합니다.
- 24시간마다 자동 업데이트를 확인합니다.
- 커널이 vsyscall=emulate 인수로 부팅되고 Moby에서 CONFIG_LEGACY_VSYSCALL이 NONE으로 설정됩니다.
- 쓰기 부하가 높을 때 발생하던 vsock 교착 상태를 수정했습니다.
- 분석 데이터 전송을 거부하면 버그 보고서를 보내기 전에 승인을 요청합니다.
- 검색 도메인이 `DomainName`으로 읽힐 수 있던 버그를 수정했습니다.
- HTTP 프록시 설정 전용 환경설정 창을 추가했습니다.
- CPU와 메모리 컴퓨팅 리소스 전용 환경설정 창을 추가했습니다.
- 개인정보 보호 설정을 일반 환경설정 창으로 옮겼습니다.
- 환영 고래 메뉴를 닫으면 환경설정 창이 사라지던 문제를 수정했습니다.
- HyperKit: 코드를 정리하고 사소한 문제를 수정했습니다.
- 로깅과 진단을 개선했습니다.
- osxfs: 지연 시간을 개선하도록 libev/kqueue로 전환했습니다.
- VPNKit: DNS 처리를 개선했습니다.
- VPNKit: 진단을 개선했습니다.
- VPNKit: 전달된 UDP 데이터그램이 올바른 원본 포트 번호를 갖습니다.
- VPNKit: DNS 응답의 로컬 캐시를 추가했습니다.
- VPNKit: 한 요청이 실패해도 동시에 진행 중인 다른 요청은 성공할 수 있게 합니다. 예를 들어 IPv6가 작동하지 않아도 IPv4 서버는 작동할 수 있습니다.
- VPNKit: 연결 추적이 활성 연결 수를 실제보다 적게 추정할 수 있던 버그를 수정했습니다.

### Beta 37 릴리스 노트(2017년 1월 16일 1.13.0-rc7-beta37)

**업그레이드**

- Docker 1.13.0-rc7
- Notary 0.4.3
- Linux kernel 4.9.3

### Beta 36 릴리스 노트(2017년 1월 12일 1.13.0-rc6-beta36)

!!! important "Important"

    Docker 1.12의 실험적 "관리형 플러그인" 기능으로 설치한 플러그인은 업그레이드하기 전에 제거해야 합니다.

**업그레이드**

- Docker 1.13.0-rc6
- Docker Compose 1.10-rc2
- Linux Kernel 4.9.2

**버그 수정과 사소한 개선**

- 제거 과정의 안정성을 높였습니다.

### Beta 35 릴리스 노트(2017년 1월 6일 1.13.0-rc5-beta35)

!!! important "Important"

    Docker 1.12의 실험적 "관리형 플러그인" 기능으로 설치한 플러그인은 업그레이드하기 전에 제거해야 합니다.

**업그레이드**

- Docker 1.13.0-rc5
- Docker Compose 1.10-rc1

## 2016년 Edge 릴리스

### Beta 34 릴리스 노트(2016년 12월 20일 1.13.0-rc4-beta34)

**새 기능**

- Daemon.json 편집을 위한 기본 UI

**업그레이드**

- Docker 1.13.0-rc4
- Linux Kernel 4.8.15

**버그 수정과 사소한 변경**

- 프록시 UI를 개선했습니다.
- Windows 컨테이너의 진단을 개선했습니다.
- 이제 베타에서 Windows 컨테이너의 기본 실험/디버그 플래그가 설정됩니다.
- Windows 컨테이너의 기본값 재설정 스크립트를 개선했습니다.
- 이제 About 상자에서 복사/붙여넣기를 할 수 있습니다.

### Beta 33 릴리스 노트(2016년 12월 15일 1.13.0-rc3-beta33)

!!! important "Important"

    Docker 1.12의 실험적 "관리형 플러그인" 기능으로 설치한 플러그인은 업그레이드하기 전에 제거해야 합니다.

**새 기능**

- 이미지와 호스트에 마운트되지 않은 볼륨이 들어 있는 VHDX 파일을 옮길 수 있습니다(UI의 "advanced" 탭 사용).

**업그레이드**

- Linux Kernel 4.8.14

**버그 수정과 사소한 변경**

- Bugsnag 보고가 다시 작동합니다.
- 로그와 Windows 컨테이너 관련 메모리 누수를 수정했습니다.

### Beta 32.1 릴리스 노트(2016년 12월 9일 1.13.0-rc3-beta32.1)

!!! important "Important"

    Docker 1.12의 실험적 "관리형 플러그인" 기능으로 설치한 플러그인은 업그레이드하기 전에 제거해야 합니다.

**핫픽스**

- Hyper-V Windows 기능 감지를 수정했습니다.

**새 기능**

- Windows 컨테이너 설정 패널
- Windows 컨테이너: 설정 패널에서 다시 시작
- Windows 컨테이너: 공장 기본값
- Windows 컨테이너: Daemon.json 수정
- Windows 컨테이너: 프록시 설정을 수정할 수 있습니다.
- qemu를 사용하여 arm, aarch64, ppc64le 아키텍처를 지원합니다.

**업그레이드**

- Docker 1.13.0-rc3
- Docker Machine 0.9.0-rc2
- Linux Kernel 4.8.12

**버그 수정과 사소한 변경**

- Windows와 Linux 컨테이너 사이의 시간 차이가 사라집니다.
- VPNKit: 진단을 개선했습니다.
- 드라이브 공유 코드를 개선했습니다.
- 이전 Insider Preview에서 Windows 컨테이너를 활성화하는 데 쓰던 기존 "Disable oplocks" 편법을 제거했습니다.

### Beta 32 릴리스 노트(2016년 12월 7일 1.13.0-rc3-beta32)

!!! important "Important"

    Docker 1.12의 실험적 "관리형 플러그인" 기능으로 설치한 플러그인은 업그레이드하기 전에 제거해야 합니다.

**새 기능**

- Windows 컨테이너 설정 패널과 옵션이 작동합니다. 이전 릴리스에서는 [Windows 컨테이너 모드](../troubleshoot-and-support/faqs/windowsfaqs.md#how-do-i-switch-between-windows-and-linux-containers)의 설정이 구현되지 않았습니다.
- Windows 컨테이너: 설정 패널에서 다시 시작하는 기능이 작동합니다.
- Windows 컨테이너: 공장 기본값
- Windows 컨테이너: `Daemon.json`을 수정할 수 있습니다.
- Windows 컨테이너: 프록시 설정을 수정할 수 있습니다.
- qemu를 사용하여 arm, aarch64, ppc64le 아키텍처를 지원합니다.

**업그레이드**

- Docker 1.13.0-rc3
- Docker Machine 0.9.0-rc2
- Linux Kernel 4.8.12

**버그 수정과 사소한 변경**

- Windows와 Linux 컨테이너 사이의 시간 차이가 사라집니다.
- VPNKit: 진단을 개선했습니다.
- 드라이브 공유 코드를 개선했습니다.
- 이전 Insider Preview에서 Windows 컨테이너를 활성화하는 데 쓰던 기존 "Disable oplocks" 편법을 제거했습니다.

### Beta 31 릴리스 노트(2016년 12월 1일 1.13.0-rc2-beta31)

**새 기능**

- Windows 컨테이너 데몬이 이미지를 풀할 때 HTTP/HTTPS 프록시 설정을 사용합니다.
- 디스크의 TRIM을 지원합니다(가상 디스크 축소).
- 호스트가 절전 모드에서 깨어난 뒤 가상 머신의 시간을 강제로 동기화합니다.

**업그레이드**

- Docker 1.13.0-rc2
- Dockerd 1.13.0-rc2(Windows 컨테이너)
- Docker Compose 1.9.0
- Docker Machine 0.9.0-rc1
- Linux kernel 4.8.10

**버그 수정과 사소한 변경**

- VPNKit: 응답에서 리소스 레코드의 순서를 바꾸지 않습니다.
- VPNKit: 불필요한 로그의 양을 줄였습니다.
- 부팅 과정을 최적화했습니다.
- 진단을 개선하고 속도를 높였습니다.
- GUI 초기화에 실패하면 오류를 로그에 기록합니다.
- Trend Micro Office Scan 때문에 API 프록시가 공유된 드라이브가 없다고 판단하던 문제를 수정했습니다.
- 가상화 문서 링크를 표시합니다.
- 로그를 파일에 더 자주 플러시합니다.
- SMB/방화벽 문서의 URL을 수정했습니다.
- 중복된 방화벽 규칙을 제대로 제거합니다.

### Beta 30 릴리스 노트(2016년 11월 10일 1.12.3-beta30)

**업그레이드**

- Docker Compose 1.9.0-rc4
- Linux kernel 4.4.30

**버그 수정과 사소한 변경**

- 중지할 때 디스크를 최적화합니다.
- 공장 초기화할 때 항상 디스크를 제거합니다.
- 로깅과 진단을 개선했습니다.

### Beta 29.3 릴리스 노트(2016년 11월 2일 1.12.3-beta29.3)

**업그레이드**

- Docker Compose 1.9.0-rc2

### Beta 29.2 릴리스 노트(2016년 10월 27일 1.12.2-beta29.2)

**핫픽스**

- Docker 1.12.3으로 업그레이드했습니다.

### Beta 29.1 릴리스 노트(2016년 10월 26일 1.12.1-beta29.1)

**핫픽스**

- 누락된 `/dev/pty/ptmx` 문제를 수정했습니다.

### Beta 29 릴리스 노트(2016년 10월 25일 1.12.3-rc1-beta29)

Windows 컨테이너 지원은 Windows 10 컨테이너 기능에 의존하며, 이 기능은 현재 **실험적**입니다. Windows 10 Pro(1607, 빌드 번호 14393)에서 완전히 작동하려면 업데이트 `KB3192366`(곧 Windows Update로 릴리스 예정)이 필요합니다. 일부 Insider 빌드에서는 작동하지 않을 수 있습니다.

**새 기능**

- 사용자가 가상 머신의 구성을 변경한 경우 이를 복원합니다.
- 이제 Overlay2가 기본 스토리지 드라이버입니다. 공장 초기화 후에는 overlay2가 자동으로 사용됩니다.
- 파일 공유를 차단할 수 있는 방화벽 구성을 감지합니다.
- 제품 개선에 도움이 되도록 더 많은 GUI 사용 통계를 전송합니다.

**업그레이드**

- Docker 1.12.3-rc1
- Linux Kernel 4.4.27

**버그 수정과 사소한 변경**

- 공유 드라이브의 마운트/마운트 해제 속도를 높였습니다.
- 공유 드라이브의 마운트/마운트 해제에 타임아웃을 추가했습니다.
- 진단에 설정을 추가했습니다.
- memlock의 기본 ulimit을 늘렸습니다(<https://github.com/docker/for-mac/issues/801> 수정).
- GAC에 있는 이전 버전의 Nlog 라이브러리를 사용하지 않게 했습니다.

### Beta 28 릴리스 노트(2016년 10월 13일 1.12.2-rc3-beta28)

Windows 컨테이너 지원은 Windows 10 컨테이너 기능에 의존하며, 이 기능은 현재 **실험적**입니다. Windows 10 Pro(1607, 빌드 번호 14393)에서 완전히 작동하려면 업데이트 `KB3192366`(곧 Windows Update로 릴리스 예정)이 필요합니다. 일부 Insider 빌드에서는 작동하지 않을 수 있습니다.

**새 기능**

- HyperV 디스크 경로를 더 이상 하드코딩하지 않으므로 비표준 경로에서도 Toolbox 가져오기가 작동합니다.
- 모든 HyperV 기능이 활성화되어 있는지 확인합니다.
- 사용자가 Windows 컨테이너로 전환할 수 없는 이유를 시스템 트레이의 툴팁으로 명확히 알려 줍니다.
- 로그에 Moby 콘솔을 추가했습니다.
- 현재 엔진을 다른 설정과 함께 저장합니다.
- Notary 버전 0.4.2를 설치합니다.

**업그레이드**

- Docker 1.12.2
- 커널 4.4.24

**버그 수정과 사소한 변경**

- 비밀번호 이스케이프 회귀 문제를 수정했습니다.
- 특히 신뢰할 수 있는 CA를 위해 데이터베이스에 큰 값을 쓸 수 있도록 지원합니다.
- 이제 VPNKit이 종료되면 다시 시작됩니다.
- 잘못된 "DockerNat" 스위치를 사용하지 않게 했습니다.
- PowerShell 스택 추적을 보존합니다.
- 각 로그 파일의 맨 위에 OS와 애플리케이션 버전을 기록합니다.

### Beta 27 릴리스 노트(2016년 9월 28일 1.12.2-rc1-beta27)

**새 기능**

* File Sharing 대화 상자와 그 기반 메커니즘을 다시 만들었습니다.
* 사용자 이름을 미리 채웁니다.
* 사용자/비밀번호가 유효하지 않을 때 더 빠르고 안정적으로 알려 줍니다.
* 도메인 사용자를 더 잘 지원합니다.
* 다른 이유로 파일 공유에 실패하면 로그에 오류 메시지를 남깁니다.

**업그레이드**

* Docker 1.12.2-rc1
* Docker Machine 0.8.2
* Docker Compose 1.8.1
* 커널 4.4.21
* AUFS 20160912

**버그 수정과 사소한 변경**

* Linux 컨테이너와 Windows 컨테이너 사이의 전환을 개선했습니다. 오류 메시지가 나아지고 안정성이 높아졌으며 더 많은 예외 상황을 처리합니다.
* 이전에 Windows 컨테이너를 사용해 본 사용자에게 남아 있을 수 있는 dockerd를 종료합니다.
* DNS 서버만 설정한 경우에는 가상 머신을 다시 만들지 않습니다.
* 이제 제거 프로그램이 서비스를 제대로 중지하지 못하면 강제로 종료합니다.
* VPNKit과 DataKit 프로세스가 종료되면 다시 시작합니다.
* VPNKit: 파일 설명자가 고갈되지 않도록 연결 수를 제한합니다.
* VPNKit: 2035바이트보다 큰 UDP 데이터그램을 처리합니다.
* VPNKit: DNS가 사용하는 파일 설명자 수를 줄였습니다.
* 디버그 정보를 개선했습니다.

### Beta 26 릴리스 노트(2016년 9월 14일 1.12.1-beta26)

**새 기능**

* Windows 컨테이너를 기본적으로 지원합니다. Windows 10 빌드 14372 이상에서는 `systray` 아이콘의 스위치로 Docker CLI가 통신할 데몬(Linux 또는 Windows)을 바꿀 수 있습니다.

* 신뢰할 수 있는 레지스트리를 투명하게 지원하도록 Windows 호스트의 모든 신뢰할 수 있는 CA(루트 또는 중간)를 Moby에 자동으로 복사합니다.

* `Reset Credentials`가 공유 드라이브의 공유도 해제합니다.

* 이제 로그를 매일 순환합니다.

**업그레이드**

* Linux kernel 4.4.20
* AUFS 20160905

**버그 수정과 사소한 변경**

* 더 이상 같은 DNS 설정을 데몬에 두 번 보내지 않습니다.

* Windows 10 Anniversary Update에서 남아 있는 네트워크 어댑터를 제거하는 기능을 수정했습니다.

* 이제 진단 정보를 업로드하면 설정에 올바른 상태 메시지가 표시됩니다.

### Beta 25 릴리스(2016년 9월 7일 1.12.1-beta25)

**새 기능**

* 여러 DNS 서버를 지원합니다.

**버그 수정과 사소한 변경**

* 이름 서버 검색을 개선했습니다.
* VPNKit이 검색 도메인을 지원합니다.
* CIFS(common internet file system) 버전을 3.02로 설정했습니다.

**알려진 문제**

* 호스트 파일 시스템 공유에는 UTF-8 비밀번호만 지원됩니다.

* Docker가 남아 있는 네트워크 어댑터를 자동으로 비활성화합니다. 이를 제거하는 유일한 방법은 `devmgmt.msc`를 사용해 수동으로 제거하는 것입니다.

### Beta 24 릴리스(2016년 8월 23일 1.12.1-beta24)

**업그레이드**

* Docker 1.12.1
* Docker Machine 0.8.1
* Linux kernel 4.4.19
* AUFS 20160822

**버그 수정과 사소한 변경**

* `slirp`: UDP NAT가 사용하는 소켓 수를 줄이고 NAT 규칙이 예상보다 일찍 만료될 가능성을 낮췄습니다.

**알려진 문제**

* 호스트 파일 시스템 공유에는 UTF-8 비밀번호만 지원됩니다.

* Docker가 남아 있는 네트워크 어댑터를 자동으로 비활성화합니다. 이를 제거하는 유일한 방법은 `devmgmt.msc`를 사용해 수동으로 제거하는 것입니다.

### Beta 23 릴리스(2016년 8월 16일 1.12.1-rc1-beta23)

**새 기능**

* 바인드 마운트된 폴더에서 심볼릭 링크를 지원하도록 `mfsymlinks` smb 옵션을 추가했습니다.
* 바인드 마운트된 폴더에서 sqlite를 지원하도록 `nobrl` smb 옵션을 추가했습니다.
* 오래된 Kitematic 버전을 감지합니다.

**업그레이드**

* Docker 1.12.1-rc1
* Linux kernel 4.4.17
* AUFS 20160808

**버그 수정과 사소한 변경**

* 호스트 파일 시스템 공유의 비밀번호 처리를 수정했습니다.
* Docker의 시작이나 네트워크 사용을 막는 남아 있는 네트워크 어댑터를 자동으로 비활성화합니다.
* `reset to factory defaults` 시 중복된 MobyLinuxVM을 자동으로 삭제합니다.
* 업그레이드 후 Docker가 더 이상 Toolbox에서 가져올지 묻지 않습니다.
* 이제 Hyper-V를 활성화한 직후에 Toolbox에서 가져올 수 있습니다.
* Moby 진단과 커널 업데이트를 수정했습니다.
* 진단에 디버그 정보를 더 추가했습니다.
* Mixpanel을 사용할 수 없을 때 익명 통계 전송이 더 이상 멈추지 않습니다.
* Hyper-V 감지와 활성화 메커니즘을 개선했습니다.
* 이제 VPNKit을 OCaml 4.02.3 대신 4.03으로 컴파일합니다.
* 릴리스 노트에서 줄바꿈을 지원합니다.
* Docker 데몬이 응답하지 않을 때의 오류 메시지를 개선했습니다.
* 이제 구성 데이터베이스를 메모리에 저장합니다.
* PowerShell 오류의 스택 추적을 보존합니다.
* 오류 창에 서비스 스택 추적을 표시합니다.
* Moby: 기본 sysfs 설정을 사용하고 투명한 대용량 페이지(transparent huge pages)를 비활성화했습니다.
* Moby: 컨테이너에서 systemd를 지원하도록 cgroup을 마운트합니다.

**알려진 문제**

* 호스트 파일 시스템 공유에는 UTF-8 비밀번호만 지원됩니다.
* Docker가 남아 있는 네트워크 어댑터를 자동으로 비활성화합니다. 이를 제거하는 유일한 방법은 `devmgmt.msc`를 사용해 수동으로 제거하는 것입니다.

### Beta 22 릴리스(2016년 8월 11일 1.12.0-beta22)

릴리스되지 않았습니다. 변경 사항은 Beta 23을 참고하세요.

**알려진 문제**

* Docker가 남아 있는 네트워크 어댑터를 자동으로 비활성화합니다. 이를 제거하는 유일한 방법은 `devmgmt.msc`를 사용해 수동으로 제거하는 것입니다.

### Beta 21 릴리스(2016년 7월 28일 1.12.0-beta21)

**새 기능**

* 이제 Docker for Windows를 **stable**과 **beta** 두 채널로 제공합니다. 새 기능과 버그 수정은 베타 채널 사용자에게 자동 업데이트로 먼저 제공됩니다. stable 채널의 업데이트는 훨씬 드물며 Docker Engine의 주 릴리스와 부 릴리스에 맞춰 이루어집니다. 충분히 테스트되어 프로덕션에 사용할 준비가 된 기능만 stable 채널 릴리스에 추가됩니다. 두 채널의 다운로드와 자세한 내용은 [Windows에 Docker Desktop 설치하기](../setup/install/windows-install.md)를 참고하세요.

* Docker 호스트 이름을 제거했습니다. 포트를 내보낸 컨테이너는 localhost로 접근할 수 있습니다.

* 사용자가 beta 채널과 stable 채널 중 어느 쪽을 사용하는지 UI에 표시합니다.

**업그레이드**

* 실험적 기능이 포함된 Docker 1.12.0
* Docker Machine 0.8.0
* Docker Compose 1.8.0

**버그 수정과 사소한 변경**

* 노출된 포트로 컨테이너에 데이터를 전송할 때의 네트워킹 문제를 수정했습니다.
* qemu-img의 소스를 포함합니다.
* 사용자 로그인 이름에 공백이 있을 때 Toolbox에서 마이그레이션하는 기능을 수정했습니다.
* hyperV가 아직 활성화되지 않았으면 Toolbox에서의 마이그레이션을 비활성화합니다.
* 더 많은 창을 ESC로 닫을 수 있습니다.
* 크래시 보고서에 채널을 추가했습니다.
* Windows Insider 빌드 14367에서 발생하는 경로 재작성 버그를 수정했습니다.
* MobyLinux.ps1 스크립트를 단순화했습니다.

**알려진 문제**

* 이전 Kitematic 버전은 Docker for Windows와 호환되지 않습니다. 시스템 트레이의 **Open Kitematic...** 링크를 클릭하기 전에 `C:\Program Files\Docker\Kitematic` 폴더를 수동으로 삭제해야 합니다.

### Beta 20 릴리스(2016년 7월 19일 1.12.0-rc4-beta20)

**새 기능**

* `localhost`로의 포트 포워딩을 비활성화하는 UI 옵션을 제거했습니다.

**버그 수정과 사소한 변경**

* `docker.sock` 권한 문제를 수정했습니다.
* 설정 패널이 열릴 때 업데이트를 확인하지 않습니다.
* 더 이상 필요 없는 DNS 우회 방법을 제거했습니다.
* 더 많은 상황에서 보조 DNS 서버를 사용합니다.
* 리소스가 고갈되지 않도록 동시 포트 포워딩 수를 제한합니다.
* 손상 문제를 피하도록 데이터베이스를 "베어" git 저장소로 저장합니다.

### Beta 19 릴리스(2016년 7월 14일 1.12.0-rc4-beta19)

**새 기능**

* 사용 통계 전송을 거부하는 옵션을 추가했습니다(현재는 Edge 채널에만 제공).
* 크래시 보고서를 업로드하는 새 오류 대화 상자를 추가했습니다.

**업그레이드**

* Docker 1.12.0 RC4
* Docker Compose 1.8.0 RC2
* Docker Machine 0.8.0 RC2
* Linux kernel 4.4.15

**버그 수정과 사소한 변경**

* `com.docker.slirp`: UDP 응답이 잘릴 때 필요한 DNS TCP 폴백 수정을 포함했습니다.
* `docker build/events/logs/stats...`를 Ctrl-C로 중단해도 더 이상 누수가 발생하지 않습니다.
* 버전을 다운로드하는 동안 업데이트 창의 모든 버튼을 비활성화합니다.

### Beta 18.1 릴리스(2016년 7월 7일 1.12.0-rc3-beta18.1)

!!! note "Note"

    Docker 1.12.0 RC3 릴리스에는 RC2와 하위 호환되지 않는 변경이 있습니다. 컨테이너를 다시 만들거나 업데이트하면 해결할 수 있습니다.

**핫픽스**

* "Hijack is incompatible with use of CloseNotifier" 오류를 일으키던 문제를 수정했습니다. 빌드 중 `Ctrl-C`에 대한 이전 수정을 되돌립니다.

**새 기능**

* 이제 포트를 localhost로 포워딩하는 것이 기본값입니다.
* 설정에 `http`/`https` 프록시 구성을 추가했습니다.
* 처음 실행할 때 Toolbox의 기본 머신을 가져올 수 있습니다.
* 크래시 보고서를 수집하고 업로드할 때 표시되는 UI를 추가했습니다.
* 6시간마다 업데이트를 확인합니다.

**업그레이드**

* Docker 1.12.0 RC3

**버그 수정과 사소한 변경**

* Docker API 프록시가 1.12 기능(예: 상태 확인)을 처리하지 못하던 문제를 수정했습니다.
* 가상 머신 프로세스를 강제로 종료할 때 프로세스가 이미 중지되어 있으면 무시합니다.
* 가상 머신을 중지할 때 항상 Docker 프록시를 중지합니다.
* 업데이트 창이 `.msi`를 `C:\Program Files\Docker`에 다운로드하지 않게 했습니다.
* Docker가 시작되는 동안에는 모든 설정이 비활성화되어야 합니다. (이 회귀 문제는 Beta 17에서 발생했습니다)
* VPNKit: 네트워크 연결 수가 늘어날 때의 확장성을 개선했습니다.
* 데이터베이스 연결을 개선했습니다.
* 종료 서비스를 사용할 수 없으면 무시합니다.

### Beta 18 릴리스(2016년 7월 6일 1.12.0-rc3-beta18)

**새 기능**

* 이제 포트를 localhost로 포워딩하는 것이 기본값입니다.
* 설정에 `http`/`https` 프록시 구성을 추가했습니다.
* 처음 실행할 때 Toolbox의 기본 머신을 가져올 수 있습니다.
* 크래시 보고서를 수집하고 업로드할 때 표시되는 UI를 추가했습니다.
* 6시간마다 업데이트를 확인합니다.

**업그레이드**

* Docker 1.12.0 RC3

**버그 수정과 사소한 변경**

* `docker build`를 Ctrl-C로 중단하면 실제로 빌드가 중지됩니다.
* Docker API 프록시가 1.12 기능(예: 상태 확인)을 처리하지 못하던 문제를 수정했습니다.
* VM 프로세스를 강제로 종료할 때 프로세스가 이미 중지되어 있으면 무시합니다.
* VM을 중지할 때 항상 Docker 프록시를 중지합니다.
* 업데이트 창이 `.msi`를 `C:\Program Files\Docker`에 다운로드하지 않게 했습니다.
* Docker가 시작되는 동안에는 모든 설정이 비활성화되어야 합니다. (이 회귀 문제는 Beta 17에서 발생했습니다)
* VPNKit: 네트워크 연결 수가 늘어날 때의 확장성을 개선했습니다.
* 데이터베이스 연결을 개선했습니다.
* 종료 서비스를 사용할 수 없으면 무시합니다.

### Beta 17 릴리스(2016년 6월 29일 1.12.0-rc2-beta17)

**업그레이드**

* Linux kernel 4.4.14, aufs 20160627

**버그 수정과 사소한 변경**

* 로그인 이름에 공백이 있는 사용자를 지원합니다.
* `dotnet restore`가 멈출 수 있던 일부 경우를 수정했습니다.
* 이미지에 대한 `docker inspect`를 수정했습니다.
* Hyper-V 관리자에서 콘솔을 제거했습니다.
* VPN 연결 진단을 개선하고 서비스 포트 오프너의 로그를 추가했습니다.
* swarm 서비스가 실행 중일 때 부팅 시간이 길어지는 것에 맞춰 Moby의 부팅 순서를 개선했습니다.
* 종료되지 않는 가상 머신의 전원을 강제로 끕니다.
* 변경 로그의 링크를 클릭하면 브라우저가 열립니다.
* 문서 링크를 수정했습니다.
* Kitematic을 다운로드하는 URL을 수정했습니다.
* 서명 인증서를 갱신했습니다.
* 방화벽과 네트워크 스위치 관련 오류를 수정했습니다.
* PowerShell 스크립트의 구문 분석 오류를 수정했습니다.

### Beta 16 릴리스(2016년 6월 17일 1.12.0-rc2-beta16)

**업그레이드**

* Docker 1.12.0 RC2
* docker-compose 1.8.0 RC1
* docker-machine 0.8.0 RC1
* Alpine 3.4

**버그 수정과 사소한 변경**

* VPN 모드를 수정했습니다.
* localhost 포트 포워딩 성능 문제를 수정했습니다.
* 공유 목록에서 마운트되거나 마운트 해제된 드라이브를 자동으로 감지합니다.

    - 애플리케이션 이름을 "DockerforWindows"에서 "Docker for Windows"로 변경했습니다.
    - 여러 업데이트 창이 동시에 표시되지 않게 했습니다.

### Beta 15 릴리스(2016년 6월 10일 1.11.2-beta15)

**새 기능**

* 컨테이너 포트를 `localhost`에 노출하는 새로운 실험적 네트워킹 모드
* sysctl.conf를 구성하는 새 Settings 메뉴
* http 프록시를 구성하는 새 Settings 메뉴
* VPN 모드 설정을 제거했습니다(이제 VPN 모드만 지원합니다).
* vSwitch NAT 구성을 제거했습니다.

**업그레이드**

* Docker 1.11.2
* Linux 4.4.12, AUFS 20160530

**버그 수정과 사소한 변경**

* `Import from toolbox` 옵션을 General Settings로 옮겼습니다.
* 구성 데이터베이스에 쓰는 타임아웃을 늘렸습니다.
* Mixpanel에 익명 통계를 보내면 애플리케이션이 중지되던 문제를 수정했습니다.
* 부팅 시간을 단축했습니다.
* 이제 모든 명명된 파이프의 앞에 `docker`라는 단어가 붙습니다.
* 이제 업데이트 창에 전체 버전 번호가 표시됩니다.
* 기본 데몬 구성에서 더 이상 디버그를 활성화하지 않습니다.
* 설정 패널의 반응이 빨라졌고 새로운 고래도 있습니다 :-)
* 로그와 디버그 정보를 개선했습니다.

### Beta 14 릴리스(2016년 6월 2일 1.11.1-beta14)

**새 기능**

* Docker 데몬을 구성할 수 있게 했습니다(`config.json` 편집).
* VPN 모드를 기본으로 활성화합니다.
* 가상 머신 네트워크 구성에서 DHCP를 제거했습니다.
* 사용자가 구성할 수 있는 NAT 접두사와 DNS 서버
* 진단 정보를 업로드하는 새 피드백 창
* **Settings** 창의 새 상태 표시기
* 크래시 보고서와 함께 가상 머신 로그를 업로드합니다.
* 움직이는 환영 고래

**버그 수정과 사소한 변경**

* 비밀번호에 ASCII가 아닌 문자를 지원합니다.
* 드라이브 공유 해제 작업을 수정했습니다.
* 서비스에서 보낸 예외의 역직렬화를 수정했습니다.
* 이제 백엔드 서비스가 실행 중이 아니면 GUI가 서비스를 시작합니다.
* 백엔드 서비스가 실행 중이 아니고 사용자가 종료만 하려는 경우 앱이 더 이상 오류를 표시하지 않습니다.

**알려진 문제**

* Windows NAT 구현의 제한 때문에 다른 NAT 접두사와의 공존을 신중하게 관리해야 합니다.

### Beta 13 릴리스(2016년 5월 25일 1.11.1-beta13)

**새 기능**

이 베타 릴리스에는 다음과 같은 중요한 변경이 포함되어 있습니다.

* Docker 통신이 네트워크 대신 Hyper-V 소켓으로 이루어집니다.
* `vpnkit`이라고도 하는 실험적 VPN 모드
* 구성을 위한 `datakit` 초기 지원
* 새로 디자인한 설정 패널
* 이제 Docker를 다시 시작할 수 있습니다.

**버그 수정과 사소한 변경**

* 이름이 "vEthernet (DockerNAT)"이 아닌 네트워크 어댑터를 지원합니다.
* 이제 공유 기능이 도메인 사용자를 더 잘 지원합니다.
* Toolbox 마이그레이션을 수정했습니다(Beta12에서 작동하지 않았음).
* Hyper-V 활성화를 수정했습니다(Beta12에서 작동하지 않았음).
* `docker run`에 잘못된 레이블을 전달했을 때의 오류 메시지를 수정했습니다.
* Mixpanel이 더 이상 로밍 App Data를 사용하지 않습니다.
* UI를 개선했습니다.
* `10.0.75.0/24` 범위 밖의 다른 IP 주소를 가진 가상 머신 지원을 추가했습니다.
* FAQ를 개선했습니다.

**알려진 문제**

* Windows NAT 구현의 제한 때문에 다른 NAT 접두사와의 공존을 신중하게 관리해야 합니다.

### Beta 12 릴리스(2016-17-10 1.11.1-beta12)

**새 기능**

* 이제 애플리케이션이 백엔드 서비스와 프런트엔드 GUI의 두 부분으로 나뉩니다. 프런트엔드 GUI는 더 이상 상승된 권한을 요청하지 않습니다.

**버그 수정과 사소한 변경**

* 공유 목록에서 네트워크 드라이브를 제외했습니다.
* 애플리케이션을 닫을 때의 알림을 제거했습니다.
* GUI를 조금 개선했습니다.

**알려진 문제**

* Windows NAT 구현의 제한 때문에 다른 NAT 접두사와의 공존을 신중하게 관리해야 합니다.

### Beta 11b 릴리스(2016년 5월 11일 1.11.1-beta11b)

**핫픽스**

* Docker의 시작을 막던 명명된 파이프 권한 문제를 수정했습니다.

### Beta 11 릴리스(2016년 5월 10일 1.11.1-beta11)

**새 기능**

* 이제 GUI가 상승되지 않은 권한 모드로 실행되며 상승된 권한의 Windows 서비스에 연결합니다.
* 가상 머신 메모리를 1GB 대신 256MB 단위로 할당합니다.
* 사용자의 비밀번호가 비어 있으면 의미 있는 오류를 표시합니다.
* [문제 해결](../troubleshoot-and-support/troubleshoot/index.md) 페이지를 개선했습니다.

**업그레이드**

* docker-compose 1.7.1([변경 로그](https://github.com/docker/compose/releases/tag/1.7.1) 참고)
* 커널 4.4.9

**버그 수정과 사소한 변경**

* `docker port`에서 가상 머신의 IP를 보고합니다.
* 공백이 있는 비밀번호를 처리합니다.
* Home 에디션에 설치하려고 하면 명확한 오류 메시지를 표시합니다.
* 시스템 트레이의 고래 애니메이션 속도를 늦췄습니다.
* 프록시에서 크래시가 발생하면 스스로 다시 시작합니다.
* DHCP 프로세스가 예외를 적절히 처리합니다.
* Moby(백엔드) 수정:

    - `vsock` 반닫힘 문제를 수정했습니다.
    - NFS 지원을 추가했습니다.
    - 이제 호스트 이름이 Docker가 아니라 Moby입니다.
    - 디스크 포맷 스크립트를 수정했습니다.
    - 커널을 4.4.9로 업그레이드했습니다.

**알려진 문제**

* Windows NAT 구현의 제한 때문에 다른 NAT 접두사와의 공존을 신중하게 관리해야 합니다.

* Windows 서비스의 로그가 GUI의 로그와 합쳐지지 않습니다. 향후 버전에서 수정될 예정입니다.

### Beta 10 릴리스(2016년 5월 3일 1.11.0-beta10)

**새 기능**

* 설정 패널을 개선하여 가상 머신의 메모리와 CPU를 구성할 수 있습니다.
* 여러 내부 Hyper-V 스위치와 공존하며 DHCP 처리를 개선했습니다.
* 이제 토큰 유효성 검사를 HTTPS로 수행합니다. 이로써 일부 방화벽과 바이러스 백신 소프트웨어 관련 문제가 해결될 것입니다.

**업그레이드**

* Docker 1.11.1

**버그 수정과 사소한 변경**

* 바탕 화면 바로 가기 이름을 수정하고 아이콘을 업데이트했습니다.
* 백엔드를 서비스로 실행하기 위한 준비를 했습니다.
* 로깅과 Mixpanel 이벤트를 개선했습니다.
* 코드 품질을 개선했습니다.
* 빌드를 개선했습니다.
* 새 아이콘

**알려진 문제**

* Windows NAT 구현의 제한 때문에 다른 NAT 접두사와의 공존을 신중하게 관리해야 합니다. 자세한 내용은 [문제 해결](../troubleshoot-and-support/troubleshoot/index.md)을 참고하세요.

### Beta 9 릴리스(2016년 4월 26일 1.11.0-beta9)

**새 기능**

* 한 번의 클릭으로 Hyper-V를 활성화하는 대화 상자를 제공합니다.
* 근본적인 Hyper-V 오류를 명확하게 보고합니다.

**버그 수정과 사소한 변경**

* 일부 네트워킹 문제를 더 잘 처리합니다.
* 도움말 메뉴와 시작 메뉴의 시작하기 URL을 수정했습니다.
* 처음 실행할 때 “Docker is Initializing” 알림을 복원했습니다.
* 인증 중의 오류 메시지를 개선했습니다.
* 오류 상황의 로깅을 개선했습니다.
* 빌드와 테스트를 개선했습니다.

**알려진 문제**

* 내부 Hyper-V 스위치가 여러 개 있으면 Moby 가상 머신이 제대로 시작되지 않을 수 있습니다. 문제를 파악했으며 해결책을 마련하고 있습니다.

### Beta 8 릴리스(2016년 4월 20일 1.11.0-beta8)

**새 기능**

* 자동 업데이트를 조용히 설치하고 완료되면 애플리케이션을 다시 실행합니다.
* Windows 메뉴에서 제거 프로그램을 찾을 수 있습니다.
* Dashboard 메뉴에서 Kitematic을 다운로드할 수 있습니다.

**버그 수정과 사소한 변경**

* ShareDrive 창의 UI를 개선했습니다.
* 방화벽 경고 대화 상자가 이전만큼 자주 나타나지 않습니다.
* MobyLinux 가상 머신의 메모리를 2GB로 고정하여 구성했습니다.
* 사용자 비밀번호를 더 이상 호스트 쪽 KVP에 저장하지 않습니다.
* 레지스트리에서 제거 바로 가기를 사용할 수 있습니다.

### Beta 7 릴리스(2016년 4월 12일 1.11.0-beta7)

**새 기능**

- 여러 드라이브를 공유할 수 있습니다.
- 새 업데이트 창
- 환영 고래

**업그레이드**

* docker 1.11.0-rc5
* docker-machine 0.7.0-rc3
* docker-compose 1.7.0-rc2

**버그 수정과 사소한 변경**

* 네트워킹 구성과 오류 감지를 개선했습니다. DHCP 갱신과 리바인드 문제를 수정했습니다.
* 바인드 오류가 발생하면 DNS/DHCP 프로세스가 다시 시작할 수 있습니다.
* Docker Toolbox에서 마이그레이션할 때 기존 환경을 덜 손상시킵니다.
* 문서를 개선했습니다.
* 오류 처리를 개선했습니다. 시작이 너무 오래 걸리면 Moby가 스스로 다시 시작합니다.
* 새 버전을 설치하기 전에 프록시를 강제로 종료하고 Docker를 종료합니다.
* 이제 애플리케이션을 두 번 시작할 수 없습니다.
* GUI가 실행 중이 아니면 프록시가 자동으로 중지됩니다.
* Moby를 시작하기 전에 기존 프록시 방화벽 규칙을 제거합니다.
* 이제 애플리케이션이 크래시와 기타 문제에 대해 더 많고 유용한 정보를 수집합니다.
* 모든 대화 상자와 창을 개선했습니다.
* 설치 프로그램의 첫 화면에 버전을 추가했습니다.
* 기본값 재설정을 개선했습니다.
* 새 회귀 테스트 프레임워크
* 이제 설치 MSI에 타임스탬프가 있습니다.
* Hyper-V 설치 시 Docker Toolbox가 있을 때만 이를 언급합니다.
* Bugsnag 보고서를 개선했습니다. 의존성 버그를 수정하고 새 보고서마다 고유 ID를 추가했습니다.
* 빌드를 개선했습니다.
* 코드 품질을 개선했습니다.

**알려진 문제**

- 이제 설정을 JSON으로 직렬화합니다. 이번 설치에서는 현재 설정이 사라집니다.

- Docker는 방화벽에서 포트를 열어야 합니다. 가끔 방화벽 경고 대화 상자가 표시됩니다. 포트를 열도록 허용해야 합니다.

- 애플리케이션을 64비트로 업그레이드했습니다. 설치 경로가 `C:\Program Files\Docker\Docker`로 변경되었습니다. 새 `PATH`를 적용하려면 업데이트 전에 이미 열려 있던 Powershell/Cmd 창을 닫아야 할 수 있습니다. 경우에 따라 로그오프했다가 다시 로그온해야 할 수도 있습니다.

**버그 수정**

- DHCP 갱신과 리바인드를 수정했습니다.
- Hyper-V 설치 시 Toolbox가 있을 때만 이를 언급합니다.
- 이제 애플리케이션이 두 번 시작되지 않습니다.
- 이제 바인드 오류가 발생하면 DNS/DHCP 프로세스가 다시 시작할 수 있습니다.
- Bugsnag 보고 중에 잠깐 열리던 창을 제거했습니다.
- Bugsnag가 보고하는 OS를 수정했습니다.
- 빌드를 개선했습니다.
- 코드 품질을 개선했습니다.

### Beta 6 릴리스(2016년 4월 5일 1.11.0.1288)

**개선**

- Beta 6에 맞춰 문서를 업데이트했습니다!
- 로밍을 지원합니다. DNS 쿼리를 호스트로 전달합니다.
- 호스트에서 DHCP 서버를 실행하여 시작 시간을 개선했습니다.
- 새로운 설정 대화 상자 디자인
- -v에서 Windows 경로를 지원합니다.
- Docker CLI와 데몬을 1.11.0-rc3으로 업데이트했습니다.
- docker-machine을 0.7.0-rc2로 업데이트했습니다.
- docker-compose를 1.7.0-rc1로 업데이트했습니다.
- 이제 docker-credential-wincred를 설치합니다.
- 컨테이너의 root가 아닌 사용자가 볼륨 마운트에 파일을 만들 수 있습니다.
- Hyper-V를 자동으로 설치합니다.
- 이제 애플리케이션이 64비트입니다.
- 모든 대화 상자와 오류 메시지의 문구를 개선했습니다.
- 종료 확인을 제거했습니다.
- Install HyperV 메시지 상자에 클릭할 수 있는 URL을 표시합니다.
- Kitematic으로 연결되는 Dashboard 링크(Mac과 동일)
- Moby 커널을 4.4.6으로 업데이트했습니다.
- 레지스트리 키를 HKLM\SOFTWARE\Docker Inc.\Docker\1.0으로 변경했습니다.

**알려진 문제**

- Docker Toolbox에서의 마이그레이션이 가끔 실패할 수 있습니다. 이 경우 애플리케이션을 다시 시작하면 됩니다.

- Docker는 방화벽에서 포트를 열어야 하므로 방화벽 경고 대화 상자가 나타날 수 있습니다. 포트를 열도록 허용해야 합니다.

- 애플리케이션을 64비트로 업그레이드했습니다. 설치 경로가 `C:\Program Files\Docker\Docker`로 변경되었습니다. 업데이트 전에 이미 PowerShell/Cmd 창이 열려 있었다면 새 PATH를 적용하기 위해 창을 닫아야 할 수 있습니다. 경우에 따라 로그오프했다가 다시 로그온해야 합니다.

**버그 수정**

- 제대로 종료할 수 없는 가상 머신을 강제로 종료합니다.

- Bugsnag 보고서와 함께 전송하는 진단 정보를 개선했습니다.

- 설정 창에 드라이브의 공유 여부를 표시합니다.
    `C:` 드라이브를 `//c` 또는 `/c`로 바인드 마운트할 수 있습니다. 이전에는 `//c/`였습니다.

- 빈 토큰을 제출하지 않습니다.

- About 상자에 표시되는 버전을 수정했습니다.

- 로그의 경쟁 상태를 수정했습니다.

- 설정의 경쟁 상태를 수정했습니다.

- 문서의 깨진 링크를 수정했습니다.

- 어셈블리의 `sha1`을 실제 버전으로 바꿨습니다.

- 사용하지 않는 에이전트 프로세스를 시작하지 않습니다.

### Beta 5 릴리스(2016년 3월 29일 1.10.6)

**개선**

* 디버그 콘솔을 제거했습니다.
* hyper-v 설치 안내가 있는 브라우저를 엽니다.
* 유럽에서의 다운로드를 위해 CloudFront를 추가했습니다.
* Toolbox 업그레이드 중에 qemu 로그를 캡처합니다.
* alpha 배포 채널의 이름을 beta로 변경했습니다.

**버그 수정**

* Bugsnag 보고서의 진단 섹션을 수정했습니다.
* msi 버전을 수정했습니다.
* Toolbox 링크를 자르지 않습니다.

!!! note "Note"

    조금 더 일찍 베타 주기에 들어간 Docker for Mac과 버전 번호를 맞추기 위해 Docker for Windows는 이 시점에 Beta 1에서 Beta 5로 건너뛰었습니다.

### Beta 1 릴리스(2016년 3월 24일 1.10.6)

**개선**

- 서드파티 라이선스를 표시합니다.
- 라이선스 계약을 표시합니다.
- Hyper-V가 활성화되어 있지 않으면 애플리케이션이 시작되지 않습니다.
- `console`의 이름을 `debug console`로 변경했습니다.
- 알림에서 `machine`을 제거했습니다.
- 피드백 포럼을 엽니다.
- Windows와 macOS에 같은 MixPanel 프로젝트를 사용합니다.
- MixPanel 이벤트를 macOS와 맞췄습니다.
- 문제를 진단하는 스크립트를 추가했습니다.
- Bugsnag 보고서와 함께 진단 정보를 제출합니다.
- 1시간마다 MixPanel 하트비트를 보냅니다.

**버그 수정**

- 설치할 때 Enterprise 10, Pro 10, Education 10의 모든 버전을 허용합니다(Eval, N, ...).
- 특정 애플리케이션 등에서 발생하는 Linux 커널 크래시를 수정했습니다.
- 표시되지 않던 알림을 수정했습니다.
- 재설정할 때 시스템 트레이의 고래에 애니메이션을 적용합니다.
- 등록 과정의 타임아웃을 줄였습니다.
- 사용자가 설정을 선택 해제하면 공유를 제대로 마운트 해제합니다.
- 지원되지 않는 빌드에는 설치하지 않습니다.

### Alpha 4 릴리스(2016년 3월 10일 1.10.4.0)

- 더 빠른 시작과 종료
- 호스트 DNS 매개변수 사용
- 등록 시스템
- 수동으로 제거한 VM 다시 생성
- 더 많은 MixPanel 이벤트
- 여러 버그 수정

### Alpha 3 릴리스(2016년 3월 3일 1.10.2.14)

**파일 공유**

- 네트워크 공유 자동 생성
- 자격 증명 관리 개선
- c 드라이브와 C 드라이브 경로 지원

**크래시와 분석**

- Bugsnag로 크래시 보고
- MixPanel로 분석 데이터 전송

**GUI**

- About과 Settings 대화 상자의 레이아웃 개선
- 업데이트 프로그램 개선
- *Help* 링크
- *Send Feedback* 링크

**일반**

- 버그 수정

### Alpha 2 릴리스(2016년 2월 26일 1.10.2.12)

**설치 프로그램**

- 개선
- 자동 업데이트
- 라이선스 계약

**일반**

- 버그 수정

### Alpha 1 릴리스(2016년 2월 22일 1.10.1.42-1)

**하이퍼바이저**

- 상당한 성능 개선

**보안**

- 사용자에게서 자격 증명 가져오기

**파일 시스템**

- 자격 증명으로 호스트 파일 시스템 핫 마운트

**일반**

- 상태 관리
- 안정성, 로깅
- 버그 수정, 시각적 개선

### Alpha 0 릴리스(2016년 2월 9일 1.10.0.0-0)

**하이퍼비전**

- Hyper-V 기반 가상 머신
- 몇 초 만에 Moby 부팅
- `PATH`에 CLI 설치
- Docker 명령을 Moby로 프록시

**파일 시스템**

- `--volume`을 지원하도록 호스트 파일 시스템 마운트
- 비밀번호가 하드코딩된 Samba 클라이언트
- 라이브 리로드 허용

**네트워킹**

- Node.js 애플리케이션 라이브 디버깅
