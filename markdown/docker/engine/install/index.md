<!-- 원문: https://docs.docker.com/engine/install/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Engine 설치

이 절에서는 Linux에 Docker Engine을 설치하는 방법을 설명합니다. Docker Engine은 Docker Desktop을 통해 Windows, macOS, Linux에서도 사용할 수 있습니다. Docker Desktop 설치 방법은 [Docker Desktop 개요](https://docs.docker.com/desktop/)를 참고하세요.

## 지원되는 플랫폼의 설치 절차

해당 설치 절차를 보려면 플랫폼의 링크를 클릭하세요.

| 플랫폼                                       | x86_64 / amd64 | arm64 / aarch64 | arm (32-bit) | ppc64le | s390x |
| :--------------------------------------------- | :------------: | :-------------: | :----------: | :-----: | :---: |
| [AlmaLinux](almalinux.md)                      |       ✅       |       ✅        |              |         |       |
| [CentOS](centos.md)                            |       ✅       |       ✅        |              |   ✅    |       |
| [Debian](debian.md)                            |       ✅       |       ✅        |      ✅      |   ✅    |       |
| [Fedora](fedora.md)                            |       ✅       |       ✅        |              |   ✅    |       |
| [Oracle Linux](oraclelinux.md)                 |       ✅       |       ✅        |              |         |       |
| [Raspberry Pi OS (32-bit)](raspberry-pi-os.md) |                |                 |      ⚠️      |         |       |
| [RHEL](rhel.md)                                |       ✅       |       ✅        |              |         |  ✅   |
| [Rocky Linux](rockylinux.md)                   |       ✅       |       ✅        |              |         |       |
| [Ubuntu](ubuntu.md)                            |       ✅       |       ✅        |      ✅      |   ✅    |  ✅   |
| [바이너리](binaries.md)                        |       ✅       |       ✅        |      ✅      |         |       |

### 기타 Linux 배포판

!!! note "Note"

    다음 안내가 동작할 수도 있지만, Docker는 배포판 파생 버전에서의 설치를 테스트하거나 검증하지 않습니다.

- "BunsenLabs Linux", "Kali Linux", "LMDE"(Debian 기반 Mint) 같은 Debian 파생 배포판을 사용한다면 [Debian](debian.md) 설치 안내를 따르고, 배포판의 버전을 해당하는 Debian 릴리스로 바꾸세요. 파생 버전에 해당하는 Debian 릴리스는 배포판의 문서를 참고하세요.
- 마찬가지로 "Kubuntu", "Lubuntu", "Xubuntu" 같은 Ubuntu 파생 배포판을 사용한다면 [Ubuntu](ubuntu.md) 설치 안내를 따르고, 배포판의 버전을 해당하는 Ubuntu 릴리스로 바꾸세요. 파생 버전에 해당하는 Ubuntu 릴리스는 배포판의 문서를 참고하세요.
- 일부 Linux 배포판은 자체 패키지 저장소를 통해 Docker Engine 패키지를 제공합니다. 이 패키지는 Linux 배포판의 패키지 관리자가 빌드하고 유지 관리하며, 구성이 다르거나 수정된 소스 코드로 빌드되었을 수 있습니다. Docker는 이 패키지의 릴리스에 관여하지 않으므로 이 패키지와 관련된 버그나 문제는 Linux 배포판의 이슈 트래커에 보고해야 합니다.

Docker는 Docker Engine을 수동으로 설치하기 위한 [바이너리](binaries.md)를 제공합니다. 이 바이너리는 정적으로 링크되어 있으므로 어떤 Linux 배포판에서든 사용할 수 있습니다.

## 릴리스 채널

Docker Engine에는 **stable**과 **test**라는 두 가지 업데이트 채널이 있습니다.

* **stable** 채널은 일반 공급용으로 릴리스된 최신 버전을 제공합니다.
* **test** 채널은 일반 공급 전에 테스트할 준비가 된 시험판 버전을 제공합니다.

test 채널은 주의해서 사용하세요. 시험판 버전에는 호환되지 않게 변경될 수 있는 실험적 기능과 조기 액세스 기능이 포함됩니다.

## 지원

Docker Engine은 Moby 프로젝트 관리자와 커뮤니티 구성원이 지원하는 오픈 소스 프로젝트입니다. Docker는 Docker Engine에 대한 지원을 제공하지 않습니다. Docker는 Docker Engine을 구성 요소 가운데 하나로 사용하는 Docker Desktop을 포함해 Docker 제품에 대한 지원을 제공합니다.

오픈 소스 프로젝트에 대한 정보는 [Moby 프로젝트 웹사이트](https://mobyproject.org/)를 참고하세요.

### 업그레이드 경로

패치 릴리스는 항상 해당 메이저 버전, 마이너 버전과 하위 호환됩니다.

### 라이선스

대기업(직원 250명 초과 또는 연 매출 1,000만 달러 초과)에서 Docker Desktop을 통해 얻은 Docker Engine을 상업적으로 사용하려면 [유료 구독](https://www.docker.com/pricing?ref=Docs&refAction=DocsEngineInstall)이 필요합니다. Apache License, Version 2.0. 전체 라이선스는 [LICENSE](https://github.com/moby/moby/blob/master/LICENSE)를 참고하세요.

## 보안 문제 보고하기

보안 문제를 발견하면 즉시 알려 주기를 부탁드립니다.

공개 이슈를 등록하지 마세요. 대신 security@docker.com으로 비공개로 보고서를 제출하세요.

보안 보고는 매우 감사히 받으며, Docker는 공개적으로 감사를 표할 것입니다.

## 시작하기

Docker를 설정한 뒤에는 [컨테이너화된 애플리케이션 빌드하고 공유하기](https://docs.docker.com/learn/paths/get-started-with-docker-containers/)에서 기본 사항을 배울 수 있습니다.
