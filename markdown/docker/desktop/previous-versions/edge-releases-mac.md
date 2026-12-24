<!-- 원문: https://docs.docker.com/desktop/previous-versions/edge-releases-mac/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Desktop for Mac Edge 릴리스 노트

이 페이지에는 Docker Desktop Edge 릴리스에 대한 정보가 있습니다. Edge 릴리스를 사용하면 최신 기능을 먼저 사용해 볼 수 있습니다. 일부 기능은 실험적일 수 있으며, 일부는 안정(Stable) 릴리스에 포함되지 않을 수도 있습니다.

Docker Desktop 시스템 요구 사항은 [설치하기 전에 알아야 할 내용](../setup/install/mac-install.md#system-requirements)을 참고하세요.

## Docker Desktop Community 2.5.4

2020-12-07

### 업그레이드

- [Docker Engine 20.10.0-rc2](https://github.com/docker/docker-ce/blob/master/CHANGELOG.md#20100)
- [Go 1.15.6](https://github.com/golang/go/issues?q=milestone%3AGo1.15.6+label%3ACherryPickApproved+)

### 버그 수정과 사소한 변경

- «Update and quit» 메뉴 항목을 «Update and restart»로 변경했습니다.
- 업데이트 확인 대화 상자가 새 버전의 버전 번호 대신 빌드 번호를 표시하던 문제를 수정했습니다.
- hyperkit의 CPU 사용량을 줄이기 위해 커널을 [4.19.121](https://hub.docker.com/layers/docker/for-desktop-kernel/4.19.121-2a1dbedf3f998dac347c499808d7c7e029fbc4d3-amd64/images/sha256-4e7d94522be4f25f1fbb626d5a0142cbb6e785f37e437f6fd4285e64a199883a?context=repo)로 다운그레이드했습니다. [docker/for-mac#5044](https://github.com/docker/for-mac/issues/5044)를 해결합니다.
- 이름은 있지만 해당 레코드 유형을 찾을 수 없을 때 DNS가 `NXDOMAIN`을 반환하던 버그를 수정했습니다. [docker/for-mac#5020](https://github.com/docker/for-mac/issues/5020)을 해결합니다. <https://gitlab.alpinelinux.org/alpine/aports/-/issues/11879> 관련 문제입니다.
- `osxfs`를 사용할 때 잘못된 파일 크기와 모드를 캐싱하지 않습니다. [docker/for-mac#5045](https://github.com/docker/for-mac/issues/5045)를 해결합니다.

## Docker Desktop Community 2.5.3

2020-11-30

### 업그레이드

- [Compose CLI v1.0.3](https://github.com/docker/compose-cli/releases/tag/v1.0.3)

### 버그 수정과 사소한 변경

- 호스트에서 파일을 수정할 때 컨테이너에서 파일 크기가 잘못 표시될 수 있던 파일 공유 오류를 수정했습니다. 이는 [docker/for-mac#4999](https://github.com/docker/for-mac/issues/4999)에 대한 부분적인 수정입니다.
- 파일 시스템 이벤트 주입을 느리게 하던 불필요한 로그 메시지를 제거했습니다.

## Docker Desktop Community 2.5.2

2020-11-26

### 새 기능

- 세 자리 버전 번호를 사용합니다.
- Docker Desktop 2.5.2부터 델타 패치로 업데이트를 적용하므로 업데이트 크기가 훨씬 작아집니다.

### 버그 수정과 사소한 변경

- 실험적 SOCKS 프록시를 다시 활성화했습니다. [docker/for-mac#5048](https://github.com/docker/for-mac/issues/5048)을 해결합니다.
- `-v /var/run/docker.sock:`을 사용하여 존재하지 않는 컨테이너를 시작하려고 할 때 발생하던 예기치 않은 EOF 오류를 수정했습니다. [docker/for-mac#5025](https://github.com/docker/for-mac/issues/5025)를 참고하세요.
- 애플리케이션에 특정 디렉터리에 대한 쓰기 권한이 필요할 때 크래시하는 대신 오류 메시지를 표시합니다. [docker/for-mac#5068](https://github.com/docker/for-mac/issues/5068)을 참고하세요.

## Docker Desktop Community 2.5.1.0

2020-11-18

이 릴리스에는 Kubernetes 업그레이드가 포함되어 있습니다. Docker Desktop을 설치하면 로컬 Kubernetes 클러스터가 재설정됩니다.

### 업그레이드

- [Docker Engine 20.10.0-rc1](https://github.com/docker/docker-ce/blob/master/CHANGELOG.md#20100)
- [Compose CLI v1.0.2](https://github.com/docker/compose-cli/releases/tag/v1.0.2)
- [Snyk v1.424.4](https://github.com/snyk/snyk/releases/tag/v1.424.4)
- [Kubernetes 1.19.3](https://github.com/kubernetes/kubernetes/releases/tag/v1.19.3)

### 버그 수정과 사소한 변경

- 'Run Diagnostics'의 이름을 'Get support'로 변경했습니다.
- VirtualBox도 설치되어 있을 때 MacOS 11.0(Big Sur)에서 Docker Desktop이 크래시하던 문제를 수정했습니다. [docker/for-mac#4997](https://github.com/docker/for-mac/issues/4997)을 참고하세요.
- BlueStacks 경고 메시지를 제거했습니다. [docker/for-mac#4863](https://github.com/docker/for-mac/issues/4863)을 해결합니다.
- 공유 볼륨에 파일이 많은 경우 컨테이너가 더 빨리 시작되도록 했습니다. [docker/for-mac#4957](https://github.com/docker/for-mac/issues/4957)을 해결합니다.
- 파일 공유: 읽기 전용 파일의 소유권 변경을 수정했습니다. [docker/for-mac#4989](https://github.com/docker/for-mac/issues/4989), [docker/for-mac#4964](https://github.com/docker/for-mac/issues/4964)를 해결합니다.
- 존재하지 않는 컨테이너를 시작하려고 할 때 발생하던 예기치 않은 EOF 오류를 수정했습니다. [docker/for-mac#5025](https://github.com/docker/for-mac/issues/5025)를 참고하세요.

## Docker Desktop Community 2.4.2.0

2020-10-19

### 새 기능

- Docker Hub에서 [취약점 스캔](../../docker-hub/repos/manage/vulnerability-scanning.md)을 활성화했다면 이제 스캔 결과가 Docker Desktop에 표시됩니다.

### 업그레이드

- [Docker Engine 20.10.0 beta1](https://github.com/docker/docker-ce/blob/0fc7084265b3786a5867ec311d3f916af7bf7a23/CHANGELOG.md)
- [Docker Compose CLI - 0.1.22](https://github.com/docker/compose-cli/releases/tag/v0.1.22)
- [Linux 커널 5.4.39](https://hub.docker.com/layers/linuxkit/kernel/5.4.39-f39f83d0d475b274938c86eaa796022bfc7063d2/images/sha256-8614670219aca0bb276d4749e479591b60cd348abc770ac9ecd09ee4c1575405?context=explore)
- [Kubernetes 1.19.2](https://github.com/kubernetes/kubernetes/releases/tag/v1.19.2)
- [Go 1.15.2](https://github.com/golang/go/issues?q=milestone:Go1.15.2+label:CherryPickApproved)

### 버그 수정과 사소한 변경

- Linux 디렉터리(`/var`, `/bin` 등)를 컨테이너와 공유할 때 Docker Desktop이 호스트 파일 시스템의 경로를 감시하지 않습니다.
- 파일을 컨테이너에 공유할 때(예: `docker run -v ~/.gitconfig`) Docker Desktop이 상위 디렉터리를 감시하지 않습니다. [docker/for-mac#4981](https://github.com/docker/for-mac/issues/4981)을 해결합니다.
- gRPC FUSE: 파일이 읽기 전용일 때의 `chown`을 수정했습니다. `rabbitmq` 문제를 해결합니다. [docker/for-mac#4964](https://github.com/docker/for-mac/issues/4964)를 참고하세요.
- gRPC FUSE: `MODIFY`뿐 아니라 `ATTRIB` inotify 이벤트도 생성합니다. [docker/for-mac#4962](https://github.com/docker/for-mac/issues/4962)를 해결합니다.
- gRPC FUSE: 지원되지 않는 모드에 대해 `fallocate`에서 `EOPNOTSUPP`를 반환합니다. `minio` 문제를 해결합니다. [docker/for-mac#4964](https://github.com/docker/for-mac/issues/4964)를 참고하세요.
- NFS 마운트 관련 문제를 수정했습니다. [docker/for-mac#4958](https://github.com/docker/for-mac/issues/4958)을 참고하세요.
- 컨테이너를 시작할 때 항상 파일 시스템 캐시를 동기적으로 플러시합니다. [docker/for-mac#4943](https://github.com/docker/for-mac/issues/4943)을 참고하세요.
- 심볼릭 링크가 공유 볼륨 밖을 가리킬 수 있도록 허용합니다. [docker/for-mac#4862](https://github.com/docker/for-mac/issues/4862)를 해결합니다.
- 진단: Kubernetes가 고장 난 상태일 때 멈추지 않습니다.
- 로그인 시 자동 시작을 수정했습니다. [docker/for-mac#4877](https://github.com/docker/for-mac/issues/4877), [docker/for-mac#4890](https://github.com/docker/for-mac/issues/4890)을 참고하세요.

## Docker Desktop Community 2.4.1.0

2020-10-01

### 업그레이드

- [Docker Compose CLI - 0.1.18](https://github.com/docker/compose-cli)
- [Docker Compose 1.27.4](https://github.com/docker/compose/releases/tag/1.27.4)
- [Snyk v1.399.1](https://github.com/snyk/snyk/releases/tag/v1.399.1)
- [Docker Engine 19.03.13](https://github.com/docker/docker-ce/releases/tag/v19.03.13)

### 버그 수정과 사소한 변경

- Docker Desktop이 컨테이너를 시작할 때 항상 파일 시스템 캐시를 동기적으로 플러시합니다. [docker/for-mac#4943](https://github.com/docker/for-mac/issues/4943)을 참고하세요.
- 이제 Docker Desktop이 공유 파일 시스템의 `chmod(2)` 호출에서 `S_ISUID`, `S_ISGID`, `S_ISVTX`를 지원합니다. [docker/for-mac#4943](https://github.com/docker/for-mac/issues/4943)을 참고하세요.
- `gRPC-FUSE`를 사용할 때 파일 핸들이 너무 일찍 닫힐 수 있던 문제를 수정했습니다.

## Docker Desktop Community 2.3.7.0

2020-09-17

### 새 기능

- [Amazon ECR Credential Helper](https://github.com/awslabs/amazon-ecr-credential-helper/releases/tag/v0.4.0)

### 업그레이드

- [Docker ACI integration 0.1.15](https://github.com/docker/aci-integration-beta/releases/tag/v0.1.15)
- [Snyk v0.393.0](https://github.com/snyk/snyk/releases/tag/v1.393.0)

### 버그 수정과 사소한 변경

- 로그인 시 자동 시작을 수정했습니다. [docker/for-mac#4877](https://github.com/docker/for-mac/issues/4877), [docker/for-mac#4890](https://github.com/docker/for-mac/issues/4890)을 참고하세요.
- 이제 Docker Desktop에서 심볼릭 링크가 공유 볼륨 밖을 가리킬 수 있습니다. [docker/for-mac#4862](https://github.com/docker/for-mac/issues/4862)를 해결합니다.
- 인위적인 파일 디스크립터 제한(`setrlimit`)인 `10240`을 제거했습니다. 이제 Docker Desktop은 커널이 `kern.maxfiles`와 `kern.maxfilesperproc`를 통해 적용하는 제한을 따릅니다.
- 저수준 디버깅에 사용하는 VM 디버그 셸을 수정했습니다.
- Go 1.15 클라이언트와의 호환성을 수정했습니다. [docker/for-mac#4855](https://github.com/docker/for-mac/issues/4855)를 참고하세요.
- `docker container inspect`와 `docker volume inspect`에서 `/host_mnt` 경로를 노출하지 않습니다. [docker/for-mac#4859](https://github.com/docker/for-mac/issues/4859)를 해결합니다.
- 부하가 클 때 컨테이너 로그가 지연되던 문제를 수정했습니다. [docker/for-win#8216](https://github.com/docker/for-win/issues/8216)을 참고하세요.

### 알려진 문제

- i386 이미지에서 `clock_gettime64` 시스템 호출이 `ENOSYS`가 아닌 `EPERM`을 반환합니다. 이 문제를 우회하려면 `--privileged` 플래그를 사용하여 `seccomp`를 비활성화하세요. [docker/for-win#8326](https://github.com/docker/for-win/issues/8326)을 참고하세요.

## Docker Desktop Community 2.3.6.1

2020-09-08

### 업그레이드

- [Docker Compose 1.27.0](https://github.com/docker/compose/releases/tag/1.27.0)

### 버그 수정과 사소한 변경

- 이제 Docker Desktop이 UI에서 "Use gRPC FUSE for file sharing"의 상태를 올바르게 표시합니다. [docker/for-mac#4864](https://github.com/docker/for-mac/issues/4864)를 해결합니다.

## Docker Desktop Community 2.3.6.0

2020-09-01

### 새 기능

- Docker Desktop이 Snyk와 협력하여 Docker 로컬 이미지에 대한 취약점 스캔을 출시합니다.
- Docker ECS 플러그인이 ECS 클라우드 통합으로 대체되었습니다.
- Docker UI:

    - 이제 Images 보기에 검색과 필터 옵션이 있습니다.
    - 이제 Remote repositories 드롭다운 메뉴를 사용하여 Docker Hub에 이미지를 푸시할 수 있습니다.

- 이제 Windows Docker CLI에서 WSL 2 파일과 디렉터리를 마운트할 수 있습니다. 예: `docker run -v \\wsl$\Ubuntu\my-files:/my-files ...`

### 제거

- MacOS 10.13 지원이 종료되었습니다. Docker Desktop을 계속 사용하려면 시스템을 업데이트해야 합니다.

### 업그레이드

- [Alpine 3.12](https://alpinelinux.org/posts/Alpine-3.12.0-released.html)
- [Kubernetes 1.18.8](https://github.com/kubernetes/kubernetes/releases/tag/v1.18.8)

### 버그 수정과 사소한 변경

- `hyperkit`에서 직렬 콘솔을 제거하여 Mac CPU 사용량 버그를 수정했습니다. [docker/roadmap#12](https://github.com/docker/roadmap/issues/12#issuecomment-663163280)를 참고하세요. VM에서 셸을 열려면 `nc -U ~/Library/Containers/com.docker.docker/Data/debug-shell.sock`(Mac) 또는 `putty -serial \\.\pipe\dockerDebugShell`(Windows)을 사용하세요.

## Docker Desktop Community 2.3.5.0

2020-08-21

### 새 기능

- 이제 Dashboard의 **Images** 보기에서 Docker Hub의 이미지와 상호 작용할 수 있습니다. Docker Hub에서 특정 태그가 있는 원격 저장소를 풀하거나 Docker Hub 페이지에서 저장소의 세부 정보를 볼 수 있습니다. 새 Images 보기에 접근하려면 Docker 메뉴에서 **Dashboard** > **Images**를 선택하세요.

- 이제 공장 기본값으로 재설정한 뒤 Docker Desktop이 기본으로 BuildKit을 활성화합니다. 이전 docker build 환경으로 되돌리려면 **Preferences** > **Docker Engine**으로 이동한 다음 BuildKit 기능을 비활성화하세요.

- 이제 Docker Desktop이 파일 공유에 기본으로 **gRPC-FUSE**를 사용합니다. 특히 호스트에서 파일 이벤트가 많이 발생할 때 `osxfs`보다 파일 공유가 훨씬 빠르고 CPU를 훨씬 적게 사용합니다. `osxfs`로 다시 전환하려면 **Preferences** > **General**로 이동하여 gRPC-FUSE를 비활성화하세요.

### 업그레이드

- [Go 1.14.7](https://github.com/golang/go/issues?q=milestone:Go1.14.7+label:CherryPickApproved)
- [Docker ECS integration v1.0.0-beta.5](https://github.com/docker/ecs-plugin/releases/tag/v1.0.0-beta.5)
- [Docker Engine 19.03.13-beta2](https://github.com/docker/docker-ce/releases/tag/v19.03.13-beta2)
- [Docker ACI integration 0.1.12](https://github.com/docker/aci-integration-beta/releases/tag/v0.1.12)

### 제거

- 최근 Edge 릴리스에서 실험해 온 Mutagen 파일 동기화 기능이 제거되었습니다. 이 기능에 피드백을 주신 모든 분께 감사드립니다. 지금까지 받은 피드백을 바탕으로 이 기능을 통합할 방법을 다시 검토하고 있습니다.

### 버그 수정과 사소한 변경

- **Dashboard**를 고래 메뉴의 맨 위로 옮겼습니다.
- `dockerd`가 크래시할 때의 오류 처리를 개선했습니다.
- **Images** 보기의 사소한 버그를 수정했습니다.

## Docker Desktop Community 2.3.4.0

2020-07-28

### 새 기능

- Docker Desktop이 Docker Dashboard에 새로운 **Images** 보기를 도입합니다. Images 보기에서는 디스크에 있는 Docker 이미지 목록 보기, 이미지를 컨테이너로 실행하기, Docker Hub에서 이미지의 최신 버전 풀하기, 이미지 검사하기, 원하지 않는 이미지를 디스크에서 제거하기가 가능합니다.

    새 Images 보기에 접근하려면 Docker 메뉴에서 **Dashboard** > **Images**를 선택하세요.

### 업그레이드

- [Docker ECS integration v1.0.0-beta.4](https://github.com/docker/ecs-plugin/releases/tag/v1.0.0-beta.4)
- [Kubernetes 1.18.6](https://github.com/kubernetes/kubernetes/releases/tag/v1.18.6)

### 버그 수정과 사소한 변경

- 대시보드에서 컨테이너 로그를 복사할 때 더 이상 ANSI 색상 코드가 클립보드에 복사되지 않습니다.
- 이제 Mutagen 양방향 동기화가 파일을 제외할 때 `.dockerignore` 대신 `.dockersyncignore`를 사용합니다.

## Docker Desktop Community 2.3.3.2

2020-07-21

### 업그레이드

- [Docker ECS integration v1.0.0-beta.2](https://github.com/docker/ecs-plugin/releases/tag/v1.0.0-beta.2)
- [Docker ACI integration 0.1.10](https://github.com/docker/aci-integration-beta/releases/tag/v0.1.10)

### 버그 수정과 사소한 변경

- Mutagen이 세션을 만들 때 `.dockerignore` 파일을 사용하여 동기화할 파일 목록을 필터링합니다. [docker/for-mac#4621](https://github.com/docker/for-mac/issues/4621)을 참고하세요.
- 이제 `:cached`를 사용하는 볼륨에서 Docker CLI 명령이 활성 Mutagen 동기화를 우회할 수 있습니다. [docker/for-mac#1592](https://github.com/docker/for-mac/issues/1592#issuecomment-651309816)를 참고하세요.

## Docker Desktop Community 2.3.3.0

2020-07-09

### 업그레이드

- Docker ECS 통합 v1.0.0-beta.1 베타 릴리스
- [Docker ACI integration v0.1.7](https://github.com/docker/aci-integration-beta/releases/tag/v0.1.7)
- [Docker Compose 1.26.2](https://github.com/docker/compose/releases/tag/1.26.2)

### 버그 수정과 사소한 변경

- Compose-on-Kubernetes가 더 이상 Docker Desktop 설치 프로그램에 포함되지 않습니다. compose-on-kubernetes [릴리스 페이지](https://github.com/docker/compose-on-kubernetes/releases)에서 별도로 다운로드할 수 있습니다.
- `hyperkit`과 `osquery` 사이의 비호환성으로 `hyperkit`의 CPU 사용량이 과도하게 늘어나던 문제를 수정했습니다. [docker/for-mac#3499](https://github.com/docker/for-mac/issues/3499#issuecomment-639140844)를 참고하세요.
- 이제 Docker Desktop이 일관성 플래그 `cached`, `delegated`, `consistent`가 옵션 목록(예: `z,delegated`)에 있을 때도 이를 따릅니다. [docker/for-mac#4718](https://github.com/docker/for-mac/issues/4718)을 참고하세요.
- 이제 Docker Desktop이 Mutagen으로 양방향 파일 동기화를 자동으로 설정하여 공유 볼륨 플래그 `:delegated`를 구현합니다.

## Docker Desktop Community 2.3.2.0

2020-06-25

### 업그레이드

- [Docker 19.03.12](https://github.com/docker/docker-ce/releases/tag/v19.03.12)
- [Docker Compose 1.26.0](https://github.com/docker/compose/releases/tag/1.26.0)
- [Kubernetes 1.18.3](https://github.com/kubernetes/kubernetes/releases/tag/v1.18.3)
- [Docker ACI 통합](../../retired.md) 베타 릴리스

### 버그 수정과 사소한 변경

- Kubernetes 인증서가 만료되었을 때의 시작 문제를 수정했습니다. [docker/for-mac#4594](https://github.com/docker/for-mac/issues/4594)를 참고하세요.
- 최신 Mac과 최신 버전의 `Hypervisor.framework`에서의 `hyperkit`을 수정했습니다.
- 전역 Mutagen 구성 파일 `~/.mutagen.yml` 지원을 추가했습니다.
- `docker run -v` 명령에서 `:delegated` 옵션을 사용하면 양방향 파일 동기화를 자동으로 설정합니다.
- 내장 Linux 커널에 device-mapper를 다시 추가했습니다. [docker/for-mac#4549](https://github.com/docker/for-mac/issues/4549)를 참고하세요.
- Mutagen 캐시로 양방향 동기화를 사용할 때의 진단을 개선했습니다.
- Mutagen `posix-raw` 심볼릭 링크 모드로 전환하여 심볼릭 링크가 동기화된 디렉터리 밖을 가리키는 경우를 수정했습니다. [docker/for-mac#4595](https://github.com/docker/for-mac/issues/4595)를 참고하세요.
- 레거시 Kubernetes 컨텍스트 `docker-for-desktop`을 제거했습니다. 대신 `docker-desktop` 컨텍스트를 사용해야 합니다. [docker/for-mac#4089](https://github.com/docker/for-mac/issues/4089)를 참고하세요.

## Docker Desktop Community 2.3.1.0

2020-05-20

### 새 기능

Docker Desktop이 컨테이너의 디스크 성능을 크게 개선하는 디렉터리 캐싱 메커니즘을 도입합니다. 이 기능은 [mutagen.io](https://mutagen.io/)를 사용하여 호스트와 컨테이너 간에 파일을 동기화하며 네이티브 디스크 성능의 이점을 얻습니다.

Mutagen 파일 동기화 기능의 초기 버전을 사용해 주셔서 감사합니다. [Docker Desktop for Mac GitHub](https://github.com/docker/for-mac/issues) 저장소에 `Mutagen` 레이블로 이슈를 만들어 피드백을 보내 주세요.

### 업그레이드

- [Docker Compose 1.26.0-rc4](https://github.com/docker/compose/releases/tag/1.26.0-rc4)
- Qemu 4.2.0으로 업그레이드하고 Risc-V 지원을 추가했습니다.

### 버그 수정과 사소한 변경

- 2.2.0.5에서 공유 볼륨을 사용할 때의 성능 회귀를 수정했습니다. [docker/for-mac#4423](https://github.com/docker/for-mac/issues/4423)을 해결합니다.
- Docker Desktop **Dashboard**에서 컨테이너 로그가 가끔 잘리던 문제를 수정했습니다. [docker/for-win#5954](https://github.com/docker/for-win/issues/5954)를 해결합니다.

## Docker Desktop Community 2.3.0.1

2020-04-28

### 버그 수정과 사소한 변경

- 경로에 공백이 있을 때 UI에서 Compose 애플리케이션을 시작하고 중지하는 데 실패하던 버그를 수정했습니다.

## Docker Desktop Community 2.3.0.0

2020-04-20

### 업그레이드

- [Docker Compose 1.25.5](https://github.com/docker/compose/releases/tag/1.25.5)
- [Go 1.13.10](https://github.com/golang/go/issues?q=milestone%3AGo1.13.10+label%3ACherryPickApproved)
- [Linux 커널 4.19.76](https://hub.docker.com/layers/docker/for-desktop-kernel/4.19.76-ce15f646db9b062dc947cfc0c1deab019fa63f96-amd64/images/sha256-6c252199aee548e4bdc8457e0a068e7d8e81c2649d4c1e26e4150daa253a85d8?context=repo)
- LinuxKit [init](https://hub.docker.com/layers/linuxkit/init/1a80a9907b35b9a808e7868ffb7b0da29ee64a95/images/sha256-64cc8fa50d63940dbaa9979a13c362c89ecb4439bcb3ab22c40d300b9c0b597e?context=explore), [runc](https://hub.docker.com/layers/linuxkit/runc/69b4a35eaa22eba4990ee52cccc8f48f6c08ed03/images/sha256-57e3c7cbd96790990cf87d7b0f30f459ea0b6f9768b03b32a89b832b73546280?context=explore), [containerd](https://hub.docker.com/layers/linuxkit/containerd/09553963ed9da626c25cf8acdf6d62ec37645412/images/sha256-866be7edb0598430709f88d0e1c6ed7bfd4a397b5ed220e1f793ee9067255ff1?context=explore)

### 버그 수정과 사소한 변경

> Docker Desktop Edge 2.3.0.0은 [docker/for-mac](https://github.com/docker/for-mac/issues) GitHub 저장소에 보고된 문제 1개를 수정합니다.

- 내장 Linux 커널에서 IPv6을 다시 활성화하여 IPv6 주소에서의 수신 대기가 다시 작동합니다. [docker/for-win#6206](https://github.com/docker/for-win/issues/6206)과 [docker/for-mac#4415](https://github.com/docker/for-mac/issues/4415)를 해결했습니다.
- Kubernetes 컨텍스트가 유효하지 않을 때 UI에서 컨테이너가 사라지던 버그를 수정했습니다. [docker/for-win#6037](https://github.com/docker/for-win/issues/6037)을 해결합니다.
- `vpnkit-bridge`의 파일 디스크립터 누수를 수정했습니다. [docker/for-win#5841](https://github.com/docker/for-win/issues/5841)을 해결합니다.
- Docker Desktop UI에 Stable 채널로 가는 링크를 추가했습니다.
- 내장 터미널의 크기를 조절할 수 있게 했습니다.
- 사용자 이름에 공백이 있으면 진단 업로드가 실패하던 버그를 수정했습니다.

## Docker Desktop Community 2.2.3.0

2020-04-02

### 업그레이드

- [Docker 19.03.8](https://github.com/docker/docker-ce/releases/tag/v19.03.8)
- [Docker Compose 1.26.0-rc3](https://github.com/docker/compose/releases/tag/1.26.0-rc3)
- [Linux 4.19.76](https://hub.docker.com/layers/docker/for-desktop-kernel/4.19.76-4e5d9e5f3bde0abf236f97e4a81b029ae0f5f6e7-amd64/images/sha256-11dc0f6ee3187088219ba1463ebb378f5093a7d98f176ddfd62dd6b741c2dd2d?context=repo)

### 새 기능

- Docker Desktop이 처음 시작할 때 표시되는 새로운 온보딩 튜토리얼을 도입합니다. Quick Start 튜토리얼은 사용자가 몇 가지 쉬운 단계로 Docker를 시작하도록 안내합니다. 예제 Docker 이미지를 빌드하고, 컨테이너로 실행하고, 이미지를 Docker Hub에 푸시하여 저장하는 간단한 실습이 포함되어 있습니다.

### 버그 수정과 사소한 변경

> Docker Desktop Edge 2.2.3.0은 [docker/for-mac](https://github.com/docker/for-mac/issues) GitHub 저장소에 보고된 문제 7개를 수정합니다.

- Docker Desktop 설치 프로그램의 크기를 710MB에서 445MB로 줄였습니다.
- 대상이 없는 `/usr/local/bin/docker-machine` 심볼릭 링크를 제거하여 이후 업그레이드에서 사용자가 직접 설치한 `docker-machine`이 실수로 삭제되지 않게 했습니다. Docker Machine을 수동으로 설치했다면 설치 과정에서 심볼릭 링크를 따라가 `/Applications/Docker.app`에 Docker Machine이 설치되었을 수 있습니다. 이 경우 이 버전의 Docker Desktop을 설치한 뒤 Docker Machine을 수동으로 다시 설치해야 합니다. [docker/for-mac#4208](https://github.com/docker/for-mac/issues/4208)을 해결합니다.
- 엔진 없이 Docker UI가 시작될 수 있던 버그를 수정했습니다.
- AHCI 교착 상태를 피하기 위해 `ahci-hd`에서 `virtio-blk`로 전환했습니다. [moby/hyperkit#94](https://github.com/moby/hyperkit/issues/94)를 참고하세요. [docker/for-mac#1835](https://github.com/docker/for-mac/issues/1835)도 참고하세요.
- 이제 진단 캡처가 더 빠르고 쉬워졌습니다.
- 특정 호스트 IP에 컨테이너 포트를 노출할 수 없던 문제를 수정했습니다. [docker/for-mac#4209](https://github.com/docker/for-mac/issues/4209)를 참고하세요.
- Kubernetes: 이제 클레임으로 만든 영구 볼륨이 가상 머신에 저장됩니다. [docker/for-win#5665](https://github.com/docker/for-win/issues/5665)를 해결합니다.
- 대시보드에서 포트 탐색을 제거하고, 사용할 수 있어야 하는 포트의 링크를 조건 없이 표시합니다. [docker/for-mac#4264](https://github.com/docker/for-mac/issues/4264)를 해결합니다.

### 알려진 문제

- 컨테이너 안의 루프백 및 지정되지 않은 IPv6 주소(`::`와 `::1`)가 현재 작동하지 않습니다. 일부 웹 서버와 기타 프로그램이 구성 파일에서 이러한 주소를 사용하고 있을 수 있습니다.

## Docker Desktop Community 2.2.2.0

2020-03-02

이 릴리스에는 Kubernetes 업그레이드가 포함되어 있습니다. Docker Desktop을 설치하면 로컬 Kubernetes 클러스터가 재설정됩니다.

### 업그레이드

- [Kubernetes 1.16.5](https://github.com/kubernetes/kubernetes/releases/tag/v1.16.5)
- [Go 1.13.8](https://golang.org/doc/devel/release.html#go1.13)

### 버그 수정과 사소한 변경

- 이제 Docker Desktop이 사용자별 임시 파일과 캐시를 저장하는 `/var/folders`를 기본으로 공유합니다.
- 디스크 공간을 절약하기 위해 Docker Desktop에서 Ceph 지원을 제거했습니다.

## Docker Desktop Community 2.2.1.0

2020-02-12

### 업그레이드

- [Docker Compose 1.25.4](https://github.com/docker/compose/releases/tag/1.25.4)
- [Go 1.12.16](https://golang.org/doc/devel/release.html#go1.12)

## Docker Desktop Community 2.1.7.0

2019-12-11

!!! note "Note"

    Docker Desktop Edge 2.1.7.0은 다가오는 주요 안정(Stable) 릴리스의 릴리스 후보입니다. 더 널리 릴리스되기 전에 이 버전을 테스트하는 데 도움을 주시고, 문제가 있으면 [docker/for-mac](https://github.com/docker/for-mac/issues) GitHub 저장소에 보고해 주세요.

### 업그레이드

- [Docker Compose 1.25.1-rc1](https://github.com/docker/compose/releases/tag/1.25.1-rc1)

### 버그 수정과 사소한 변경

- 이제 Docker Desktop Dashboard가 컨테이너 상태와 같은 줄에 포트 정보를 표시합니다.
- 컨테이너 세부 정보와 Settings 창 사이를 반복해서 전환할 때 Dashboard UI의 '뒤로' 버튼이 일관되지 않게 동작하던 문제를 수정했습니다.
- Dashboard UI를 여러 가지로 조금씩 개선했습니다.
- 겹치는 디렉터리를 공유할 때 발생하던 문제를 수정했습니다.
- 사용자가 VM 디스크 이미지의 위치를 변경하지 못하던 버그를 수정했습니다.
- 컨테이너 안에서 마운트 지점이 사라지게 할 수 있으므로 Docker Desktop이 더 이상 디렉터리에 `inotify` 이벤트를 주입하지 않습니다. [docker/for-mac#3976](https://github.com/docker/for-mac/issues/3976)을 해결합니다.
- 불완전한 Kubernetes 구성 파일이 있을 때 Docker Desktop이 시작에 실패하던 문제를 수정했습니다.
- Docker Desktop을 통해 Docker에 로그인하려고 할 때 가끔 `Incorrect authentication credentials` 오류로 실패할 수 있던 문제를 수정했습니다. [docker/for-mac#4010](https://github.com/docker/for-mac/issues/4010)을 해결합니다.

## Docker Desktop Community 2.1.6.0

2019-11-18

### 업그레이드

- [Docker 19.03.5](https://github.com/docker/docker-ce/releases/tag/v19.03.5)
- [Go 1.12.13](https://golang.org/doc/devel/release.html#go1.12)

### 새 기능

Docker Desktop **Dashboard** UI에서 Compose 기반 애플리케이션을 시작하고 중지하며 통합된 로그를 볼 수 있는 기능을 추가했습니다.

### 버그 수정과 사소한 변경

- 컨테이너가 `overlay` 네트워크를 사용할 때의 포트 포워딩을 수정했습니다.
- 임의의 외부 포트 번호를 사용하거나 외부 포트 번호가 아직 구성되지 않은 포트가 컨테이너에 둘 이상 있을 때의 컨테이너 시작 오류를 수정했습니다. 예: `docker run -p 80 -p 443 nginx` [docker/for-win#4935](https://github.com/docker/for-win/issues/4935), [docker/compose#6998](https://github.com/docker/compose/issues/6998)을 해결합니다.

## Docker Desktop Community 2.1.5.0

2019-11-04

이 릴리스에는 Kubernetes 업그레이드가 포함되어 있습니다. 설치하면 로컬 Kubernetes 클러스터가 재설정됩니다.

### 업그레이드

- [Kubernetes 1.15.5](https://github.com/kubernetes/kubernetes/releases/tag/v1.15.5)
- [Docker Compose 1.25.0-rc4](https://github.com/docker/compose/releases/tag/1.25.0-rc4)
- Linux 커널 4.19.76

### 새 기능

**Docker Desktop Dashboard:** 새로운 Docker Desktop **Dashboard**는 컨테이너 및 애플리케이션과 상호 작용하고 UI에서 직접 애플리케이션의 수명 주기를 관리할 수 있는 사용하기 쉬운 인터페이스를 제공합니다. 또한 로그에 접근하고, 컨테이너 세부 정보를 보고, 리소스 사용률을 모니터링하여 컨테이너 동작을 살펴볼 수 있습니다.

새 Dashboard UI에 접근하려면 Mac 메뉴 막대에서 Docker 메뉴를 선택한 다음 **Dashboard**를 클릭하세요.

### 버그 수정과 사소한 변경

macOS Catalina가 설치된 구형 하드웨어에서 실행되는 VM이 `processor does not support desired secondary processor-based controls` 오류와 함께 시작에 실패하던 문제를 수정했습니다.

### 알려진 문제

- Docker Compose 애플리케이션을 시작한 다음 Compose 애플리케이션과 이름이 같은 Docker App을 시작하면 Docker Desktop이 Dashboard에 애플리케이션을 하나만 표시합니다. 하지만 애플리케이션을 펼치면 두 애플리케이션에 속한 컨테이너가 모두 Dashboard에 표시됩니다.

- 컨테이너가 여러 개인 Docker App을 Kubernetes에 배포하면 Docker Desktop이 각 Pod를 Dashboard에 애플리케이션으로 표시합니다.

## Docker Desktop Community 2.1.4.0

2019-10-15

### 업그레이드

- [Docker 19.03.3](https://github.com/docker/docker-ce/releases/tag/v19.03.3)
- [Kubernetes 1.15.4](https://github.com/kubernetes/kubernetes/releases/tag/v1.15.4)
- [Go 1.12.10](https://github.com/golang/go/issues?q=milestone%3AGo1.12.10+label%3ACherryPickApproved)([CVE-2019-16276](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2019-16276) 대응)
- [Kitematic 0.17.9](https://github.com/docker/kitematic/releases/tag/v0.17.9)

### 버그 수정과 사소한 변경

- **Settings**와 **Troubleshoot** UI의 탐색을 개선했습니다.
- 재시작 중에 가끔 Docker Desktop을 멈추게 하던 UEFI 부팅 메뉴의 버그를 수정했습니다. [docker/for-mac#2655](https://github.com/docker/for-mac/issues/2655), [docker/for-mac#3921](https://github.com/docker/for-mac/issues/3921)을 해결합니다.
- 이제 Docker Desktop에서 사용자가 컨테이너 안에서 호스트의 SSH 에이전트에 접근할 수 있습니다. [docker/for-mac#410](https://github.com/docker/for-mac/issues/410)을 해결합니다.
- Docker Machine이 더 이상 Docker Desktop 설치 프로그램에 포함되지 않습니다. [Docker Machine 릴리스](https://github.com/docker/machine/releases) 페이지에서 별도로 다운로드할 수 있습니다.

## Docker Desktop Community 2.1.3.0

2019-09-16

### 버그 수정과 사소한 변경

- 이제 Docker Desktop에 포함된 모든 바이너리가 공증되어 macOS Catalina에서 실행할 수 있습니다. 자세한 내용은 [Mac 소프트웨어의 공증 요구 사항](https://developer.apple.com/news/?id=06032019i)을 참고하세요.
- Docker Desktop 창을 닫을 때 CPU 사용률이 높아지던 문제를 수정했습니다.
- 편집 충돌을 방지하기 위해 **Settings**와 **Troubleshoot** 창에 로딩 오버레이를 추가했습니다.
- Kubernetes가 활성화되어 있지 않을 때 **Reset Kubernetes** 버튼을 비활성화했습니다.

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
- Docker API 프록시에 `Expect: 100-continue` 헤더 지원을 추가했습니다. `curl` 같은 일부 HTTP 클라이언트는 컨테이너를 만들 때처럼 페이로드가 클 때 이 헤더를 보냅니다. [moby/moby#39693](https://github.com/moby/moby/issues/39693)을 해결합니다.

## Docker Desktop Community 2.1.1.0

2019-08-12

#### 업그레이드

- Linux 커널 4.14.131
- [Hyperkit v0.20190802](https://github.com/moby/hyperkit/releases/tag/v0.20190802)

#### 버그 수정과 사소한 변경

- 이제 Docker Desktop에서 사용자가 권한 있는 UDP 포트를 노출할 수 있습니다. [docker/for-mac#3775](https://github.com/docker/for-mac/issues/3775)
- Docker Compose에 누락된 fish 자동 완성을 추가했습니다. [docker/for-mac#3795](https://github.com/docker/for-mac/issues/3795)
- Credential Helpers를 사용하지 않을 때 일부 Docker 명령 실행이 실패할 수 있던 문제를 수정했습니다. [docker/for-mac#3785](https://github.com/docker/for-mac/issues/3785)
- **Preferences** > **Daemon** 창에서 사용자가 텍스트를 복사하고 붙여넣을 수 없던 버그를 수정했습니다. [docker/for-mac#3798](https://github.com/docker/for-mac/issues/3798)

## Docker Desktop Community 2.1.0.0

2019-07-26

이 릴리스에는 Kubernetes 보안 개선 사항이 포함되어 있습니다. 설치하면 로컬 Kubernetes PKI와 클러스터가 재설정됩니다.

#### 업그레이드

- [Docker 19.03.1](https://github.com/docker/docker-ce/releases/tag/v19.03.1)
- [Docker Compose 1.24.1](https://github.com/docker/compose/releases/tag/1.24.1)
- [Alpine 3.10](https://alpinelinux.org/posts/Alpine-3.10.0-released.html)
- Linux 커널 4.9.184
- [Docker Credential Helpers 0.6.3](https://github.com/docker/docker-credential-helpers/releases/tag/v0.6.3)

#### 새 기능

- Docker Desktop **Preferences** 메뉴에 새로운 사용자 인터페이스를 도입했습니다.
- 이제 **Troubleshoot** 메뉴에서 **Restart**, **Reset**, **Uninstall** 옵션을 사용할 수 있습니다.

#### 버그 수정과 사소한 변경

- `docker run -v .kube:kube ... kubectl`이 작동하도록 호스트의 Kubernetes 컨텍스트를 변경했습니다.
- 로컬 Kubernetes 클러스터의 cluster-admin 역할을 `kube-system` 네임스페이스로 제한했습니다.
- VPNkit 서브넷을 사용할 때의 Kubernetes 설치를 수정했습니다.
- VM 시작 시간을 줄였습니다. 가상 머신이 부팅될 때마다 스왑을 만들지 않습니다.
- Windows에서 진단을 수집할 때 프로세스 출력이 stdout으로 리디렉션되지 않아 가끔 크래시가 발생하던 버그를 수정했습니다.
- 가상 머신에 `/etc/machine-id`를 추가했습니다. [docker/for-mac#3554](https://github.com/docker/for-mac/issues/3554)를 해결합니다.

## Docker Community Edition 2.0.5.0 2019년 6월 12일

최신 기능을 먼저 사용해 볼 수 있는 Edge 채널입니다. 일부 기능은 실험적일 수 있으며, 일부는 안정(Stable) 릴리스에 포함되지 않을 수도 있습니다.

이 릴리스에는 Kubernetes 업그레이드가 포함되어 있습니다. 설치하면 로컬 Kubernetes 클러스터가 재설정됩니다.

- 업그레이드

    - [Docker 19.03.0-rc2](https://github.com/docker/docker-ce/releases/tag/v19.03.0-rc2)
    - [Kubernetes 1.14.3](https://github.com/kubernetes/kubernetes/releases/tag/v1.14.3)
    - [Compose on Kubernetes 0.4.23](https://github.com/docker/compose-on-kubernetes/releases/tag/v0.4.23)
    - [linuxkit v0.7](https://github.com/linuxkit/linuxkit/releases/tag/v0.7)
    - ARM용 크로스 컴파일을 위한 [Qemu 4.0.0](https://github.com/docker/binfmt)

- 새 기능

    - Docker Desktop에 `buildx` 플러그인이 포함됩니다(현재 실험적).
    - Docker Desktop Preferences의 Daemon 페이지에서 `Experimental features` 확인란을 선택하면 Docker 데몬과 Docker CLI의 실험적 기능이 활성화됩니다.
    - Docker Desktop이 `com.docker.osxfs trace` 성능 프로파일링 명령의 안정성을 개선했습니다.
    - 이제 사용자가 `com.docker.osxfs trace --summary` 옵션을 실행하여 모든 작업의 추적을 받는 대신 작업의 개괄적인 요약을 얻을 수 있습니다.
    - 이제 Docker Desktop이 Mac에서 큰 DNS 리소스 레코드 목록을 지원합니다. [docker/for-mac#2160](https://github.com/docker/for-mac/issues/2160#issuecomment-431571031)을 해결합니다.

- 버그 수정과 사소한 변경

    - Docker Desktop이 `docker-desktop.<domain>`에 대한 DNS 쿼리를 10초마다 보내지 않습니다. 이제 호스트의 DNS 도메인 검색 순서를 VM 안에서 복제하려고 하지 않고 그대로 따릅니다.
    - Docker 명령줄이 지원하지 않으므로 Docker Desktop에서 이메일 주소를 사용자 이름으로 사용하여 로그인하는 기능을 제거했습니다.
    - 이제 Docker Desktop에서 컨테이너 안에서 Docker 레지스트리를 실행할 수 있습니다. [docker/for-mac#3611](https://github.com/docker/for-mac/issues/3611)을 해결합니다.
    - DNS 리졸버의 안정성 문제를 수정했습니다.

## Docker Community Edition 2.0.4.1 2019년 5월 7일

- 버그 수정과 사소한 변경

    - Arm64 장치에서 Java 애플리케이션을 빌드하고 실행할 때의 에뮬레이션 문제를 수정하기 위해 QEMU를 2.8.0에서 3.1.0으로 업그레이드했습니다.

## Docker Community Edition 2.0.4.0 2019년 4월 30일

- 업그레이드

    - [Docker 19.03.0-beta3](https://github.com/docker/docker-ce/releases/tag/v19.03.0-beta3)
    - [Docker Compose 1.24.0](https://github.com/docker/compose/releases/tag/1.24.0)
    - [Compose on Kubernetes 0.4.22](https://github.com/docker/compose-on-kubernetes/releases/tag/v0.4.22)
    - [Kubernetes 1.14.1](https://github.com/kubernetes/kubernetes/blob/master/CHANGELOG-1.14.md#changelog-since-v1141)

- 새 기능

    - App: 애플리케이션을 구성, 공유, 설치하는 Docker CLI 플러그인

        - 메타데이터와 매개변수로 Compose 파일을 확장합니다.
        - 여러 환경(Development/QA/Staging/Production)에서 같은 애플리케이션을 재사용합니다.
        - 여러 오케스트레이터에 설치할 수 있습니다(Swarm 또는 Kubernetes).
        - 이미지와 같은 워크플로로 애플리케이션의 푸시/풀/승격/서명을 지원합니다.
        - CNAB를 완전히 준수합니다.
        - Docker 컨텍스트를 완전히 지원합니다.

    - Buildx(기술 미리 보기): BuildKit으로 확장된 빌드 기능을 제공하는 Docker CLI 플러그인

        - docker build와 같은 익숙한 UI
        - 컨테이너 드라이버를 사용한 완전한 BuildKit 기능
        - 여러 빌더 인스턴스 지원
        - 크로스 플랫폼 이미지를 위한 다중 노드 빌드(linux/arm/v7과 linux/arm64를 기본으로 지원)
        - Compose 파일 동시 빌드
        - `bake`를 사용한 상위 수준 빌드 구성

- 버그 수정과 사소한 변경

    - 크기가 512바이트를 넘는 UDP DNS 응답을 자릅니다.

## Docker Community Edition 2.0.3.0 2019년 3월 5일

- 업그레이드

    - [Docker 18.09.3](https://github.com/docker/docker-ce/releases/tag/v18.09.3)

- 버그 수정과 사소한 변경

    - Kubernetes를 시작할 때 localhost에서 8080 포트가 사용되던 문제를 수정했습니다. [docker/for-mac#3522](https://github.com/docker/for-mac/issues/3522)를 해결합니다.
    - 오류 메시지를 개선하고, 적절하지 않을 때는 진단 실행이나 공장 기본값 재설정을 제안하지 않습니다.

### Docker Community Edition 2.0.2.1 2019년 2월 15일

- 업그레이드

    - [Docker 18.09.2](https://github.com/docker/docker-ce/releases/tag/v18.09.2), [CVE-2019-5736](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2019-5736) 수정

## Docker Community Edition 2.0.2.0 2019년 2월 6일

- 업그레이드

    - [Docker Compose 1.24.0-rc1](https://github.com/docker/compose/releases/tag/1.24.0-rc1)
    - [Docker Machine 0.16.1](https://github.com/docker/machine/releases/tag/v0.16.1)
    - [Compose on Kubernetes 0.4.18](https://github.com/docker/compose-on-kubernetes/releases/tag/v0.4.18)

- 새 기능

    - 새 브랜드를 적용한 UI

- 버그 수정과 사소한 변경

    - Kubernetes: kubelet에 기본 최대 파드 수를 사용합니다. [docker/for-mac#3453](https://github.com/docker/for-mac/issues/3453)
    - DockerHelper 크래시를 수정했습니다. [docker/for-mac#3470](https://github.com/docker/for-mac/issues/3470)
    - IP를 지정한 권한 있는 포트의 바인딩을 수정했습니다. [docker/for-mac#3464](https://github.com/docker/for-mac/issues/3464)

## Docker Community Edition 2.0.1.0 2019년 1월 11일

- 업그레이드

    - [Docker 18.09.1](https://github.com/docker/docker-ce/releases/tag/v18.09.1)
    - [Kubernetes 1.13.0](https://github.com/kubernetes/kubernetes/blob/master/CHANGELOG-1.13.md#v1130)
    - [Kitematic 0.17.6](https://github.com/docker/kitematic/releases/tag/v0.17.6)
    - Golang 1.10.6, CVE 수정: [CVE-2018-16875](https://www.cvedetails.com/cve/CVE-2018-16875), [CVE-2018-16873](https://www.cvedetails.com/cve/CVE-2018-16873), [CVE-2018-16874](https://www.cvedetails.com/cve/CVE-2018-16874)

    경고: Docker Desktop으로 만든 기존 Kubernetes 클러스터가 있으면 이 업그레이드가 클러스터를 재설정합니다. Kubernetes 클러스터나 영구 볼륨을 백업해야 하면 [Ark](https://github.com/heptio/ark)를 사용할 수 있습니다.

- 버그 수정과 사소한 변경

    - 진단의 서비스 로그 수집을 수정했습니다.
    - 진단에 도움이 되도록 /etc/hosts를 수집합니다.
    - localhost가 127.0.0.1로 확인되도록 합니다. [docker/for-mac#2990](https://github.com/docker/for-mac/issues/2990#issuecomment-443097942), [docker/for-mac#3383](https://github.com/docker/for-mac/issues/3383) 관련
    - 18.09에서 누락된 데몬 옵션을 추가했습니다.
    - Docker for Mac의 이름을 Docker Desktop으로 변경했습니다.
    - 가능하면 서비스 포트를 부분적으로 엽니다. [docker/for-mac#3438](https://github.com/docker/for-mac/issues/3438)

## 2018년 Edge 릴리스

### Docker Community Edition 2.0.0.0-mac82 2018년 12월 7일

- 업그레이드

    - [Docker compose 1.23.2](https://github.com/docker/compose/releases/tag/1.23.2)
    - [Docker Machine 0.16.0](https://github.com/docker/machine/releases/tag/v0.16.0)

### Docker Community Edition 2.0.0.0-mac77 2018년 11월 14일

- 업그레이드

    - [Docker 18.09.0](https://github.com/docker/docker-ce-packaging/releases/tag/v18.09.0)
    - [Docker compose 1.23.1](https://github.com/docker/compose/releases/tag/1.23.1)
    - [Kitematic 0.17.5](https://github.com/docker/kitematic/releases/tag/v0.17.5)

- 버그 수정과 사소한 변경

    - OS X 10.14(Mojave) 다크 모드에서의 모양을 수정했습니다.
    - VPNKit: 포트 포워딩의 확장성을 개선했습니다. [docker/for-mac#2841](https://github.com/docker/for-mac/issues/2841) 관련
    - VPNKit: UDP NAT 테이블의 크기를 제한합니다. 이렇게 하면 통신량이 매우 많은 UDP 프로토콜을 실행할 때도 포트 포워딩과 일반 TCP 트래픽이 계속됩니다.
    - 기본값이 아닌 내부 IP 서브넷을 사용할 때도 Kubernetes를 설치할 수 있도록 합니다.

### Docker Community Edition 2.0.0.0-beta1-mac75 2018년 9월 14일

- 업그레이드

    - [Docker 18.09.0-ce-beta1](https://github.com/docker/docker-ce/releases/tag/v18.09.0-ce-beta1)
    - Linux 커널 4.9.125

- 새 기능

    - 새로운 버전 체계

- 사용 중단

    - AUFS 지원을 제거했습니다.
    - OS X 10.11 지원을 제거했습니다.

- 버그 수정과 사소한 변경

    - diagnose의 패닉을 수정했습니다.

### Docker Community Edition 18.06.1-ce-mac74 2018년 8월 29일

- 업그레이드

    - [Docker 18.06.1-ce](https://github.com/docker/docker-ce/releases/tag/v18.06.1-ce)

- 버그 수정과 사소한 변경

    - 컨테이너 안에서 로컬 DNS가 이름을 확인하지 못하던 문제를 수정했습니다.

### Docker Community Edition 18.06.0-ce-mac69 2018년 7월 25일

- 업그레이드

    - [Docker 18.06.0-ce](https://github.com/docker/docker-ce/releases/tag/v18.06.0-ce)

- 버그 수정과 사소한 변경

    - 실험적 SOCKS 서버의 버그를 수정했습니다. [docker/for-mac#2670](https://github.com/docker/for-mac/issues/2670)을 참고하세요.
    - "Securely store Docker logins in macOS keychain"이 선택 해제되어 있을 때의 docker login 버그를 수정했습니다. [docker/for-mac#3104](https://github.com/docker/for-mac/issues/3104)를 해결했습니다.

### Docker Community Edition 18.06.0-ce-rc3-mac68 2018년 7월 19일

- 업그레이드

    - [Docker 18.06.0-ce-rc3](https://github.com/docker/docker-ce/releases/tag/v18.06.0-ce-rc3)
    - [Docker Machine 0.15.0](https://github.com/docker/machine/releases/tag/v0.15.0)
    - [Docker compose 1.22.0](https://github.com/docker/compose/releases/tag/1.22.0)

- 새 기능

    - 컨테이너 네트워크에 접근할 수 있도록 실험적 SOCKS 서버를 추가했습니다. [docker/for-mac#2670](https://github.com/docker/for-mac/issues/2670#issuecomment-372365274)을 참고하세요. [docker/for-mac#2721](https://github.com/docker/for-mac/issues/2721)도 참고하세요.

- 버그 수정과 사소한 변경

    - AUFS 스토리지 드라이버는 Docker Desktop에서 사용 중단되었으며 AUFS 지원은 다음 주요 릴리스에서 제거될 예정입니다. Docker Desktop 18.06.x에서는 AUFS를 계속 사용할 수 있지만, 다음 주요 업데이트로 업데이트하기 전에 디스크 이미지를 재설정해야 합니다(Preferences > Reset 메뉴). [이미지 저장](../../reference/cli/docker/image/save.md#examples)과 [볼륨 백업](../../engine/storage/volumes.md#back-up-restore-or-migrate-data-volumes) 문서를 확인할 수 있습니다.
    - AUFS 관련 시작 문제를 수정했습니다. [docker/for-mac#2804](https://github.com/docker/for-mac/issues/2804)
    - Kubernetes 클러스터가 시작되지 못하게 할 수 있던 상태 버그를 수정했습니다. [docker/for-mac#2990](https://github.com/docker/for-mac/issues/2990)을 해결합니다.
    - 일부 경우에 가상 머신 로그가 디스크가 아닌 RAM에 기록되어 가상 머신이 멈추던 버그를 수정했습니다. [docker/for-mac#2984](https://github.com/docker/for-mac/issues/2984)를 참고하세요.
    - haproxy TCP 상태 확인으로 발생하던 네트워크 연결 누수를 수정했습니다. [docker/for-mac#1132](https://github.com/docker/for-mac/issues/1132)
    - vmnetd가 비활성화되어 있을 때 재설정하라는 메시지를 개선했습니다. [docker/for-mac#3035](https://github.com/docker/for-mac/issues/3035)를 참고하세요.

### Docker Community Edition 18.05.0-ce-mac67 2018년 6월 7일

- 업그레이드

    - [LinuxKit v0.4](https://github.com/linuxkit/linuxkit/releases/tag/v0.4)
    - CEPH, DRBD, RBD, MPLS_ROUTING, MPLS_IPTUNNEL이 활성화된 Linux 커널 4.9.93
    - [Kubernetes 1.10.3](https://github.com/kubernetes/kubernetes/blob/master/CHANGELOG-1.10.md#v1103). Kubernetes가 활성화되어 있으면 Docker Desktop for Mac을 시작할 때 업그레이드가 자동으로 수행됩니다.

- 버그 수정과 사소한 변경

    - VPNKit 메모리 누수를 수정했습니다. [moby/vpnkit#371](https://github.com/moby/vpnkit/issues/371)을 해결합니다.
    - com.docker.supervisor가 CPU를 100% 사용하던 문제를 수정했습니다. [docker/for-mac#2967](https://github.com/docker/for-mac/issues/2967), [docker/for-mac#2923](https://github.com/docker/for-mac/issues/2923)을 해결합니다.
    - /usr/local/bin에 있는 기존 kubectl 바이너리(brew 또는 다른 방법으로 설치한 것)를 덮어쓰지 않습니다. [docker/for-mac#2368](https://github.com/docker/for-mac/issues/2368), [docker/for-mac#2890](https://github.com/docker/for-mac/issues/2890)을 해결합니다.
    - Vmnetd 설치 오류를 감지합니다. [docker/for-mac#2934](https://github.com/docker/for-mac/issues/2934), [docker/for-mac#2687](https://github.com/docker/for-mac/issues/2687)을 해결합니다.
    - 가상 머신의 기본 디스크 경로를 $HOME 기준 상대 경로로 저장합니다. [docker/for-mac#2928](https://github.com/docker/for-mac/issues/2928), [docker/for-mac#1209](https://github.com/docker/for-mac/issues/1209)를 해결합니다.

### Docker Community Edition 18.05.0-ce-mac66 2018년 5월 17일

- 업그레이드

    - [Docker 18.05.0-ce](https://github.com/docker/docker-ce/releases/tag/v18.05.0-ce)
    - [Docker compose 1.21.2](https://github.com/docker/compose/releases/tag/1.21.2)

- 새 기능

    - Docker for Mac에서 Kubernetes가 활성화되어 있어도 "docker stack" 명령으로 Swarm 클러스터에 배포할 수 있도록 UI의 "Kubernetes" 창에서 오케스트레이터를 선택할 수 있게 했습니다.

- 버그 수정과 사소한 변경

    - Simple NTP를 사용하여 가상 머신과 호스트 사이의 시계 오차를 최소화합니다. [docker/for-mac#2076](https://github.com/docker/for-mac/issues/2076) 이슈를 해결합니다.
    - Swarm 서비스와 새로운 방식의 --mount 옵션을 사용하는 서비스의 파일 시스템 이벤트 알림을 수정했습니다. [docker/for-mac#2216](https://github.com/docker/for-mac/issues/2216), [docker/for-mac#2375](https://github.com/docker/for-mac/issues/2375) 이슈를 해결합니다.
    - 바인드 마운트 경로가 심볼릭 링크일 때 Kubernetes 파드로 파일 시스템 이벤트를 전달하는 동작을 수정했습니다.
    - 파일에 대한 stat 호출과 그 파일을 참조하는 파일 디스크립터의 close 호출 사이에서 발생하여 stat이 EBADF로 실패할 수 있던(흔히 "File not found"로 표시됨) 경쟁 상태를 수정했습니다. [docker/for-mac#2870](https://github.com/docker/for-mac/issues/2870) 이슈를 해결합니다.
    - macOS Yosemite 10.10에 Docker for Mac을 설치할 수 없도록 했습니다. 이 버전은 Docker for Mac 17.09.0부터 지원되지 않습니다.
    - 초기화 대화 상자 창의 버튼 순서를 수정했습니다. [docker/for-mac#2827](https://github.com/docker/for-mac/issues/2827) 이슈를 해결합니다.
    - 진단 창이 표시될 때 진단을 실행하며, 진단 결과가 준비되면 업로드할지 사용자에게 묻습니다.

### Docker Community Edition 18.05.0-ce-rc1-mac63 2018년 4월 26일

- 업그레이드

    - [Docker 18.05.0-ce-rc1](https://github.com/docker/docker-ce/releases/tag/v18.05.0-ce-rc1)
    - [Notary 0.6.1](https://github.com/docker/notary/releases/tag/v0.6.1)

- 새 기능

    - macOS 10.13.4 이상을 실행하는 사용자의 기본 디스크 형식으로 raw를 다시 활성화했습니다. 이 변경은 "reset to factory defaults" 또는 "remove all data"(고래 메뉴 > Preferences > Reset)를 실행한 뒤에만 적용됩니다. [docker/for-mac#2625](https://github.com/docker/for-mac/issues/2625)와 관련이 있습니다.

- 버그 수정과 사소한 변경

    - 소켓 파일 경로가 너무 길어서(보통 HOME 폴더 경로가 너무 긴 경우) Docker for Mac이 시작되지 않던 문제를 수정했습니다. [docker/for-mac#2727](https://github.com/docker/for-mac/issues/2727), [docker/for-mac#2731](https://github.com/docker/for-mac/issues/2731) 이슈를 해결합니다.

### Docker Community Edition 18.04.0-ce-mac62 2018년 4월 12일

- 업그레이드

    - [Docker 18.04.0-ce](https://github.com/docker/docker-ce/releases/tag/v18.04.0-ce)
    - [Docker compose 1.21.0](https://github.com/docker/compose/releases/tag/1.21.0)

### Docker Community Edition 18.04.0-ce-rc2-mac61 2018년 4월 9일

- 업그레이드

    - [Docker 18.04.0-ce-rc2](https://github.com/docker/docker-ce/releases/tag/v18.04.0-ce-rc2)
    - [Kubernetes 1.9.6](https://github.com/kubernetes/kubernetes/blob/master/CHANGELOG-1.9.md#v196). Kubernetes가 활성화되어 있으면 Docker for Mac을 시작할 때 업그레이드가 자동으로 수행됩니다.

- 새 기능

    - LinuxKit 가상 머신에서 ceph 및 rbd 모듈을 활성화했습니다.

- 버그 수정과 사소한 변경

    - 17.12 이전 버전에서 바로 업그레이드한 뒤 Docker for Mac을 다시 시작할 수 없던 문제를 수정했습니다. [docker/for-mac#2739](https://github.com/docker/for-mac/issues/2739) 이슈를 해결합니다.

### Docker Community Edition 18.03.0-ce-mac58 2018년 3월 26일

- 업그레이드

    - [Docker 18.03.0-ce](https://github.com/docker/docker-ce/releases/tag/v18.03.0-ce)
    - [Docker compose 1.20.1](https://github.com/docker/compose/releases/tag/1.20.1)

### Docker Community Edition 18.03.0-ce-rc4-mac57 2018년 3월 15일

- 업그레이드

    - [Docker 18.03.0-ce-rc4](https://github.com/docker/docker-ce/releases/tag/v18.03.0-ce-rc4)
    - AUFS 20180312

- 버그 수정과 사소한 변경

    - AUFS 지원을 수정했습니다. [docker/for-win#1831](https://github.com/docker/for-win/issues/1831) 이슈를 해결합니다.
    - CLI의 `docker login`과 GUI 로그인 사이의 동기화를 수정했습니다.

### Docker Community Edition 18.03.0-ce-rc3-mac56 2018년 3월 13일

- 업그레이드

    - [Docker 18.03.0-ce-rc3](https://github.com/docker/docker-ce/releases/tag/v18.03.0-ce-rc3)
    - [Docker Machine 0.14.0](https://github.com/docker/machine/releases/tag/v0.14.0)
    - [Docker compose 1.20.0-rc2](https://github.com/docker/compose/releases/tag/1.20.0-rc2)
    - [Notary 0.6.0](https://github.com/docker/notary/releases/tag/v0.6.0)
    - Linux Kernel 4.9.87

- 버그 수정과 사소한 변경

    - "localhost" 이름(예: "host.docker.internal", "docker.for.mac.host.internal", "docker.for.mac.localhost")을 사용할 때의 HTTP/S 투명 프록시를 수정했습니다.
    - TLS 관련 옵션을 설정하면 데몬이 제대로 시작되지 않던 문제를 수정했습니다. [docker/for-mac#2663](https://github.com/docker/for-mac/issues/2663) 이슈를 해결합니다.

### Docker Community Edition 18.03.0-ce-rc1-mac54 2018년 2월 27일

- 업그레이드

    - [Docker 18.03.0-ce-rc1](https://github.com/docker/docker-ce/releases/tag/v18.03.0-ce-rc1)

- 새 기능

    - 가상 머신의 스왑 크기를 설정에서 변경할 수 있습니다. [docker/for-mac#2566](https://github.com/docker/for-mac/issues/2566), [docker/for-mac#2389](https://github.com/docker/for-mac/issues/2389)를 참고하세요.
    - NFS 볼륨 공유를 지원합니다. Kubernetes에서도 동작합니다.

- 버그 수정과 사소한 변경

    - macOS 10.13(High Sierra)을 실행하는 사용자의 기본 디스크 형식을 qcow2로 되돌렸습니다. APFS에서 희소 파일을 사용하는 raw 형식을 쓸 때 파일이 손상된다는 사실이 보고를 통해 확인되었습니다. 이 변경은 공장 기본값으로 초기화(고래 메뉴 -> Preferences -> Reset)한 뒤에만 적용됩니다. [docker/for-mac#2625](https://github.com/docker/for-mac/issues/2625)와 관련이 있습니다.
    - 컨테이너에서 호스트를 확인할 때는 DNS 이름 `host.docker.internal`을 사용해야 합니다. 이전 별칭은 여전히 유효하지만 이 이름으로 대체되어 사용 중단되었습니다. (<https://tools.ietf.org/html/draft-west-let-localhost-be-localhost-06> 참고)
    - Kubernetes의 로드 밸런싱된 서비스가 더 이상 `Pending`으로 표시되지 않습니다.
    - Kubernetes의 hostPath 마운트를 수정했습니다.
    - Compose on Kubernetes를 v0.3.0 rc4로 업데이트했습니다. 기존 Kubernetes 스택은 마이그레이션 중에 제거되므로 클러스터에 다시 배포해야 합니다.

### Docker Community Edition 18.02.0-ce-mac53 2018년 2월 9일

- 업그레이드

    - [Docker 18.02.0-ce](https://github.com/docker/docker-ce/releases/tag/v18.02.0-ce)
    - [Docker compose 1.19.0](https://github.com/docker/compose/releases/tag/1.19.0)

- 버그 수정과 사소한 변경

    - 일부 경우에 업데이트 후 시작에 실패하던 문제를 수정했습니다.
    - 일부 경우에 Preferences의 Daemon 창에 빈 레지스트리가 잘못 추가되던 문제를 수정했습니다. [docker/for-mac#2537](https://github.com/docker/for-mac/issues/2537) 이슈를 해결합니다.
    - 호환되지 않는 하드웨어가 감지되면 더 명확한 오류 메시지를 표시합니다. 이 경우 오류 팝업에서 진단을 제안하지 않습니다.

### Docker Community Edition 18.02.0-ce-rc2-mac51 2018년 2월 2일

- 업그레이드

    - [Docker 18.02.0-ce-rc2](https://github.com/docker/docker-ce/releases/tag/v18.02.0-ce-rc2)
    - [Docker compose 1.19.0-rc2](https://github.com/docker/compose/releases/tag/1.19.0-rc2)
    - [Kubernetes 1.9.2](https://github.com/kubernetes/kubernetes/blob/master/CHANGELOG-1.9.md#v192). Kubernetes를 활성화해 두었다면 Docker for Mac을 시작할 때 업그레이드가 자동으로 수행됩니다.

- 버그 수정과 사소한 변경

    - 시작 실패를 일으키던 Kubernetes-compose 통합 업데이트를 수정했습니다. [docker/for-mac#2536](https://github.com/docker/for-mac/issues/2536) 이슈를 해결합니다.
    - 오류가 발생한 뒤 "Reset"을 선택해도 제대로 초기화되지 않던 일부 경우를 수정했습니다.
    - 잘못된 NTP 구성을 수정했습니다. [docker/for-mac#2529](https://github.com/docker/for-mac/issues/2529) 이슈를 해결합니다.

### Docker Community Edition 18.02.0-ce-rc1-mac50 2018년 1월 26일

- 업그레이드

    - [Docker 18.02.0-ce-rc1](https://github.com/docker/docker-ce/releases/tag/v18.02.0-ce-rc1)

- 버그 수정과 사소한 변경

    - "Restart" 메뉴 항목을 추가했습니다. [docker/for-mac#2407](https://github.com/docker/for-mac/issues/2407)을 참고하세요.
    - Docker for Mac에서 Kubernetes를 활성화할 때 기존 kubectl 바이너리를 보관하고, Kubernetes를 비활성화할 때 복원합니다. [docker/for-mac#2508](https://github.com/docker/for-mac/issues/2508), [docker/for-mac#2368](https://github.com/docker/for-mac/issues/2368) 이슈를 해결합니다.
    - Kubernetes 컨텍스트 선택기를 수정했습니다. [docker/for-mac#2495](https://github.com/docker/for-mac/issues/2495) 이슈를 해결합니다.

### Docker Community Edition 18.01.0-ce-mac48 2018년 1월 19일

- 업그레이드

    - [Docker 18.01.0-ce](https://github.com/docker/docker-ce/releases/tag/v18.01.0-ce)
    - Linux Kernel 4.9.75

- 새 기능

    - 디스크 이미지를 담는 디렉터리의 이름을 변경했습니다(`~/Library/Containers/com.docker.docker/Data/com.docker.driver.amd64-linux`에서 ~/Library/Containers/com.docker.docker/Data/vms/0`으로).

- 버그 수정과 사소한 변경

    - 일부 경우에 Docker.raw 디스크 이미지의 크기를 조정하거나 생성할 때 발생하던 오류를 수정했습니다. [docker/for-mac#2383](https://github.com/docker/for-mac/issues/2383), [docker/for-mac#2447](https://github.com/docker/for-mac/issues/2447), [docker/for-mac#2453], (https://github.com/docker/for-mac/issues/2453), [docker/for-mac#2420](https://github.com/docker/for-mac/issues/2420) 이슈를 해결합니다.
    - 추가로 할당한 디스크 공간을 컨테이너에서 사용할 수 없던 문제를 수정했습니다. [docker/for-mac#2449](https://github.com/docker/for-mac/issues/2449) 이슈를 해결합니다.
    - VPNkit 포트의 최대 유휴 시간 기본값을 300초로 되돌렸습니다. [docker/for-mac#2442](https://github.com/docker/for-mac/issues/2442) 이슈를 해결합니다.
    - 인증이 필요한 HTTP 프록시 사용을 수정했습니다. [docker/for-mac#2386](https://github.com/docker/for-mac/issues/2386) 이슈를 해결합니다.
    - HTTP 프록시 제외 항목을 \*.docker.com뿐 아니라 .docker.com으로도 쓸 수 있습니다.
    - HTTP 프록시 제외 항목에 개별 IP 주소를 추가할 수 있습니다.
    - 업스트림 DNS 서버가 느리거나 없을 때 docker.for.mac.\*를 조회하면 DNS 타임아웃이 발생하지 않도록 했습니다.
    - 안전하지 않은 레지스트리로의 `docker push`를 수정했습니다. [docker/for-mac#2392](https://github.com/docker/for-mac/issues/2392) 이슈를 해결합니다.
    - HTTP 콘텐츠와 HTTPS 콘텐츠를 프록시하는 데 사용하는 내부 포트를 분리했습니다.
    - Docker For Mac보다 먼저 kubectl이 설치되어 있었다면, Docker for Mac에서 Kubernetes를 끌 때 기존 kubectl을 복원합니다.
    - Docker For Mac 설치 프로그램에서 더 이상 Docker Toolbox 이미지의 마이그레이션을 제안하지 않습니다(Toolbox 이미지를 수동으로 마이그레이션하는 것은 여전히 가능합니다).

### Docker Community Edition 17.12.0-ce-mac45 2018년 1월 5일

- 업그레이드

    - [Docker 17.12.0-ce](https://github.com/docker/docker-ce/releases/tag/v17.12.0-ce)

- 새 기능

    - 실험적 Kubernetes 지원. 이제 Docker For Mac Preferences의 "Kubernetes" 창에서 단일 노드 Kubernetes 클러스터를 실행하고, docker 명령뿐 아니라 kubectl 명령도 사용할 수 있습니다. [Kubernetes 절](../use-desktop/kubernetes.md)을 참고하세요.
    - 컨테이너에서 호스트를 확인할 때는 `docker.for.mac.localhost`(여전히 유효함) 대신 DNS 이름 `docker.for.mac.host.internal`을 사용해야 합니다. localhost의 하위 도메인 사용을 금지하는 RFC가 있기 때문입니다(<https://tools.ietf.org/html/draft-west-let-localhost-be-localhost-06> 참고).

- 버그 수정과 사소한 변경

    - docker 엔진이 VPNKit을 HTTP 프록시로 사용하도록 구성하여 DNS가 없는 환경에서의 'docker pull'을 수정했습니다. [docker/for-mac#2320](https://github.com/docker/for-mac/issues/2320) 이슈를 해결합니다.

## 2017년 Edge 릴리스

### Docker Community Edition 17.12.0-ce-rc4-mac44 2017년 12월 21일

- 업그레이드

    - [Docker 17.12.0-ce-rc4](https://github.com/docker/docker-ce/releases/tag/v17.12.0-ce-rc4)
    - [Docker compose 1.18.0](https://github.com/docker/compose/releases/tag/1.18.0)

- 버그 수정과 사소한 변경

    - 가상 머신 디스크가 실제로 사용하는 크기를 표시합니다. raw 형식을 사용하는 디스크에 특히 유용합니다. [docker/for-mac#2297](https://github.com/docker/for-mac/issues/2297)을 참고하세요.
    - 파일 공유 설정 마이그레이션에서 더 특수한 예외 상황을 수정했습니다.

### Docker Community Edition 17.12.0-ce-rc3-mac43 2017년 12월 15일

- 업그레이드

    - [Docker 17.12.0-ce-rc3](https://github.com/docker/docker-ce/releases/tag/v17.12.0-ce-rc3)

- 버그 수정과 사소한 변경

    - 파일 공유 마이그레이션 문제를 수정했습니다([docker/for-mac#2317](https://github.com/docker/for-mac/issues/2317)).

### Docker Community Edition 17.12.0-ce-rc2-mac41 2017년 12월 13일

- 업그레이드

    - [Docker 17.12.0-ce-rc2](https://github.com/docker/docker-ce/releases/tag/v17.12.0-ce-rc2)
    - [Docker compose 1.18.0-rc2](https://github.com/docker/compose/releases/tag/1.18.0-rc2)

- 새 기능

    - 가상 머신 디스크 크기를 설정에서 변경할 수 있습니다. ([docker/for-mac#1037](https://github.com/docker/for-mac/issues/1037) 참고)

- 버그 수정과 사소한 변경

    - 호스트 프록시 설정을 변경할 때 가상 머신을 재부팅하지 않도록 했습니다.
    - 컨테이너 사이의 HTTP 트래픽을 외부 프록시로 전달하여 끊어지게 하던 동작을 없앴습니다. [docker/for-mac#981](https://github.com/docker/for-mac/issues/981)
    - 이제 파일 공유 설정을 settings.json에 저장합니다.
    - 데몬 재시작 버튼을 설정의 Reset 탭으로 옮겼습니다.
    - About 상자에 여러 구성 요소의 버전을 표시합니다.
    - 가상 머신 상태 처리와 가상 머신이 비정상 종료될 때의 오류 메시지를 개선했습니다.

### Docker Community Edition 17.11.0-ce-mac40 2017년 11월 22일

- 업그레이드

    - [Docker 17.11.0-ce](https://github.com/docker/docker-ce/releases/tag/v17.11.0-ce)

### Docker Community Edition 17.11.0-ce-rc4-mac39 2017년 11월 17일

- 업그레이드

    - [Docker 17.11.0-ce-rc4](https://github.com/docker/docker-ce/releases/tag/v17.11.0-ce-rc4)
    - [Docker compose 1.17.1](https://github.com/docker/compose/releases/tag/1.17.1)
    - Linux kernel 4.9.60

- 버그 수정과 사소한 변경

    - 인증서 문제가 있는 비공개 저장소에 로그인하는 동작을 수정했습니다. [docker/for-mac#2201](https://github.com/docker/for-mac/issues/2201)

- 새 기능

    - High Sierra에서 SSD에 APFS를 사용하는 시스템은 기본적으로 `raw` 형식의 가상 머신 디스크를 사용합니다. 이렇게 하면 디스크 처리량(2015년형 MacBook Pro의 `dd` 기준 320MiB/sec에서 600MiB/sec로)과 디스크 공간 처리가 개선됩니다.
        기존 디스크는 qcow 형식으로 유지되며, raw 형식으로 바꾸려면 "Reset to factory defaults"를 실행해야 합니다. 파일의 공간 사용량을 조회하려면 다음과 같은 명령을 사용하세요.
        `$ cd ~/Library/Containers/com.docker.docker/Data/com.docker.driver.amd64-linux/`
        `$ ls -ls Docker.raw`
        `3944768 -rw-r--r--@ 1 user  staff  68719476736 Nov 16 11:19 Docker.raw`
        첫 번째 숫자(`3944768`)는 할당된 공간을 블록 단위로 나타낸 값이고, 더 큰 숫자 `68719476736`은 앞으로 파일이 차지할 수 있는 최대 총 공간을 바이트 단위로 나타낸 값입니다.

### Docker Community Edition 17.11.0-ce-rc3-mac38 2017년 11월 9일

- 업그레이드

    - [Docker 17.11.0-ce-rc3](https://github.com/docker/docker-ce/releases/tag/v17.11.0-ce-rc3)

- 버그 수정과 사소한 변경

    - Docker 빌드가 성공적으로 종료되지만 이미지를 빌드하지 못하던 문제를 수정했습니다. [moby/#35413](https://github.com/moby/moby/issues/35413)

### Docker Community Edition 17.11.0-ce-rc2-mac37 2017년 11월 2일

- 업그레이드

    - [Docker 17.11.0-ce-rc2](https://github.com/docker/docker-ce/releases/tag/v17.11.0-ce-rc2)
    - [Docker compose 1.17.0](https://github.com/docker/compose/releases/tag/1.17.0)
    - Linuxkit 블루프린트를 [linuxkit/linuxkit#2633](https://github.com/linuxkit/linuxkit/pull/2633)으로 업데이트하여 CVE-2017-15650을 수정했습니다.

- 버그 수정과 사소한 변경

    - LinuxKit 가상 머신에서 centos:5 및 centos:6 이미지가 제대로 시작되지 않던 문제를 수정했습니다([docker/for-mac#2169](https://github.com/docker/for-mac/issues/2169) 해결).

### Docker Community Edition 17.10.0-ce-mac36 2017년 10월 24일

- 업그레이드

    - [Docker 17.10.0-ce](https://github.com/docker/docker-ce/releases/tag/v17.10.0-ce)
    - [Docker Machine 0.13.0](https://github.com/docker/machine/releases/tag/v0.13.0)
    - [Docker compose 1.17.0-rc1](https://github.com/docker/compose/releases/tag/1.17.0-rc1)

- 새 기능

    - 가상 머신 전체를 Linuxkit으로 빌드합니다.

### Docker Community Edition 17.09.0-ce-mac34 2017년 10월 6일

- 버그 수정과 사소한 변경

    - 일부 경우에 Docker For Mac을 시작할 수 없던 문제를 수정했습니다. 때때로 vpnkit 프로세스를 종료시키던 libgmp의 사용을 제거했습니다.

### Docker Community Edition 17.09.0-ce-mac31 2017년 9월 29일

- 업그레이드

    - [Docker 17.09.0-ce](https://github.com/docker/docker-ce/releases/tag/v17.09.0-ce)
    - DataKit 업데이트(High Sierra에서의 불안정 문제 수정)

- 버그 수정과 사소한 변경

    - 비밀번호 인코딩/디코딩을 수정했습니다. 이 버전을 설치한 뒤 docker cloud에 다시 로그인해야 할 수 있습니다. (해결한 이슈: docker/for-mac#2008, docker/for-mac#2016, docker/for-mac#1919, docker/for-mac#712, docker/for-mac#1220)

### Docker Community Edition 17.09.0-ce-rc3-mac30 2017년 9월 22일

- 업그레이드

    - [Docker 17.09.0-ce-rc3](https://github.com/docker/docker-ce/releases/tag/v17.09.0-ce-rc3)

### Docker Community Edition 17.09.0-ce-rc2-mac29 2017년 9월 19일

- 업그레이드

    - [Docker 17.09.0-ce-rc2](https://github.com/docker/docker-ce/releases/tag/v17.09.0-ce-rc2)
    - Linux Kernel 4.9.49
    - AUFS 20170911

- 버그 수정과 사소한 변경

    - 커널: TASK_XACCT와 TASK_IO_ACCOUNTING을 활성화했습니다. [docker/for-mac#1608](https://github.com/docker/for-mac/issues/1608)
    - 가상 머신의 로그를 더 자주 순환합니다.

### Docker Community Edition 17.09.0-ce-rc1-mac28 2017년 9월 7일

- 업그레이드

    - [Docker 17.09.0-ce-rc1](https://github.com/docker/docker-ce/releases/tag/v17.09.0-ce-rc1)
    - [Docker compose 1.16.1](https://github.com/docker/compose/releases/tag/1.16.1)
    - Linux Kernel 4.9.46

- 버그 수정과 사소한 변경

    - VPNKit: 서버에서 돌려보내는 오류 메시지를 지원하도록 프로토콜을 변경했습니다.

### Docker Community Edition 17.07.0-ce-mac26, 2017년 9월 1일

- 업그레이드

    - [Docker 17.07.0-ce](https://github.com/docker/docker-ce/releases/tag/v17.07.0-ce)
    - [Docker compose 1.16.0](https://github.com/docker/compose/releases/tag/1.16.0)
    - [Docker Credential Helpers 0.6.0](https://github.com/docker/docker-credential-helpers/releases/tag/v0.6.0)

### Docker Community Edition 17.07.0-ce-rc4-mac25, 2017년 8월 24일

**업그레이드**

- [Docker 17.07.0-ce-rc4](https://github.com/docker/docker-ce/releases/tag/v17.07.0-ce-rc4)
- [Docker compose 1.16.0-rc1](https://github.com/docker/compose/releases/tag/1.16.0-rc1)

**버그 수정과 사소한 변경**

- 데몬 옵션의 문자열 유효성 검사를 수정했습니다([docker/for-mac#1971](https://github.com/docker/for-mac/issues/1971) 관련).
- VPNKit: 해당 TCP 연결이 5분 넘게 유휴 상태이면 소켓이 누수되던 버그를 수정했습니다([docker/for-mac#1374](https://github.com/docker/for-mac/issues/1374) 관련).

### Docker Community Edition 17.07.0-ce-rc3-mac23, 2017년 8월 21일

**업그레이드**

- [Docker 17.07.0-ce-rc3](https://github.com/docker/docker-ce/releases/tag/v17.07.0-ce-rc3)

**새 기능**

- VPNKit: ping 지원을 추가했습니다!
- VPNKit: 타임아웃을 조정하거나 비활성화할 수 있도록 `slirp/port-max-idle-timeout`을 추가했습니다.
- VPNKit: 이제 모든 곳에서 브리지 모드가 기본값입니다.

**버그 수정과 사소한 변경**

- VPNKit: UNIX 도메인 소켓 연결 관련 로깅을 개선했습니다.
- VPNKit: `int` 또는 `bool` 데이터베이스 키의 공백을 자동으로 잘라 냅니다.

### Docker Community Edition 17.07.0-ce-rc2-mac22, 2017년 8월 11일

**업그레이드**

- [Docker 17.07.0-ce-rc2](https://github.com/docker/docker-ce/releases/tag/v17.07.0-ce-rc2)
- Linux Kernel 4.9.41

### Docker Community Edition 17.07.0-ce-rc1-mac21, 2017년 7월 31일

**업그레이드**

- [Docker 17.07.0-ce-rc1](https://github.com/docker/docker-ce/releases/tag/v17.07.0-ce-rc1)
- [Docker compose 1.15.0](https://github.com/docker/compose/releases/tag/1.15.0)
- [Docker Machine 0.12.2](https://github.com/docker/machine/releases/tag/v0.12.2)
- Linux Kernel 4.9.38

**새 기능**

- macOS 시스템 프록시(정의된 경우)를 직접 사용하는 투명 프록시
- 이제 GUI 설정을 `~/Library/Group\ Containers/group.com.docker/settings.json`에 저장합니다. `daemon.json`은 이제 `~/.docker/`에 있는 파일입니다.
- Hyperkit이 사용하는 기본 IP 주소가 네트워크와 충돌하면 이제 변경할 수 있습니다.

**버그 수정과 사소한 변경**

- 데몬 옵션의 유효성 검사를 추가했습니다.
- 진단을 취소할 수 있으며 도움말 정보를 개선했습니다. [docker/for-mac#1134](https://github.com/docker/for-mac/issues/1134), [docker/for-mac#1474](https://github.com/docker/for-mac/issues/1474) 이슈를 해결합니다.
- Docker Cloud의 [저장소](../../docker-hub/repos/index.md)와 [조직](../../accounts/organization/setup/orgs.md) 목록의 페이지 나누기를 지원합니다. [docker/for-mac#1538](https://github.com/docker/for-mac/issues/1538) 이슈를 해결합니다.

### Docker Community Edition 17.06.1-ce-mac20, 2017년 7월 18일

**업그레이드**

- [Docker 17.06.1-ce-rc1](https://github.com/docker/docker-ce/releases/tag/v17.06.1-ce-rc1)
- Linux Kernel 4.9.36
- AUFS 20170703

### Docker Community Edition 17.06.0-ce-mac17, 2017년 6월 28일

**업그레이드**

- [Docker 17.06.0-ce](https://github.com/docker/docker-ce/releases/tag/v17.06.0-ce)

### Docker Community Edition 17.06.0-rc5-ce-mac16, 2017년 6월 21일

**업그레이드**

- [Docker 17.06.0-ce-rc5](https://github.com/docker/docker-ce/releases/tag/v17.06.0-ce-rc5)
- [Docker compose 1.14.0](https://github.com/docker/compose/releases/tag/1.14.0)

### Docker Community Edition 17.06.0-rc4-ce-mac15, 2017년 6월 16일

**업그레이드**

- [Docker 17.06.0-rc4-ce](https://github.com/docker/docker-ce/releases/tag/v17.06.0-ce-rc4)
- [Docker Credential Helpers 0.5.2](https://github.com/docker/docker-credential-helpers/releases/tag/v0.5.2)
- Linux Kernel 4.9.31

### Docker Community Edition 17.06.0-rc2-ce-mac14, 2017년 6월 8일

**업그레이드**

- [Docker 17.06.0-rc2-ce](https://github.com/docker/docker-ce/releases/tag/v17.06.0-ce-rc2)
- [Docker Machine 0.12.0](https://github.com/docker/machine/releases/tag/v0.12.0)
- [Docker compose 1.14.0-rc2](https://github.com/docker/compose/releases/tag/1.14.0-rc2)

### Docker Community Edition 17.06.0-rc1-ce-mac13, 2017년 6월 1일

**업그레이드**

- [Docker 17.06.0-rc1-ce](https://github.com/docker/docker-ce/releases/tag/v17.06.0-ce-rc1)
- [Docker Credential Helpers 0.5.1](https://github.com/docker/docker-credential-helpers/releases/tag/v0.5.1)
- `qcow-tool` v0.10.0(`compact`의 성능 개선: `mirage/ocaml-qcow#94`)
- OS X Yosemite 10.10을 사용 중단으로 표시했습니다.
- Linux Kernel 4.9.30

**새 기능**

- 자격 증명 저장소를 사용하지 않도록 하는 GUI 옵션
- 모든 설정을 잃지 않고 docker 데이터를 초기화하는 GUI 옵션([docker/for-mac#1309](https://github.com/docker/for-mac/issues/1309) 해결)
- 호스트를 가리키는 실험적 DNS 이름 `docker.for.mac.localhost`를 추가했습니다.
- 레지스트리 접근을 인증하기 위한 클라이언트(예: "login") 인증서 지원([docker/for-mac#1320](https://github.com/docker/for-mac/issues/1320) 해결)

**버그 수정과 사소한 변경**

- 애플리케이션을 시작할 때 HTTP(S) 프록시 설정을 다시 동기화합니다.
- localhost로 지정된 시스템 프록시 설정을 올바르게 해석합니다([docker/for-mac#1511](https://github.com/docker/for-mac/issues/1511) 참고).
- Docker for Mac에 포함된 모든 docker 바이너리에 이제 서명이 있습니다.
- 고래 메뉴에 모든 docker cloud 조직과 저장소를 표시합니다([docker/for-mac#1538](https://github.com/docker/for-mac/issues/1538) 해결).
- OSXFS: 읽기와 쓰기 등 자주 사용하는 여러 작업의 지연 시간을 약 25% 개선했습니다.

### Docker Community Edition 17.05.0-ce-mac11, 2017년 5월 12일

**업그레이드**

- CVE-2017-7308에 대한 보안 수정

### Docker Community Edition 17.05.0-ce-mac9, 2017년 5월 9일

**업그레이드**

- [Docker 17.05.0-ce](https://github.com/docker/docker/releases/tag/v17.05.0-ce)
- [Docker Compose 1.13.0](https://github.com/docker/compose/releases/tag/1.13.0)
- [Docker Machine 1.11.0](https://github.com/docker/machine/releases/tag/v0.11.0)

**버그 수정과 사소한 변경**

- 텍스트 테이블 뷰를 선택한 상태에서 창을 다시 열면 GUI가 비정상 종료되던 문제를 수정했습니다([docker/for-mac#1477](https://github.com/docker/for-mac/issues/1477) 해결).
- 기본값으로 초기화하거나 제거할 때 `config.json`과 `osxkeychain` 자격 증명도 제거합니다.
- VirtualBox 제거 요구 사항을 더 자세히 설명합니다([docker/for-mac#1343](https://github.com/docker/for-mac/issues/1343)).
- Docker Cloud에서 비밀번호를 변경했다면 이제 비밀번호를 입력하라는 메시지가 표시됩니다.
- 절전 모드에서 깨어난 뒤 시간 동기화를 요청하여 [docker/for-mac#17](https://github.com/docker/for-mac/issues/17)을 개선했습니다.

### Docker Community Edition 17.05.0-ce-rc1-mac8, 2017년 4월 13일

**업그레이드**

- [Docker 17.05.0-ce-rc1](https://github.com/docker/docker/releases/tag/v17.05.0-ce-rc1)

### Docker Community Edition 17.04.0-ce-mac7, 2017년 4월 6일

**새 기능**

- OSXFS: 엄격한 일관성이 필요하지 않을 때 macOS 마운트의 성능을 개선하는 `cached` 마운트 플래그를 지원합니다.

**업그레이드**

- [Docker 17.04.0-ce](https://github.com/docker/docker/releases/tag/v17.04.0-ce)
- [Docker Compose 1.12.0](https://github.com/docker/compose/releases/tag/1.12.0)
- Linux Kernel 4.9.19

**버그 수정과 사소한 변경**

- VPNKit: DNS 타임아웃 처리를 개선했습니다([docker/for-mac#202](https://github.com/docker/vpnkit/issues/202) 해결).
- VPNKit: 기본적으로 DNSServiceRef API를 사용합니다(새로 설치했거나 공장 초기화를 한 경우에만 활성화됨).
- 애플리케이션이 비정상 종료될 때 공장 기본값으로 초기화하는 버튼을 추가했습니다.
- Toolbox 가져오기 대화 상자의 기본값이 이제 "Skip"입니다.

### Docker Community Edition 17.04.0-ce-rc2-mac6, 2017년 4월 3일

**업그레이드**

- [Docker 17.04.0-ce-rc2](https://github.com/docker/docker/releases/tag/v17.04.0-ce-rc2)
- [Docker Compose 1.12.0-rc2](https://github.com/docker/compose/releases/tag/1.12.0-rc2)
- Linux Kernel 4.9.18

**버그 수정과 사소한 변경**

- Docker 클라이언트 요청이 원시 스트림으로 업그레이드될 때 버퍼링된 데이터가 올바르게 처리됩니다.
- 실험적 기능 처리와 관련된 오류 메시지를 출력에서 제거했습니다.
- 사용자 홈 디렉터리가 외장 드라이브에 있을 때 `vmnetd`가 비정상 종료되지 않습니다.
- 설정 데이터베이스 스키마 처리를 개선했습니다.
- 디스크 트리밍이 예상대로 동작합니다.
- 이제 진단에 더 많은 설정 데이터가 포함됩니다.

### Docker Community Edition 17.03.1-ce-rc1-mac3, 2017년 3월 28일

**업그레이드**

- [Docker 17.03.1-ce-rc1](https://github.com/docker/docker/releases/tag/v17.03.1-ce-rc1)
- [Docker Credential Helpers 0.5.0](https://github.com/docker/docker-credential-helpers/releases/tag/v0.5.0)
- Linux Kernel 4.9.14

**버그 수정과 사소한 변경**

- `fcntl`(`F_FULLFSYNC`) 대신 `fsync`를 사용합니다.
- max-connections를 2000으로 업데이트했습니다([docker/for-mac#1374](https://github.com/docker/for-mac/issues/1374) 및 [docker/for-mac#1132](https://github.com/docker/for-mac/issues/1132)).
- VPNKit: 진단을 위해 NTP 트래픽을 최대 64KiB까지 캡처하고, DNS 처리를 개선했습니다.
- UI: 애플리케이션을 비정상 종료시키던 예외 상황을 수정했습니다.
- QCOW: 다수의 버그를 수정했습니다.
- osxfs: readdir을 버퍼링합니다.

### Docker Community Edition 17.03.0-ce-mac2, 2017년 3월 6일

**핫픽스**

- hyperkit의 비정상 종료를 방지하기 위해 이더넷 MTU를 1500으로 설정했습니다.
- 비공개 이미지에서의 Docker 빌드를 수정했습니다.

**업그레이드**

- [Docker Credential Helpers 0.4.2](https://github.com/docker/docker-credential-helpers/releases/tag/v0.4.2)

### Docker Community Edition 17.03.0-ce-mac1, 2017년 3월 2일

**새 기능**

- 이름을 Docker Community Edition으로 변경했습니다.
- Docker Cloud와의 통합: 로컬 CLI에서 원격 Swarm을 제어하고 저장소를 볼 수 있습니다. 이 기능은 모든 사용자에게 점진적으로 배포될 예정입니다.
- 이제 Docker가 ID를 macOS 키체인에 안전하게 저장합니다.

**업그레이드**

- [Docker 17.03.0-ce](https://github.com/docker/docker/releases/tag/v17.03.0-ce)
- [Docker Compose 1.11.2](https://github.com/docker/compose/releases/tag/1.11.2)
- [Docker Machine 0.10.0](https://github.com/docker/machine/releases/tag/v0.10.0)
- Linux Kernel 4.9.12

**버그 수정과 사소한 변경**

- VPNKit: 레이블을 가리키는 포인터에 대한 포인터가 포함된 DNS 패킷의 언마샬링을 수정했습니다.
- osxfs: 파일이 아닌 대상의 확장 속성을 읽을 때 EPERM을 처리합니다.
- 부팅 인수에 page_poison=1을 추가했습니다.
- 새로운 디스크 플러시 옵션을 추가했습니다.

### Docker Community Edition 17.03.0 RC1 릴리스 노트(2017년 2월 22일 17.03.0-ce-rc1-mac1)

**새 기능**

- Docker Community Edition을 도입했습니다.
- Docker Cloud와의 통합으로 로컬 CLI에서 원격 Swarm을 제어하고 저장소를 볼 수 있습니다. 이 기능은 모든 사용자에게 점진적으로 배포될 예정입니다.
- 이제 Docker가 키체인 접근을 사용하여 ID를 보호합니다.

**업그레이드**

- Docker 17.03.0-ce-rc1
- Linux Kernel 4.9.11

**버그 수정과 사소한 변경**

- VPNKit: 레이블을 가리키는 포인터에 대한 포인터가 포함된 DNS 패킷의 언마샬링을 수정했습니다.
- osxfs: 파일이 아닌 대상의 확장 속성을 읽을 때 EPERM을 처리합니다.
- 부팅 인수에 `page_poison=1`을 추가했습니다.
- 새로운 디스크 플러시 옵션을 추가했습니다.

### Beta 42 릴리스 노트(2017년 2월 9일 1.13.1-beta42)

**업그레이드**

- [Docker 1.13.1](https://github.com/docker/docker/releases/tag/v1.13.1)
- [Docker Compose 1.11.1](https://github.com/docker/compose/releases/tag/1.11.1)

### Beta 41 릴리스 노트(2017년 2월 7일 2017-1.13.1-rc2-beta41)

**업그레이드**

- Docker 1.13.1-rc2
- [Docker Compose 1.11.0-rc1](https://github.com/docker/compose/releases/tag/1.11.0-rc1)
- Linux kernel 4.9.8

**버그 수정과 사소한 개선**

- VPNKit: 캐시에서 보내는 DNS 응답에 Recursion Available 비트를 설정합니다.
- Linux VM 안에서 포트 4222를 사용하지 않습니다.

### Beta 40 릴리스 노트(2017년 1월 31일 1.13.1-rc1-beta40)

**업그레이드**

- [Docker 1.13.1-rc1](https://github.com/docker/docker/releases/tag/v1.13.1-rc1)
- Linux kernel 4.9.6

**새 기능**

- 고급 하위 패널의 링크를 통해 잘못된 `daemon.json`을 초기화할 수 있습니다.
- 실험적 기능에 대한 링크를 추가했습니다.
- 설정 창에서 재시작 버튼을 숨겼습니다.
- 최대 vCPU 수를 64개로 늘렸습니다.

**버그 수정과 사소한 개선**

- VPNKit: 진단이 너무 많은 데이터를 캡처하지 않도록 했습니다.
- VPNKit: 가상 이더넷 링크에서 가끔 발생하던 패킷 손실(잘림)의 원인을 수정했습니다.
- HyperKit: 상태를 덤프할 때 VMCS에서 게스트의 물리 주소와 선형 주소를 덤프합니다.
- HyperKit: 커널이 `panic=1` 인수로 부팅됩니다.

### Beta 39 릴리스 노트(2017년 1월 26일 1.13.0-beta39)

**업그레이드**

- Linux kernel 4.9.5

**새 기능**

- 디스크 이미지를 옮길 때 더 많은 옵션을 제공합니다.
- 파일 공유와 데몬 테이블의 빈 필드를 편집할 수 있습니다.
- DNS 포워더가 오작동하는 서버의 응답을 무시합니다([docker/for-mac#1025](https://github.com/docker/for-mac/issues/1025)).
- DNS 포워더가 모든 쿼리를 병렬로 보내고 결과를 순서대로 처리합니다.
- DNS 포워더가 일반 검색에 영역(zone)이 있는 서버를 포함합니다([docker/for-mac#997](https://github.com/docker/for-mac/issues/997)).
- /etc/hosts의 별칭을 구문 분석합니다([docker/for-mac#983](https://github.com/docker/for-mac/issues/983)).
- 호스트의 /etc/resolver 디렉터리에 나열된 서버를 통해 DNS 요청을 확인할 수 있습니다.

**버그 수정과 사소한 개선**

- 앱에 포커스가 없을 때 업데이트 창이 숨겨지던 버그를 수정했습니다.
- vCPU를 16개로 제한했습니다([docker/for-mac#1144](https://github.com/docker/for-mac/issues/1144)).
- 스왑이 마운트되지 않던 문제를 수정했습니다.
- AUFS xattr 삭제 문제를 수정했습니다([docker/docker#30245](https://github.com/docker/docker/issues/30245)).

### Beta 38 릴리스 노트(2017년 1월 20일 1.13.0-beta38)

**업그레이드**

- [Docker 1.13.0](https://github.com/docker/docker/releases/tag/v1.13.0)
- [Docker Compose 1.10](https://github.com/docker/compose/releases/tag/1.10.0)
- [Docker Machine 0.9.0](https://github.com/docker/machine/releases/tag/v0.9.0)
- [Notary 0.4.3](https://github.com/docker/notary/releases/tag/v0.4.3)
- Linux kernel 4.9.4
- QCOW-tool 0.7.2

**새 기능**

- 이제 Linux 볼륨의 저장 위치를 옮길 수 있습니다.
- 재부팅할 때 디스크 공간을 회수합니다.
- 이제 파일 공유 경로를 편집할 수 있습니다.
- 메모리를 256 MiB 단위로 할당할 수 있습니다.
- 이제 프록시를 완전히 비활성화할 수 있습니다.
- qemu를 사용하여 arm, aarch64, ppc64le 아키텍처를 지원합니다.
- docker 데몬의 고급 구성을 위한 전용 환경설정 창(daemon.json 편집)
- Docker Experimental 모드를 켜고 끌 수 있습니다.
- Split DNS VPN 구성을 더 잘 지원합니다.
- 더 많은 DNS 서버를 사용하고 순서를 지킵니다.

**버그 수정과 사소한 개선**

- docker가 다시 시작되는 동안에는 설정을 편집할 수 없습니다.
- About 상자에서 복사/붙여넣기를 지원합니다.
- 24시간마다 자동 업데이트를 확인합니다.
- Moby에서 커널이 vsyscall=emulate 인수로 부팅되며 CONFIG_LEGACY_VSYSCALL이 NONE으로 설정됩니다.
- 쓰기 부하가 클 때 발생하던 vsock 교착 상태를 수정했습니다.
- 분석을 사용하지 않도록 설정했다면 버그 보고서를 보내기 전에 승인을 요청합니다.
- 검색 도메인이 `DomainName`으로 읽힐 수 있던 버그를 수정했습니다.
- HTTP 프록시 설정을 위한 전용 환경설정 창을 추가했습니다.
- CPU 및 메모리 컴퓨팅 리소스를 위한 전용 환경설정 창을 추가했습니다.
- 개인정보 설정을 일반 환경설정 창으로 옮겼습니다.
- 시작 안내 고래 메뉴를 닫으면 환경설정 창이 사라지던 문제를 수정했습니다.
- HyperKit: 코드 정리와 사소한 수정
- 로깅과 진단을 개선했습니다.
- osxfs: 지연 시간을 개선하기 위해 libev/kqueue로 전환했습니다.
- VPNKit: DNS 처리를 개선했습니다.
- VPNKit: 진단을 개선했습니다.
- VPNKit: 전달된 UDP 데이터그램이 올바른 소스 포트 번호를 갖습니다.
- VPNKit: DNS 응답의 로컬 캐시를 추가했습니다.
- VPNKit: 요청 하나가 실패해도 동시에 실행 중인 다른 요청은 성공할 수 있습니다.
    예를 들어 IPv6가 동작하지 않아도 IPv4 서버는 동작할 수 있습니다.
- VPNKit: 연결 추적이 활성 연결 수를 실제보다 적게 추정할 수 있던
    버그를 수정했습니다.

### Beta 37 릴리스 노트(2017년 1월 16일 1.13.0-rc7-beta37)

**업그레이드**

- Docker 1.13.0-rc7
- Notary 0.4.3
- Linux kernel 4.9.3

### Beta 36 릴리스 노트(2017년 1월 12일 1.13.0-rc6-beta36)

!!! important "Important"

    Docker 1.12의 실험적 "managed plugins" 기능으로 설치한 플러그인은 업그레이드하기 전에 제거해야 합니다.

**업그레이드**

- Docker 1.13.0-rc6
- Docker Compose 1.10-rc2
- Linux Kernel 4.9.2

**버그 수정과 사소한 개선**

- 제거가 더 안정적으로 동작합니다.

### Beta 35 릴리스 노트(2017년 1월 6일 1.13.0-rc5-beta35)

!!! important "Important"

    Docker 1.12의 실험적 "managed plugins" 기능으로 설치한 플러그인은 업그레이드하기 전에 제거해야 합니다.

**업그레이드**

- Docker 1.13.0-rc5
- Docker Compose 1.10-rc1

## 2016년 Edge 릴리스

### Beta 34.1 릴리스 노트(2016년 12월 22일 1.13.0-rc4-beta34.1)

!!! important "Important"

    Docker 1.12의 실험적 "managed plugins" 기능으로 설치한 플러그인은 업그레이드하기 전에 제거해야 합니다.

**핫픽스**

- Toolbox에서 컨테이너를 가져온 뒤 Docker가 시작되지 않던 문제를 수정했습니다.

**업그레이드**

- qcow-tool 0.7.2

### Beta 34 릴리스 노트(2016년 12월 20일 1.13.0-rc4-beta34)

!!! important "Important"

    Docker 1.12의 실험적 "managed plugins" 기능으로 설치한 플러그인은 업그레이드하기 전에 제거해야 합니다.

**새 기능**

- 경로 위치와 Finder 열기의 UI를 변경했습니다.
- 재부팅할 때 트림과 압축을 수행합니다.
- 더 많은 DNS 서버를 사용하고 순서를 지킵니다.

**업그레이드**

- Docker 1.13.0-rc4
- Linux Kernel 4.8.15

**버그 수정과 사소한 개선**

- 새로운 Daemon 아이콘
- About 상자에서 복사/붙여넣기를 지원합니다.
- 고급 데몬 설정에서 json 변경 사항을 확인하는 동작을 수정했습니다.
- 24시간마다 자동 업데이트를 확인합니다.

### Beta 33.1 릴리스 노트(2016년 12월 16일 1.13.0-rc3-beta33.1)

!!! important "Important"

    Docker 1.12의 실험적 "managed plugins" 기능으로 설치한 플러그인은 업그레이드하기 전에 제거해야 합니다.

**핫픽스**

- 때때로 TRIM 때문에 가상 머신이 멈추던 문제를 수정했습니다.

### Beta 33 릴리스 노트(2016년 12월 15일 1.13.0-rc3-beta33)

!!! important "Important"

    Docker 1.12의 실험적 "managed plugins" 기능으로 설치한 플러그인은 업그레이드하기 전에 제거해야 합니다.

**새 기능**

- 이제 파일 공유 경로를 편집할 수 있습니다.
- 메모리를 256 MiB 단위로 할당할 수 있습니다.
- Linux 볼륨의 저장 위치를 옮길 수 있습니다.
- 프록시 설정이 더 명확해졌습니다.
- 프록시를 완전히 비활성화할 수 있습니다.
- 설정을 잃지 않고 데몬 탭을 전환할 수 있습니다.
- Docker가 다시 시작되는 동안에는 설정을 편집할 수 없습니다.

**업그레이드**

- Linux Kernel 4.8.14

**버그 수정과 사소한 개선**

- Moby에서 커널이 `vsyscall=emulate arg`로 부팅되며 `CONFIG_LEGACY_VSYSCALL`이 `NONE`으로 설정됩니다.

### Beta 32 릴리스 노트(2016년 12월 7일 1.13.0-rc3-beta32)

**새 기능**

- qemu를 사용하여 arm, aarch64, ppc64le 아키텍처를 지원합니다.

**업그레이드**

- Docker 1.13.0-rc3
- Docker Machine 0.9.0-rc2
- Linux kernel 4.8.12

**버그 수정과 사소한 개선**

- VPNKit: 진단을 개선했습니다.
- 쓰기 부하가 클 때 발생하던 vsock 교착 상태를 수정했습니다.
- 베타 채널에서는 분석을 사용하지 않도록 설정할 수 없습니다.
- 분석을 사용하지 않도록 설정했다면 버그 보고서를 보내기 전에 승인을 요청합니다.

### Beta 31 릴리스 노트(2016년 12월 1일 1.13.0-rc2-beta31)

**새 기능**

- docker 데몬의 고급 구성을 위한 전용 환경설정 창(daemon.json 편집)을 추가했습니다. [Daemon Advanced(JSON 구성 파일)](../settings-and-maintenance/settings.md#docker-engine)를 참고하세요.

- Docker Experimental 모드를 켜고 끌 수 있습니다. [Daemon Basic(실험적 모드와 레지스트리)](../settings-and-maintenance/settings.md#docker-engine)을 참고하세요.

**업그레이드**

- Docker 1.13.0-rc2
- Docker Compose 1.9.0
- Docker Machine 0.9.0-rc1
- Linux kernel 4.8.10

**버그 수정과 사소한 개선**

- 검색 도메인이 `DomainName`으로 읽힐 수 있던 버그를 수정했습니다.
- VPNKit: 응답의 리소스 레코드 순서를 바꾸지 않습니다.
- VPNKit: 불필요하게 많은 로그의 양을 줄였습니다.
- HTTP 프록시 설정을 위한 전용 환경설정 창을 추가했습니다.
- CPU 및 메모리 컴퓨팅 리소스를 위한 전용 환경설정 창을 추가했습니다.
- 개인정보 설정을 일반 환경설정 창으로 옮겼습니다.
- 레지스트리나 미러를 변경하면 프록시 설정이 지워지던 문제를 수정했습니다.
- 프록시 매개변수를 설정하는 동안 Tab 키로 탭을 순환할 수 있습니다.
- 시작 안내 고래 메뉴를 닫으면 환경설정 창이 사라지던 문제를 수정했습니다.

### Beta 30 릴리스 노트(2016년 11월 10일 1.12.3-beta30)

**새 기능**

- Split DNS VPN 구성을 더 잘 지원합니다.

**업그레이드**

- Docker Compose 1.9.0-rc4
- Linux kernel 4.4.30

**버그 수정과 사소한 변경**

- HyperKit: 코드 정리와 사소한 수정
- VPNKit: DNS 처리를 개선했습니다.
- 로깅과 진단을 개선했습니다.
- osxfs: 지연 시간을 개선하기 위해 `libev/kqueue`로 전환했습니다.

### Beta 29.3 릴리스 노트(2016년 11월 2일 1.12.3-beta29.3)

**업그레이드**

- Docker Compose 1.9.0-rc2
- `osxfs`: 비정상 종료를 일으킬 수 있던 동시 볼륨 마운트 경쟁 상태를 수정했습니다.

### Beta 29.2 릴리스 노트(2016년 10월 27일 1.12.2-beta29.2)

**핫픽스**

- Docker 1.12.3으로 업그레이드했습니다.

### Beta 29.1 릴리스 노트(2016년 10월 26일 1.12.1-beta29.1)

**핫픽스**

- 누락된 `/dev/pty/ptmx`를 수정했습니다.

### Beta 29 릴리스 노트(2016년 10월 25일 1.12.3-rc1-beta29)

**새 기능**

- 이제 Overlay2가 기본 스토리지 드라이버입니다. overlay2를 자동으로 사용하려면 공장 초기화를 해야 합니다. (#5545)

**업그레이드**

- Docker 1.12.3-rc1
- Linux kernel 4.4.27

**버그 수정과 사소한 변경**

- 설정을 변경하는 동안 고래 애니메이션이 일관되지 않던 문제를 수정했습니다.
- 일부 창이 다른 앱 뒤에 숨어 있던 문제를 수정했습니다.
- 컨테이너를 다시 시작해도 시스템 프록시 또는 사용자 지정 프록시 설정이 적용되도록 수정했습니다.
- memlock의 기본 ulimit을 늘렸습니다([docker/for-mac#801](https://github.com/docker/for-mac/issues/801) 해결).
- VM이 올바르게 시작된 뒤에도 Docker 상태가 계속
    노란색/애니메이션으로 표시되던 문제를 수정했습니다.
- osxfs: 읽기 전용 파일이나 모드 0 파일에서 chown이 금지되던 문제를 수정했습니다([docker/for-mac#117](https://github.com/docker/for-mac/issues/117), [docker/for-mac#263](https://github.com/docker/for-mac/issues/263), [docker/for-mac#633](https://github.com/docker/for-mac/issues/633) 해결).

### Beta 28 릴리스 노트(2016년 10월 13일 1.12.2-rc3-beta28)

**업그레이드**

- Docker 1.12.2
- Kernel 4.4.24
- Notary 0.4.2

**버그 수정과 사소한 변경**

- Docker for Mac이 업데이트된 것으로 잘못 보고되던 문제를 수정했습니다.
- osxfs: 일부 읽기가 끝없이 실행되던 경쟁 상태를 수정했습니다.
- 이제 About 상자에 채널을 표시합니다.
- 비정상 종료 보고서를 HockeyApp 대신 Bugsnag로 보냅니다.

### Beta 27 릴리스 노트(2016년 9월 28일 1.12.2-rc1-beta27)

**업그레이드**

- Docker 1.12.2-rc1
- Docker Machine 0.8.2
- Docker compose 1.8.1
- 커널 vsock 드라이버 v7
- Kernel 4.4.21
- AUFS 20160912

**버그 수정과 사소한 변경**

- 일부 창이 포커스를 올바르게 가져오지 못하던 문제를 수정했습니다.
- 채널을 전환할 때 사용자가 컨테이너와 설정을 잃지 않도록 UI를 추가했습니다.
- Toolbox를 가져오기 전에 디스크 용량을 확인합니다.
- `etc/ssl/certs/ca-certificates.crt`의 인증서를 가져옵니다.
- DNS: 호스트에서 소비하는 UDP 소켓 수를 줄였습니다.
- VPNkit: 호스트의 소켓이 고갈되지 않도록 연결 제한 코드를 개선했습니다.
- UDP: 구성된 macOS 커널 한도까지 2035보다 큰 데이터그램을 처리합니다.
- UDP: 전달을 더 견고하게 만들었습니다. 이제 중단하지 않고 패킷을 버린 뒤 계속합니다.
- disk: 데이터베이스와 유사한 워크로드를 위해 "flush" 동작을 구성할 수 있게 했습니다. 이로써 `v1.12.1`의 성능 저하를 우회합니다.

### Beta 26 릴리스 노트(2016년 9월 14일 1.12.1-beta26)

**새 기능**

- macOS 10.12 Sierra 지원을 개선했습니다.

**업그레이드**

- Linux kernel 4.4.20
- AUFS 20160905

**버그 수정과 사소한 변경**

- UI가 `com.docker.vmnetd`와 통신할 때 발생하던 통신 결함을 수정했습니다. [docker/for-mac#90](https://github.com/docker/for-mac/issues/90) 이슈를 해결합니다.

- macOs 10.12용 UI를 수정했습니다.

- 전체 화면 앱 위에 열린 창을 모든 스페이스에서 사용할 수 있습니다.

- 이제 GitHub에 미리 로그인하지 않은 상태에서도 버그를 보고할 수 있습니다.

- 진단 업로드가 실패하면 오류를 제대로 보고합니다.

- `docker-diagnose`가 진단을 캡처한 시각을 표시하고 기록합니다.

- 포트를 `0.0.0.0`과 `127.0.0.1` 이외의 호스트 주소에도 바인딩할 수 있습니다. [docker/for-mac#68](https://github.com/docker/for-mac/issues/68)에서 보고된 문제를 해결합니다.

- 더 이상 `com.docker.vmnetd`에서 컨테이너 폴더를 계산하지 않습니다. [docker/for-mac#47](https://github.com/docker/for-mac/issues/47) 이슈를 해결합니다.

**알려진 문제**

- macOS가 잠자기 모드에서 깨어난 뒤 `Docker.app`이 때때로 CPU를 200% 사용합니다. 이 문제는 조사 중입니다. 임시 해결책은 Docker.app을 다시 시작하는 것입니다.

- `osxfs`로 바인드 마운트한 디렉터리의 성능에 여러 문제가 있습니다. 특히 작은 블록의 쓰기와 큰 디렉터리의 순회가 현재 느립니다. 또한 큰 디렉터리 트리를 반복해서 스캔하는 것처럼 디렉터리 작업을 대량으로 수행하는 컨테이너는 성능이 저하될 수 있습니다.

- 처리되지 않은 일부 오류 조건에서 `inotify` 이벤트 전달이 실패하고 영구적으로 비활성화될 수 있습니다. 임시 해결책은 `Docker.app`을 다시 시작하는 것입니다.

### Beta 25 릴리스 노트(2016년 9월 7일 1.12.1-beta25)

**업그레이드**

- macOS 10.12 Sierra(베타)를 실험적으로 지원합니다.

**버그 수정과 사소한 변경**

- VPNKit이 검색 도메인을 지원합니다.
- 이제 컨테이너 안에서 `/etc/hosts`의 항목을 확인할 수 있습니다.
- osxfs: 스레드 누수를 수정했습니다.

**알려진 문제**

- macOS 10.12 Sierra에서 여러 문제가 보고되어 조사 중입니다. 앱이 실행되지 않거나 새 버전으로 업그레이드할 수 없는 문제가 포함됩니다.

- macOS가 잠자기 모드에서 깨어난 뒤 Docker.app이 때때로 CPU를 200% 사용합니다. 이 문제는 조사 중입니다. 임시 해결책은 Docker.app을 다시 시작하는 것입니다.

- `osxfs`로 바인드 마운트한 디렉터리의 성능에 여러 문제가 있습니다. 특히 작은 블록의 쓰기와 큰 디렉터리의 순회가 현재 느립니다. 또한 큰 디렉터리 트리를 반복해서 스캔하는 것처럼 디렉터리 작업을 대량으로 수행하는 컨테이너는 성능이 저하될 수 있습니다.

- 처리되지 않은 일부 오류 조건에서 `inotify` 이벤트 전달이 실패하고 영구적으로 비활성화될 수 있습니다. 임시 해결책은 Docker.app을 다시 시작하는 것입니다.

### Beta 24 릴리스 노트(2016년 8월 23일 1.12.1-beta24)

**업그레이드**

- Docker 1.12.1
- Docker Machine 0.8.1
- Linux kernel 4.4.19
- AUFS 20160822

**버그 수정과 사소한 변경**

- osxfs: 아직 열려 있는 이전 디렉터리와 이름이 같은 새 디렉터리가 오작동하던 문제를 수정했습니다.

- osxfs: 이제 이름 변경 이벤트가 DELETE 및/또는 MODIFY `inotify` 이벤트를 발생시킵니다(이제 TextEdit으로 저장하는 동작이 제대로 작동합니다).

- slirp: 외부 DNS 서버를 최대 8개까지 지원합니다.

- slirp: UDP NAT가 사용하는 소켓 수를 줄이고, NAT 규칙이 예상보다 일찍 타임아웃될 가능성을 줄였습니다.

- BlueStacks가 설치되어 있으면 앱이 사용자에게 경고합니다(커널 패닉 가능성).

**알려진 문제**

- macOS 10.12 Sierra에서 여러 문제가 보고되어 조사 중입니다. 앱이 실행되지 않거나 새 버전으로 업그레이드할 수 없는 문제가 포함됩니다.

- macOS가 잠자기 모드에서 깨어난 뒤 `Docker.app`이 때때로 CPU를 200% 사용합니다. 이 문제는 조사 중입니다. 임시 해결책은 `Docker.app`을 다시 시작하는 것입니다.

- `osxfs`로 바인드 마운트한 디렉터리의 성능에 여러 문제가 있습니다. 특히 작은 블록의 쓰기와 큰 디렉터리의 순회가 현재 느립니다. 또한 큰 디렉터리 트리를 반복해서 스캔하는 것처럼 디렉터리 작업을 대량으로 수행하는 컨테이너는 성능이 저하될 수 있습니다.

- 처리되지 않은 일부 오류 조건에서 `inotify` 이벤트 전달이 실패하고 영구적으로 비활성화될 수 있습니다. 임시 해결책은 `Docker.app`을 다시 시작하는 것입니다.

### Beta 23 릴리스 노트(2016년 8월 16일 1.12.1-rc1-beta23)

**업그레이드**

- Docker 1.12.1-rc1
- Linux kernel 4.4.17
- AUFS 20160808

**버그 수정과 사소한 변경**

- Moby: 기본 sysfs 설정을 사용하고 투명 대형 페이지(transparent huge pages)를 비활성화했습니다.
- Moby: 컨테이너에서 systemd를 지원하기 위한 cgroup 마운트
- osxfs: `inotify` 실패와 비정상 종료를 일으키던 문제를 수정했습니다.
- osxfs: 디렉터리 fd 누수를 수정했습니다.
- Zsh 자동 완성

**알려진 문제**

- Docker for Mac은 macOS 10.12 Sierra에서 지원되지 않습니다.

- macOS가 잠자기 모드에서 깨어난 뒤 Docker.app이 때때로 CPU를 200% 사용합니다. 이 문제는 조사 중입니다. 임시 해결책은 Docker.app을 다시 시작하는 것입니다.

- `osxfs`로 바인드 마운트한 디렉터리의 성능에 여러 문제가 있습니다. 특히 작은 블록의 쓰기와 큰 디렉터리의 순회가 현재 느립니다. 또한 큰 디렉터리 트리를 반복해서 스캔하는 것처럼 디렉터리 작업을 대량으로 수행하는 컨테이너는 성능이 저하될 수 있습니다.

- 처리되지 않은 일부 오류 조건에서 `inotify` 이벤트 전달이 실패하고 영구적으로 비활성화될 수 있습니다. 임시 해결책은 Docker.app을 다시 시작하는 것입니다.

### Beta 22 릴리스 노트(2016년 8월 11일 1.12.0-beta22)

**업그레이드**

- Linux kernel을 4.4.16으로 업그레이드했습니다.

**버그 수정과 사소한 변경**

- Moby의 fs.file-max를 524288로 늘렸습니다.
- Mac System Configuration 데이터베이스를 사용하여 DNS를 감지합니다.
- dtrace 지원과 잠금 수정을 포함하여 HyperKit을 업데이트했습니다.
- Moby 진단을 수정하고 커널을 업데이트했습니다.
- UI 수정
- osxfs: 소켓 chown을 수정했습니다.

**알려진 문제**

- macOS가 잠자기 모드에서 깨어난 뒤 Docker.app이 때때로 CPU를 200% 사용합니다. 이 문제는 조사 중입니다. 임시 해결책은 Docker.app을 다시 시작하는 것입니다.

- `osxfs`로 바인드 마운트한 디렉터리의 성능에 여러 문제가 있습니다. 특히 작은 블록의 쓰기와 큰 디렉터리의 순회가 현재 느립니다. 또한 큰 디렉터리 트리를 반복해서 스캔하는 것처럼 디렉터리 작업을 대량으로 수행하는 컨테이너는 성능이 저하될 수 있습니다.

- 처리되지 않은 일부 오류 조건에서 `inotify` 이벤트 전달이 실패하고 영구적으로 비활성화될 수 있습니다. 임시 해결책은 Docker.app을 다시 시작하는 것입니다.

### Beta 21.1 릴리스 노트(2016년 8월 3일 1.12.0-beta21.1)

이 버그 수정 릴리스에는 osxfs 개선 사항이 포함되어 있습니다. 수정된 문제는 컨테이너에서 apt-get과 npm의 실패, 누락된 `inotify` 이벤트, 예기치 않은 마운트 해제로 나타났을 수 있습니다.

**핫픽스**

- osxfs: 이름이 변경된 디렉터리의 하위 항목에 접근하지 못하던 문제를 수정했습니다(증상: npm 실패, apt-get 실패).

- osxfs: 일부 ATTRIB 및 CREATE `inotify` 이벤트가 전달되지 않고 다른 `inotify` 이벤트가 중단되던 문제를 수정했습니다.

- osxfs: 마운트된 디렉터리의 상위 디렉터리가 마운트되면 모든 `inotify` 이벤트가 중단되던 문제를 수정했습니다.

- osxfs: 다른 마운트 아래에 마운트된 볼륨이 저절로 마운트 해제되던 문제를 수정했습니다(docker/docker#24503).

### Docker for Mac 1.12.0(2016년 7월 28일 1.12.0-beta21)

**새 기능**

- 이제 Docker for Mac을 **stable**과 **beta** 두 채널에서 사용할 수 있습니다. 새 기능과 버그 수정은 베타 채널 사용자에게 자동 업데이트로 먼저 제공됩니다. 안정 채널의 업데이트는 훨씬 드물며 Docker Engine의 주 릴리스 및 부 릴리스와 맞추어 이루어집니다. 충분히 테스트되어 프로덕션에 사용할 준비가 된 기능만 안정 채널 릴리스에 추가됩니다. 두 채널의 다운로드와 자세한 내용은 [설치 안내서](../setup/install/mac-install.md)를 참고하세요.

**업그레이드**

- Docker 1.12.0(실험적 기능 포함)
- Docker Machine 0.8.0
- Docker Compose 1.8.0

**버그 수정과 사소한 변경**

- 관리자가 아닌 사용자도 업데이트 확인, 자동 업데이트, 진단을 실행할 수 있습니다.
- osxfs: 가끔 잘못된 짧은 읽기(short read)를 일으키던 문제를 수정했습니다.
- osxfs: 가끔 EIO 오류를 일으키던 문제를 수정했습니다.
- osxfs: `inotify` 생성 이벤트가 실패하던 문제를 수정했습니다.
- osxfs: Moby의 `fs.inotify.max_user_watches` 한도를 524288로 늘렸습니다.
- UI에 볼륨 공유 문서로 연결되는 링크를 표시합니다.
- 오래된 VirtualBox 버전으로 실행할 때 더 명확한 오류 메시지를 표시합니다.
- qemu-img의 소스 링크를 추가했습니다.

**알려진 문제**

- macOS가 잠자기 모드에서 깨어난 뒤 Docker.app이 때때로 CPU를 200% 사용합니다. 이 문제는 조사 중입니다. 임시 해결책은 Docker.app을 다시 시작하는 것입니다.

- `osxfs`로 바인드 마운트한 디렉터리의 성능에 여러 문제가 있습니다. 특히 작은 블록의 쓰기와 큰 디렉터리의 순회가 현재 느립니다. 또한 큰 디렉터리 트리를 반복해서 스캔하는 것처럼 디렉터리 작업을 대량으로 수행하는 컨테이너는 성능이 저하될 수 있습니다.

- 처리되지 않은 일부 오류 조건에서 `inotify` 이벤트 전달이 실패하고 영구적으로 비활성화될 수 있습니다. 임시 해결책은 Docker.app을 다시 시작하는 것입니다.

### Beta 20 릴리스 노트(2016년 7월 19일 1.12.0-rc4-beta20)

**버그 수정과 사소한 변경**

- `docker.sock` 권한 문제를 수정했습니다.
- 설정 패널이 열릴 때 업데이트를 확인하지 않습니다.
- 더 이상 필요 없는 DNS 임시 해결책을 제거했습니다.
- 더 많은 상황에서 보조 DNS 서버를 사용합니다.
- 리소스가 고갈되지 않도록 동시 포트 포워딩 수를 제한합니다.
- 손상 문제를 피하기 위해 데이터베이스를 "베어" git 저장소로 저장합니다.

**알려진 문제**

- macOS가 잠자기 모드에서 깨어난 뒤 `Docker.app`이 때때로 CPU를 200% 사용합니다. 이 문제는 조사 중입니다. 임시 해결책은 Docker for Mac(`Docker.app`)을 다시 시작하는 것입니다.

### Beta 19 릴리스 노트(2016년 7월 14일 1.12.0-rc4-beta19)

**새 기능**

- 설정에 개인정보 탭을 추가했습니다.
- UI에서 HTTP 프록시 재정의를 정의할 수 있습니다.

**업그레이드**

- Docker 1.12.0 RC4
- Docker Compose 1.8.0 RC2
- Docker Machine 0.8.0 RC2
- Linux kernel 4.4.15

**버그 수정과 사소한 변경**

- 파일 시스템 공유 권한은 UI에서만 구성할 수 있습니다(moby에 더 이상 `/Mac`이 없음).
- `com.docker.osx.xhyve.hyperkit`: 최대 fd 수를 10240으로 늘렸습니다.
- Moby의 syslog 기능을 개선했습니다.
- 파일 공유 탭을 개선했습니다.
- `com.docker.slirp`: UDP 응답이 잘릴 때 필요한 DNS TCP 폴백 수정을 포함했습니다.
- `docker build/events/logs/stats...`를 Ctrl-C로 중단해도 누수가 발생하지 않습니다.

### Beta 18.1 릴리스 노트(2016년 7월 7일 1.12.0-rc3-beta18.1)

!!! note "Note"

    Docker 1.12.0 RC3 릴리스에는 RC2와 하위 호환되지 않는 변경이 있습니다. 컨테이너를 다시 생성하거나 업데이트하면 해결할 수 있습니다.

**핫픽스**

- "Hijack is incompatible with use of CloseNotifier" 오류가 발생하던 문제를 수정했습니다. 빌드 중 `Ctrl-C`에 대한 이전 수정을 되돌립니다.

**새 기능**

- 새로운 호스트/컨테이너 파일 공유 UI
- `/Mac` 바인드 마운트 접두사는 사용 중단되었으며 곧 제거됩니다.

**업그레이드**

- Docker 1.12.0 RC3

**버그 수정과 사소한 변경**

- VPNKit: 네트워크 연결 수가 늘어날 때의 확장성을 개선했습니다.
- docker API 프록시가 상태 확인(health check)과 같은 일부 1.12 기능을 처리하지 못하던 문제가 있었습니다.

### Beta 18 릴리스 노트(2016년 7월 6일 1.12.0-rc3-beta18)

**새 기능**

- 새로운 호스트/컨테이너 파일 공유 UI
- `/Mac` 바인드 마운트 접두사는 사용 중단되었으며 곧 제거됩니다.

**업그레이드**

- Docker 1.12.0 RC3

**버그 수정과 사소한 변경**

- VPNKit: 네트워크 연결 수가 늘어날 때의 확장성을 개선했습니다.
- Ctrl-C로 `docker build`를 중단하면 실제로 빌드가 중지됩니다.
- docker API 프록시가 상태 확인(health check)과 같은 일부 1.12 기능을 처리하지 못하던 문제가 있었습니다.

### Beta 17 릴리스 노트(2016년 6월 29일 1.12.0-rc2-beta17)

**업그레이드**

- Linux kernel 4.4.14, AUFS 20160627

**버그 수정과 사소한 변경**

- 문서를 [/desktop/mac/](../index.md)으로 옮겼습니다.
- 관리자가 아닌 사용자도 앱을 처음 실행할 수 있습니다(관리자 자격 증명 사용).
- Preferences에서 필요할 때 관리자가 아닌 사용자에게 관리자 비밀번호를 요청합니다.
- 다운로드 링크와 문서 링크를 수정했습니다.
- 진단 패널의 "failure: No error" 메시지를 수정했습니다.
- 네트워킹 진단과 서비스 포트 오프너의 로그를 개선했습니다.

### Beta 16 릴리스 노트(2016년 6월 17일 1.12.0-rc2-beta16)

**업그레이드**

- Docker 1.12.0 RC2
- docker-compose 1.8.0 RC1
- docker-machine 0.8.0 RC1
- notary 0.3
- Alpine 3.4

**버그 수정과 사소한 변경**

- VPNKit: 포트가 사용 중일 때의 오류 메시지가 퇴보했던 것을 수정했습니다.
- `NSInternalInconsistencyException`으로 UI가 비정상 종료되던 문제를 수정했습니다. / 누수를 수정했습니다.
- HyperKit API: 오류 보고를 개선했습니다.
- osxfs: fd 접근/해제 경쟁 상태 때문에 산발적으로 발생하던 EBADF를 수정했습니다(#3683).

### Beta 15 릴리스 노트(2016년 6월 10일 1.11.2-beta15)

**새 기능**

- 이제 Preferences에서 레지스트리 미러와 안전하지 않은 레지스트리를 구성할 수 있습니다.
- 이제 Preferences에서 가상 머신을 다시 시작할 수 있습니다.
- Preferences에서 `sysctl.conf`를 편집할 수 있습니다.

**업그레이드**

- Docker 1.11.2
- Linux 4.4.12, `aufs` 20160530

**버그 수정과 사소한 변경**

- Moby VM의 시간 유지를 개선했습니다.
- VPNKit의 동시 TCP/UDP 연결 수를 늘렸습니다.
- Hyperkit: `vsock` 안정성을 개선했습니다.
- 사용자가 관리자일 때 비정상 종료되던 문제를 수정했습니다.

### Beta 14 릴리스 노트(2016년 6월 2일 1.11.1-beta14)

**새 기능**

- 진단을 실행하고 로그를 Docker에 업로드할 수 있는 새로운 설정 메뉴 항목 **Diagnose & Feedback**을 제공합니다.

**알려진 문제**

- macOS 10.10에서 macOS가 잠자기 모드에서 깨어난 뒤 `Docker.app`이 때때로 CPU를 200% 사용합니다. 이 문제는 조사 중입니다. 임시 해결책은 `Docker.app`을 다시 시작하는 것입니다.

**버그 수정과 사소한 변경**

- `osxfs`: 이제 `statfs`를 지원합니다.
- **Preferences**: 도구 모음 아이콘을 업데이트했습니다.
- 기본 DNS 서버가 실패하면 보조 DNS 서버로 폴백합니다.
- 메뉴에 문서 링크를 추가했습니다.

### Beta 13.1 릴리스 노트(2016년 5월 28일 1.11.1-beta13.1)

**핫픽스**

- `osxfs`:

    - 노드 테이블 불변 조건을 손상시키는 경쟁 상태 때문에 산발적으로 발생하던 EBADF 오류와 End_of_file 비정상 종료를 수정했습니다.
    - 다른 디렉터리로 옮긴 파일의 형제 항목에 접근한 뒤 노드 테이블 불변 조건 위반 때문에 비정상 종료되던 문제를 수정했습니다.

- 네트워크가 변경될 때 프록시 설정이 적용되어 docker 데몬이 너무 자주 다시 시작되던 문제를 수정했습니다.
- docker 데몬을 다시 시작할 때 로그 파일 크기가 두 배가 되던 문제를 수정했습니다.

### Beta 13 릴리스 노트(2016년 5월 25일 1.11.1-beta13)

**새 기능**

- `osxfs`: 10ms dcache를 활성화하여 docker/machine에 대한 `go list ./...` 테스트에서 속도가 3배 빨라졌습니다. 파일 시스템 경로 확인이 많은 워크로드(동적 언어와 빌드 시스템에서 흔함)에서는 경로 확인이 경로 깊이에 비례하는 선형 시간이 아니라 분할 상환 상수 시간에 수행되므로 2~10배의 속도 향상이 흔하게 나타납니다.

- 같은 컴퓨터에서 여러 사용자를 지원합니다. `vmnetd`가 설치되어 있으면 관리자가 아닌 사용자도 앱을 사용할 수 있습니다. 현재는 한 번에 한 사용자만 로그인할 수 있습니다.

- docker 데몬에서 시스템 HTTP/HTTPS 프록시 사용을 기본적으로 지원합니다.

**알려진 문제**

- macOS가 잠자기 모드에서 깨어난 뒤 Docker.app이 때때로 CPU를 200% 사용합니다. 이 문제는 조사 중입니다. 임시 해결책은 Docker.app을 다시 시작하는 것입니다.

**버그 수정과 사소한 변경**

- `osxfs`:

    - 이제 노드의 `atime`과 `mtime` 설정을 지원합니다.
    - 디렉터리 이름을 변경한 뒤 ENOENT, ENOTEMPTY 및 기타 잘못된 오류가 발생하던 Beta 12의 심각한 회귀를 수정했습니다. 이 문제는 `npm install` 실패와 기타 디렉터리 순회 문제로 나타났습니다.
    - 임시 파일의 ENOENT 오류를 수정했습니다.
    - `perl -i`를 실행할 때처럼 파일을 제자리에서 편집할 때 파일이 잘리던 오류를 수정했습니다.

- 잠자기 후의 시간 동기화를 개선했습니다.

### Beta 12 릴리스(2016년 5월 17일 1.11.1-beta12)

**업그레이드**

- osxfs용 FUSE 7.23

**알려진 문제**

- macOS가 잠자기 모드에서 깨어난 뒤 Docker.app이 때때로 CPU를 200% 사용합니다. 이 문제는 조사 중입니다. 임시 해결책은 Docker.app을 다시 시작하는 것입니다.

**버그 수정과 사소한 변경**

- UI 개선
- osxfs에서 `mkdir`이 EBUSY를 반환하지만 디렉터리는 생성되던 문제를 수정했습니다.

### Beta 11 릴리스(2016년 5월 10일 1.11.1-beta11)

**새 기능**

이제 `osxfs` 파일 시스템이 소유권 변경을 확장 속성에 유지합니다.

**업그레이드**

- docker-compose 1.7.1([변경 로그](https://github.com/docker/compose/releases/tag/1.7.1) 참고)
- Linux kernel 4.4.9

**버그 수정과 사소한 변경**

- 업데이트에 성공하면 데스크톱 알림을 표시합니다.
- 설치 과정 중에 "update available" 팝업을 표시하지 않습니다.
- 권한이 필요한 포트를 반복해서 바인딩하던 문제를 수정했습니다.
- `osxfs`: stat이 보고하는 블록 수를 수정했습니다.
- Moby(백엔드) 수정:

    - `vsock`이 반만 닫히던 문제를 수정했습니다.
    - NFS 지원을 추가했습니다.
    - 호스트 이름이 이제 Docker가 아니라 Moby입니다.
    - 디스크 포맷 스크립트를 수정했습니다.
    - Linux kernel을 4.4.9로 업그레이드했습니다.

### Beta 10 릴리스(2016년 5월 3일 1.11.0-beta10)

**새 기능**

- 이제 토큰 유효성 검사를 실제 SSL 터널(HTTPS)을 통해 수행합니다. (이로써 바이러스 백신 애플리케이션과 관련된 문제가 해결될 것입니다.)

**업그레이드**

- Docker 1.11.1

**버그 수정과 사소한 변경**

- UCP가 이제 다시 시작됩니다.
- HyperKit에 디버깅 심볼을 포함했습니다.
- vsock 안정성을 개선했습니다.
- **Preferences** 패널의 결함을 해결했습니다.
- “고래 메뉴”에 영향을 주던 문제를 수정했습니다.
- 제거 과정을 수정했습니다.
- HyperKit vcpu 상태 머신을 개선했습니다. 일시 중단/재개가 개선될 수 있습니다.

### Beta 9 릴리스(2016년 4월 26일 1.11.0-beta9)

**새 기능**

- 새로운 Preferences 창 - 이제 메모리와 vCPU를 조정할 수 있습니다.
- 이제 포트 포워딩에 기본적으로 `localhost`를 사용합니다. `docker.local`은 Beta 9부터 더 이상 동작하지 않습니다.

**알려진 문제**

- macOS가 잠자기 모드에서 깨어난 뒤 Docker.app이 때때로 CPU를 200% 사용합니다. 이 문제는 조사 중입니다. 임시 해결책은 Docker.app을 다시 시작하는 것입니다.

**버그 수정과 사소한 변경**

- 루프백 장치 이름 지정을 수정했습니다.
- docker 소켓 다운로드와 osxfs 순차 쓰기를 20% 개선했습니다.
- `com.docker.osxfs`

    - 순차 읽기 처리량을 최대 20% 개선했습니다.
    - `readdir` 성능을 최대 6배 개선했습니다.
    - 모든 치명적 예외를 로그에 기록합니다.

- UDP와 TCP를 통한 DNS 전달이 더 안정적입니다.
- UDP 포트를 vsock을 통해 프록시할 수 있습니다.
- 포트를 재사용할 때 발생하던 EADDRINUSE(errno 526으로 나타남)를 수정했습니다.
- 단편화하지 말라는 요청을 받았으나 이를 보장할 수 없을 때 ICMP를 보냅니다.
- IP 소켓 옵션이 있는 UDP 데이터그램의 구문 분석을 수정했습니다.
- 비정상적으로 큰 이더넷 프레임을 버립니다.
- HyperKit 로깅을 개선했습니다.
- 가상 머신의 시작 및 중지 이벤트를 기록합니다.

### Beta 8 릴리스(2016년 4월 20일 1.11.0-beta8)

**새 기능**

- 네트워킹 모드를 기본적으로 VPN 호환 모드로 전환했으며, 이 변경의 일환으로 전반적인 사용 환경을 개선했습니다.

* `docker.local`이 이제 VPN 호환 모드에서 동작합니다.
* 두 네트워킹 모드 모두에서 Mac에 포트를 노출할 수 있습니다.
* 권한이 필요한 포트의 포트 포워딩이 이제 두 네트워킹 모드 모두에서 동작합니다.
* 외부 DNS 서버로 가는 트래픽이 VPN 모드에서 더 이상 버려지지 않습니다.

- 이제 `osxfs`가 전송에 `AF_VSOCK`을 사용하여 대규모 순차 읽기/쓰기 워크로드에서 속도가 약 1.8배 빨라지지만 지연 시간은 약 1.3배 늘어납니다. `osxfs` 성능 엔지니어링 작업은 계속됩니다.

**알려진 문제**

- macOS가 잠자기 모드에서 깨어난 뒤 Docker.app이 때때로 CPU를 200% 사용합니다. 이 문제는 조사 중입니다. 임시 해결책은 `Docker.app`을 다시 시작하는 것입니다.

**버그 수정과 사소한 변경**

- 이제 대부분의 로그에 파일 시스템 직접 로깅 대신 Apple System Log를 사용합니다.
- `docker_proxy` 수정
- HyperKit 업스트림 패치를 병합했습니다.
- `nat` 네트워크 모드의 오류 보고를 개선했습니다.
- 이제 `osxfs`의 `transfused` 클라이언트가 `AF_VSOCK`을 통해 로그를 기록합니다.
- 제어된 종료 중에 프로세스가 끝나면 발생하던 `com.docker.osx.HyperKit.linux` 슈퍼바이저 교착 상태를 수정했습니다.
- VPN 모드에서 잘못된 형식의 DNS 쿼리 때문에 일부 이름을 확인하지 못하던 버그를 수정했습니다.

### Beta 7 릴리스(2016년 4월 12일 1.11.0-beta7)

**새 기능**

- Beta 7 릴리스에 맞추어 문서를 업데이트했습니다.
- docker 소켓 전송에 AF_VSOCK을 사용합니다.

**업그레이드**

- docker 1.11.0-rc5
- docker-machine 0.7.0-rc3
- docker-compose 1.7.0rc2

**알려진 문제**

- macOS가 잠자기 모드에서 깨어난 뒤 Docker.app이 때때로 CPU를 200% 사용합니다. 이 문제는 조사 중입니다. 임시 해결책은 Docker.app을 다시 시작하는 것입니다.

- VPN 모드를 활성화했다가 비활성화한 뒤 다시 활성화하면 `docker ps`가 90초 동안 멈춥니다.

**버그 수정과 사소한 변경**

- 로깅 개선
- 프로세스 관리를 개선했습니다.

### Beta 6 릴리스(2016년 4월 5일 1.11.0-beta6)

**새 기능**

- Beta 6 릴리스에 맞추어 문서를 업데이트했습니다.
- 사용자 인터페이스에 제거 옵션을 추가했습니다.

**업그레이드**

- docker 1.11.0-rc5
- docker-machine 0.7.0-rc3
- docker-compose 1.7.0rc2

**알려진 문제**

- macOS가 잠자기 모드에서 깨어난 뒤 `Docker.app`이 때때로 CPU를 200% 사용합니다. 이 문제는 조사 중입니다. 임시 해결책은 `Docker.app`을 다시 시작하는 것입니다.

- VPN 모드를 활성화했다가 비활성화한 뒤 다시 활성화하면 `docker ps`가 90초 동안 멈춥니다.

**버그 수정과 사소한 변경**

- 같은 디렉터리를 여러 번 바인드 마운트하면 osxfs에서 inotify가 중단되던 문제를 수정했습니다.
- 모드 0 파일에 대한 osxfs `setattr`을 수정했습니다(`sed` 실패).
- `readdir` 중에 osxfs가 모든 작업을 차단하던 문제를 수정했습니다.
- osxfs가 오류를 잘못 처리하여 파일 시스템과 VM이 비정상 종료되던 문제를 수정했습니다.
- 오래된 `lofs`/`9p` 지원을 제거했습니다.
- `pinata diagnose`가 업로드하는 로그에 더 많은 디버깅 정보를 추가했습니다.
- 가상 머신 내부의 진단을 개선했습니다.
- 이제 경로에 VBoxManage가 없어도 VirtualBox 버전 확인이 동작합니다.
- 이제 VPN 모드가 NAT 모드와 같은 IP 범위를 사용합니다.
- 이제 토큰을 포트 443에서 검증합니다.
- 오래된 제거 스크립트를 제거했습니다.
- 기본 ulimit을 늘렸습니다.
- VPN 모드에서 `-p`와 `-P`를 사용한 포트 포워딩이 동작합니다.
- `com.docker.db`의 메모리 누수를 수정했습니다.
- 재부팅할 때 `Docker.app`이 시작되지 않을 수 있던, 시작 시 Docker와
    네트워킹 사이의 경쟁 상태를 수정했습니다.

### Beta 5 릴리스(2016년 3월 29일 1.10.3-beta5)

**새 기능**

- Beta 5 릴리스에 맞추어 문서를 업데이트했습니다!

**알려진 문제**

- 시작할 때 docker와 네트워킹 사이에 경쟁 상태가 있어 재부팅 시 Docker.app이 시작되지 않을 수 있습니다. 임시 해결책은 애플리케이션을 수동으로 다시 시작하는 것입니다.

- macOS가 잠자기 모드에서 깨어난 뒤 Docker.app이 때때로 CPU를 200% 사용합니다. 이 문제는 조사 중입니다. 임시 해결책은 Docker.app을 다시 시작하는 것입니다.

- VPN 모드에서는 `-p` 옵션을 명시적으로 `-p <host port>:<container port>` 형식으로 지정해야 합니다. `-p <port>`와 `-P`는 아직 동작하지 않습니다.

**버그 수정과 사소한 변경**

- DMG 배경 이미지를 업데이트했습니다.
- Preferences에 올바른 VM 메모리를 표시합니다.
- 피드백이 이메일이 아니라 포럼을 엽니다.
- RAM 용량 오류 메시지를 수정했습니다.
- CPU 오류 대화 상자의 문구를 수정했습니다.
- Preferences에서 상태를 제거했습니다.
- 호환되지 않는 VirtualBox 버전을 확인합니다.

### Beta 4 릴리스(2016년 3월 22일 1.10.3-beta4)

**새 기능과 업그레이드**

- 파일 시스템/공유: `inotify` 이벤트를 지원하여 Mac의 파일 시스템 이벤트가 Linux 컨테이너 안의 파일 시스템 동작을 일으킵니다.

- Docker for Mac 설치의 일부로 Docker Machine을 `/usr/local`에 설치합니다.

- 처음 사용하는 사용자가 시작하는 데 도움을 주는 애니메이션 팝오버 창을 추가했습니다.

- About 상자에 Beta 아이콘을 추가했습니다.

**알려진 문제**

- 시작할 때 Docker와 네트워킹 사이에 경쟁 상태가 있어 재부팅 시 `Docker.app`이 시작되지 않을 수 있습니다. 임시 해결책은 애플리케이션을 수동으로 다시 시작하는 것입니다.

- macOS가 잠자기 모드에서 깨어난 뒤 `Docker.app`이 때때로 CPU를 200% 사용합니다. 이 문제는 조사 중입니다. 임시 해결책은 `Docker.app`을 다시 시작하는 것입니다.

- VPN/Hostnet: VPN 모드에서는 `-p` 옵션을 명시적으로 `-p <host port>:<container port>` 형식으로 지정해야 합니다. `-p <port>`와 `-P`는 아직 동작하지 않습니다.

**버그 수정과 사소한 변경**

- Hostnet/VPN 모드: "Recursion Available" 플래그를 프록시하여 Moby DNS 리졸버의 실패를 수정했습니다.

- `docker ps`가 `docker.local` 대신 IP 주소를 표시합니다.

- macOS Yosemite 버전 10.10 지원을 다시 활성화했습니다.

- 바이너리를 10.11이 아니라 10.10용으로 빌드하도록 했습니다.

- 시작할 때 발생하던 “알림 센터” 관련 비정상 종료를 수정했습니다.

- 시작할 때 발생하던 워치독 비정상 종료를 수정했습니다.

### Beta 3 릴리스(2016년 3월 15일 1.10.3-beta3)

**새 기능과 업그레이드**

- osxfs의 파일 공유 쓰기 속도를 개선했습니다.

- 사용자 공간 네트워킹: `bridged` 모드의 이름을 `nat` 모드로 변경했습니다.

- 새로 설치하면 Docker가 기본적으로 디버그 모드로 실행됩니다.

- Docker Engine: 1.10.3으로 업그레이드했습니다.

**버그 수정과 사소한 변경**

- GUI: 자동 업데이트가 다시 새 버전을 자동으로 확인합니다.

- 파일 시스템

    - 소켓에 대한 osxfs chmod를 수정했습니다.
    - O_NOFOLLOW를 사용하는 `open`에서 발생하던 osxfs EINVAL을 수정했습니다.

- 하이퍼바이저 안정성을 수정하고 업스트림 저장소와 다시 동기화했습니다.

- Hostnet/VPN 모드

    - Preferences(GUI)에서 VPN 모드를 가져오고 설정하는 동작을 수정했습니다.
    - `nat` 모드의 오류에 대해 더 자세한 로깅을 추가했습니다.
    - `nat` 모드에서 `docker ps/inspect/port`에 올바른 포워딩 세부 정보를 표시합니다.

- 토큰 입력 필드에서 줄바꿈을 무시합니다.

- 피드백 메일의 제목 필드에 앱 버전이 포함됩니다.

- 오픈 소스 라이선스를 명확히 했습니다.

- 비정상 종료 보고와 오류 처리

    - HockeyApp 비정상 종료 보고를 수정했습니다.
    - 치명적인 GUI 오류가 발생하면 이제 다시 앱이 올바르게 종료됩니다.
    - JSON을 디코딩할 때 EOF에서 발생하던 프록시 패닉을 수정했습니다.
    - `hostnet` 모드에서 `nat` 모드로 전환할 때 오래 지연되거나 비정상 종료되던 문제를 수정했습니다.

- 로깅

    - 진단 업로드에 Moby 로그를 포함합니다.
    - 시작할 때 로그에 앱 버전을 포함합니다.

### Beta 2 릴리스(2016년 3월 8일 1.10.2-beta2)

**새 기능과 업그레이드**

- GUI

    - Preferences에 VPN 모드/`hostnet`을 추가했습니다.
    - Preferences에 VM 디스크 이미지의 Time Machine 백업을 비활성화하는 옵션을 추가했습니다.

- 실험적 Preferences를 위한 `pinata` 구성 도구를 추가했습니다.

- 파일 시스템: 게스트 간 FIFO 및 소켓 파일 지원을 추가했습니다.

- Notary를 버전 0.2로 업그레이드했습니다.

**버그 수정과 사소한 변경**

- cp 중에 데이터가 손상되던 버그를 수정했습니다(sendfile/splice 사용).
- About 상자에 올바른 버전 문자열이 표시되도록 수정했습니다.

- Hostnet/VPN 모드

    - 안정성 수정과 테스트
    - 네트워크를 변경할 때 발생하던 DNS 문제를 수정했습니다.

- Moby와 관련된 Docker 시작 코드를 정리했습니다.

- 링크와 의존성에 관한 여러 문제를 수정했습니다.

- 로깅을 여러 가지로 개선했습니다.

### Beta 1 릴리스(2016년 3월 1일 1.10.2-b1)

- GUI

    - 관리자 권한이 필요한 이유를 설명하는 대화 상자를 추가했습니다.
    - 종료 창을 제거했습니다.
    - 머신 마이그레이션을 개선했습니다.
    - 문서 웹 페이지를 여는 “Help” 옵션을 메뉴에 추가했습니다.
    - 라이선스 계약을 추가했습니다.
    - MixPanel 지원을 추가했습니다.

- HockeyApp 비정상 종료 보고를 추가했습니다.
- 작업 관리자의 시그널 처리를 개선했습니다.
- 로깅에 마이크로초 정밀도의 ISO 타임스탬프를 사용합니다.
- 로깅 형식을 정리했습니다.

- 패키징

    - /usr/local이 없으면 생성합니다.
    - docker-uninstall을 개선했습니다.
    - 더 이상 사용하지 않는 docker-select를 제거했습니다.

- 하이퍼바이저

    - PID 파일을 추가했습니다.
    - 네트워킹 안정성을 개선했습니다.

- Hostnet

    - 포트 포워딩 문제를 수정했습니다.
    - 안정성 수정
    - 호스트 이름 설정을 수정했습니다.

- `usr/local` 심볼릭 링크의 권한을 수정했습니다.
