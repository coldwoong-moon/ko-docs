<!-- 원문: https://docs.docker.com/desktop/release-notes/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Desktop 릴리스 노트

이 페이지에는 Docker Desktop 릴리스의 새 기능, 개선 사항, 알려진 문제, 버그 수정에 관한 정보가 있습니다.

릴리스는 품질 관리를 위해 점진적으로 배포됩니다. 최신 버전을 아직 사용할 수 없다면 조금 기다려 주세요. 업데이트는 보통 릴리스 날짜로부터 일주일 안에 제공됩니다.

최신 릴리스보다 6개월 넘게 오래된 Docker Desktop 버전은 다운로드할 수 없습니다. 이전 릴리스 노트는 [문서 저장소](https://github.com/docker/docs/tree/main/content/manuals/desktop/previous-versions)에서 볼 수 있습니다.

더 많은 자주 묻는 질문은 [FAQ](troubleshoot-and-support/faqs/releases.md)를 참고하세요.

## 4.103.0

*2026-12-15*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/249122/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/249122/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/249122/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/249122/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/249122/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/249122/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/249122/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/249122/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/249122/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/249122/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/249122/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/249122/checksums.txt))

### 새 기능 {#41030-new}

- Docker Desktop의 모습이 새로워졌습니다. 새로 단장한 인터페이스가 더 깔끔하고 현대적인 개발 경험을 제공합니다.

### 업데이트 {#41030-updates}

- Docker Offload `v0.8.10`
- Docker Agent `v1.170.0`
- Docker Model Runner `v1.2.11`
- [Credential helpers v0.9.14](https://github.com/docker/docker-credential-helpers/releases/tag/v0.9.14)
- [Docker Engine v29.10.2](../engine/release-notes/29.md#29102)

### 버그 수정과 개선 {#41030-bug-fixes-and-enhancements}

#### 모든 플랫폼 {#41030-for-all-platforms}

- 관리자가 Admin Console에서 잠근 프록시 설정이 **Settings**에서 편집 가능한 것으로 잘못 표시되던 문제를 수정했습니다.
- 지원 양식 링크가 사용 중단된 `hub.docker.com` URL 대신 `app.docker.com/support/desktop`으로 사용자를 리디렉션하도록 수정했습니다.
- Docker Model Runner에서 Diffusers 추론 백엔드를 제거했습니다.
- Claude Code의 샌드박스가 사용하는 bubblewrap 같은 샌드박싱 도구가 Enhanced Container Isolation이 활성화된 컨테이너 안에서 `/proc`를 마운트하지 못하던 문제를 수정했습니다.
- Docker Offload 클라우드 샌드박스가 실패했을 때 CPU 사용량이 높아지고 배터리가 빨리 소모되던 문제를 수정했습니다.

#### Mac {#41030-for-mac}

- 같은 특권 포트(`1024` 미만)를 여러 루프백 IP에 게시하면 **address already in use** 오류로 실패하던 버그를 수정했습니다. [docker/desktop-feedback#817](https://github.com/docker/desktop-feedback/issues/817)을 해결합니다.

#### Windows {#41030-for-windows}

- Windows 설치 프로그램이 압축을 풀 때 사용하는 메모리를 줄였습니다. 이 메모리 사용 때문에 메모리가 제한된 배포 환경에서 자동 설치가 종료 코드 2로 실패할 수 있었습니다.
- Windows의 **WSL is unresponsive** 대화 상자를 수정하여 언제 **Restart**를 선택해야 하는지, `wsl --shutdown`을 어떻게 사용하는지를 포함한 더 명확한 복구 안내를 제공합니다.
- EXE 설치 프로그램에 **Share anonymous installer usage data** 옵션과 `--disable-analytics` 명령줄 플래그를 추가했습니다. 앱에서 분석이 비활성화되어 있으면 앱 내 업데이트도 이 플래그를 전달합니다.

### 보안

- Enhanced Container Isolation이 활성화된 상태에서 `/dev` 아래의 민감한 VM 장치 노드를 권한 없는 컨테이너 프로세스도 모두 접근할 수 있던 [CVE-2026-152995](https://www.cve.org/cverecord?id=CVE-2026-152995)를 수정했습니다.

## 4.102.0

*2026-12-07*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/247973/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/247973/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/247973/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/247973/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/247973/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/247973/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/247973/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/247973/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/247973/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/247973/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/247973/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/247973/checksums.txt))

### 업데이트 {#41020-updates}

- Docker Offload `v0.7.88`
- Docker Agent `v1.167.0`
- Docker Hardened Images CLI (`dhictl`) `v1.0.0`
- Docker pass `v0.4.0`
- Docker Desktop Build `v0.41.0`
- [NVIDIA Container Toolkit `v1.20.2`](https://github.com/NVIDIA/nvidia-container-toolkit/releases/tag/v1.20.2)
- Docker Model Runner `v1.2.10`
- 최신 보안 수정 사항을 반영하도록 다음 Kubernetes 이미지를 업데이트했습니다. 새 태그는 아래와 같습니다.

    - `docker/desktop-cloud-provider-kind:v0.9.1`

### 버그 수정과 개선 {#41020-bug-fixes-and-enhancements}

#### 모든 플랫폼 {#41020-for-all-platforms}

- Gordon에서 메시지에 첨부한 이미지를 전체 크기로 볼 수 없던 문제를 수정했습니다.
- `docker swarm init`이 이제 Docker Desktop의 내부 네트워크와 겹치는 기본 주소 풀을 거부합니다.
- Docker Model Runner의 `llama.cpp` 런타임 플래그 `--mmap`, `--no-mmap`, `--mlock`, `--direct-io`, `--no-direct-io`를 `--load-mode`로 대체했습니다.
- 빌드 시간 차트와 캐시 차트에서 단계 분류가 누락되거나 잘못되던 문제를 수정했습니다.
- Docker Desktop을 4.98.0으로 업그레이드한 뒤 백엔드 로그가 없던 문제를 수정했습니다.

#### Windows {#41020-for-windows}

- 제거한 뒤에도 고정된 Docker Desktop 바로 가기가 작업 표시줄에 남아 있던 문제를 수정했습니다.
- WSL이 I/O 장치 오류로 가상 머신을 만들지 못할 때 표시되는 오류를 개선했습니다.

## 4.101.0

*2026-11-30*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/247714/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/247714/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/247714/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/247714/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/247714/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/247714/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/247714/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/247714/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/247714/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/247714/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/247714/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/247714/checksums.txt))

### 새 기능 {#41010-new}

- [Docker VMM](features/vmm/index.md)이 이제 정식 출시(GA)되었습니다.
- v1beta4 구성 형식을 사용하는 v1.37 이상 클러스터에 대한 Kubernetes `kind` 지원을 추가했습니다.

### 업데이트 {#41010-updates}

- Docker Offload `v0.7.76`
- Docker Agent `v1.162.0`
- [Docker Compose v5.8.1](https://github.com/docker/compose/releases/tag/v5.8.1)
- [Docker Engine v29.10.1](../engine/release-notes/29.md#29101)
- [Docker Buildx v0.39.0](https://github.com/docker/buildx/releases/tag/v0.39.0)
- [runc v1.5.3](https://github.com/opencontainers/runc/releases/tag/v1.5.3)
- [Credential helpers v0.9.13](https://github.com/docker/docker-credential-helpers/releases/tag/v0.9.13) 

### 버그 수정과 개선 {#41010-bug-fixes-and-enhancements}

#### 모든 플랫폼 {#41010-for-all-platforms}

- Docker Desktop 4.100으로 업데이트하면 설치 환경이 containerd 이미지 저장소로 전환되어 컨테이너와 이미지가 숨겨지던 버그를 수정했습니다.
- Fast로 다시 전환한 뒤에도 Gordon이 계속 Deep 모델을 사용하던 문제를 수정했습니다. [docker/desktop-feedback#812](https://github.com/docker/desktop-feedback/issues/812)를 해결합니다.
- 사용 가능한 확장 업데이트가 없을 때 My extensions 탭에 표시되던 오해를 부르는 "0" 배지를 제거했습니다. [docker/desktop-feedback#818](https://github.com/docker/desktop-feedback/issues/818)을 해결합니다.
- Docker Desktop이 하루 넘게 실행된 뒤 "too far apart with stepSize of 1 second" 오류와 함께 대시보드가 비정상 종료되던 문제를 수정했습니다. [docker/desktop-feedback#386](https://github.com/docker/desktop-feedback/issues/386)을 해결합니다.
- 이미지 풀이 완료되거나 실패했을 때 **Images** 보기가 비정상 종료되던 문제를 수정했습니다.
- 로그아웃한 상태에서 Docker Offload가 활성화되어 있으면 Docker Desktop이 백그라운드 네트워크 연결을 과도하게 사용하다가 결국 비정상 종료될 수 있던 문제를 수정했습니다.
- WAF나 프록시 뒤에서 토큰 갱신이 실패하면 Docker Desktop이 사용자를 로그아웃시킬 수 있던 문제를 수정했습니다.
- VM의 커널 로그 리더가 멈추면 `/initd services`가 CPU 코어 하나를 전부 사용하던 문제를 수정했습니다. [docker/desktop-feedback#502](https://github.com/docker/desktop-feedback/issues/502)를 해결합니다.
- Docker Desktop을 다시 시작한 뒤 기존 `kind` 클러스터가 올라오지 못하게 하던 Enhanced Container Isolation(ECI)의 버그를 수정했습니다.
- 대화가 너무 크거나 요청이 실패했을 때 Gordon AI 채팅이 AI 제공업체 이름이나 일반적인 오류를 노출하는 대신 명확하고 이해하기 쉬운 오류 메시지를 표시하도록 수정했습니다.
- 지나치게 긴 하위 프로세스 로그 줄 때문에 로그 전달이 중단되고 하위 프로세스 출력이 막힐 수 있던 로깅 문제를 수정했습니다. [docker/desktop-feedback#869](https://github.com/docker/desktop-feedback/issues/869)를 해결합니다.

#### Mac {#41010-for-mac}

- 분석이 비활성화되어 있는데도 Docker Desktop이 오래된 오류를 보고할 수 있던 예외적인 경우를 수정했습니다. [docker/for-mac#7768](https://github.com/docker/for-mac/issues/7768)을 해결합니다.
- AppleScript 종료 명령이 Docker Desktop이 아닌 Docker VMM 헬퍼로 전달되던 문제를 수정했습니다.
- 디스크 이미지 위치를 HFS+ 볼륨에서 다른 곳으로 옮길 때 "inappropriate ioctl for device" 오류로 실패하던 문제를 수정했습니다. [docker/desktop-feedback#195](https://github.com/docker/desktop-feedback/issues/195)를 해결합니다.

#### Windows {#41010-for-windows}

- Windows 시스템에 `ELECTRON_DISABLE_SANDBOX`가 설정되어 있을 때 대시보드가 비정상 종료되던 문제를 수정했습니다. [docker/desktop-feedback#851](https://github.com/docker/desktop-feedback/issues/851)을 해결합니다.
- Virtual Machine Platform Windows 기능이 활성화되어 있지 않을 때 Microsoft Store 설치가 실패하던 문제를 수정했습니다.
- 설치 중에 `docker-users` 그룹이 추가된 뒤 Docker Desktop이 로그아웃했다가 다시 로그인하라고 요청하는 대신 사용자가 그 그룹에 속해 있지 않다고 보고하던 문제를 수정했습니다.
- Docker Desktop이 모든 WSL 배포판이 공유하는 WSL 2 커널에서 사전 메모리 압축(proactive memory compaction)과 워터마크 부스팅을 더 이상 비활성화하지 않습니다. 이전에는 다른 배포판에서 호스트에서 게스트로의 연결과 Windows 상호 운용이 실패할 수 있었습니다. [docker/desktop-feedback#809](https://github.com/docker/desktop-feedback/issues/809)를 해결합니다.
- WSL 2 백엔드와 NVIDIA GPU를 사용하는 Windows에 `nvidia.com/gpu` CDI 장치를 추가하여 `docker run --device nvidia.com/gpu=all`과 CDI 기반 도구가 GPU를 사용할 수 있습니다.

#### Linux {#41010-for-linux}

- 권한 없는 사용자 네임스페이스가 비활성화된 Linux 시스템에서 Docker Desktop UI가 시작되지 못하고 비정상 종료되던 문제를 수정했습니다.

### 보안 {#41010-security}

- [CVE-2026-133304](https://www.cve.org/cverecord?id=CVE-2026-133304)를 수정했습니다. Docker Desktop이 이제 `192.168.0.0/16`처럼 서브넷이 내부 네트워크와 겹치는 새 네트워크와, 내부 네트워크 안의 고정 주소가 지정된 새 컨테이너를 거부합니다.

## 4.100.1

*2026-11-23*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/247138/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/247138/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/247138/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/247138/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/247138/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/247138/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/247138/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/247138/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/247138/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/247138/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/247138/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/247138/checksums.txt))

### 버그 수정과 개선 {#41001-bug-fixes-and-enhancements}

#### 모든 플랫폼 {#41001-for-all-platforms}

- 추가 리브랜딩 업데이트를 적용했습니다.

### 알려진 문제

- Docker Desktop 4.100.0 또는 4.100.1로 업데이트하면 컨테이너와 이미지가 숨겨집니다. 업데이트할 때 containerd 이미지 저장소를 설정한 적이 없는 설치 환경이 이 저장소로 전환되며, 기존 컨테이너와 이미지는 삭제되지 않고 숨겨집니다. 이 문제는 버전 [4.101](#41010)에서 수정되었습니다.

또는 임시 해결책으로 **Settings** > **General**로 이동하여 **Use containerd for pulling and storing images**를 선택 해제하고 **Apply**를 선택하세요. 그러면 이미지가 복원됩니다. containerd 이미지 저장소가 활성화된 동안 풀하거나 빌드한 이미지는 이 설정을 다시 켤 때까지 숨겨집니다.

## 4.100.0

*2026-11-19*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/246961/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/246961/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/246961/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/246961/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/246961/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/246961/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/246961/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/246961/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/246961/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/246961/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/246961/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/246961/checksums.txt))

### 새 기능 {#41000-new}

- Docker Desktop의 모습이 새로워졌습니다. 업데이트된 Moby 로고는 Docker의 새 브랜드의 일부로, Docker가 나아가는 방향을 보여 줍니다. 오늘날 믿고 쓰는 바로 그 컨테이너에, AI 에이전트에게 실제 업무를 믿고 맡기는 데 필요한 격리와 거버넌스를 더하는 것입니다. 전체 이야기는 [새로운 Docker를 만나 보세요: 신뢰를 바탕으로 실행되도록 만들었습니다](http://docker.com/blog/docker-new-brand-moby-run-on-trust)에서 읽어 보세요.

### 업데이트 {#41000-updates}

- Docker Offload `v0.7.47`
- Docker Hardened Images (`dhictl`) `v0.0.12`
- Docker Agent `v1.156.2`
- [Docker Compose v5.7.1](https://github.com/docker/compose/releases/tag/v5.7.1)

### 버그 수정과 개선 {#41000-bug-fixes-and-enhancements}

#### 모든 플랫폼 {#41000-for-all-platforms}

- Docker Desktop을 다시 시작하면 kind 클러스터를 실행하는 ECI 사용자가 Kubernetes 상태를 잃을 수 있던 문제를 수정했습니다.
- 업데이트를 이미 다운로드했는데도 다시 시작한 뒤 Docker Desktop이 이를 다시 다운로드하던 문제를 수정했습니다.
- 호스트 포트 `65535`를 게시할 때 Docker Desktop이 멈추고 메모리 사용량이 몇 GB까지 늘어나던 문제를 수정했습니다. [docker/desktop-feedback#164](https://github.com/docker/desktop-feedback/issues/164)를 해결합니다.
- 로그인 강제(`allowedOrgs`)를 사용하는 설치 환경에서 사용자가 로그인한 상태를 유지하는데도 다시 시작한 뒤 사용량 분석 보고가 중단될 수 있던 문제를 수정했습니다.
- 프로필에 서버가 많을 때 MCP Toolkit의 **Profiles** 탭이 "stdout maxBuffer length exceeded" 오류와 함께 로드되지 않던 문제를 수정했습니다. [docker/desktop-feedback#681](https://github.com/docker/desktop-feedback/issues/681)을 해결합니다.
- 요청 본문이 청크로 나뉜 `docker build` API 요청이 keep-alive 연결에서 멈추던 문제를 수정했습니다. [docker/desktop-feedback#805](https://github.com/docker/desktop-feedback/issues/805)를 해결합니다.
- VM의 전원이 꺼진 뒤 Docker VMM 프로세스가 종료되지 않으면 Docker Desktop이 중지 중 상태에서 멈추던 문제를 수정했습니다.
- 바인드 마운트에서 파일을 만든 디스크립터에 대한 파일 잠금, 소유권 변경, 파일 변경 알림이 무시되던 문제를 수정했습니다. [desktop-feedback/issues/765를 해결합니다](https://github.com/docker/desktop-feedback/issues/765).
- Docker Desktop을 다시 시작한 뒤 기존 `kind` 클러스터가 올라오지 못하게 하던 Enhanced Container Isolation(ECI)의 버그를 수정했습니다.

#### Mac {#41000-for-mac}

- Apple Virtualization 엔진에서 **Allow privileged port forwarding to external machines**가 무시되던 문제를 수정했습니다. 모든 인터페이스에 게시된 특권 포트(`1024` 미만)는 이제 이 설정을 활성화하지 않는 한 로컬 머신에서만 접근할 수 있습니다.

#### Windows {#41000-for-windows}

- Hyper-V 설치를 업데이트하면 WSL 기능이 활성화되던 문제를 수정했습니다.
- WSL2 엔진이 기본으로 단일 배포판(monodistro) 모드를 사용하도록 업데이트했습니다. 성능 개선을 위해 기존의 이중 배포판 구성은 다음에 시작할 때 자동으로 마이그레이션됩니다.
- meta.db 손상을 막기 위해 새 Docker VMM 설치에 VHDX를 대체하는 희소 raw 디스크 형식(`DockerDesktop.raw`)을 추가했습니다. 기존 설치는 영향을 받지 않습니다.
- "WSL not installed" 오류에 **Restart** 옵션을 추가하여, WSL을 설치한 뒤 먼저 종료하지 않고도 Docker Desktop을 시작할 수 있습니다.
- [desktop-feedback/issues/820](https://github.com/docker/desktop-feedback/issues/820)을 수정했습니다.

#### Linux {#41000-for-linux}

- AppArmor 사용자 공간 도구가 설치되어 있지만 커널 LSM이 활성화되지 않은 시스템(예: CI 컨테이너나 `apparmor=0`으로 부팅한 시스템)에서 `.deb` 패키지 설치가 실패하던 문제를 수정했습니다.

## 4.99.0

*2026-11-09*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/245822/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/245822/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/245822/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/245822/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/245822/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/245822/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/245822/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/245822/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/245822/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/245822/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/245822/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/245822/checksums.txt))

### 업데이트

- Docker Offload `v0.7.36`
- Docker Hardened Images (`dhictl`) `v0.0.10`
- [Docker Agent v1.153.0](https://github.com/docker/docker-agent/releases/tag/v1.153.0)
- Docker Scout CLI `v1.28.0`
- Docker MCP CLI `v0.44.3`
- [Docker Compose v5.7.0](https://github.com/docker/compose/releases/tag/v5.7.0)
- [Docker Engine v29.9.3](../engine/release-notes/29.md#2993)

### 버그 수정과 개선

#### 모든 플랫폼

- 업스트림 프록시를 거치는 컨테이너의 일반 HTTP 요청이 다시 시작할 때까지 요청마다 소켓을 하나씩 열린 채로 남기던 시스템 프록시의 소켓 누수를 수정했습니다.
- Docker Desktop이 NFS 또는 SMB 기반 볼륨의 크기를 계산하느라 네트워크 트래픽과 CPU 사용이 계속 발생하던 문제를 수정했습니다. [docker/desktop-feedback#800](https://github.com/docker/desktop-feedback/issues/800)을 해결합니다.
- Docker Desktop이 정리 핸들러를 실행하지 못한 채 비정상적으로 종료되어 리소스 누수나 상태 손상을 일으킬 수 있던 문제를 수정했습니다.
- **Show all ports**를 클릭하면 Containers 목록에서 포트가 잘리던 문제를 수정했습니다. 이제 팝오버에 모든 포트가 나열됩니다. [docker/desktop-feedback#794](https://github.com/docker/desktop-feedback/issues/794)를 해결합니다.
- Docker VMM에서 새 연결이 한꺼번에 몰릴 때 게시된 포트의 연결이 재설정되던 문제를 수정했습니다.

#### Mac

- Docker Desktop이 종료되면서 설치 프로그램까지 종료시켜 업데이트가 **Unable to install** 오류로 실패할 수 있던 문제를 수정했습니다.

#### Windows

- Windows 업데이트가 Docker Desktop을 갑자기 중지하여 엔진 데이터베이스가 손상될 수 있던 문제를 수정했습니다.
- WSL 통합을 사용하는 동안 WSL 배포판 안에서 `docker desktop` 명령을 실행하려고 할 때 발생할 수 있던 오류를 수정했습니다.
- containerd 이미지 저장소를 사용할 때 Windows 컨테이너에 대한 BuildKit 지원을 추가했습니다.
- 느린 머신에서 데이터 디스크가 나타나는 데 1초의 몇 분의 1보다 오래 걸리면 WSL 2 엔진 시작이 실패하던 문제를 수정했습니다.
- WSL 2가 이미 작동하는 머신에서 Windows의 사용자별 설치와 업데이트가 "Virtual Machine Platform" 오류로 실패하던 문제를 수정했습니다.
- 오류 대화 상자를 **Close** 버튼으로 닫은 뒤 Docker Desktop이 멈추던 문제를 수정했습니다. **Continue now**를 제공하는 오류 대화 상자를 닫으면 Docker Desktop을 종료하지 않고 계속 진행합니다.
- 컨테이너가 중지되는 데 30초보다 오래 걸리면 로그인할 때 Windows 컨테이너가 **Starting windows containers: An error has occurred.** 오류와 함께 시작되지 못하던 문제를 수정했습니다.
- Docker Desktop이 실행되는 동안 WSL 2 배포판이 systemd-resolved DNS 캐시를 30초마다 비우던 문제를 수정했습니다. [docker/desktop-feedback#761](https://github.com/docker/desktop-feedback/issues/761)을 해결합니다.
- 업데이트가 실패했을 때 Windows 설치 프로그램 실행기가 종료 코드만 표시하는 대신 구체적인 오류 이유(예: **Disk full**)를 보고하도록 수정했습니다.

## 4.98.0

*2026-11-03*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/245422/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/245422/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/245422/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/245422/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/245422/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/245422/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/245422/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/245422/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/245422/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/245422/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/245422/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/245422/checksums.txt))

### 업데이트

- Docker Offload `v0.7.35`
- 최신 보안 수정 사항을 반영하도록 다음 Kubernetes 이미지를 업데이트했습니다. 새 태그는 아래와 같습니다.

    - `docker/desktop-storage-provisioner:v5.0`
    - `docker/desktop-vpnkit-controller:v5.0`
    - `docker/desktop-containerd-registry-mirror:v0.0.5`
    - `docker/desktop-cloud-provider-kind:v0.8.0`

### 버그 수정과 개선

#### 모든 플랫폼

- 로컬 DNS가 인증 엔드포인트를 확인할 수 없는 프록시 전용 네트워크에서 Docker Hub 모델 풀이 실패하던 문제를 수정했습니다.
- Docker Engine이 시작된 뒤에도 Docker Desktop이 **Starting** 페이지에 머물던 문제를 수정했습니다. [docker/desktop-feedback#685](https://github.com/docker/desktop-feedback/issues/685)를 해결합니다.
- VM 시작 대기 시간을 120초로 제한하여 느리거나 중지된 VM에서의 `diagnose gather`를 수정했습니다.
- 오류 대화 상자의 응답성을 개선했습니다.
- 복사에 5분보다 오래 걸리면 디스크 이미지를 다른 볼륨으로 옮기는 작업이 실패하던 문제를 수정했습니다.
- 엔진이 중지될 때마다 처리되지 않은 **Request aborted** 오류가 발생하던 문제를 수정했습니다.

#### Mac

- `com.docker.vmnetd` 특권 헬퍼를 제거했습니다. 이전 버전이 설치한 헬퍼는 자동으로 제거되며, 명령줄 설치 프로그램의 `install vmnetd` 옵션은 없어졌습니다.

#### Windows

- **Clean up data** 대화 상자에 Docker VMM을 추가했습니다.
- 최신 WSL 버전(3.0.x)을 실행하는 사용자가 일반적인 오류 메시지 대신 정확하고 실행 가능한 복구 안내를 받도록 WSL 오류 코드 파싱을 수정했습니다.
- Windows ARM64에서 Docker VMM 백엔드 옵션이 설정에 설명과 함께 비활성화된 상태로 올바르게 표시되고, 설치나 업그레이드 중에 자동으로 WSL 2로 폴백하도록 수정했습니다.
- 엔진이 시작될 때 `desktop-linux` Docker 컨텍스트 파일에서 간헐적으로 발생하던 **Being used by another process** 오류를 수정했습니다.
- 디렉터리 이름의 앞부분만 공유되거나 허용된 디렉터리의 이름과 같아도(예: `C:\foo`에 대한 `C:\foobar`) 파일 공유가 그 디렉터리를 공유된 것으로, 또는 Settings Management에서 허용된 것으로 취급하던 문제를 수정했습니다. 허용된 파일 공유 항목은 이제 전체 디렉터리 이름과만 일치합니다.
- Docker Desktop 터미널에서 시작한 프로세스가 터미널을 닫은 뒤에도 계속 실행될 수 있던 문제를 수정했습니다.
- Docker VMM이 엔진일 때 WSL 2 배포판에서 `docker`와 `docker compose`를 실행하는 기능을 지원합니다. `/mnt/c`와 같은 Windows 드라이브에 있는 파일의 바인드 마운트도 포함됩니다.
- WSL이 제거된 상태에서 Docker VMM이 업데이트할 때 WSL 기능을 다시 활성화하고 **Press any key to install WSL** 프롬프트를 표시하던 문제를 수정했습니다. [docker/desktop-feedback#775](https://github.com/docker/desktop-feedback/issues/775)를 해결합니다.

#### Linux

- Linux의 Settings에 가상 머신 관리자 옵션으로 Docker VMM을 추가했습니다.

### 보안

- Linux 커널의 IPv4 TCP 처리에 있던 해제 후 사용(use-after-free) 취약점인 [CVE-2026-98432](https://www.cve.org/cverecord?id=CVE-2026-98432)를 수정했습니다.
- WSL 2 백엔드의 컨테이너가 AF_VSOCK 제한을 우회할 수 있던 [CVE-2026-112917](https://www.cve.org/cverecord?id=CVE-2026-112917)을 수정했습니다. WSL 3.0.3 이상이 필요합니다.

## 4.97.0

*2026-10-26*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/244584/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/244584/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/244584/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/244584/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/244584/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/244584/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/244584/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/244584/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/244584/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/244584/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/244584/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/244584/checksums.txt))

### 버그 수정과 개선

#### 모든 플랫폼

- 로그인 강제가 활성화된 상태에서 로그아웃할 때 발생하던 불필요한 Resource Saver 오류를 수정했습니다.
- 백엔드가 응답하지 않을 때 진단 정보 수집이 느리던 문제를 수정하여 최악의 경우 대기 시간을 몇 분에서 약 3초로 줄였습니다.
- 컨테이너 exec 터미널의 안정성 문제를 수정했습니다. 컨테이너를 닫아도 더 이상 불필요한 오류 보고가 발생하지 않으며, 터미널 크기 조정이 이제 시작할 때 올바르게 작동합니다.
- Docker Desktop이 Resource Saver 모드로 들어간 뒤 Docker API 응답의 Date 헤더가 잘못되던 문제를 수정했습니다.
- `se://` 시크릿 참조를 포함한 환경 변수를 설정하는 `-e`/`--env` 플래그를 `docker pass run`에 추가했습니다.
- 값 입력 프롬프트에서 Ctrl-C를 누르면 `docker pass set`이 "context canceled"를 출력하던 문제를 수정했습니다.
- **Images**, **Containers**, **Volumes** 목록을 검색할 때의 응답성을 개선했습니다.
- 구성 파일이 더 이상 없는 Compose 프로젝트의 파일을 볼 때 처리되지 않은 오류가 발생하던 문제를 수정했습니다.

#### Mac

- `~/.config/fish` 디렉터리가 없는 fish 사용자의 경우 Docker Desktop 명령을 PATH에 추가하지 못하던 문제를 수정했습니다.
- 특권 포트(1-1024)를 LAN의 다른 머신에 노출할 수 있게 하는 설정을 추가했습니다.

#### Windows

- Windows 설치 프로그램에 Docker VMM(베타) 백엔드 옵션을 추가했습니다.
- Windows에서 WSL 버전 확인이 느리면 WSL을 업데이트하라고 요청하던 문제를 수정했습니다.
- Docker VMM에서 호스트의 새 바인드 마운트 디렉터리를 공유하려면 Docker Desktop을 다시 시작해야 하던 문제를 수정했습니다.
- WSL 설치 프로그램 오류(예: `Wsl/CallMsi/`)가 디스크 관련 실패로 잘못 식별되던 문제를 수정하여, 오해를 부르는 'disk file has been deleted' 복구 메시지가 표시되지 않게 했습니다.
- 디스크가 가득 찬 뒤, 또는 Windows에서 백엔드의 콘솔 호스트 프로세스가 종료된 뒤 Docker Desktop이 응답하지 않고 `docker` 명령이 멈추며 Quit이 작동하지 않던 문제를 수정했습니다. [docker/desktop-feedback#429](https://github.com/docker/desktop-feedback/issues/429)와 [docker/desktop-feedback#699](https://github.com/docker/desktop-feedback/issues/699)를 해결합니다.
- `--backend=docker-vmm`을 `--user` 플래그 또는 Microsoft Store 설치와 함께 사용하면 설치 프로그램이 이를 거부하던 문제를 수정했습니다.
- 공장 초기화가 데이터를 삭제하기 전에 Docker 엔진을 중지하고, 정리 실패를 오류 대화 상자로 표시하고, 사용자 지정 data-root 디렉터리를 정리하도록 수정했습니다.
- `callback.sock`에서 "Path contains symlink" 오류가 발생하며 Windows 컨테이너가 시작되지 못하던 문제를 수정했습니다.
- 설치 프로그램이 `C:\ProgramData\DockerDesktop` 아래에 권한이 전혀 없는 파일을 남겨 진단 도구와 이후 설치에서 이 파일을 읽을 수 없게 될 수 있던 버그를 수정했습니다.
- 디스크 이미지 위치를 이전에 옮겨 나온 폴더로 다시 옮길 수 없던 버그를 수정했습니다. [docker/desktop-feedback#565](https://github.com/docker/desktop-feedback/issues/565)를 해결합니다.
- 업데이트가 실패하면 일부러 삭제한 시작 메뉴 및 바탕 화면 바로 가기가 다시 생길 수 있던 버그를 수정했습니다.
- `.EXE` 설치 프로그램을 사용한 대화형 설치가 이제 기본으로 사용자별 설치 모드를 선택합니다.

### 보안

- Docker Desktop이 서드 파티 API 키와 OAuth 액세스 토큰을 로컬 애플리케이션 로그와 진단 번들에 평문으로 기록할 수 있던 [CVE-2026-114409](https://www.cve.org/cverecord?id=CVE-2026-114409)를 해결했습니다. 이 릴리스는 기존 호스트 로그와 크래시 덤프도 정리합니다. 이 OAuth 토큰은 Docker 계정 토큰이 아닙니다. Docker Desktop 4.96.x 이하에서 진단 번들을 생성하거나 공유했거나 Docker Desktop 로그의 사본을 다른 곳에 보관했다면, 이를 삭제하거나 민감한 정보를 제거하세요.
- 컨테이너가 TUN 또는 `AF_PACKET`을 통해 잘못된 IPv4 체크섬 메타데이터를 악용하여 VM의 네트워크 스택을 손상시킬 수 있던 커널 취약점 [CVE-2026-99999](https://www.cve.org/cverecord?id=CVE-2026-99999)를 해결했습니다.

## 4.96.3

*2026-10-22*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/244472/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/244472/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/244472/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/244472/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/244472/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/244472/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/244472/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/244472/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/244472/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/244472/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/244472/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/244472/checksums.txt))

### 업데이트

- Docker Init `v1.4.1`
- Docker Offload `v0.7.19`
- Docker Model Runner `v1.2.9`
- Docker Debug `v0.49.0`
- Docker MCP `v0.44.2`
- `kubectl` `v1.36.1`

### 보안

- [eMudhra 중간 CA 침해](https://emudhra.we-have-a-problem.com/)로 침해된 CA가 발급한 인증서에 대한 신뢰를 제거했습니다. 네트워크에 접근할 수 있는 공격자는 이러한 인증서를 사용하여 Docker CLI와 데몬 같은 브라우저가 아닌 클라이언트의 TLS 연결을 가로챌 수 있었습니다.

## 4.96.2

*2026-10-22*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/244353/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/244353/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/244353/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/244353/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/244353/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/244353/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/244353/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/244353/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/244353/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/244353/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/244353/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/244353/checksums.txt))

### 업데이트

- [Docker Compose v5.6.1](https://github.com/docker/compose/releases/tag/v5.6.1)
- Docker Offload `v0.7.6`
- [Docker Agent v1.152.0](https://github.com/docker/docker-agent/releases/tag/v1.152.0)
- [Docker Hardened Images CLI (`dhictl`) v0.0.9](https://github.com/docker-hardened-images/dhictl/releases/tag/v0.0.9)
- Docker Desktop Build `v0.39.1`
- [Docker Scout CLI v1.27.0](https://github.com/docker/scout-cli/releases/tag/v1.27.0)
- Docker pass `v0.3.2`

### 보안

- [eMudhra 중간 CA 침해](https://emudhra.we-have-a-problem.com/)로 침해된 CA가 발급한 인증서에 대한 신뢰를 제거했습니다. 네트워크에 접근할 수 있는 공격자는 이러한 인증서를 사용하여 Docker CLI와 데몬 같은 브라우저가 아닌 클라이언트의 TLS 연결을 가로챌 수 있었습니다.

!!! important "Important"

    이 수정은 개별 Docker Desktop 구성 요소가 업데이트됨에 따라 나누어 배포되고 있습니다. 나머지 구성 요소는 이후 패치 릴리스에서 다룰 예정입니다. 각 패치 릴리스가 제공되는 대로 바로 업데이트하는 것을 권장합니다.

## 4.96.1

*2026-10-21*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/244132/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/244132/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/244132/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/244132/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/244132/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/244132/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/244132/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/244132/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/244132/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/244132/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/244132/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/244132/checksums.txt))

### 업데이트

- [Docker Engine 29.9.2](https://github.com/docker/docker/releases/tag/29.9.2)
- [Docker Buildx v0.38.1](https://github.com/docker/buildx/releases/tag/v0.38.1)
- [Credential helpers v0.9.12](https://github.com/docker/docker-credential-helpers/releases/tag/v0.9.12)
- Docker Offload `v0.7.16`

### 보안

- [eMudhra 중간 CA 침해](https://emudhra.we-have-a-problem.com/)로 침해된 CA가 발급한 인증서에 대한 신뢰를 제거했습니다. 네트워크에 접근할 수 있는 공격자는 이러한 인증서를 사용하여 Docker CLI와 데몬 같은 브라우저가 아닌 클라이언트의 TLS 연결을 가로챌 수 있었습니다.

!!! important "Important"

    이 수정은 개별 Docker Desktop 구성 요소가 업데이트됨에 따라 나누어 배포되고 있습니다. 나머지 구성 요소는 이후 패치 릴리스에서 다룰 예정입니다. 각 패치 릴리스가 제공되는 대로 바로 업데이트하는 것을 권장합니다.

## 4.96.0

*2026-10-19*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/243774/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/243774/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/243774/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/243774/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/243774/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/243774/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/243774/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/243774/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/243774/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/243774/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/243774/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/243774/checksums.txt))

### 업데이트

- [Credential helpers v0.9.10](https://github.com/docker/docker-credential-helpers/releases/tag/v0.9.10)
- [containerd v2.4.2](https://github.com/containerd/containerd/releases/tag/v2.4.2)
- Docker Desktop Build `v0.39.0`
- Docker Offload `v0.7.4`
- `docker pass` v0.3.0
- [Docker Engine v29.9.1](../engine/release-notes/29.md#2991)
- [Docker Buildx v0.38.0](https://github.com/docker/buildx/releases/tag/v0.38.0)
- [Docker Agent v1.149.0](https://github.com/docker/docker-agent/releases/tag/v1.149.0)

### 버그 수정과 개선

#### 모든 플랫폼

- 메모리가 부족한 시스템에서 오류 대화 상자가 예기치 않게 닫힐 수 있던 문제를 수정했습니다.
- Docker Desktop의 내부 DHCP 응답이 호스트의 물리 네트워크로 전송되던 문제를 수정했습니다.
- 로컬 이미지에 기록이 없을 때 **Images** 보기의 회수 가능한 공간이 0으로 유지되던 문제를 수정했습니다.
- 확인된 각 환경 변수 시크릿 참조의 영역(realm)을 관측 가능성 이벤트에 포함하여 시크릿 주입에 대한 텔레메트리를 개선했습니다.
- Docker 네트워크가 Docker Desktop의 내부 네트워크(기본값 `192.168.65.0/24`) 안의 주소를 차지하면 Docker Desktop이 "Starting the Docker Engine..."에서 멈추던 문제를 수정했습니다. 이제 이러한 네트워크는 거부되며, 기존 네트워크는 오류 대화 상자에서 제거할 수 있습니다. [docker/desktop-feedback#659](https://github.com/docker/desktop-feedback/issues/659)를 해결합니다.
- Apple Virtualization Framework + VirtioFS 바인드 마운트에서 파일 소유권 문제와 소유권이 일시적으로 `0:0`으로 보고되던 문제를 수정했습니다. [docker/desktop-feedback#628](https://github.com/docker/desktop-feedback/issues/628)과 [#649](https://github.com/docker/desktop-feedback/issues/649)를 해결합니다.
- 기간에서 앞의 `+`와 뒤의 `ago`를 함께 사용할 때 표시되는 CLI 오류 메시지가 자연스러운 문장으로 읽히도록 수정했습니다.
- Docker Desktop을 제거해도 설치 디렉터리가 남아 있을 수 있던 버그를 수정했습니다.
- 업데이트를 사용할 수 있거나 설치할 준비가 되었을 때 **Software update** 드로어에 **Check for updates** 버튼을 추가하여, 대기 중인 업데이트를 먼저 설치하지 않고도 더 새로운 릴리스를 찾을 수 있습니다.
- 컨테이너의 `--volumes-from`이 자기 자신을 다시 참조할 때 백엔드가 비정상 종료되고 엔진에 연결할 수 없게 되던 문제를 수정했습니다. 예를 들어 컨테이너의 이름을, 볼륨을 상속받던 제거된 컨테이너의 이름으로 바꾼 경우입니다. [docker/desktop-feedback#286](https://github.com/docker/desktop-feedback/issues/286)을 참고하세요.
- Gordon 세션을 지울 때 아직 실행 중인 세션은 더 이상 삭제하지 않습니다.
- 버퍼링된 파일 시스템 성능을 개선하고, 파일을 확장할 때 오래된 바이트가 노출될 수 있던 FUSE 문제를 수정했습니다.

#### Mac

- 구성 프로필에서 `allowedOrgs` 타입이 잘못 구성되면 아무 알림 없이 무시되던 문제를 수정했습니다. 이제 관리자는 로그인 강제가 적용되지 않은 이유를 설명하는 로그 메시지를 볼 수 있습니다.
- Mac의 Docker Desktop이 VM이 예기치 않게 중지되어도 오류를 보고하지 않던 문제를 수정했습니다.

#### Windows

- 트레이 아이콘의 밝은/어두운 테마 감지가 실패할 수 있던 문제를 수정했습니다.
- 시작 중에 디스크가 가득 차서 발생한 오류에 일반적인 실패 대화 상자 대신 디스크 가득 참 복구 대화 상자가 표시되도록 Windows의 디스크 가득 참 감지를 수정했습니다.
- Windows에서 WSL 배포판 시작이 실패할 때 wsl.exe가 보고한 실제 이유 대신 혼란스러운 'bad magic string' 오류가 표시되던 문제를 수정했습니다.
- Docker VMM이 Windows 하이퍼바이저를 사용할 수 없을 때 표시되는 오류를 개선했습니다. 예를 들어 WSL 2는 작동하는 일부 가상 머신에서 이런 경우가 있습니다.
- 사용할 수 없는 WSL 데이터 디스크(예: 이미 사용 중인 디스크)가 있을 때 명확한 오류를 보고하는 대신 실패하는 mkfs 포맷 시도를 반복하던 버그를 수정했습니다.

## 4.95.0

*2026-10-12*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/242831/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/242831/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/242831/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/242831/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/242831/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/242831/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/242831/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/242831/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/242831/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/242831/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/242831/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/242831/checksums.txt))

### 업데이트

- [Docker Compose v5.6.0](https://github.com/docker/compose/releases/tag/v5.6.0)
- [Docker Offload v0.6.73](https://github.com/docker/cloud/releases/tag/v0.6.73)
- [Docker Scout CLI v1.26.0](https://github.com/docker/scout-cli/releases/tag/v1.26.0)
- [Docker Agent v1.145.0](https://github.com/docker/docker-agent/releases/tag/v1.145.0)

### 버그 수정과 개선

#### 모든 플랫폼

- 관리자 정책이 Enhanced Container Isolation을 활성화하면 Docker Desktop이 시작된 직후 엔진이 다시 시작되던 문제를 수정했습니다.
- 로그인을 강제하는 머신에서 로그인하기 전에 자동 업데이트 다운로드가 시작되어 업데이트를 비활성화하는 조직의 정책을 무시할 수 있던 문제를 수정했습니다.
- 긴 Ask Gordon 대화에서 응답의 끝부분이 사용자 메시지 뒤에 가려지고, 위로 스크롤하면 화면이 이리저리 튀거나 멈추던 문제를 수정했습니다.
- **Settings**가 Docker Desktop 설치 디렉터리 안의 디스크 이미지 위치를 허용하던 문제를 수정했습니다. 설치 프로그램은 업데이트할 때마다 이 디렉터리를 교체합니다. [docker/desktop-feedback#667](https://github.com/docker/desktop-feedback/issues/667)을 해결합니다.
- Docker Engine이 실패했을 때 표시되는 오류 대화 상자에서 **Quit**이 아무 동작도 하지 않던 문제와, 엔진이 시작 중에 실패하면 대화 상자가 나타나는 데 약 2분이 걸리던 문제를 수정했습니다.
- 게이트웨이가 토큰 사용량을 숨겼을 때 Gordon AI 채팅이 최종 답변을 접힌 Activity 섹션 아래가 아니라 그 안에 표시하던 문제를 수정했습니다.
- Docker Desktop을 시작할 수 없을 때 오류 대화 상자에서 진단 정보를 수집하는 작업이 반복해서 실패하던 문제를 수정했습니다.
- Registry Access Management 이미지 풀이 일시적인 네트워크 타임아웃을 겪으면 Kubernetes가 가끔 시작되지 못하던 문제를 수정했습니다.
- Docker Hub 로그인 상태, 사용자 이름, 이메일, 요금제, 조직 소속을 표시하는 `docker desktop auth status` CLI 하위 명령을 추가했습니다. 출력 옵션으로 `--format pretty|json`을 사용할 수 있습니다.

#### Mac

- Docker Desktop을 두 번째로 실행한 뒤 하위 프로세스를 시작할 수 없던 문제를 수정했습니다.

#### Windows

- WSL 3.0.1을 사용하는 Windows에서 `docker info`가 `Docker Desktop` 대신 `Docker Desktop (containerized)`를 보고하여, Registry Access Management가 활성화되어 있을 때 `docker debug`가 실패하던 문제를 수정했습니다.
- `app.asar`가 Docker Desktop에 의해 잠겨 있다고 보고되던 Windows 업데이트 실패를 수정했습니다.
- 데이터 루트가 설치 디렉터리 안에 있을 때 Windows 설치 프로그램이 업데이트 중에 WSL 데이터 디스크를 삭제하던 문제를 수정했습니다. [docker/desktop-feedback#667](https://github.com/docker/desktop-feedback/issues/667)을 해결합니다.
- Windows hosts 파일이 바이러스 백신이나 엔드포인트 보안 도구로 보호될 때 Docker Desktop이 Hyper-V 백엔드로 시작되지 못하던 문제를 수정했습니다.
- Windows에서 WSL/MSYS2 네이티브 심볼릭 링크(LX symlink) 처리, 백업 tar를 통한 희소 스트림 내보내기, 명명된 파이프 리스너를 닫을 때의 경쟁 상태와 관련된 문제를 수정했습니다.
- 호스트에 사용 가능한 메모리가 충분하지 않아 Hyper-V 가상 머신을 시작할 수 없을 때 표시되는 전용 오류 메시지를 추가했습니다.
- 분석 사용자 지정 작업이 다른 설치 단계와 경쟁하여 Windows에서 간헐적으로 발생하던 MSI 설치 실패(오류 코드 1603)를 수정했습니다.
- Virtual Machine Platform 기능이 비활성화된 머신에서 Windows의 사용자별 설치가 아무 알림 없이 완료되어 Docker Desktop을 시작할 수 없게 되던 문제를 수정했습니다.
- SYSTEM 계정에서 사용자별 설치를 시도하면(예: SCCM이나 Intune으로 배포한 경우) Windows 설치 프로그램이 이제 아무 알림 없이 SYSTEM 프로필에 설치하는 대신 명시적인 오류와 함께 실패합니다.
- 디스크가 아직 압축되는 중이어서 다시 시작한 뒤 Hyper-V VM이 시작되지 못할 수 있던 문제를 수정했습니다.

## 4.94.0

*2026-10-05*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/241994/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/241994/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/241994/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/241994/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/241994/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/241994/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/241994/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/241994/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/241994/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/241994/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/241994/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/241994/checksums.txt))

### 업데이트

- Docker Offload `v0.6.53`
- [containerd v2.3.6](https://github.com/containerd/containerd/releases/tag/v2.3.6)
- [Docker Agent v1.144.0](https://github.com/docker/docker-agent/releases/tag/v1.144.0)
- [NVIDIA Container Toolkit v1.20.1](https://github.com/NVIDIA/nvidia-container-toolkit/releases/tag/v1.20.1)
- [Docker Scout CLI v1.25.0](https://github.com/docker/scout-cli/releases/tag/v1.25.0)
- [Docker Engine v29.8.2](../engine/release-notes/29.md#2982)
- [Docker Buildx v0.37.2](https://github.com/docker/buildx/releases/tag/v0.37.2)

### 버그 수정과 개선

#### 모든 플랫폼

- Docker API가 준비되기 전에 Resource Saver가 VM을 일시 중지하여 엔진을 시작하거나 다시 시작하는 동안 일시적인 오류를 일으킬 수 있던 문제를 수정했습니다.
- `kubeadm`에서 `kubectl logs`가 작동하지 않던 문제를 수정했습니다.
- Docker Desktop 서비스가 실행 중이지만 자동 시작으로 구성되지 않은 경우 업데이트 후 중지된 상태로 남아 있던 문제를 수정했습니다.
- 저장된 API 키가 Docker Desktop 로그에 평문으로 기록되고 진단 번들에 포함되던 문제를 수정했습니다.
- Docker Hub의 응답이 느릴 때 다시 시작한 뒤 계정 이름과 등급이 잠시 빈 값과 개인용으로 표시되던 문제를 수정했습니다.
- 자동 로그 순환을 활성화하고 디스크 사용량을 줄이기 위해 새 Linux 컨테이너의 기본 로깅 드라이버를 `local`로 변경했습니다.
- **Images** 보기에서 삭제할 이미지를 선택하는 동안 회수 가능한 디스크 공간 값이 **0 Bytes**에 머물 수 있던 문제를 수정했습니다.
- 희소 스토리지와 미리 0으로 채워진 스토리지에서 불필요한 아이노드 테이블 초기화를 건너뛰어 VM 디스크 생성 속도를 개선하고 호스트 디스크 공간 사용량을 줄였습니다.
- 백엔드가 시작되지 못했을 때 Docker Desktop이 몇 GB에 이르는 오류 파일을 쓰고 메모리를 과도하게 사용하던 문제를 수정했습니다.
- 설정 파일에 잘못된 JSON이 있으면 Docker Desktop이 이제 예기치 않은 오류를 보고하는 대신 수정해야 할 설정 파일의 이름을 알려 줍니다.
- JSON 배열이나 일반 문자열인 IPC 페이로드의 값이 난독화되지 않은 채 Docker Desktop 로그에 기록되지 않도록 했습니다.
- 엔진 복구 대화 상자나 오류 대화 상자가 표시된 상태에서 종료하면 Docker Desktop이 무한정 멈추게 하던 교착 상태를 수정했습니다.
- `docker desktop kubernetes images`에서 kindest/node 태그가 비어 있던 문제를 수정했습니다.
- docker-pass:

    - 존재하지 않는 시크릿을 제거할 때의 동작이 이제 다른 `docker remove` 명령과 일관됩니다.
    - 도움말의 예제를 실행해도 시크릿 앞에 줄바꿈이 더 이상 붙지 않습니다.

- 긴 Ask Gordon 대화에서 응답의 끝부분이 사용자 메시지 뒤에 가려지고, 위로 스크롤하면 화면이 이리저리 튀거나 멈추던 문제를 수정했습니다.

#### Mac

- `SSL_CERT_FILE` 또는 `SSL_CERT_DIR`이 설정되어 있으면 Docker Desktop이 이제 시스템 인증서 저장소 대신 그 안의 인증서만 신뢰합니다. `login.docker.com`이 사용하는 ISRG 루트처럼 Docker Desktop에 필요한 루트 인증서가 그 번들에 없으면 로그인이 `x509: certificate signed by unknown authority` 오류로 실패합니다. 이를 해결하려면 누락된 루트 인증서를 번들에 추가하거나 변수를 설정 해제하세요.
- 현재 사용자가 수정할 수 없는 폴더가 바로 `/Applications`인데도 업데이트 도구 설명이 Docker Desktop을 그곳으로 옮기라고 제안하던 문제를 수정했습니다. [docker/desktop-feedback#598](https://github.com/docker/desktop-feedback/issues/598)을 해결합니다.
- 재부팅 후 Docker Desktop이 자동으로 시작될 때 특권 접근 프롬프트가 반복해서 표시되던 문제를 수정했습니다. [docker/desktop-feedback#651](https://github.com/docker/desktop-feedback/issues/651)을 해결합니다.
- Docker Desktop이 로그인 셸 프로필을 업데이트하지 못하면 macOS의 "CLI tools installation" 설정이 System으로 되돌아가던 문제를 수정했습니다.
- `~/.zshrc`가 없을 때 zsh 자동 완성이 설정되지 않던 문제를 수정했습니다.

#### Windows

- `SSL_CERT_FILE` 또는 `SSL_CERT_DIR`이 설정되어 있으면 Docker Desktop이 이제 시스템 인증서 저장소 대신 그 안의 인증서만 신뢰합니다. `login.docker.com`이 사용하는 ISRG 루트처럼 Docker Desktop에 필요한 루트 인증서가 그 번들에 없으면 로그인이 `x509: certificate signed by unknown authority` 오류로 실패합니다. 이를 해결하려면 누락된 루트 인증서를 번들에 추가하거나 변수를 설정 해제하세요.
- 펌웨어에서 가상화가 비활성화되었거나, 중첩 가상화를 사용할 수 없거나, 시작할 때 Windows 하이퍼바이저가 비활성화된 경우를 설명하도록 WSL 시작 오류를 개선하고 각 상황을 해결하는 안내를 추가했습니다.
- `--always-run-service`로 설치한 Docker Desktop 서비스가 WinGet이나 다른 외부 설치 프로그램으로 업데이트한 뒤 자동 시작 모드를 잃던 문제를 수정했습니다.
- 4.92.0에서 도입된, WSL 통합이 "timed out waiting for ... to be automounted" 오류로 시작되지 못할 수 있던 버그를 수정했습니다. [docker/desktop-feedback#695](https://github.com/docker/desktop-feedback/issues/695)를 해결합니다.

#### Linux

- Linux에서 Docker Desktop을 종료하면 열려 있는 모든 터미널 창을 포함하여 관련 없는 애플리케이션이 닫힐 수 있던 버그를 수정했습니다. [docker/desktop-linux#109](https://github.com/docker/desktop-linux/issues/109)를 해결합니다.

### 보안

- Docker Desktop 4.43.0부터 4.93.x까지가 로그인한 사용자의 Docker Hub 액세스 토큰을 로컬 애플리케이션 로그와 진단 번들에 평문으로 기록할 수 있던 [CVE-2026-123082](https://www.cve.org/cverecord?id=CVE-2026-123082)를 해결했습니다. 영향을 받는 버전에서 진단 번들을 생성하거나 공유했거나 Docker Desktop 로그의 사본을 다른 곳에 보관했다면, 이를 삭제하거나 민감한 정보를 제거하세요.

## 4.93.0

*2026-09-28*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/240920/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/240920/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/240920/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/240920/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/240920/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/240920/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/240920/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/240920/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/240920/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/240920/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/240920/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/240920/checksums.txt))

### 업데이트

- Docker Offload `v0.6.33`
- [Docker Agent v1.141.0](https://github.com/docker/docker-agent/releases/tag/v1.141.0)
- [Docker Engine v29.8.1](../engine/release-notes/29.md#2981)
- Linux 커널 `v7.0.14`

### 버그 수정과 개선

#### 모든 플랫폼

- CLI 플러그인 업데이트를 이제 앱 번들에서 직접 관리하며, **Automatically update components** 설정을 제거했습니다.
- 다른 엔진을 사용하는 동안 계속 실행 중이던 엔진에 Enhanced Container Isolation이 강제되지 않던 문제를 수정했습니다.
- 엔진이 시작된 뒤 관리자 정책이 도착하면 Enhanced Container Isolation이 강제되지 않던 문제를 수정했습니다.
    엔진이 시작된 뒤 로그인이 완료되면 Enhanced Container Isolation이 강제되지 않던 문제를 수정했습니다.
- 파일 공유 디렉터리(및 다른 목록 설정)를 비우고 Docker Desktop을 다시 시작하면 기본값으로 되돌아가던 문제를 수정했습니다. [docker/desktop-feedback#515](https://github.com/docker/desktop-feedback/issues/515)를 해결합니다.
- VM 측 코드가 Unix 소켓 포트 포워딩을 요청할 수 있어 임의의 호스트 경로가 조작에 노출될 수 있던 보안 취약점을 수정했습니다.
- **Containers** 또는 **Images** 화면에서 둘러보기 안내를 닫은 상태가 세션 간에 안정적으로 유지되지 않던 문제를 수정했습니다.
- Docker Desktop이 외부 URL을 열 수 없을 때 아무 알림 없이 실패하던 문제를 오류 알림을 표시하도록 수정하고, 일시적인 오류 알림이 알림 벨에 읽지 않음으로 잘못 표시되던 문제를 수정했습니다.
- 클라우드 클러스터가 외부에서 중지된 뒤에도 Docker Desktop이 Kubernetes를 실행 중으로 계속 표시하던 문제를 수정했습니다.
- Kubernetes Offload 모드에서 클러스터 재연결이 실패하던 문제를 수정하고, Offload 모드일 때 관련 있는 kind 클러스터 옵션만 표시하도록 클러스터 생성 대화 상자를 업데이트했습니다.
- 비정상 종료 후 엔진을 복구하는 데 5분보다 오래 걸리면 Docker Desktop이 예기치 않은 오류로 시작되지 못하던 문제를 수정했습니다.
- Linux 커널을 7.0.14로 업데이트하여 MongoDB 8 컨테이너가 시작을 거부하던 문제를 수정했습니다. [docker/desktop-feedback#682]를 해결합니다.

#### Mac

- 명령줄 설치 프로그램을 `--user` 없이 실행하면 특권 `vmnetd` 헬퍼가 제거되던 문제를 수정했습니다.
- 이전 업데이트에서 남은 스테이징 디렉터리를 삭제할 수 없을 때 Docker Desktop 업데이트가 반복해서 실패할 수 있던 버그를 수정했습니다.
- MDM 구성 프로필 등으로 인해 macOS가 Docker Desktop의 가상화 권한(entitlement)을 거부할 때 표시되는 명확한 오류 메시지를 추가했습니다.
- CLI 플러그인이 올바르게 설정되지 못했을 때 Repair 기능이 아무 설명도 표시하지 않던 문제를 수정했습니다.
- Docker Desktop이 `~/.docker/cli-plugins` 아래에 설치된 더 최신 CLI 플러그인을 더 이상 덮어쓰지 않습니다. 이는 기존 Windows 동작과 같습니다.
- 업데이트가 실패한 뒤 복원 자체가 실패했는데도 "previous version restored"가 표시되던 문제를 수정했습니다.

#### Windows

- MSI 설치가 설치하는 사용자를 `docker-users` 그룹에 추가하지 않아 그룹 구성원을 수동으로 구성해야 하던 문제를 수정했습니다.
- Windows에서 업데이트가 실패할 때 설치 프로그램의 실제 오류 세부 정보 대신 일반적인 오류 메시지가 표시되던 문제를 수정했습니다.
- WSL 배포판의 `config.json`을 읽지 못하면 배포판 에이전트가 비정상 종료되고, WSL 통합이 비활성화되며, 공장 초기화가 `~/.docker`를 제대로 정리하지 못하던 버그를 수정했습니다.
- WSL2 배포판의 Docker CLI 자격 증명 저장소가 다시 시작할 때 예기치 않게 기본값으로 재설정될 수 있던 문제를 수정했습니다.
- WSL이 Docker Desktop Linux 배포판을 등록하다가 타임아웃되었을 때 표시되던 도움이 되지 않는 오류 메시지를 수정했습니다.
- Docker Desktop 엔진을 중지하거나 다시 시작하는 동안 불필요한 "WSL integration with distro unexpectedly stopped" 대화 상자가 표시되던 문제를 수정했습니다.
- Virtual Machine Platform은 활성화되어 있지만 vfpext 서비스가 없는 Windows 시스템에서 WSL2 백엔드를 시작할 때 잘못된 "Virtualization support not detected" 오류가 발생하던 문제를 수정했습니다.
- 외부 편집기나 프로비저닝 도구가 `settings-store.json`이나 `daemon.json` 같은 구성 파일을 UTF-8 BOM과 함께 저장하면 Windows에서 시작할 때 비정상 종료(종료 코드 151)되던 문제를 수정했습니다.
- 유지된 바인드 마운트를 복원할 때, 특히 `wsl.conf`의 automount 루트 구성이 기본값이 아닐 때 프록시가 시작 중에 치명적인 타임아웃을 겪을 수 있던 WSL 통합 문제를 수정했습니다.

#### Linux

- Docker Desktop이 `~/.docker/cli-plugins` 아래에 설치된 더 최신 CLI 플러그인을 더 이상 덮어쓰지 않습니다. 이는 기존 Windows 동작과 같습니다.

## 4.92.0

*2026-09-21*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/240144/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/240144/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/240144/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/240144/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/240144/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/240144/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/240144/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/240144/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/240144/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/240144/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/240144/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/240144/checksums.txt))

### 업데이트

- [containerd v2.3.5](https://github.com/containerd/containerd/releases/tag/v2.3.5)
- [Docker Agent v1.140.0](https://github.com/docker/docker-agent/releases/tag/v1.140.0)
- [Docker Buildx v0.37.1](https://github.com/docker/buildx/releases/tag/v0.37.1)
- Docker Offload `v0.6.27`

### 버그 수정과 개선

#### 모든 플랫폼

- 호스트 포트가 잠시 사용 중이었을 때 게시된 포트가 컨테이너의 수명 내내 접근할 수 없는 상태로 남던 문제를 수정했습니다.
- 업데이트 매니페스트에 현재 설치 환경과 일치하는 설치 프로그램이 없을 때 앱 내 업데이트가 반복해서 실패하던 문제를 수정했습니다.
- 클러스터 초기화가 실패했을 때 Kubernetes가 "Starting Kubernetes"에 무한정 머물던 문제를 수정했습니다. 이제 오류가 보고됩니다.
- 프록시가 업로드를 차단할 때 **Send Diagnostics**가 무한정 멈추거나 도움이 되지 않는 오류를 표시하던 문제를 수정했습니다.
- Docker Desktop Dashboard에서 컨테이너 시작, 중지, 다시 시작이 실패할 때 Docker Engine이 보고한 이유 대신 일반적인 HTTP 오류만 보고하던 문제를 수정했습니다.
- Docker Hub의 현재 API를 사용하도록 Docker Hub 저장소와 태그 탐색을 수정하고, Docker Hub 조직 프로필에서 작동하지 않는 **Starred**와 **Contributed** 탭을 제거했습니다.
- Docker Desktop 업데이트 전에 로그아웃한 사용자에게 앱이 다시 시작된 뒤 로그인하라는 메시지가 표시되지 않던 문제를 수정했습니다.
- **Settings** 섹션 탐색이 선택한 섹션으로 안정적으로 스크롤되도록 수정하고, 눈으로 구분하기 쉽도록 섹션 사이에 구분선을 추가했습니다.
- 클러스터 대화 상자에서 `kubeadm` 옵션을 숨기고 대화 상자를 닫을 때 클러스터 모드를 kind로 재설정하여 Kubernetes 클라우드 클러스터 관리를 개선했습니다.
- 볼륨 행이나 빌드 기록 행에서 실행하면 세션이 관련 프로젝트 디렉터리에서 시작되도록 Ask Gordon을 개선하고, 자동 생성된 임시 디렉터리에서 채팅할 때 프로젝트 폴더를 선택하라고 안내하는 배너를 추가했습니다.
- Ask Gordon 파일 diff를 수정했습니다. 거의 같은 텍스트 접두사를 공유하는 편집, 스크롤할 때 메시지와 겹치던 요약 표시줄, 편집 도구 호출 보기의 행 배경과 열 너비가 대상입니다.
- Ask Gordon 채팅을 수정했습니다. 셸 승인 대화 상자에서 명령이 비어 있던 문제, 백그라운드 작업 도구 호출이 원시 JSON으로 렌더링되던 문제, 스트리밍되는 명령 출력의 버벅거림, 내부 오류 세부 정보가 그대로 노출되던 문제, **Settings**, **Troubleshoot**, **Support**에서 Ask Gordon을 열면 Ask Gordon, 알림, Learning Center의 드로어 상태가 손상되던 문제가 대상입니다.

#### Mac

- macOS 26에서 디스크 이미지를 다른 위치로 옮기는 작업이 느리던 문제를 수정했습니다.
- 앱이 유효한데도 스테이징된 앱의 유효성 검사가 실패할 수 있던 macOS 업데이트 실패를 수정하고, 시작되지 못하는 스테이징된 앱도 잡아내도록 유효성 검사를 확장했습니다.
- Ask Gordon 인터페이스의 배지 애니메이션 때문에 Retina 디스플레이에서 유휴 상태의 CPU 사용량이 과도하던 문제를 수정했습니다.

#### Windows

- 관리자 권한의 머신별 설치를 사용자별 설치로 마이그레이션하는 기능을 WSL 2뿐 아니라 Docker VMM 백엔드를 실행할 때도 지원합니다.
- Windows에 기본 포함된 `wsl.exe`를 사용하는 Windows 10 사용자에게, Docker Desktop이 WSL 버전을 확인할 때 WSL을 업데이트하라는 메시지 대신 원시 오류가 표시되던 문제를 수정했습니다.
- Docker Desktop이 컨테이너 이벤트 스트림을 잃은 뒤 `host.docker.internal`과 `gateway.docker.internal`이 Windows 컨테이너에 주입되지 않던 문제를 수정했습니다.
- MSI 설치 프로그램이 이제 이후 업데이트로 업그레이드할 수 없는 사본을 설치하는 대신, 지원되지 않는 사용자별 설치를 거부합니다.
- Docker Desktop 배포판을 등록하는 동안 WSL이 WSL 디스크 이미지를 열 수 없을 때 이미지가 삭제되었다고 잘못 알리던 오류 메시지를 수정했습니다.
- 통합되어 있던 WSL 배포판의 등록을 해제한 뒤 Kubernetes가 시작되지 못하던 문제를 수정했습니다.
- Docker VMM에서 단일 파일 바인드 마운트를 수정했습니다. "not shared from the host" 오류가 이제 파일이 들어 있는 디렉터리를 가리키며, **File sharing** 설정의 파일 항목이 더 이상 엔진 시작을 막지 않습니다.
- WSL이 자체 커널 모듈을 로드할 수 없을 때 Docker Desktop이 오류를 보고하지 않고 WSL 엔진을 무한정 재시도하던 문제를 수정했습니다.
- 디스크 이미지 위치를 다른 드라이브로 옮기면 항상 실패하던 문제를 수정했습니다. [docker/desktop-feedback#548](https://github.com/docker/desktop-feedback/issues/548)과 [docker/desktop-feedback#550](https://github.com/docker/desktop-feedback/issues/550)을 해결합니다.
- 증분 업데이트가 실패한 뒤 전체 설치 프로그램으로 재시도하지 않던 문제를 수정했습니다.
- Storage Pool 볼륨처럼 마운트가 느린 드라이브의 호스트 경로에 대해 WSL 2 배포판 간 바인드 마운트 프록시가 오래되었거나 불완전한 디렉터리 내용을 제공하던 문제를 수정했습니다.

### 보안

- containerd를 `v2.3.5`로 업데이트하여 [CVE-2026-53495](https://github.com/advisories/GHSA-7jxh-36q5-gcqv)를 해결했습니다.

### 알려진 문제

- 배포판의 `wsl.conf`가 `[automount] root`를 `/`로 설정했거나, 컨테이너가 WSLg의 `/mnt/wslg`처럼 `/mnt` 아래의 드라이브가 아닌 경로를 바인드 마운트한 뒤에는 WSL 통합이 `timed out waiting for ... to be automounted` 오류로 시작되지 못할 수 있습니다. 임시 해결책으로 Docker Desktop 4.91.0으로 다운그레이드하거나, `wsl.conf`에서 `root` 설정을 제거하고 `wsl --shutdown`을 실행하세요.

## 4.91.0

*2026-09-14*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/239619/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/239619/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/239619/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/239619/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/239619/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/239619/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/239619/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/239619/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/239619/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/239619/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/239619/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/239619/checksums.txt))

### 업데이트

- [Docker Engine v29.8.0](../engine/release-notes/29.md#2980)
- [containerd v2.3.4](https://github.com/containerd/containerd/releases/tag/v2.3.4)
- [Docker Compose v5.5.1](https://github.com/docker/compose/releases/tag/v5.5.1)
- [Docker Agent v1.136.0](https://github.com/docker/docker-agent/releases/tag/v1.131.0)
- Docker Desktop Build `v0.38.0`
- [Docker Buildx v0.37.0](https://github.com/docker/buildx/releases/tag/v0.37.0)
- Docker Offload `v0.6.17`
- [Credential helpers v0.9.9](https://github.com/docker/docker-credential-helpers/releases/tag/v0.9.9)

### 버그 수정과 개선

#### 모든 플랫폼

- 볼륨과 컨테이너 파일 시스템 브라우저의 **Last modified** 열에서 수정 시간을 알 수 없을 때 빈칸 대신 '57 years ago' 같은 부정확한 타임스탬프가 표시되던 문제를 수정했습니다.
- `~/.docker/bin`을 PATH에 추가할 때 Docker Desktop이 csh/tcsh 프로필에 잘못된 export PATH 구문을 쓰던 문제를 수정했습니다.
- 업그레이드한 뒤에도 Docker Scout CLI 힌트가 남아 있던 문제를 수정했습니다.
- 주로 갑작스러운 종료로 Docker 네트워크 데이터베이스가 손상되면 Docker Engine이 시작되지 않고 공장 초기화가 유일한 복구 방법으로 남던 버그를 수정했습니다.
- 플러그인 바이너리가 다른 프로세스에 의해 잠겨 있을 때 CLI 플러그인 업데이트가 반복해서 실패하던 문제를 수정했습니다. 이제 다음 시작 시 업데이트를 자동으로 다시 시도합니다.
- 특정 그래픽 드라이버 문제가 있는 컴퓨터에서 Docker Desktop 인터페이스가 무한 재시작 루프에 빠지던 문제를 수정하고, 하드웨어 호환성 문제로 인터페이스를 표시할 수 없을 때 이를 설명하는 메시지를 추가했습니다.
- 앱을 불러오는 동안 빈 창 대신 테마가 적용된 스켈레톤 레이아웃(헤더, 사이드바, 푸터)을 즉시 표시해 새 UI의 시작 경험을 개선했습니다.
- 가상 머신이 예기치 않게 중지되었을 때 Docker Desktop이 엔진 중지를 보고하는 데 가끔 5분이 더 걸리던 문제를 수정했습니다.
- Kubernetes(kubeadm)에서 CNI 루프백 인터페이스 이름이 누락되던 문제를 수정했습니다.
- MCP 프로필 둘러보기가 멈추거나 툴팁이 화면 밖에 렌더링되던 문제를 수정했습니다.
- 디스크 이미지 위치를 다른 볼륨으로 변경할 때 복사가 시작되기 전에 작업이 중단되면 기존 디스크 이미지가 삭제될 수 있던 버그를 수정했습니다.
- Resource Saver에서 깨어날 때마다 Docker Compose가 로컬에서 빌드한 이미지를 다시 빌드하던 문제를 수정했습니다. [docker/desktop-feedback#507](https://github.com/docker/desktop-feedback/issues/507)을 수정합니다.
- Docker Hub API 응답에 예상하지 못한 필드나 변경된 필드가 포함되면 Hub 이미지 검색과 태그 목록 표시가 작동하지 않던 회귀를 수정했습니다.
- 유휴 타임아웃을 0으로 설정했을 때 VM이 예기치 않게 종료될 수 있던 문제를 수정했습니다.

#### Mac

- CLI 도구가 시스템 경로에 설치된 경우에도 Docker Desktop이 `~/.docker/bin`을 로그인 셸 PATH에 추가하던 문제를 수정했습니다. 이 문제로 사용자의 기존 셸 환경을 가리는 `~/.bash_profile`이 생성될 수 있었습니다.
- `kubectl` 셸 자동 완성을 추가했습니다. [docker/for-mac](https://github.com/docker/for-mac/issues/7205)을 수정합니다.

#### Windows

- WSL 엔진이 활성화된 상태에서 Windows 컨테이너로 전환하면 필요한 권한 있는 서비스를 시작하지 않고 계속하도록 잘못 제안할 수 있던 버그를 수정했습니다.
- Docker Desktop을 제거하면 오래된 `FeaturesRequireReboot=1` 레지스트리 키가 남아 이후 설치할 때 예기치 않은 재부팅 메시지가 나타날 수 있던 문제를 수정했습니다.
- WSL이 디스크 이미지 위치에 접근할 수 없을 때 Docker Desktop이 "Starting..." 상태에 무한정 머물던 문제를 수정하고, 일반적인 WSL 오류 대신 실행 가능한 안내와 함께 접근 실패를 보고하도록 했습니다.
- Docker Desktop 서비스를 설치하거나 시작하지 못했는데도 Windows MSI 설치 관리자가 성공으로 보고하던 문제를 수정했습니다.
- Windows 컨테이너로 전환한 직후 명령을 실행할 때 발생하던 잘못된 실패를 수정했습니다.

## 4.90.0

*2026-09-07*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/238679/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/238679/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/238679/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/238679/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/238679/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/238679/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/238679/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/238679/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/238679/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/238679/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/238679/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/238679/checksums.txt))

### 업데이트

- [Docker Agent v1.128.0](https://github.com/docker/docker-agent/releases/tag/v1.128.0)
- Docker Offload `v0.6.15`
- Docker Desktop CLI v0.4.4

### 버그 수정과 개선

#### 모든 플랫폼

- 이제 Ask Gordon을 오른쪽 드로어로 열 수 있어, 보고 있는 페이지 옆에서 맥락을 유지하며 Gordon과 대화할 수 있습니다.
- 이제 문제가 감지된 컨테이너, 이미지, 볼륨 행에 클릭 한 번으로 진단을 시작하는 Ask Gordon 기호가 표시됩니다.
- 수집할 파일이 응답하지 않는 파일 시스템에 있으면 진단 번들 생성이 타임아웃될 때까지 멈출 수 있던 버그를 수정했습니다.
- Docker Desktop이 이미 유휴 상태일 때 자동 일시 중지 타임아웃을 변경하면 원래 타이머가 만료될 때까지 적용되지 않던 문제를 수정했습니다.
- 콜드 실행 시 또는 Resource Saver 모드에서 깨어난 뒤 많은 이미지를 동시에 불러올 때 **Images** 보기에서 발생하던 크래시를 수정했습니다.
- Docker Desktop Dashboard 크래시 문제를 수정했습니다. [docker/desktop-feedback#611](https://github.com/docker/desktop-feedback/issues/611)을 수정합니다.
- Docker Offload를 통해 Kubernetes 클라우드 클러스터를 시작하고 중지하는 기능을 추가했습니다. Kubernetes 버전과 노드 수를 구성할 수 있습니다.
- 이제 Docker Desktop Dashboard에 Docker Engine이 시작되지 못한 구체적인 이유가 표시됩니다(확인할 수 있는 경우).
- 공유 폴더에서 `renameat2(RENAME_EXCHANGE)`가 두 파일을 서로 바꾸지 않고 대상을 덮어쓰던 버그를 수정했습니다.
- Synchronized File Share에 있는 파일의 `mmap()`이 "No such device"로 실패해 git과 pnpm이 작동하지 않던 버그를 수정했습니다. [docker/desktop-feedback#627](https://github.com/docker/desktop-feedback/issues/627)을 수정합니다.
- 공유 폴더의 파일을 반복해서 교체하면 Docker Desktop을 다시 시작할 때까지 VM 디스크 공간이 누수되던 버그를 수정했습니다. [docker/desktop-feedback#619](https://github.com/docker/desktop-feedback/issues/619)를 수정합니다.
- 바인드 마운트 루트의 소유권이 간헐적으로 0:0으로 보고되어 git이 "detected dubious ownership"을 보고하던 버그를 수정했습니다. [docker/desktop-feedback#628](https://github.com/docker/desktop-feedback/issues/628)을 수정합니다.

#### Mac

- 사용자의 홈 폴더가 `/Applications`와 다른 디스크에 있을 때 발생하던 설치 관리자 크래시를 수정했습니다. 이제 이 구성에서도 새 설치와 자동 업데이트가 정상적으로 완료됩니다.
- `Docker.raw`의 오래된 파일 잠금과 APFS 디스크 메타데이터 동기화 경쟁으로 `VZErrorInvalidVirtualMachineConfiguration`이 발생해 시작에 실패하던 문제를 수정했습니다.

#### Windows

- WinGet 업그레이드 후 `install-settings.json`의 엔진 설정이 충돌해 Docker Desktop이 'Starting'에서 멈추던 문제를 수정했습니다.
- 이제 Docker VMM 엔진 옵션을 항상 사용할 수 있으며, 시작 직후 기능 플래그를 불러오는 동안 엔진이 바뀌지 않습니다.
- 자체 업데이트 중에 `install-settings.json`의 `noWindowsContainers` 설정이 지워져 Windows 컨테이너가 예기치 않게 다시 활성화되던 문제를 수정했습니다.
- 모든 사용자용 설치에서 앱 내 업데이트를 할 때, 이후 업데이트에 관리자 권한이 필요 없는 사용자별 설치로 마이그레이션하는 선택지를 제공하는 메시지를 추가했습니다.
- 비정상 종료로 멈춘 소켓 파일이 남으면 Docker Desktop이 시작되지 못할 수 있던 버그를 수정했습니다.
- 이제 Docker Desktop은 Docker VMM으로 전환하기 전에 Windows 호스트에서 Docker VMM을 실행할 수 있는지 확인하고, 작동하는 엔진이 없는 상태로 두는 대신 원래대로 되돌릴 것을 제안합니다.
- Windows Hypervisor Platform 기능이 이미 활성화되어 있고 실제 원인은 다른 데 있는데도 Docker VMM이 이 기능을 활성화하라고 안내하던 문제를 수정했습니다.
- 서드파티 WSL 플러그인(예: Microsoft Defender for Endpoint plug-in for WSL)이 실패할 때 WSL 시작을 막은 플러그인의 이름을 알리는 대신 Docker Desktop 디스크가 없다고 보고하던 버그를 수정했습니다.
- MSI 설치 관리자가 `ENGINE=docker-vmm`을 무시해 Windows Hypervisor Platform 기능이 비활성화된 채로 남고 엔진이 선택되지 않던 문제를 수정했습니다.
- `install` 동사 없이 명령줄 플래그만으로 설치 관리자를 실행하면 오류 메시지 없이 종료 코드 `4294967291`로 실패하던 버그를 수정했습니다.
- Windows Hypervisor Platform을 사용할 수 없을 때 Docker VMM이 해결 방법을 설명하지 않던 버그를 수정했습니다.

### 보안

- Kind 클라우드 공급자 이미지를 `v0.7.0`으로 업데이트해 [CVE-2026-46595](https://github.com/advisories/GHSA-x527-x647-q7gg)와 [CVE-2026-39834](https://github.com/advisories/GHSA-rm3j-f69w-wqmq)를 해결했습니다.

## 4.89.0

*2026-08-31*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/238018/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/238018/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/238018/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/238018/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/238018/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/238018/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/238018/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/238018/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/238018/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/238018/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/238018/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/238018/checksums.txt))

### 업데이트

- [Docker Compose v5.5.0](https://github.com/docker/compose/releases/tag/v5.5.0)
- [NVIDIA Container Toolkit v1.20.0](https://github.com/NVIDIA/nvidia-container-toolkit/releases/tag/v1.20.0)
- [Docker Agent v1.127.0](https://github.com/docker/docker-agent/releases/tag/v1.127.0)

### 버그 수정과 개선

#### 모든 플랫폼

- Resource Saver 모드가 활성화되어 있을 때 백그라운드 컨테이너 및 이미지 폴링이 Docker 엔진을 불필요하게 깨우던 문제를 수정했습니다.
- `.zshrc`에 Docker CLI 자동 완성 설정이 중복되어 Zsh 시작이 느려지던 문제를 수정했습니다. 이제 Docker Desktop은 자동 완성 블록을 하나만 유지하고 기존 중복을 제거합니다. [docker/desktop-feedback#561](https://github.com/docker/desktop-feedback/issues/561)을 수정합니다.
- 이제 모든 사용자에게 사이드바 사용자 지정이 영구적으로 제공됩니다. 왼쪽 탐색 메뉴를 마우스 오른쪽 버튼으로 클릭하고 **Customize**를 선택한 다음 탭을 선택하거나, 선택 해제하거나, 순서를 바꾸세요.
- **Settings**의 **Disk usage** 슬라이더에서 작은 범위일 때 눈금이 중복 표시되지 않도록 수정했습니다. 이제 최대 8 TiB 범위까지 값을 소수점 한 자리의 GiB로 표시합니다.
- 알림 센터의 과도한 업데이트 알림을 수정해, 업데이트가 진행 중인 단계에서는 팝업이 나타나지 않고 실패했거나 사용자 조치가 필요할 때만 나타나도록 했습니다.
- 대시보드 크래시 문제를 수정했습니다. [docker/desktop-feedback#611](https://github.com/docker/desktop-feedback/issues/611)을 수정합니다.

#### Windows

- `CONTAINERD_BUILDX_FOR_WINDOWS`가 활성화되면 이제 Windows 컨테이너가 독립 실행형 containerd 및 buildkitd 서비스 대신 `dockerd`에 내장된 containerd와 프로세스 내 BuildKit을 사용합니다.
- 비정상 종료로 멈춘 소켓 파일이 남으면 Docker Desktop이 시작되지 못할 수 있던 버그를 수정했습니다.
- Windows Hypervisor Platform을 사용할 수 없을 때 Docker VMM이 해결 방법을 설명하지 않던 버그를 수정했습니다.

## 4.88.1

*2026-08-25*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/237512/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/237512/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/237512/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/237512/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/237512/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/237512/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/237512/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/237512/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/237512/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/237512/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/237512/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/237512/checksums.txt))

### 버그 수정과 개선

#### 모든 플랫폼

- 대시보드를 열면 인증되지 않은 사용자가 로그인 안내 페이지로 잘못 리디렉션되던 문제를 수정했습니다.

## 4.88.0

*2026-08-24*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/237115/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/237115/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/237115/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/237115/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/237115/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/237115/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/237115/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/237115/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/237115/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/237115/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/237115/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/237115/checksums.txt))

### 업데이트

- [Docker Agent v1.124.0](https://github.com/docker/docker-agent/releases/tag/v1.124.0)
- Docker Offload `v0.6.13`
- [Docker Model Runner v1.2.8](https://github.com/docker/model-cli/releases/tag/v1.2.8)
- [containerd v2.3.3](https://github.com/containerd/containerd/releases/tag/v2.3.3)
- [Runc v1.4.3](https://github.com/opencontainers/runc/releases/tag/v1.4.3)

### 버그 수정과 개선

#### 모든 플랫폼

- Docker Desktop이 크래시 원인으로 실제 근본 오류 대신 `enable fsverity failed: operation not supported`를 보고하던 문제를 수정했습니다.
- Docker Desktop이 Resource Saver 모드일 때 **Settings**에서 하이퍼바이저 유형을 변경해도 적용되지 않던 버그를 수정했습니다.
- 'Localhost by default' 또는 'Localhost only' 설정을 사용할 때 `docker ps`가 보고하는 포트 바인딩이 활성 리스너를 정확히 반영하도록 수정하고, `127.0.0.1`과 함께 `[::1]` 루프백 리스너를 추가했습니다.
- Docker Desktop이 시작되거나 유휴 종료에서 깨어날 때 엔진 소켓은 있지만 아직 수신 대기하지 않으면 발생할 수 있던 HTTP 500 오류를 수정했습니다.
- `~/.docker/daemon.json`이 널 바이트로 손상되면(주로 설정을 저장하는 중의 크래시나 정전이 원인) Docker Desktop이 시작되지 못하던 버그를 수정했습니다. 이제 Docker Desktop은 기본 데몬 설정으로 자동 복구합니다.
- 설정의 Docker Engine 구성 편집기에서 잘못된 JSON을 입력하는 동안 유효성 검사 오류 메시지가 즉시 사라지던 문제를 수정했습니다.
- 컨테이너의 인바운드 네트워크 처리량이 초당 약 0.3 GB로 떨어지던 Docker VMM 회귀를 수정했습니다.
- Docker Desktop VM이 예기치 않게 종료될 때 표시되는 오류 메시지에 종료 상태 코드를 포함하고 크래시의 실제 근본 원인을 드러내도록 수정했습니다.

#### Mac

- 이제 Docker VMM이 호스트 메모리를 28GiB 넘게 사용할 수 있습니다.

#### Windows

- 사용자의 CLI 플러그인 폴더에 번들 버전보다 최신인 자체 업데이트된 CLI 플러그인(예: `docker scout` 또는 `docker agent`)이 이미 있을 때 Windows 자동 업데이트가 실패하던 문제를 수정했습니다.
- 사용자별 Windows 설치의 문제를 수정했습니다. 이제 Hyper-V, Windows 컨테이너 및 관련 설정이 올바르게 비활성화되고 회색으로 표시되어, 권한 있는 도우미 서비스를 사용할 수 없어 생기던 오작동을 방지합니다.

## 4.87.0

*2026-08-17*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/236836/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/236836/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/236836/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/236836/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/236836/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/236836/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/236836/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/236836/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/236836/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/236836/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/236836/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/236836/checksums.txt))

### 업데이트

- [Docker Agent v1.122.0](https://github.com/docker/docker-agent/releases/tag/v1.122.0)
- [Docker Buildx v0.36.1](https://github.com/docker/buildx/releases/tag/v0.36.1)
- Docker Offload `v0.6.10`
- [Docker Compose v5.4.0](https://github.com/docker/compose/releases/tag/v5.4.0)
- Linux kernel `v7.0.12`

### 버그 수정과 개선

#### 모든 플랫폼

- Docker Desktop이 다른 드라이브의 사용자 지정 디렉터리에 설치되어 있을 때 앱 내 업데이트가 `Source and destination path must have identical roots`로 실패하던 버그를 수정했습니다.
- 연결할 수 없는 업스트림 프록시 대신 대상 서버의 이름을 표시하던 오해의 소지가 있는 프록시 오류를 수정하고, 진단에 컴퓨터 전체 프록시 구성을 포함했습니다.
- 이전 업데이트가 실패한 뒤 업데이트가 `file exists` 오류로 계속 실패할 수 있던 버그를 수정했습니다.
- 시작 시 자동 로그인에 실패한 뒤 Gordon이 도구에 접근하지 못하고 오해의 소지가 있는 로그인 메시지를 표시하던 문제를 수정했습니다. Docker Desktop을 다시 시작할 필요가 없습니다.

#### Mac

- `libkrun` 엔진을 사용할 때 VM 종료 중에 나타날 수 있던 잘못된 `Docker Desktop encountered an unexpected error` 대화 상자를 수정했습니다.
- Apple Virtualization Framework를 사용하는 Docker Desktop VM이 새 연결을 연 직후 예기치 않게 중지되던 드문 크래시를 수정했습니다.

#### Windows

- Windows의 WSL 오류 복구에서 `HCS/0x80070569` 같은 오류에 구체적이고 실행 가능한 오류 메시지 대신 일반적인 대체 메시지가 표시되던 문제를 수정했습니다.
- Windows에서 자동 업데이트를 적용하는 사용자별 `.EXE` 설치가 `install-settings.json`을 올바른 사용자별 위치가 아닌 시스템 전체 경로에 쓰던 문제를 수정했습니다.
- Windows에서 `Get-NetConnectionProfile.json` 파일이 비어 있어 진단 번들에 네트워크 연결 프로필 데이터가 누락되던 문제를 수정했습니다.
- WSL이 인박스 선택적 구성 요소가 아닌 Microsoft Store를 통해 설치된 경우 Windows에서 Docker Desktop이 사용자에게 `wsl --update`를 실행하라고 반복해서 요청하던 버그를 수정했습니다.
- Linux 컨테이너 대신 Windows 컨테이너를 사용할 때 Resource Saver 설정 섹션이 잘못 표시되던 문제를 수정했습니다.
- Windows에서 하이퍼바이저로 Hyper-V를 선택했을 때 **Resources** 설정에서 디스크 이미지 사용량 제한이 숨겨지던 문제를 수정했습니다.
- Windows에서 사용자별 설치의 설치 관리자 로그가 진단 번들에 누락되던 문제를 수정했습니다.
- Hyper-V를 사용하는 Windows에서 가상 디스크 제한을 낮춰도 적용되지 않던 문제를 수정했습니다.
- Windows의 Docker VMM 백엔드에서 디스크 사용량 제한 슬라이더가 숨겨지고 무시되던 문제를 수정했습니다. 이제 **Settings** > **Resources** > **Advanced**에서 디스크 크기를 설정하고 강제할 수 있습니다.
- 사용자의 CLI 플러그인 폴더에 번들 버전보다 최신인 자체 업데이트된 CLI 플러그인(`docker scout` 또는 `docker agent`)이 이미 있을 때 Windows 자동 업데이트가 실패하던 문제를 수정했습니다.

## 4.86.0

*2026-08-10*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/236216/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/236216/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/236216/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/236216/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/236216/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/236216/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/236216/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/236216/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/236216/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/236216/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/236216/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/236216/checksums.txt))

### 업데이트

- [Docker Engine v29.7.2](../engine/release-notes/29.md#2972)
- [Docker Buildx v0.36.0](https://github.com/docker/buildx/releases/tag/v0.36.0)
- [Docker Scout CLI v1.24.0](https://github.com/docker/scout-cli/releases/tag/v1.24.0)
- [Docker Agent v1.119.0](https://github.com/docker/docker-agent/releases/tag/v1.119.0)

### 버그 수정과 개선

#### 모든 플랫폼

- Docker가 자체 개발한 컨테이너 최적화 하이퍼바이저로 Docker VMM Beta의 성능을 개선했습니다. Mac과 Windows에서 사용할 수 있습니다.
- 이제 Gordon은 도구 실패, 정책으로 차단된 작업, 루프 감지에 대해 일반적인 **Agent error** 대신 구체적인 오류 메시지를 표시합니다.
- 엔진 종료 중에 컨테이너 중지 타임아웃과 `unless-stopped` 재시작 정책이 지켜지지 않던 문제를 수정했습니다.
- 프록시를 환경 변수가 아닌 운영 체제에서 구성한 경우 Docker Desktop Dashboard에서 Docker Offload를 활성화하지 못하던 버그를 수정했습니다.
- 설정 파일이 매우 오래된 버전에서 작성된 사용자가 업그레이드한 뒤 시작할 때 발생하던 크래시를 수정했습니다.
- 호스트 모드 태스크 포트와 반복된 인그레스 포트 정의를 포함해, 자동 할당된 게시 포트를 사용하는 Swarm 서비스의 포트 포워딩을 수정했습니다.
- Gordon AI 에이전트의 도구 확인 UI에 세 가지 모드의 안전 시스템(Strict, Balanced, Autonomous)을 추가했습니다. 이 시스템은 이전의 승인/모두 허용 양자택일 대화 상자를 대체하며, 확인 시 위험 등급 레이블을 표시합니다.
- 앱을 실행할 때 'Waiting for the Docker Engine...' 화면이 잠깐 나타나거나 접근이 제한된 페이지에서 예기치 않게 벗어나는 등 잘못된 UI 콘텐츠가 순간적으로 표시되던 문제를 수정했습니다.
- 이제 VirtioFS로 공유한 AF_UNIX 소켓이 양방향(호스트에서 게스트로, 게스트에서 호스트로)으로 작동합니다.
- VM을 다시 시작하면 창 포커스를 빼앗던 버그를 수정했습니다.

#### Mac

- Enhanced Container Isolation을 사용하는 Kubernetes(kind) 클러스터가 Docker Desktop을 다시 시작한 뒤 복구되지 못할 수 있던 버그를 수정했습니다.
- Apple Silicon의 `inet` 테이블에서 nftables `fib` 표현식이 "Operation not supported"로 실패하던 문제를 수정했습니다.

#### Windows

- Windows 설치 관리자가 설정 파일이나 엔터프라이즈 정책 파일을 쓸 수 없었는데도 성공으로 보고하던 문제를 수정했습니다.
- Docker Desktop을 보조 로그온(run-as-user) 세션으로 실행할 때 Model Runner가 `CreateJobObject: Access is denied`로 시작되지 못하던 문제를 수정했습니다.
- Windows에서 업그레이드 중에 바이러스 백신 소프트웨어가 번들 7-Zip을 격리하지 않도록 7-Zip을 26.02로 업데이트했습니다.

#### Linux

- QEMU 바이너리 경로를 잘못 해석해 Linux arm64 호스트에서 Docker Desktop이 시작되지 못하던 문제를 수정했습니다.

### 보안

- `docker container cp`의 대상 경로 이탈 결함인 CVE-2026-17106을 해결했습니다.

## 4.85.0

*2026-08-03*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/235549/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/235549/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/235549/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/235549/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/235549/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/235549/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/235549/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/235549/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/235549/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/235549/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/235549/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/235549/checksums.txt))

### 업데이트

- [Docker AI Agent v1.115.0](https://github.com/docker/docker-agent/releases/tag/v1.115.0)

### 버그 수정과 개선

#### 모든 플랫폼

- 사용자가 분석을 비활성화한 경우에도 네이티브 크래시 보고서가 Bugsnag에 업로드되던 문제를 수정했습니다.
- 파일 쓰기 또는 편집 작업을 승인할 때 Gordon 확인 카드에서 파일 내용 미리보기와 diff가 숨겨지던 문제를 수정했습니다.
- 잘못된 `install-settings.json` 때문에 오류 대화 상자가 표시되기 전에 시작이 약 7분 지연되던 문제를 수정했습니다. 이제 오류가 즉시 나타납니다.
- Gordon의 플랜 모드가 첫 메시지 이후 알림 없이 빌드 모드로 되돌아가, 플랜 모드가 활성화된 것처럼 보이는데도 이후 턴이 전체 도구 접근 권한으로 실행되던 문제를 수정했습니다.
- 시작 시 `config.json`이 잘못되어 있으면 오류 대화 상자가 몇 초 안에 나타나지 않고 최대 7분까지 지연되던 문제를 수정했습니다.
- 컨테이너의 파일 감시자(inotify/fanotify)가 바인드 마운트에 있는 파일의 호스트 측 변경을 감지할 때 Docker Desktop을 멈추게 할 수 있던 Linux VM 커널 패닉을 수정했습니다.
- 콘솔에 JSON을 출력할 때 Docker Hardened Images CLI의 앰퍼샌드가 인코딩되던 문제를 수정했습니다.
- 설정을 불러오기 전에 확장 선택자가 기본적으로 활성화된 것으로 잘못 처리되어 시작 시 확장 관련 요청이 실패하던 버그를 수정했습니다.
- 과거의 다중 에이전트 Gordon 세션을 다시 불러올 때 하위 에이전트 메시지의 출처 정보가 사라져, 하위 에이전트 메시지가 메인 에이전트가 생성한 것처럼 보이던 문제를 수정했습니다.
- Gordon의 **Clean up Docker** 추천 프롬프트가 리소스를 제거하기 전에 정리 계획을 제안하고 사용자 확인을 기다리도록 수정해 의도하지 않은 삭제를 방지했습니다.
- Gordon AI 플랜 모드 토글의 표시 여부가 백엔드 지원을 정확히 반영하도록 수정했습니다. 연결된 에이전트가 플랜 기능을 선언한 경우에만 표시됩니다.

#### Windows

- Windows에서 Docker Desktop의 사용자별 설치를 제거할 때 hosts 파일을 되돌리려다 무단 접근 오류로 실패하던 버그를 수정했습니다.
- Windows의 Microsoft Store에서 Docker Desktop을 새로 설치할 때 사용자별 설치 모드를 기본값으로 추가해 관리자 권한이 필요 없도록 했습니다.
- `docker-users` 그룹이 없을 때 Docker Desktop이 크래시되던 문제를 수정했습니다. 이제 복구 가능한 그룹 구성원 자격 대화 상자를 표시합니다.

#### Linux

- Enhanced Container Isolation 컨테이너 안에서 호스트 바인드 마운트의 파일을 제거할 때 더 이상 "Value too large for data type"으로 실패하지 않습니다.

## 4.84.0

*2026-07-27*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/234817/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/234817/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/234817/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/234817/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/234817/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/234817/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/234817/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/234817/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/234817/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/234817/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/234817/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/234817/checksums.txt))

### 업데이트

- [Docker Agent v1.111.0](https://github.com/docker/docker-agent/releases/tag/v1.111.0)
- Kubernetes:

    - cri-dockerd v0.4.4

- [Docker Hardened Images CLI (`dhictl`) v0.0.7](https://github.com/docker-hardened-images/dhictl/releases/tag/v0.0.7)
- Docker Desktop CLI `v0.4.3`

### 버그 수정과 개선

#### 모든 플랫폼

- 잘못된 `~/.docker/config.json` 때문에 Docker Desktop이 높은 CPU/메모리 사용량을 보이며 멈추고 오류 대화 상자를 표시하지 않던 버그를 수정했습니다. 이제 Docker Desktop은 파일을 고치도록 안내하는 오류 대화 상자를 표시합니다.
- 일부 Docker Hardened Images 사용자 지정을 생성할 수 없던 버그를 수정했습니다.
- 관련 없는 자격 증명 ID를 삭제하면 Docker Hub OAuth 토큰이 실수로 지워져 사용자가 예기치 않게 로그아웃될 수 있던 버그를 수정했습니다.
- 이전에 `docker pull` 또는 `docker buildx build` 명령을 실행한 뒤 나타나던 Docker Scout CLI 힌트를 제거했습니다.

#### Windows

- Windows에서 비어 있거나 형식이 잘못된 `install-settings.json` 때문에 시작 시 Docker Desktop이 높은 CPU/메모리 사용량을 보이며 멈추고 오류 대화 상자를 표시하지 않던 버그를 수정했습니다.
- 이제 MSI 설치 관리자가 컴퓨터에 있는 Docker Desktop의 사용자별 설치를 감지하고, 해당 사용자의 이름을 알리는 명확한 메시지와 함께 설치를 차단합니다. MSI를 설치하려면 먼저 해당 사용자가 사용자별 Docker Desktop을 제거해야 합니다.
- Docker Desktop을 제거하는 중에 삭제가 중간에 실패하면 사용자가 자신의 애플리케이션 데이터 디렉터리에 영구적으로 접근하지 못하게 될 수 있던 버그를 수정했습니다.

## 4.83.0

*2026-07-20*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/234302/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/234302/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/234302/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/234302/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/234302/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/234302/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/234302/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/234302/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/234302/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/234302/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/234302/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/234302/checksums.txt))

### 업데이트

- Docker Desktop CLI `v0.4.2`
- [Docker Model Runner v1.2.6](https://github.com/docker/model-runner/releases/tag/v1.2.6)
- Docker Offload `v0.6.9`
- [Docker Agent v1.103.0](https://github.com/docker/docker-agent/releases/tag/v1.103.0)
- [Docker Compose v5.3.1](https://github.com/docker/compose/releases/tag/v5.3.1)
- Docker Desktop Build `v0.36.0`
- [Docker Engine v29.6.2](../engine/release-notes/29.md#2962)

### 버그 수정과 개선

#### 모든 플랫폼

- Windows에서 `install --user`를 사용해 컴퓨터별 Docker Desktop 설치를 사용자별 설치로 그 자리에서 마이그레이션하는 기능을 추가했습니다. 수동으로 제거하지 않아도 사용자 데이터가 보존됩니다.
- v1.36에서 `kubectl exec`와 `kubectl attach` 기능을 수정했습니다.
- Docker Engine 시작 실패가 근본 원인 대신 일반적인 `io: read/write on closed pipe` 오류로 보고되던 문제를 수정했습니다.
- 이미지가 많을 때 **Images** 보기에서 회수 가능한 크기가 한동안 **0 Bytes**로 표시되던 문제를 수정했습니다.
- 볼륨 목록이 크기순으로 올바르게 정렬되지 않던 문제를 수정했습니다.
- GPU 프로세스 크래시로 Docker Desktop Dashboard를 불러오지 못하던 문제를 수정했습니다. 이제 하드웨어 가속을 자동으로 비활성화하고 앱을 다시 시작합니다.
- 터미널에서 직접 실행한 `docker ai` 세션이 Docker Desktop을 다시 시작할 때 종료되던 문제를 수정했습니다.
- 시작 시 형식이 잘못된 `daemon.json`을 알림 없이 기본값으로 덮어써 사용자가 사용자 지정 데몬 구성을 잃던 문제를 수정했습니다.
- Gordon의 권한 대화 상자에 **Custom rules** 탭을 추가했습니다. 이제 특정 명령이나 MCP 도구에 대한 허용/거부 규칙을 추가할 수 있습니다.
- 사용자가 새 기능을 찾을 수 있도록 Gordon의 **Plan mode** 버튼, 모델 선택기, **Feedback/Issues** 버튼에 깜박이는 안내 배지를 추가했습니다.

#### Mac

- 오래된 `com.docker.virtualization` 프로세스 때문에 Docker Desktop이 `VZErrorInvalidVirtualMachineConfiguration` 오류와 함께 새 VM을 시작하지 못할 수 있던 문제를 수정했습니다.

#### Windows

- 델타 업데이트가 실패하면 사용자가 이전 버전에 머물게 되던 문제를 수정했습니다. 이제 자동으로 전체 설치 관리자로 대체합니다.
- 구성 요소 설치 단계가 실제로 실패했는데도 Windows MSI 설치 관리자가 성공으로 보고하던 문제를 수정했습니다.
- Docker Desktop 설치 중 DISM으로 Windows 기능을 활성화하는 동안 Windows 설치 마법사가 멈추던 문제를 수정했습니다.
- 관리자 설치 중에 필수 서비스가 등록되어 있지만 실행 중이 아닐 때 빈 창이 나타나거나 창이 멈추던 Windows 설치 관리자의 UI 스레드 교착 상태를 수정했습니다.
- Windows 설치 관리자가 Docker CLI 플러그인을 설치하지 못했는데도 알림 없이 성공으로 보고하던 문제를 수정했습니다.
- 이전에 설치된 CLI 플러그인을 다시 연결하지 못했을 때 Windows 설치 관리자가 해당 플러그인을 삭제하던 문제를 수정했습니다.
- 레지스트리 정책 다운로드 실패가 알림 없이 무시되던 버그를 수정했습니다. 이제 관리자 도우미가 0이 아닌 코드로 종료되면 오류가 제대로 보고됩니다.
- Windows 설치 관리자가 기본적으로 사용자별 설치를 선택하도록 변경했습니다.
- WSL 2.6.x 이상에서 0바이트 프록시 바이너리 때문에 Docker Desktop이 사용자 배포판에서 작동하지 않고 **Permission denied** 또는 **Exec format error**가 발생하던 WSL 통합 문제를 수정했습니다.
- Resource Saver가 VM을 중지한 뒤 통합된 WSL 배포판에서 Docker CLI가 작동하지 않던 문제를 수정했습니다. 이제 WSL 통합이 활성화되어 있는 동안 VM이 계속 실행되며, 통합을 활성화하면 VM이 깨어납니다. [docker/desktop-feedback#522](https://github.com/docker/desktop-feedback/issues/522)를 수정합니다.

## 4.82.0

*2026-07-13*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/233772/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/233772/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/233772/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/233772/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/233772/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/233772/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/233772/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/233772/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/233772/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/233772/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/233772/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/233772/checksums.txt))

### 업데이트

- [Docker Compose v5.3.0](https://github.com/docker/compose/releases/tag/v5.3.0)
- [Docker Agent v1.98.0](https://github.com/docker/docker-agent/releases/tag/v1.98.0)
- [Docker Scout CLI v1.23.1](https://github.com/docker/scout-cli/releases/tag/v1.23.1)

### 버그 수정과 개선

#### 모든 플랫폼

- Gordon 응답에 좋아요와 싫어요 피드백 버튼을 추가했습니다. 채팅에서 바로 답변을 평가하거나 문제를 보고할 수 있습니다.
- Docker Desktop이 생성한 컨테이너의 중지 타임아웃이 Docker Engine 기본값이 아닌 1초로 설정되어 `docker stop`이 프로세스를 너무 빨리 종료하던 버그를 수정했습니다.
- 공장 초기화를 해도 MCP Toolkit 프로필, 카탈로그, 권한 부여가 지워지지 않던 문제를 수정했습니다.
- Gordon에서 선택한 좋아요/싫어요 피드백 버튼이 선택 후에도 시각적으로 구분되지 않던 문제를 수정했습니다.
- 공장 초기화를 해도 다운로드한 LLM 모델이 지워지지 않던 문제를 수정했습니다.
- 에이전트가 정보 요청(elicitation)으로 자유 텍스트 입력을 요청하면 Gordon 채팅 영역이 비어 버리던 버그를 수정했습니다.
- 클러스터 생성이나 삭제를 확인한 직후 Kubernetes 화면에 진행 상황 UI가 바로 나타나지 않던 지연을 수정했습니다.
- Docker Desktop을 다시 시작한 뒤 Kubernetes kind 클러스터가 **Failed to get API server port** 오류로 시작되지 못하던 버그를 수정했습니다.
- `docker pass`의 `ls` 명령이 이제 모든 플랫폼에서 일관되게 동작합니다.
- 로그인 강제 정책으로 로그아웃된 사용자에게 로그아웃된 이유에 대한 명확한 설명 대신 일반적인 로그인 메시지가 표시되던 문제를 수정했습니다.

#### Mac

- 백엔드가 예기치 않게 종료된 뒤 Docker Desktop 자식 프로세스가 남아 있을 수 있던 문제를 수정했습니다.
- 홈 디렉터리 경로가 길어 Unix 소켓 경로가 OS 길이 제한을 초과하는 사용자에게서 Docker Desktop이 시작되지 못하던 문제를 수정했습니다.
- vsock 리스너가 실패하면 명확하고 실행 가능한 복구 대화 상자 대신 알기 어려운 크래시가 표시되던 문제를 수정했습니다.

#### Windows

- 진단 번들에 `.log` 파일이 누락되던 문제를 수정했습니다. 이제 Docker Desktop 서비스 로그가 포함됩니다.
- 전력과 CPU 사용량을 줄이기 위해 Docker Desktop 백그라운드 프로세스의 우선순위를 낮추고 유휴 상태에서 Windows 효율성 모드를 활성화했습니다.
- Docker Desktop을 설치한 사용자가 아닌 다른 사용자가 실행할 때 Hyper-V에서 공장 초기화를 해도 컨테이너와 이미지가 남던 문제를 수정했습니다.
- wsl-bootstrap 프로세스가 예기치 않게 실패할 때 WSL 엔진 시작이 몇 분 동안 멈추던 문제를 수정했습니다. 이제 오류를 신속하게 표시합니다.
- 성공한 설치가 잘못 롤백되어 자동 업데이트 후 Docker Desktop이 '연결 중' 상태에 멈출 수 있던 문제를 수정했습니다.
- Windows Hyper-V에서 vsock 리스너가 실패하면 명확하고 실행 가능한 복구 대화 상자 대신 알기 어려운 크래시가 표시되던 문제를 수정했습니다.
- 시작 직후 `com.docker.service`에 연결하면 **File not found** 오류가 발생할 수 있던 경쟁 상태를 수정했습니다.
- 백그라운드 자동 업데이트 중에 그래픽 설치 관리자 창이 잠깐 나타나던 문제를 수정했습니다. 이제 업데이트가 조용히 실행됩니다.
- 업데이트 중에 다운로드한 설치 관리자를 실행하기 전에 Authenticode 서명을 검증해 보안을 개선했습니다.
- 진단 출력에 누락되거나 비활성화된 Windows 기능의 설명이 표시되지 않던 문제를 수정했습니다.
- 전체 설치 과정에서 0%부터 100%까지 매끄럽게 진행되는 하나의 연속된 진행률 표시줄로 설치 관리자 진행 화면을 개선했습니다.
- `HOME` 환경 변수가 설정되지 않았을 때 바인드 마운트 경로의 `~`가 홈 디렉터리로 올바르게 해석되지 않던 문제를 수정했습니다.

#### Linux

- 홈 디렉터리 경로가 길어 Unix 소켓 경로가 OS 길이 제한을 초과하는 사용자에게서 Docker Desktop이 시작되지 못하던 문제를 수정했습니다.

## 4.81.0

*2026-07-06*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/232925/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/232925/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/232925/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/232925/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/232925/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/232925/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/232925/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/232925/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/232925/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/232925/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/232925/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/232925/checksums.txt))

### 업데이트

- [Docker Model Runner v1.2.5](https://github.com/docker/model-runner/releases/tag/v1.2.5)
- [Docker Agent v1.88.1](https://github.com/docker/docker-agent/releases/tag/v1.88.1)
- Docker Offload `v0.6.7`
- [Docker Compose v5.2.0](https://github.com/docker/compose/releases/tag/v5.2.0)
- [Docker Scout CLI v1.22.0](https://github.com/docker/scout-cli/releases/tag/v1.22.0)
- [DHI CLI (`dhictl`) v0.0.5](https://github.com/docker-hardened-images/dhictl/releases/tag/v0.0.5)

### 버그 수정과 개선

#### 모든 플랫폼

- Docker Desktop Dashboard에서 볼륨, 이미지, 컨테이너를 불러오지 못하던 오류를 수정했습니다.
- 사용 중단된 `cagent` 바이너리를 Docker Desktop에서 제거했습니다. 대신 `docker agent`를 사용하세요.
- 이제 Kubernetes kind 클러스터가 Registry Access Management와 함께 작동합니다.
- 버전 자릿수가 바뀌는 버전 간에 업그레이드할 때(예: 4.9.x에서 4.10.x로) 로그인/업데이트 메시지가 표시되지 않던 버그를 수정했습니다.
- Ask Gordon에서 도구 호출 권한 대화 상자가 채팅 보기를 가리던 문제를 수정했습니다. 이를 인라인 승인 카드로 대체해 승인하거나 거부하기 전에 Gordon의 전체 메시지를 읽을 수 있습니다.
- 공장 초기화 중과 같이 빌드 서비스가 크래시되면 Docker Desktop이 종료될 수 있던 드문 경우를 수정했습니다.
- 모든 컨테이너에 1초 타임아웃을 강제하는 프록시 수준의 재정의 때문에 정상 작동 중에 컨테이너가 사용자가 구성한 중지 타임아웃을 무시하던 문제를 수정했습니다.

#### Mac

- 사용자 환경에 매우 긴 환경 변수가 있을 때 Docker Desktop이 시작되지 못하던 문제를 수정했습니다.
- `__DATA_CONST` 세그먼트에 `SG_READ_ONLY`가 설정되지 않아 시스템 링커가 실행 파일을 불러오지 못하면서 Intel 컴퓨터에서 발생하던 Docker Offload 크래시를 수정했습니다. [docker/desktop-feedback#471](https://github.com/docker/desktop-feedback/issues/471)을 수정합니다.

#### Windows

- Windows에서 Docker Desktop을 중지하면 게스트의 정상 종료를 기다리지 않고 Hyper-V VM을 즉시 강제로 끄던 문제를 수정해 데이터 손상 위험을 줄였습니다.
- Windows에서 잘못된 프록시 URL 스킴으로 인한 TLS 핸드셰이크 오류 때문에 `dockerd`가 로컬 HTTPS 프록시를 통해 연결하지 못하던 버그를 수정했습니다.
- 대상 버전이 이미 설치된 뒤 Windows 업데이트가 다시 실행되면 되돌려지고 **Mismatch patch version** 오류가 표시되던 문제를 수정했습니다.
- WSL에서 실행할 때 Resource Saver가 Docker 엔진을 중지하지 않던 문제를 수정했습니다.
- Windows on Arm처럼 Synchronized File Shares eBPF 프로브를 연결할 수 없는 WSL2 커널에서 Docker Desktop이 시작되지 못하던 회귀를 수정했습니다. [docker/desktop-feedback#470](https://github.com/docker/desktop-feedback/issues/470)을 수정합니다.

#### Linux

- 초기화한 뒤 Docker Desktop이 시작되지 못하던 버그를 수정했습니다.

## 4.80.0

*2026-06-29*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/232116/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/232116/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/232116/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/232116/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/232116/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/232116/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/232116/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/232116/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/232116/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/232116/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/232116/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/232116/checksums.txt))

### 업데이트

- Docker Offload `v0.6.6`
- [Docker Buildx v0.35.0](https://github.com/docker/buildx/releases/tag/v0.35.0)
- [Docker Model Runner v1.2.4](https://github.com/docker/model-runner/releases/tag/v1.2.4)
- [containerd v2.2.5](https://github.com/containerd/containerd/releases/tag/v2.2.5)
- [Docker Engine v29.6.1](../engine/release-notes/29.md#2961)
- [Runc v1.3.6](https://github.com/opencontainers/runc/releases/tag/v1.3.6)
- Kubernetes v1.36.1

    - CNI 플러그인 v1.9.1
    - cri-tools v1.35.0
    - cri-dockerd v0.3.25

- Kubernetes 이미지를 업데이트했습니다.

    - Kubeadm:

        - `docker/desktop-storage-provisioner:v4.0`
        - `docker/desktop-vpnkit-controller:v4.0`
        - `docker/desktop-kubernetes-etcd:3.6.8-0`
        - `docker/desktop-kubernetes-coredns:v1.14.2`
        - `docker/desktop-kubernetes-pause:3.10.2`
        - `docker/desktop-kubernetes-apiserver:v1.36.1`
        - `docker/desktop-kubernetes-controller-manager:v1.36.1`
        - `docker/desktop-kubernetes-scheduler:v1.36.1`
        - `docker/desktop-kubernetes-proxy:v1.36.1`

    - Kind:

        - `docker/desktop-containerd-registry-mirror:v0.0.4`
        - `docker/desktop-cloud-provider-kind:v0.6.0`
        - `envoyproxy/envoy:v1.36.7`

### 버그 수정과 개선

#### 모든 플랫폼

- 실험적 `docker sandbox` 플러그인을 제거했습니다. [`docker sbx`](../sandboxes-cli/index.md)로 마이그레이션하세요.
- 디스크 공간이 부족할 때 공간을 확보하고 다시 시작하도록 안내하는 명확한 **Disk full** 메시지 대신 일반적인 오류 대화 상자가 표시되던 문제를 수정했습니다.
- 클라우드 컨텍스트가 활성화된 상태에서 `docker -c desktop-linux`를 사용하면 명령이 로컬 데스크톱 Linux 엔진 대신 클라우드 엔진으로 알림 없이 전달되던 문제를 수정했습니다.
- 유휴 종료 후, 특히 Enhanced Container Isolation이 활성화되어 있을 때 백엔드가 중지된 VM을 실행 중으로 잘못 보고하던 버그를 수정했습니다.
- 자동 다운로드를 활성화한 사용자에게 업데이트를 설치할 준비가 되었을 때가 아니라 업데이트가 제공될 때 알림이 가던 OS 업데이트 알림 시점 문제를 수정했습니다.

#### Mac

- 레거시 osxfs 파일 공유를 제거했습니다. 아직 osxfs를 사용하는 사용자는 VirtioFS로 마이그레이션됩니다.
- (가짜) 파일 소유권 변경을 호스트에 유지하지 않도록 해 VirtioFS 파일 공유 성능을 높였습니다. `chown` 호출은 성공하지만 `stat`에는 영향을 주지 않습니다.

#### Windows

- 이전에 중단된 설치에서 남은 파일이 대상 디렉터리에 있으면 Windows 설치 관리자가 실패하던 문제를 수정했습니다.
- Windows에서 Docker Desktop을 업그레이드하면 `wsl --shutdown`으로 관련 없는 WSL 배포판까지 불필요하게 종료하고 등록을 해제하던 문제를 수정했습니다.
- Windows에서 일시 중단 또는 종료 중 상태를 잠시 거치는 작업이 실패로 잘못 보고되던 Hyper-V 작업의 가짜 실패를 수정했습니다.
- 배포판 간 WSL 마운트가 `noexec`로 구성된 컴퓨터에서 WSL 엔진이 **Permission denied** 오류로 시작되지 못하던 문제를 수정했습니다.
- Windows에서 관리자가 프록시 구성을 잠갔는데도 최종 사용자가 `NO_PROXY` 제외 목록을 재정의할 수 있던 문제를 수정했습니다.
- Windows에서 시작에 실패하면 Docker Desktop이 알림 없이 사라지던 문제를 수정했습니다. 이제 오류 대화 상자가 표시됩니다.
- Windows에서 오래된 wsl.exe가 --version 플래그를 지원하지 않을 때 Docker Desktop이 WSL 업데이트 복구로 안내하는 대신 일반적인 엔진 시작 실패를 표시하던 문제를 수정했습니다.

## 4.79.0

*2026-06-22*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/230596/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/230596/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/230596/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/230596/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/230596/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/230596/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/230596/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/230596/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/230596/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/230596/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/230596/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/230596/checksums.txt))

### 업데이트

- [Docker Agent v1.79.0](https://github.com/docker/docker-agent/releases/tag/v1.79.0)
- `docker pass` v0.1.5
- Docker Desktop CLI v0.4.1
- Docker Offload v0.6.4 

### 버그 수정과 개선

#### 모든 플랫폼

- Gordon 개선 사항:

    - **Containers**, **Images**, **Volumes**, **Builds** 탭의 Ask Gordon 메뉴에 상황에 맞는 추천 질문을 추가했습니다. 항목에 문제가 있을 때는 관련 진단을 먼저 표시합니다.
    - 대화 내용을 가린 미리보기와 함께 문제를 보고하거나 제품 피드백을 공유할 수 있도록 Gordon에 **Give feedback** 링크를 추가했습니다.
    - Gordon의 사이드바 검색 입력란에 검색어를 입력할 때 첫 키 입력에서 나타나던 React 경고를 수정했습니다.

- Docker Engine 설정 편집기를 처음 열 때 서식이 적용된 JSON 대신 축소된 JSON이 표시되던 문제를 수정했습니다.
- VM이 유휴 종료에서 깨어난 직후의 Docker API 호출에서 발생하던 잘못된 500 오류를 수정했습니다.
- 이전에 번들로 제공된 바이너리의 남은 심볼릭 링크 때문에 발생하던 잘못된 'Integrity issue detected' 알림을 수정했습니다.
- 현재 사용자가 `docker-users` 그룹의 구성원이 아닐 때 표시되는 오류 화면의 깨진 문서 링크를 수정했습니다.
- NVIDIA 같은 통합이 올바르게 작동하지 않게 하던 `/app/settings/grouped` API의 호환성을 깨는 변경을 수정했습니다.
- Gordon 시작 페이지의 SVG 애니메이션 때문에 macOS Retina 디스플레이에서 CPU 사용량이 높아지던(~30%) 문제를 수정했습니다.
- OAuth 네트워크 오류가 발생하면 Docker Desktop이 사용자를 로그아웃된 것으로 잘못 표시하던 문제를 수정했습니다.
- OAuth로 로그인한 뒤 UI에 사용자 이름과 이메일이 표시되지 않던 문제를 수정했습니다.
- QEMU를 v10.2.3으로 업데이트했습니다.
- **Logs** 보기 개선 사항

    - 복사 버튼을 추가했습니다. 현재 타임스탬프 표시 설정에 따라, 필터링되어 보이는 모든 로그를 한 번에 복사하거나 마우스를 올려 개별 로그 항목을 복사할 수 있습니다.
    - 재구성한 레이아웃, 이제 컨테이너 선택과 빌드 로그 표시 여부까지 저장하는 필터 사전 설정, 컨테이너 필터 상태를 유지하는 기능으로 도구 모음을 개선했습니다.
    - 로그를 지우는 기능을 추가했습니다.
    - **copy**와 **expand**/**collapse** 버튼을 가로로 스크롤해도 계속 보이는 하나의 고정 열로 합치고, **copy**가 실수로 행 세부 정보 창을 여닫던 문제를 수정했습니다.

- 변조 감지 기능과 함께 사용자 자신의 디렉터리에 정책을 가져와 캐시하도록 Registry Access Management 정책 다운로드를 수정해 `permission denied` 오류를 방지했습니다.

#### Windows

- 부트스트랩이 강제 종료되어 오래된 rootfs 마운트가 남으면 WSL의 Docker Desktop이 'is already mounted' 오류로 시작되지 못하던 버그를 수정했습니다.
- Windows에서 백엔드가 크래시되었거나 강제 종료되었을 때 "Quit Docker Desktop"을 클릭해도 아무 효과가 없던 문제를 수정했습니다.
- Windows에서 예기치 않은 종료나 크래시 후 Docker Desktop 프로세스가 고아 프로세스로 남을 수 있던 문제를 수정했습니다.
- Windows에서 WSL 가상 머신이 종료되지 않은 상태로 그 자리에서 업그레이드한 뒤 "Starting the Docker Engine…"에서 멈추던 문제를 수정했습니다.
- Windows의 트레이 아이콘이 시스템 작업 표시줄 테마와 맞지 않던 문제를 수정했습니다. 이제 올바른 밝은 아이콘이나 어두운 아이콘이 표시됩니다.
- Windows에서 백엔드 시작 오류가 로그 파일에만 기록되고 알림 없이 실패하던 문제를 수정했습니다. 이제 Docker Desktop이 시작되지 못하면 오류 대화 상자가 표시됩니다.

## 4.78.0

*2026-06-15*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/229452/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/229452/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/229452/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/229452/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/229452/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/229452/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/229452/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/229452/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/229452/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/229452/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/229452/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/229452/checksums.txt))

### 업데이트

- [Docker Agent v1.73.0](https://github.com/docker/docker-agent/releases/tag/v1.73.0)
- `docker pass` v0.1.4
- [Credential helpers v0.9.8](https://github.com/docker/docker-credential-helpers/releases/tag/v0.9.8)

### 버그 수정과 개선

#### 모든 플랫폼

- Docker Desktop Dashboard에서 로그를 스트리밍하는 동안 Docker Desktop이 응답하지 않거나 크래시되게 하던 메모리 부족 크래시를 수정했습니다.
- 멈추거나 일시적으로 실패한 다운로드를 다시 시도하고 일부만 다운로드된 파일에서 이어받도록 해 업데이트 안정성을 개선했습니다.
- Gordon 도구 호출에 실시간 스트리밍 출력을 추가했습니다. `docker compose up`처럼 오래 실행되는 명령이 완료될 때까지 기다리지 않고 STDOUT/STDERR를 실시간으로 표시합니다.
- **Logs** 보기에 색상으로 구분된 레이블을 추가했습니다. 로그 그리드와 컨테이너 필터 드롭다운 모두에서 각 컨테이너와 빌드 소스를 고유한 색상으로 구분할 수 있습니다.
- Docker Desktop VM이 시작되지 못할 때의 오류 메시지를 개선했습니다. 이제 일반적인 **Use of closed network connection** 대신 근본적인 `VirtualizationFramework` / `libkrun` 원인을 표시합니다.
- Docker Desktop이 Resource Saver 모드일 때 Docker CLI 오류 메시지가 사람이 읽을 수 있는 텍스트 대신 원시 JSON으로 표시되던 버그를 수정했습니다.
- **Logs** 보기에서 컨테이너 필터를 선택 해제할 때 발생하던 크래시를 수정했습니다.
- 문제 해결 팝오버에서 지원 페이지를 열면 가상화 없음 재정의 화면으로 대체되던 문제를 수정했습니다.
- 베어 메탈 EC2 인스턴스(예: `g4dn.metal`)에서 Docker Desktop이 **Nested virtualization not supported** 오류로 시작되지 못하던 문제를 수정했습니다.
- 바이러스 백신 소프트웨어가 파일 잠금을 유지해 발생하는 일시적인 이름 변경 실패에 대응하도록 재시도 지연 시간을 늘렸습니다.
- 이제 Gordon은 Docker 서비스로 나가는 HTTPS가 차단되면 일반적인 에이전트 오류 대신 VPN, 프록시 또는 방화벽 설정을 확인하라는 안내와 함께 명확한 네트워크 오류 메시지를 표시합니다.
- 모델을 명시적으로 선택하지 않은 세션에서 Gordon AI 모델 선택기가 **Default** 대신 내부 모델 식별자를 잘못 표시하던 문제를 수정했습니다.

#### Windows

- 그 자리에서 업그레이드한 뒤 Docker Desktop이 **Starting the Docker Engine…** 단계에서 멈추던 문제를 수정했습니다.
- 실패한 업데이트가 이전 버전으로 되돌려진 뒤 Docker Desktop이 다시 시작되지 않던 버그를 수정했습니다.
- 델타 업데이트를 준비하지 못하던 문제를 수정했습니다.
- Hyper-V에서 엔진이 유휴 종료되거나 일시 중지된 뒤 Docker 명령(예: `docker login`)이 첫 시도에서 실패하던 문제를 수정했습니다.
- Windows에서 WSL이 설치되어 있지 않을 때 Docker Desktop이 명확하고 실행 가능한 오류 메시지 대신 일반적인 엔진 시작 실패를 표시하던 문제를 수정했습니다.

## 4.77.0

*2026-06-08*

### 새 기능

- 이제 **Logs** 보기에서 로그 데이터를 내보낼 수 있습니다.

### 업데이트

- Docker Offload v0.6.3
- [Docker Buildx v0.34.1](https://github.com/docker/buildx/releases/tag/v0.34.1)
- [Docker Agent v1.70.0](https://github.com/docker/docker-agent/releases/tag/v1.70.0)
- [Docker MCP gateway v0.42.2](https://github.com/docker/mcp-gateway/releases/tag/v0.42.2)
- `docker pass` v0.1.2 
- [containerd v2.2.4](https://github.com/containerd/containerd/releases/tag/v2.2.4)
- [DHI CLI (`dhictl`) v0.0.4](https://github.com/docker-hardened-images/dhictl/releases/tag/v0.0.4)
- [Docker Engine v29.5.3](../engine/release-notes/29.md#2953)

### 버그 수정과 개선

#### 모든 플랫폼

- 바이러스 백신 소프트웨어가 파일 잠금을 유지해 발생하는 일시적인 이름 변경 실패에 대응하도록 재시도 지연 시간을 늘렸습니다.
- 이제 Marketplace 확장을 태그 대신 고정된 매니페스트 다이제스트로 설치하고 업데이트해, 게시 후 태그가 변경되는 것으로부터 보호합니다.
- 정보 창에 Buildx 버전 정보를 추가했습니다.
- **Logs** 검색 창에 대소문자 구분 토글을 추가했습니다. 대소문자를 구분하지 않는 로그 필터링(기본값)과 구분하는 로그 필터링을 전환할 수 있습니다.
- **Logs** 보기 그리드에서 마우스 휠 스크롤이 작동하지 않던 버그를 수정했습니다.
- SIGINT나 SIGTERM으로 정상 종료할 때 백엔드가 오류 코드 150으로 잘못 종료되어 거짓 실패 신호를 일으키던 문제를 수정했습니다.
- Docker Desktop에 번들로 포함된 `hub-tool` 바이너리를 제거했습니다.
- Gordon의 MCP OAuth 권한 부여 채팅 말풍선에 작동하는 **Authenticate** 및 **Cancel** 버튼을 추가했습니다. MCP 서버의 OAuth 로그인 흐름을 완료하거나 거부할 수 있습니다.
- `docker pass`에 새 명령 두 개를 추가했습니다.

    - 호스트 명령에 시크릿을 주입하려면 `docker pass run`을 사용합니다.
    - 동적 플러그인 관리에는 `docker pass plugins`를 사용합니다.

- Enhanced Container Isolation(ECI)이 활성화된 컨테이너로 `docker cp`를 실행하면 파일 소유권이 `nobody:nogroup`으로 설정되던 회귀를 수정했습니다.

#### Windows

- Windows에서 WSL 배포판 등록에 실패해 디스크에 VHDX가 남으면 Docker Desktop이 **Starting the Docker Engine...** 단계에서 멈추던 문제를 수정했습니다.
- Windows 컨테이너 모드에서 백엔드 종료가 멈춰 Docker Desktop이 종료되는 데 오래 걸리거나 깔끔하게 종료되지 못하던 문제를 수정했습니다.

## 4.76.0

*2026-06-01*

### 새 기능

- 이제 Docker Model Runner가 레지스트리 미러를 지원합니다.

### 업데이트

- [Docker Desktop Build v0.35.0](https://github.com/docker/desktop-build/releases/tag/v0.35.0)
- [Docker Agent v1.62.0](https://github.com/docker/docker-agent/releases/tag/v1.62.0)
- [NVIDIA Container Toolkit v1.19.1](https://github.com/NVIDIA/nvidia-container-toolkit/releases/tag/v1.19.1)
- [Docker Compose v5.1.4](https://github.com/docker/compose/releases/tag/v5.1.4)
- Docker Offload v0.5.93
- [Docker Scout CLI v1.21.0](https://github.com/docker/scout-cli/releases/tag/v1.21.0)
- `docker pass` v0.0.29

### 보안

- 컨테이너가 바인드 마운트된 호스트 폴더에 깊이 중첩된 디렉터리를 만들고 `dentry` 무효화 이벤트를 일으킬 때 `grpcfuse` 커널 모듈의 무제한 재귀로 발생하던 VM 패닉인 [CVE-2026-8936](https://www.cve.org/CVERecord?id=CVE-2026-8936)을 해결했습니다.

### 버그 수정과 개선

#### 모든 플랫폼

- `docker sbom` 명령은 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 대신 [`docker scout sbom command`](../reference/cli/docker/scout/sbom.md)를 사용하세요.
- **Resource Saver**가 활성화되어 있을 때 Docker Engine에서 발생하던 경쟁 상태를 수정했습니다.
- `kind` 클러스터를 삭제할 때마다 익명 Docker 볼륨이 누수되어 고아 볼륨이 쌓이던 버그를 수정했습니다.
- **All Logs** 그리드의 열 크기 조정을 수정했습니다. 이제 **Timestamp**와 **Object** 열이 예기치 않게 넓어지지 않으며, 탐색 세션이 바뀌어도 열 너비가 유지됩니다.
- 기본 파일 시스템이 정상인데도 VM 디스크 크기 조정 작업에서 오류가 발생하면 Docker Desktop이 시작되지 못하던 문제를 수정했습니다.
- Docker Desktop을 종료할 때 멈추던 문제를 수정했습니다.
- Docker Offload를 중지하거나 시작한 뒤 Docker Desktop Dashboard에서 CPU와 RAM 리소스 합계가 0으로 멈춰 표시될 수 있던 버그를 수정했습니다.
- Gordon에서 최종 답변 텍스트가 응답 말풍선으로 이동하기 전에 작업 그룹 안에 잠깐 나타나던 깜박임을 수정했습니다.
- 로그아웃과 토큰 새로 고침 작업이 동시에 일어날 때 발생할 수 있던 데몬 패닉을 수정했습니다.
- 볼륨이 여러 개인 컨테이너에 대해 **Volumes** 보기가 잘못된 마운트 대상을 표시하던 버그를 수정했습니다.
- 이제 `docker pass`의 `set` 명령에 `--force` 플래그가 있습니다.
- 이제 `docker --help`에 `docker pass`가 표시됩니다.
- 유휴 중지된 엔진을 외부 API 호출로 다시 시작한 뒤 컨테이너, 이미지, 네트워크, 볼륨, 플러그인에 대해 오래된 API 캐시 응답(합성된 404)이 반환되던 문제를 수정했습니다.
- 빌드를 선택한 직후 **Builds** 보기의 **Delete** 버튼이 바로 보이지 않을 수 있던 버그를 수정했습니다. [docker/desktop-feedback#329](https://github.com/docker/desktop-feedback/issues/329)와 [docker/desktop-feedback#330](https://github.com/docker/desktop-feedback/issues/330)을 수정합니다.
- Enhanced Container Isolation(ECI)이 활성화되어 있을 때 시간 네임스페이스를 사용할 수 없던 문제를 수정했습니다.

#### Windows

- `--quiet` 설치 관리자 플래그가 자동 설치 중에 설치 유형 대화 상자를 숨기지 않던 회귀를 수정했습니다.
- Windows에서 끝에 줄바꿈이 있는 오래된 PID 파일 때문에 남아 있는 데몬을 종료하지 못해 Windows 컨테이너 모드를 구성할 수 없던 버그를 수정했습니다.
- Windows에서 다른 설치 관리자 인스턴스가 이미 실행 중일 때 업데이트를 시작하면 구체적인 메시지 대신 일반적인 오류가 표시되던 문제를 수정했습니다.
- Windows에서 휴리스틱 설치 관리자 감지 때문에 설치 관리자와 업데이터 실행 파일이 UAC 권한 상승 메시지를 잘못 표시하던 문제를 수정했습니다.
- Windows 컨테이너 모드로 실행할 때 트레이 메뉴에 구분선이 이중으로 표시되던 문제를 수정했습니다.
- Windows Hyper-V에서 `docker run -p 0:N`이 HNS가 예약한 포트를 할당해 바인드 오류를 일으킬 수 있던 포트 바인딩 실패를 수정했습니다.
- 영어가 아닌 Windows 시스템(예: GBK 인코딩을 사용하는 중국어 Windows)의 로그에서 taskkill 오류 메시지가 깨지던 문제를 수정했습니다.
- WSL2 ISO 캐시가 무제한으로 커지던 문제를 수정했습니다. 이제 새 버전을 설치하면 이전 `docker-desktop.iso`와 `docker-wsl-cli.iso` 항목이 제거됩니다. [docker/desktop-feedback#419](https://github.com/docker/desktop-feedback/issues/419)를 수정합니다.

## 4.75.0

*2026-05-26*

### 업데이트

- Docker Offload v0.5.92
- [Docker Engine v29.5.2](../engine/release-notes/29.md#2952)
- [Docker Buildx v0.34.0](https://github.com/docker/buildx/releases/tag/v0.34.0)

### 버그 수정과 개선

#### 모든 플랫폼

- Docker Scout 보기를 제거하고 Scout 관련 OS 알림과 알림 팝업을 비활성화했습니다.
- ECI로 보호되는 컨테이너에서 시간 네임스페이스 지원을 추가했습니다.
- `http_proxy` 환경 변수 때문에 kind 클러스터가 로컬 이미지를 풀하지 못할 수 있던 버그를 수정했습니다.
- VM이 유휴 종료에서 깨어난 직후 첫 Docker API 호출에서 발생할 수 있던 `500 Internal Server Error`를 수정했습니다.
- 상대 URL이 잘못된 `app://` 스킴 URL로 해석되어 Docker Hub 이미지 설명의 이미지가 깨지던 문제를 수정했습니다.

#### Mac

- 업데이트 실패로 Docker Desktop이 스테이징 디렉터리에서 실행 중일 때 시작 시 나타나는 경고 대화 상자를 추가했습니다. 새 설치 파일을 다운로드하는 링크도 추가했습니다.

#### Windows

- 기본 배포판과의 WSL 통합이 비활성화되었습니다. 이를 변경하려면 **Settings**로 이동하세요.
- Hyper-V 백엔드를 사용하는 Windows에서 파일 공유 동의 메시지를 수락할 때 `docker compose up`이 `EOF` 오류로 실패하던 버그를 수정했습니다.
- 설치 중에 백엔드 모드를 잘못 감지하거나 예기치 않은 디렉터리를 만들 수 있던 Windows 설치 관리자 버그를 수정했습니다.

## 4.74.0

*2026-05-19*

### 새 기능

- [Gordon](../ai/gordon/index.md)이 이제 정식 출시되었습니다. 새 사용량 요금제도 제공됩니다. 유료 Gordon 요금제를 사용하면 사용량 한도가 높아집니다.

### 업데이트

- Docker Offload v0.5.89
- [Docker Agent v1.57.0](https://github.com/docker/docker-agent/releases/tag/v1.57.0)
- [Credential helpers v0.9.7](https://github.com/docker/docker-credential-helpers/releases/tag/v0.9.7)
- `docker pass` v0.0.26

### 버그 수정과 개선

#### 모든 플랫폼

- 시작 메뉴에서 실행할 때 Docker Desktop 자체의 Electron 도우미 프로세스(GPU, 렌더러, 유틸리티)를 남아 있는 프로세스로 잘못 감지해 시작 시 종료하면서 크래시 루프를 일으키던 버그를 수정했습니다.
- Docker Desktop을 다시 시작하면 Logs 보기 표시 설정의 **View build logs** 토글이 사용자의 기본 설정을 유지하지 않고 초기화되던 문제를 수정했습니다.
- 이제 Docker Extensions가 기본적으로 비활성화됩니다.

#### Mac

- 컨테이너가 Swarm 오버레이 네트워크에도 연결되어 있을 때 게시된 포트에 접근할 수 없던 문제를 수정했습니다. [docker/for-mac#7854](https://github.com/docker/for-mac/issues/7854)를 수정합니다.
- 일부 기업 환경에서 발생하던 대시보드 TLS 실패를 수정했습니다.
- 콘텐츠 해시 검증으로 GUI 보안을 개선했습니다.

#### Linux

- Ubuntu 26.04 지원을 추가했습니다.

## 4.73.1

*2026-05-13*

### 버그 수정과 개선

#### Windows

- 시작 메뉴에서 실행할 때 Docker Desktop 자체의 Electron 프로세스가 잘못 종료되던 버그를 수정했습니다. [docker/desktop-feedback#367](https://github.com/docker/desktop-feedback/issues/367)을 수정합니다.

## 4.73.0

*2026-05-11*

### 업데이트

- [Docker Engine v29.4.3](../engine/release-notes/29.md#2943)
- [Docker Agent v1.54.0](https://github.com/docker/docker-agent/releases/tag/v1.54.0)

### 버그 수정과 개선

#### 모든 플랫폼

- `Cmd+Q`(Mac)와 `Ctrl+Q`(Windows/Linux)로 Docker Desktop이 완전히 종료되지 않던 문제를 수정했습니다. [docker/for-mac#7833](https://github.com/docker/for-mac/issues/7833)을 수정합니다.
- `docker load`를 취소하면 containerd 참조 잠금이 유지되어 이후 같은 이미지를 불러오지 못하던 버그를 수정했습니다.
- MCP Toolkit이 비활성화되어 있을 때 Docker Desktop이 로그인 시 `mcp.docker.com`에 불필요한 네트워크 요청을 보내 예기치 않은 프록시 인증 메시지를 일으키던 문제를 수정했습니다.
- Gordon의 세션 사이드바에서 검색 입력란을 비워 두면 닫히지 않던 문제를 수정했습니다.
- 바이러스 백신 소프트웨어가 파일에 동시에 접근해 발생하는 일시적인 이름 변경 실패를 Docker Desktop이 처리하는 방식을 개선했습니다.

#### Mac

- 해제된 컨테이너 메모리를 호스트 OS에 반환하는 Linux VM의 기능을 개선해 Apple Silicon Mac의 과도한 메모리 사용량을 수정했습니다.
- 다른 컨테이너가 같은 서브넷 범위의 IP로 활성 아웃바운드 연결을 맺고 있을 때 컨테이너가 손상된 소스 IP로 연결을 받던 버그를 수정했습니다. [docker/for-mac#7824](https://github.com/docker/for-mac/issues/7824)를 수정합니다.

## 4.72.0

*2026-05-06*

### 새 기능

- **Logs** 보기가 이제 정식 출시되었습니다.
- Windows용 Docker Desktop을 새로 설치할 때 사용자별 설치(Beta)와 모든 사용자용 설치 중에서 선택할 수 있습니다.

### 업데이트

- [Docker Agent v1.50.0](https://github.com/docker/docker-agent/releases/tag/v1.50.0)
- [Docker DHI (`dhictl`) v0.0.3](https://github.com/docker-hardened-images/dhictl/releases/tag/v0.0.3)
- [Docker Model Runner v1.1.37](https://github.com/docker/model-cli/releases/tag/v1.1.37)
- [credential helpers v0.9.6](https://github.com/docker/docker-credential-helpers/releases/tag/v0.9.6)

### 보안

- 이제 Extensions 설정 페이지에 확장이 호스트 수준 권한으로 실행되며 Docker의 감사를 받지 않는다는 보안 고지가 포함됩니다.
- 업스트림 Linux 커널 패치를 백포트해 [CVE-2026-31431("copy.fail")을 수정했습니다](https://xint.io/blog/copy-fail-linux-distributions). 이 패치는 권한 없는 컨테이너 사용자가 호스트 VM 페이지 캐시에 대한 제어된 쓰기를 통해 컨테이너 안에서 root 권한을 얻지 못하게 합니다.

### 버그 수정과 개선

#### 모든 플랫폼

- Docker Offload 유휴 알림을 개선했습니다.
- Docker Agent 명령 인수에 `run` 하위 명령이 누락되어 **Open Gordon in TUI** 버튼이 작동하지 않던 문제를 수정했습니다.
- 로그인 중에 일시적인 네트워크 오류나 Docker Hub 서버 오류가 발생하면 자동으로 다시 시도하지 않고 사용자를 예기치 않게 로그아웃시키던 문제를 수정했습니다.
- Containers, Images, Volumes 화면으로 이동할 때 필요에 따라 최신 데이터를 가져오도록 해당 화면의 데이터 새로 고침을 개선하고 백그라운드 폴링 부하를 줄였습니다.
- 컨테이너 파일 활동이 많았던 뒤 파일 공유 기술을 변경할 때 발생할 수 있던 커널 크래시를 수정했습니다.
- Docker Model Runner에서 OpenAI Responses API(`/responses`) 엔드포인트를 활성화했습니다.
- OAuth를 사용해 `docker login`으로 로그인할 때 진행 중에 사용자가 Docker Desktop에서 예기치 않게 로그아웃되던 버그를 수정했습니다.

#### Windows

- Windows에서 Docker Desktop 작업 표시줄 아이콘을 여러 번 선택하면 백엔드 프로세스가 여러 개 생성될 수 있던 버그를 수정했습니다. 이제 Docker Desktop이 실행 중일 때 아이콘을 다시 선택하면 대시보드로 포커스가 이동합니다.
- Windows에서 Docker Desktop이 정상적으로 시작되거나 종료될 때 "processes still running" 대화 상자가 잘못 나타나던 경쟁 상태를 수정했습니다.

### Linux

- RHEL 8 지원이 중단되었습니다.

## 4.71.0

*2026-04-27*

!!! important "Important"

    RHEL 8 지원이 종료되었습니다. 다음 릴리스부터 Docker Desktop을 설치하려면 RHEL 9 또는 RHEL 10이 필요합니다.

### 업데이트

- [Docker Model Runner v1.1.36](https://github.com/docker/model-runner/releases/tag/v1.1.36)
- [containerd to v2.2.3](https://github.com/containerd/containerd/releases/tag/v2.2.3)
- [Runc v1.3.5](https://github.com/opencontainers/runc/releases/tag/v1.3.5)
- [Docker Compose v5.1.3](https://github.com/docker/compose/releases/tag/v5.1.3)
- [Docker Agent v1.44.0](https://github.com/docker/docker-agent/releases/tag/v1.44.0)
- [Docker Engine v29.4.1](../engine/release-notes/29.md#2941)

### 버그 수정과 개선

#### 모든 플랫폼

- Docker Model Runner는 이제 기본적으로 비활성화되며 **Settings**에서 명시적으로 활성화해야 합니다. 활성화하면 TCP 호스트 측 지원이 자동으로 켜집니다.
- 디스크 여유 공간이 부족할 때 Docker Desktop 업데이트 다운로드가 명확한 오류 없이 실패하던 문제를 수정했습니다.
- 이미지를 검사할 때 기본 이미지 다이제스트나 저장소 이름이 비어 있으면 Docker Scout 태그 추천이 실패하던 문제를 수정했습니다.
- 로그인 화면에 **Switch to local Docker context** 버튼을 추가했습니다. 클라우드 컨텍스트를 사용하는 사용자가 로그인하지 않고 로컬 컨텍스트로 다시 전환할 수 있습니다.
- 클라우드 엔진에 전용 **Stopped** 상태 화면을 추가했습니다. Docker Offload에서 전환할 때 오류 화면 대신 명확한 중지 상태가 표시됩니다.

#### Mac

- 사용자가 분석을 비활성화한 뒤에도 오류 추적이 일시적으로 세션 데이터를 계속 직접 전송하던 문제를 수정했습니다. [docker/for-mac#7768](https://github.com/docker/for-mac/issues/7768)을 수정합니다.

#### Windows

- 프로세스 강화 정책이 Chromium과 충돌해 Docker Desktop Dashboard가 `ERR_FAILED` 오류로 열리지 않던 심각한 문제를 수정했습니다.
- WSL 2 자체에 `HTTP_PROXY` 환경 변수가 설정되어 있을 때 WSL 2에서 Kubernetes가 시작되지 못할 수 있던 버그를 수정했습니다.
- WSL을 사용할 때 Docker Desktop을 다시 시작하면 컨테이너 `rootfs`가 유지되지 않던 Enhanced Container Isolation(ECI)의 버그를 수정했습니다.

### 보안

- MLX-LM `model_file` importlib 로딩을 통해 Docker Model Runner MLX 추론 백엔드에서 발생하는 컨테이너에서 호스트로의 코드 실행 취약점인 [CVE-2026-5843](https://www.cve.org/cverecord?id=CVE-2026-5843)을 해결했습니다.

## 4.70.0

*2026-04-20*

### 새 기능

- `logs`, `compose logs`, `compose attach`, `compose up` 명령을 실행할 때 **Logs** 보기를 안내하는 CLI 힌트를 추가했습니다. 실행 중인 모든 컨테이너의 로그에 빠르게 접근할 수 있습니다. **Logs**(Beta) 기능을 활성화하면 사용할 수 있습니다.

### 업데이트

- [Docker Compose v5.1.2](https://github.com/docker/compose/releases/tag/v5.1.2)
- [Docker Engine v29.4.0](../engine/release-notes/29.md#2940)
- [Docker Agent v1.43.0](https://github.com/docker/docker-agent/releases/tag/v1.43.0)
- [Docker Model Runner v1.1.33](https://github.com/docker/model-runner/releases/tag/v1.1.33)
- [Docker Scout CLI v1.20.4](https://github.com/docker/scout-cli/releases/tag/v1.20.4)

### 버그 수정과 개선

#### 모든 플랫폼

- Docker Hub의 응답이 느려 자격 증명 저장소 업데이트가 타임아웃되면서 CI 환경에서 `docker login`이 아무 메시지 없이 실패할 수 있던 버그를 수정했습니다.
- Beta 기능을 비활성화하면 Docker Model Runner도 비활성화되던 문제를 수정했습니다.
- 상속된 CLI 플러그인 환경 변수 때문에 `docker desktop start`가 Docker AI 에이전트 API 데몬의 실패를 일으키던 문제를 수정했습니다.

#### Mac

- 업데이트 후 손상된 `DockerAppLaunchPath` 설정 때문에 Docker Desktop이 종료 상태 `42`로 시작에 반복해서 실패하던 비정상 종료 루프를 수정했습니다.
- 업데이트가 실패하면 Docker Desktop이 손상된 상태로 남을 수 있던 문제를 수정했습니다. 이제 설치 프로그램이 자동으로 이전 버전으로 되돌리고 명확한 오류 메시지를 표시합니다.
- 컨테이너 하나를 중지하면 실행 중인 다른 컨테이너의 활성 Unix 소켓 전달이 중단될 수 있던 버그를 수정했습니다.

#### Windows

- 업데이트가 실패하면 Docker Desktop이 손상된 상태로 남을 수 있던 문제를 수정했습니다. 이제 설치 프로그램이 자동으로 이전 버전으로 되돌리고 명확한 오류 메시지를 표시합니다.
- Windows 컨테이너로 전환하는 데 실패하면 Docker Desktop이 손상된 상태로 남아 다시 시작해야 하던 버그를 수정했습니다.
- 환경에 `DEVHOME`이 설정된 사용자에게서 Docker Desktop이 실행되지 않던 문제를 수정했습니다.
- Windows에서 Electron 비정상 종료를 일으키던 프로세스 강화를 임시로 되돌렸습니다. [docker/desktop-feedback#245](https://github.com/docker/desktop-feedback/issues/245)를 수정합니다.

## 4.69.0

*2026-04-13*

### 업데이트

- [Docker Agent v1.42.0](https://github.com/docker/docker-agent/releases/tag/v1.42.0)
- [Docker Model v1.1.29](https://github.com/docker/model-runner/releases/tag/v1.1.29)
- [containerd v2.2.2](https://github.com/containerd/containerd/releases/tag/v2.2.2)
- [Docker Buildx v0.33.0](https://github.com/docker/buildx/releases/tag/v0.33.0)

### 버그 수정과 개선

#### 모든 플랫폼

- 자격 증명 저장소에 OAuth 토큰이 남아 있으면 CLI에서 실행한 `docker logout`을 Docker Desktop이 무시하여 사용자가 예기치 않게 로그인 상태로 남던 문제를 수정했습니다.
- 관련 없는 자격 증명 업데이트, `docker login`, 일시적인 네트워크 오류가 로그아웃을 일으켜 Docker Desktop이 사용자를 예기치 않게 로그아웃시킬 수 있던 문제를 수정했습니다.
- 복원 작업이 실패하는 동안 백업 데이터가 삭제되어 사용자에게 데이터가 남지 않을 수 있던 데이터 손실 문제를 수정했습니다.
- 로그인 자격 증명(`login-info.json`)이 진단 번들에 포함될 수 있던 문제를 수정하여 개인 정보 보호와 보안을 개선했습니다. 이 파일에는 인코딩된 조직 이름, 요금제 이름, 인코딩된 사용자 이름, 인코딩된 이메일만 들어 있습니다. 비밀번호나 자격 증명은 포함되지 않습니다.
- 업데이트의 준비/압축 풀기 단계에서 바닥글의 업데이트 레이블이 **Downloading**으로 잘못 표시되던 문제를 수정했습니다. 이제 **Preparing**으로 올바르게 표시됩니다.
- 내부 스토리지 디스크가 가득 차면 Docker Desktop이 시작되지 않던 문제를 수정했습니다.

#### Mac

- `Docker.app`이 사용자가 쓸 수 없는 디렉터리에 설치되어 있을 때 앱 내 업데이트 버튼이 비활성화되지 않던 문제를 수정하여 실패할 업데이트 시도를 막습니다.
- Mac에서 Homebrew로 Docker Desktop을 설치한 사용자의 업데이트 실패를 수정했습니다.

#### Windows

- Hyper-V 백엔드를 사용하는 Windows 사용자가 Docker Desktop을 설치하거나 제거할 때 예기치 않은 WSL 터미널 팝업이 나타나던 문제를 수정했습니다.
- Windows에서 공장 초기화가 `~/.docker/cli-plugins`의 CLI 플러그인을 삭제하여 `docker build`가 레거시 빌더로 대체되던 문제를 수정했습니다.
- cgroup v1 컨트롤러를 사용하는 다른 배포판과 함께 WSL 통합을 활성화하면 Kubernetes가 시작되지 않던 버그를 수정했습니다.
- 시작 중에 Registry Access Management 정책이 변경되면 Kubernetes가 시작되지 않던 경쟁 상태를 수정했습니다.
- Windows에서 파일 작업 중 발생하는 일시적인 'Access is denied' 오류로 Docker Desktop이 치명적으로 실패하지 않도록 했습니다.

## 4.68.0

*2026-04-07*

### 새 기능

- 이제 Gordon에 영구적인 로컬 메모리가 있어 세션이 바뀌어도 사용자의 기본 설정과 컨텍스트를 기억할 수 있습니다.

### 업데이트

- [Docker Agent v1.39.0](https://github.com/docker/docker-agent/releases/tag/v1.39.0)
- [Docker Model v1.1.28](https://github.com/docker/model-runner/releases/tag/v1.1.28)
- Docker Offload v0.5.81

### 버그 수정과 개선

#### 모든 플랫폼

- ECI가 활성화되었을 때 컨테이너가 생성 중에 무기한 멈추던 Enhanced Container Isolation의 교착 상태를 수정했습니다.
- MCP 서버가 커뮤니티에서 제공되었고 Docker의 검증을 받지 않았음을 알리는 경고 배너를 추가했습니다.
- **Logs** 보기에 상태가 유지되는 **Show timestamps** 토글을 추가하여 세션이 바뀌어도 표 보기와 시각화 보기 모두에서 타임스탬프를 숨길 수 있습니다.
- 종료할 때 Docker Desktop 프런트엔드 프로세스가 제대로 종료되지 않던 문제를 수정했습니다.
- 관리자가 제어하는 설정을 다시 로드할 때 로그인이나 로그아웃 작업 중 Docker Desktop이 응답하지 않을 수 있던 교착 상태를 수정했습니다.
- 디스크 이미지의 수정 불가능한 파일 시스템 오류가 복구되지 않아 Docker Desktop이 시작되지 않을 수 있던 버그를 수정했습니다.
- Enhanced Container Isolation(ECI)이 의도치 않게 Kubernetes 클러스터의 시작을 차단하던 버그를 수정했습니다.
- 볼륨 크기를 가져오는 데 실패하면 **Volumes** 보기에 접근할 수 없게 될 수 있던 문제를 수정했습니다. 이제 볼륨의 컨테이너 수에서 바인드 마운트가 올바르게 제외됩니다.
- 컨테이너가 잘못 다시 시작되거나, 내보내기 로그가 손상되거나, 작업을 예약할 때 런타임 패닉이 발생할 수 있던 볼륨 백업의 경쟁 상태를 수정했습니다.
- 이름이 없는 컨테이너가 패닉을 일으켜 컨테이너 목록 표시를 방해하던 API 캐시의 비정상 종료를 수정했습니다.
- 바인드 마운트를 사용하는 컨테이너가 없는 동안 상위 디렉터리가 삭제되면 컨테이너 시작이 `ENOENT`로 실패할 수 있던 버그를 수정했습니다.

#### Mac

- 사용자가 배포한 변조된 구성 프로필로 조직의 로그인 강제를 우회할 수 있던 보안 취약점을 수정했습니다.
- `vmnetd` 핸드셰이크가 실패하면 끊어진 연결에 잘못된 명령을 보내 예기치 않은 네트워킹 오류를 일으킬 수 있던 버그를 수정했습니다.
- 실행 시 전체 화면 상태로 복원할 때 Docker Desktop Dashboard가 너무 일찍 표시될 수 있던 버그를 수정했습니다.
- 여러 서비스가 볼륨을 공유하는 Docker Compose를 사용할 때 VirtioFS에서 중첩된 바인드 마운트의 하위 마운트 내용이 비어 보이던 문제를 수정했습니다. [docker/desktop-feedback#264](https://github.com/docker/desktop-feedback/issues/264)를 수정합니다.

#### Windows

- 설치 프로그램의 압축 풀기가 진행률 표시줄을 업데이트하지 않고 컴퓨터에 따라 약 5분이 걸릴 수 있던 문제를 수정했습니다. 이제 압축 풀기가 약 60% 빨라졌고 진행률이 제대로 업데이트됩니다.
- 컨테이너 시작 후 컨테이너 포트가 가끔 올바르게 게시되지 않아 임시 포트, `--publish-all`, 게이트웨이 IP 바인딩에 영향을 주던 경쟁 상태를 수정했습니다.
- WSL 배포판 이동이 실패하면 배포판이 등록 해제된 상태로 남을 수 있던 문제를 수정했습니다.

### 보안

- 샌드박스 없이 `trust_remote_code` 토크나이저를 로드하여 Docker Model Runner vllm-metal 추론 백엔드에서 컨테이너에서 호스트로 코드를 실행할 수 있는 [CVE-2026-5817](https://www.cve.org/cverecord?id=CVE-2026-5817)을 해결했습니다.

## 4.67.0

*2026-03-30*

### 새 기능

- 이제 Docker MCP Toolkit에 MCP 프로필 템플릿 카드와 **Profiles** 탭에서 이용할 수 있는 온보딩 둘러보기가 있습니다.

### 업데이트

- [Docker Compose v5.1.1](https://github.com/docker/compose/releases/tag/v5.1.1)
- [Docker Agent v1.34.0](https://github.com/docker/docker-agent/releases/tag/v1.34.0)
- [Docker Scout CLI v1.20.3](https://github.com/docker/scout-cli/releases/tag/v1.20.3)
- [Docker Model v1.1.25](https://github.com/docker/model-runner/releases/tag/v1.1.25)

### 버그 수정과 사소한 변경

#### 모든 플랫폼

- 이제 Docker Model Runner가 Qwen3.5를 지원합니다.
- 새로운 **Logs (Beta)** 보기에서 이제 Compose 스택별로 컨테이너 로그를 필터링할 수 있습니다.
- Docker 엔진이나 Kubernetes가 시작 또는 중지되는 동안 **Settings**와의 상호 작용을 개선했습니다.
- 무작위 UDP 포트 바인딩이 실제로 할당된 포트 대신 포트 `0`을 보고하던 버그를 수정했습니다.
- Docker Desktop이 이미 실행 중일 때 Docker Desktop 바로 가기가 Dashboard를 다시 열지 않던 문제를 수정했습니다.
- **Add to existing profile** 대화 상자의 드롭다운에 선택한 MCP 서버를 이미 모두 포함한 프로필이 표시되던 문제를 수정했습니다.

#### Mac

- Rosetta `binfmt` 등록과 `virtiofs` 장치 가용성 사이의 경쟁 상태 때문에 Apple Silicon Mac에서 amd64 컨테이너를 시작할 때 간헐적으로 발생하던 `exec format error`를 수정했습니다.

#### Windows

- WSL 2 사용자가 EXE로 업그레이드할 때마다 Hyper-V가 아무 알림 없이 다시 활성화되던 문제를 수정했습니다.
- 제거 후에도 Docker Desktop 프로세스가 계속 실행될 수 있던 MSI 설치 프로그램의 버그를 수정했습니다.
- 설치 프로그램 아카이브가 사용자 지정 설치 디렉터리에 풀려서 Windows에서 `--installation-dir`을 사용한 설치나 업데이트가 실패하던 문제를 수정했습니다.
- Windows에서 WSL 2를 사용할 때 Docker Desktop의 시작 시간을 몇 초 단축했습니다.
- Windows에서 **Models** > **Logs** 화면을 방문할 때마다 `docker-model` 프로세스가 쌓이던 버그를 수정했습니다.

### 보안

- Docker Model Runner OCI 레지스트리 클라이언트의 SSRF인 [CVE-2026-33990](https://www.cve.org/cverecord?id=CVE-2026-33990)을 해결했습니다.

## 4.66.1

*2026-03-26*

### 업데이트

- [Docker Engine v29.3.1](../engine/release-notes/29.md#2931)

## 4.66.0

*2026-03-23*

### 업데이트

- [Docker Engine v29.3.0](../engine/release-notes/29.md#2930)
- [NVIDIA Container Toolkit v1.19.0](https://github.com/NVIDIA/nvidia-container-toolkit/releases/tag/v1.19.0)

### 버그 수정과 사소한 변경

#### 모든 플랫폼

- Gordon 개선 사항:

    - 명령줄 실패 힌트에서 딥 링크로 이동할 때 미리 채워진 프롬프트를 제공합니다.
    - 요청하기 전에 인증하여 Docker Hub 속도 제한을 방지합니다.

- kube 컨텍스트가 손상되었거나 도달할 수 없을 때 Kubernetes 파드 검색이 멈추던 문제를 수정했습니다.
- 터미널 크기를 조정할 때 정의되지 않은 크기 오류로 터미널이 비정상 종료되던 문제를 수정했습니다.
- 파일, 이미지, 레지스트리 내보내기 작업에서 볼륨 백업 내보내기의 오류 처리를 수정했습니다.

#### Windows

- 불필요한 프로세스 열거로 Windows API 프록시의 CPU 사용량이 높아지던 문제를 수정했습니다.
- Windows MSI 설치 프로그램이 Docker Desktop을 업데이트하지 못하던 문제를 수정했습니다. 4.56에서 4.65 사이의 버전은 제거한 다음 4.66 이상 버전을 다시 설치해야 합니다. 제거하면 관련 데이터가 모두 삭제되므로 유의하세요.

## 4.65.0

*2026-03-16*

### 새 기능

- 모든 소스의 로그를 하나의 통합 보기에서 살펴볼 수 있는 새로운 **Logs** 보기를 추가했습니다. (Beta)
- 이제 `docker build`, `docker run`, `docker compose` 명령이 실패하면 Gordon 힌트가 나타나 상황에 맞는 제안을 제공합니다.
- 이제 커뮤니티 MCP 서버가 UI에서 직접 OAuth 인증을 지원합니다.
- Docker Hardened Images를 관리하는 [`docker dhi` CLI 플러그인](https://github.com/docker-hardened-images/dhictl)을 추가했습니다.

### 업데이트

- [Docker Scout CLI v1.20.1](https://github.com/docker/scout-cli/releases/tag/v1.20.1)
- [Docker Agent v1.29.0](https://github.com/docker/docker-agent/releases/tag/v1.29.0)
- [Docker Buildx v0.32.1](https://github.com/docker/buildx/releases/tag/v0.32.1)

### 버그 수정과 사소한 변경

#### 모든 플랫폼

- 이제 Kubernetes가 새 클러스터에 기본적으로 kind를 사용합니다.
- 업데이트 진행률 표시줄이 올바르게 재개되지 않던 문제를 수정했습니다.

#### Windows

- WSL2 백엔드를 사용할 때 docker-users 그룹 확인을 건너뛰어 시작 시간을 개선했습니다.

### 알려진 문제

- 현재 버전이 4.56에서 4.65 사이이면 Windows MSI 설치 프로그램이 기존 Docker Desktop 설치를 업데이트할 수 없습니다. 해결 방법으로, 기존 버전을 제거한 다음 최신 버전을 다시 설치하세요. 제거하면 관련 데이터가 모두 삭제되므로 유의하세요.

## 4.64.0

*2026-03-11*

### 업데이트

- [Docker Compose v5.1.0](https://github.com/docker/compose/releases/tag/v5.1.0)
- [Docker Scout CLI v1.20.0](https://github.com/docker/scout-cli/releases/tag/v1.20.0)
- [Docker Agent v1.27.1](https://github.com/docker/docker-agent/releases/tag/v1.27.1)

### 버그 수정과 사소한 변경

#### 모든 플랫폼

- 프로필의 모든 도구를 비활성화하면 모든 도구가 활성화되던 MCP Toolkit의 버그를 수정했습니다.
- Docker Agent 업데이트 후 `docker ai` 명령이 중지되던 문제를 수정했습니다.
- 마우스를 올렸을 때 버튼이 나타나면 Gordon 세션 제목이 깜박이던 문제를 수정했습니다.
- Gordon 요약 렌더링을 개선하고 장황한 서술을 줄였습니다.
- `docker ai` CLI 명령이 Docker Agent를 올바르게 호출하지 않던 버그를 수정했습니다.
- Docker MCP Toolkit의 **OAuth** 탭에 모든 카탈로그의 항목이 표시되지 않던 문제를 수정했습니다.
- MCP Catalog 검색을 개선했습니다.
- 탭을 전환할 때 **Build logs** 탭이 검색어와 필터를 유지하지 않던 문제를 수정했습니다.
- Kind 컨테이너 시작이 더 안정적으로 이루어지도록 수정했습니다.

#### Mac

- 더 자세한 진단 정보로 업데이트 오류 보고를 개선했습니다.
- 업데이트된 `Docker.app`을 `/tmp` 대신 `Application Support` 아래에 준비하여 업데이트 안정성을 개선했습니다.

### 알려진 문제

- 현재 버전이 4.56에서 4.65 사이이면 Windows MSI 설치 프로그램이 기존 Docker Desktop 설치를 업데이트할 수 없습니다. 해결 방법으로, 기존 버전을 제거한 다음 최신 버전을 다시 설치하세요. 제거하면 관련 데이터가 모두 삭제되므로 유의하세요.

## 4.63.0

*2026-03-02*

### 새 기능

- **Builds** 보기에 SLSA v1 출처 증명 지원을 추가했습니다.

### 업데이트

- [Kubernetes v1.34.3](https://github.com/kubernetes/kubernetes/releases/tag/v1.34.3)
- Linux 커널 `v6.12.72`

### 버그 수정과 사소한 변경

#### 모든 플랫폼

- 프록시 설정 UI를 개선하고 컨테이너용 프록시를 별도로 추가했습니다.
- 서버의 config 객체에 `"required": null`이 포함되어 있으면 커뮤니티 레지스트리 MCP 카탈로그가 로드되지 않던 문제를 수정했습니다.
- Docker Desktop VM이 Resource Saver 모드일 때 `mcp-gateway`가 Secrets Engine에서 시크릿을 가져오는 중 멈추던 문제를 수정했습니다.
- "Docker AI"라는 표현을 "Gordon"으로 변경했습니다.

#### Windows

- Windows에서 시작 시간을 개선했습니다.

### 알려진 문제

- 현재 버전이 4.56에서 4.65 사이이면 Windows MSI 설치 프로그램이 기존 Docker Desktop 설치를 업데이트할 수 없습니다. 해결 방법으로, 기존 버전을 제거한 다음 최신 버전을 다시 설치하세요. 제거하면 관련 데이터가 모두 삭제되므로 유의하세요.

## 4.62.0

*2026-02-23*

### 새 기능

- 이제 Docker MCP Toolkit에서 [프로필](features/mcp-catalog-and-toolkit/profiles.md)을 사용하여 MCP 서버를 이름이 있는 모음으로 정리할 수 있습니다. 또한 팀이나 조직을 위해 선별한 서버 모음인 사용자 지정 카탈로그를 만들 수도 있습니다.

### 업데이트

- Linux 커널 `v6.12.69`

### 버그 수정과 개선

#### 모든 플랫폼

- **Automatically check for updates** 설정이 비활성화되어 있어도 백그라운드 업데이트 확인이 이를 따르지 않던 문제를 수정했습니다. [docker/for-mac#3908](https://github.com/docker/for-mac/issues/3908)을 수정합니다.

#### Mac

- Docker Model Runner에 vLLM Metal 지원을 추가했습니다.

#### Linux

- QEMU 10.2.0 이상에서 발생하던 네트워킹 비정상 종료를 수정했습니다.

### 보안

- grpcfuse 커널 모듈의 범위를 벗어난 읽기인 [CVE-2026-2664](https://www.cve.org/cverecord?id=CVE-2026-2664)를 해결했습니다.
- Docker Model Runner의 런타임 플래그 주입인 [CVE-2026-28400](https://www.cve.org/cverecord?id=CVE-2026-28400)을 해결했습니다.

### 알려진 문제

- 현재 버전이 4.56에서 4.65 사이이면 Windows MSI 설치 프로그램이 기존 Docker Desktop 설치를 업데이트할 수 없습니다. 해결 방법으로, 기존 버전을 제거한 다음 최신 버전을 다시 설치하세요. 제거하면 관련 데이터가 모두 삭제되므로 유의하세요.

## 4.61.0

*2026-02-18*

### 새 기능

- 이제 왼쪽 내비게이션을 사용자 지정하여 필요한 탭만 표시하고 필요하지 않은 탭은 숨길 수 있습니다.

### 업데이트

- Linux 커널 `v6.12.68`
- [Docker Engine v29.2.1](../engine/release-notes/29.md#2921)
- Docker Sandbox `v0.12.0`

### 버그 수정과 개선

#### 모든 플랫폼

- Docker Sandboxes:

    - 이미지를 불필요하게 다시 다운로드하지 않도록 자동 이미지 캐싱을 추가했습니다.
    - 빈 코딩 에이전트 샌드박스를 위한 Shell 모드를 추가했습니다.
    - OpenCode 지원을 추가했습니다.
    - 여러 작업 공간을 마운트하는 기능을 추가했습니다.
    - 실험적인 Linux 지원을 추가했습니다(단일 사용자만, UID 1000).
    - WSL 2에서 실행하는 기능을 추가했습니다.
    - 이제 경로를 지정하지 않으면 샌드박스가 현재 작업 디렉터리에서 시작됩니다.

### 알려진 문제

- 현재 버전이 4.56에서 4.65 사이이면 Windows MSI 설치 프로그램이 기존 Docker Desktop 설치를 업데이트할 수 없습니다. 해결 방법으로, 기존 버전을 제거한 다음 최신 버전을 다시 설치하세요. 제거하면 관련 데이터가 모두 삭제되므로 유의하세요.

## 4.60.1

*2026-02-10*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/218372/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/218372/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/218372/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/218372/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/218372/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/218372/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/218372/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/218372/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/218372/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/218372/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/218372/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/218372/checksums.txt))

### 버그 수정과 개선

#### 모든 플랫폼

- 로그인 후 드물게 Docker Desktop Dashboard가 비정상 종료되던 문제를 수정했습니다.

## 4.60.0

*2026-02-09*

### 새 기능

- 진단 정보를 수집하는 새로운 `docker desktop diagnose` 명령을 추가했습니다.

### 버그 수정과 개선

#### 모든 플랫폼

- `ping6 host.docker.internal`을 수정했습니다.
- landlock LSM을 활성화했습니다.
- Docker Sandboxes 개선 사항:

    - 네트워크 접근 문서를 추가하여 에이전트 시스템 프롬프트를 개선했습니다.
    - Gemini API 키 주입을 수정했습니다.
    - 이제 샌드박스가 프록시 기본 규칙에서 `console.anthropic.com/claude.ai`를 차단합니다.
    - `run <agent> --help`의 CLI 도움말 텍스트를 수정했습니다.
    - 터미널 크기 처리를 개선했습니다.

### 알려진 문제

- 현재 버전이 4.56에서 4.65 사이이면 Windows MSI 설치 프로그램이 기존 Docker Desktop 설치를 업데이트할 수 없습니다. 해결 방법으로, 기존 버전을 제거한 다음 최신 버전을 다시 설치하세요. 제거하면 관련 데이터가 모두 삭제되므로 유의하세요.

## 4.59.1

*2026-02-03*

### 버그 수정과 개선

#### Mac

- CPU 사용량이 일정한 간격으로 급증할 수 있던 문제를 수정했습니다. [docker/for-mac#7839](https://github.com/docker/for-mac/issues/7839)를 수정합니다.

## 4.59.0

*2026-02-02*

### 업데이트

- Linux 커널 `v6.12.67`
- [Docker Compose v5.0.2](https://github.com/docker/compose/releases/tag/v5.0.2)
- Docker Sandbox `v0.10.1`
- [Docker Buildx v0.31.1](https://github.com/docker/buildx/releases/tag/v0.31.1)

### 버그 수정과 개선

#### 모든 플랫폼

- Docker MCP Catalog에 Neo4j를 알려진 게시자로 추가했습니다.
- Anthropic Messages API로 보낸 요청을 표시할 때 **Models** 탭이 비정상 종료되던 문제를 수정했습니다.

#### Mac

- DockerVMM을 사용할 때 공유 파일의 권한이 의도치 않게 수정될 수 있던 문제를 수정했습니다. [docker/for-mac#7830](https://github.com/docker/for-mac/issues/7830)을 수정합니다.

#### Windows

- `docker-pass`를 사용할 때 컨테이너 시크릿 주입이 실패할 수 있던 문제를 수정했습니다.
- 안정성을 높이기 위해 WSL 데이터 디스크의 VHDX 압축을 임시로 비활성화했습니다.

### 보안

- `--use-api-socket` 플래그를 사용할 때 Docker 소켓 마운트 권한을 우회할 수 있던 Enhanced Container Isolation의 보안 문제를 수정했습니다.

## 4.58.1

*2026-01-29*

Docker Desktop 다운로드:

- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/217134/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/217134/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/217134/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/217134/checksums.txt))

### 버그 수정과 개선

#### Mac

- CPU 사용량이 일정한 간격으로 급증할 수 있던 문제를 수정했습니다. [docker/for-mac#7839](https://github.com/docker/for-mac/issues/7839)를 수정합니다.

## 4.58.0

*2026-01-26*

### 새 기능

- 이제 Docker Desktop에서 새 버전의 [Docker Sandboxes](../sandboxes/index.md)를 사용할 수 있습니다. 코딩 에이전트를 실행하기 위한 안전하고 격리된 microVM 기반 환경을 제공합니다.

### 업데이트

- Linux 커널 `v6.12.65`
- [Credential helpers v0.9.5](https://github.com/docker/docker-credential-helpers/releases/tag/v0.9.5)
- [Docker Engine v29.1.5](../engine/release-notes/29.md#2915)

### 버그 수정과 개선

#### 모든 플랫폼

- 이제 Docker Model Runner가 [Anthropic 호환 API](../ai/model-runner/api-reference.md#anthropic-compatible-api)를 제공합니다.
- 이제 Docker Desktop이 `admin-settings.json`과 `registry.json`에서 UTF-8 BOM을 지원합니다.
- 다시 시작한 후 관리자 설정이 사용자 프록시 설정을 잘못 변경하던 문제를 수정했습니다.

!!! important "Important"

    Docker Desktop 버전 4.59부터는 트레이 메뉴에서 업데이트를 설치하면 Docker Desktop Dashboard를 열지 않고 진행됩니다.

#### Mac

- macOS에서 DockerVMM을 사용하는 동안 공유 파일의 권한이 의도치 않게 수정될 수 있던 버그를 수정했습니다. [docker/for-mac#7830](https://github.com/docker/for-mac/issues/7830)을 수정합니다.

#### Windows

- `ProgramData`에 설정된 특수 ACL 때문에 설치 프로그램이 실패하던 문제를 수정했습니다.

### 보안

- CVE를 해결하기 위해 Kubernetes 이미지를 업데이트했습니다.

    - Kind:

        - `docker/desktop-containerd-registry-mirror:v0.0.3`
        - `docker/desktop-cloud-provider-kind:v0.5.0`

    - Kubeadm:

        - `docker/desktop-vpnkit-controller:v4.0`
        - `docker/desktop-storage-provisioner:v3.0`

- `kind` 의존성 이미지 `envoyproxy/envoy`를 v1.32.6에서 v1.36.4로 업그레이드했습니다. `kind` 이미지를 미러링한다면 미러가 업데이트되었는지 확인하세요.

## 4.57.0

*2026-01-19*

### 보안

- Docker Desktop for Windows 설치 프로그램이 `C:\ProgramData\DockerDesktop` 디렉터리를 처리할 때 잘못된 권한 할당 취약점이 여러 개 있던 [CVE-2025-14740](https://www.cve.org/cverecord?id=CVE-2025-14740)을 수정했습니다.

### 새 기능

- 이제 Docker Desktop에 모든 플랫폼을 위한 새 이슈 트래커 <https://github.com/docker/desktop-feedback>가 있습니다. 이전의 플랫폼별 트래커에서 관련성이 있고 활발히 논의되는 이슈는 이전될 예정입니다.

### 업데이트

- [Docker Compose v5.0.1](https://github.com/docker/compose/releases/tag/v5.0.1)

### 버그 수정과 개선

#### 모든 플랫폼

- 큰 화면에서 콘텐츠와 어긋나지 않도록 Ask Gordon 스트리밍 표시기의 정렬을 개선했습니다.
- 환경 변수를 '=' 없이 지정하여 시작한 컨테이너에서 `docker debug`가 실패하던 버그를 수정했습니다. 예를 들면 `docker run -e NONEXISTENT_ENV_VAR`입니다.

## 4.56.0

*2026-01-12*

### 새 기능

- 이제 Docker Desktop에 새로운 공식 Go SDK를 도입한 Docker Compose v5가 포함됩니다. 이 SDK는 Compose 기능을 애플리케이션에 직접 통합할 수 있는 포괄적인 API를 제공하므로, Compose CLI에 의존하지 않고도 다중 컨테이너 환경을 로드하고, 유효성을 검사하고, 관리할 수 있습니다. 자세한 내용은 [Compose SDK 문서](../compose/compose-sdk.md)를 참고하세요.

### 업데이트

- [containerd v2.2.1](https://github.com/containerd/containerd/releases/tag/v2.2.1)
- [Docker Compose v5.0.0](https://github.com/docker/compose/releases/tag/v5.0.0)
- [Docker Agent v1.18.6](https://github.com/docker/docker-agent/releases/tag/v1.18.6)

### 버그 수정과 개선

#### 모든 플랫폼

- 컨테이너가 시작된 직후 IP 주소가 없을 때 파일 공유 테스트에서 발생하던 패닉을 수정했습니다.
- `ExtraDNSEntries` 구성 필드로 LinuxKit VM에 사용자 지정 DNS 항목을 추가하는 기능을 지원합니다.

#### Windows

- Windows에서 로그 파일이 아직 열려 있어 상태 디렉터리 제거가 실패하던 버그를 수정했습니다.
- Microsoft Store에서 설치한 경우 새 업데이트가 있다고 잘못 알리던 문제를 수정했습니다.
- QEMU를 8.1.5에서 10.0.4로 업그레이드하여 `ubuntu:22.04` ARM64 컨테이너에서 `/sbin/ldconfig`를 실행할 때 발생하던 비정상 종료를 수정했습니다. 이로써 [docker/for-win#15004](https://github.com/docker/for-win/issues/15004)에 보고된 알려진 문제가 해결됩니다.

    !!! note "Note"

        ARM64 에뮬레이션에서 실행할 때, 이전 Go 버전으로 빌드한 일부 `amd64` Go 바이너리에서는 여전히 세그멘테이션 오류가 발생할 수 있습니다. 이를 피하려면 영향을 받는 바이너리를 Go 1.25.4 이상으로 다시 빌드하세요. 자세한 내용은 [golang/go#69255](https://github.com/golang/go/issues/69255)와 해당 [Go 커밋](https://github.com/golang/go/commit/bf95b767394eb5643265f44c7b98bdbb85b897ce)을 참고하세요.

#### Linux

- Linux 호스트에서 Kubernetes `hostPath` 볼륨 마운트가 실패하던 문제를 수정했습니다. [docker/desktop-linux#12](https://github.com/docker/desktop-linux/issues/12)를 수정합니다.

## 4.55.0

*2025-12-16*

### 업데이트

- [Docker Engine v29.1.3](../engine/release-notes/29.md#2913)
- [Docker Agent v1.15.1](https://github.com/docker/docker-agent/releases/tag/v1.15.1)

### 버그 수정과 개선

#### 모든 플랫폼

- Docker Desktop이 시작 중에 멈추던 문제를 수정했습니다.
- `daemon.json`이 유효하지 않을 때의 오류 메시지를 개선했습니다.
- 긴 Ask Gordon 세션에서 키를 입력할 때마다 발생하던 성능 문제를 수정했습니다.
- 조직이 Docker Hub를 차단하도록 Registry Access Management를 구성했을 때 kubeadm 모드의 Kubernetes가 시작되지 않던 문제를 수정했습니다.

!!! important "Important"

    Wasm 워크로드는 향후 Docker Desktop 릴리스에서 사용 중단되고 제거될 예정입니다.

## 4.54.0

*2025-12-04*

### 새 기능

- WSL2와 NVIDIA GPU를 사용하는 Windows의 Docker Model Runner에 vLLM 지원을 추가했습니다.

### 버그 수정과 개선

#### Mac

- `/dev/shm`에 컨테이너가 쓸 수 있는 권한이 충분하지 않던 버그를 수정했습니다. [docker/for-mac#7804](https://github.com/docker/for-mac/issues/7804)를 수정합니다.

### 업그레이드

- [Docker Buildx v0.30.1](https://github.com/docker/buildx/releases/tag/v0.30.1)
- [Docker Engine v29.1.2](../engine/release-notes/29.md#2912)
- [Runc v1.3.4](https://github.com/opencontainers/runc/releases/tag/v1.3.4)
- [Docker Model Runner CLI v1.0.2](https://github.com/docker/model-runner/releases/tag/cmd%2Fcli%2Fv1.0.2)

### 보안

- 오류 객체 직렬화로 인해 Docker Desktop 진단 번들의 로그 출력에 만료된 Hub PAT가 포함되는 것으로 확인된 [CVE-2025-13743](https://www.cve.org/cverecord?id=CVE-2025-13743)을 해결하는 보안 패치를 추가했습니다.

## 4.53.0

*2025-11-27*

### 버그 수정과 개선

#### 모든 플랫폼

- Support Diagnostics 도구가 만료된 Docker Hub 인가 베어러 토큰을 의도치 않게 수집하던 문제를 수정했습니다.

### 보안

- [Enhanced Container Isolation](enterprise/hardened-desktop/enhanced-container-isolation/index.md)을 사용할 때의 CVE [2025-52565](https://github.com/opencontainers/runc/security/advisories/GHSA-9493-h29p-rfm2), [2025-52881](https://github.com/opencontainers/runc/security/advisories/GHSA-cgrx-mc8f-2prm), [2025-31133](https://github.com/opencontainers/runc/security/advisories/GHSA-qw9x-cqr3-wc7r)을 해결하는 보안 패치를 추가했습니다.

## 4.52.0

*2025-11-20*

### 새 기능

- Docker Desktop에 새로운 포트 바인딩 설정을 추가했습니다. 관리자가 `admin-settings.json` 파일을 사용하여 Settings Management로 제어할 수도 있습니다.
- 새로운 Docker Model Runner 명령을 추가했습니다. `docker model purge`로 모든 모델을 제거할 수 있습니다.

### 업그레이드

- [Docker Engine v29.0.0](../engine/release-notes/29.md#2900)
- [Docker Model Runner v1.0.3](https://github.com/docker/model-runner/releases/tag/v1.0.3)
- [Docker Model Runner CLI v1.0.0](https://github.com/docker/model-runner/releases/tag/cmd%2Fcli%2Fv1.0.0)
- Docker MCP 플러그인 `v0.28.0`

### 버그 수정과 개선

#### 모든 플랫폼

- Docker MCP Toolkit 개선 사항:

    - Amazon Q 클라이언트 지원
    - Docker Engine에서 OAuth DCR(Dynamic Client Registration) 지원
    - CLI로 MCP 프로필 만들기

- Docker Model Runner 개선 사항:

    - 이제 [Docker Model Runner의 OpenAI API 엔드포인트](../ai/model-runner/api-reference.md#rest-api-examples)에서 `/engines` 접두사를 생략할 수 있습니다. `curl http://localhost:12434/v1/models`.
    - 이제 `docker model pull`을 사용할 때 [Docker Hub에 게시된](https://hub.docker.com/u/ai) 모델의 `ai/` 접두사를 생략할 수 있습니다.
    - 이제 다운로드가 중단되면 이어서 받습니다.

#### Windows

- Kerberos/NTLM 프록시 로그인 문제를 수정했습니다.

## 4.51.0

*2025-11-13*

### 새 기능

- 이제 **Kubernetes** 보기에서 Kubernetes 리소스를 설정할 수 있습니다. 이 새로운 보기는 파드, 서비스, 디플로이먼트도 실시간으로 표시합니다.

### 업그레이드

- [Docker Engine v28.5.2](../engine/release-notes/28.md#2852)
- Linux 커널 `v6.12.54`

### 버그 수정과 개선

#### 모든 플랫폼

- 이제 Kind가 필요한 의존성 이미지를 로컬에서 사용할 수 없을 때만 풀합니다.

## 4.50.0

*2025-11-06*

### 새 기능

- 이제 Docker Desktop에서 [Dynamic MCP](features/mcp-catalog-and-toolkit/dynamic-mcp.md)(실험적)를 사용할 수 있습니다.
- 온보딩을 개선하기 위해 새로운 Welcome Survey를 도입했습니다. 이제 신규 사용자가 정보를 제공하여 자신에게 맞는 Docker Desktop 환경을 구성하는 데 도움을 받을 수 있습니다.

### 업그레이드

- [Docker Compose v2.40.3](https://github.com/docker/compose/releases/tag/v2.40.3)
- [NVIDIA Container Toolkit v1.18.0](https://github.com/NVIDIA/nvidia-container-toolkit/releases/tag/v1.18.0)

### 버그 수정과 개선

#### 모든 플랫폼

- 이제 Docker Desktop이 "Docker subnet"과 RFC1918 주소를 사용하는 물리 네트워크 사이의 충돌을 감지하고 피하려고 시도합니다. 예를 들어 호스트에 `192.168.65.0/24`와 겹치는 기본이 아닌 경로가 있으면 다른 네트워크가 자동으로 선택됩니다. 이전과 마찬가지로 Docker Desktop 설정과 관리자 설정으로 이 선택을 재정의할 수 있습니다.
- Docker Desktop이 더 이상 Stargz Snapshotter 실패를 치명적인 오류로 처리하지 않습니다. 실패가 발생하면 Docker Desktop은 Stargz Snapshotter 없이 계속 실행됩니다.
- Ask Gordon이 더 이상 사용자가 제공한 URL의 이미지를 표시하지 않습니다.
- 이제 Ask Gordon이 모든 내장 MCP 도구와 사용자가 추가한 모든 MCP 도구를 실행하기 전에 확인을 요청합니다.

## 4.49.0

*2025-10-23*

!!! important "Important"

    Windows 10 21H2(19044)와 11 22H2(22621) 지원이 종료되었습니다. 다음 릴리스부터 Docker Desktop을 설치하려면 Windows 10 22H2(19045) 또는 Windows 11 23H2(22631)가 필요합니다.

### 보안

- Docker Desktop for Windows 설치 프로그램이 안전하지 않은 DLL 검색 순서 때문에 DLL 하이재킹에 취약하던 [CVE-2025-9164](https://www.cve.org/cverecord?id=CVE-2025-9164)를 수정했습니다. 설치 프로그램이 시스템 디렉터리를 확인하기 전에 사용자의 Downloads 폴더에서 필요한 DLL을 검색하므로, 악성 DLL을 배치하여 로컬 권한 상승이 가능했습니다.

### 새 기능

- 이제 Docker Desktop에서 [Docker Agent](../ai/docker-agent/index.md)를 사용할 수 있습니다.
- 이제 모든 사용자가 [Docker Debug](../reference/cli/docker/debug.md)를 무료로 사용할 수 있습니다.

### 업그레이드

- [Docker Engine v28.5.1](../engine/release-notes/28.md#2851)
- [Docker Compose v2.40.2](https://github.com/docker/compose/releases/tag/v2.40.2)
- [NVIDIA Container Toolkit v1.17.9](https://github.com/NVIDIA/nvidia-container-toolkit/releases/tag/v1.17.9)
- Docker Debug `v0.0.45` 

### 버그 수정과 개선

#### 모든 플랫폼

- 사용자가 새 프록시 비밀번호를 입력하기를 기다리는 동안 Docker Desktop이 만료된 비밀번호를 사용하던 문제를 수정했습니다.
- Docker Debug를 시작할 때 표시되던 'chown' 오류를 수정했습니다.
- 일부 전달된 UDP 포트가 멈추던 버그를 수정했습니다.

#### Mac

- 다른 Kubernetes 컨텍스트가 활성 상태일 때 Kubernetes 시작이 멈추던 문제를 수정했습니다. <https://github.com/docker/for-mac/issues/7771>을 수정합니다.
- Rosetta 설치가 취소되거나 실패하면 Docker Desktop에서 Rosetta가 비활성화됩니다.
- 이제 macOS에서 Docker Desktop을 설치하거나 업데이트하는 데 필요한 최소 OS 버전은 macOS Sonoma(버전 14) 이상입니다.

## 4.48.0

*2025-10-09*

!!! important "Important"

    macOS 13 지원이 종료되었습니다. 다음 릴리스부터 Docker Desktop을 설치하려면 macOS 14가 필요합니다.

### 새 기능

- 이제 [macOS](setup/install/mac-install.md#proxy-configuration)와 [Windows](setup/install/windows-install.md#proxy-configuration)의 설치 프로그램 플래그로 PAC 파일과 내장 PAC 스크립트를 지정할 수 있습니다.
- 관리자가 [macOS 구성 프로필](enterprise/enforce-sign-in/methods.md#macos-configuration-profiles-method-recommended)로 프록시 설정을 지정할 수 있습니다.

### 업그레이드

- [Docker Compose v2.40.0](https://github.com/docker/compose/releases/tag/v2.40.0)
- [Docker Buildx v0.29.1](https://github.com/docker/buildx/releases/tag/v0.29.1)
- [Docker Engine v28.5.1](../engine/release-notes/28.md#2851)
- Docker MCP 플러그인 `v0.22.0`
- [Docker Model CLI v0.1.42](https://github.com/docker/model-cli/releases/tag/v0.1.42)

### 버그 수정과 개선

#### 모든 플랫폼

- Desktop을 다시 시작할 때 kind 클러스터 상태가 가끔 초기화되던 문제를 수정했습니다. [docker/for-mac#77445](https://github.com/docker/for-mac/issues/7745)를 수정합니다.
- 최신 VS Code MCP 서버 변경 사항에 맞추어 더 이상 쓰이지 않는 `mcp` 키를 제거했습니다.
- 자격 증명 도우미를 [v0.9.4](https://github.com/docker/docker-credential-helpers/releases/tag/v0.9.4)로 업데이트했습니다.
- 사용자가 새 프록시 비밀번호를 입력하기를 기다리는 동안 Docker Desktop이 만료된 비밀번호를 사용하던 문제를 수정했습니다.
- 특정 조건에서 Docker Desktop이 Docker CLI 도구로 새 프로세스를 주기적으로 생성하던 버그를 수정했습니다. [docker/for-win#14944](https://github.com/docker/for-win/issues/14944)를 수정합니다.
- Compose를 통해 Docker Model Runner를 사용할 때 모델이 임베딩용으로 구성되지 않던 버그를 수정했습니다. 모델을 임베딩용으로 구성하도록 지정하려면 [Docker Compose의 AI 모델](../compose/how-tos/models-and-compose.md#model-configuration-options)에 설명된 대로 `--embeddings` 런타임 플래그를 명시적으로 추가해야 합니다. [docker/model-runner#166](https://github.com/docker/model-runner/issues/166)을 수정합니다.

#### Windows

- `HKLM\SOFTWARE\Docker Inc.\Docker\1.0` 레지스트리 키를 제거했습니다. Docker Desktop이 설치된 위치를 알아내려면 대신 경로에서 `docker.exe`를 찾으세요.
- IPv6가 비활성화되어 있을 때 WSL 2 모드의 시작 문제를 수정했습니다.

## 4.47.0

*2025-09-25*

### 보안

- Docker Desktop 4.46.0에서만 Enhanced Container Isolation의 [Docker 소켓 명령 제한](enterprise/hardened-desktop/enhanced-container-isolation/config.md#command-restrictions) 기능이 제대로 작동하지 않던(해당 구성이 무시되던) [CVE-2025-10657](https://www.cve.org/CVERecord?id=CVE-2025-10657)을 수정했습니다.

### 새 기능

- Docker의 MCP 카탈로그에 동적 MCP 서버 검색과 지원을 추가했습니다.
- 이제 관리자가 Enhanced Container Isolation을 사용하여 Docker 소켓이 마운트된 컨테이너에서 `docker plugin`과 `docker login` 명령을 차단할 수 있습니다.
- 새로운 Docker Model Runner 명령을 추가했습니다. `docker model requests`로 요청과 응답을 가져올 수 있습니다.

### 업그레이드

- [Docker Compose v2.39.4](https://github.com/docker/compose/releases/tag/v2.39.4)
- [Kubernetes v1.34.1](https://github.com/kubernetes/kubernetes/releases/tag/v1.34.1)

    - [CNI 플러그인 v1.7.1](https://github.com/containernetworking/plugins/releases/tag/v1.7.1)
    - [cri-tools v1.33.0](https://github.com/kubernetes-sigs/cri-tools/releases/tag/v1.33.0)
    - [cri-dockerd v0.3.20](https://github.com/Mirantis/cri-dockerd/releases/tag/v0.3.20)

- Docker Debug `v0.0.44`

### 버그 수정과 개선

#### 모든 플랫폼

- 이제 필터, 정렬, 개선된 검색 기능으로 MCP 서버를 더 쉽게 검색할 수 있습니다.
- 환경 변수가 빈 값으로 설정된 컨테이너를 디버깅할 때 Docker Debug가 더 이상 멈추지 않습니다.
- CLI의 풍부한 응답 렌더링, Docker Desktop Dashboard의 대화 컨텍스트, 재개 가능한 다운로드로 Docker Model Runner를 개선했습니다.

#### Mac

- `DYLD_INSERT_LIBRARIES` 환경 변수를 통해 서명된 임의의 동적 라이브러리를 Docker Desktop과 함께 로드할 수 있게 하던 `com.apple.security.cs.allow-dyld-environment-variables` 권한(entitlement)을 제거했습니다.
- 일부 고객 환경에서 구성 프로필을 사용한 로그인 강제가 작동하지 않던 회귀 문제를 수정했습니다.
- 로컬 콘텐츠 저장소에 쓸 때(`--push` 플래그 없이) `docker model package` 명령이 가끔 멈추던 버그를 수정했습니다.
- 재시작 정책 `unless-stopped`로 시작한 컨테이너가 다시 시작되지 않던 버그를 수정했습니다. [docker/for-mac#7744](https://github.com/docker/for-mac/issues/7744)를 수정합니다.

#### Windows

- Windows에서 Docker MCP Toolkit의 Goose MCP 클라이언트 연결을 수정했습니다.
- 통합 시도가 실패한 후 WSL 배포판의 "Skipping integration" 옵션과 관련된 문제를 해결했습니다.
- 로컬 콘텐츠 저장소에 쓸 때(`--push` 플래그 없이) `docker model package` 명령이 가끔 멈추던 버그를 수정했습니다.

## 4.46.0

*2025-09-11*

### 새 기능

- Docker MCP Toolkit을 위한 새로운 Learning center 둘러보기와 기타 온보딩 개선 사항을 추가했습니다.
- 이제 관리자가 [Settings Management로 PAC 구성](enterprise/hardened-desktop/settings-management/configure-json-file.md#proxy-settings)을 제어할 수 있습니다.
- Docker Desktop과 그 구성 요소의 업데이트를 더 쉽게 이해하고 관리할 수 있도록 업데이트 환경을 다시 설계했습니다.

### 업그레이드

- [Docker Buildx v0.28.0](https://github.com/docker/buildx/releases/tag/v0.28.0)
- [Docker Engine v28.4.0](../engine/release-notes/28.md#2840)

### 버그 수정과 개선

#### 모든 플랫폼

- 이제 Docker CLI에서 키-값 쌍(`"GODEBUG":"..."`)이 Docker 컨텍스트 메타데이터 안에 있으면 `GODEBUG` 환경 변수를 설정할 수 있습니다. 따라서 CLI 바이너리에서 일련번호가 음수인 인증서가 기본적으로 지원됩니다.
- Docker Subscription Service Agreement 링크가 최신 버전을 가리키도록 업데이트했습니다.

#### Mac

- `llama.cpp` 추론 프로세스의 샌드박싱을 활성화하여 Docker Model Runner의 보안을 개선했습니다.
- Docker Desktop이 느리게 시작되어 멈춘 것처럼 보이던 버그를 수정했습니다. [docker/for-mac#7671](https://github.com/docker/for-mac/issues/7671)을 수정합니다.

#### Windows

- `llama.cpp` 추론 프로세스의 샌드박싱을 활성화하여 Docker Model Runner의 보안을 개선했습니다.

#### Linux

- RHEL 제거 후 실행 순서의 경로 문제를 수정했습니다.

## 4.45.0

*2025-08-28*

### 새 기능

- 이제 [Docker Model Runner](../ai/model-runner/index.md)가 정식 출시되었습니다.

### 업그레이드

- [Docker Compose v2.39.2](https://github.com/docker/compose/releases/tag/v2.39.2)
- [Docker Buildx v0.27.0](https://github.com/docker/buildx/releases/tag/v0.27.0)
- [Docker Scout CLI v1.18.3](https://github.com/docker/scout-cli/releases/tag/v1.18.3)
- [Docker Engine v28.3.3](../engine/release-notes/28.md#2833)

### 버그 수정과 개선

#### 모든 플랫폼

- 인증이 필요한 프록시 뒤에서 진단 번들을 업로드할 때 `com.docker.diagnose`가 비정상 종료되던 버그를 수정했습니다.
- `kind` 의존성 이미지 `envoyproxy/envoy`를 v1.32.0에서 v1.32.6으로 업그레이드했습니다. `kind` 이미지를 미러링한다면 미러가 업데이트되었는지 확인하세요.

#### Mac

- 노트북이 절전 모드에서 깨어난 후 Docker Desktop이 비정상 종료되던 버그를 수정했습니다. [docker/for-mac#7741](https://github.com/docker/for-mac/issues/7741)을 수정합니다.
- VM이 가끔 **The virtual machine stopped unexpectedly.** 오류로 실패하던 문제를 수정했습니다.
- 컨테이너를 시작한 후 네트워크에 연결하거나 연결을 해제하면 포트 매핑이 깨지던 버그를 수정했습니다. [docker/for-mac#7693](https://github.com/docker/for-mac/issues/7693)을 수정합니다.

#### Windows

- 사용자에게 올바른 권한이 없을 때 CLI 플러그인이 기본적으로 `~/.docker/cli-plugins`에 배포되지 않던 버그를 수정했습니다.
- `docker-desktop` 배포판이 없으면 WSL 데이터 배포판의 위치 이동이 실패하던 버그를 수정했습니다.
- Docker Desktop Dashboard의 WSL 설치 URL에 있던 오타를 수정했습니다.
- 특정 WSL 배포판의 통합이 실패하던 문제를 수정했습니다. [docker/for-win#14686](https://github.com/docker/for-win/issues/14686)을 수정합니다.

## 4.44.3

*2025-08-20*

### 보안

- Docker Desktop에서 실행되는 악성 컨테이너가 Docker 소켓을 마운트하지 않고도 Docker Engine에 접근하여 추가 컨테이너를 실행할 수 있던 [CVE-2025-9074](https://www.cve.org/CVERecord?id=CVE-2025-9074)를 수정했습니다. 이로 인해 호스트 시스템의 사용자 파일에 무단으로 접근할 수 있었습니다. Enhanced Container Isolation(ECI)은 이 취약점을 완화하지 않습니다.

### 버그 수정과 개선

- Docker Offload 대화 상자 때문에 사용자가 대시보드에 접근할 수 없던 버그를 수정했습니다.

## 4.44.2

*2025-08-15*

### 버그 수정과 개선

- **Beta features** 설정 탭에 [Docker Offload](../offload/index.md)를 추가하고 [Docker Offload Beta](https://www.docker.com/products/docker-offload/)를 지원하는 업데이트를 포함합니다.

## 4.44.1

*2025-08-13*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/201842/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/201842/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/201842/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/201842/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/201842/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/201842/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/201842/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/201842/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/201842/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/201842/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/201842/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/201842/checksums.txt))

### 버그 수정과 개선

#### 모든 플랫폼

- Desktop Settings Management에서 값을 지정하지 않고 `vpnkit` CIDR을 잠그면 시작이 실패하던, 버전 4.44.0에서 발견된 문제를 수정했습니다.

#### Windows

- 레거시 `version-pack-data` 디렉터리 구조를 사용하는 배포판에서 업그레이드한 후 볼륨과 컨테이너가 보이지 않던 문제를 수정했습니다.
- WSL 2에서 Docker CLI가 **Proxy Authentication Required** 오류로 실패하던 드문 문제를 해결했습니다.
- 사용자에게 `~/.docker/cli-plugins` 디렉터리의 실행 권한이 없으면 CLI 플러그인이 그 디렉터리에 배포되지 않던 버그를 수정했습니다.

## 4.44.0

*2025-08-07*

### 새 기능

- WSL 2의 안정성을 개선했습니다.
- 이제 요청과 응답을 검사하여 Docker Model Runner의 모델 관련 문제를 진단할 수 있습니다.
- 여러 모델을 실행하고 리소스가 부족하면 경고를 받는 기능을 추가했습니다. 이로써 큰 모델을 사용할 때 Docker Desktop이 멈추는 것을 방지합니다.
- MCP Toolkit에 새로운 MCP 클라이언트 Gemini CLI와 Goose를 추가했습니다.
- `docker desktop enable model-runner`에 `--gpu`(Windows 전용)와 `--cors` 플래그를 도입했습니다.
- Docker Desktop CLI에 새로운 `docker desktop kubernetes` 명령을 추가했습니다.
- 이제 **Settings**에서 특정 구성 옵션을 검색할 수 있습니다.
- 성능 향상을 위해 이제 Apple Virtualization이 기본 VMM이며 QEMU Virtualization은 제거되었습니다. [블로그 글](https://www.docker.com/blog/docker-desktop-for-mac-qemu-virtualization-option-to-be-deprecated-in-90-days/)을 참고하세요.
- DockerVMM의 성능과 안정성을 개선했습니다.

### 업그레이드

- [Docker Compose v2.39.1](https://github.com/docker/compose/releases/tag/v2.39.1)
- [Docker Buildx v0.26.1](https://github.com/docker/buildx/releases/tag/v0.26.1)
- [Docker Engine v28.3.2](../engine/release-notes/28.md#2832)
- [Docker Scout CLI v1.18.2](https://github.com/docker/scout-cli/releases/tag/v1.18.2)
- [Docker Model CLI v0.1.36](https://github.com/docker/model-cli/releases/tag/v0.1.36)
- [Docker Desktop CLI v0.2.0](features/desktop-cli.md)

### 보안

버전 1.17.7까지의 CDI 모드 NVIDIA Container Toolkit에 영향을 주는 심각한 취약점인 [CVE-2025-23266](https://nvd.nist.gov/vuln/detail/CVE-2025-23266)을 인지하고 있습니다. Docker Desktop에는 영향을 받지 않는 버전 1.17.8이 포함되어 있습니다. 그러나 이전 툴킷 버전을 번들로 포함한 구버전 Docker Desktop은 CDI 모드를 수동으로 활성화했다면 영향을 받을 수 있습니다. 패치된 버전을 사용하려면 Docker Desktop 4.44 이상으로 업그레이드하세요.

### 버그 수정과 개선

#### 모든 플랫폼

- containerd 이미지 저장소가 활성화되어 있을 때 zstd 차등 레이어가 있는 이미지를 풀하는 문제를 수정했습니다.
- Enhanced Container Isolation을 사용할 때 `--restart` 플래그로 실행한 컨테이너가 제대로 다시 시작되지 않던 버그를 수정했습니다.
- [Kubernetes 사용자 지정 레지스트리 이미지](use-desktop/kubernetes.md#configuring-a-custom-image-registry-for-kubernetes-control-plane-images)와 Enhanced Container Isolation(ECI)의 상호 작용을 개선하여, Kubernetes 컨트롤 플레인 이미지에 사용자 지정 레지스트리를 사용할 때 [ECI Docker 소켓 이미지 목록](enterprise/hardened-desktop/enhanced-container-isolation/config.md)을 더 이상 수동으로 업데이트할 필요가 없습니다.
- 사용자에게 로그인이 요구되지만 현재 로그아웃된 상태이면 Docker Desktop을 다시 시작한 후 kind 모드의 Docker Desktop Kubernetes 클러스터가 시작되지 않던 버그를 수정했습니다.
- [Enhanced Container Isolation](enterprise/hardened-desktop/enhanced-container-isolation/index.md)이 활성화되어 있을 때 MCP 시크릿을 컨테이너에 마운트할 수 없던 버그를 수정했습니다.
- `--publish`가 이미 지정되어 있을 때 `--publish-all`을 사용할 수 없던 버그를 수정했습니다.
- **Images** 보기가 무한히 스크롤되던 버그를 수정했습니다. [docker/for-mac#7725](https://github.com/docker/for-mac/issues/7725)를 수정합니다.
- Resource Saver 모드에서 **Volumes** 탭이 비어 있던 버그를 수정했습니다.
- 첫 실행 시 표시되는 서비스 약관 텍스트를 업데이트했습니다.
- 새로 릴리스된 GGUF 형식을 더 견고하게 파싱합니다.

#### Mac

- DockerVMM에서 디스크 공간을 회수할 때 발생하던 디스크 손상을 수정했습니다.
- 일반적인 사용에서의 성능 향상을 다시 도입하여 4.42.0부터 있던 DockerVMM의 회귀 문제를 수정했습니다.
- QEMU 하이퍼바이저를 제거하고 새 기본값인 Apple Virtualization으로 전환했습니다. [블로그 글](https://www.docker.com/blog/docker-desktop-for-mac-qemu-virtualization-option-to-be-deprecated-in-90-days/)을 참고하세요.
- Traefik이 컨테이너의 포트를 자동 감지하지 못하던 버그를 수정했습니다. [docker/for-mac#7693](https://github.com/docker/for-mac/issues/7693)을 수정합니다.
- 컨테이너를 시작한 후 네트워크에 연결하거나 연결을 해제하면 포트 매핑이 깨지던 버그를 수정했습니다. [docker/for-mac#7693](https://github.com/docker/for-mac/issues/7693#issuecomment-3131427879)을 수정합니다.
- `io_uring`을 차단하던 eBPF를 제거했습니다. 컨테이너에서 `io_uring`을 활성화하려면 `--security-opt seccomp=unconfined`를 사용하세요. [docker/for-mac#7707](https://github.com/docker/for-mac/issues/7707)을 수정합니다.
- 이제 Docker Model Runner가 GPT OSS 모델을 지원합니다.

#### Windows

- 명명된 파이프의 보안 설명자에 `docker-users` 그룹을 다시 추가했습니다.
- 현재 사용자에게 `SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall` 레지스트리 키가 없을 때 발생하던 설치 프로그램의 비정상 종료를 수정했습니다.
- Docker Desktop이 `com.docker.build` 프로세스를 누수시켜 시작되지 않을 수 있던 버그를 수정했습니다. [docker/for-win#14840](https://github.com/docker/for-win/issues/14840)을 수정했습니다.
- `cgroups v1`을 사용하는 WSL에서 Enhanced Container Isolation(ECI)이 활성화되어 있으면 kind 모드의 Docker Desktop Kubernetes가 시작되지 않던 버그를 수정했습니다.
- UI의 WSL 설치 URL에 있던 오타를 수정했습니다.
- 이제 Docker Model Runner가 GPT OSS 모델을 지원합니다.

## 4.43.2

*2025-07-15*

### 업그레이드

- [Docker Compose v2.38.2](https://github.com/docker/compose/releases/tag/v2.38.2)
- [Docker Engine v28.3.2](../engine/release-notes/28.md#2832)
- Docker Model CLI v0.1.33

## 4.43.1

*2025-07-04*

### 버그 수정과 개선

#### 모든 플랫폼

- Ask Gordon 응답에 HTML 태그가 포함되면 Docker Desktop UI가 깨지던 문제를 수정했습니다.
- 확장이 자신의 백엔드와 통신하지 못하던 문제를 수정했습니다.

## 4.43.0

*2025-07-03*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/198134/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/198134/checksums.txt))
- [Windows ARM 얼리 액세스](https://desktop.docker.com/win/main/arm64/198134/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/198134/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/198134/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/198134/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/198134/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/198134/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/198134/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/198134/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/198134/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/198134/checksums.txt))

### 새 기능

- 이제 [Compose Bridge](../compose/bridge/index.md)가 정식 출시되었습니다.

### 업그레이드

- [Docker Buildx v0.25.0](https://github.com/docker/buildx/releases/tag/v0.25.0)
- [Docker Compose v2.38.1](https://github.com/docker/compose/releases/tag/v2.38.1)
- [Docker Engine v28.3.0](../engine/release-notes/28.md#2830)
- [NVIDIA Container Toolkit v1.17.8](https://github.com/NVIDIA/nvidia-container-toolkit/releases/tag/v1.17.8)

### 보안

- 민감한 시스템 환경 변수가 Docker Desktop 진단 로그에 포함되어 시크릿이 노출될 수 있던 [CVE-2025-6587](https://www.cve.org/CVERecord?id=CVE-2025-6587)을 수정했습니다.

### 버그 수정과 개선

#### 모든 플랫폼

- 이미 실행 중인 컨테이너에 `docker start`를 실행하면 컨테이너의 포트 매핑이 사라지던 버그를 수정했습니다.
- 컨테이너를 다시 시작했을 때 컨테이너 포트가 GUI에 표시되지 않던 버그를 수정했습니다.
- 애플리케이션 시작 시 Docker API `500 Internal Server Error for API route and version` 오류를 일으키던 버그를 수정했습니다.
- 이제 설정의 **Apply & restart** 버튼 레이블이 **Apply**로 바뀌었습니다. 변경한 설정을 적용할 때 더 이상 VM이 다시 시작되지 않습니다.
- `fsck` 중에 Docker가 종료되면 디스크가 손상되던 버그를 수정했습니다.
- `kind` Kubernetes 클러스터를 사용할 때 WSL2의 `~/.kube/config`가 잘못되던 버그를 수정했습니다.
- Docker Desktop을 수동으로 일시 중지한 경우 Docker API / `docker` CLI 명령에 명시적인 오류를 반환합니다.
- Admin 설정과 Cloud 설정의 알 수 없는 키가 실패를 일으키던 문제를 수정했습니다.

#### Mac

- `io_uring`을 차단하던 `eBPF`를 제거했습니다. 컨테이너에서 `io_uring`을 활성화하려면 `--security-opt seccomp=unconfined`를 사용하세요. [docker/for-mac#7707](https://github.com/docker/for-mac/issues/7707)을 수정합니다.

#### Windows

- 현재 사용자에게 `SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall` 레지스트리 키가 없을 때 Docker Desktop 설치 프로그램이 비정상 종료되던 문제를 수정했습니다.
- Docker Desktop이 `com.docker.build` 프로세스를 누수시켜 시작되지 않을 수 있던 버그를 수정했습니다. [docker/for-win#14840](https://github.com/docker/for-win/issues/14840)을 수정합니다.

### 알려진 문제

#### 모든 플랫폼

- `docker buildx bake`는 최상위 models 어트리뷰트가 있는 Compose 파일의 이미지를 빌드하지 않습니다. 대신 `docker compose build`를 사용하세요.
- HTML이 포함된 Gordon 응답으로 인해 Desktop UI가 영구적으로 깨질 수 있습니다. 해결 방법으로, `persisted-state.json` 파일을 삭제하여 UI를 초기화할 수 있습니다. 이 파일은 다음 디렉터리에 있습니다.

    - Windows: `%APPDATA%\Docker Desktop\persisted-state.json`
    - Linux: `$XDG_CONFIG_HOME/Docker Desktop/persisted-state.json` or `~/.config/Docker Desktop/persisted-state.json`
    - Mac: `~/Library/Application Support/Docker Desktop/persisted-state.json`

#### Windows

- Docker Desktop의 "host networking" 기능과 최신 WSL 2 Linux 커널이 호환되지 않을 수 있습니다. 이러한 문제가 발생하면 WSL 2를 2.5.7로 다운그레이드하세요.

## 4.42.1

*2025-06-18*

### 업그레이드

- [Docker Compose v2.37.1](https://github.com/docker/compose/releases/tag/v2.37.1)

### 버그 수정과 개선

#### 모든 플랫폼

- 프록시 구성이 유효하지 않을 때 Docker 도메인에 도달할 수 없던 문제를 수정했습니다.
- 포트를 노출할 때 발생할 수 있던 교착 상태를 수정했습니다.
- `docker run -p` 포트가 사라질 수 있던 경쟁 상태를 수정했습니다.

#### Mac

- 스크립트를 사용할 때처럼 컨테이너를 생성한 직후 검사하면 컨테이너의 포트 목록이 비어 보이던 버그를 수정했습니다. [docker/for-mac#7693](https://github.com/docker/for-mac/issues/7693)

#### Windows

- WSL 2 배포판에서 `docker` CLI 명령이 멈추지 않도록 WSL 2의 Resource Saver 모드를 비활성화했습니다. [docker/for-win#14656](https://github.com/docker/for-win/issues/14656#issuecomment-2960285463)

## 4.42.0

*2025-06-04*

### 새 기능

- IPv6 지원으로 네트워크 호환성을 확장했습니다.
- 이제 Docker MCP Toolkit이 Docker Desktop에 기본으로 통합되었습니다.
- 이제 Qualcomm/ARM GPU에서 실행되는 Windows 시스템에서 Docker Model Runner를 사용할 수 있습니다.
- 추론 엔진의 출력을 실시간으로 볼 수 있도록 Models 보기에 **Logs** 탭을 추가했습니다.
- 이제 Gordon에 MCP Toolkit이 통합되어 100개가 넘는 MCP 서버에 접근할 수 있습니다.

### 업그레이드

- [Docker Buildx v0.24.0](https://github.com/docker/buildx/releases/tag/v0.24.0)
- [Docker Engine v28.2.2](../engine/release-notes/28.md#2822)
- [Compose Bridge v0.0.20](https://github.com/docker/compose-bridge-binaries/releases/tag/v0.0.20)
- [Docker Compose v2.36.2](https://github.com/docker/compose/releases/tag/v2.36.2)
- [NVIDIA Container Toolkit v1.17.7](https://github.com/NVIDIA/nvidia-container-toolkit/releases/tag/v1.17.7)
- [Docker Scout CLI v1.18.0](https://github.com/docker/scout-cli/releases/tag/v1.18.0)

### 버그 수정과 개선

#### 모든 플랫폼

- 이제 Docker Desktop이 일련번호가 음수인 인증서를 허용합니다.
- 컨테이너에 `seccomp`를 기본적으로 다시 활성화합니다. 컨테이너의 seccomp를 비활성화하려면 `docker run --security-opt seccomp=unconfined`를 사용하세요.
- 메모리가 부족할 때 Docker Desktop이 멈추던 버그를 수정했습니다.
- 컨테이너에서 `io_uring` 시스템 호출을 차단합니다.
- Docker Hub에서 모델을 직접 풀하는 기능을 추가하여 모델에 접근하고 사용하는 과정을 단순화했습니다.
- 이제 Mac과 Linux에서 Docker Desktop을 새로 설치하거나 기본값으로 초기화하면 디스크 사용량 제한이 물리 디스크의 크기로 설정됩니다.
- 이제 설정 UI의 최대 디스크 크기가 호스트 파일 시스템의 전체 용량과 일치합니다.
- 이제 **Models** 보기에 `ai` 네임스페이스의 모델을 나열하는 **Docker Hub** 탭이 있습니다.
- 10개가 넘는 조직이 강제될 때의 로그인 강제 메시지를 개선했습니다.
- IPv6 포트를 완전히 지원하도록 Docker Desktop이 포트를 매핑하는 방식을 변경했습니다.
- 마우스가 가까이 가면 Dashboard 컨테이너 로그 화면의 스크롤 막대가 사라지던 버그를 수정했습니다.
- Teams 구독 사용자의 [로그인 강제](enterprise/enforce-sign-in/index.md)를 수정했습니다.
- 이제 Model Runner에서 `llama.cpp` 서버가 스트리밍과 도구 호출을 지원합니다.
- 이제 모든 구독에서 로그인 강제 기능을 사용할 수 있습니다.

#### Mac

- Docker VMM을 사용할 때 디스크의 최소 사용량 제한이 항상 64GB이던 버그를 수정했습니다.
- Docker Desktop Linux VM에서 메모리 보호 키 메커니즘을 비활성화했습니다. 이 메커니즘 때문에 VS Code Dev Containers가 제대로 작동하지 않았습니다. [docker/for-mac#7667](https://github.com/docker/for-mac/issues/7667)을 참고하세요.
- Kubernetes의 영구 볼륨 클레임(persistent volume claim)을 수정했습니다. [docker/for-mac#7625](https://github.com/docker/for-mac/issues/7625)를 수정합니다.
- Apple virtualization.framework를 사용할 때 VM이 시작되지 않던 버그를 수정했습니다.
- 이제 Docker Desktop을 설치하거나 업데이트하는 데 필요한 최소 버전은 macOS Ventura 13.3입니다.

#### Windows

- Windows WSL의 Enhanced Container Isolation에서 컨테이너 안의 하드 링크가 있는 파일의 소유권이 `nobody:nogroup`이던 버그를 수정했습니다.
- Docker Desktop이 비정상 종료되던 버그를 수정했습니다. [docker/for-win#14782](https://github.com/docker/for-win/issues/14782)와 관련이 있습니다.
- WSL 2로 시작할 때 `The network name cannot be found` 오류를 일으키던 버그를 수정했습니다. [docker/for-win#14714](https://github.com/docker/for-win/issues/14714)를 수정합니다.
- 제거할 때 Docker Desktop이 hosts 파일의 항목을 제거하지 않던 문제를 수정했습니다.
- 일부 시스템 언어에서 자동 시작 레지스트리 키를 읽을 때 발생하던 문제를 수정했습니다. [docker/for-win#14731](https://github.com/docker/for-win/issues/14731)을 수정합니다.
- Docker Desktop이 /etc/wsl.conf에 인식할 수 없는 `crossDistro` 옵션을 추가하여 WSL 2가 오류를 기록하던 버그를 수정했습니다. [microsoft/WSL#4577](https://github.com/microsoft/WSL/issues/4577)을 참고하세요.
- 다른 WSL 배포판이 여전히 Linux cgroups v1을 사용하고 있으면 WSL 2.5.7에서 Docker Desktop이 시작되지 않던 버그를 수정했습니다. [docker/for-win#14801](https://github.com/docker/for-win/issues/14801)을 수정합니다.
- 이제 Docker Desktop 애플리케이션이 제대로 작동하는 데 필요한 최소 버전은 Windows Subsystem for Linux(WSL) 버전 2.1.5입니다.

### 알려진 문제

#### 모든 플랫폼

- 이 릴리스에는 `docker port`의 회귀 문제가 있어 testcontainers-node를 사용할 때 "No host port found for host IP" 오류가 발생합니다. [testcontainers/testcontainers-node#818](https://github.com/testcontainers/testcontainers-node/issues/818#issuecomment-2941575369)을 참고하세요.

#### Windows

- Wasm으로 컨테이너를 실행하면 산발적으로 멈춥니다. [docker/for-mac#7666](https://github.com/docker/for-mac/issues/7666)을 참고하세요.
- 일부 컴퓨터에서는 Resource Saver 때문에 다른 WSL 2 배포판이 멈춥니다. 해결 방법은 Resource Saver를 비활성화하는 것입니다. [docker/for-win#14656](https://github.com/docker/for-win/issues/14656)을 참고하세요.

## 4.41.2

*2025-05-06*

### 버그 수정과 개선

#### 모든 플랫폼

- Docker Model Runner가 지원되지 않거나 활성화되지 않았을 때도 GUI에 `Models` 메뉴가 표시되던 문제를 수정했습니다.

## 4.41.1

*2025-04-30*

### 버그 수정과 개선

#### 모든 플랫폼

- `admin-settings.json` 파일에 프록시 구성을 지정하면 Docker Desktop이 시작되지 않던 문제를 수정했습니다.

#### Windows

- 시스템 `PATH`에 포함된 디렉터리에 `llama.cpp` DLL을 두지 않도록 하여 서드파티 도구(예: Ollama)와 충돌할 수 있던 문제를 수정했습니다.

## 4.41.0

*2025-04-28*

### 새 기능

- 이제 NVIDIA GPU가 있는 x86 Windows 컴퓨터에서 Docker Model Runner를 사용할 수 있습니다.
- 이제 Docker Model Runner로 Docker Hub에 [모델을 푸시](../ai/model-runner/index.md#push-a-model-to-docker-hub)할 수 있습니다.
- Mac과 Windows용 Docker Desktop에 Docker Model Runner의 모델 관리와 채팅 인터페이스 지원을 추가했습니다(Docker Model Runner를 지원하는 하드웨어). 이제 새로운 전용 인터페이스에서 로컬 AI 모델을 보고, 상호 작용하고, 관리할 수 있습니다.
- 이제 [Docker Compose](../compose/how-tos/models-and-compose.md)와 Testcontainers [Java](https://java.testcontainers.org/modules/docker_model_runner/) 및 [Go](https://golang.testcontainers.org/modules/dockermodelrunner/)가 Docker Model Runner를 지원합니다.
- [Microsoft App Store](https://apps.microsoft.com/detail/xp8cbj40xlbwkx?hl=en-GB&gl=GB)에서 Docker Desktop을 제공합니다.

### 업그레이드

- [Docker Engine v28.1.1](../engine/release-notes/28.md#2811)
- [Docker Compose v2.35.1](https://github.com/docker/compose/releases/tag/v2.35.1)
- [Docker Buildx v0.23.0](https://github.com/docker/buildx/releases/tag/v0.23.0)
- [Docker Scout CLI v1.17.1](https://github.com/docker/scout-cli/releases/tag/v1.17.1)
- [Compose Bridge v0.0.19](https://github.com/docker/compose-bridge-binaries/releases/tag/v0.0.19)

### 보안

- 사용자 컴퓨터에 접근할 수 있는 공격자가 Docker Desktop이 업데이트될 때 권한 상승을 수행할 수 있던 [CVE-2025-3224](https://www.cve.org/CVERecord?id=CVE-2025-3224)를 수정했습니다.
- MacOS 구성 프로필을 사용할 때 Registry Access Management(RAM) 정책이 강제되지 않아 사용자가 승인되지 않은 레지스트리에서 이미지를 풀할 수 있던 [CVE-2025-4095](https://www.cve.org/CVERecord?id=CVE-2025-4095)를 수정했습니다.
- 사용자 컴퓨터에 읽기 권한이 있는 공격자가 실행 중인 컨테이너에 구성된 환경 변수를 비롯한 민감한 정보를 Docker Desktop 로그 파일에서 얻을 수 있던 [CVE-2025-3911](https://www.cve.org/CVERecord?id=CVE-2025-3911)을 수정했습니다.

### 버그 수정과 개선

#### 모든 플랫폼

- 호스트에 열린 파일 핸들이 지나치게 많아지던 DockerVMM의 버그를 수정했습니다.
- `admin-settings.json` 파일에 선택 사항인 `configurationFileVersion` 구성이 없으면 Docker Desktop이 시작되지 않던 문제를 수정했습니다.
- 나가는 UDP 연결이 너무 일찍 닫히던 버그를 수정했습니다.
- 고급 검색 기능과 컨테이너 수준 필터링으로 로그 읽기 환경을 개선하여 더 빠르게 디버깅하고 문제를 해결할 수 있습니다.
- Registry Access Management 구성을 다운로드할 때의 오류 메시지를 개선했습니다.
- 이제 Docker가 ICMPv4 소켓을 바인딩할 수 없으면 종료하지 않고 오류를 기록한 뒤 계속합니다.
- Docker Desktop Linux VM에서 메모리 보호 키 메커니즘을 활성화하여 Oracle 데이터베이스 이미지 같은 컨테이너가 올바르게 실행됩니다.
- Mac, Windows Hyper-V, Linux에서 [Enhanced Container Isolation](enterprise/hardened-desktop/enhanced-container-isolation/index.md)이 활성화되어 있을 때 컨테이너가 `/proc/sys/kernel/shm*` sysctl에 접근하는 문제를 수정했습니다.
- Linux 컨테이너에서 firewalld를 실행하는 데 필요한 커널 모듈 `nft_fib_inet`을 추가했습니다.
- MacOS QEMU Virtualization 옵션은 2025년 7월 14일에 사용 중단됩니다.

#### Mac

- CPU 사용량이 높아지던 버그를 수정했습니다. [docker/for-mac#7643](https://github.com/docker/for-mac/issues/7643)을 수정합니다.
- M3 Mac에서 Rosetta를 사용할 때의 다중 아키텍처 빌드 문제를 수정했습니다.
- `/Library/Application Support/com.docker.docker/` 디렉터리가 없으면 RAM 정책 제한을 적용하지 못할 수 있던 문제를 수정했습니다.

#### Windows

- 이제 Windows `.exe` 설치 프로그램이 잠긴 파일을 더 잘 처리합니다. [docker/for-win#14299](https://github.com/docker/for-win/issues/14299)와 [docker/for-win#14316](https://github.com/docker/for-win/issues/14316)을 수정합니다.
- 설치 후 `Docker Desktop.exe`에 버전 정보가 표시되지 않던 문제를 수정했습니다. [docker/for-win#14703](https://github.com/docker/for-win/issues/14703)을 수정합니다.

### 알려진 문제

#### 모든 플랫폼

- `desktop.plist`(macOS) 또는 레지스트리 키(Windows)로 로그인을 강제하면서 `registry.json`도 있는 경우, 사용자가 `desktop.plist`/레지스트리 키에 나열된 조직에는 속하지만 `registry.json`에 지정된 조직에는 속하지 않으면 로그인이 실패합니다. 이를 해결하려면 `registry.json` 파일을 제거하세요.

#### Windows

- `allowedOrgs` Windows 레지스트리 키에 공백으로 구분하는 형식으로 여러 조직을 지정하면 로그인이 실패하고 사용자가 로그아웃됩니다. 해결 방법으로, 레지스트리 키 값에서 각 조직을 별도의 줄에 지정하세요.

## 4.40.0

*2025-03-31*

### 새 기능

- 이제 [Docker Model Runner(Beta)](../ai/model-runner/index.md)를 사용하여 Docker Desktop에서 직접 Docker Hub의 AI 모델을 풀하고, 실행하고, 관리할 수 있습니다. 현재 Apple Silicon을 사용하는 Docker Desktop for Mac에서 사용할 수 있습니다.

### 업그레이드

- [Docker Buildx v0.22.0](https://github.com/docker/buildx/releases/tag/v0.22.0)
- [Docker Compose v2.34.0](https://github.com/docker/compose/releases/tag/v2.34.0)
- [Docker Engine v28.0.4](../engine/release-notes/28.md#2804)
- [Docker Scout CLI v1.17.0](https://github.com/docker/scout-cli/releases/tag/v1.17.0)
- [compose-bridge v0.0.18](https://github.com/docker/compose-bridge-binaries/releases/tag/v0.0.18)
- [NVIDIA Container Toolkit v1.17.5](https://github.com/NVIDIA/nvidia-container-toolkit/releases/tag/v1.17.5)

### 버그 수정과 개선

#### 모든 플랫폼

- `docker-proxy`가 컨테이너로 UDP 데이터그램을 전달하지 않게 되던 버그를 수정했습니다.
- docker-proxy가 컨테이너로의 UDP 연결을 너무 일찍 닫아 소스 주소가 불필요하게 바뀌던 버그를 수정했습니다.
- 일부 시나리오에서 Docker Desktop Kubernetes가 시작되지 않던 경쟁 상태를 수정했습니다.
- 프록시가 구성된 환경에서 ECI가 저장소로부터 이미지 다이제스트 정보를 수집하는 방식을 개선했습니다.
- 이제 비공개 Extension Marketplace를 생성할 때 새로운 `--timeout` 플래그로 타임아웃을 지정할 수 있습니다.
- Mac과 Linux에서 사용하지 않는 내부 도우미 도구 `com.docker.admin`을 제거했습니다.

#### Mac

- Docker VMM에서 오래된 디렉터리 캐시 때문에 이동했거나 새로 만든 파일을 감지하지 못하던 문제를 수정했습니다.
- Time Machine 유틸리티가 제한되었을 때 나타나던 Continue/Restart 팝업을 제거했습니다.
- 이제 Docker Desktop에서 `docker run -v /path/to/unix.sock:/unix.sock`으로 Unix 도메인 소켓을 컨테이너와 공유할 수 있습니다. 바인드 마운트에 소켓의 전체 경로를 지정해야 합니다. [for-mac/#483](https://github.com/docker/for-mac/issues/483)을 참고하세요.
- 포트가 지정된 서버의 토큰이 저장되어 있을 때 `docker-credential-osxkeychain`과 `docker-credential-desktop`이 잘못된 형식의 URI를 반환하던 버그를 수정했습니다.

#### Windows

- 이제 Windows MSI와 `.exe` 설치 프로그램이 GUI로 설치할 때 기본적으로 Windows Containers를 비활성화합니다.
- WSL2에서 포트 매핑 처리량을 개선했습니다.

### 알려진 문제

#### Windows

- 권한 있는 도우미(privileged helper) 오류 메시지가 표시된 동안 Windows Containers로 전환하면 일관성 없는 상태가 될 수 있습니다. 해결 방법으로, Docker Desktop을 종료하고 `settings-store.json`에서 `UseWindowsContainers`를 `false`로 변경한 다음 Docker Desktop을 다시 시작하세요.
- 설치 후 `Docker Desktop.exe`에 최신 버전 정보가 포함되지 않습니다.

## 4.39.0

*2025-03-05*

### 새 기능

- 이제 [Docker Desktop CLI](features/desktop-cli.md)가 정식 출시되었습니다. 새로운 `docker desktop logs` 명령으로 로그를 출력할 수도 있습니다.
- 이제 Docker Desktop이 [`docker load`](../reference/cli/docker/image/load.md)와 [`docker save`](../reference/cli/docker/image/save.md)에서 `--platform` 플래그를 지원합니다. 이를 통해 다중 플랫폼 이미지의 일부만 가져오고 내보낼 수 있습니다.

### 업그레이드

- [Docker Compose v2.33.1](https://github.com/docker/compose/releases/tag/v2.33.1)
- [Docker Buildx v0.21.1](https://github.com/docker/buildx/releases/tag/v0.21.1)
- [Kubernetes v1.32.2](https://github.com/kubernetes/kubernetes/releases/tag/v1.32.2)
- [Docker Engine v28.0.1](../engine/release-notes/28.md#2801)
- [Docker Scout CLI v1.16.3](https://github.com/docker/scout-cli/releases/tag/v1.16.3)

### 보안

- 로그 파일에 프록시 인증 자격 증명이 평문으로 노출될 수 있던 [CVE-2025-1696](https://www.cve.org/CVERecord?id=CVE-2025-1696)을 수정했습니다.

### 버그 수정과 개선

#### 모든 플랫폼

- 이제 Ask Gordon이 Docker 이미지, 컨테이너, 볼륨에 대한 더 깊은 컨텍스트를 제공하고, 더 빠르게 지원하며, Docker Desktop과 Docker CLI로 더 많은 사용자 작업을 할 수 있게 합니다.
- `docker history`에서 사용자가 특정 플랫폼을 선택할 수 있게 하여 다중 플랫폼 이미지를 지원합니다.
- 포트 매핑이 있는 컨테이너가 존재할 때마다 CLI와 Docker Desktop 이외의 클라이언트에서 3초의 지연이 발생하던 문제를 수정했습니다. [docker/for-mac#7575](https://github.com/docker/for-mac/issues/7575)를 참고하세요.
- 허용된 이미지나 허용된 이미지에서 파생된 이미지를 사용하는 컨테이너에서 Docker 소켓 마운트를 가끔 차단하던 ECI Docker 소켓 권한의 버그를 수정했습니다.
- 엔진을 다시 시작한 직후 Docker Desktop이 Resource Saver 모드로 다시 들어가지 못하던 버그를 수정했습니다.
- 만료된 PKI 인증서 때문에 Kubernetes 클러스터가 작동을 멈추던 문제를 수정했습니다.

#### Mac

- cgroups 컨트롤러를 잘못 식별하여 Java 컨테이너가 종료되던 OpenJDK의 버그를 해결하기 위해 Linux 커널을 `v6.10.14`로 다운그레이드했습니다. [docker/for-mac#7573](https://github.com/docker/for-mac/issues/7573)을 참고하세요.
- `usbip`을 수정하기 위해 루트 마운트 네임스페이스에 `/usr/share/misc/usb.ids`를 추가했습니다.
- Docker VMM을 사용할 때 CPU 제한 표시가 최대 8로 제한되던 문제를 수정했습니다.
- 시작이 멈추고 `com.docker.backend` 프로세스가 CPU를 100% 사용하던 문제를 수정했습니다. [docker/for-mac#6951](https://github.com/docker/for-mac/issues/6951)을 참고하세요.
- M4 Macbook Pro에서 실행되는 모든 Java 프로그램이 SIGILL 오류를 내던 버그를 수정했습니다. [docker/for-mac#7583](https://github.com/docker/for-mac/issues/7583)을 참고하세요.
- VM을 시작하면 호스트가 비정상 종료되므로 macOS 15.4 beta 1에서 시작을 차단했습니다. <https://developer.apple.com/documentation/macos-release-notes/macos-15_4-release-notes#Virtual-Machines>를 참고하세요.
- myIPAddress PAC 파일 함수가 잘못된 인터페이스에서 호스트 IP를 가져와 프록시가 잘못 선택되던 문제를 수정했습니다.

#### Windows

- WSL에서 앱을 실행할 때 `docker compose log`가 스트리밍되지 않던 버그를 수정했습니다.
- Docker Desktop이 WSL을 사용할 때 Enhanced Container Isolation에서 Paketo 빌드팩이 실패하던 버그를 수정했습니다.
- WSL 버전 1 배포판이 설치되어 있으면 WSL 2 통합이 실패하던 버그를 수정했습니다.
- WSL 배포판이 활성화되어 있으면 일부 CLI 플러그인 업데이트가 실패하던 버그를 수정했습니다.
- 프록시 구성에 PAC 파일을 사용할 때 Docker Desktop 로그인이 멈추어 UI가 흐려지고 접근이 차단되던 버그를 수정했습니다.

#### Linux

- 이제 설정의 **Software Updates** 페이지가 사용 가능한 최신 버전을 가리킵니다.

## 4.38.0

*2025-01-30*

### 새 기능

- 이제 PKG 설치 프로그램을 통한 Docker Desktop 설치가 정식 출시되었습니다.
- 이제 구성 프로필을 통한 로그인 강제가 정식 출시되었습니다.
- 이제 Docker Compose, Docker Scout, Docker CLI, Ask Gordon을 Docker Desktop과 별개로, 전체를 다시 시작하지 않고 업데이트할 수 있습니다(Beta).
- Docker Desktop CLI에 새로운 [`update` 명령](../reference/cli/docker/desktop/update.md)을 추가했습니다(Mac 전용).
- 이제 [Bake](../build/bake/index.md)가 정식 출시되었으며 권한(entitlement)과 조합 가능한 어트리뷰트를 지원합니다.
- 이제 Docker Desktop에서 [다중 노드 Kubernetes 클러스터](settings-and-maintenance/settings.md#kubernetes)를 만들 수 있습니다.
- [Ask Gordon](../ai/gordon/index.md)을 더 폭넓게 사용할 수 있습니다. 아직 Beta 단계입니다.

### 업그레이드

- [containerd v1.7.24](https://github.com/containerd/containerd/releases/tag/v1.7.24)
- [Docker Buildx v0.20.1](https://github.com/docker/buildx/releases/tag/v0.20.1)
- [Docker Compose v2.32.4](https://github.com/docker/compose/releases/tag/v2.32.4)
- [Docker Engine v27.5.1](../engine/release-notes/27.md#2751)
- [Docker Scout CLI v1.16.1](https://github.com/docker/scout-cli/releases/tag/v1.16.1)
- [Runc v1.2.2](https://github.com/opencontainers/runc/releases/tag/v1.2.2)
- [NVIDIA Container Toolkit v1.17.4](https://github.com/NVIDIA/nvidia-container-toolkit/releases/tag/v1.17.4)
- [Kubernetes v1.31.4](https://github.com/kubernetes/kubernetes/releases/tag/v1.31.4)
- Docker Debug `v0.0.38`

### 버그 수정과 개선

#### 모든 플랫폼

- `docker login` 웹 흐름으로 생성한 액세스 토큰을 Docker Desktop이 갱신하지 못하던 버그를 수정했습니다.
- [Enhanced Container Isolation](enterprise/hardened-desktop/enhanced-container-isolation/index.md)이 활성화된 경우 `curl`을 사용해 Docker API로 컨테이너를 생성하면 실패하던 버그를 수정했습니다.
- 갱신 주기가 지난 뒤에도 RAM 정책이 갱신되지 않던 버그를 수정했습니다.
- Docker 소켓을 컨테이너에 마운트한 다음 그 컨테이너 안에서 바인드 마운트를 사용하는 Docker 컨테이너를 생성할 때 발생하던 Enhanced Container Isolation의 버그를 수정했습니다.
- GUI가 포트 매핑에 `0.0.0.0` HostIP를 강제하여 GUI와 CLI의 동작이 서로 다르던 문제를 수정했습니다. 이 때문에 Engine의 `ip` 플래그나 브리지 옵션 `com.docker.network.bridge.host_binding_ipv4`로 구성한 기본 바인딩 IP가 사용되지 않았습니다.
- `admin-settings.json`에서 `pac` 설정이 무시되던 버그를 수정했습니다.
- 빌드 UI:

    - 빌드를 가져올 때 표시되는 진행 상태를 추가했습니다.
    - 사용자가 빌드를 가져올 수 없던 버그를 수정했습니다.
    - SSH 엔드포인트를 사용하는 일부 빌더를 건너뛰지 않던 버그를 수정했습니다.

#### Mac

- Docker VMM에서 루트가 아닌 볼륨의 바인드 마운트가 예상대로 작동하지 않던 버그를 수정했습니다.
- IPv6가 없는 시스템에서 시작에 실패하던 문제를 수정했습니다. [docker/for-mac#14298](https://github.com/docker/for-win/issues/14298) 문제를 해결했습니다.
- Docker Desktop이 멈추던 버그를 수정했습니다. [docker/for-mac#7493](https://github.com/docker/for-mac/issues/7493#issuecomment-2568594070) 이슈를 참고하세요.
- 설정 파일이 없으면 제거 프로그램이 실패하던 문제를 수정했습니다.
- Workspace One으로 배포한 구성 프로필이 무시되던 버그를 수정했습니다.

#### Windows

- 이제 Docker Desktop 설치 프로그램을 실행하면 UAC 프롬프트가 표시됩니다.
- 이전 WSL 버전으로 생성되어 다른 WSL 배포판과 식별자가 같은 데이터 디스크가 있을 때 Docker Desktop이 시작되지 않던 문제를 수정했습니다.
- 이제 WSL 통합 설정을 변경하면 Docker Desktop이 다시 시작됩니다. 이를 통해 Enhanced Container Isolation을 사용할 때 WSL 통합이 올바르게 설정됩니다.

#### Linux

- gvisor 네트워킹 지원을 추가했습니다. 호환되지 않는 qemu 버전(8.x)을 사용하는 사용자는 qemu 네트워킹을 계속 사용하며, 그 외 사용자는 자동으로 마이그레이션됩니다.

### 사용 중단

#### 모든 플랫폼

- `com.docker.diagnose check|check-dot|check-hypervisordetect-host-hypervisor`를 사용 중단했습니다.

## 4.37.2

*2025-01-09*

### 버그 수정과 개선

#### Mac

- Docker Desktop이 `com.docker.vmnetd` 또는 `com.docker.socket`을 최신 버전으로 업데이트하지 않던 버그를 방지합니다.

### 알려진 문제

#### Mac

- `com.docker.vmnetd` 또는 `com.docker.socket`에 대한 악성 코드 보안 팝업이 표시되면 [docker/for-mac#7527](https://github.com/docker/for-mac/issues/7527)에 설명된 단계를 따르세요.

## 4.37.1

*2024-12-17*

### 버그 수정과 개선

#### 모든 플랫폼

- Docker Desktop에서 Docker Hub의 AI Catalog를 사용할 수 없던 문제를 수정했습니다.
- [Enhanced Container Isolation](enterprise/hardened-desktop/enhanced-container-isolation/index.md)을 사용할 때 Docker Desktop이 `index out of range [0] with length 0` 오류와 함께 패닉을 일으키던 문제를 수정했습니다.

### 알려진 문제

#### Mac

- `com.docker.vmnetd` 또는 `com.docker.socket`에 대한 악성 코드 보안 팝업이 표시되면 [docker/for-mac#7527](https://github.com/docker/for-mac/issues/7527)에 설명된 단계를 따르세요.

## 4.37.0

*2024-12-12*

### 새 기능

- 이제 Docker Desktop의 시작, 중지, 재시작, 상태 확인과 같은 주요 작업을 [명령줄](features/desktop-cli.md)에서 직접 수행할 수 있습니다(베타).
- Docker Hub의 AI Catalog를 Docker Desktop에서 바로 사용할 수 있습니다.

### 업그레이드

- [Docker Buildx v0.19.2](https://github.com/docker/buildx/releases/tag/v0.19.2)
- [Docker Compose v2.31.0](https://github.com/docker/compose/releases/tag/v2.31.0)
- [Docker Engine v27.4.0](../engine/release-notes/27.md#2740)
- [Docker Scout CLI v1.15.1](https://github.com/docker/scout-cli/releases/tag/v1.15.1)
- [NVIDIA Container Toolkit v1.17.2](https://github.com/NVIDIA/nvidia-container-toolkit/releases/tag/v1.17.2)

### 버그 수정과 개선

#### 모든 플랫폼

- 이제 새로 설치할 때 Docker Engine의 기본 디스크 사용량 한도가 1TB입니다.
- 컨테이너가 루프백 `AF_VSOCK` 연결을 설정할 수 없던 문제를 수정했습니다.
- 설정을 기본값으로 재설정하면 CLI 컨텍스트까지 재설정되던 버그를 수정했습니다.
- Resource Saver 모드에서 엔진을 다시 시작하거나(WSL2 백엔드를 사용하는 Windows만 해당) 엔진을 전환한 뒤(macOS) Docker Desktop Dashboard가 Docker 데몬과 동기화되지 않던 버그를 수정했습니다.
- Resource Saver 모드에서 엔진을 다시 시작한 뒤 Resource Saver 모드가 다시 작동하지 않던 버그를 수정했습니다.
- 빌드 UI:

    - 일부 빌드에서 소스 파일을 찾을 수 없던 버그를 수정했습니다.
    - **Source** 탭에 오류 로그가 표시되지 않던 버그를 수정했습니다.
    - **Source** 탭에서 오류 로그를 보려면 맨 아래까지 스크롤해야 하던 버그를 수정했습니다.
    - **Logs** 탭에서 타임스탬프가 깨지던 버그를 수정했습니다.

#### Mac

- `sudo`로 제거 프로그램 바이너리를 두 번 실행하면 특정 사용자 디렉터리가 루트 권한으로 생성되던 버그를 수정했습니다.

#### Windows

- WSL 2의 단일 배포판 모드에 WSL 2 버전 2.3.24 이상을 사용하는 Windows on ARM 지원을 추가했습니다.
- Docker Desktop이 시작되지 않던 문제를 수정했습니다. [docker/for-win#14453](https://github.com/docker/for-win/issues/14453) 문제를 해결했습니다.

### 알려진 문제

#### 모든 플랫폼

- **Registry Access Manager**가 활성화되어 있으면 Kubernetes 클러스터가 시작되지 않을 수 있습니다. 해결 방법으로 **Registry Access Management** 정책에 `registry.k8s.io`와 `<geo>-docker.pkg.dev`를 추가하세요.

#### Mac

- `com.docker.vmnetd` 또는 `com.docker.socket`에 대한 악성 코드 보안 팝업이 표시되면 [docker/for-mac#7527](https://github.com/docker/for-mac/issues/7527)에 설명된 단계를 따르세요.

### 사용 중단

#### Mac

- Apple Silicon의 VMM인 QEMU(레거시)는 향후 버전에서 제거될 예정입니다. 성능과 안정성을 높이려면 Apple Virtualization Framework로 전환하는 것이 좋습니다. 문제가 발생하면 [Docker 지원팀에 문의](https://www.docker.com/support/)하거나 [GitHub 이슈를 등록](https://github.com/docker/for-mac/issues)하세요.
- osxfs(레거시)는 향후 버전에서 제거될 예정입니다. 성능을 높이려면 VirtioFS로 전환하는 것이 좋습니다. 문제가 발생하면 [Docker 지원팀에 문의](https://www.docker.com/support/)하거나 [GitHub 이슈를 등록](https://github.com/docker/for-mac/issues)하세요.

## 4.36.1

*2025-01-09*

### 버그 수정과 개선

#### Mac

- Docker Desktop이 `com.docker.vmnetd` 또는 `com.docker.socket`을 최신 버전으로 업데이트하지 않던 버그를 방지합니다.

### 알려진 문제

#### Mac

- `com.docker.vmnetd` 또는 `com.docker.socket`에 대한 악성 코드 보안 팝업이 표시되면 [docker/for-mac#7527](https://github.com/docker/for-mac/issues/7527)에 설명된 단계를 따르세요.

## 4.36.0

*2024-11-18*

### 새 기능

- 이제 Windows에서 WSL2 엔진을 사용하는 기존 Docker Desktop 설치가 일관성과 성능이 향상된 통합 단일 배포판 아키텍처로 자동 마이그레이션됩니다.
- 이제 관리자는 다음을 수행할 수 있습니다.

    - macOS [구성 프로필](enterprise/enforce-sign-in/methods.md#configuration-profiles-method-mac-only)로 로그인을 강제할 수 있습니다(얼리 액세스).
    - 한 번에 둘 이상의 조직에 로그인을 강제할 수 있습니다(얼리 액세스).
    - [PKG 설치 프로그램](enterprise/enterprise-deployment/pkg-install-and-configure.md)으로 Mac용 Docker Desktop을 대량 배포할 수 있습니다(얼리 액세스).
    - Desktop Settings Management를 사용해 admin.docker.com에서 기본값을 관리하고 강제할 수 있습니다(얼리 액세스).

- Enhance Container Isolation(ECI)이 다음과 같이 개선되었습니다.

    - 관리자가 [Docker 소켓 마운트 제한을 끌](enterprise/hardened-desktop/enhanced-container-isolation/config.md#allowing-all-containers-to-mount-the-docker-socket) 수 있습니다.
    - [`allowedDerivedImages` 설정](enterprise/hardened-desktop/enhanced-container-isolation/config.md#docker-socket-mount-permissions-for-derived-images)을 사용할 때 와일드카드 태그를 지원합니다.

### 업그레이드

- [Docker Buildx v0.18.0](https://github.com/docker/buildx/releases/tag/v0.18.0)
- [Docker Compose v2.30.3](https://github.com/docker/compose/releases/tag/v2.30.3)
- [Kubernetes v1.30.5](https://github.com/kubernetes/kubernetes/releases/tag/v1.30.5)
- [NVIDIA Container Toolkit v1.17.0](https://github.com/NVIDIA/nvidia-container-toolkit/releases/tag/v1.17.0)
- [Docker Scout CLI v1.15.0](https://github.com/docker/scout-cli/releases/tag/v1.15.0)
- Docker Init v1.4.0
- Linux 커널 `v6.10.13`

### 버그 수정과 개선

#### 모든 플랫폼

- `docker events` 명령이 이벤트를 스트리밍한 뒤 종료되지 않던 버그를 수정했습니다.
- Docker Init: Docker Compose를 사용하지 않는 PHP 애플리케이션의 Dockerfile 캐싱을 개선했습니다.
- 이제 Synchronized file shares가 `admin-settings.json`의 `filesharingAllowedDirectories` 설정을 따릅니다.
- Docker Desktop이 프록시를 사용하도록 구성된 경우 인증 토큰을 가져오는 중 내부 타임아웃이 발생해 시작되지 않던 문제를 수정했습니다.
- 다운로드에 실패했을 때 업데이트를 다시 시도할 수 있는 복구 배너를 추가했습니다.
- `umask`가 `577`로 설정되어 있으면 `rpmbuild`가 실패하던 문제를 수정했습니다. [docker/for-mac#6511](https://github.com/docker/for-mac/issues/6511) 문제를 해결했습니다.
- `--network=host`를 사용하는 컨테이너의 열린 호스트 포트가 18개로 제한되던 버그를 수정했습니다.
- 루트가 아닌 컨테이너의 바인드 마운트 소유권을 수정했습니다. [docker/for-mac#6243](https://github.com/docker/for-mac/issues/6243) 문제를 해결했습니다.
- 수동으로 일시 중지한 뒤에는 Docker Desktop이 자동으로 재개되지 않습니다. Docker 엔진을 수동으로 재개할 때까지 시스템은 일시 중지 상태를 유지합니다. 이로써 다른 소프트웨어가 백그라운드에서 CLI 명령을 실행해 의도치 않게 재개를 일으키던 버그가 수정되었습니다. [for-mac/#6908](https://github.com/docker/for-mac/issues/6908) 문제를 해결했습니다.
- 빌드 UI:

    - 이제 **Source** 탭이 여러 소스 파일을 지원합니다.
    - 이제 **Info** 탭의 이미지 의존성 링크가 GitHub, Google, GitLab 등 잘 알려진 다른 레지스트리도 지원합니다.
    - 클라우드 빌드만 선택한 경우 **Delete** 버튼을 비활성화했습니다.
    - 사용자가 빌드를 삭제할 수 없던 문제를 수정했습니다.
    - 이벤트와 링크가 빠져 있던 잘못된 형식의 Jaeger 트레이스를 수정했습니다.
    - 클라우드 드라이버로 빌드할 때 내보내기 어트리뷰트가 누락되던 문제를 수정했습니다.

#### Mac

- MySQL과 기타 데이터베이스 컨테이너가 시작되지 않던 Docker VMM의 버그를 수정했습니다. [docker/for-mac#7464](https://github.com/docker/for-mac/issues/7464)에 보고된 문제를 해결했습니다.
- 이제 Docker VMM의 최소 메모리 요구 사항이 자동으로 조정되어 사용자 경험이 개선되며, [docker/for-mac#7464](https://github.com/docker/for-mac/issues/7464), [docker/for-mac#7482](https://github.com/docker/for-mac/issues/7482)에 보고된 문제가 해결됩니다.
- 고급 옵션 **Allowed privileged port mapping**이 예상대로 작동하지 않던 버그를 수정했습니다. [docker/for-mac#7460](https://github.com/docker/for-mac/issues/7460) 문제를 해결했습니다.
- 이제 Docker Desktop이 설치 마법사와 설정 화면에서 zsh, bash, fish의 셸 자동 완성 스크립트를 자동으로 구성할 수 있습니다.
- 관리자가 아닌 사용자가 Docker Desktop을 설치했거나 현재 사용자가 이전에 관리자였던 경우 앱 내 업데이트가 실패하던 버그를 수정했습니다. [for-mac/#7403](https://github.com/docker/for-mac/issues/7403) 및 [for-mac/#6920](https://github.com/docker/for-mac/issues/6920) 문제를 해결했습니다.

#### Windows

- UDP 포트 53을 바인딩할 수 없던 버그를 수정했습니다.
- 시작할 때 Windows 데몬 옵션을 덮어쓰던 버그를 수정했습니다.

## 4.35.2

*2025-01-09*

### 버그 수정과 개선

#### Mac

- Docker Desktop이 `com.docker.vmnetd` 또는 `com.docker.socket`을 최신 버전으로 업데이트하지 않던 버그를 방지합니다.

### 알려진 문제

#### Mac

- `com.docker.vmnetd` 또는 `com.docker.socket`에 대한 악성 코드 보안 팝업이 표시되면 [docker/for-mac#7527](https://github.com/docker/for-mac/issues/7527)에 설명된 단계를 따르세요.

## 4.35.1

*2024-10-30*

#### 모든 플랫폼

- Docker Desktop이 포트 `8888`에 잘못 바인딩되던 버그를 수정했습니다. [docker/for-win#14389](https://github.com/docker/for-win/issues/14389) 및 [docker/for-mac#7468](https://github.com/docker/for-mac/issues/7468) 문제를 해결했습니다.

## 4.35.0

*2024-10-24*

### 새 기능

- [Red Hat Enterprise Linux의 Docker Desktop](setup/install/linux/rhel.md) 지원이 이제 정식 출시되었습니다.
- Volume Backup and Share가 이제 정식 출시되었으며 **Volumes** 보기에서 사용할 수 있습니다.
- 시스템 셸을 사용하는 Docker Desktop 내 터미널 지원이 이제 정식 출시되었습니다.
- macOS의 Apple Virtualization Framework보다 성능이 뛰어난 대안인 Docker VMM의 베타 릴리스입니다(Apple Silicon과 macOS 12.5 이상 필요).

### 업그레이드

- [containerd v1.7.21](https://github.com/containerd/containerd/releases/tag/v1.7.21)
- [Docker Buildx v0.17.1](https://github.com/docker/buildx/releases/tag/v0.17.1)
- [Docker Compose v2.29.7](https://github.com/docker/compose/releases/tag/v2.29.7)
- [Docker Engine v27.3.1](../engine/release-notes/27.md#2731)
- [Docker Scout CLI v1.14.0](https://github.com/docker/scout-cli/releases/tag/v1.14.0)
- Docker Debug `v0.0.37`
- Linux 커널 `v6.10.9`

### 버그 수정과 개선

#### 모든 플랫폼

- `daemon.json`의 프록시 설정이 Docker Desktop 설정에서 지정한 프록시를 재정의하던 버그를 수정했습니다.
- 일부 Docker 서브넷 범위를 사용할 수 없던 버그를 수정했습니다.
- 사용 중단된 [docker-index](https://github.com/docker/index-cli-plugin)를 제거했습니다. 대신 `docker scout cves fs://<path to binary>`를 사용할 수 있습니다.
- 이미지를 태그로 정렬하거나 필터링할 수 없던 버그를 수정했습니다. [docker/for-win#14297](https://github.com/docker/for-win/issues/14297) 문제를 해결했습니다.
- `registry.json` 파일의 형식이 잘못된 경우 `docker` CLI가 예상대로 작동하지 않던 버그를 수정했습니다.
- **Images** 보기의 **Push to Docker Hub** 작업에서 `invalid tag format` 오류가 발생하던 버그를 수정했습니다. [docker/for-win#14258](https://github.com/docker/for-win/issues/14258) 문제를 해결했습니다.
- ICMPv6 설정에 실패하면 Docker Desktop 시작이 실패하던 문제를 수정했습니다.
- USB/IP가 작동하도록 하는 드라이버를 추가했습니다.
- Docker Desktop이 containerd 이미지 저장소를 사용할 때 일부 이미지의 Docker 소켓 마운트를 잘못 거부하던 Enhanced Container Isolation(ECI) [파생 이미지의 Docker 소켓 마운트 권한](enterprise/hardened-desktop/enhanced-container-isolation/config.md)의 버그를 수정했습니다.
- `NFT_NUMGEN`, `NFT_FIB_IPV4`, `NFT_FIB_IPV6` 커널 모듈을 활성화했습니다.
- 빌드 UI:

    - **Completed builds** 목록에서 빌드 검사 경고를 강조 표시합니다.
    - 빌드 시간 차트의 시각화를 개선했습니다.
    - **Info** 탭의 **Build results** 섹션에 이미지 태그를 추가했습니다.

- Mac과 Linux에서 새로 설치할 때 호스트 측 디스크 사용 효율을 개선했습니다.
- 토큰이 만료되었을 때 로그인 강제 팝업이 표시되지 않던 버그를 수정했습니다.
- [로그인 강제](enterprise/enforce-sign-in/index.md)를 사용할 때 로그인한 직후 GUI에 컨테이너가 표시되지 않던 버그를 수정했습니다.
- `settings.json`의 이름이 `settings-store.json`으로 변경되었습니다.
- 이제 로그인하지 않아도 호스트 네트워킹 기능을 사용할 수 있습니다.

#### Mac

- 설정에서 파일 공유 유형을 변경한 뒤 자동 시작 컨테이너가 잘못 구성될 수 있던 버그를 수정했습니다.
- 시작할 때 `~/.docker/cli-plugins`가 채워지지 않던 버그를 수정했습니다.
- php composer나 postgres를 루트가 아닌 사용자로 시작할 수 없던 버그를 수정했습니다. [docker/for-mac#7415](https://github.com/docker/for-mac/issues/7415) 문제를 해결했습니다.
- 호스트에서 변경한 파일이 잘린 것처럼 보일 수 있던 버그를 수정했습니다. [docker/for-mac#7438](https://github.com/docker/for-mac/issues/7438) 문제를 해결했습니다.

#### Windows

- 이제 Windows용 Docker Desktop을 새로 설치하려면 Windows 버전 19045 이상이 필요합니다.
- 커널 구성이나 WSL의 커널 명령줄에서 IPv6가 비활성화되어 있으면 시작에 실패하던 문제를 수정했습니다. [docker/for-win#14240](https://github.com/docker/for-win/issues/14240) 문제를 해결했습니다.
- Windows의 **Clean / Purge data** 버튼을 수정했습니다. [docker/for-win#12650](https://github.com/docker/for-win/issues/14308) 문제를 해결했습니다.
- 이제 디스크 사용량 통계가 Dashboard 바닥글에 표시됩니다.
- WSL 배포판 문제에 대한 복구를 개선했습니다.

#### Linux

- 이제 Docker Desktop에서 Ubuntu 24.04를 지원합니다.

### 알려진 문제

#### Mac

- 버전 4.34.0부터 Advanced 설정의 "Allow privileged port mapping" 토글이 작동하지 않습니다. 자세한 내용은 [docker/for-mac#7460](https://github.com/docker/for-mac/issues/7460) 이슈를 참고하세요.

#### Windows

- 버전 4.14.0 이하를 사용하는 경우 앱 내 업데이트를 사용할 때 문제가 발생할 수 있습니다. 최신 버전으로 업데이트하려면 이 페이지에서 최신 Docker Desktop을 다운로드하여 설치하세요.

## 4.34.4

*2025-01-09*

### 버그 수정과 개선

#### Mac

- Docker Desktop이 `com.docker.vmnetd` 또는 `com.docker.socket`을 최신 버전으로 업데이트하지 않던 버그를 방지합니다.

### 알려진 문제

#### Mac

- `com.docker.vmnetd` 또는 `com.docker.socket`에 대한 악성 코드 보안 팝업이 표시되면 [docker/for-mac#7527](https://github.com/docker/for-mac/issues/7527)에 설명된 단계를 따르세요.

## 4.34.3

*2024-10-09*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/170107/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/170107/checksums.txt))
- [Windows ARM 베타](https://desktop.docker.com/win/main/arm64/170107/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/170107/checksums.txt))
- [Apple 칩이 탑재된 Mac](https://desktop.docker.com/mac/main/arm64/170107/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/170107/checksums.txt))
- [Intel 칩이 탑재된 Mac](https://desktop.docker.com/mac/main/amd64/170107/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/170107/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/170107/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/170107/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/170107/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/170107/checksums.txt))

### 업그레이드

- [NVIDIA Container Toolkit v1.16.2](https://github.com/NVIDIA/nvidia-container-toolkit/releases/tag/v1.16.2)

### 보안

- 이미지 빌드 세부 정보의 소스 정보를 통해 RCE가 가능한 [CVE-2024-9348](https://www.cve.org/cverecord?id=CVE-2024-9348) 취약점을 수정했습니다.
- NVIDIA Container Toolkit의 [CVE-2024-0132](https://nvidia.custhelp.com/app/answers/detail/a_id/5582) 취약점을 수정했습니다.
- NVIDIA Container Toolkit의 [CVE-2024-0133](https://nvidia.custhelp.com/app/answers/detail/a_id/5582) 취약점을 수정했습니다.

## 4.34.2

*2024-09-12*

### 버그 수정과 개선

#### 모든 플랫폼

- Resource Saver 모드에서 `docker compose up`이 응답하지 않던 버그를 수정했습니다.

### 보안

- 조작된 확장 설명/변경 로그를 통해 RCE가 가능하며 악성 확장이 악용할 수 있는 [CVE-2024-8695](https://www.cve.org/cverecord?id=CVE-2024-8695) 취약점을 수정했습니다.
- 조작된 확장 publisher-url/additional-urls를 통해 RCE가 가능하며 악성 확장이 악용할 수 있는 [CVE-2024-8696](https://www.cve.org/cverecord?id=CVE-2024-8696) 취약점을 수정했습니다.

## 4.34.1

*2024-09-05*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/166053/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/166053/checksums.txt))
- [Windows ARM 베타](https://desktop.docker.com/win/main/arm64/166053/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/166053/checksums.txt))

### 버그 수정과 개선

#### Windows

- Docker Desktop이 애플리케이션의 다른 인스턴스가 실행 중이라고 잘못 판단하여 (주로 첫 부팅 시) 시작되지 않던 버그를 수정했습니다. ([docker/for-win#14294](https://github.com/docker/for-win/issues/14294) 및 [docker/for-win#14034](https://github.com/docker/for-win/issues/14034)).

## 4.34.0

*2024-08-29*

### 새 기능

- Docker Desktop의 [호스트 네트워킹](../engine/network/drivers/host.md#docker-desktop) 지원이 이제 정식 출시되었습니다.
- CLI로 인증하는 경우 이제 브라우저 기반 흐름으로 인증할 수 있으므로 PAT를 수동으로 생성할 필요가 없습니다.
- 이제 Windows에서 [관리형 가상 하드 디스크를 사용](features/wsl/best-practices.md)하여 WSL2로 설치한 Docker Desktop의 디스크 공간을 자동으로 회수할 수 있습니다.
- [MSI 설치 프로그램](enterprise/enterprise-deployment/msi-install-and-configure.md)을 통한 Docker Desktop 배포가 이제 정식 출시되었습니다.
- [로그인을 강제](enterprise/enforce-sign-in/index.md)하는 두 가지 새로운 방법(Windows 레지스트리 키와 `.plist` 파일)이 이제 정식 출시되었습니다.
- 이제 Docker Desktop을 새로 설치하면 기본적으로 containerd 이미지 저장소를 사용합니다.
- 이제 Compose 파일 뷰어에서 [Compose Bridge](../compose/bridge/index.md)(실험적)를 사용할 수 있습니다. Compose 프로젝트를 Kubernetes 클러스터에 맞게 손쉽게 변환하고 배포할 수 있습니다.

### 업그레이드

- [Docker Engine v27.2.0](../engine/release-notes/27.md#2720)
- [Docker Compose v2.29.2](https://github.com/docker/compose/releases/tag/v2.29.2)
- [containerd v1.7.20](https://github.com/containerd/containerd/releases/tag/v1.7.20)
- [Docker Scout CLI v1.13.0](https://github.com/docker/scout-cli/releases/tag/v1.13.0)
- [Docker Buildx v0.16.2](https://github.com/docker/buildx/releases/tag/v0.16.2)
- Linux 커널 `v6.10.1`

### 버그 수정과 개선

#### 모든 플랫폼

- AutoRemove(`--rm`)로 시작한 컨테이너의 포트 바인딩을 시작 시 Docker Desktop이 거부하면 CLI가 유휴 상태가 되던 버그를 수정했습니다.
- **Support** 화면에서 진단 정보 수집이 간헐적으로 실패하던 버그를 수정했습니다.
- 컨테이너의 **File** 탭에서 폴더가 펼쳐지지 않던 버그를 수정했습니다. [docker/for-win#14204](https://github.com/docker/for-win/issues/14204) 문제를 해결했습니다.
- 이제 앱 내 업데이트가 프록시 설정을 따릅니다.
- ECI Docker 소켓 마운트 권한 기능을 확장하여 허용된 이미지에서 파생된 하위 이미지에도 선택적으로 적용할 수 있게 했습니다. 이를 통해 Docker 소켓 마운트를 사용하는 임시 로컬 이미지를 생성하는 빌드팩(예: Paketo)과 ECI를 함께 사용할 수 있습니다.
- 특정 프록시 설정을 사용할 때 **Containers** 보기가 깜박이던 버그를 수정했습니다. [docker/for-win#13972](https://github.com/docker/for-win/issues/13972) 문제를 해결했습니다.
- 멀티 플랫폼 관련 이미지 정보를 표시하도록 `docker image list`의 출력을 개선했습니다.

#### Mac

- 구성 무결성 검사 기능을 실행할 때 가끔 `Partial repair error`가 표시되던 버그를 수정했습니다.
- 이제 구성 무결성 검사 기능이 Docker 소켓이 잘못 구성된 이유에 관한 정보를 표시합니다.
- Docker Desktop이 `User`로 설치된 경우 구성 무결성 검사 기능이 사용자 경로 대신 시스템 경로를 보고하던 문제를 수정했습니다.
- 바인드 마운트된 볼륨에서 확장 속성을 읽으려는 애플리케이션이 실패할 수 있던 버그를 수정했습니다. [docker/for-mac#7377](https://github.com/docker/for-mac/issues/7377) 문제를 해결했습니다.

#### Windows

- 사용자가 docker의 `credsStore`를 비워 두려 해도 Docker Desktop이 이를 `desktop`으로 재설정하던 버그를 수정했습니다. [docker/for-win#9843](https://github.com/docker/for-win/issues/9843) 문제를 해결했습니다.
- WSL2 엔진에서 Docker Desktop이 시작되지 않던 버그를 수정했습니다. [docker/for-win#14034](https://github.com/docker/for-win/issues/14034).
- WSL 배포판이 갑자기 종료되던 버그를 수정했습니다. [docker/for-win/14230](https://github.com/docker/for-win/issues/14230) 문제를 해결했습니다.
- 시작할 때마다 WSL이 업데이트되던 문제를 수정했습니다. [docker/for-win/13868](https://github.com/docker/for-win/issues/13868), [docker/for-win/13806](https://github.com/docker/for-win/issues/13806) 문제를 해결했습니다.

### 알려진 문제

- **Experimental** 설정 탭에서 Compose Bridge를 활성화해도 자동으로 작동하지 않습니다. 몇 분이 지나면 Docker Desktop을 '복구'해야 한다는 알림이 표시되고, 복구하면 `compose-bridge` 바이너리가 설치됩니다.
- Kubernetes가 실행 중이고 Compose Bridge가 활성화되어 있어도 Compose 파일 뷰어의 **Convert and Deploy** 버튼이 비활성화되어 있을 수 있습니다. 해결 방법은 **Experimental** 설정 탭에서 Compose Bridge를 비활성화하고 **Apply & restart**로 변경 사항을 적용한 다음, 다시 활성화하고 **Apply & restart**를 한 번 더 선택하는 것입니다.
- Docker CLI에서 레지스트리에 인증할 때(`docker login [registry address]`) 알려진 문제가 있습니다. 입력한 레지스트리 주소에 저장소/이미지 이름이 포함되어 있으면(예: `docker login index.docker.io/docker/welcome-to-docker`) 저장소 부분(`docker/welcome-to-docker`)이 정규화되지 않아 자격 증명이 잘못 저장되며, 이후 해당 레지스트리에서 풀할 때(`docker pull index.docker.io/docker/welcome-to-docker`) 인증되지 않습니다. 이를 방지하려면 `docker login`을 실행할 때 레지스트리 주소에 불필요한 접미사를 포함하지 마세요.

    !!! note "Note"

        URL 경로 세그먼트가 포함된 주소로 `docker login`을 사용하는 것은 문서화된 사용 사례가 아니며 지원되지 않는 것으로 간주합니다. `docker login`의 주소로는 레지스트리 호스트 이름과 필요한 경우 포트만 지정하는 것이 좋습니다.

- Docker Desktop이 Resource Saver 모드일 때 `docker compose up`을 실행하면 명령이 응답하지 않습니다. 해결 방법으로 Resource Saving 모드를 수동으로 종료하면 Docker Compose가 다시 응답합니다.
- [Enhanced Container Isolation(ECI)](enterprise/hardened-desktop/enhanced-container-isolation/index.md)이 활성화되어 있으면 Docker Desktop이 Resource Saver 모드로 전환되지 않을 수 있습니다. 이 문제는 향후 Docker Desktop 릴리스에서 수정될 예정입니다.
- 새로운 [파생 이미지의 ECI Docker 소켓 마운트 권한](enterprise/hardened-desktop/enhanced-container-isolation/config.md#docker-socket-mount-permissions-for-derived-images) 기능은 Docker Desktop이 **Use containerd for pulling and storing images**로 구성된 경우 아직 작동하지 않습니다. 이 문제는 다음 Docker Desktop 릴리스에서 수정될 예정입니다.

## 4.33.2

*2025-01-09*

### 버그 수정과 개선

#### Mac

- Docker Desktop이 `com.docker.vmnetd` 또는 `com.docker.socket`을 최신 버전으로 업데이트하지 않던 버그를 방지합니다.

### 알려진 문제

#### Mac

- `com.docker.vmnetd` 또는 `com.docker.socket`에 대한 악성 코드 보안 팝업이 표시되면 [docker/for-mac#7527](https://github.com/docker/for-mac/issues/7527)에 설명된 단계를 따르세요.

## 4.33.1

*2024-07-31*

### 버그 수정과 개선

#### Windows

- 로드 가능한 커널 모듈을 포함하는 WSL2 2.3.11 이상에 대한 지원을 추가했습니다. [docker/for-win#14222](https://github.com/docker/for-win/issues/14222) 문제를 해결했습니다.

## 4.33.0

*2024-07-25*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/160616/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/160616/checksums.txt))
- [Windows ARM 베타](https://desktop.docker.com/win/main/arm64/160616/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/arm64/160616/checksums.txt))
- [Apple 칩이 탑재된 Mac](https://desktop.docker.com/mac/main/arm64/160616/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/160616/checksums.txt))
- [Intel 칩이 탑재된 Mac](https://desktop.docker.com/mac/main/amd64/160616/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/160616/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/160616/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/160616/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/160616/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/160616/checksums.txt))

### 새 기능

- [Docker Debug](../reference/cli/docker/debug.md)가 이제 정식 출시되었습니다.
- 이제 BuildKit이 Dockerfile 규칙을 평가하여 잠재적인 문제를 알려 줍니다.
- 이제 Dashboard 바닥글에 표시되는 리소스 사용량 데이터에서 **Resource Allocation** 설정에 바로 접근할 수 있습니다.
- [문제 해결](troubleshoot-and-support/troubleshoot/index.md) 환경을 새롭게 개선했습니다.

### 업그레이드

- [Docker Compose v2.29.1](https://github.com/docker/compose/releases/tag/v2.29.1)
- [Docker Engine v27.1.1](../engine/release-notes/27.md#2711)
- [containerd v1.7.19](https://github.com/containerd/containerd/releases/tag/v1.7.19)
- [NVIDIA Container Toolkit v1.16.0](https://github.com/NVIDIA/nvidia-container-toolkit/releases/tag/v1.16.0)
- [Docker Scout CLI v1.11.0](https://github.com/docker/scout-cli/releases/tag/v1.11.0)
- [Kubernetes v1.30.2](https://github.com/kubernetes/kubernetes/releases/tag/v1.30.2)
- Linux 커널 `v6.10`

### 버그 수정과 개선

#### 모든 플랫폼

- `--net=host`로 시작하고 IPv6 주소에서 수신 대기하는 컨테이너에 호스트에서 접근할 수 있던 문제를 수정했습니다.
- **Settings** 탭에서 containerd 이미지 저장소를 활성화하는 UX를 개선했습니다.
- 부하가 높은 상태에서 `grpcfuse` 파일 공유 옵션을 사용할 때 교착 상태가 발생하던 문제를 수정했습니다.
- Mac 전용 관리자 설정이 다른 플랫폼에 영향을 주던 버그를 수정했습니다.
- 이제 Docker Engine의 `default-address-pools`에 IPv6 주소 블록을 지정할 수 있습니다.
- Docker Engine의 `bip`, `fixed-cidr`, `fixed-cidr-v6` 유효성 검사 문제를 수정했습니다. [docker/for-mac#7104](https://github.com/docker/for-mac/issues/7104) 문제를 해결했습니다.
- 이제 Docker Engine의 `default-network-opts` 매개변수의 유효성을 올바르게 검사합니다.
- VirtioFS 성능 개선 사항에는 디렉터리 캐시 타임아웃 증가, 호스트의 변경 알림 처리, security.capability 속성에 대한 불필요한 FUSE 작업 제거, 호스트 이벤트 감지 최적화, 컨테이너 종료 후 캐시를 정리하는 API 제공이 포함됩니다.
- 이제 호스트 네트워킹 컨테이너에서 포트 충돌이 발생하면 Docker Desktop이 알려 줍니다.
- 이제 Experimental features에서 Compose Bridge 명령줄 옵션을 사용할 수 있습니다. 활성화한 뒤 `compose-bridge`를 실행하면 Compose 구성을 Kubernetes 리소스로 변환합니다.
- Builds 보기:

    - 빌드 세부 정보의 **Source** 탭에 [빌드 검사](../build/checks.md)를 추가했습니다.
    - 빌드 세부 정보의 **Info** 탭에 있는 **Source details** 섹션에 빌드 태그를 추가했습니다.
    - 이제 새로 가져온 빌드가 강조 표시됩니다.
    - 오류 메시지 처리 성능을 개선했습니다.
    - 빌드 기록이 표시되지 않게 하던 빌더 연결 문제를 수정했습니다.
    - CLI로 빌드를 열 때의 탐색을 수정했습니다.

#### Mac

- 이제 구성 무결성 검사 기능이 Docker Desktop 구성에서 변경된 내용에 관해 더 많은 맥락을 제공합니다. 자세한 내용은 [FAQ](troubleshoot-and-support/faqs/macfaqs.md)를 참고하세요.
- 구성 무결성 검사 기능이 Docker Desktop을 복구하지 못하면 오류를 표시합니다.
- IPv6 TCP가 `host.docker.internal`로 설정되던 버그를 수정했습니다. [docker/for-mac#7332](https://github.com/docker/for-mac/issues/7332) 문제를 해결했습니다.
- `docker-compose` 심볼릭 링크가 빈 위치를 가리키던 문제를 수정했습니다. [docker/for-mac#7345](https://github.com/docker/for-mac/issues/7345) 문제를 해결했습니다.

#### Linux

- 제거한 뒤에도 일부 `wincred` 값이 남아 있던 문제를 수정했습니다. Javier Yong [@Javiery3889](https://github.com/Javiery3889) 님이 보고했습니다.
- **Another application changed your Desktop configurations** 알림이 잘못 표시되던 문제를 수정했습니다.

### 보안

#### 모든 플랫폼

- Docker Engine의 AuthZ 플러그인 우회 회귀 문제에 대한 수정이 포함되어 있습니다. 자세한 내용은 [CVE-2024-41110](https://www.cve.org/cverecord?id=CVE-2024-41110)을 참고하세요.

#### Windows

- 제거한 뒤에도 일부 `wincred` 값이 남아 있던 문제를 수정했습니다. Javier Yong [@Javiery3889](https://github.com/Javiery3889) 님이 보고했습니다.

### 알려진 문제

#### Windows

- Windows 11 Insider에 포함된 WSL 사전 릴리스 `v2.3.11.0`과 `v2.3.12.0`에서 Docker Desktop이 시작되지 않습니다. 이 문제를 해결하려면 WSL `v2.2.4.0`이 설치되어 있는지 확인하세요.
    자세한 내용은 [microsoft/WSL#11794](https://github.com/microsoft/WSL/issues/11794) 이슈를 참고하세요. 이 문제는 Docker Desktop 4.33.0 이하에 영향을 줍니다.

## 4.32.1

*2025-01-09*

Docker Desktop 다운로드:

- [Apple 칩이 탑재된 Mac](https://desktop.docker.com/mac/main/arm64/179691/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/179691/checksums.txt))
- [Intel 칩이 탑재된 Mac](https://desktop.docker.com/mac/main/amd64/179691/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/179691/checksums.txt))

### 버그 수정과 개선

#### Mac

- Docker Desktop이 `com.docker.vmnetd` 또는 `com.docker.socket`을 최신 버전으로 업데이트하지 않던 버그를 방지합니다.

### 알려진 문제

#### Mac

- `com.docker.vmnetd` 또는 `com.docker.socket`에 대한 악성 코드 보안 팝업이 표시되면 [docker/for-mac#7527](https://github.com/docker/for-mac/issues/7527)에 설명된 단계를 따르세요.

## 4.32.0

*2024-07-04*

### 새 기능

- Docker Engine과 CLI를 버전 27.0으로 업데이트했습니다.
- 이제 Docker Desktop이 macOS와 WSL2 백엔드를 사용하는 Windows에서 데이터를 다른 드라이브로 옮기는 기능을 지원합니다. [docker/for-win#13384](https://github.com/docker/for-win/issues/13384) 이슈를 참고하세요.
- 이제 **Volumes** 탭에서 [볼륨 내보내기 백업을 예약](use-desktop/volumes.md)할 수 있습니다(베타).
- Docker Desktop에서 바로 터미널 셸을 사용할 수 있습니다(베타).

### 업그레이드

- [Docker Buildx v0.15.1](https://github.com/docker/buildx/releases/tag/v0.15.1)
- [Docker Compose v2.28.1](https://github.com/docker/compose/releases/tag/v2.28.1)
- [Docker Scout CLI v1.10.0](https://github.com/docker/scout-cli/releases/tag/v1.10.0)
- [Docker Engine v27.0.3](../engine/release-notes/27.md#2703)
- Docker Init v1.3.0

### 버그 수정과 개선

#### 모든 플랫폼

- Compose File Viewer의 `watch` 안내를 개선했습니다.
- Docker Init에 의존성이 없는 Golang 프로젝트 지원을 추가했습니다. [docker/roadmap#611](https://github.com/docker/roadmap/issues/611) 요청을 반영했습니다.
- 이제 [Settings Management](enterprise/hardened-desktop/settings-management/index.md)에서 관리자가 `ProxyEnableKerberosNTLM`의 기본값을 설정할 수 있습니다.
- 이전 버전의 Visual Studio Code를 위한 임시 호환성 수정을 제거했습니다.
- Builds 보기:

    - 가져온 빌드 기록의 아이콘을 "파일" 아이콘으로 변경했습니다.
    - 이미 연결된 Docker Build Cloud 빌더에 연결하려고 할 때 표시되는 오류 메시지를 개선했습니다.
    - 빌드 기록이 예기치 않게 사라지던 문제를 수정했습니다.
    - 사용자가 [가져온 빌드](use-desktop/builds.md#import-builds)를 다시 열 수 없던 문제를 수정했습니다.
    - 빌드 상태가 실행 중에서 완료로 바뀌었을 때 빌드 세부 정보가 표시되지 않던 문제를 수정했습니다.
    - 빌드 세부 정보에서 형식이 잘못된 빌드 소스 링크를 수정했습니다.
    - 이름이 지정된 컨텍스트의 빌드 통계가 누락되던 문제를 수정했습니다.
    - 빌드 결과에 이미지 인덱스/매니페스트가 더 이상 표시되지 않던 문제를 수정했습니다.
    - UI에서 내보낸 빌드 트레이스를 Jaeger로 가져오면 계층 없는 단일 목록으로 표시되던 문제를 수정했습니다.
    - 빌드 세부 정보에서 다이제스트/sha가 잘리던 문제를 수정했습니다.
    - 활성 빌드의 최종 상태 애니메이션을 수정했습니다.

#### Windows

- WSL 2 엔진에서 사용자가 `docker-desktop-data` 배포판을 수동으로 옮긴 경우 Docker Desktop이 해당 배포판의 존재를 감지하지 못하던 문제를 수정했습니다.
- 이제 Windows on ARM 설치 프로그램과 [권한 있는 서비스](setup/install/windows-permission-requirements.md#privileged-helper)가 ARM64용으로 빌드됩니다.

#### Mac

- `CONFIG_DM_CRYPT` 커널 모듈을 다시 추가했습니다.
- `CONFIG_PSI` 커널 모듈을 다시 추가했습니다.
- `CONFIG_GTP` 커널 모듈을 다시 추가했습니다.
- `CONFIG_NFT_BRIDGE_META` 커널 모듈을 다시 추가했습니다.
- `/var/run/docker.socket`이 예상치 못한 경로를 가리킬 때마다 **Another application changed your Desktop configuration** 경고 메시지가 표시되던 회귀 문제를 수정했습니다.
- 구성 검사 메뉴 항목과 배너를 알림으로 변경했습니다.
- 바인드 마운트의 읽기 및 쓰기 작업 성능을 개선했습니다.
- 일부 `AMD64` Java 이미지에서 발생하던 치명적인 오류를 수정했습니다. [docker/for-mac/7286](https://github.com/docker/for-mac/issues/7286) 및 [docker/for-mac/7006](https://github.com/docker/for-mac/issues/7006) 문제를 해결했습니다.
- `/Applications`에서 설치할 때 Docker Desktop이 `Docker.app`을 제거하던 문제를 수정했습니다.
- 바인드 마운트가 실패하던 문제를 수정했습니다. [docker/for-mac#7274](https://github.com/docker/for-mac/issues/7274) 문제를 해결했습니다.

### 알려진 문제

#### 모든 플랫폼

- **Access experimental features**를 선택한 모든 사용자에게 **Manage Synchronized File Shares with Compose** 설정이 자동으로 활성화됩니다. 그러면 모든 바인드 마운트가 동기화된 파일 공유로 변환됩니다. 이 동작을 비활성화하려면 **Access experimental features**를 선택 해제하세요. 그런 다음 **Resources**의 **File sharing** 탭으로 이동하여 **Synchronized file shares** 섹션에서 제거할 파일 공유를 선택하고 **Delete**를 선택해 파일 공유를 수동으로 삭제하세요.

#### Mac

- 업데이트 후 `docker-compose`를 실행하면 `command not found`가 반환됩니다. 해결 방법으로 다음 심볼릭 링크를 만들 수 있습니다. `sudo ln -sf /Applications/Docker.app/Contents/Resources/cli-plugins/docker-compose /usr/local/bin/docker-compose`

## 4.31.1

### 버그 수정과 개선

#### Windows

- 업데이트 전에 생성한 컨테이너, 이미지, 볼륨이 사용자에게 보이지 않을 수 있던 버그를 수정했습니다. [docker/for-win#14118](https://github.com/docker/for-win/issues/14118) 문제를 해결했습니다.

## 4.31.0

### 새 기능

- [Air-Gapped Containers](enterprise/hardened-desktop/air-gapped-containers.md)가 이제 정식 출시되었습니다.
- Docker Compose File Viewer가 구문 강조와 관련 문서로 연결되는 상황별 링크를 함께 제공하며 Compose YAML을 표시합니다(베타, 점진적 출시).
- 사이드바 사용자 경험을 새롭게 바꿨습니다.

### 업그레이드

- [Docker Engine 및 CLI v26.1.4](https://github.com/moby/moby/releases/tag/v26.1.4).
- [Docker Scout CLI v1.9.1](https://github.com/docker/scout-cli/releases/tag/v1.9.1)
- [Docker Compose v2.27.1](https://github.com/docker/compose/releases/tag/v2.27.1)
- [Docker Buildx v0.14.1](https://github.com/docker/buildx/releases/tag/v0.14.1)
- [Containerd v1.6.33](https://github.com/containerd/containerd/releases/tag/v1.6.33)
- [Credential Helpers v0.8.2](https://github.com/docker/docker-credential-helpers/releases/tag/v0.8.2)
- [NVIDIA Container Toolkit v1.15.0](https://github.com/NVIDIA/nvidia-container-toolkit/releases/tag/v1.15.0)
- [Go 1.22.4](https://github.com/golang/go/releases/tag/go1.22.4)
- Linux 커널 `v6.6.31`

### 버그 수정과 개선

#### 모든 플랫폼

- 이제 업데이트를 이미 다운로드한 경우에도 **Software updates** 설정 탭에 더 새로운 릴리스가 표시됩니다.
- Kerberos/NTLM 환경이 올바르게 설정되지 않은 경우 기본 프록시 인증으로 대체할 수 있도록 `settings.json`에 `proxyEnableKerberosNTLM` 구성을 추가했습니다.
- Enhanced Container Isolation이 활성화된 상태에서 Docker Debug가 올바르게 작동하지 않던 버그를 수정했습니다.
- UDP 응답이 올바르게 잘리지 않던 버그를 수정했습니다.
- [Settings Management](enterprise/hardened-desktop/settings-management/index.md)를 사용할 때 **Update** 화면이 숨겨지던 버그를 수정했습니다.
- `admin-settings.json`에 정의한 프록시 설정이 시작 시 올바르게 적용되지 않던 버그를 수정했습니다.
- **Manage Synchronized file shares with Compose** 토글이 기능의 실제 값을 올바르게 반영하지 않던 버그를 수정했습니다.
- macOS와 Hyper-V를 사용하는 Windows에서 gRPC FUSE 파일 공유를 사용할 때, 호스트에서 수정한 바인드 마운트 파일이 컨테이너를 다시 시작한 뒤에도 업데이트되지 않던 버그를 수정했습니다. [docker/for-mac#7274](https://github.com/docker/for-mac/issues/7274), [docker/for-win#14060](https://github.com/docker/for-win/issues/14060) 문제를 해결했습니다.
- Builds 보기:

    - 다른 사람의 빌드나 [CI 환경의 빌드](../build/ci/github-actions/build-summary.md)에 대한 빌드 기록을 가져올 수 있는 새로운 [빌드 가져오기](use-desktop/builds.md#import-builds) 기능을 추가했습니다.
    - 실패한 빌드의 빌드 결과에서 OpenTelemetry 트레이스가 누락되던 문제를 수정했습니다.
    - 컨테이너 드라이버에서 `default-load`가 잘못된 driver-opt로 표시되던 문제를 수정했습니다.
    - 빌드 세부 정보로 연결되는 딥 링크를 수정했습니다.

#### Windows

- `--allowed-org` 설치 프로그램 플래그가 `registry.json` 대신 정책 레지스트리 키에 기록하도록 변경했습니다.

#### Mac

- **Automatically check configuration** 설정을 **Advanced** 설정에서 **General** 설정으로 옮겼습니다.
- 더 긴 속성 타임아웃과 무효화를 구현하여 VirtioFS 캐싱을 개선했습니다.

#### Linux

- 사용자 지정 커널 모듈을 쉽게 컴파일할 수 있도록 VM에 Linux 헤더를 추가했습니다.

### 보안

#### 모든 플랫폼

- 사용자가 Docker Desktop VM 내부의 제한된 디렉터리를 원본으로 하는 Docker 볼륨을 생성하고 컨테이너에 마운트하여, 컨테이너가 제한된 VM 디렉터리에 접근할 수 있게 하던 Enhanced Container Isolation(ECI) 모드의 보안 버그를 수정했습니다.
- 기본적으로 마켓플레이스에 등록된 확장만 Docker Desktop에 설치할 수 있습니다. 이는 Docker Desktop 설정에서 변경할 수 있습니다. 확장 개발자가 자신의 확장을 테스트하려면 이 옵션을 변경해야 합니다.

### Windows

- `docker-users` 그룹의 사용자가 Windows 컨테이너 모드에서 `exec-path` Docker 데몬 구성 옵션을 통해 Windows 서비스 거부를 일으킬 수 있는 [CVE-2024-5652](https://www.cve.org/cverecord?id=CVE-2024-5652) 취약점을 수정했습니다. 이 취약점은 Trend Micro Zero Day Initiative와 협력하는 Hashim Jawad([@ihack4falafel](https://github.com/ihack4falafel)) 님이 발견했습니다.

### 사용 중단

#### 모든 플랫폼

- `com.docker.cli`로 제공되던 CLI 바이너리가 이제 간단히 `docker`로 제공됩니다. 이번 릴리스에는 `com.docker.cli` CLI 바이너리가 남아 있지만 다음 릴리스에서 제거될 예정입니다.

#### Windows

- WSL2 엔진에서 레거시 버전 팩 지원을 제거했습니다.

### 알려진 문제

#### Windows

- WSL만 사용하는 Windows 호스트에서 Docker Desktop 4.31.0으로 업그레이드하면 Docker Desktop 4.8.0 이하로 컨테이너와 이미지를 생성한 사용자에게 기존 컨테이너, 이미지, 볼륨이 보이지 않게 됩니다. 데이터가 손실된 것은 아니며 Docker Desktop 4.31.0에 보이지 않을 뿐입니다. 영향을 받는 경우 버전 4.30 이하로 다운그레이드하세요. 자세한 내용은 [docker/for-win#14118](https://github.com/docker/for-win/issues/14118) 이슈를 참고하세요.

#### Linux

- Ubuntu 24.04 LTS는 아직 지원되지 않으며 Docker Desktop이 시작되지 않습니다. 최신 Ubuntu 릴리스에서 권한 없는 네임스페이스를 제한하는 방식이 변경되었기 때문에 `sudo sysctl -w kernel.apparmor_restrict_unprivileged_userns=0`을 한 번 이상 실행해야 합니다. [Ubuntu 블로그](https://ubuntu.com/blog/)를 참고하세요.

## 4.30.0

*2024-05-06*

### 새 기능

#### 모든 플랫폼

- 이제 Docker Desktop이 [SOCKS5 프록시](features/networking/index.md#socks5-proxy-support)를 지원합니다. Business 구독이 필요합니다.
- [Settings Management](enterprise/hardened-desktop/settings-management/index.md)에 온보딩 설문 조사를 관리하는 새 설정을 추가했습니다.

#### Windows

- Windows에서 [Kerberos 및 NTLM 프록시 인증](settings-and-maintenance/settings.md#proxy-authentication) 지원을 추가했습니다. Business 구독이 필요합니다.

### 업그레이드

- [Docker Compose v2.27.0](https://github.com/docker/compose/releases/tag/v2.27.0)
- [Docker Engine v26.1.1](../engine/release-notes/26.1.md#2611)
- [Wasm](features/wasm.md) 런타임:

    - `runwasi` shim을 `v0.4.0`으로 업데이트했습니다.
    - `deislabs` shim을 `v0.11.1`로 업데이트했습니다.
    - `spin` shim을 `v0.13.1`로 업데이트했습니다.

- [Docker Scout CLI v1.8.0](https://github.com/docker/scout-cli/releases/tag/v1.8.0)
- Docker Debug `v0.0.29`
- Linux 커널 `v6.6.26`
- [Go 1.22.2](https://github.com/golang/go/releases/tag/go1.22.2)

### 버그 수정과 개선

#### 모든 플랫폼

- 루트리스 컨테이너에서 `docker build` 명령을 실행할 때의 Enhanced Container Isolation(ECI) 보안을 개선했습니다.
- Docker Desktop이 Resource Saver 모드로 전환되거나 해제될 때 `docker events`가 `Unexpected EOF`와 함께 종료되던 버그를 수정했습니다.
- Docker Desktop이 Resource Saver 모드일 때 `docker stats --no-stream`이 멈추던 버그를 수정했습니다.
- VM이 시작되지 않은 것으로 잘못 표시하던 자가 진단 CLI의 버그를 수정했습니다. [docker/for-mac#7241](https://github.com/docker/for-mac/issues/7241) 문제를 해결했습니다.
- 처리량이 많은 포트 포워딩 전송이 멈출 수 있던 버그를 수정했습니다. [docker/for-mac#7207](https://github.com/docker/for-mac/issues/7207) 문제를 해결했습니다.
- CLI 앱을 제거해도 CLI 플러그인 심볼릭 링크가 제거되지 않던 문제를 수정했습니다.
- 로컬 엔진에 올바른 메시지가 표시되도록 공유 포트 서랍의 버그를 수정했습니다.
- Dev Environments는 지원이 종료될 예정이며 **Features in development**의 **Beta** 탭으로 옮겨졌습니다.
- Builds 보기:

    - 빌드 기록의 일괄 삭제를 개선했습니다.
    - 빌드 의존성에서 컨테이너 이미지와 Git 소스의 관련 웹 페이지를 여는 작업을 추가했습니다.
    - 출처 증명과 OpenTelemetry 트레이스를 Jaeger 또는 OTLP 형식으로 다운로드하는 작업을 추가했습니다.
    - 원격 빌드 호출의 소스 세부 정보를 수정했습니다.
    - 클라우드 빌더를 사용할 때 멀티 플랫폼 빌드가 별도의 기록으로 표시되던 버그를 수정했습니다.

#### Mac

- 2019년 이후 출시된 Mac에서 Virtualization Framework를 사용할 때 세그멘테이션 오류가 발생하던 버그를 수정했습니다. [docker/for-mac#6824](https://github.com/docker/for-mac/issues/6824) 이슈를 참고하세요.
- [Tetragon](https://tetragon.io/) 등을 위해 `CONFIG_SECURITY=y` 커널 구성을 활성화했습니다. [docker/for-mac#7250](https://github.com/docker/for-mac/issues/7250) 문제를 해결했습니다.
- `SQUASHFS` 압축 지원을 다시 추가했습니다. [docker/for-mac#7260](https://github.com/docker/for-mac/issues/7260) 문제를 해결했습니다.
- 새 버전의 Docker Desktop이 손상된 것으로 표시되던 버그를 수정했습니다.
- Apple Silicon에서 qemu를 사용할 때의 네트워크 MTU를 늘렸습니다.
- Rosetta가 설치되어 있지 않으면 Docker Desktop이 시작되지 않던 버그를 수정했습니다. [docker/for-mac#7243](https://github.com/docker/for-mac/issues/7243) 문제를 해결했습니다.

#### Windows

- 보조 `docker-desktop-data` WSL 배포판이 필요 없는 WSL2용 간소화된 프로비저닝 모드를 추가했습니다(실험적).
- WSL 환경에서 Docker CLI의 bash 자동 완성을 수정했습니다.
- WSL에서 (`/var/run/docker.sock` 마운트를 통해) Docker-in-Docker를 사용할 때 컨테이너에 바인드 마운트한 호스트 파일이 컨테이너 안에 올바르게 표시되지 않던 Docker Desktop 4.28의 회귀 문제를 수정했습니다.
- `merging settings: integratedWslDistros type mismatch` 오류가 발생하던 버그를 수정했습니다.

### 알려진 문제

#### 모든 플랫폼

- **Host networking**처럼 로그인이 필요한 기능을 Docker Desktop에서 활성화한 경우 Docker Desktop을 사용하려면 로그인 상태를 유지해야 합니다. Docker Desktop을 계속 사용하거나 이러한 설정을 수정하려면 로그인되어 있는지 확인하세요.
- **Manage Synchronized file shares with Compose**를 활성화하거나 비활성화하려면 **Access experimental features**와 **Manage Synchronized file shares with Compose**를 동시에 선택하거나 선택 해제해야 합니다.
- 자동 제거 옵션(`--rm`)으로 컨테이너를 실행할 때 컨테이너가 시작되지 않으면 Docker CLI가 가끔 멈춥니다(예: `docker run --rm alpine invalidcommand`). 이 경우 CLI 프로세스를 수동으로 종료해야 할 수 있습니다.

#### Windows

- 관리자가 아닌 사용자로 Docker Desktop을 시작할 때 사용자가 **docker-users** 그룹의 구성원이 아니면 다음 연결 오류 `ENOENT \\.\pipe\errorReporter`가 발생할 수 있습니다.
    이 문제는 사용자를 **docker-users** 그룹에 추가하여 해결할 수 있습니다. Docker Desktop을 시작하기 전에 로그아웃했다가 다시 로그인하고, `docker-desktop` 배포판이 생성되어 있으면 `wsl --unregister docker-desktop`을 사용해 등록을 해제하세요.

#### Linux

- Ubuntu 24.04 LTS는 아직 지원되지 않으며 Docker Desktop이 시작되지 않습니다. 최신 Ubuntu 릴리스에서 권한 없는 네임스페이스를 제한하는 방식이 변경되었기 때문에 `sudo sysctl -w kernel.apparmor_restrict_unprivileged_userns=0`을 한 번 이상 실행해야 합니다. 자세한 내용은 [Ubuntu 블로그](https://ubuntu.com/blog/ubuntu-23-10-restricted-unprivileged-user-namespaces)를 참고하세요.

## 4.29.0

*2024-04-08*

### 새 기능

- 이제 [Settings Management](enterprise/hardened-desktop/settings-management/index.md)로 Rosetta 사용을 강제할 수 있습니다.
- ECI의 [Docker 소켓 마운트 제한](enterprise/hardened-desktop/enhanced-container-isolation/config.md)이 이제 정식 출시되었습니다.
- Docker Engine과 CLI를 [Moby 26.0](https://github.com/moby/moby/releases/tag/v26.0.0)으로 업데이트했습니다. 여기에는 Buildkit 0.13, 하위 볼륨 마운트, 네트워킹 업데이트, containerd 멀티 플랫폼 이미지 저장소 UX 개선이 포함됩니다.
- 신속한 문제 해결, 간편한 진단 정보 업로드, 실행 가능한 조치를 제공하도록 Docker Desktop 오류 화면을 새롭게 개선했습니다.
- Compose가 [동기화된 파일 공유(실험적)](features/synchronized-file-sharing.md)를 지원합니다.
- 새로운 [대화형 Compose CLI(실험적)](../compose/how-tos/environment-variables/envvars.md#compose_menu)를 추가했습니다.
- 다음 기능의 베타 릴리스:

    - [Settings Management](enterprise/hardened-desktop/air-gapped-containers.md)를 사용하는 Air-Gapped Containers.
    - Docker Desktop의 [호스트 네트워킹](../engine/network/drivers/host.md#docker-desktop).
    - 실행 중인 컨테이너를 위한 [Docker Debug](use-desktop/container.md#integrated-terminal).
    - **Volumes** 탭에서 사용할 수 있는 [Volumes Backup & Share 확장](use-desktop/volumes.md) 기능.

### 업그레이드

- [Docker Compose v2.26.1](https://github.com/docker/compose/releases/tag/v2.26.1)
- [Docker Scout CLI v1.6.3](https://github.com/docker/scout-cli/releases/tag/v1.6.3)
- [Docker Engine v26.0.0](../engine/release-notes/26.0.md#2600)
- [Buildx v0.13.1](https://github.com/docker/buildx/releases/tag/v0.13.1)
- [Kubernetes v1.29.2](https://github.com/kubernetes/kubernetes/releases/tag/v1.29.2)
- [cri-dockerd v0.3.11](https://github.com/Mirantis/cri-dockerd/releases/tag/v0.3.11)
- Docker Debug v0.0.27

### 버그 수정과 개선

#### 모든 플랫폼

- 드롭다운 메뉴가 애플리케이션 창 밖으로 벗어나 열리던 문제를 수정했습니다.
- Docker Init:

    - 가독성을 높이도록 CLI 출력 형식을 업데이트했습니다.
    - "compose"로 시작하는 애플리케이션 파일을 무시하지 않도록 `.dockerignore` 문제를 수정했습니다.
    - Spring Boot 버전에 따라 Java 애플리케이션을 시작하는 방식을 개선했습니다. [docker/for-mac#7171](https://github.com/docker/for-mac/issues/7171) 문제를 해결했습니다.
    - Rust 크로스 컴파일에 사용하던 비공식 Docker 이미지를 제거했습니다.

- 이제 [동기화된 파일 공유](features/synchronized-file-sharing.md)당 최대 파일 수가 200만 개를 넘습니다.
- **Export to local image** 필드를 선택할 때 "_The value provided to Autocomplete is invalid._" 경고가 발생하던 문제를 수정했습니다.
- 이제 Docker Desktop Dashboard에서 **Run Cloud**에 접근할 수 있습니다.
- 이제 분석 데이터 전송을 거부하면 버그 보고용 데이터 수집도 비활성화됩니다.
- 이제 **Containers** 보기에서 Cloud Engine에 포트를 공유하거나 공유 해제할 수 있습니다.
- 이제 **Dashboard** 오른쪽의 바닥글에서 공유 클라우드에 접근할 수 있습니다.
- macOS, Windows, Linux용 Docker Desktop에서 호스트 네트워킹의 베타 지원을 추가했습니다. [docker#238](https://github.com/docker/roadmap/issues/238).
- 읽지 않은 새 알림에 타임스탬프를 추가했습니다.
- 가상화 지원 오류 메시지의 오타를 수정했습니다. [docker/desktop-linux#197](https://github.com/docker/desktop-linux/issues/197) 문제를 해결했습니다.
- 이제 Docker Desktop에서 PAC 파일의 규칙으로 `host.docker.internal` 연결을 차단할 수 있습니다.
- **Images**와 **Containers** 목록에서 보조 메뉴의 위치를 수정했습니다.
- QEMU로 Docker Desktop을 시작할 때 발생하던 경쟁 상태를 수정했습니다.
- Registry Access Management 정책이 이미지 풀을 차단할 때 표시되는 오류 메시지를 개선했습니다.
- 커널 구성에 `CONFIG_BONDING=y`를 다시 추가했습니다.

#### Mac

- Kubernetes가 정상적으로 시작되지 않던 문제를 수정했습니다. [docker/for-mac#7136](https://github.com/docker/for-mac/issues/7136) 및 [docker/for-mac#7031](https://github.com/docker/for-mac/issues/7031) 문제를 해결했습니다.
- 브라우저가 인증 정보를 Docker Desktop으로 돌려보내지 못하던 버그를 수정했습니다. [docker/for-mac/issues#7160](https://github.com/docker/for-mac/issues/7160) 문제를 해결했습니다.

#### Windows

- WSL 2와 Hyper-V 사이를 전환한 뒤 `docker run -v`가 실패하던 버그를 수정했습니다.
- Docker Desktop을 종료할 때 WSL 배포판(`docker-desktop`과 `docker-desktop-data`)이 중지되지 않던 버그를 수정했습니다. [docker/for-win/issues/13443](https://github.com/docker/for-win/issues/13443) 및 [docker/for-win/issues/13938](https://github.com/docker/for-win/issues/13938) 문제를 해결했습니다.

#### Linux

- UI에서 사용 가능한 실험적 기능 목록이 백엔드 데이터와 동기화되지 않던 문제를 수정했습니다.

#### 보안

- 보안을 강화하기 위해 Electron `runAsNode` 퓨즈를 비활성화했습니다. 자세한 내용은 [Electron 문서](https://www.electronjs.org/blog/statement-run-as-node-cves)를 참고하세요.
- 컨테이너 탈출을 통해 Docker Desktop VM에 접근 권한을 얻은 공격자가 확장 및 대시보드 관련 IPC 메시지를 전달하여 호스트까지 탈출할 수 있는 [CVE-2024-6222](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2024-6222) 취약점을 수정했습니다. Trend Micro Zero Day Initiative와 협력하는 Billy Jheng Bing-Jhong, Đỗ Minh Tuấn, Muhammad Alifa Ramdhan 님이 보고했습니다.

### 알려진 문제

#### Mac

- Rosetta가 설치되어 있지 않으면 Apple Silicon에서 Docker Desktop이 시작되지 않습니다. 이 문제는 향후 릴리스에서 수정될 예정입니다. [docker/for-mac#7243](https://github.com/docker/for-mac/issues/7243) 이슈를 참고하세요.

## 4.28.0

*2024-02-26*

### 새 기능

- 이제 [Settings Management](enterprise/hardened-desktop/settings-management/index.md)에서 관리자가 기본 파일 공유 구현을 설정하고 개발자가 파일 공유를 추가할 수 있는 경로를 지정할 수 있습니다.
- [`SOCKS` 프록시 지원 베타 기능](features/networking/index.md)이 활성화된 경우 `socks5://` HTTP 및 HTTPS 프록시 URL 지원을 추가했습니다.
- 이제 **Volumes** 탭에서 볼륨을 필터링하여 사용 중인 볼륨을 확인할 수 있습니다.

### 업그레이드

- [Compose v2.24.6](https://github.com/docker/compose/releases/tag/v2.24.6)
- [Docker Engine v25.0.3](../engine/release-notes/25.0.md#2503)
- [Docker Scout CLI v1.5.0](https://github.com/docker/scout-cli/releases/tag/v1.5.0)
- [Qemu 8.1.5](https://wiki.qemu.org/ChangeLog/8.1)
- [Wasm](features/wasm.md) 런타임:

    - runwasi shim을 `v0.4.0`으로 업데이트했습니다. 다음이 포함됩니다.

        - wasmtime `v17.0`, WASI preview 2 초기 지원 포함
        - wasmedge `v0.13.5`
        - wasmer `v4.1.2`

    - deislabs shim을 `v0.11.1`로 업데이트했습니다. 다음이 포함됩니다.

        - lunatic `v0.13.2`
        - slight `v0.5.1`
        - spin `v2.2.0`
        - wws `v1.7.0`

### 버그 수정과 개선

#### 모든 플랫폼

- `Qemu`에서 발생하던 `postgis` 문제를 수정했습니다. [docker/for-mac#7172](https://github.com/docker/for-mac/issues/7172) 문제를 해결했습니다.
- `kpartx`를 위해 `CONFIG_BLK_DEV_DM` 커널 구성을 다시 추가했습니다. [docker/for-mac#7197](https://github.com/docker/for-mac/issues/7197) 문제를 해결했습니다.
- 프록시 자동 구성 `pac file`을 통해 `SOCKS` 프록시를 설정할 수 있습니다.
- `CONFIG_AUDIT` 커널 구성을 다시 추가했습니다.
- `virtiofs`에서 Rust 빌드에 발생하던 버그를 수정했습니다. [rust-lang/docker-rust#161](https://github.com/rust-lang/docker-rust/issues/161) 이슈를 참고하세요.
- Kubernetes 이미지를 풀할 때 `missing registry authentication` 오류가 발생하던 문제를 수정했습니다.
- Docker Compose 명령이 멈추던 문제를 수정했습니다.
- Docker Desktop의 비정상 종료를 일으키던 `docker build`의 버그를 수정했습니다. [docker/for-win#13885](https://github.com/docker/for-win/issues/13885), [docker/for-win#13896](https://github.com/docker/for-win/issues/13896), [docker/for-win#13899](https://github.com/docker/for-win/issues/13899), [docker/for-mac#7164](https://github.com/docker/for-mac/issues/7164), [docker/for-mac#7169](https://github.com/docker/for-mac/issues/7169) 문제를 해결했습니다.
- Docker Init:

    - Spring Boot 버전에 따라 Java 애플리케이션을 시작하는 방식을 개선했습니다. [docker/for-mac#7171](https://github.com/docker/for-mac/issues/7171) 문제를 해결했습니다.
    - Rust 크로스 컴파일에 사용하던 비공식 Docker 이미지를 제거했습니다.

- Builds 보기:

    - 활성 빌드와 완료된 빌드를 전용 탭에서 확인할 수 있습니다.
    - 이제 빌드 세부 정보에 빌드 소요 시간과 캐시 단계가 표시됩니다.
    - 이제 빌드 결과에 OpenTelemetry 트레이스가 표시됩니다.
    - 컨텍스트 빌더 이벤트가 항상 트리거되지는 않던 문제를 수정했습니다.
    - 대시보드가 더 명확해지도록 빈 상태 보기의 스타일을 변경했습니다.

#### Mac

- Rosetta에서 발생하던 `httpd` 문제를 수정했습니다. [docker/for-mac#7182](https://github.com/docker/for-mac/issues/7182)
- `virtualization.framework`에서 비정상 종료를 일으키던 버그를 수정했습니다. [docker/for-mac#7024](https://github.com/docker/for-mac/issues/7024) 문제를 해결했습니다.

#### Windows

- Windows의 DNS 타임아웃 문제를 수정했습니다.
- WSL 사용자 배포판에서 Enhanced Container Isolation Docker 소켓 마운트 권한 지원을 추가했습니다.
- CLI의 출력을 리디렉션할 때 `failed to get console mode` 오류가 발생하던 문제를 수정했습니다.
- 컨테이너 안에 마운트했을 때의 엔진 소켓 권한 문제를 수정했습니다. [docker/for-win#13898](https://github.com/docker/for-win/issues/13898) 문제를 해결했습니다.

### 알려진 문제

#### Windows

- 다크 모드에서 **Resources**>**Advanced** 설정의 **Disk image location**이 보이지 않습니다. 해결 방법으로 라이트 모드로 변경하세요.

## 4.27.2

*2024-02-08*

### 업그레이드

- [Compose v2.24.5](https://github.com/docker/compose/releases/tag/v2.24.5)
- [Docker Scout CLI v1.4.1](https://github.com/docker/scout-cli/releases/tag/v1.4.1)
- Docker Debug v0.0.24

### 버그 수정과 개선

#### 모든 플랫폼

- 터미널에서 진단 정보를 업로드할 때 진단 ID가 올바르게 출력되지 않던 버그를 수정했습니다.
- Settings Management를 사용할 때 시작 시 기본 설정값이 기본값으로 재설정되던 버그를 수정했습니다.
- **Open Docker Dashboard when Docker Desktop starts** 옵션이 비활성화되어 있어도 시작 시 대시보드가 표시되던 버그를 수정했습니다. [docker/for-win#13887](https://github.com/docker/for-win/issues/13887) 문제를 해결했습니다.
- Docker Desktop의 비정상 종료를 일으키던 빌드 백엔드 서비스의 버그를 수정했습니다. [docker/for-win#13885](https://github.com/docker/for-win/issues/13885), [docker/for-win#13896](https://github.com/docker/for-win/issues/13896), [docker/for-win#13899](https://github.com/docker/for-win/issues/13899), [docker/for-mac#7164](https://github.com/docker/for-mac/issues/7164), [docker/for-mac#7169](https://github.com/docker/for-mac/issues/7169) 문제를 해결했습니다.
- 컨테이너 안에 마운트했을 때의 Docker Engine 소켓 권한을 수정했습니다. [docker/for-win#13898](https://github.com/docker/for-win/issues/13898) 문제를 해결했습니다.
- Docker Scout:

    - Leaky Vessels 계열 CVE([CVE-2024-21626](https://github.com/advisories/GHSA-xr7r-f8xq-vfvv), [CVE-2024-24557](https://github.com/advisories/GHSA-xw73-rw38-6vjc))를 해결하기 위해 의존성을 업데이트했습니다.
    - 오탐인 [CVE-2020-8911](https://github.com/advisories/GHSA-f5pg-7wfw-84q9) 및 [CVE-2020-8912](https://github.com/advisories/GHSA-7f33-f4f5-xwgw)를 문서화하는 초기 VEX 문서를 추가했습니다.
    - cosign SBOM 증명 지원을 추가했습니다.
    - VEX in-toto 증명 지원을 추가했습니다.

- Docker Debug:

    - Resource Access Management 환경에서 이미지를 풀할 때 발생하던 버그를 수정했습니다.
    - 연결 문제를 수정했습니다.

#### Mac

- `Istio`에 필요한 커널 모듈을 다시 추가했습니다. [docker/for-mac#7148](https://github.com/docker/for-mac/issues/7148) 문제를 해결했습니다.
- 이제 Rosetta에서 Node가 사용 가능한 모든 코어를 사용합니다.
- `php-fpm` 문제를 수정했습니다. [docker/for-mac#7037](https://github.com/docker/for-mac/issues/7037) 문제를 해결했습니다.

## 4.27.1

*2024-02-01*

### 업그레이드

- [Docker Engine v25.0.2](../engine/release-notes/25.0.md#2502). [CVE-2024-24557](https://scout.docker.com/vulnerabilities/id/CVE-2024-24557), [CVE-2024-23650](https://scout.docker.com/vulnerabilities/id/CVE-2024-23650), [CVE-2024-23651](https://scout.docker.com/vulnerabilities/id/CVE-2024-23651), [CVE-2024-23652](https://scout.docker.com/vulnerabilities/id/CVE-2024-23652), [CVE-2024-23653](https://scout.docker.com/vulnerabilities/id/CVE-2024-23653)에 대한 수정이 포함되어 있습니다.
- [Containerd v1.6.28](https://github.com/containerd/containerd/releases/tag/v1.6.28)
- [Runc v1.1.12](https://github.com/opencontainers/runc/releases/tag/v1.1.12). [CVE-2024-21626](https://scout.docker.com/vulnerabilities/id/CVE-2024-21626)에 대한 수정이 포함되어 있습니다.

### 버그 수정과 개선

#### Mac

- 업데이트를 적용할 때 Docker Desktop이 멈추던 버그를 수정했습니다.

## 4.27.0

*2024-01-25*

### 새 기능

- 이제 Docker init이 Java를 지원하며 모든 사용자에게 정식 출시되었습니다.
- [Synchronized File Shares](features/synchronized-file-sharing.md)는 Docker Desktop 안에서 빠르고 유연한 호스트-VM 간 파일 공유를 제공합니다. [Docker가 인수한 Mutagen](https://www.docker.com/blog/mutagen-acquisition/)의 기술을 활용하는 이 기능은 동기화된 파일 시스템 캐시를 사용하여 가상 바인드 마운트의 대안을 제공하며, 대규모 코드베이스로 작업하는 개발자를 위해 성능을 높입니다.
- 이제 조직 관리자가 ECI가 활성화된 경우 [Docker 소켓 마운트 권한을 구성](enterprise/hardened-desktop/enhanced-container-isolation/config.md)할 수 있습니다.
- [Containerd 이미지 저장소](features/containerd.md) 지원이 이제 모든 사용자에게 정식 출시되었습니다.
- 새로운 [`docker debug` 명령](../reference/cli/docker/debug.md)으로 모든 컨테이너나 이미지에서 디버그 셸을 사용할 수 있습니다(베타).
- 이제 Docker Business 구독이 있는 조직 관리자가 [비공개 확장 마켓플레이스](../extensions/private-marketplace.md)를 활성화하여 사용자 지정 확장 목록을 구성할 수 있습니다(베타).

### 업그레이드

- [Amazon ECR Credential Helper v0.7.1](https://github.com/awslabs/amazon-ecr-credential-helper/releases/tag/v0.7.1)
- [Buildx v0.12.1](https://github.com/docker/buildx/releases/tag/v0.12.1)
- [Containerd v1.6.27](https://github.com/containerd/containerd/releases/tag/v1.6.27)
- [Compose v2.24.3](https://github.com/docker/compose/releases/tag/v2.24.3)
- [Docker Credential Helpers v0.8.1](https://github.com/docker/docker-credential-helpers/releases/tag/v0.8.1)
- [Runc v1.1.11](https://github.com/opencontainers/runc/releases/tag/v1.1.11)
- [Docker Engine v25.0.0](../engine/release-notes/25.0.md)
- [Kubernetes v1.29.1](https://github.com/kubernetes/kubernetes/releases/tag/v1.29.1)
- [Docker Scout v1.3.0](https://github.com/docker/scout-cli/releases/tag/v1.3.0)

### 버그 수정과 개선

#### 모든 플랫폼

- `docker scan` 명령이 제거되었습니다. 이미지의 취약점을 계속 확인하고 그 밖의 다양한 기능을 이용하려면 [`docker scout` 명령](../reference/cli/docker/scout/index.md)을 사용하세요.
- **Always download updates** 체크박스를 선택해도 자동 업데이트가 다운로드되지 않던 버그를 수정했습니다.
- 대시보드 도구 설명의 오타를 수정했습니다. [docker/for-mac#7132](https://github.com/docker/for-mac/issues/7132) 문제를 해결했습니다.
- 시그널 처리 동작을 개선했습니다(예: 터미널에서 `docker` 명령을 실행하는 중 Ctrl-C를 누를 때).
- `minikube start --cni=cilium`에 필요한 커널 모듈을 다시 추가했습니다.
- 관리자 제어가 활성화된 경우 로그인 후 설치 화면이 다시 나타나던 버그를 수정했습니다.
- 공유 폴더가 더 이상 존재하지 않으면 Docker가 시작되지 않던 버그를 수정했습니다.
- Dashboard의 **Containers** 섹션에 표시되는 사용 가능한 CPU 수를 수정했습니다.
- `btrfs`, `xfs`, `vfat`, `exfat`, `ntfs3`, `f2fs`, `squashfs`, `udf`, `9p`, `autofs`용 커널 모듈을 다시 추가했습니다.
- 컨테이너 목록의 공간을 넓히기 위해 컨테이너 사용량 차트를 세로 방향의 **Resource usage** 사이드 패널로 옮겼습니다. 사용량 차트는 이전과 동일하게 **Show charts** 버튼으로 볼 수 있습니다.
- 로그인할 때 **Close Application**을 선택하면 멈춘 백엔드 프로세스가 남아 있던 버그를 수정했습니다.
- Settings Management로 분석을 비활성화하면 Docker Desktop이 응답하지 않던 버그를 수정했습니다.
- Docker init:

    - Java 서버를 컨테이너화하는 기능을 지원합니다.
    - Windows에서 발생하던 여러 문제를 수정했습니다.

- 빌더 설정:

    - 이제 언제든지 빌더의 스토리지 데이터를 새로 고칠 수 있습니다.
    - 이제 빌더의 빌드 기록을 삭제할 수 있습니다.

- Builds 보기:

    - 이제 빌드 기록을 제거할 수 없으면 오류 메시지가 표시됩니다.
    - macOS의 루트리스 모드에서 클라우드 빌더를 생성할 수 없던 문제를 수정했습니다.
    - 이제 **Info** 탭의 **Build timing** 섹션에서 인라인 캐시와 Git 소스가 올바르게 처리됩니다.
    - 이제 **History** 탭의 과거 빌드에 사용한 빌더와 빌드를 실행한 작성자가 표시됩니다.
    - **History** 탭에서 과거 빌드를 더 잘 연결하도록 여러 가지를 개선했습니다.
    - 빌드 이름이 더 정확해지도록 여러 가지를 개선했습니다.
    - 빌더에 연결할 수 없을 때 **Active builds** 목록에 빌드가 멈춰 있던 문제를 수정했습니다.
    - 일부 상황에서 빌드 기록을 삭제할 수 없던 문제를 수정했습니다.
    - 빌드 이름이 비어 있을 수 있던 문제를 수정했습니다.
    - Resource saver 모드가 활성화되었을 때 Builds 보기에서 발생하던 전반적인 문제를 수정했습니다.

#### Mac

- `Huge Pages`를 활성화하고 Rosetta에서 발생하던 PHP 세그멘테이션 오류를 수정했습니다. [docker/for-mac#7117](https://github.com/docker/for-mac/issues/7117) 문제를 해결했습니다.
- Rosetta에서 발생하던 `xvfb` 문제를 수정했습니다. [docker/for-mac#7122](https://github.com/docker/for-mac/issues/7122) 문제를 해결했습니다.
- Rosetta에서 발생하던 `ERR_WORKER_INVALID_EXEC_ARGV` 오류를 수정했습니다. [docker/for-mac#6998](https://github.com/docker/for-mac/issues/6998).
- `admin-settings.json`의 구문이 잘못된 경우 Docker Desktop이 교착 상태에 빠질 수 있던 버그를 수정했습니다.

#### Windows

- 일부 로캘에서 UTF-16 문자열이 UTF-8로 인코딩되지 않던 버그를 수정했습니다. [docker/for-win#13868](https://github.com/docker/for-win/issues/13868) 문제를 해결했습니다.
- WSL 통합을 사용할 때 앱을 다시 시작하면 자격 증명 저장소 구성이 재설정되던 버그를 수정했습니다. [docker/for-win#13529](https://github.com/docker/for-win/issues/13529) 문제를 해결했습니다.
- 올바른 WSL 엔진 오류가 사용자에게 전달되지 않던 문제를 수정했습니다.
- Windows Containers 모드에서 종료할 때 Docker Desktop이 멈추던 문제를 수정했습니다.

### 보안

#### Windows

- Suman Kumar Chakraborty([@Hijack-Everything](https://github.com/Hijack-Everything)) 님이 보고한 Windows용 Docker Desktop 설치 프로그램의 여러 DLL 사이드 로딩 취약점을 완화했습니다.

### 알려진 문제

#### 모든 플랫폼

- Setting Management를 사용할 때 `admin-settings.json`에 설정하지 않은 항목은 Docker Desktop이 시작될 때 기본값으로 재설정됩니다.

#### Mac

- **Software updates**에서 4.27.0으로 업데이트하면 가끔 멈춥니다. 해결 방법으로 이 페이지의 4.27.0 설치 프로그램을 사용하세요.

## 4.26.1

*2023-12-14*

### 버그 수정과 개선

#### 모든 플랫폼

- Docker Desktop 안의 피드백 링크가 계속 올바르게 작동하도록 업데이트했습니다.

#### Windows

- CLI 바이너리를 Ubuntu 20.04 등에서 사용하는 이전 버전의 glibc와 호환되는 버전으로 전환했습니다. [docker/for-win#13824](https://github.com/docker/for-win/issues/13824) 문제를 해결했습니다.

## 4.26.0

*2023-12-04*

### 새 기능

- 이제 관리자가 [Settings Management](enterprise/hardened-desktop/settings-management/index.md)를 사용해 **Features in development** 탭의 베타 및 실험적 기능에 대한 접근을 제어할 수 있습니다.
- 바닥글에 네 가지 새로운 버전 업데이트 상태를 도입했습니다.
- 이제 `docker init`(베타)이 Apache + Composer를 사용하는 PHP를 지원합니다.
- [**Builds** 보기](use-desktop/builds.md)가 이제 정식 출시되었습니다. 이제 빌드를 검사하고, 오류를 해결하고, 빌드 속도를 최적화할 수 있습니다.

### 업그레이드

- [Compose v2.23.3](https://github.com/docker/compose/releases/tag/v2.23.3)
- [Docker Scout CLI v1.2.0](https://github.com/docker/scout-cli/releases/tag/v1.2.0).
- [Buildx v0.12.0](https://github.com/docker/buildx/releases/tag/v0.12.0)
- [Wasm](features/wasm.md) 런타임:

    - wasmtime, wasmedge, wasmer `v0.3.1`.
    - lunatic, slight, spin, wws `v0.10.0`.
    - 이제 Wasmtime은 wasmtime `v14.0`을 기반으로 하며 wasi preview-2 구성 요소를 지원합니다.
    - 이제 Wasmedge는 WasmEdge `v0.13.5`를 기반으로 합니다.
    - 이제 Spin은 Spin `v2.0.1`을 기반으로 합니다.
    - 이제 wws는 wws `v1.7.0`을 기반으로 합니다.

- [Docker Engine v24.0.7](../engine/release-notes/24.0.md#2407)
- [Containerd v1.6.25](https://github.com/containerd/containerd/releases/tag/v1.6.25)
- [runc v1.1.10](https://github.com/opencontainers/runc/releases/tag/v1.1.10)

### 버그 수정과 개선

#### 모든 플랫폼

- 이제 `docker feedback`을 사용해 명령줄에서 피드백을 보낼 수 있습니다.
- **General** 설정 탭에서 시작 옵션의 문구와 위치를 개선했습니다.
- 대시보드의 헤더 표시줄을 다시 디자인하고, 다른 Docker 리소스 링크를 추가하고, 계정 정보 표시를 개선했습니다.
- containerd 이미지 저장소와 Wasm을 동시에 활성화하면 Wasm이 활성화되지 않던 버그를 수정했습니다.
- containerd 통합:

    - `ServerAddress`가 제공되지 않은 경우 DockerHub가 아닌 레지스트리에 `docker push/pull` 인증이 전송되지 않던 문제를 수정했습니다.
    - `docker history`가 잘못된 ID와 태그를 보고하던 문제를 수정했습니다.
    - `docker tag`가 내부 메타데이터를 보존하지 않던 문제를 수정했습니다.
    - 데몬이 `--userns-remap`으로 구성된 경우의 `docker commit` 문제를 수정했습니다.
    - 실제 이미지 생성 날짜를 표시하도록 `docker image list`를 수정했습니다.
    - `docker pull`에 `-a` 플래그 지원을 추가했습니다(원격 저장소의 모든 태그 풀).
    - `docker run`에 `--group-add` 플래그 지원을 추가했습니다(추가 그룹 덧붙이기).
    - `docker push/pull`이 보고하는 일부 오류를 조정했습니다.

- Docker Init:

    - Golang과 Rust용 Dockerfile의 크로스 컴파일을 개선했습니다.
    - ASP.NET Core용 Dockerfile의 캐싱을 개선했습니다.

- 이제 Docker Desktop이 대시보드 바닥글에 대기 중인 업데이트에 관한 더 자세한 정보를 제공합니다.
- `docker run --init`이 실패하던 Enhanced Container Isolation 모드의 버그를 수정했습니다.
- 사용자가 새 버전의 Docker Desktop을 다운로드하기 시작한 뒤에도 다운로드를 권하는 알림이 계속 표시되던 버그를 수정했습니다.
- Docker Desktop이 새 버전을 설치하고 있음을 나타내는 알림을 추가했습니다.
- 사용자가 실행할 동작이 없는 알림 위에 마우스를 올렸을 때 커서가 포인터로 바뀌던 버그를 수정했습니다.

#### Mac

- Rosetta가 PHP에서 작동하지 않던 문제를 수정했습니다. [docker/for-mac#6773](https://github.com/docker/for-mac/issues/6773) 및 [docker/for-mac#7037](https://github.com/docker/for-mac/issues/7037) 문제를 수정했습니다.
- Rosetta가 작동하지 않는 것과 관련된 여러 문제를 수정했습니다. [docker/for-mac#6973](https://github.com/docker/for-mac/issues/6973), [docker/for-mac#7009](https://github.com/docker/for-mac/issues/7009), [docker/for-mac#7068](https://github.com/docker/for-mac/issues/7068) 및 [docker/for-mac#7075](https://github.com/docker/for-mac/issues/7075) 문제를 수정했습니다.
- Rosetta에서 NodeJS의 성능을 개선했습니다.
- **Unable to open /proc/self/exe** Rosetta 오류를 수정했습니다.
- **Start Docker Desktop when you sign in** 설정이 작동하지 않던 버그를 수정했습니다. [docker/for-mac#7052](https://github.com/docker/for-mac/issues/7052) 문제를 수정했습니다.
- 이제 UI에서 UDP에 커널 네트워킹 경로를 사용하도록 활성화할 수 있습니다. [docker/for-mac#7008](https://github.com/docker/for-mac/issues/7008) 문제를 수정했습니다.
- `uninstall` CLI 도구가 누락되던 회귀를 수정했습니다.
- Settings Management로 분석을 비활성화했을 때 Docker Desktop이 응답하지 않던 문제를 해결했습니다.

#### Windows

- WSL 미러 모드 네트워킹 지원을 추가했습니다(WSL `v2.0.4` 이상 필요).
- DLL 및 VBS 파일에 누락된 서명을 추가했습니다.

### 알려진 문제

#### Windows

- `2.32`보다 오래된 `glibc` 버전을 사용하는 구형 Linux 배포판(예: Ubuntu 20.04)에서 WSL 2 통합을 사용하면 Docker CLI가 작동하지 않습니다. 이 문제는 향후 릴리스에서 수정될 예정입니다. [docker/for-win#13824](https://github.com/docker/for-win/issues/13824) 이슈를 참고하세요.

## 4.25.2

*2023-11-21*

### 버그 수정과 개선

#### 모든 플랫폼

- **Welcome Survey**에서 응답을 제출한 뒤 빈 UI가 나타나던 버그를 수정했습니다.

#### Windows

- WSL 2의 Docker Desktop이 유휴 상태일 때 dockerd를 예기치 않게 종료하던 버그를 수정했습니다. [docker/for-win#13789](https://github.com/docker/for-win/issues/13789) 문제를 수정했습니다.

## 4.25.1

*2023-11-13*

### 버그 수정과 개선

#### 모든 플랫폼

- 스왑 파일이 손상된 경우 Docker가 시작되지 않던 4.25의 회귀를 수정했습니다. 손상된 스왑 파일은 다음 부팅 시 다시 생성됩니다.
- 스왑이 비활성화된 경우의 버그를 수정했습니다. [docker/for-mac#7045](https://github.com/docker/for-mac/issues/7045), [docker/for-mac#7044](https://github.com/docker/for-mac/issues/7044) 및 [docker/for-win#13779](https://github.com/docker/for-win/issues/13779) 문제를 수정했습니다.
- `sysctl vm.max_map_count`가 이제 262144로 설정됩니다. [docker/for-mac#7047](https://github.com/docker/for-mac/issues/7047) 이슈를 참고하세요.

#### Windows

- 일부 사용자의 트레이 메뉴에 **Switch to Windows Containers**가 나타나지 않던 문제를 수정했습니다. [docker/for-win#13761](https://github.com/docker/for-win/issues/13761) 이슈를 참고하세요.
- `sh`가 아닌 셸을 사용하는 사용자에게 WSL 통합이 작동하지 않던 버그를 수정했습니다. [docker/for-win#13764](https://github.com/docker/for-win/issues/13764) 이슈를 참고하세요.
- `DockerCli.exe`를 다시 추가했습니다.

## 4.25.0

*2023-10-26*

### 새 기능

- Rosetta가 이제 macOS 13 이상의 모든 사용자에게 정식 버전(GA)으로 제공됩니다. Apple Silicon에서 Intel 기반 이미지를 더 빠르게 에뮬레이션합니다. Rosetta를 사용하려면 [설정](settings-and-maintenance/settings.md)을 참고하세요. Rosetta는 macOS 14.1 이상에서 기본적으로 활성화됩니다.
- Docker Desktop이 이제 WSL 버전이 오래되었는지 감지합니다. 오래된 WSL 버전이 감지되면 Docker Desktop이 설치를 자동으로 업데이트하도록 허용하거나 Docker Desktop 외부에서 WSL을 수동으로 업데이트할 수 있습니다.
- Windows용 Docker Desktop을 새로 설치하려면 이제 Windows 버전 19044 이상이 필요합니다.
- 관리자는 이제 [Settings Management](enterprise/hardened-desktop/settings-management/index.md)에서 Docker Scout 이미지 분석을 제어할 수 있습니다.

### 업그레이드

- [Compose v2.23.0](https://github.com/docker/compose/releases/tag/v2.23.0)
- [Docker Scout CLI v1.0.9](https://github.com/docker/scout-cli/releases/tag/v1.0.9).
- [Kubernetes v1.28.2](https://github.com/kubernetes/kubernetes/releases/tag/v1.28.2)

    - [cri-dockerd v0.3.4](https://github.com/Mirantis/cri-dockerd/releases/tag/v0.3.4)
    - [CNI plugins v1.3.0](https://github.com/containernetworking/plugins/releases/tag/v1.3.0)
    - [cri-tools v1.28.0](https://github.com/kubernetes-sigs/cri-tools/releases/tag/v1.28.0)

### 버그 수정과 개선

#### 모든 플랫폼

- `Accept License` 팝업의 간격 문제를 수정했습니다.
- **Notifications list**와 **Notification details** 보기 사이를 이동할 때 **Notifications drawer**의 크기가 바뀌던 버그를 수정했습니다.
- containerd 통합:

    - `docker push`가 이제 `Layer already exists`와 `Mounted from` 진행 상태를 지원합니다.
    - `docker save`가 이제 저장소의 모든 태그에서 이미지를 내보낼 수 있습니다.
    - 원래의 푸시 동작과 일치하도록 매니페스트, 구성, 인덱스(작은 json 블롭)의 푸시 업로드 진행률을 숨깁니다.
    - `docker diff`에 불필요한 차이가 포함되던 문제를 수정했습니다.
    - 클래식 빌더로 빌드한 이미지에 대해 `docker history`가 중간 이미지 ID를 표시하지 않던 문제를 수정했습니다.
    - `docker load`가 압축된 tar 아카이브에서 이미지를 로드하지 못하던 문제를 수정했습니다.
    - 레지스트리 미러가 작동하지 않던 문제를 수정했습니다.
    - 같은 컨테이너에 대해 `docker diff`를 동시에 여러 번 호출하면 올바르게 작동하지 않던 문제를 수정했습니다.
    - 같은 레지스트리의 서로 다른 저장소에 레이어를 푸시할 때 `docker push`가 레이어를 재사용하지 않던 문제를 수정했습니다.

- Docker Init:

    - 생성된 파일에 포함된 Docker 문서의 오래된 링크를 수정했습니다.
    - ASP.NET Core 8 지원을 추가했습니다(6 및 7에 추가로 지원).

- Wasm shim을 설치할 때 실패하던 버그를 수정했습니다.
- Docker Desktop이 15분마다 [Resource Saver 모드](use-desktop/resource-saver.md)를 종료하거나, 타이머가 15분보다 길게 설정된 경우 Resource Saver 모드가 전혀 시작되지 않던 버그를 수정했습니다.
- **Enable background SBOM indexing** 옵션을 **General settings**로 승격했습니다.

#### Mac

- macOS에서 Docker Desktop을 설치하거나 업데이트하기 위한 최소 OS 버전은 이제 macOS Monterey(버전 12) 이상입니다.
- 사용자가 `Docker.app`의 소유자와 일치하지 않아 업데이트를 완료할 수 없을 때의 오류 메시지를 개선했습니다. [docker/for-mac#7000](https://github.com/docker/for-mac/issues/7000) 문제를 수정했습니다.
- `/var/run/docker.sock`이 잘못 구성된 경우 **Re-apply configuration**이 작동하지 않을 수 있던 버그를 수정했습니다.
- `/usr/local/bin`에 `ECRCredentialHelper`가 이미 있으면 Docker Desktop이 이를 덮어쓰지 않습니다.

#### Windows

- Windows Home 에디션의 트레이 메뉴에 **Switch to Windows Containers**가 표시되던 문제를 수정했습니다. [docker/for-win#13715](https://github.com/docker/for-win/issues/13715) 문제를 수정했습니다.

#### Linux

- `docker login`의 버그를 수정했습니다. [docker/docker-credential-helpers#299](https://github.com/docker/docker-credential-helpers/issues/299) 문제를 수정했습니다.

### 알려진 문제

#### Mac

- MacOS 14로 업그레이드하면 자동 업데이트 옵션이 비활성화되어 있어도 Docker Desktop이 최신 버전으로 함께 업데이트될 수 있습니다.
- 명령줄에서 Docker Desktop을 제거할 수 없습니다. 해결 방법으로 [Dashboard에서 Docker Desktop을 제거](uninstall.md)할 수 있습니다.

#### Windows

- Windows에서 트레이 메뉴의 **Switch to Windows containers** 옵션이 표시되지 않을 수 있습니다. 해결 방법으로 [`settings.json` 파일](settings-and-maintenance/settings.md)을 편집하여 `"displaySwitchWinLinContainers": true`로 설정하세요.

#### 모든 플랫폼

- 스왑 파일 크기가 0MB로 설정된 경우 이미지 풀이나 로그인 같은 Docker 작업이 'connection refused' 또는 'timeout' 오류로 실패합니다. 해결 방법으로 **Settings**의 **Resources** 탭에서 스왑 파일 크기를 0이 아닌 값으로 구성하세요.

## 4.24.2

*2023-10-12*

### 버그 수정과 개선

#### 모든 플랫폼

- Docker Desktop이 `notify.bugsnag.com`에 여러 번 요청을 보내던 버그를 수정했습니다. [docker/for-win#13722](https://github.com/docker/for-win/issues/13722) 문제를 수정했습니다.
- PyTorch의 성능 회귀를 수정했습니다.

## 4.24.1

*2023-10-04*

### 버그 수정과 개선

#### Windows

- Windows용 Docker Desktop에서 Docker Desktop Dashboard가 컨테이너 로그를 올바르게 표시하지 않던 버그를 수정했습니다. [docker/for-win#13714](https://github.com/docker/for-win/issues/13714) 문제를 수정했습니다.

## 4.24.0

*2023-09-28*

### 새 기능

- 이제 모든 사용자가 새로운 알림 센터를 사용할 수 있어 새 릴리스, 설치 진행 상황 업데이트 등에 대한 알림을 받을 수 있습니다. 알림 센터에 접근하려면 Docker Desktop Dashboard의 오른쪽 아래에 있는 종 아이콘을 선택하세요.
- 이제 모든 사용자가 Compose Watch를 사용할 수 있습니다. 자세한 내용은 [Compose Watch 사용하기](../compose/how-tos/file-watch.md)를 참고하세요.
- 이제 모든 사용자가 Resource Saver를 사용할 수 있으며 기본적으로 활성화됩니다. 이 기능을 구성하려면 **Settings**의 **Resources** 탭으로 이동하세요. 자세한 내용은 [Docker Desktop의 Resource Saver 모드](use-desktop/resource-saver.md)를 참고하세요.
- 이제 Docker Desktop Dashboard에서 직접 Docker Engine의 상태를 확인하고 일시 중지, 중지, 재개로 관리할 수 있습니다.

### 업그레이드

- [Compose v2.22.0](https://github.com/docker/compose/releases/tag/v2.22.0)
- [Go 1.21.1](https://github.com/golang/go/releases/tag/go1.21.1)
- [Wasm](features/wasm.md) 런타임:

    - wasmtime, wasmedge `v0.2.0`.
    - lunatic, slight, spin, wws `v0.9.1`.
    - wasmer wasm shim을 추가했습니다.

### 버그 수정과 개선

#### 모든 플랫폼

- Docker Init:

    - Windows에서 ASP.NET 프로젝트의 Dockerfile 파일 경로 형식을 지정할 때 발생하던 문제를 수정했습니다.
    - 파일이 많은 대규모 디렉터리에서 언어 감지 성능을 개선했습니다.

- **Containers** 보기에서 사용하는 리소스 사용량 통계 폴링에 타임아웃을 추가했습니다. [docker/for-mac#6962](https://github.com/docker/for-mac/issues/6962) 문제를 수정했습니다.
- containerd 통합:

    - 푸시/풀/저장 이미지 이벤트를 구현했습니다.
    - 레거시 schema1 이미지 풀을 구현했습니다.
    - `docker push --all-tags`를 구현했습니다.
    - 특정 이미지를 사용하는 컨테이너 수 계산을 구현했습니다(예를 들어 `docker system df -v`에서 확인 가능).
    - 풀한 이미지 이름이 예약된 이름이 아닌지 검증합니다.
    - `userns-remap` 데몬 설정을 처리합니다.
    - 여러 COPY/ADD 명령을 사용할 때 발생하던 레거시 빌더의 빌드 오류를 수정했습니다.
    - `docker load`가 풀(pool)을 손상시켜 이후 일부 이미지 관련 작업에 영향을 줄 수 있던 문제를 수정했습니다.
    - `sha256:` 접두사가 붙은 잘린 다이제스트로 이미지를 참조할 수 없던 문제를 수정했습니다.
    - `docker images`(`--all` 없이)가 레거시 클래식 빌더로 생성된 중간 레이어를 표시하던 문제를 수정했습니다.
    - `docker diff`에 불필요한 차이가 포함되던 문제를 수정했습니다.
    - containerd 통합이 비활성화된 경우의 출력과 일치하도록 `docker pull` 출력을 변경했습니다.

- Kubernetes 상태 메시지의 문법 오류를 수정했습니다. [docker/for-mac#6971](https://github.com/docker/for-mac/issues/6971) 이슈를 참고하세요.
- Docker 컨테이너가 이제 기본적으로 호스트의 모든 CPU 코어를 사용합니다.
- 대시보드 UI의 프로세스 간 보안을 개선했습니다.

#### Mac

- macOS 버전이 12.5보다 낮은 Apple Silicon Mac에서 발생하던 커널 패닉을 수정했습니다. [docker/for-mac#6975](https://github.com/docker/for-mac/issues/6975) 문제를 수정했습니다.
- `filesharingDirectories`에 잘못된 디렉터리가 포함된 경우 Docker Desktop이 시작되지 않던 버그를 수정했습니다. [docker/for-mac#6980](https://github.com/docker/for-mac/issues/6980) 문제를 수정했습니다.
- 설치 프로그램이 root 소유의 디렉터리를 생성하던 버그를 수정했습니다. [docker/for-mac#6984](https://github.com/docker/for-mac/issues/6984) 문제를 수정했습니다.
- `/Library/LaunchDaemons`가 없을 때 설치 프로그램이 Docker 소켓 설정에 실패하던 버그를 수정했습니다. [docker/for-mac#6967](https://github.com/docker/for-mac/issues/6967) 문제를 수정했습니다.
- macOS에서 권한이 필요한 포트를 localhost가 아닌 IP에 바인딩할 때 발생하던 권한 거부 오류를 수정했습니다. [docker/for-mac#697](https://github.com/docker/for-mac/issues/6977) 문제를 수정했습니다.
- 4.23에서 발생한 리소스 누수를 수정했습니다. [docker/for-mac#6953](https://github.com/docker/for-mac/issues/6953) 이슈와 관련이 있습니다.

#### Windows

- 서비스가 이미 실행 중인데도 "Docker Desktop service not running" 팝업이 나타나던 버그를 수정했습니다. [docker/for-win#13679](https://github.com/docker/for-win/issues/13679) 이슈를 참고하세요.
- Windows 호스트에서 Docker Desktop이 시작되지 않던 버그를 수정했습니다. [docker/for-win#13662](https://github.com/docker/for-win/issues/13662) 문제를 수정했습니다.
- 실행 중인 컨테이너가 없을 때 WSL의 커널 메모리를 줄이는 작업을 건너뛰도록 Docker Desktop Resource Saver 기능을 수정했습니다. 이 작업이 일부 경우에 타임아웃을 일으켰기 때문입니다. 대신 .wslconfig 파일을 통해 WSL에서 직접 "autoMemoryReclaim"을 활성화하는 것을 권장합니다(WSL 1.3.10부터 사용 가능).

### 알려진 문제

#### Mac

- 포트 53으로 컨테이너를 생성하면 주소 `already in use` 오류와 함께 실패합니다. 해결 방법으로 `~/Library/Group Containers/group.com.docker/settings.json`에 있는 `settings.json` 파일에 `"kernelForUDP": false`를 추가하여 네트워크 가속을 비활성화하세요.

## 4.23.0

*2023-09-11*

### 업그레이드

- [Compose v2.21.0](https://github.com/docker/compose/releases/tag/v2.21.0)
- [Docker Engine v24.0.6](../engine/release-notes/24.0.md#2406)
- [Docker Scout CLI v0.24.1](https://github.com/docker/scout-cli/releases/tag/v0.24.1).
- [Wasm](features/wasm.md) 런타임:

    - wasmtime, wasmedge 리비전 `d0a1a1cd`.
    - slight 및 spin wasm `v0.9.0`.

### 새 기능

- 새로운 Wasm 런타임인 wws와 lunatic 지원을 추가했습니다.
- [`docker init`](../reference/cli/docker/init.md)이 이제 ASP.NET을 지원합니다.
- macOS에서 노출된 포트의 성능을 높였습니다(예: `docker run -p` 사용 시).

### 제거됨

- 더 이상 업데이트를 받지 않는 Compose V1을 Docker Desktop에서 제거했습니다. Compose V2가 이를 대체했으며 이제 현재의 모든 Docker Desktop 버전에 통합되어 있습니다.

### 버그 수정과 개선

#### 모든 플랫폼

- 이제 [Docker Scout](../scout/index.md)로 다음 작업을 할 수 있습니다.

    - `docker scout cache`로 임시 파일과 캐시된 파일을 관리합니다.
    - `docker scout environment`로 환경을 관리합니다.
    - `docker scout config`로 기본 조직을 구성합니다.
    - `docker scout cves --format only-packages`로 이미지의 패키지와 해당 취약점을 나열합니다.
    - `docker scout enroll`로 조직을 Docker Scout에 등록합니다.
    - `docker scout cves --type fs`로 로컬 파일 시스템을 중지, 분석, 비교합니다.

- Docker Desktop이 Resource Saver 모드일 때 `docker stats`가 멈추던 버그를 수정했습니다.
- Docker Desktop Dashboard의 **Settings**에서 실험적 기능을 꺼도 Resource Saver 모드가 완전히 꺼지지 않던 버그를 수정했습니다.
- **Containers list**의 작업 버튼이 잘려 보이던 버그를 수정했습니다.
- containerd 이미지 스토어:

    - 일부 이미지와 상호 작용할 때 발생하던 `failed to read config content` 오류를 수정했습니다.
    - 레거시 클래식 빌더(`DOCKER_BUILDKIT=0`)를 사용할 때 `FROM scratch` 명령이 있는 Dockerfile을 빌드하지 못하던 문제를 수정했습니다.
    - 레거시 클래식 빌더(`DOCKER_BUILDKIT=0`)로 이미지를 빌드할 때 발생하던 `mismatched image rootfs errors`를 수정했습니다.
    - `ONBUILD` 및 `MAINTAINER` Dockerfile 명령을 수정했습니다.
    - 상태 확인(healthcheck)을 수정했습니다.

#### Mac

- 이제 macOS 12.5 이상의 모든 사용자에게 VirtioFS가 기본적으로 켜져 있습니다. **Settings**의 **General** 탭에서 이를 되돌릴 수 있습니다.
- 단일 스트림 TCP 처리량을 개선했습니다.
- Docker 바이너리 실행에 문제를 일으킬 수 있는 시스템 변경이 있으면 알려 주는 macOS용 상태 확인을 복원했습니다.

#### Linux

- Docker Desktop 앱을 두 번 열면 GUI가 종료되던 버그를 수정했습니다. [docker/desktop-linux#148](https://github.com/docker/desktop-linux/issues/148) 이슈를 참고하세요.

#### Windows

- 관리자가 아닌 사용자가 Windows 컨테이너로 전환하거나, WSL을 비활성화하고 Hyper-V 엔진으로 전환한 뒤 자격 증명을 입력하라는 메시지를 받던 버그를 수정했습니다.
    이 문제는 OS를 다시 시작한 뒤 또는 Docker Desktop의 콜드 스타트 시 발생했습니다.

### 보안

#### 모든 플랫폼

- 디버그 셸을 통해 Enhanced Container Isolation을 우회할 수 있는 [CVE-2023-5165](https://www.cve.org/cverecord?id=CVE-2023-5165)를 수정했습니다. 영향을 받는 기능은 Docker Business 고객만 사용할 수 있으며, 사용자에게 로컬 root 또는 관리자 권한이 부여되지 않은 환경을 전제로 합니다.
- 조작된 확장 아이콘 URL을 통해 액세스 토큰을 탈취할 수 있는 [CVE-2023-5166](https://www.cve.org/cverecord?id=CVE-2023-5166)을 수정했습니다.

### 알려진 문제

- macOS의 Docker Desktop에서 권한이 필요한 포트를 바인딩할 수 없습니다. 해결 방법으로 모든 인터페이스(`0.0.0.0` 사용)에 포트를 노출하거나 localhost(`127.0.0.1` 사용)를 사용할 수 있습니다.

## 4.22.1

*2023-08-24*

### 버그 수정과 개선

#### 모든 플랫폼

- Docker Desktop 시작과 Resource Saver 모드에 영향을 주던 여러 문제를 완화했습니다. [docker/for-mac#6933](https://github.com/docker/for-mac/issues/6933)

#### Windows

- Windows의 `Clean / Purge data` 문제 해결 옵션을 수정했습니다. [docker/for-win#13630](https://github.com/docker/for-win/issues/13630)

## 4.22.0

*2023-08-03*

### 업그레이드

- [Buildx v0.11.2](https://github.com/docker/buildx/releases/tag/v0.11.2)
- [Compose v2.20.2](https://github.com/docker/compose/releases/tag/v2.20.2)
- [Docker Engine v24.0.5](../engine/release-notes/24.0.md#2405)

!!! note "Note"

    이 릴리스에서는 번들로 제공되는 Docker Compose 및 Buildx 바이너리가 다른 버전 문자열을 표시합니다. 이는 하위 호환성 문제를 일으키지 않고 새로운 기능을 테스트하려는 노력과 관련이 있습니다.

    예를 들어 `docker buildx version`은 `buildx v0.11.2-desktop.1`을 출력합니다.

### 새 기능

- [리소스 사용량](use-desktop/container.md) 기능이 실험적 단계에서 GA로 전환되었습니다.
- 이제 [`include`](../compose/how-tos/multiple-compose-files/include.md)를 사용해 큰 Compose 프로젝트를 여러 하위 프로젝트로 나눌 수 있습니다.

### 버그 수정과 개선

#### 모든 플랫폼

- 이제 [Settings Management](enterprise/hardened-desktop/settings-management/index.md)에서 조직의 Docker Extensions를 끌 수 있습니다.
- 시스템이 일시 중지된 상태에서 UI로 Kubernetes를 켜면 실패하던 버그를 수정했습니다.
- 시스템이 일시 중지된 상태에서 UI로 Wasm을 켜면 실패하던 버그를 수정했습니다.
- 이제 [컨테이너를 검사](use-desktop/container.md)할 때 바인드 마운트가 표시됩니다.
- 이제 containerd 이미지 스토어가 활성화된 경우 Wasm 런타임을 다운로드할 수 있습니다.
- 이제 [Quick Search](use-desktop/index.md#quick-search)로 다음 작업을 할 수 있습니다.

    - 로컬 시스템에 있는 모든 컨테이너나 Compose 앱을 찾습니다. 또한 환경 변수에 접근하고 컨테이너 시작, 중지, 삭제 같은 필수 작업을 수행할 수 있습니다.
    - 공개 Docker Hub 이미지, 로컬 이미지 또는 원격 저장소의 이미지를 찾습니다.
    - 특정 확장에 대해 자세히 알아보고 설치합니다.
    - 볼륨을 탐색하고 연결된 컨테이너에 대한 정보를 얻습니다.
    - Docker 문서를 검색하고 접근합니다.

#### Mac

- Docker Desktop이 시작되지 않던 버그를 수정했습니다. [docker/for-mac#6890](https://github.com/docker/for-mac/issues/6890)
- 이제 Mac에서 Resource Saver를 사용할 수 있습니다. 실행 중인 컨테이너가 없을 때 Docker Desktop의 시스템 리소스 사용을 최적화합니다. 이 기능에 접근하려면 설정에서 [실험적 기능에 대한 접근을 켰는지](settings-and-maintenance/settings.md) 확인하세요.

#### Windows

- vpnkit이 실행되지 않는 것이 정상인 경우에 자가 진단 도구가 거짓 양성 실패를 표시하던 버그를 수정했습니다. [docker/for-win#13479](https://github.com/docker/for-win/issues/13479) 문제를 수정했습니다.
- 검색창의 잘못된 정규 표현식이 오류를 일으키던 버그를 수정했습니다. [docker/for-win#13592](https://github.com/docker/for-win/issues/13592) 문제를 수정했습니다.
- 이제 Windows Hyper-V에서 Resource Saver를 사용할 수 있습니다. 실행 중인 컨테이너가 없을 때 Docker Desktop의 시스템 리소스 사용을 최적화합니다. 이 기능에 접근하려면 설정에서 [실험적 기능에 대한 접근을 켰는지](settings-and-maintenance/settings.md) 확인하세요.

## 4.21.1

*2023-07-03*

#### 모든 플랫폼

- SSH를 사용하는 Docker 컨텍스트의 연결 누수를 수정했습니다([docker/for-mac#6834](https://github.com/docker/for-mac/issues/6834) 및 [docker/for-win#13564](https://github.com/docker/for-win/issues/13564)).

#### Mac

- 추가 조사와 특정 환경에 대한 대응을 위해 구성 상태 확인을 제거했습니다.

## 4.21.0

*2023-06-29*

### 새 기능

- 새로운 Wasm 런타임인 slight, spin, wasmtime 지원을 추가했습니다. containerd 이미지 스토어가 활성화된 경우 필요할 때 Wasm 런타임을 다운로드할 수 있습니다.
- Docker init에 Rust 서버 지원을 추가했습니다.
- 빌드를 검사하고 빌더를 관리할 수 있는 [**Builds** 보기](use-desktop/builds.md)의 베타 릴리스입니다. **Settings**의 **Features in Development** 탭에서 찾을 수 있습니다.

### 업그레이드

- [Buildx v0.11.0](https://github.com/docker/buildx/releases/tag/v0.11.0)
- [Compose v2.19.0](https://github.com/docker/compose/releases/tag/v2.19.0)
- [Kubernetes v1.27.2](https://github.com/kubernetes/kubernetes/releases/tag/v1.27.2)
- [cri-tools v1.27.0](https://github.com/kubernetes-sigs/cri-tools/releases/tag/v1.27.0)
- [cri-dockerd v0.3.2](https://github.com/Mirantis/cri-dockerd/releases/tag/v0.3.2)
- [coredns v1.10.1](https://github.com/coredns/coredns/releases/tag/v1.10.1)
- [cni v1.2.0](https://github.com/containernetworking/plugins/releases/tag/v1.2.0)
- [etcd v3.5.7](https://github.com/etcd-io/etcd/releases/tag/v3.5.7)

### 버그 수정과 개선

#### 모든 플랫폼

- Docker Desktop이 이제 사용하지 않을 때 Docker Engine을 자동으로 일시 중지하고 필요할 때 다시 깨웁니다.
- VirtioFS가 이제 macOS 12.5 이상에 새로 설치하는 Docker Desktop의 기본 파일 공유 구현입니다.
- OpenTelemetry를 사용한 제품 사용량 보고를 개선했습니다(실험적).
- Docker 소켓 권한을 수정했습니다. [docker/for-win#13447](https://github.com/docker/for-win/issues/13447) 및 [docker/for-mac#6823](https://github.com/docker/for-mac/issues/6823) 문제를 수정했습니다.
- 일시 중지된 상태에서 애플리케이션을 종료하면 Docker Desktop이 멈추던 문제를 수정했습니다.
- **Container** 보기의 **Logs** 및 **Terminal** 탭 콘텐츠가 고정 도구 모음에 가려지던 버그를 수정했습니다. [docker/for-mac#6814](https://github.com/docker/for-mac/issues/6814)
- 컨테이너 실행 대화 상자에서 입력 레이블이 입력 값과 겹치던 버그를 수정했습니다. [docker/for-win#13304](https://github.com/docker/for-win/issues/13304) 문제를 수정했습니다.
- 사용자가 Docker Extension 메뉴를 선택할 수 없던 버그를 수정했습니다. [docker/for-mac#6840](https://github.com/docker/for-mac/issues/6840) 및 [docker/for-mac#6855](https://github.com/docker/for-mac/issues/6855) 문제를 수정했습니다.

#### Mac

- Docker 바이너리 실행에 문제를 일으킬 수 있는 시스템 변경이 있으면 사용자에게 알려 주는 macOS용 상태 확인을 추가했습니다.

#### Windows

- WSL 2에서 Desktop을 일시 중지하고 강제 종료한 뒤 다시 시작하면, 먼저 `wsl --shutdown`으로 WSL을 종료하지 않는 한 시작이 멈추던 버그를 수정했습니다.
- wsl.exe가 PATH에 없는 경우의 WSL 엔진을 수정했습니다. [docker/for-win#13547](https://github.com/docker/for-win/issues/13547)
- Docker Desktop 배포판 중 하나의 드라이브가 없는 경우를 감지하는 WSL 엔진의 기능을 수정했습니다. [docker/for-win#13554](https://github.com/docker/for-win/issues/13554)
- WSL 통합이 느리거나 응답하지 않아도 더 이상 Docker Desktop의 시작을 막지 않습니다. [docker/for-win#13549](https://github.com/docker/for-win/issues/13549) 문제를 수정했습니다.
- Docker Desktop이 시작 시 비정상 종료되던 버그를 수정했습니다. [docker/for-win#6890](https://github.com/docker/for-mac/issues/6890)
- 다음 설치 프로그램 플래그를 추가했습니다.

    - `--hyper-v-default-data-root`는 Hyper-V VM 디스크의 기본 위치를 지정합니다.
    - `--windows-containers-default-data-root`는 Windows 컨테이너의 기본 데이터 루트를 지정합니다.
    - `--wsl-default-data-root`는 WSL 배포판 디스크의 기본 위치를 지정합니다.

## 4.20.1

*2023-06-05*

### 버그 수정과 개선

#### 모든 플랫폼

- containerd 이미지 스토어: 증명이 포함된 이미지를 로드할 때 `docker load`가 실패하던 버그를 수정했습니다.
- containerd 이미지 스토어: 빌드 중 기본 이미지 내보내기 도구를 수정했습니다.

#### Windows

- 비서구권 로캘의 호스트에서 WSL 버전을 파싱하기 어렵게 하던 버그를 수정했습니다. [docker/for-win#13518](https://github.com/docker/for-win/issues/13518) 및 [docker/for-win#13524](https://github.com/docker/for-win/issues/13524) 문제를 수정했습니다.

## 4.20.0

*2023-05-30*

### 업그레이드

- [Buildx v0.10.5](https://github.com/docker/buildx/releases/tag/v0.10.5)
- [Compose v2.18.1](https://github.com/docker/compose/releases/tag/v2.18.1)
- [Docker Engine v24.0.2](../engine/release-notes/24.0.md#2402)
- [Containerd v1.6.21](https://github.com/containerd/containerd/releases/tag/v1.6.21)
- [runc v1.1.7](https://github.com/opencontainers/runc/releases/tag/v1.1.5)

### 버그 수정과 개선

#### 모든 플랫폼

- [Docker Scout CLI](../scout/index.md#docker-scout-cli)가 이제 이미지가 인수로 제공되지 않으면 가장 최근에 빌드된 이미지를 찾습니다.
- [Docker Scout CLI](../scout/index.md#docker-scout-cli) `compare` 명령을 개선했습니다.
- [2023년 11월 Docker Compose ECS/ACS 통합 종료](../retired.md)에 대한 경고를 추가했습니다. `COMPOSE_CLOUD_EOL_SILENT=1`로 표시하지 않을 수 있습니다.
- HTTP 1.0 클라이언트가 HTTP 1.1 응답을 받을 수 있던 HTTP 프록시 버그를 수정했습니다.
- WSL-2에서 Docker Desktop의 Enhanced Container Isolation(ECI) 기능을 활성화했습니다. 이 기능은 Docker Business 구독으로 사용할 수 있습니다.
- Docker Desktop을 새로 설치한 뒤 이전에 숨긴 열이 **Containers** 표에 다시 표시되던 버그를 수정했습니다.

#### Mac

- 이제 컨테이너에서 파일을 삭제하면 디스크 공간을 더 빠르게 회수할 수 있습니다. [docker/for-mac#371](https://github.com/docker/for-mac/issues/371) 이슈와 관련이 있습니다.
- 컨테이너가 169.254.0.0/16 IP에 접근하지 못하던 버그를 수정했습니다. [docker/for-mac#6825](https://github.com/docker/for-mac/issues/6825) 문제를 수정했습니다.
- vpnkit이 실행되지 않는 것이 정상인 경우에도 `com.docker.diagnose check`가 vpnkit이 없다고 보고하던 버그를 수정했습니다. [docker/for-mac#6825](https://github.com/docker/for-mac/issues/6825) 이슈와 관련이 있습니다.

#### Windows

- WSL 데이터를 다른 디스크로 옮길 수 없던 버그를 수정했습니다. [docker/for-win#13269](https://github.com/docker/for-win/issues/13269) 문제를 수정했습니다.
- Docker Desktop이 종료될 때 WSL 배포판(docker-desktop 및 docker-desktop-data)을 중지하지 않아 호스트 메모리를 불필요하게 소비하던 버그를 수정했습니다.
- Windows 컨테이너를 실행할 때 Windows Docker 데몬이 Docker Desktop의 내부 프록시를 사용할 수 있게 하는 새 설정을 추가했습니다. [Windows 프록시 설정](settings-and-maintenance/settings.md#proxies)을 참고하세요.

#### Linux

- Docker Compose V1/V2 호환성 설정 문제를 수정했습니다.

## 4.19.0

*2023-04-27*

### 새 기능

- Docker Engine과 CLI를 [Moby 23.0](https://github.com/moby/moby/releases/tag/v23.0.0)으로 업데이트했습니다.
- **Learning Center**가 이제 제품 내 둘러보기를 지원합니다.
- Docker init(베타)이 이제 Node.js와 Python을 지원합니다.
- macOS에서 VM과 호스트 간 네트워킹이 더 빨라졌습니다.
- 이제 원격 이미지를 풀하지 않고도 Docker Desktop에서 검사하고 분석할 수 있습니다.
- **Artifactory images** 보기의 사용성과 성능을 개선했습니다.

### 제거됨

- `docker scan` 명령을 제거했습니다. 이미지의 취약점을 계속 파악하고 그 밖의 많은 기능을 사용하려면 새로운 `docker scout` 명령을 사용하세요. `docker scout --help`를 실행하거나 [문서를 읽고 자세히 알아보세요](../reference/cli/docker/scout/index.md).

### 업그레이드

- [Docker Engine v23.0.5](../engine/release-notes/23.0.md#2305)
- [Compose 2.17.3](https://github.com/docker/compose/releases/tag/v2.17.3)
- [Containerd v1.6.20](https://github.com/containerd/containerd/releases/tag/v1.6.20)
- [Kubernetes v1.25.9](https://github.com/kubernetes/kubernetes/releases/tag/v1.25.9)
- [runc v1.1.5](https://github.com/opencontainers/runc/releases/tag/v1.1.5)
- [Go v1.20.3](https://github.com/golang/go/releases/tag/go1.20.3)

### 버그 수정과 개선

#### 모든 플랫폼

- 두 이미지를 비교하는 `docker scout compare` 명령을 개선했으며, 이제 `docker scout diff`라는 별칭으로도 사용할 수 있습니다.
- `docker-compose` 작업이 실패할 때 표시되는 대시보드 오류에 더 많은 세부 정보를 추가했습니다([docker/for-win#13378](https://github.com/docker/for-win/issues/13378)).
- 설치 중 HTTP 프록시 구성을 설정하는 기능을 추가했습니다. [Mac](setup/install/mac-install.md#install-from-the-command-line)과 [Windows](setup/install/windows-install.md#install-from-the-command-line)에서 CLI로 설치하는 경우 `--proxy-http-mode`, `--overrider-proxy-http`, `--override-proxy-https`, `--override-proxy-exclude` 설치 프로그램 플래그로 설정하거나, `install-settings.json` 파일에 값을 설정할 수 있습니다.
- Docker Desktop이 이제 애플리케이션 시작 시 .docker/config.json의 `credsStore` 키를 재정의하지 않습니다. 사용자 지정 자격 증명 도우미를 사용하는 경우 CLI의 `docker login`과 `docker logout`은 UI의 Docker 로그인 여부에 영향을 주지 않습니다. UI는 다단계 인증을 지원하므로 일반적으로 UI를 통해 Docker에 로그인하는 것이 좋습니다.
- Docker Desktop에서 곧 Compose V1이 제거된다는 경고를 추가했습니다. `COMPOSE_V1_EOL_SILENT=1`로 표시하지 않을 수 있습니다.
- Compose 구성에서 YAML의 불리언 필드는 `true` 또는 `false`여야 합니다. "on"이나 "no" 같은 사용 중단된 YAML 1.1 값은 이제 경고를 생성합니다.
- 행이 사용 가능한 공간을 더 많이 쓸 수 있도록 이미지 표의 UI를 개선했습니다.
- 포트 포워딩의 여러 버그를 수정했습니다.
- Server Name Indication 레코드가 없는 HTTP 요청이 오류와 함께 거부되던 HTTP 프록시 버그를 수정했습니다.

#### Windows

- Windows에서 etc/hosts를 전체 패치하는 방식으로 되돌렸습니다(`host.docker.internal`과 `gateway.docker.internal`을 다시 포함). WSL의 경우 이 동작은 **General** 탭의 새 설정으로 제어됩니다. [docker/for-win#13388](https://github.com/docker/for-win/issues/13388) 및 [docker/for-win#13398](https://github.com/docker/for-win/issues/13398) 문제를 수정했습니다.
- Docker Desktop을 업데이트할 때 바탕 화면에 불필요한 `courgette.log` 파일이 나타나던 문제를 수정했습니다. [docker/for-win#12468](https://github.com/docker/for-win/issues/12468) 문제를 수정했습니다.
- "확대" 단축키(ctrl+=)를 수정했습니다. [docker/for-win#13392](https://github.com/docker/for-win/issues/13392) 문제를 수정했습니다.
- 컨테이너 유형을 두 번째로 전환한 뒤 트레이 메뉴가 올바르게 업데이트되지 않던 버그를 수정했습니다. [docker/for-win#13379](https://github.com/docker/for-win/issues/13379) 문제를 수정했습니다.

#### Mac

- macOS Ventura 이상에서 Virtualization framework를 사용할 때 VM 네트워킹의 성능을 높였습니다. Mac용 Docker Desktop은 이제 VPNKit 대신 gVisor를 사용합니다. VPNKit을 계속 사용하려면 `~/Library/Group Containers/group.com.docker/settings.json`에 있는 `settings.json` 파일에 `"networkType":"vpnkit"`을 추가하세요.
- 제거 시 오류 창이 표시되던 버그를 수정했습니다.
- `deprecatedCgroupv1` 설정이 무시되던 버그를 수정했습니다. [docker/for-mac#6801](https://github.com/docker/for-mac/issues/6801) 문제를 수정했습니다.
- `docker pull`이 `EOF`를 반환하던 경우를 수정했습니다.

#### Linux

- 24시간 후 VM 네트워킹이 비정상 종료되던 버그를 수정했습니다. [docker/desktop-linux#131](https://github.com/docker/desktop-linux/issues/131) 문제를 수정했습니다.

### 보안

#### 모든 플랫폼

- 사용자가 Docker CLI 구성 파일에서 `credsStore` 키를 삭제해 `registry.json` 로그인 강제를 피함으로써 조직이 구성한 Image Access Management(IAM) 제한을 우회할 수 있던 보안 문제를 수정했습니다. Docker Business 고객에게만 영향을 줍니다.
- [CVE-2023-24532](https://github.com/advisories/GHSA-x2w5-7wp4-5qff)를 수정했습니다.
- [CVE-2023-25809](https://github.com/advisories/GHSA-m8cg-xc2p-r3fc)를 수정했습니다.
- [CVE-2023-27561](https://github.com/advisories/GHSA-vpvm-3wq2-2wvm)을 수정했습니다.
- [CVE-2023-28642](https://github.com/advisories/GHSA-g2j6-57v7-gm8c)를 수정했습니다.
- [CVE-2023-28840](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2023-28840)을 수정했습니다.
- [CVE-2023-28841](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2023-28841)을 수정했습니다.
- [CVE-2023-28842](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2023-28842)를 수정했습니다.

## 4.18.0

*2023-04-03*

### 새 기능

- [로드맵](https://github.com/docker/roadmap/issues/453)에 따라 `docker init`의 첫 베타를 릴리스했습니다.
- 사용자가 Docker를 시작하는 데 도움이 되는 새로운 **Learning Center** 탭을 추가했습니다.
- 코드를 편집하고 저장하면 실행 중인 Compose 서비스를 자동으로 업데이트하는 실험적 파일 감시(file-watch) 명령을 Docker Compose에 추가했습니다.

### 업그레이드

- [Buildx v0.10.4](https://github.com/docker/buildx/releases/tag/v0.10.4)
- [Compose 2.17.2](https://github.com/docker/compose/releases/tag/v2.17.2)
- [Containerd v1.6.18](https://github.com/containerd/containerd/releases/tag/v1.6.18). [CVE-2023-25153](https://github.com/advisories/GHSA-259w-8hf6-59c2) 및 [CVE-2023-25173](https://github.com/advisories/GHSA-hmfx-3pcx-653p)에 대한 수정 사항을 포함합니다.
- [Docker Engine v20.10.24](../engine/release-notes/20.10.md#201024). [CVE-2023-28841](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2023-28841), [CVE-2023-28840](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2023-28840) 및 [CVE-2023-28842](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2023-28842)에 대한 수정 사항을 포함합니다.

### 버그 수정과 개선

#### 모든 플랫폼

- [Docker Scout CLI](../scout/index.md#docker-scout-cli)가 이제 두 이미지를 비교하고 패키지와 취약점의 차이를 표시할 수 있습니다. 이 명령은 [얼리 액세스(Early Access)](../release-lifecycle.md) 단계이며 향후 변경될 수 있습니다.
- [Docker Scout CLI](../scout/index.md#docker-scout-cli)가 이제 `docker scout recommendations`로 기본 이미지 업데이트와 조치 권장 사항을 표시합니다. 또한 `docker scout quickview` 명령으로 이미지의 간략한 개요를 표시합니다.
- 이제 **Global Search**뿐만 아니라 Marketplace에서 직접 확장을 검색할 수 있습니다.
- `docker buildx` 컨테이너 빌더가 24시간 후 네트워크에 접근할 수 없게 되던 버그를 수정했습니다.
- 사용자에게 Docker Desktop에 대한 피드백을 요청하는 빈도를 줄였습니다.
- 최소 VM 스왑 크기를 제거했습니다.
- HTTP 프록시 제외 목록에서 하위 도메인 일치, CIDR 일치, `.` 및 `_.` 지원을 추가했습니다.
- Server Name Indication 필드가 설정되지 않은 경우의 투명 TLS 프록시 버그를 수정했습니다.
- Docker Desktop 엔진 상태 메시지의 문법 오류를 수정했습니다.

### Windows

- `docker run --gpus=all`이 멈추던 버그를 수정했습니다. [docker/for-win#13324](https://github.com/docker/for-win/issues/13324) 문제를 수정했습니다.
- Registry Access Management 정책 업데이트가 다운로드되지 않던 버그를 수정했습니다.
- Docker Desktop이 이제 `C:`에 BitLocker가 활성화된 경우에도 Windows 컨테이너가 작동하도록 허용합니다.
- WSL 백엔드를 사용하는 Docker Desktop은 더 이상 권한이 필요한 `com.docker.service` 서비스를 계속 실행할 필요가 없습니다. 자세한 내용은 [Windows의 권한 요구 사항](setup/install/windows-permission-requirements.md)을 참고하세요.

### Mac

- VirtioFS 사용자의 경우 호스트에 저장된 속성이 캐시되지 않던 성능 문제를 수정했습니다.
- Mac용 Docker Desktop을 처음 실행하면 권한 있는 접근이 필요한 구성을 확인하거나 조정할 수 있는 설치 창이 사용자에게 표시됩니다. 자세한 내용은 [Mac의 권한 요구 사항](setup/install/mac-permission-requirements.md)을 참고하세요.
- 권한 있는 접근이 필요한 설정을 사용자가 조정할 수 있는 **Advanced** 탭을 **Settings**에 추가했습니다.

### Linux

- 24시간 후 VM 네트워킹이 비정상 종료되던 버그를 수정했습니다. [docker/for-linux#131](https://github.com/docker/desktop-linux/issues/131)

### 보안

#### 모든 플랫폼

- Artifactory Integration의 보안 문제로 인해 HTTPS 확인에 실패하면 일반 HTTP로 레지스트리 자격 증명을 전송하는 방식으로 대체되던 [CVE-2023-1802](https://www.cve.org/cverecord?id=CVE-2023-1802)를 수정했습니다. `Access experimental features`를 활성화한 사용자만 영향을 받습니다. [docker/for-win#13344](https://github.com/docker/for-win/issues/13344) 문제를 수정했습니다.

#### Mac

- `DYLD_INSERT_LIBRARIES` 환경 변수를 통해 임의의 동적 라이브러리를 Docker Desktop과 함께 로드할 수 있게 하는 `com.apple.security.cs.allow-dyld-environment-variables` 및 `com.apple.security.cs.disable-library-validation` 권한(entitlement)을 제거했습니다.

### 알려진 문제

- Mac에서 **Troubleshoot** 페이지로 Docker Desktop을 제거하면 예기치 않은 치명적 오류 팝업이 나타날 수 있습니다.

## 4.17.1

*2023-03-20*

### 버그 수정과 개선

#### Windows

- Docker Desktop이 이제 C:에 BitLocker가 활성화된 경우에도 Windows 컨테이너가 작동하도록 허용합니다.
- `docker buildx` 컨테이너 빌더가 24시간 후 네트워크에 접근할 수 없게 되던 버그를 수정했습니다.
- Registry Access Management 정책 업데이트가 다운로드되지 않던 버그를 수정했습니다.
- WSL 2에서 발생하는 실패의 특성을 더 잘 파악할 수 있도록 디버그 정보를 개선했습니다.

### 알려진 문제

- WSL 2 백엔드를 사용하는 Windows에서 `--gpus`로 컨테이너를 실행하면 작동하지 않습니다. 이 문제는 향후 릴리스에서 수정될 예정입니다. [docker/for-win/13324](https://github.com/docker/for-win/issues/13324) 이슈를 참고하세요.

## 4.17.0

*2023-02-27*

### 새 기능

- Docker Desktop이 이제 Docker Scout와 함께 제공됩니다. Docker Hub와 Artifactory 저장소의 이미지를 풀하고 분석을 확인하며, 기본 이미지 업데이트와 권장 태그 및 다이제스트를 받고, 취약점 정보로 이미지를 필터링할 수 있습니다. 자세한 내용은 [Docker Scout](../scout/index.md)를 참고하세요.
- `docker scan`이 `docker scout`로 대체되었습니다. 자세한 내용은 [Docker Scout CLI](../scout/index.md#docker-scout-cli)를 참고하세요.
- 이제 Extensions Marketplace에서 자율적으로 게시된 확장을 찾을 수 있습니다. 자체 게시 확장에 대한 자세한 내용은 [Marketplace 확장](../extensions/marketplace.md)을 참고하세요.
- **Container File Explorer**를 실험적 기능으로 사용할 수 있습니다. GUI에서 바로 컨테이너 안의 파일 시스템을 디버깅하세요.
- 이제 **Global Search**에서 볼륨을 검색할 수 있습니다.

### 업그레이드

- [Containerd v1.6.18](https://github.com/containerd/containerd/releases/tag/v1.6.18). [CVE-2023-25153](https://github.com/advisories/GHSA-259w-8hf6-59c2) 및 [CVE-2023-25173](https://github.com/advisories/GHSA-hmfx-3pcx-653p)에 대한 수정 사항을 포함합니다.
- [Docker Engine v20.10.23](../engine/release-notes/20.10.md#201023).
- [Go 1.19.5](https://github.com/golang/go/releases/tag/go1.19.5)

### 버그 수정과 개선

#### 모든 플랫폼

- 진단 정보 수집이 하위 프로세스의 종료를 기다리며 멈출 수 있던 버그를 수정했습니다.
- 투명 HTTP 프록시가 요청을 지나치게 변형하지 않도록 했습니다. Tailscale 확장 로그인 문제를 수정했습니다. [tailscale/docker-extension#49](https://github.com/tailscale/docker-extension/issues/49) 이슈를 참고하세요.
- Server Name Indication 필드가 설정되지 않은 경우의 투명 TLS 프록시 버그를 수정했습니다.
- HTTP 프록시 제외 목록에서 하위 도메인 일치, CIDR 일치, `.` 및 `*.` 지원을 추가했습니다.
- 진단 정보를 업로드할 때 HTTP 프록시 설정이 적용되도록 했습니다.
- 자격 증명 도우미에서 자격 증명을 가져올 때 발생하던 치명적 오류를 수정했습니다.
- 동시 로깅과 관련된 치명적 오류를 수정했습니다.
- Marketplace의 확장 작업 UI를 개선했습니다.
- Extensions Marketplace에 새 필터를 추가했습니다. 이제 카테고리와 검토 상태로 확장을 필터링할 수 있습니다.
- 악성 확장을 Docker에 신고하는 방법을 추가했습니다.
- 초기 설정의 안정성과 보안 수정 사항이 포함된 v0.2.2로 Dev Environments를 업데이트했습니다.
- 신규 사용자만을 위한 환영(whalecome) 설문 조사를 추가했습니다.
- 문제 해결 페이지의 확인 대화 상자가 이제 다른 유사한 대화 상자와 일관된 스타일을 사용합니다.
- Kubernetes 클러스터가 시작되기 전에 재설정하면 발생하던 치명적 오류를 수정했습니다.
- containerd 통합에 `docker import`를 구현했습니다.
- containerd 통합에서 기존 태그로 이미지에 태그를 지정할 때의 문제를 수정했습니다.
- containerd 통합에 이미지의 dangling 필터를 구현했습니다.
- containerd 통합에서 이미지가 더 이상 존재하지 않는 컨테이너가 있으면 `docker ps`가 실패하던 문제를 수정했습니다.

#### Mac

- 권한 있는 도우미 도구 `com.docker.vmnetd`가 설치되지 않은 시스템에서 Registry Access Management 정책을 다운로드하지 못하던 문제를 수정했습니다.
- `/Library/PrivilegedHelperTools`가 없으면 `com.docker.vmnetd`를 설치할 수 없던 버그를 수정했습니다.
- "system" 프록시가 "autoproxy" / "pac file" 구성을 처리하지 못하던 버그를 수정했습니다.
- 대소문자를 구분하는 파일 시스템에서 vmnetd 설치가 `Info.Plist`를 읽지 못하던 버그를 수정했습니다. 실제 파일 이름은 `Info.plist`입니다. [docker/for-mac#6677](https://github.com/docker/for-mac/issues/6677) 문제를 수정했습니다.
- 시작할 때마다 Docker 소켓 심볼릭 링크를 생성하라는 메시지가 표시되던 버그를 수정했습니다. [docker/for-mac#6634](https://github.com/docker/for-mac/issues/6634) 문제를 수정했습니다.
- **Start Docker Desktop when you log in** 설정이 작동하지 않던 버그를 수정했습니다. [docker/for-mac#6723](https://github.com/docker/for-mac/issues/6723) 문제를 수정했습니다.
- UDP 연결 추적과 `host.docker.internal`을 수정했습니다. [docker/for-mac#6699](https://github.com/docker/for-mac/issues/6699) 문제를 수정했습니다.
- `/usr/local/bin`에 있는 기존 바이너리를 존중하도록 kubectl 심볼릭 링크 로직을 개선했습니다. [docker/for-mac#6328](https://github.com/docker/for-mac/issues/6328) 문제를 수정했습니다.
- Rosetta를 사용하기로 선택했지만 아직 설치하지 않은 경우 Docker Desktop이 이제 자동으로 설치합니다.

### Windows

- 사용자 배포판에 `alpine-pkg-glibc`를 설치할 필요가 없도록 WSL 통합 도구를 `musl`에 정적으로 링크했습니다.
- WSL 2의 cgroupv2에서 실행하는 기능을 추가했습니다. `%USERPROFILE%\.wslconfig` 파일의 `[wsl2]` 섹션에 `kernelCommandLine = systemd.unified_cgroup_hierarchy=1 cgroup_no_v1=all`을 추가하면 활성화됩니다.
- WSL 2 모드에서 Docker Desktop이 "starting" 단계에서 멈추던 문제를 수정했습니다(4.16에서 발생).
- `%LOCALAPPDATA%`에 파일 시스템 압축 또는 암호화가 활성화된 경우 Docker Desktop이 WSL 2 백엔드를 시작하지 못하던 문제를 수정했습니다.
- 시작할 때 WSL 설치가 없거나 오래된 경우(WSL 버전 2 배포판을 실행할 수 없는 경우) Docker Desktop이 이를 보고하지 않던 문제를 수정했습니다.
- 대상 경로에 공백이 있으면 Visual Studio Code에서 열기가 실패하던 버그를 수정했습니다.
- `~/.docker/context` 손상과 "unexpected end of JSON input" 오류 메시지를 일으키던 버그를 수정했습니다. `~/.docker/context`를 제거하여 이 문제를 해결할 수도 있습니다.
- WSL 2에서 사용하는 자격 증명 도우미가 올바르게 서명되도록 했습니다. [docker/for-win#10247](https://github.com/docker/for-win/issues/10247) 이슈와 관련이 있습니다.
- WSL 통합 에이전트가 잘못 종료되던 문제를 수정했습니다. [docker/for-win#13202](https://github.com/docker/for-win/issues/13202) 이슈와 관련이 있습니다.
- 시작 시 컨텍스트가 손상되던 문제를 수정했습니다. [docker/for-win#13180](https://github.com/docker/for-win/issues/13180) 및 [docker/for-win#12561](https://github.com/docker/for-win/issues/12561) 문제를 수정했습니다.

### Linux

- Linux용 Docker Desktop에 Docker Buildx 플러그인을 추가했습니다.
- RPM 및 Arch Linux 배포판의 압축 알고리즘을 `xz`로 변경했습니다.
- Debian 패키지의 루트 디렉터리에 불필요한 파일이 남던 버그를 수정했습니다. [docker/for-linux#123](https://github.com/docker/desktop-linux/issues/123) 문제를 수정했습니다.

### 보안

#### 모든 플랫폼

- 공격자가 사용자를 속여 조작된 악성 `docker-desktop://` URL을 열게 함으로써 초기화 중 Dev Environments 컨테이너 안에서 임의의 명령을 실행할 수 있는 [CVE-2023-0628](https://www.cve.org/cverecord?id=CVE-2023-0628)을 수정했습니다.
- 권한이 없는 사용자가 `-H`(`--host`) CLI 플래그나 `DOCKER_HOST` 환경 변수를 통해 Docker 호스트를 `docker.raw.sock` 또는 Windows의 경우 `npipe:////.pipe/docker_engine_linux`로 설정하여 Enhanced Container Isolation(ECI) 제한을 우회하고, ECI가 제공하는 추가 강화 기능 없이 컨테이너를 실행할 수 있는 [CVE-2023-0629](https://www.cve.org/cverecord?id=CVE-2023-0629)를 수정했습니다. 이미 실행 중인 컨테이너나 일반적인 방식(Docker의 raw 소켓을 사용하지 않는 방식)으로 실행한 컨테이너에는 영향을 주지 않습니다.

## 4.16.3

*2023-01-30*

### 버그 수정과 개선

#### Windows

- `%LOCALAPPDATA%`에 파일 시스템 압축 또는 암호화가 활성화된 경우 Docker Desktop이 WSL 2 백엔드를 시작하지 못하던 문제를 수정했습니다. [docker/for-win#13184](https://github.com/docker/for-win/issues/13184) 문제를 수정했습니다.
- 시작할 때 WSL 설치가 없거나 오래된 경우 Docker Desktop이 이를 보고하지 않던 문제를 수정했습니다. [docker/for-win#13184](https://github.com/docker/for-win/issues/13184) 문제를 수정했습니다.

## 4.16.2

*2023-01-19*

### 버그 수정과 개선

#### 모든 플랫폼

- containerd 통합 기능이 활성화된 경우 `docker build` 및 `docker tag` 명령이 `image already exists` 오류를 일으키던 문제를 수정했습니다.
- amd64 시스템에서 대상 플랫폼이 linux/386인 컨테이너의 네트워킹이 작동하지 않던 Docker Desktop 4.16의 회귀를 수정했습니다. [docker/for-mac/6689](https://github.com/docker/for-mac/issues/6689) 문제를 수정했습니다.

#### Mac

- 대소문자를 구분하는 파일 시스템에서 `vmnetd`가 작동하지 않게 하던 `Info.plist`의 대소문자 표기를 수정했습니다. [docker/for-mac/6677](https://github.com/docker/for-mac/issues/6677) 문제를 수정했습니다.

#### Windows

- WSL2 모드에서 "starting" 단계에서 멈추던 Docker Desktop 4.16의 회귀를 수정했습니다. [docker/for-win/13165](https://github.com/docker/for-win/issues/13165) 문제를 수정했습니다.

## 4.16.1

*2023-01-13*

### 버그 수정과 개선

#### 모든 플랫폼

- 일부 이미지의 컨테이너 안에서 `sudo`가 보안 관련 오류와 함께 실패하던 문제를 수정했습니다. [docker/for-mac/6675](https://github.com/docker/for-mac/issues/6675) 및 [docker/for-win/13161](https://github.com/docker/for-win/issues/13161) 문제를 수정했습니다.

## 4.16.0

*2023-01-12*

### 새 기능

- Extensions가 베타에서 GA로 전환되었습니다.
- Quick Search가 실험적 단계에서 GA로 전환되었습니다.
- 이제 Quick Search에 Extensions가 포함됩니다.
- 큰 이미지 분석이 이제 최대 4배 빨라졌습니다.
- 새로운 로컬 이미지 보기가 실험적 단계에서 GA로 전환되었습니다.
- Apple Silicon에서 Intel 기반 이미지를 더 빠르게 에뮬레이션하기 위해 MacOS 13용 새 베타 기능인 Rosetta for Linux를 추가했습니다.

### 업그레이드

- [Compose v2.15.1](https://github.com/docker/compose/releases/tag/v2.15.1)
- [Containerd v1.6.14](https://github.com/containerd/containerd/releases/tag/v1.6.14)
- [Docker Engine v20.10.22](../engine/release-notes/20.10.md#201022)
- [Buildx v0.10.0](https://github.com/docker/buildx/releases/tag/v0.10.0)
- [Docker Scan v0.23.0](https://github.com/docker/scan-cli-plugin/releases/tag/v0.23.0)
- [Go 1.19.4](https://github.com/golang/go/releases/tag/go1.19.4)

### 버그 수정과 개선

#### 모든 플랫폼

- `containerd` 통합에서 `docker build --quiet`가 이미지 식별자를 출력하지 않던 문제를 수정했습니다.
- `containerd` 통합에서 이미지 검사 시 이미지 레이블이 표시되지 않던 문제를 수정했습니다.
- 색각 이상이 있는 사용자가 컨테이너 목록을 더 쉽게 훑어볼 수 있도록 실행 중인 컨테이너와 중지된 컨테이너 아이콘의 대비를 높였습니다.
- Docker Desktop을 다시 시작할 때까지 새 HTTP 프록시 자격 증명을 입력하라는 메시지가 반복해서 표시되던 버그를 수정했습니다.
- HTTP 프록시 구성을 확인하는 진단 명령 `com.docker.diagnose login`을 추가했습니다.
- Compose 스택에 대한 작업이 제대로 작동하지 않던 문제를 수정했습니다. [docker/for-mac#6566](https://github.com/docker/for-mac/issues/6566) 문제를 수정했습니다.
- Docker Desktop Dashboard가 시작 시 엔진이 실행되기도 전에 디스크 사용량 정보를 가져오려 하고 오류 배너를 표시하던 문제를 수정했습니다.
- 모든 실험적 기능 옆에 실험적 기능 접근을 해제하는 방법을 안내하는 정보 배너를 추가했습니다.
- Docker Desktop이 이제 HTTP 프록시를 통한 Kubernetes 이미지 다운로드를 지원합니다.
- 툴팁이 작업 버튼을 가리지 않도록 수정했습니다. [docker/for-mac#6516](https://github.com/docker/for-mac/issues/6516) 문제를 수정했습니다.
- **Container** 보기에 빈 "An error occurred" 컨테이너 목록이 표시되던 문제를 수정했습니다.

#### Mac

- macOS에서 Docker Desktop을 설치하거나 업데이트하기 위한 최소 OS 버전은 이제 macOS Big Sur(버전 11) 이상입니다.
- 파일 공유에 레거시 `osxfs` 구현을 사용하는 경우 Enhanced Container Isolation이 활성화되어 있으면 Docker 엔진이 시작되지 않던 문제를 수정했습니다.
- VirtioFS에서 생성된 파일에 실행 비트가 설정되던 문제를 수정했습니다. [docker/for-mac#6614](https://github.com/docker/for-mac/issues/6614) 문제를 수정했습니다.
- 명령줄에서 Docker Desktop을 제거하는 방법을 다시 추가했습니다. [docker/for-mac#6598](https://github.com/docker/for-mac/issues/6598) 문제를 수정했습니다.
- 하드코딩된 `/usr/bin/kill`을 수정했습니다. [docker/for-mac#6589](https://github.com/docker/for-mac/issues/6589) 문제를 수정했습니다.
- VirtioFS에서 공유된 매우 큰 파일(38GB 초과)이 (예를 들어 `truncate` 명령으로) 잘못된 크기로 잘리던 문제를 수정했습니다.
- Finder가 디스크 용량을 표시하는 방식과 일치하도록 **Settings**의 디스크 이미지 크기를 십진법(기수 10)으로 변경했습니다.
- 네트워크 부하가 걸릴 때 Docker가 비정상 종료되던 문제를 수정했습니다. [docker/for-mac#6530](https://github.com/docker/for-mac/issues/6530) 문제를 수정했습니다.
- 재부팅할 때마다 Docker가 `/var/run/docker.sock` 심볼릭 링크를 설치하라는 메시지를 표시하던 문제를 수정했습니다.
- `/var/run/docker.sock` 심볼릭 링크를 설치하는 로그인 항목이 서명되도록 했습니다.
- 공장 초기화 시 `$HOME/.docker`가 제거되던 버그를 수정했습니다.

### Windows

- `docker build`가 "load metadata for"를 출력하는 동안 멈추던 문제를 수정했습니다. [docker/for-win#10247](https://github.com/docker/for-win/issues/10247) 문제를 수정했습니다.
- diagnose.exe 출력의 오타를 수정했습니다. [docker/for-win#13107](https://github.com/docker/for-win/issues/13107) 문제를 수정했습니다.
- WSL 2의 cgroupv2에서 실행하는 기능을 추가했습니다. `%USERPROFILE%\.wslconfig` 파일의 `[wsl2]` 섹션에 `kernelCommandLine = systemd.unified_cgroup_hierarchy=1 cgroup_no_v1=all`을 추가하면 활성화됩니다.

### 알려진 문제

- 일부 이미지의 경우 컨테이너 안에서 `sudo`를 호출하면 보안 관련 오류와 함께 실패합니다. [docker/for-mac/6675](https://github.com/docker/for-mac/issues/6675) 및 [docker/for-win/13161](https://github.com/docker/for-win/issues/13161) 이슈를 참고하세요.

## 4.15.0

*2022-12-01*

### 새 기능

- 새로운 VirtioFS 파일 공유 기술을 활성화하는 옵션으로 macOS 사용자의 성능을 크게 개선했습니다. macOS 12.5 이상에서 사용할 수 있습니다.
- Mac용 Docker Desktop은 더 이상 설치 시나 첫 실행 시 권한 있는 도우미 프로세스 `com.docker.vmnetd`를 설치할 필요가 없습니다. 자세한 내용은 [Mac의 권한 요구 사항](setup/install/mac-permission-requirements.md)을 참고하세요.
- [WebAssembly 기능](features/wasm.md)을 추가했습니다. [containerd 통합](features/containerd.md)과 함께 사용하세요.
- 베타 설정과 실험적 설정의 차이와 접근 방법을 명확히 설명하도록 해당 설정의 설명을 개선했습니다.
- 이제 Mac 및 Linux용 Docker Desktop Dashboard의 바닥글에 VM의 사용 가능한 디스크 공간이 표시됩니다.
- 이제 사용 가능한 공간이 3GB 미만이면 바닥글에 디스크 공간 경고가 표시됩니다.
- ADA 접근성을 높이고 시각적 통일성을 갖추어 가면서 Docker Desktop의 인터페이스를 변경했습니다.
- 확장을 빌드하는 데 필요한 모든 리소스를 담은 **Build** 탭을 **Extensions** 안에 추가했습니다.
- `docker extension share` CLI 또는 확장의 **Manage** 탭에 있는 공유 버튼으로 확장을 더 쉽게 공유하는 기능을 추가했습니다.
- Marketplace의 확장에 이제 설치 수가 표시됩니다. 설치 수로 확장을 정렬할 수도 있습니다.
- Dev Environments에서 Git 저장소를 로컬 바인드 마운트에 클론할 수 있으므로 원하는 로컬 편집기나 IDE를 사용할 수 있습니다.
- 추가 Dev Environments 개선 사항: 사용자 지정 이름, 비공개 저장소 지원 강화, 포트 처리 개선.

### 업그레이드

- [Compose v2.13.0](https://github.com/docker/compose/releases/tag/v2.13.0)
- [Containerd v1.6.10](https://github.com/containerd/containerd/releases/tag/v1.6.10)
- [Docker Hub Tool v0.4.5](https://github.com/docker/hub-tool/releases/tag/v0.4.5)
- [Docker Scan v0.22.0](https://github.com/docker/scan-cli-plugin/releases/tag/v0.22.0)

### 버그 수정과 개선

#### 모든 플랫폼

- containerd 통합에서 이제 다시 시작할 때 컨테이너가 복원됩니다.
- containerd 통합에서 멀티 플랫폼 이미지 나열 문제를 수정했습니다.
- containerd 통합에서 dangling 이미지 처리를 개선했습니다.
- containerd 통합에 이미지의 "reference" 필터를 구현했습니다.
- 컨테이너와 `docker pull` 등에서 `proxy.pac`을 통해 업스트림 HTTP/HTTPS 프록시를 자동으로 선택하는 기능을 추가했습니다.
- 풀할 때 이미지 참조를 파싱하는 과정의 회귀를 수정했습니다. [docker/for-win#13053](https://github.com/docker/for-win/issues/13053), [docker/for-mac#6560](https://github.com/docker/for-mac/issues/6560) 및 [docker/for-mac#6540](https://github.com/docker/for-mac/issues/6540) 문제를 수정했습니다.

#### Mac

- `docker pull`의 성능을 개선했습니다.

#### Windows

- Docker가 시작되고 개발자가 로그인할 때 시스템 HTTP 프록시가 사용되지 않던 문제를 수정했습니다.
- Docker Desktop이 "system" 프록시를 사용하는 중에 Windows 설정이 변경되면 이제 다시 시작하지 않아도 새 Windows 설정을 사용합니다.

#### Linux

- Linux의 핫 리로드 문제를 수정했습니다. [docker/desktop-linux#30](https://github.com/docker/desktop-linux/issues/30) 문제를 수정했습니다.
- Linux에서 트레이 아이콘 애니메이션을 비활성화하여 일부 사용자에게 발생하던 비정상 종료를 수정했습니다.

## 4.14.1

*2022-11-17*

### 버그 수정과 개선

#### 모든 플랫폼

- Registry Access Management를 사용할 때의 컨테이너 DNS 조회를 수정했습니다.

#### Mac

- **Images** 탭의 **Analyze Image** 버튼이 작동하지 않던 문제를 수정했습니다.
- `/usr/local/lib`가 아직 없으면 사용자의 심볼릭 링크가 생성되지 않던 버그를 수정했습니다. [docker/for-mac#6569](https://github.com/docker/for-mac/issues/6569) 문제를 수정했습니다.

## 4.14.0

*2022-11-10*

### 새 기능

- macOS >= 12.5의 기본 하이퍼바이저로 Virtualization framework를 설정했습니다.
- macOS >= 12.5에서 이전 설치를 Virtualization framework 하이퍼바이저로 마이그레이션합니다.
- Docker Business 사용자가 사용할 수 있는 Enhanced Container Isolation 기능을 이제 General Settings에서 활성화할 수 있습니다.

### 업데이트

- [Docker Engine v20.10.21](../engine/release-notes/20.10.md#201021). [CVE-2022-39253](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2022-39253)으로 추적되는 Git 취약점에 대한 완화 조치를 포함하고 `image:tag@digest` 이미지 참조의 처리를 업데이트합니다.
- [Docker Compose v2.12.2](https://github.com/docker/compose/releases/tag/v2.12.2)
- [Containerd v1.6.9](https://github.com/containerd/containerd/releases/tag/v1.6.9)
- [Go 1.19.3](https://github.com/golang/go/releases/tag/go1.19.3)

### 버그 수정과 개선

#### 모든 플랫폼

- Docker Desktop에 이제 /24 크기의 내부 네트워크 서브넷이 필요합니다. 이전에 /28을 사용했다면 자동으로 /24로 확장됩니다. 네트워킹 문제가 발생하면 Docker 서브넷과 인프라 사이에 충돌이 있는지 확인하세요. [docker/for-win#13025](https://github.com/docker/for-win/issues/13025) 문제를 수정했습니다.
- Git URL에 대문자가 있으면 사용자가 Dev Environments를 생성할 수 없던 문제를 수정했습니다.
- 진단에서 보고되던 `vpnkit.exe is not running` 오류를 수정했습니다.
- 에뮬레이션된 amd64 코드를 실행할 때 발생하는 `PR_SET_CHILD_SUBREAPER is unavailable` 같은 오류를 수정하기 위해 qemu를 6.2.0으로 되돌렸습니다.
- Extensions 안에서 [contextIsolation](https://www.electronjs.org/docs/latest/tutorial/context-isolation) 및 [sandbox](https://www.electronjs.org/docs/latest/tutorial/sandbox) 모드를 활성화했습니다. 이제 Extensions는 별도의 컨텍스트에서 실행되며, 대부분의 시스템 리소스에 대한 접근을 제한하여 악성 코드가 일으킬 수 있는 피해를 제한합니다.
- 풀한 이미지의 병렬 압축 해제를 위해 `unpigz`를 포함했습니다.
- 선택한 컨테이너에 작업을 수행할 때의 문제를 수정했습니다. [<https://github.com/docker/for-win/issues/13005> 문제 수정](https://github.com/docker/for-win/issues/13005)
- 컨테이너 또는 프로젝트 보기에 타임스탬프를 표시할 수 있는 기능을 추가했습니다.
- Control+C로 `docker pull`을 중단할 때 발생할 수 있던 세그먼테이션 오류(segfault)를 수정했습니다.
- VM의 네트워크에 두 시간마다 일시적 장애가 생기고 연결이 끊어지는 것을 막기 위해 기본 DHCP 임대 시간을 늘렸습니다.
- 컨테이너 목록의 무한 스피너를 제거했습니다. [<https://github.com/docker/for-mac/issues/6486> 문제 수정](https://github.com/docker/for-mac/issues/6486)
- **Settings**에서 사용된 공간에 잘못된 값을 표시하던 버그를 수정했습니다.
- containerd 통합에서 Kubernetes가 시작되지 않던 버그를 수정했습니다.
- containerd 통합에서 `kind`가 시작되지 않던 버그를 수정했습니다.
- containerd 통합에서 Dev Environments가 작동하지 않던 버그를 수정했습니다.
- containerd 통합에 `docker diff`를 구현했습니다.
- containerd 통합에 `docker run —-platform`을 구현했습니다.
- containerd 통합에서 안전하지 않은 레지스트리가 작동하지 않던 버그를 수정했습니다.

#### Mac

- Virtualization framework 사용자의 시작 실패를 수정했습니다.
- `tilt`와 `docker-py.` 같은 도구와의 호환성을 높이기 위해 Mac에서 `/var/run/docker.sock`을 기본적으로 다시 추가했습니다.
- 새로 설치한 Mac에서 Dev Environments를 생성할 수 없던 문제를 수정했습니다(오류 "Cannot connect to the Docker daemon at unix:///var/run/docker.sock. Is the docker daemon running?").

#### Windows

- `DockerCli.exe -SharedDrives`를 다시 추가했습니다. [docker/for-win#5625](https://github.com/docker/for-win#5625) 문제를 수정했습니다.
- Docker Desktop이 이제 PowerShell이 비활성화된 컴퓨터에서도 Docker가 작동하도록 허용합니다.
- Windows에서 Compose v2가 항상 기본적으로 활성화되지는 않던 문제를 수정했습니다.
- Docker Desktop이 이제 제거 시 `C:\Program Files\Docker` 폴더를 삭제합니다.

### 알려진 문제

- 일부 Mac OS 사용자의 경우 Docker Desktop의 실험적 취약점 및 패키지 검색 기능에 필요한 새 도우미 도구를 설치하지 못하게 하는 설치 프로그램의 알려진 문제가 있습니다. 이를 해결하려면 심볼릭 링크가 필요하며 다음 명령으로 생성할 수 있습니다. `sudo ln -s /Applications/Docker.app/Contents/Resources/bin/docker-index /usr/local/bin/docker-index`

## 4.13.1

*2022-10-31*

### 업데이트

- [Docker Compose v2.12.1](https://github.com/docker/compose/releases/tag/v2.12.1)

### 버그 수정과 개선

#### 모든 플랫폼

- `Control+C` 또는 `CMD+C`로 `docker pull`을 중단할 때 발생할 수 있던 세그먼테이션 오류(segfault)를 수정했습니다.
- VM의 네트워크에 두 시간마다 일시적 장애가 생기고 연결이 끊어지는 것을 막기 위해 기본 DHCP 임대 시간을 늘렸습니다.
- 에뮬레이션된 amd64 코드를 실행할 때 발생하는 `PR_SET_CHILD_SUBREAPER is unavailable` 같은 오류를 수정하기 위해 `Qemu`를 `6.2.0`으로 되돌렸습니다.

#### Mac

- `tilt`와 `docker-py` 같은 도구와의 호환성을 높이기 위해 Mac에서 `/var/run/docker.sock` 심볼릭 링크를 기본적으로 다시 추가했습니다. [docker/for-mac#6529](https://github.com/docker/for-mac/issues/6529) 문제를 수정했습니다.
- 새로 설치한 Mac에서 Dev Environments를 생성할 수 없고 `error "Cannot connect to the Docker daemon at unix:///var/run/docker.sock. Is the docker daemon running?")`가 발생하던 문제를 수정했습니다.

#### Windows

- Docker Desktop이 이제 PowerShell이 비활성화된 컴퓨터에서도 작동합니다.

## 4.13.0

*2022-10-19*

### 새 기능

- Docker Business 사용자를 위한 두 가지 새로운 보안 기능인 Settings Management와 Enhanced Container Isolation을 도입했습니다. Docker Desktop의 새로운 [Hardened Docker Desktop 보안 모델](enterprise/hardened-desktop/index.md)에 대해 자세히 알아보세요.
- 새로운 Dev Environments CLI인 `docker dev`를 추가하여 명령줄로 Dev Envs를 생성, 나열, 실행할 수 있습니다. 이제 Dev Envs를 사용자 지정 스크립트에 더 쉽게 통합할 수 있습니다.
- 이제 `--installation-dir`을 사용하여 Docker Desktop을 모든 드라이브와 폴더에 설치할 수 있습니다. [docker/roadmap#94](https://github.com/docker/roadmap/issues/94) 이슈를 부분적으로 해결합니다.

### 업데이트

- [Docker Scan v0.21.0](https://github.com/docker/scan-cli-plugin/releases/tag/v0.21.0)
- [CVE-2022-2879](https://www.cve.org/CVERecord?id=CVE-2022-2879), [CVE-2022-2880](https://www.cve.org/CVERecord?id=CVE-2022-2880) 및 [CVE-2022-41715](https://www.cve.org/CVERecord?id=CVE-2022-41715)를 해결하기 위한 [Go 1.19.2](https://github.com/golang/go/releases/tag/go1.19.2)
- Docker Engine과 Docker CLI를 [v20.10.20](../engine/release-notes/20.10.md#201020)으로 업데이트했습니다. [CVE-2022-39253](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2022-39253)으로 추적되는 Git 취약점에 대한 완화 조치와 `image:tag@digest` 이미지 참조의 업데이트된 처리, [CVE-2022-36109](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2022-36109)에 대한 수정 사항을 포함합니다.
- [Docker Credential Helpers v0.7.0](https://github.com/docker/docker-credential-helpers/releases/tag/v0.7.0)
- [Docker Compose v2.12.0](https://github.com/docker/compose/releases/tag/v2.12.0)
- [Kubernetes v1.25.2](https://github.com/kubernetes/kubernetes/releases/tag/v1.25.2)
- Docker Desktop VM 안에서 CPU 에뮬레이션에 사용하는 [Qemu 7.0.0](https://wiki.qemu.org/ChangeLog/7.0)
- [Linux kernel 5.15.49](https://hub.docker.com/layers/docker/for-desktop-kernel/5.15.49-13422a825f833d125942948cf8a8688cef721ead/images/sha256-ebf1f6f0cb58c70eaa260e9d55df7c43968874d62daced966ef6a5c5cd96b493?context=explore)

### 버그 수정과 개선

#### 모든 플랫폼

- Docker Desktop이 이제 HTTP 및 HTTPS 프록시와 통신할 때 TLS를 사용하여 프록시 사용자 이름과 비밀번호를 암호화할 수 있습니다.
- Docker Desktop이 이제 HTTP 및 HTTPS 프록시 비밀번호를 OS 자격 증명 저장소에 저장합니다.
- Docker Desktop이 HTTP 또는 HTTPS 프록시 비밀번호가 변경된 것을 감지하면 개발자에게 새 비밀번호를 입력하라는 메시지를 표시합니다.
- **Bypass proxy settings for these hosts and domains** 설정이 이제 HTTPS의 도메인 이름을 올바르게 처리합니다.
- **Remote Repositories** 보기와 Tip of the Day가 이제 인증이 필요한 HTTP 및 HTTPS 프록시에서 작동합니다.
- 제품 개발 수명 주기의 초기 단계에 있는 기능을 위해 다크 론치(dark launch)를 도입했습니다. 참여한 사용자는 설정의 "beta features" 섹션에서 언제든지 참여를 취소할 수 있습니다.
- Extensions Marketplace에 카테고리를 추가했습니다.
- 확장 업데이트가 있을 때 고래 메뉴와 **Extension** 탭에 표시되는 표시기를 추가했습니다.
- 'my-extension'처럼 이미지 이름에 네임스페이스가 없는 확장을 제거하지 못하던 문제를 수정했습니다.
- **Container** 탭에 포트 매핑을 명시적으로 표시합니다.
- 이미지의 디스크 사용량 정보가 하루에 한 번 자동으로 새로 고쳐지도록 새로 고침 빈도를 변경했습니다.
- **Container** 탭과 **Volume** 탭의 스타일을 일관되게 만들었습니다.
- **Settings**에서 Grpcfuse 파일 공유 모드를 활성화하는 기능을 수정했습니다. [docker/for-mac#6467](https://github.com/docker/for-mac/issues/6467) 문제를 수정했습니다.
- macOS < 12.5를 실행하는 사용자의 경우 Virtualization Framework와 VirtioFS가 비활성화됩니다.
- 이제 **Containers** 탭의 포트를 클릭할 수 있습니다.
- Extensions SDK에서 이제 `ddClient.extension.vm.cli.exec`, `ddClient.extension.host.cli.exec`, `ddClient.docker.cli.exec`가 옵션 매개변수를 통해 다른 작업 디렉터리를 받고 환경 변수를 전달할 수 있습니다.
- 사이드바에서 **Extensions**를 클릭하면 Extensions Marketplace로 이동하도록 소폭 개선했습니다.
- Marketplace에서 새 확장을 식별할 수 있는 배지를 추가했습니다.
- containerd 통합에서 Kubernetes가 시작되지 않던 문제를 수정했습니다.
- containerd 통합에서 `kind`가 시작되지 않던 문제를 수정했습니다.
- containerd 통합에서 개발 환경이 작동하지 않던 문제를 수정했습니다.
- containerd 통합에 `docker diff`를 구현했습니다.
- containerd 통합에 `docker run —-platform`을 구현했습니다.
- containerd 통합에서 안전하지 않은 레지스트리가 작동하지 않던 문제를 수정했습니다.
- **Settings**에서 사용된 공간에 잘못된 값을 표시하던 버그를 수정했습니다.
- Docker Desktop이 이제 Github 릴리스에서 자격 증명 도우미를 설치합니다. [docker/for-win#10247](https://github.com/docker/for-win/issues/10247), [docker/for-win#12995](https://github.com/docker/for-win/issues/12995) 이슈를 참고하세요.
- 사용자가 7일 후 Docker Desktop에서 로그아웃되던 문제를 수정했습니다.

#### Mac

- Docker Desktop에 **Hide**, **Hide others**, **Show all** 메뉴 항목을 추가했습니다. [docker/for-mac#6446](https://github.com/docker/for-mac/issues/6446) 이슈를 참고하세요.
- 설치된 애플리케이션에서 설치 유틸리티를 실행하면 애플리케이션이 삭제되던 버그를 수정했습니다. [docker/for-mac#6442](https://github.com/docker/for-mac/issues/6442) 문제를 수정했습니다.
- 기본적으로 Docker는 호스트에 /var/run/docker.sock 심볼릭 링크를 생성하지 않고 대신 docker-desktop CLI 컨텍스트를 사용합니다.

#### Linux

- Dashboard에서 이미지를 푸시할 수 없던 버그를 수정했습니다.

## 4.12.0

*2022-09-01*

### 새 기능

- containerd를 사용하여 이미지를 풀하고 저장하는 기능을 추가했습니다. 이 기능은 실험적입니다.
- Docker Desktop이 이제 태그가 없는 이미지를 실행합니다. [docker/for-mac#6425](https://github.com/docker/for-mac/issues/6425) 문제를 수정했습니다.
- Docker Extension의 Marketplace에 검색 기능을 추가했습니다. [docker/roadmap#346](https://github.com/docker/roadmap/issues/346) 문제를 수정했습니다.
- Docker Desktop을 확대, 축소하거나 실제 크기로 설정하는 기능을 추가했습니다. Mac과 Windows에서 각각 키보드 단축키 ⌘ + / CTRL +, ⌘ - / CTRL -, ⌘ 0 / CTRL 0을 사용하거나, Mac의 View 메뉴를 통해 실행할 수 있습니다.
- 관련 컨테이너 중 하나라도 중지할 수 있으면 표시되는 Compose 중지 버튼을 추가했습니다.
- 이제 **Container** 보기에서 개별 Compose 컨테이너를 삭제할 수 있습니다.
- Fedora 35의 virtiofsd <-> qemu 프로토콜 불일치에 대한 해결 방법이 더 이상 필요하지 않아 제거했습니다. Fedora 35 사용자는 qemu 패키지를 최신 버전(작성 시점 기준 qemu-6.1.0-15.fc35)으로 업그레이드해야 합니다.
- 컨테이너용 통합 터미널을 구현했습니다.
- 모든 외부 링크에 기본적으로 링크 주소를 표시하는 툴팁을 추가했습니다.

### 업데이트

- [Docker Compose v2.10.2](https://github.com/docker/compose/releases/tag/v2.10.2)
- [Docker Scan v0.19.0](https://github.com/docker/scan-cli-plugin/releases/tag/v0.19.0)
- [Kubernetes v1.25.0](https://github.com/kubernetes/kubernetes/releases/tag/v1.25.0)
- [Go 1.19](https://github.com/golang/go/releases/tag/go1.19)
- [cri-dockerd v0.2.5](https://github.com/Mirantis/cri-dockerd/releases/tag/v0.2.5)
- [Buildx v0.9.1](https://github.com/docker/buildx/releases/tag/v0.9.1)
- [containerd v1.6.8](https://github.com/containerd/containerd/releases/tag/v1.6.8)
- [containerd v1.6.7](https://github.com/containerd/containerd/releases/tag/v1.6.7)
- [runc v1.1.4](https://github.com/opencontainers/runc/releases/tag/v1.1.4)
- [runc v1.1.3](https://github.com/opencontainers/runc/releases/tag/v1.1.3)

### 보안

#### 모든 플랫폼

- Electron 클라이언트의 message-box 경로에 있는 쿼리 매개변수를 통해 RCE를 허용하는 [CVE-2023-0626](https://www.cve.org/cverecord?id=CVE-2023-0626)을 수정했습니다.
- 확장 설명/변경 로그를 통해 RCE를 허용하며 악성 확장이 악용할 수 있는 [CVE-2023-0625](https://www.cve.org/cverecord?id=CVE-2023-0625)를 수정했습니다.

#### Windows

- 버전 4.11에서 도입된 `--no-windows-containers` 설치 플래그를 우회할 수 있게 하는 [CVE-2023-0627](https://www.cve.org/cverecord?id=CVE-2023-0627)을 수정했습니다. 이 플래그를 사용하면 관리자가 Windows 컨테이너 사용을 비활성화할 수 있습니다.
- Docker Desktop 설치 프로그램에 대한 인수 주입으로 로컬 권한 상승이 발생할 수 있는 [CVE-2023-0633](https://www.cve.org/cverecord?id=CVE-2023-0633)을 수정했습니다.

### 버그 수정과 사소한 개선

#### 모든 플랫폼

- 이제 공장 초기화 후 Compose V2가 활성화됩니다.
- 이제 Docker Desktop을 새로 설치하면 Compose V2가 기본적으로 활성화됩니다.
- Compose의 환경 변수 우선순위가 더 일관되며 명확하게 [문서화](../compose/how-tos/environment-variables/envvars-precedence.md)되었습니다.
- 커널을 5.10.124로 업그레이드했습니다.
- 디스크 크기 계산으로 인한 전반적인 성능 문제를 개선했습니다. [docker/for-win#9401](https://github.com/docker/for-win/issues/9401) 이슈와 관련이 있습니다.
- Docker Desktop이 이제 Rosetta가 설치되지 않은 ARM Mac 사용자가 Intel 바이너리만 있는 Compose V1로 다시 전환하지 못하게 합니다.
- 볼륨 크기와 **Created** 열, 컨테이너의 **Started** 열의 기본 정렬 순서를 내림차순으로 변경했습니다.
- 시작/중지 및 삭제 작업만 항상 표시하고 나머지는 행 메뉴 항목에서 접근하도록 컨테이너 행 작업을 재구성했습니다.
- 이제 Quickstart 가이드가 모든 명령을 즉시 실행합니다.
- 컨테이너/Compose **Status** 열의 정렬 순서를 running > some running > paused > some paused > exited > some exited > created로 정의했습니다.
- 이미지가 있는데도 Docker Desktop의 이미지 목록이 비어 있는 것으로 나타나던 문제를 수정했습니다. [docker/for-win#12693](https://github.com/docker/for-win/issues/12693) 및 [docker/for-mac#6347](https://github.com/docker/for-mac/issues/6347) 이슈와 관련이 있습니다.
- 시스템 컨테이너의 표시 여부에 따라 어떤 이미지가 "in use"인지 정의했습니다. Kubernetes 및 Extensions와 관련된 시스템 컨테이너가 표시되지 않으면 관련 이미지는 "in use"로 정의되지 않습니다.
- 일부 언어의 Docker 클라이언트가 `docker exec`에서 멈추던 버그를 수정했습니다. [https://github.com/apocas/dockerode/issues/534](https://github.com/apocas/dockerode/issues/534) 문제를 수정했습니다.
- 확장을 빌드할 때 생성된 명령이 실패해도 더 이상 Docker Desktop이 예기치 않게 종료되지 않습니다.
- 확장이 비활성화되지 않았는데도 왼쪽 메뉴에 비활성화된 것으로 표시되던 버그를 수정했습니다.
- Registry Access Management가 활성화되고 Docker Hub에 대한 접근이 차단된 경우 비공개 레지스트리에 대한 `docker login`을 수정했습니다.
- 현재 클러스터 메타데이터가 `.kube/config` 파일에 저장되어 있지 않으면 Docker Desktop이 Kubernetes 클러스터를 시작하지 못하던 버그를 수정했습니다.
- 전체 시스템 디자인에 맞게 Docker Desktop의 툴팁과 MUI 테마 패키지를 업데이트했습니다.
- 복사한 터미널 내용에 더 이상 줄 바꿈 없는 공백(non-breaking space)이 포함되지 않습니다.

#### Mac

- macOS에서 Docker Desktop을 설치하거나 업데이트하기 위한 최소 버전은 이제 10.15입니다. [docker/for-mac#6007](https://github.com/docker/for-mac/issues/6007) 문제를 수정했습니다.
- 업데이트를 다운로드한 뒤 트레이 메뉴에 "Download will start soon..."이 잘못 표시되던 버그를 수정했습니다. [for-mac/issues#5677](https://github.com/docker/for-mac/issues/5677)에 보고된 일부 문제를 수정했습니다.
- 업데이트를 적용한 뒤 Docker Desktop이 다시 시작되지 않던 버그를 수정했습니다.
- 사용자가 virtualization.framework와 제한적인 방화벽 소프트웨어를 사용하는 경우 컴퓨터가 절전 모드로 전환되면 Docker 연결이 끊어지던 버그를 수정했습니다.
- 사용자가 애플리케이션을 종료한 뒤에도 Docker Desktop이 백그라운드에서 실행되던 버그를 수정했습니다. [docker/for-mac##6440](https://github.com/docker/for-mac/issues/6440) 문제를 수정했습니다.
- macOS < 12.5를 실행하는 사용자의 경우 Virtualization Framework와 VirtioFS를 모두 비활성화했습니다.

#### Windows

- 업데이트 중 표시되는 버전이 잘못될 수 있던 버그를 수정했습니다. [for-win/issues#12822](https://github.com/docker/for-win/issues/12822) 문제를 수정했습니다.

## 4.11.1

*2022-08-05*

### 버그 수정과 개선

#### 모든 플랫폼

- VM 시스템 위치(예: /var/lib/docker)를 바인드 마운트할 수 없던 회귀를 수정했습니다. [for-mac/issues#6433](https://github.com/docker/for-mac/issues/6433)

#### Windows

- WSL2 배포판에서 비공개 레지스트리에 대한 `docker login`을 수정했습니다. [docker/for-win#12871](https://github.com/docker/for-win/issues/12871)

## 4.11.0

*2022-07-28*

### 새 기능

- 이제 VMware ESXi와 Azure VM 안에서 Docker Desktop을 사용하는 Docker Business 고객을 완전히 지원합니다. 자세한 내용은 [VM 또는 VDI 환경에서 Docker Desktop 실행하기](setup/vm-vdi.md)를 참고하세요
- Extensions Marketplace에 새 확장 두 개([vcluster](https://hub.docker.com/extensions/loftsh/vcluster-dd-extension)와 [PGAdmin4](https://hub.docker.com/extensions/mochoa/pgadmin4-docker-extension))를 추가했습니다.
- Extensions Marketplace에 확장을 정렬하는 기능을 추가했습니다.
- 일부 사용자에게 피드백을 너무 자주 요청하던 버그를 수정했습니다. 이제 피드백은 1년에 두 번만 요청합니다.
- Docker Desktop에 사용자 지정 테마 설정을 추가했습니다. 기기 설정과 관계없이 Docker Desktop의 다크 모드나 라이트 모드를 지정할 수 있습니다. [docker/for-win#12747](https://github.com/docker/for-win/issues/12747) 문제를 해결합니다
- Windows 설치 프로그램에 새 플래그를 추가했습니다. `--no-windows-containers`는 Windows 컨테이너 통합을 비활성화합니다.
- Mac 설치 명령에 새 플래그를 추가했습니다. `--user <username>`은 특정 사용자용으로 Docker Desktop을 설정하여, 그 사용자가 처음 실행할 때 관리자 비밀번호를 입력하지 않아도 되게 합니다.

### 업데이트

- [Docker Compose v2.7.0](https://github.com/docker/compose/releases/tag/v2.7.0)
- [Docker Compose "Cloud Integrations" v1.0.28](https://github.com/docker/compose-cli/releases/tag/v1.0.28)
- [Kubernetes v1.24.2](https://github.com/kubernetes/kubernetes/releases/tag/v1.24.2)
- [Go 1.18.4](https://github.com/golang/go/releases/tag/go1.18.4)

### 버그 수정과 개선

#### 모든 플랫폼

- Containers 화면에 컨테이너/Compose 아이콘과 함께 노출된 포트와 종료 코드를 추가했습니다.
- Docker 테마 팔레트의 색상 값을 디자인 시스템에 맞게 업데이트했습니다.
- Registry Access Management가 Docker 엔진의 Docker Hub 접근을 차단할 때 `docker login`이 표시하는 오류 메시지를 개선했습니다.
- 호스트와 Docker 사이의 처리량을 늘렸습니다. 예를 들어 `docker cp`의 성능이 향상되었습니다.
- 진단 정보를 수집하는 시간이 줄었습니다.
- 이제 컨테이너 개요에서 Compose 앱을 선택하거나 선택 해제하면 그 앱의 모든 컨테이너가 선택되거나 선택 해제됩니다.
- 컨테이너 개요의 이미지 열에 태그 이름이 표시됩니다.
- 터미널의 스크롤 막대에 검색 표시를 추가하여 화면 밖에 있는 일치 항목도 볼 수 있습니다.
- 컨테이너 페이지에서 검색이 제대로 작동하지 않던 문제를 수정했습니다 [docker/for-win#12828](https://github.com/docker/for-win/issues/12828).
- **Volume** 화면에서 로딩이 끝없이 계속되던 문제를 수정했습니다 [docker/for-win#12789](https://github.com/docker/for-win/issues/12789).
- Container UI에서 열 크기 조정이나 숨기기가 작동하지 않던 문제를 수정했습니다. [docker/for-mac#6391](https://github.com/docker/for-mac/issues/6391) 문제를 해결합니다.
- 여러 확장을 동시에 설치, 업데이트, 제거하는 중에 Marketplace 화면을 벗어나면 진행 상태가 사라지던 버그를 수정했습니다.
- 정보 페이지의 Compose 버전이 Docker Desktop을 다시 시작한 후에야 v2에서 v1로 업데이트되던 문제를 수정했습니다.
- 하드웨어가 WebGL2 렌더링을 지원하지 않아 사용자가 로그 보기를 볼 수 없던 문제를 수정했습니다. [docker/for-win#12825](https://github.com/docker/for-win/issues/12825) 문제를 해결합니다.
- Containers와 Images의 UI가 서로 동기화되지 않던 버그를 수정했습니다.
- 실험적 가상화 프레임워크를 활성화했을 때 시작 과정에서 발생하던 경쟁 상태를 수정했습니다.

#### Mac

- UI에서 Compose 명령을 실행할 때의 문제를 수정했습니다. [docker/for-mac#6400](https://github.com/docker/for-mac/issues/6400) 문제를 해결합니다.

#### Windows

- 가로 크기 조정 문제를 수정했습니다. [docker/for-win#12816](https://github.com/docker/for-win/issues/12816) 문제를 해결합니다.
- UI에서 HTTP/HTTPS 프록시를 구성하면 이미지 빌드와 실행 중인 컨테이너의 트래픽을 자동으로 프록시로 보냅니다. 따라서 컨테이너나 빌드마다 환경 변수를 따로 구성하지 않아도 됩니다.
- Windows 컨테이너를 기본 백엔드로 설정하는 `--backend=windows` 설치 프로그램 옵션을 추가했습니다.

#### Linux

- 경로에 공백이 있는 파일 공유를 설정할 때의 버그를 수정했습니다.

## 4.10.1

*2022-07-05*

### 버그 수정과 개선

#### Windows

- WSL에서 만든 Compose 앱에 대해 UI의 작업이 실패하던 버그를 수정했습니다. [docker/for-win#12806](https://github.com/docker/for-win/issues/12806) 문제를 해결합니다.

#### Mac

- 경로가 초기화되지 않아 설치 명령이 실패하던 버그를 수정했습니다. [docker/for-mac#6384](https://github.com/docker/for-mac/issues/6384) 문제를 해결합니다.

## 4.10.0

*2022-06-30*

### 새 기능

- 이제 Docker Desktop에서 이미지를 실행하기 전에 환경 변수를 추가할 수 있습니다.
- 정규 표현식 검색, 컨테이너가 실행 중일 때 로그를 지우는 기능 등 컨테이너 로그를 더 쉽게 다룰 수 있는 기능을 추가했습니다.
- 컨테이너 표에 대한 피드백을 반영했습니다. 포트를 추가하고 컨테이너 이름과 이미지 이름을 분리했습니다.
- Extensions Marketplace에 새 확장 Ddosify와 Lacework를 추가했습니다.

### 제거됨

- 새 디자인을 작업하는 동안 홈페이지를 제거했습니다. [여기에서 피드백](https://docs.google.com/forms/d/e/1FAIpQLSfYueBkJHdgxqsWcQn4VzBn2swu4u_rMQRIMa8LExYb_72mmQ/viewform?entry.1237514594=4.10)을 보낼 수 있습니다.

### 업데이트

- [Docker Engine v20.10.17](../engine/release-notes/20.10.md#201017)
- [Docker Compose v2.6.1](https://github.com/docker/compose/releases/tag/v2.6.1)
- [Kubernetes v1.24.1](https://github.com/kubernetes/kubernetes/releases/tag/v1.24.1)
- [cri-dockerd를 v0.2.1로](https://github.com/Mirantis/cri-dockerd/releases/tag/v0.2.1)
- [CNI 플러그인을 v1.1.1로](https://github.com/containernetworking/plugins/releases/tag/v1.1.1)
- [containerd를 v1.6.6으로](https://github.com/containerd/containerd/releases/tag/v1.6.6)
- [runc를 v1.1.2로](https://github.com/opencontainers/runc/releases/tag/v1.1.2)
- [Go 1.18.3](https://github.com/golang/go/releases/tag/go1.18.3)

### 버그 수정과 개선

#### 모든 플랫폼

- **Containers** 탭에 선택한 컨테이너를 시작, 일시 중지, 중지하는 일괄 작업을 추가했습니다.
- **Containers** 탭에 Compose 프로젝트의 일시 중지와 다시 시작 작업을 추가했습니다.
- **Containers** 탭에 아이콘과 노출된 포트 또는 종료 코드 정보를 추가했습니다.
- 이제 외부 URL에서 `docker-desktop://extensions/marketplace?extensionId=docker/logs-explorer-extension` 같은 링크로 Extension Marketplace의 확장 세부 정보를 가리킬 수 있습니다.
- 이제 Compose 앱을 펼치거나 접은 상태가 유지됩니다.
- `docker extension` CLI 명령을 Docker Desktop에서 기본으로 사용할 수 있습니다.
- Extension Marketplace에 표시되는 스크린샷의 크기를 키웠습니다.
- 백엔드 컨테이너가 중지되어 있으면 Docker 확장을 불러오지 못하던 버그를 수정했습니다. [docker/extensions-sdk#16](https://github.com/docker/extensions-sdk/issues/162) 문제를 해결합니다.
- 이미지 검색 필드가 이유 없이 지워지던 버그를 수정했습니다. [docker/for-win#12738](https://github.com/docker/for-win/issues/12738) 문제를 해결합니다.
- 라이선스 계약이 표시되지 않은 채 아무 알림 없이 Docker Desktop의 시작을 막던 버그를 수정했습니다.
- 게시되지 않은 확장에 표시되는 이미지와 태그가 설치된 미게시 확장의 실제 이미지와 태그로 표시되도록 수정했습니다.
- Support 화면에서 바닥글이 중복되던 것을 수정했습니다.
- GitHub 저장소의 하위 디렉터리에서 Dev Environments를 만들 수 있습니다.
- Docker Desktop을 오프라인으로 사용할 때 오늘의 팁을 불러오지 못하면 나오던 오류 메시지를 제거했습니다. [docker/for-mac#6366](https://github.com/docker/for-mac/issues/6366) 문제를 해결합니다.

#### Mac

- macOS에서 bash 자동 완성 파일의 위치와 관련된 버그를 수정했습니다. [docker/for-mac#6343](https://github.com/docker/for-mac/issues/6343) 문제를 해결합니다.
- 사용자 이름이 25자보다 길면 Docker Desktop이 시작되지 않던 버그를 수정했습니다. [docker/for-mac#6122](https://github.com/docker/for-mac/issues/6122) 문제를 해결합니다.
- 잘못된 시스템 프록시 구성 때문에 Docker Desktop이 시작되지 않던 버그를 수정했습니다. [docker/for-mac#6289](https://github.com/docker/for-mac/issues/6289)에 보고된 일부 문제를 해결합니다.
- 실험적 가상화 프레임워크를 활성화하면 Docker Desktop이 시작되지 않던 버그를 수정했습니다.
- Docker Desktop을 제거한 후에도 트레이 아이콘이 계속 표시되던 버그를 수정했습니다.

#### Windows

- Hyper-V에서 CPU 사용량이 높아지던 버그를 수정했습니다. [docker/for-win#12780](https://github.com/docker/for-win/issues/12780) 문제를 해결합니다.
- Docker Desktop for Windows가 시작되지 않던 버그를 수정했습니다. [docker/for-win#12784](https://github.com/docker/for-win/issues/12784) 문제를 해결합니다.
- 백엔드를 WSL 2로 설정하지 못하던 `--backend=wsl-2` 설치 프로그램 플래그를 수정했습니다. [docker/for-win#12746](https://github.com/docker/for-win/issues/12746) 문제를 해결합니다.

#### Linux

- 설정을 두 번 이상 적용할 수 없던 버그를 수정했습니다.
- `About` 화면에 표시되는 Compose 버전을 수정했습니다.

### 알려진 문제

- `docker system prune`을 실행하는 동안 가끔 Docker 엔진이 다시 시작됩니다. 현재 엔진에서 사용하는 buildkit 버전의 [알려진 문제](https://github.com/moby/buildkit/pull/2177)이며 이후 릴리스에서 수정될 예정입니다.

## 4.9.1

*2022-06-16*

Docker Desktop 다운로드:

- [Windows](https://desktop.docker.com/win/main/amd64/81317/Docker%20Desktop%20Installer.exe) ([체크섬](https://desktop.docker.com/win/main/amd64/81317/checksums.txt))
- [Apple 칩 Mac](https://desktop.docker.com/mac/main/arm64/81317/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/arm64/81317/checksums.txt))
- [Intel 칩 Mac](https://desktop.docker.com/mac/main/amd64/81317/Docker.dmg) ([체크섬](https://desktop.docker.com/mac/main/amd64/81317/checksums.txt))
- [Debian](https://desktop.docker.com/linux/main/amd64/81317/docker-desktop-amd64.deb) - [RPM](https://desktop.docker.com/linux/main/amd64/81317/docker-desktop-x86_64.rpm) - [Arch](https://desktop.docker.com/linux/main/amd64/81317/docker-desktop-x86_64.pkg.tar.zst) ([체크섬](https://desktop.docker.com/linux/main/amd64/81317/checksums.txt))

### 버그 수정과 개선

#### 모든 플랫폼

- 대시보드 화면이 비어 있던 것을 수정했습니다. [docker/for-win#12759](https://github.com/docker/for-win/issues/12759) 문제를 해결합니다.

## 4.9.0

*2022-06-02*

### 새 기능

- 홈페이지에 Elasticsearch, MariaDB, Memcached, MySQL, RabbitMQ, Ubuntu 가이드를 추가했습니다.
- Docker Desktop 업데이트 상태와 Docker Engine 통계에 대한 일반 정보를 보여 주는 바닥글을 Docker Desktop 대시보드에 추가했습니다
- 컨테이너 표를 새로 디자인하고 다음을 추가했습니다.

    - 컨테이너 ID를 클립보드에 복사하는 버튼
    - 컨테이너별 일시 중지 버튼
    - 컨테이너 표의 열 크기 조정
    - 컨테이너 표의 정렬과 크기 조정 상태 유지
    - 컨테이너 표의 일괄 삭제

### 업데이트

- [Compose v2.6.0](https://github.com/docker/compose/releases/tag/v2.6.0)
- [Docker Engine v20.10.16](../engine/release-notes/20.10.md#201016)
- [containerd v1.6.4](https://github.com/containerd/containerd/releases/tag/v1.6.4)
- [runc v1.1.1](https://github.com/opencontainers/runc/releases/tag/v1.1.1)
- [Go 1.18.2](https://github.com/golang/go/releases/tag/go1.18.2)

### 버그 수정과 개선

#### 모든 플랫폼

- Docker Desktop이 일시 중지된 동안 앱을 종료하면 Docker Desktop이 멈추던 문제를 수정했습니다.
- PKI가 만료된 후 Kubernetes 클러스터가 제대로 재설정되지 않던 것을 수정했습니다.
- Extensions Marketplace가 정의된 HTTP 프록시를 사용하지 않던 문제를 수정했습니다.
- Docker Desktop 대시보드의 로그 검색 기능을 개선하여 공백을 입력할 수 있게 했습니다.
- 이제 대시보드의 버튼을 마우스 가운데 버튼으로 클릭하면 빈 창이 열리지 않고 왼쪽 버튼 클릭처럼 동작합니다.

#### Mac

- 파일 공유 디렉터리 목록에 `/opt`를 추가한 경우 호스트에 `/opt/containerd/bin`과 `/opt/containerd/lib`를 만들지 않도록 문제를 수정했습니다.

#### Windows

- WSL 2 통합의 버그를 수정했습니다. 파일이나 디렉터리를 컨테이너에 바인드 마운트하고 컨테이너가 종료된 후 그 파일이나 디렉터리를 이름이 같은 다른 유형의 객체로 바꾸는 경우의 버그입니다. 예를 들어 파일을 디렉터리로 바꾸거나 디렉터리를 파일로 바꾸면 새 객체를 바인드 마운트하려는 시도가 모두 실패했습니다.
- 트레이 아이콘과 대시보드 UI가 나타나지 않고 Docker Desktop이 완전히 시작되지 않던 버그를 수정했습니다. [docker/for-win#12622](https://github.com/docker/for-win/issues/12622) 문제를 해결합니다.

### 알려진 문제

#### Linux

- 바인드 마운트에 있는 파일의 소유권을 변경하면 실패합니다. 호스트와 Docker Engine이 실행되는 VM 사이의 파일 공유를 구현한 방식 때문입니다. 다음 릴리스에서 이 문제를 해결하는 것이 목표입니다.

## 4.8.2

*2022-05-18*

### 업데이트

- [Compose v2.5.1](https://github.com/docker/compose/releases/tag/v2.5.1)

### 버그 수정과 사소한 개선

- 이미지를 풀할 때 문제를 일으키던 수동 프록시 설정 문제를 수정했습니다. [docker/for-win#12714](https://github.com/docker/for-win/issues/12714)와 [docker/for-mac#6315](https://github.com/docker/for-mac/issues/6315) 문제를 해결합니다.
- 확장을 비활성화했을 때 CPU 사용량이 높던 것을 수정했습니다. [docker/for-mac#6310](https://github.com/docker/for-mac/issues/6310) 문제를 해결합니다.
- 이제 Docker Desktop이 로그 파일과 진단 정보에서 HTTP 프록시 비밀번호를 가립니다.

### 알려진 문제

#### Linux

- 바인드 마운트에 있는 파일의 소유권을 변경하면 실패합니다. 호스트와 Docker Engine이 실행되는 VM 사이의 파일 공유를 구현한 방식 때문입니다. 다음 릴리스에서 이 문제를 해결하는 것이 목표입니다.

## 4.8.1

*2022-05-09*

### 새 기능

- [Docker Desktop for Linux](setup/install/linux/index.md)를 릴리스했습니다.
- [Docker Extensions](../extensions/index.md)와 Extensions SDK의 베타 릴리스입니다.
- 인기 있는 이미지를 실행하고 사용법을 알아볼 수 있는 Docker 홈페이지를 만들었습니다.
- [Compose V2 정식 출시(GA)](https://www.docker.com/blog/announcing-compose-v2-general-availability/)

### 버그 수정과 개선

- Docker Desktop을 업데이트할 때 Kubernetes 클러스터가 삭제되던 버그를 수정했습니다.

### 알려진 문제

#### Linux

- 바인드 마운트에 있는 파일의 소유권을 변경하면 실패합니다. 호스트와 Docker Engine이 실행되는 VM 사이의 파일 공유를 구현한 방식 때문입니다. 다음 릴리스에서 이 문제를 해결하는 것이 목표입니다.

## 4.8.0

*2022-05-06*

### 새 기능

- [Docker Desktop for Linux](setup/install/linux/index.md)를 릴리스했습니다.
- [Docker Extensions](../extensions/index.md)와 Extensions SDK의 베타 릴리스입니다.
- 인기 있는 이미지를 실행하고 사용법을 알아볼 수 있는 Docker 홈페이지를 만들었습니다.
- [Compose V2 정식 출시(GA)](https://www.docker.com/blog/announcing-compose-v2-general-availability/)

### 업데이트

- [Compose v2.5.0](https://github.com/docker/compose/releases/tag/v2.5.0)
- [Go 1.18.1](https://github.com/golang/go/releases/tag/go1.18.1)
- [Kubernetes 1.24](https://github.com/kubernetes/kubernetes/releases/tag/v1.24.0)

### 버그 수정과 사소한 개선

#### 모든 플랫폼

- 시스템 프록시를 읽는 기능을 도입했습니다. OS 수준의 프록시와 다른 경우가 아니라면 더 이상 프록시를 수동으로 구성할 필요가 없습니다.
- 프록시 뒤에서 실행할 때 대시보드에 Remote Repositories가 표시되던 버그를 수정했습니다.
- 서버가 사라진 경우에도 vpnkit이 클라이언트 연결을 맺고 차단하던 것을 수정했습니다. [docker/for-mac#6235](https://github.com/docker/for-mac/issues/6235)를 참고하세요
- Docker Desktop의 Volume 탭을 다음과 같이 개선했습니다.

    - 볼륨 크기가 표시됩니다.
    - 열의 크기를 조정하고, 숨기고, 순서를 바꿀 수 있습니다.
    - 열의 정렬 순서와 숨김 상태가 Docker Desktop을 다시 시작한 후에도 유지됩니다.
    - 탭을 전환하거나 Docker Desktop을 다시 시작한 후에도 행 선택이 유지됩니다.

- Dev Environments 탭에서 화면에 항목이 더 추가되어도 스크롤이 생기지 않던 버그를 수정했습니다.
- 대시보드의 머리글 제목과 작업을 표준화했습니다.
- HTTP 프록시를 통한 Registry Access Management 정책 다운로드 지원을 추가했습니다.
- 컴퓨터가 오랫동안 절전 모드에 있을 때 원격 저장소가 비어 보이던 문제를 수정했습니다.
- 이름은 "&lt;none>"으로 표시되지 않았지만 태그가 그렇게 표시된 댕글링 이미지가 정리 과정에서 선택되지 않던 버그를 수정했습니다.
- HTTP 프록시가 필요해서 `docker pull`이 실패할 때의 오류 메시지를 개선했습니다.
- Docker Desktop에서 검색 창을 쉽게 지울 수 있는 기능을 추가했습니다.
- "Containers / Apps" 탭의 이름을 "Containers"로 바꿨습니다.
- `C:\ProgramData\DockerDesktop`이 파일이거나 심볼릭 링크일 때 Docker Desktop 설치 프로그램이 아무 알림 없이 비정상 종료되던 것을 수정했습니다.
- 설정에서 Docker Hub 접근을 활성화하지 않으면 네임스페이스가 없는 이미지(예: `docker pull <private registry>/image`)를 Registry Access Management가 잘못 차단하던 버그를 수정했습니다.

#### Mac

- 이제 Docker Desktop의 아이콘이 Big Sur 스타일 가이드를 따릅니다. [docker/for-mac#5536](https://github.com/docker/for-mac/issues/5536)을 참고하세요
- Dock 아이콘이 중복되거나 예상대로 작동하지 않던 문제를 수정했습니다. [docker/for-mac#6189](https://github.com/docker/for-mac/issues/6189) 문제를 해결합니다.
- `Cmd+Q` 단축키 지원을 개선했습니다.

#### Windows

- `Ctrl+W` 단축키 지원을 개선했습니다.

### 알려진 문제

#### 모든 플랫폼

- 현재 Kubernetes 클러스터를 실행 중이면 Docker Desktop 4.8.0으로 업그레이드할 때 클러스터가 삭제됩니다. 다음 릴리스에서 수정하는 것이 목표입니다.

#### Linux

- 바인드 마운트에 있는 파일의 소유권을 변경하면 실패합니다. 호스트와 Docker Engine이 실행되는 VM 사이의 파일 공유를 구현한 방식 때문입니다. 다음 릴리스에서 이 문제를 해결하는 것이 목표입니다.

## 4.7.1

*2022-04-19*

### 버그 수정과 개선

#### 모든 플랫폼

- Quick Start Guide의 마지막 화면에서 발생하던 비정상 종료를 수정했습니다.

#### Windows

- 심볼릭 링크 오류로 업데이트가 실패하던 버그를 수정했습니다. [docker/for-win#12650](https://github.com/docker/for-win/issues/12650) 문제를 해결합니다.
- Windows 컨테이너 모드를 사용할 수 없던 버그를 수정했습니다. [docker/for-win#12652](https://github.com/docker/for-win/issues/12652) 문제를 해결합니다.

## 4.7.0

*2022-04-07*

### 새 기능

- 이제 IT 관리자가 명령줄을 사용하여 Docker Desktop을 원격으로 설치할 수 있습니다.
- Docker 소프트웨어 자재 명세서(SBOM) CLI 플러그인을 추가했습니다. 이 새 CLI 플러그인으로 Docker 이미지의 SBOM을 생성할 수 있습니다.
- 새 Kubernetes 클러스터에 `dockershim` 대신 [cri-dockerd](https://github.com/Mirantis/cri-dockerd)를 사용합니다. 사용자 관점에서는 달라지는 것이 없으며 Kubernetes 컨테이너는 이전처럼 Docker Engine에서 실행됩니다. `cri-dockerd`를 사용하면 Kubernetes가 다른 컨테이너 런타임을 제어할 때와 같은 인터페이스인 표준 [Container Runtime Interface](https://github.com/kubernetes/cri-api#readme)로 Docker 컨테이너를 관리할 수 있습니다. 자세한 내용은 [Dockershim의 미래는 cri-dockerd](https://www.mirantis.com/blog/the-future-of-dockershim-is-cri-dockerd/)를 참고하세요.

### 업데이트

- [Docker Engine v20.10.14](../engine/release-notes/20.10.md#201014)
- [Compose v2.4.1](https://github.com/docker/compose/releases/tag/v2.4.1)
- [Buildx 0.8.2](https://github.com/docker/buildx/releases/tag/v0.8.2)
- [containerd v1.5.11](https://github.com/containerd/containerd/releases/tag/v1.5.11)
- [Go 1.18](https://golang.org/doc/go1.18)

### 보안

- [CVE-2022-24769](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2022-24769)를 해결하기 위해 Docker Engine을 v20.10.14로 업데이트했습니다
- [CVE-2022-24769](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2022-24769)를 해결하기 위해 containerd를 v1.5.11로 업데이트했습니다

### 버그 수정과 개선

#### 모든 플랫폼

- 실패가 한 번 발생하면 Registry Access Management 정책이 다시는 새로 고쳐지지 않던 버그를 수정했습니다.
- 이제 UI의 로그와 터미널이 OS의 라이트 모드와 다크 모드 테마를 따릅니다.
- 다중 선택 확인란으로 여러 볼륨을 한 번에 쉽게 정리할 수 있습니다.
- 로그인 피드백을 개선했습니다.

#### Mac

- Docker Desktop이 가끔 빈 흰색 화면을 표시하던 문제를 수정했습니다. [docker/for-mac#6134](https://github.com/docker/for-mac/issues/6134) 문제를 해결합니다.
- Hyperkit을 사용할 때 절전 모드에서 깨어난 후 gettimeofday() 성능이 떨어지던 문제를 수정했습니다. [docker/for-mac#3455](https://github.com/docker/for-mac/issues/3455) 문제를 해결합니다.
- 파일 공유에 `osxfs`를 사용하면 시작하는 동안 Docker Desktop이 응답하지 않던 문제를 수정했습니다.

#### Windows

- 볼륨 제목을 수정했습니다. [docker/for-win#12616](https://github.com/docker/for-win/issues/12616) 문제를 해결합니다.
- Docker Desktop을 다시 시작하거나 Windows 컨테이너로 전환한 후 Docker 명령이 작동하지 않던 WSL 2 통합의 버그를 수정했습니다.

## 4.6.1

*2022-03-22*

### 업데이트

- [Buildx 0.8.1](https://github.com/docker/buildx/releases/tag/v0.8.1)

### 버그 수정과 개선

- vpnkit-forwarder가 헛돌면서 로그를 오류 메시지로 채우던 것을 방지했습니다.
- HTTP 프록시가 설정되지 않았을 때의 진단 정보 업로드를 수정했습니다. [docker/for-mac#6234](https://github.com/docker/for-mac/issues/6234) 문제를 해결합니다.
- 자가 진단에서 잘못 보고되던 "vm is not running" 오류를 제거했습니다. [docker/for-mac#6233](https://github.com/docker/for-mac/issues/6233) 문제를 해결합니다.

## 4.6.0

*2022-03-14*

### 새 기능

#### 모든 플랫폼

- 이제 Docker Desktop 대시보드의 볼륨 관리 기능에서 다중 선택 확인란을 사용해 볼륨을 효율적으로 정리할 수 있습니다.

#### Mac

- Docker Desktop 4.6.0에서는 macOS 사용자가 VirtioFS라는 새로운 실험적 파일 공유 기술을 활성화할 수 있습니다. 테스트에서 VirtioFS는 호스트와 VM 사이에 변경 사항을 동기화하는 시간을 크게 줄여 성능을 상당히 개선하는 것으로 나타났습니다. 자세한 내용은 [VirtioFS](settings-and-maintenance/settings.md#beta-features)를 참고하세요.

### 업데이트

#### 모든 플랫폼

- [Docker Engine v20.10.13](../engine/release-notes/20.10.md#201013)
- [Compose v2.3.3](https://github.com/docker/compose/releases/tag/v2.3.3)
- [Buildx 0.8.0](https://github.com/docker/buildx/releases/tag/v0.8.0)
- [containerd v1.4.13](https://github.com/containerd/containerd/releases/tag/v1.4.13)
- [runc v1.0.3](https://github.com/opencontainers/runc/releases/tag/v1.0.3)
- [Go 1.17.8](https://golang.org/doc/go1.17)
- [Linux 커널 5.10.104](https://hub.docker.com/layers/docker/for-desktop-kernel/5.10.104-379cadd2e08e8b25f932380e9fdaab97755357b3/images/sha256-7753b60f4544e5c5eed629d12151a49c8a4b48d98b4fb30e4e65cecc20da484d?context=explore)

### 보안

#### 모든 플랫폼

- "Dirty Pipe"라고도 하는 [CVE-2022-0847](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2022-0847)을 수정했습니다. 공격자가 컨테이너 안에서 호스트에 있는 컨테이너 이미지의 파일을 수정할 수 있는 문제였습니다.
    WSL 2 백엔드를 사용한다면 `wsl --update`를 실행하여 WSL 2를 업데이트해야 합니다.

#### Windows

- Docker Desktop을 설치하거나 업데이트하는 동안 관리자가 쓸 수 있는 시스템의 모든 파일을 공격자가 덮어쓸 수 있던 [CVE-2022-26659](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2022-26659)를 수정했습니다.

#### Mac

- [Qemu 6.2.0](https://wiki.qemu.org/ChangeLog/6.2)

### 버그 수정과 개선

#### 모든 플랫폼

- HTTPS 프록시가 설정되었을 때의 진단 정보 업로드를 수정했습니다.
- 시스템 트레이 메뉴에서 업데이트를 확인하면 Software updates 설정 섹션이 열리도록 했습니다.

#### Mac

- Docker Desktop을 시작한 후 시스템 트레이 메뉴에 일부 메뉴 항목이 표시되지 않던 것을 수정했습니다. [docker/for-mac#6192](https://github.com/docker/for-mac/issues/6192) 문제를 해결합니다.
- Docker Desktop이 더 이상 백그라운드에서 시작되지 않던 회귀를 수정했습니다. [docker/for-mac#6167](https://github.com/docker/for-mac/issues/6167) 문제를 해결합니다.
- Docker Desktop Dock 아이콘이 없던 것을 수정했습니다. [docker/for-mac#6173](https://github.com/docker/for-mac/issues/6173) 문제를 해결합니다.
- 실험적 `virtualization.framework`를 사용할 때 더 빨라진 블록 장치 접근을 사용합니다. [벤치마크](https://github.com/docker/roadmap/issues/7#issuecomment-1050626886)를 참고하세요.
- 별도 설정 없이도 더 나은 성능을 내도록 기본 VM 메모리 할당량을 물리 메모리의 절반(최소 2 GB, 최대 8 GB)으로 늘렸습니다.

#### Windows

- 명령줄에서는 Docker Desktop이 정상 작동하는데도 UI가 계속 `starting` 상태에 멈춰 있던 것을 수정했습니다.
- Docker Desktop 시스템 트레이 아이콘이 없던 것을 수정했습니다 [docker/for-win#12573](https://github.com/docker/for-win/issues/12573)
- 최신 5.10.60.1 커널을 사용하는 WSL 2에서의 Registry Access Management를 수정했습니다.
- WSL 2 환경에서 시작한 Compose 애플리케이션의 컨테이너를 선택하면 UI가 비정상 종료되던 것을 수정했습니다. [docker/for-win#12567](https://github.com/docker/for-win/issues/12567) 문제를 해결합니다.
- Quick Start Guide의 터미널에서 텍스트를 복사하는 기능을 수정했습니다. [docker/for-win#12444](https://github.com/docker/for-win/issues/12444) 문제를 해결합니다.

### 알려진 문제

#### Mac

- VirtioFS를 활성화하면 서로 다른 Unix 사용자 ID로 프로세스를 실행하는 컨테이너에서 캐싱 문제가 발생할 수 있습니다. 예를 들어 `root`로 실행되는 프로세스가 파일을 조회한 직후 `nginx` 사용자로 실행되는 다른 프로세스가 같은 파일에 접근하려고 하면 `nginx` 프로세스에 "Permission Denied" 오류가 발생합니다.

## 4.5.1

*2022-02-15*

### 버그 수정과 개선

#### Windows

- 새로 설치하면 WSL 2 대신 Hyper-V 백엔드가 기본값이 되던 문제를 수정했습니다.
- 시스템 트레이 메뉴를 사라지게 하던 Docker Desktop 대시보드의 비정상 종료를 수정했습니다.

Windows Home에서 Docker Desktop을 실행 중이라면 4.5.1을 설치할 때 자동으로 WSL 2로 다시 전환됩니다. 다른 버전의 Windows를 실행 중이고 Docker Desktop에서 WSL 2 백엔드를 사용하려면 **Settings > General** 섹션에서 **Use the WSL 2 based engine** 옵션을 활성화하여 수동으로 전환해야 합니다.
또는 `%APPDATA%\Docker\settings.json`에 있는 Docker Desktop 설정 파일을 편집하여 `wslEngineEnabled` 필드의 값을 직접 `true`로 바꿀 수 있습니다.

## 4.5.0

*2022-02-10*

### 새 기능

- Docker Desktop 4.5.0에서는 모든 운영 체제에서 일관된 사용자 경험을 제공하는 새 버전의 Docker 메뉴를 도입합니다. 자세한 내용은 블로그 글 [Docker Desktop 4.5의 새로운 Docker 메뉴와 개선된 릴리스 주요 내용](https://www.docker.com/blog/new-docker-menu-improved-release-highlights-with-docker-desktop-4-5/)을 참고하세요
- 이제 'docker version' 출력에 컴퓨터에 설치된 Docker Desktop의 버전이 표시됩니다.

### 업데이트

- [Amazon ECR Credential Helper v0.6.0](https://github.com/awslabs/amazon-ecr-credential-helper/releases/tag/v0.6.0)

### 보안

#### Mac

- Docker Desktop을 이용하여 허용된 공유 폴더 목록을 우회하고 컨테이너에서 호스트의 모든 사용자 파일에 접근할 수 있던 [CVE-2021-44719](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2021-44719)를 수정했습니다.

#### Windows

- Docker Desktop에서 공격자가 임의의 파일을 옮길 수 있던 [CVE-2022-23774](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2022-23774)를 수정했습니다.

### 버그 수정과 개선

#### 모든 플랫폼

- 사용자가 Docker Desktop을 종료했다가 다시 시작하면 로그인하라는 메시지가 잘못 표시되던 문제를 수정했습니다.
- Linux에서 `fs.inotify.max_user_watches=1048576`과 `fs.inotify.max_user_instances=8192`를 설정하여 파일 시스템 감시(inotify) 한도를 늘렸습니다. [docker/for-mac#6071](https://github.com/docker/for-mac/issues/6071) 문제를 해결합니다.

#### Mac

- `osxfs`를 사용하면서 VM과 공유하는 호스트 디렉터리가 없을 때 시작하는 동안 VM이 응답하지 않던 문제를 수정했습니다.
- 다른 버전의 Docker Compose로 시작한 Docker Compose 애플리케이션을 Docker Desktop 대시보드에서 중지할 수 없던 문제를 수정했습니다. 예를 들어 V1에서 Docker Compose 애플리케이션을 시작한 다음 Docker Compose V2로 전환하면 Docker Compose 애플리케이션을 중지하려는 시도가 실패했습니다.
- 사용자가 Docker Desktop을 종료했다가 다시 시작하면 로그인하라는 메시지가 잘못 표시되던 문제를 수정했습니다.
- **About Docker Desktop** 창이 더 이상 작동하지 않던 문제를 수정했습니다.
- 시작 문제를 수정하기 위해 Mac M1에서 CPU 수를 8개로 제한합니다. [docker/for-mac#6063](https://github.com/docker/for-mac/issues/6063) 문제를 해결합니다.

#### Windows

- Compose 앱은 버전 2로 시작했지만 대시보드는 버전 1만 처리하던 것과 관련된 문제를 수정했습니다

### 알려진 문제

#### Windows

Docker Desktop 4.5.0을 처음부터 새로 설치하면 Docker Desktop이 WSL 2 대신 Hyper-V 백엔드를 기본으로 사용하는 버그가 있습니다. Windows Home에서는 WSL 2가 유일하게 지원되는 백엔드이므로 Windows Home 사용자는 Docker Desktop을 시작할 수 없습니다. 이 문제를 우회하려면 컴퓨터에서 4.5.0을 제거한 다음 Docker Desktop 4.5.1 이상 버전을 다운로드하여 설치해야 합니다. 또는 `%APPDATA%\Docker\settings.json`에 있는 Docker Desktop settings.json 파일을 편집하여 `wslEngineEnabled` 필드의 값을 직접 `true`로 바꿀 수 있습니다.

## 4.4.4

*2022-01-24*

### 버그 수정과 개선

#### Windows

- WSL 2에서의 로그인을 수정했습니다. [docker/for-win#12500](https://github.com/docker/for-win/issues/12500) 문제를 해결합니다.

### 알려진 문제

#### Windows

- 브라우저로 로그인한 후 **Proceed to Desktop**을 클릭해도 가끔 대시보드가 앞으로 나오지 않습니다.
- 로그인한 후 대시보드가 포커스를 받으면 배경 창을 클릭해도 가끔 대시보드가 계속 맨 앞에 머뭅니다. 우회 방법으로, 다른 애플리케이션 창을 클릭하기 전에 대시보드를 먼저 클릭해야 합니다.
- `registry.json` 파일로 조직 제한을 활성화하면 이번 주의 팁이 필수 로그인 대화 상자 위에 표시됩니다.

## 4.4.3

*2022-01-14*

### 버그 수정과 개선

#### Windows

- 대시보드가 최소화되었거나 포커스가 없을 때도 단축키를 가로채는 것을 막기 위해 대시보드 단축키를 비활성화했습니다. [docker/for-win#12495](https://github.com/docker/for-win/issues/12495) 문제를 해결합니다.

### 알려진 문제

#### Windows

- 브라우저로 로그인한 후 **Proceed to Desktop**을 클릭해도 가끔 대시보드가 앞으로 나오지 않습니다.
- 로그인한 후 대시보드가 포커스를 받으면 배경 창을 클릭해도 가끔 대시보드가 계속 맨 앞에 머뭅니다. 우회 방법으로, 다른 애플리케이션 창을 클릭하기 전에 대시보드를 먼저 클릭해야 합니다.
- `registry.json` 파일로 조직 제한을 활성화하면 이번 주의 팁이 필수 로그인 대화 상자 위에 표시됩니다.

## 4.4.2

*22-01-13*

### 새 기능

- Auth0와 싱글 사인온을 이용한 쉽고 안전한 로그인

    - 싱글 사인온: 이제 Docker Business 구독 사용자는 자신의 ID 공급자(IdP)로 인증하여 Docker에 접근하도록 SSO를 구성할 수 있습니다. 자세한 내용은 [싱글 사인온](../security/authentication/single-sign-on/index.md)을 참고하세요.
    - 이제 Docker Desktop에 로그인할 때 브라우저를 거치므로 비밀번호 관리자의 자동 입력 기능을 모두 활용할 수 있습니다.

### 업그레이드

- [Docker Engine v20.10.12](../engine/release-notes/20.10.md#201012)
- [Compose v2.2.3](https://github.com/docker/compose/releases/tag/v2.2.3)
- [Kubernetes 1.22.5](https://github.com/kubernetes/kubernetes/releases/tag/v1.22.5)
- [docker scan v0.16.0](https://github.com/docker/scan-cli-plugin/releases/tag/v0.16.0)

### 보안

- 현재 Docker Desktop 버전 4.3.0 또는 4.3.1을 사용하는 사용자에게 영향을 주는 [CVE-2021-45449](../security/security-announcements.md#cve-2021-45449)를 수정했습니다.

Docker Desktop 버전 4.3.0과 4.3.1에는 로그인하는 동안 사용자 컴퓨터의 로그에 민감한 정보(액세스 토큰 또는 비밀번호)를 남길 수 있는 버그가 있습니다.
Docker Desktop 4.3.0, 4.3.1을 사용하고 있고 4.3.0, 4.3.1을 사용하는 동안 로그인한 적이 있는 사용자만 영향을 받습니다. 이 데이터를 얻으려면 사용자의 로컬 파일에 접근할 수 있어야 합니다.

### 버그 수정과 개선

#### 모든 플랫폼

- `registry.json`의 `allowedOrgs` 필드에 조직이 두 개 이상 있으면 Docker Desktop이 오류를 표시합니다. 개발자 그룹마다 다른 조직을 사용한다면 그룹마다 별도의 `registry.json` 파일을 프로비저닝해야 합니다.
- 컨테이너 이름 구분자를 `-`에서 `_`로 되돌리던 Compose의 회귀를 수정했습니다. [docker/compose-switch](https://github.com/docker/compose-switch/issues/24) 문제를 해결합니다.

#### Mac

- 대시보드의 컨테이너 메모리 통계를 수정했습니다. [docker/for-mac/#4774](https://github.com/docker/for-mac/issues/6076) 문제를 해결합니다.
- `settings.json`에 사용 중단된 옵션 `"deprecatedCgroupv1": true`를 추가했습니다. 이 옵션은 Linux 환경을 다시 cgroups v1로 전환합니다. 소프트웨어에 cgroups v1이 필요하다면 cgroups v2와 호환되도록 업데이트해야 합니다. cgroups v1은 계속 작동하겠지만 앞으로 나올 일부 기능은 cgroups v2에 의존할 가능성이 높습니다. 일부 Linux 커널 버그가 cgroups v2에서만 수정될 수도 있습니다.
- Docker Desktop을 일시 중지한 후 컴퓨터를 절전 모드로 전환하면, 컴퓨터가 절전 모드에서 깨어난 다음 Docker Desktop이 일시 중지 상태에서 재개되지 못하던 문제를 수정했습니다. [for-mac#6058](https://github.com/docker/for-mac/issues/6058) 문제를 해결합니다.

#### Windows

- `Reset to factory defaults`를 실행해도 더 이상 Docker Desktop이 종료되지 않습니다.

### 알려진 문제

#### 모든 플랫폼

- `registry.json` 파일로 조직 제한을 활성화하면 이번 주의 팁이 필수 로그인 대화 상자 위에 표시됩니다.

#### Windows

- 브라우저에서 로그인한 후 **Proceed to Desktop**을 클릭해도 가끔 대시보드가 앞으로 나오지 않습니다.
- 로그인한 후 대시보드가 포커스를 받으면 배경 창을 클릭해도 가끔 대시보드가 계속 맨 앞에 머뭅니다. 우회 방법으로, 다른 애플리케이션 창을 클릭하기 전에 대시보드를 먼저 클릭해야 합니다.
- 대시보드가 열려 있으면 포커스가 없거나 최소화되어 있어도 키보드 단축키(예: 다시 시작하는 ctrl-r)를 계속 가로챕니다

## 4.3.2

*2021-12-21*

### 보안

- 현재 Docker Desktop 버전 4.3.0 또는 4.3.1을 사용하는 사용자에게 영향을 주는 [CVE-2021-45449](../security/security-announcements.md#cve-2021-45449)를 수정했습니다.

Docker Desktop 버전 4.3.0과 4.3.1에는 로그인하는 동안 사용자 컴퓨터의 로그에 민감한 정보(액세스 토큰 또는 비밀번호)를 남길 수 있는 버그가 있습니다.
Docker Desktop 4.3.0, 4.3.1을 사용하고 있고 4.3.0, 4.3.1을 사용하는 동안 로그인한 적이 있는 사용자만 영향을 받습니다. 이 데이터를 얻으려면 사용자의 로컬 파일에 접근할 수 있어야 합니다.

### 업그레이드

[docker scan v0.14.0](https://github.com/docker/scan-cli-plugin/releases/tag/v0.14.0)

### 보안

**Log4j 2 CVE-2021-44228**: `docker scan` CLI 플러그인을 업데이트했습니다. 이 새 버전의 `docker scan`은 [Log4j 2 CVE-2021-44228](https://nvd.nist.gov/vuln/detail/CVE-2021-44228)과 [Log4j 2 CVE-2021-45046](https://nvd.nist.gov/vuln/detail/CVE-2021-45046)을 탐지할 수 있습니다

자세한 내용은 블로그 글 [Apache Log4j 2 CVE-2021-44228](https://www.docker.com/blog/apache-log4j-2-cve-2021-44228/)을 참고하세요.

## 4.3.1

*2021-12-11*

### 업그레이드

[docker scan v0.11.0](https://github.com/docker/scan-cli-plugin/releases/tag/v0.11.0)

### 보안

**Log4j 2 CVE-2021-44228**: `docker scan` CLI 플러그인을 업데이트했습니다. Docker Desktop 4.3.0 이하 버전에 포함된 이전 버전의 `docker scan`은 [Log4j 2 CVE-2021-44228](https://nvd.nist.gov/vuln/detail/CVE-2021-44228)을 탐지할 수 없습니다.

자세한 내용은 블로그 글 [Apache Log4j 2 CVE-2021-44228](https://www.docker.com/blog/apache-log4j-2-cve-2021-44228/)을 참고하세요.

## 4.3.0

*2021-12-02*

### 업그레이드

- [Docker Engine v20.10.11](../engine/release-notes/20.10.md#201011)
- [containerd v1.4.12](https://github.com/containerd/containerd/releases/tag/v1.4.12)
- [Buildx 0.7.1](https://github.com/docker/buildx/releases/tag/v0.7.1)
- [Compose v2.2.1](https://github.com/docker/compose/releases/tag/v2.2.1)
- [Kubernetes 1.22.4](https://github.com/kubernetes/kubernetes/releases/tag/v1.22.4)
- [Docker Hub Tool v0.4.4](https://github.com/docker/hub-tool/releases/tag/v0.4.4)
- [Go 1.17.3](https://golang.org/doc/go1.17)

### 버그 수정과 사소한 변경

#### 모든 플랫폼

- 호스트가 인터넷에 연결되어 있지 않으면 표시되는 자가 진단 경고를 추가했습니다.
- Volumes UI의 Save As 옵션으로 볼륨의 파일을 저장할 수 없던 문제를 수정했습니다. [docker/for-win#12407](https://github.com/docker/for-win/issues/12407) 문제를 해결합니다.
- 이제 Docker Desktop이 cgroupv2를 사용합니다. 컨테이너에서 `systemd`를 실행해야 한다면 다음과 같이 하세요.

    - 사용하는 `systemd` 버전이 cgroupv2를 지원하는지 확인합니다. [`systemd` 247 이상이어야 합니다](https://github.com/systemd/systemd/issues/19760#issuecomment-851565075). `centos:7` 이미지는 `centos:8`로 업그레이드하는 것을 고려하세요.
    - `systemd`를 실행하는 컨테이너에는 다음 옵션이 필요합니다. [`--privileged --cgroupns=host -v /sys/fs/cgroup:/sys/fs/cgroup:rw`](https://serverfault.com/questions/1053187/systemd-fails-to-run-in-a-docker-container-when-using-cgroupv2-cgroupns-priva)

#### Mac

- Apple silicon용 Docker Desktop은 선택적으로 사용하는 명령줄 도구 세 개를 제외하면 더 이상 Rosetta 2가 필요하지 않습니다.

#### Windows

- 홈 디렉터리 경로에 정규 표현식에서 사용하는 문자가 있으면 Docker Desktop이 시작하는 동안 실패하던 문제를 수정했습니다. [docker/for-win#12374](https://github.com/docker/for-win/issues/12374) 문제를 해결합니다.

### 알려진 문제

Hyper-V 기반 컴퓨터에서 Docker Desktop 대시보드가 컨테이너 메모리 사용량을 0으로 잘못 표시합니다. 우회 방법으로 명령줄에서 [`docker stats`](../reference/cli/docker/container/stats.md) 명령을 사용하여 실제 메모리 사용량을 볼 수 있습니다. [docker/for-mac#6076](https://github.com/docker/for-mac/issues/6076)을 참고하세요.

### 사용 중단

- 다음 내부 DNS 이름은 사용 중단되었으며 이후 릴리스에서 제거됩니다. `docker-for-desktop`, `docker-desktop`, `docker.for.mac.host.internal`, `docker.for.mac.localhost`, `docker.for.mac.gateway.internal`. 이제 `host.docker.internal`, `vm.docker.internal`, `gateway.docker.internal`을 사용해야 합니다.
- 제거됨: 사용자 지정 RBAC 규칙은 모든 서비스 계정에 `cluster-admin` 권한을 부여하므로 Docker Desktop에서 제거했습니다. [docker/for-mac/#4774](https://github.com/docker/for-mac/issues/4774) 문제를 해결합니다.

## 4.2.0

*2021-11-09*

### 새 기능

**일시 중지/재개**: 이제 Docker Desktop을 사용하지 않을 때 세션을 일시 중지하여 컴퓨터의 CPU 리소스를 절약할 수 있습니다.

- [Docker 공개 로드맵#226](https://github.com/docker/roadmap/issues/226)을 제공합니다

**소프트웨어 업데이트**: 이제 Docker Personal과 Docker Pro를 포함한 모든 Docker 구독 사용자가 자동 업데이트 확인을 끄는 옵션을 사용할 수 있습니다. 업데이트 관련 설정은 모두 **Software Updates** 섹션으로 옮겼습니다.

- [Docker 공개 로드맵#228](https://github.com/docker/roadmap/issues/228)을 제공합니다

**창 관리**: Docker Desktop을 닫았다가 다시 열어도 Docker Desktop 대시보드 창의 크기와 위치가 유지됩니다.

### 업그레이드

- [Docker Engine v20.10.10](../engine/release-notes/20.10.md#201010)
- [containerd v1.4.11](https://github.com/containerd/containerd/releases/tag/v1.4.11)
- [runc v1.0.2](https://github.com/opencontainers/runc/releases/tag/v1.0.2)
- [Go 1.17.2](https://golang.org/doc/go1.17)
- [Compose v2.1.1](https://github.com/docker/compose/releases/tag/v2.1.1)
- [docker-scan 0.9.0](https://github.com/docker/scan-cli-plugin/releases/tag/v0.9.0)

### 버그 수정과 사소한 변경

#### 모든 플랫폼

- 개선: 이제 자가 진단이 호스트 IP와 `docker networks` 사이의 중복도 확인합니다.
- Docker Desktop 대시보드에서 사용 가능한 업데이트를 알리는 표시기의 위치를 수정했습니다.

#### Mac

- 치명적 오류 대화 상자에서 **Exit**를 클릭하면 Docker Desktop이 응답하지 않던 문제를 수정했습니다.
- 호스트의 디렉터리 위에 `docker volume`을 바인드 마운트한 사용자에게 드물게 발생하던 시작 실패를 수정했습니다. 이 수정은 해당 호스트 디렉터리에 사용자가 직접 추가한 `DENY DELETE` ACL 항목이 있으면 그것도 제거합니다.
- 업그레이드할 때 `Docker.qcow2` 파일을 무시하고 새 `Docker.raw`를 대신 사용하여 컨테이너와 이미지가 사라지던 버그를 수정했습니다. (이전 버그 때문에) 시스템에 두 파일이 모두 있으면 최근 컨테이너와 이미지가 다시 사라지지 않도록 가장 최근에 수정된 파일을 사용합니다. 이전 `Docker.qcow2`를 강제로 사용하려면 더 새로운 `Docker.raw` 파일을 삭제하세요. [docker/for-mac#5998](https://github.com/docker/for-mac/issues/5998) 문제를 해결합니다.
- 종료하는 동안 하위 프로세스가 예기치 않게 실패하여 예상치 못한 치명적 오류 팝업이 나타날 수 있던 버그를 수정했습니다. [docker/for-mac#5834](https://github.com/docker/for-mac/issues/5834) 문제를 해결합니다.

#### Windows

- 치명적 오류 대화 상자에서 Exit를 클릭하면 Docker Desktop이 가끔 멈추던 것을 수정했습니다.
- 업데이트를 다운로드했지만 아직 적용하지 않았을 때 **Download update** 팝업이 자주 표시되던 문제를 수정했습니다 [docker/for-win#12188](https://github.com/docker/for-win/issues/12188).
- 새 업데이트를 설치할 때 애플리케이션이 종료될 시간을 갖기 전에 강제로 종료되던 것을 수정했습니다.
- 수정됨: 이제 사용자가 필수 서비스(예: LanmanServer)를 시작하지 못하게 하는 그룹 정책이 있어도 Docker Desktop을 설치할 수 있습니다 [docker/for-win#12291](https://github.com/docker/for-win/issues/12291).

## 4.1.1

*2021-10-12*

### 버그 수정과 사소한 변경

#### Mac

> 4.1.0에서 업그레이드할 때는 Docker 메뉴가 **Update and restart**로 바뀌지 않으므로, 다운로드가 끝날 때까지(아이콘이 바뀝니다) 기다린 다음 **Restart**를 선택하면 됩니다. 이 버그는 4.1.1에서 수정되어 이후 업그레이드부터 적용됩니다.

- 업그레이드할 때 `Docker.qcow2` 파일을 무시하고 새 `Docker.raw`를 대신 사용하여 컨테이너와 이미지가 사라지던 버그를 수정했습니다. (이전 버그 때문에) 시스템에 두 파일이 모두 있으면 최근 컨테이너와 이미지가 다시 사라지지 않도록 가장 최근에 수정된 파일을 사용합니다. 이전 `Docker.qcow2`를 강제로 사용하려면 더 새로운 `Docker.raw` 파일을 삭제하세요. [docker/for-mac#5998](https://github.com/docker/for-mac/issues/5998) 문제를 해결합니다.
- Docker Desktop 대시보드의 **Settings** 버튼과 **Software update** 버튼 사이에서 업데이트 알림 오버레이가 가끔 동기화되지 않던 것을 수정했습니다.
- 새로 다운로드한 Docker Desktop 업데이트를 설치하는 메뉴 항목을 수정했습니다. 업데이트를 설치할 준비가 되면 **Restart** 옵션이 **Update and restart**로 바뀝니다.

#### Windows

- 일부 배포판(예: Arch 또는 Alpine)의 WSL 2 통합에서 발생하던 회귀를 수정했습니다. [docker/for-win#12229](https://github.com/docker/for-win/issues/12229) 문제를 해결합니다
- 대시보드의 Settings 버튼과 Software update 버튼 사이에서 업데이트 알림 오버레이가 가끔 동기화되지 않던 것을 수정했습니다.

## 4.1.0

*2021-09-30*

### 새 기능

- **소프트웨어 업데이트**: 이제 Settings 탭에 Docker Desktop 업데이트를 관리하는 새 섹션이 있습니다. **Software Updates** 섹션은 새 업데이트가 있을 때마다 알려 주며, 업데이트를 다운로드하거나 새 버전에 포함된 내용을 볼 수 있습니다.
- **Compose V2** 이제 General 설정에서 Docker Compose V2 사용 여부를 지정할 수 있습니다.
- **볼륨 관리**: 이제 Docker Personal을 포함한 모든 구독 사용자가 볼륨 관리를 사용할 수 있습니다. [Docker 공개 로드맵#215](https://github.com/docker/roadmap/issues/215)를 제공합니다

### 업그레이드

- [Compose V2](https://github.com/docker/compose/releases/tag/v2.0.0)
- [Buildx 0.6.3](https://github.com/docker/buildx/releases/tag/v0.6.3)
- [Kubernetes 1.21.5](https://github.com/kubernetes/kubernetes/releases/tag/v1.21.5)
- [Go 1.17.1](https://github.com/golang/go/releases/tag/go1.17.1)
- [Alpine 3.14](https://alpinelinux.org/posts/Alpine-3.14.0-released.html)
- [Qemu 6.1.0](https://wiki.qemu.org/ChangeLog/6.1)
- 기본 배포판을 debian:bullseye로 업그레이드

### 버그 수정과 사소한 변경

#### Windows

- 맬웨어 방지 소프트웨어가 반응하던 것과 관련된 버그를 수정했습니다. 자가 진단이 `net.exe` 유틸리티를 호출하지 않습니다.
- 자가 진단에서 WSL 2 Linux VM의 파일 시스템 손상을 수정했습니다. 이 손상은 [microsoft/WSL#5895](https://github.com/microsoft/WSL/issues/5895) 때문에 발생할 수 있습니다.
- `SeSecurityPrivilege` 요구 사항 문제를 수정했습니다. [docker/for-win#12037](https://github.com/docker/for-win/issues/12037)을 참고하세요.
- CLI 컨텍스트 전환과 UI의 동기화를 수정했습니다. [docker/for-win#11721](https://github.com/docker/for-win/issues/11721)을 참고하세요.
- 유휴 네트워크 연결 타임아웃을 비활성화하거나 연장할 수 있도록 `settings.json`에 `vpnKitMaxPortIdleTime` 키를 추가했습니다.
- 종료할 때 발생하던 비정상 종료를 수정했습니다. [docker/for-win#12128](https://github.com/docker/for-win/issues/12128)을 참고하세요.
- WSL 2 배포판에서 CLI 도구를 사용할 수 없던 버그를 수정했습니다.
- panic.log의 접근 권한 때문에 Linux 컨테이너에서 Windows 컨테이너로 전환하는 작업이 멈추던 것을 수정했습니다. [for-win#11899](https://github.com/docker/for-win/issues/11899)를 참고하세요.

### 알려진 문제

#### Windows

ArchWSL 같은 일부 WSL 기반 배포판에서 4.1.0으로 업그레이드하면 Docker Desktop이 시작되지 않을 수 있습니다. [docker/for-win#12229](https://github.com/docker/for-win/issues/12229)를 참고하세요

## 4.0.1

*2021-09-13*

### 업그레이드

- [Compose V2 RC3](https://github.com/docker/compose/releases/tag/v2.0.0-rc.3)

    - 이제 Compose v2는 github.com/docker/compose에서 호스팅됩니다.
    - `compose up --scale`로 규모를 줄일 때 발생하던 go panic을 수정했습니다.
    - `compose run --rm`에서 종료 코드를 수집하는 동안 발생하던 경쟁 상태를 수정했습니다.

### 버그 수정과 사소한 변경

#### 모든 플랫폼

- Docker Desktop 대시보드에서 복사와 붙여넣기를 사용할 수 없던 버그를 수정했습니다.

#### Windows

- Hyper-V 엔진에서 Docker Desktop이 제대로 시작되지 않던 버그를 수정했습니다. [docker/for-win#11963](https://github.com/docker/for-win/issues/11963)을 참고하세요

## 4.0.0

*2021-08-31*

### 새 기능

Docker는 개발자와 기업의 생산성과 협업을 높이고 보안을 강화하기 위해 제품 구독의 업데이트와 확장을 [발표했습니다](https://www.docker.com/blog/updating-product-subscriptions/).

업데이트된 [Docker 구독 서비스 계약](https://www.docker.com/legal/docker-subscription-service-agreement)에는 **Docker Desktop** 약관의 변경 사항이 포함되어 있습니다.

- Docker Desktop은 소규모 기업(직원 250명 미만이면서 연간 매출 1,000만 달러 미만), 개인 용도, 교육, 비상업적 오픈 소스 프로젝트에는 **계속 무료**입니다.
- 더 큰 기업에서 업무용으로 사용하려면 월 5달러부터 시작하는 유료 구독(**Pro, Team 또는 Business**)이 필요합니다.
- 이 약관의 시행일은 2021년 8월 31일입니다. Docker Desktop을 사용하기 위해 유료 구독이 필요한 사용자에게는 2022년 1월 31일까지 유예 기간이 있습니다.
- 이제 Docker Pro와 Docker Team 구독에는 Docker Desktop의 **상업적 사용이 포함**됩니다.
- 기존 Docker Free 구독의 이름이 **Docker Personal**로 바뀌었습니다.
- Docker Engine이나 다른 업스트림 **오픈 소스** Docker 또는 Moby 프로젝트에는 **변경 사항이 없습니다**.

이 변경 사항이 자신에게 어떤 영향을 주는지 알아보려면 [FAQ](https://www.docker.com/pricing/faq)를 읽어 보세요.
자세한 내용은 [Docker 구독 개요](../subscription-billing/index.md)를 참고하세요.

### 업그레이드

- [Compose V2 RC2](https://github.com/docker/compose-cli/releases/tag/v2.0.0-rc.2)

    - `compose down`에서 프로젝트 이름의 대소문자를 구분하지 않도록 수정했습니다. [docker/compose-cli#2023](https://github.com/docker/compose-cli/issues/2023)을 참고하세요
    - 정규화되지 않은 프로젝트 이름을 수정했습니다.
    - 부분 참조에서의 포트 병합을 수정했습니다.

- [Kubernetes 1.21.4](https://github.com/kubernetes/kubernetes/releases/tag/v1.21.4)

### 버그 수정과 사소한 변경

#### Mac

- git URL에서 빌드할 때 SSH를 사용할 수 없던 버그를 수정했습니다. [for-mac#5902](https://github.com/docker/for-mac/issues/5902) 문제를 해결합니다

#### Windows

- WSL 2 배포판에서 CLI 도구를 사용할 수 없던 버그를 수정했습니다.
- `panic.log`의 접근 권한 때문에 Linux 컨테이너에서 Windows 컨테이너로 전환할 때 발생하던 버그를 수정했습니다. [for-win#11899](https://github.com/docker/for-win/issues/11899)
