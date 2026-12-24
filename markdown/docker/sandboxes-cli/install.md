<!-- 원문: https://docs.docker.com/sandboxes-cli/install/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Sandboxes 설치하기

로컬 또는 클라우드 샌드박스에서 AI 코딩 에이전트를 실행하려면 `sbx` CLI를 설치하세요. `sbx`를 사용하는 데 Docker Desktop이나 Docker Engine은 필요하지 않습니다. 이 가이드의 워크플로에서 클라우드 샌드박스를 사용하려면 0.45.0 이상 버전이 필요합니다.

## 사전 요구 사항

운영 체제와 프로세서 요구 사항은 CLI 설치에 적용됩니다. 하이퍼바이저와 KVM 설정은 로컬 샌드박스를 실행할 때만 필요합니다. 클라우드 계정 요구 사항은 [클라우드 샌드박스](cloud/index.md#prerequisites)를 참고하세요.

### macOS

- macOS Sonoma 버전 14 이상
- Apple silicon

### Windows

- Windows 11
- 64비트 Intel 또는 AMD 프로세서
- 로컬 샌드박스를 위한 Windows Hypervisor Platform

로컬 샌드박스를 실행하려면 관리자 권한 PowerShell 프롬프트를 열고 Windows Hypervisor Platform을 켜세요.

```powershell
Enable-WindowsOptionalFeature -Online -FeatureName HypervisorPlatform -All
```

### Linux

- Ubuntu 24.04 이상
- 64비트 Intel 또는 AMD 프로세서, 또는 64비트 Arm 프로세서
- 로컬 샌드박스의 경우 CPU에서 지원되고 켜져 있는 KVM 하드웨어 가상화, 그리고 `kvm` 그룹에 속한 사용자 계정

가상 머신이나 가상 데스크톱 인프라 환경 안에서 로컬 샌드박스를 실행하려면 해당 환경이 중첩 가상화를 지원해야 합니다. 클라우드 샌드박스에는 이 설정이 필요하지 않습니다.

로컬 샌드박스의 경우 KVM을 사용할 수 있는지 확인하세요.

```console
$ lsmod | grep kvm
```

제대로 설정되어 있으면 출력에 `kvm_intel`, `kvm_amd`, `kvm_arm64` 또는 `kvm`이 표시됩니다. 출력이 비어 있으면 `kvm-ok`를 실행하여 진단하세요. 로컬 샌드박스 런타임을 시작하려면 KVM이 필요합니다.

사용자를 `kvm` 그룹에 추가합니다.

```console
$ sudo usermod -aG kvm $USER
```

그룹 변경을 적용하려면 로그아웃했다가 다시 로그인하거나 `newgrp kvm`을 실행하세요.

### 네트워크 요구 사항

조직에서 방화벽이나 프록시로 아웃바운드 네트워크 접근을 제한하는 경우, `sbx`가 로컬 샌드박스에 대해 인증하고, 이미지를 풀하고, 진단 정보를 보고할 수 있도록 다음 도메인을 허용하세요. 클라우드 작업은 `https://api.sandboxes-cloud.docker.com`에도 연결합니다.

| 도메인                                               | 설명                    |
| ---------------------------------------------------- | ----------------------- |
| `https://login.docker.com`                           | 인증                    |
| `https://hub.docker.com`                             | Docker Hub              |
| `https://api.docker.com`                             | Docker API              |
| `https://marlin-2.docker.com`                        | 원격 측정               |
| `https://marlin-api.docker.com`                      | 원격 측정               |
| `https://registry-1.docker.io`                       | Docker 풀/푸시          |
| `https://auth.docker.io`                             | 레지스트리 인증         |
| `https://dhi.io`                                     | Docker Hardened Images  |
| `https://sbx-diagnostics.s3.us-east-1.amazonaws.com` | 진단 정보 업로드        |


## macOS에 설치하기

Homebrew를 사용하여 `sbx`를 설치합니다.

```console
$ brew trust docker/tap
$ brew install docker/tap/sbx
```

## Windows에 설치하기

### 현재 사용자용으로 설치하기

Windows Package Manager를 사용하여 `sbx`를 설치합니다.

```powershell
winget install -h Docker.sbx
```

WinGet은 사용자별 `DockerSandboxes.msi` 패키지를 `%LOCALAPPDATA%\DockerSandboxes`에 설치하고 그 `bin` 디렉터리를 사용자 `PATH`에 추가합니다. 관리자 권한 없이 설치할 수 있습니다.

### 모든 사용자용으로 설치하기

관리자가 관리하는 배포의 경우 [Docker Sandboxes 릴리스](https://github.com/docker/sbx-releases/releases)에서 `DockerSandboxesMachine.msi`를 다운로드하세요. 관리자 권한 PowerShell 프롬프트에서 패키지를 자동(silent) 설치합니다.

```powershell
msiexec.exe /i DockerSandboxesMachine.msi /quiet
```

시스템 전체용 패키지는 `%ProgramFiles%\DockerSandboxes`에 설치되고 그 `bin` 디렉터리를 시스템 `PATH`에 추가합니다.

다른 사용자 세션의 `sbx` 데몬이 설치된 파일을 사용 중이면 시스템 전체 업그레이드 시 Windows를 다시 시작해야 할 수 있습니다.

## Ubuntu에 설치하기

!!! note "Note"

    Docker는 Linux Mint와 Pop!_OS 같은 Ubuntu 파생 배포판에서 Docker Sandboxes를 테스트하거나 지원하지 않습니다. 편의 스크립트가 이러한 배포판에서 잘못된 패키지 저장소를 구성할 수 있습니다.

`sbx`를 Docker Engine과 함께 설치하거나 `sbx` 패키지만 설치할 수 있습니다.

### Docker Engine과 SBX 설치하기

`SBX=1`로 Docker의 편의 스크립트를 실행하여 Docker Engine과 `docker-sbx` 패키지를 함께 설치합니다.

```console
$ curl -fsSL https://get.docker.com | sudo SBX=1 sh
```

### SBX만 설치하기

호스트에 Docker Engine 없이 `sbx`를 설치하려면 Docker의 `apt` 저장소를 추가하고 `docker-sbx` 패키지를 설치하세요.

```console
$ curl -fsSL https://get.docker.com | sudo REPO_ONLY=1 sh
$ sudo apt install docker-sbx
```

## 릴리스 아티팩트로 설치하기

패키지나 아카이브로 `sbx`를 설치하려면 [수동 설치 지침](https://github.com/docker/sbx-releases#manual-install-from-release-artifacts)을 따르세요. Linux 릴리스 아티팩트가 제공된다고 해서 Docker가 해당 배포판을 테스트하거나 지원한다는 뜻은 아닙니다.

## 로그인

Docker에 로그인합니다.

```console
$ sbx login
```

이 명령은 Docker OAuth를 위해 브라우저를 엽니다. Docker Sandboxes가 계정을 사용하는 방식은 [왜 로그인해야 하나요?](../sandboxes/faq.md#why-do-i-need-to-sign-in)를 참고하세요.

브라우저가 없는 CI 또는 헤드리스 환경에서는 [개인 액세스 토큰으로 로그인하기](workflows/automation.md)를 참고하세요.

[Docker Sandboxes 시작하기](../sandboxes/get-started.md#start-locally)를 따라 하는 중이라면 안내로 돌아가 에이전트를 선택하세요. 시작 명령과 모델 옵션은 [CLI로 코딩 에이전트 시작하기](start.md)를 참고하세요.
