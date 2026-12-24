<!-- 원문: https://docs.docker.com/offload/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Offload

**구독:** Docker Sandboxes<br>
**요구 사항:** Docker Desktop 4.97 이상

Docker Offload는 이미 알고 있는 Docker 도구를 사용해 컨테이너 빌드와 실행을 클라우드로 오프로드할 수 있는 완전 관리형 서비스입니다. 컨테이너를 로컬 머신 대신 클라우드 샌드박스에서 실행하므로, 워크로드를 실행할 수 없는 하드웨어, 가상 데스크톱 인프라(VDI) 환경 또는 중첩 가상화를 지원하지 않는 시스템에서도 작업할 수 있습니다.

## 주요 기능

- 유지되는 클라우드 샌드박스: 컨테이너, 이미지, 볼륨이 일시 중지와 재개 후에도 유지되므로, 오래 실행되는 워크로드를 중단한 지점부터 이어 갈 수 있습니다.
- 익숙한 명령: 이미 사용하고 있는 Docker CLI와 Docker Compose 명령을 실행합니다. 명령이 실행되는 위치는 컨텍스트가 결정합니다.
- 포트 포워딩과 파일 동기화: 로컬 컨테이너에서와 마찬가지로 샌드박스에서 게시된 포트에 자신의 머신에서 접근하고 바인드 마운트된 파일로 작업할 수 있습니다.
- 안전한 통신: Docker Desktop과 클라우드 샌드박스 사이에 암호화된 터널을 사용하며, 안전한 시크릿과 이미지 풀을 지원합니다.
- 사용량 기반 결제: 샌드박스가 일시 중지된 시간이 아니라 실행된 시간에 대해 비용을 지불합니다.
- VDI 친화적: 가상 데스크톱 환경이나 중첩 가상화를 지원하지 않는 시스템에서 [Docker Desktop을 사용](../desktop/setup/vm-vdi.md)합니다.

Docker Offload는 개인 개발자를 위한 서비스이며 [Docker Sandboxes](../subscription-billing/plans/docker-agentic-platform.md) 구독에 포함되어 있습니다. 클라우드 샌드박스가 실행된 시간에 대해 비용을 지불합니다.

!!! note "Note"

    `docker offload start` 또는 Docker Desktop Dashboard 헤더의 클라우드 토글로 Docker Offload를 시작한다면, 조직에서 [Docker Offload v1](v1/index.md)을 구독하고 있는 것입니다. 최신 버전의 Docker Offload를 사용하려면 [Docker Offload의 현재 버전으로 이동하기](v1/configuration.md#move-to-the-current-version-of-docker-offload)를 참고하세요.

## 문서 둘러보기

다음 주제에서 Docker Offload에 대해 알아보고, 설정하고, 워크플로에 사용하고, 일반적인 문제를 해결하는 방법을 알아보세요.

- [빠른 시작](quickstart.md): 몇 단계만으로 Docker Offload를 시작합니다.
- [Docker Desktop 없이 설치하기](install.md): Docker Desktop을 실행하지 않는 Linux, macOS, Windows 호스트에 Docker Offload 플러그인을 설치합니다.
- [Offload 작동 방식](core-concepts.md): Docker Offload와 그 작동 방식을 알아봅니다.
- [클라우드 샌드박스 관리하기](sandboxes.md): 컨테이너를 실행하는 클라우드 샌드박스를 시작, 중지, 검사, 재개합니다.
- [사용량](usage.md): Docker Offload의 결제 방식과 지출을 모니터링하는 방법을 알아봅니다.
- [최적화](optimize.md): Docker Offload의 성능과 비용 효율성을 개선합니다.
- [문제 해결](troubleshoot.md): Docker Offload 문제를 해결하는 방법을 알아봅니다.
- [피드백](feedback.md): Docker Offload에 대한 피드백을 제공합니다.
- [CLI 레퍼런스](../reference/cli/docker/offload/index.md): 클라우드 샌드박스를 관리하는 Offload 명령과 옵션을 찾습니다.
