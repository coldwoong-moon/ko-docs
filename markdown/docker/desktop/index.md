<!-- 원문: https://docs.docker.com/desktop/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Desktop

Docker Desktop은 컨테이너화된 애플리케이션과 마이크로서비스를 빌드하고, 공유하고, 실행할 수 있게 해 주는 Mac, Linux, Windows 환경용 원클릭 설치 애플리케이션입니다.

머신에서 컨테이너, 애플리케이션, 이미지를 직접 관리할 수 있는 간단한 인터페이스를 제공합니다.

Docker Desktop은 복잡한 설정에 드는 시간을 줄여 코드 작성에 집중할 수 있게 합니다. 포트 매핑, 파일 시스템 문제, 기타 기본 설정을 처리하며, 버그 수정과 보안 업데이트로 정기적으로 업데이트됩니다.

Docker Desktop은 선호하는 개발 도구 및 언어와 통합되며, Docker Hub를 통해 신뢰할 수 있는 이미지와 템플릿의 방대한 생태계에 접근할 수 있게 합니다. 이를 통해 팀은 개발을 가속하고, 빌드를 자동화하고, CI/CD 워크플로를 활성화하고, 공유 저장소를 통해 안전하게 협업할 수 있습니다.

!!! tip "Tip"

    **Docker Desktop의 모습이 새로워졌습니다**

    Docker Desktop 버전 4.103.0은 더 빠르고 깔끔한 작업 방식을 도입합니다. 새 대시보드 오른쪽 상단의 **Switch to classic UI** 버튼으로 클래식 UI로 돌아갈 수 있습니다.

## 주요 기능

* 여러 언어와 프레임워크로 작성된 모든 애플리케이션을 컨테이너화하여 어떤 클라우드 플랫폼에서든 공유할 수 있는 기능
* 완전한 Docker 개발 환경의 빠른 설치 및 설정
* 최신 버전의 Kubernetes 포함
* Windows에서 Linux 컨테이너와 Windows 컨테이너 사이를 전환하며 애플리케이션을 빌드할 수 있는 기능
* 빠르고 안정적인 성능
* Windows 머신에서 WSL 2를 통해 Linux에서 네이티브로 작업할 수 있는 기능
* 파일 변경 알림과 localhost 네트워크에서 실행 중인 컨테이너에 대한 손쉬운 접근을 포함한 코드 및 데이터용 볼륨 마운트

## Docker Desktop에 포함된 제품

- [Docker Engine](../engine/index.md)
- [Docker Compose](../compose/index.md)
- [Docker Build](../build/index.md)
- [Kubernetes](https://github.com/kubernetes/kubernetes/)
- [Gordon](../ai/gordon/index.md)
- [Docker Offload](../offload/index.md)
- Docker CLI 플러그인
- [Docker Scout](../scout/index.md)

## 문서 둘러보기

- Docker Desktop 설치하기: [Mac](setup/install/mac-install.md), [Windows](setup/install/windows-install.md), [Linux](setup/install/linux/index.md)에 Docker Desktop을 설치합니다.
- [Docker Desktop 알아보기](use-desktop/index.md): Docker Desktop을 둘러봅니다.
- 주요 기능 살펴보기: [네트워킹](features/networking/index.md), [Docker VMM](features/vmm/index.md), [WSL](features/wsl/index.md) 등에 대한 정보를 찾아봅니다.
- [자주 묻는 질문 살펴보기](troubleshoot-and-support/faqs/general.md): 일반 FAQ나 특정 플랫폼의 FAQ를 살펴봅니다.
- [문제 해결](troubleshoot-and-support/troubleshoot/index.md): Docker Desktop의 문제를 해결하는 방법을 알아봅니다.
- [피드백 보내기](troubleshoot-and-support/feedback.md): Docker Desktop 또는 Docker Desktop 기능에 대한 피드백을 제공합니다.
- [CLI 레퍼런스](../reference/cli/docker/desktop/index.md): 터미널에서 Docker Desktop을 관리하기 위한 명령과 옵션을 찾아봅니다.
- [엔터프라이즈용 Docker Desktop](enterprise/enterprise-deployment/index.md): Docker Desktop을 대규모로 배포하고, 개발자 환경을 보호하고, 로그인을 강제합니다.
- [릴리스 노트 보기](https://docs.docker.com/desktop/release-notes/): 새로운 기능, 개선 사항, 버그 수정에 대해 알아봅니다.
