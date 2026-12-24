<!-- 원문: https://docs.docker.com/desktop/use-desktop/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Desktop 살펴보기

!!! tip "Tip"

    **Docker Desktop의 모습이 새로워졌습니다**

    Docker Desktop 버전 4.103 이상에서는 더 빠르고 깔끔한 작업 방식을 도입했습니다. 언제든지 클래식 UI로 다시 전환할 수 있습니다. Dashboard 헤더 오른쪽 위의 **Switch to classic UI** 버튼을 선택하세요.

Docker Desktop을 열면 가장 먼저 Docker Desktop Dashboard가 표시됩니다.

Dashboard는 [컨테이너](container.md), [이미지](images.md), [볼륨](volumes.md), [빌드](builds.md), [Kubernetes 리소스](kubernetes.md)를 관리할 수 있는 중앙 집중식 인터페이스를 제공합니다.

Dashboard에서는 설정과 도움말에도 빠르게 접근할 수 있으므로 Docker Desktop을 벗어날 일이 거의 없습니다. 왼쪽 위의 Quick search를 사용하면 언제든지 컨테이너, 이미지, 볼륨 또는 설정으로 바로 이동할 수 있습니다.

새 UI에서는 Dashboard 왼쪽 아래의 프로필 선택기를 사용하여 다음에 접근할 수 있습니다.

- Docker 계정 설정
- 사용량 및 결제
- 지원
- 문서

## 로그인

Docker는 Dashboard 오른쪽 위의 **Sign in** 옵션으로 로그인할 것을 권장합니다. 로그인하면 다음과 같은 이점이 있습니다.

- Docker Desktop에서 Docker Hub 저장소에 직접 접근할 수 있습니다.
- 익명 사용자보다 풀 속도 제한이 늘어납니다. [사용량 및 제한](../../docker-hub/usage/index.md)을 참고하세요.
- [Hardened Desktop](../enterprise/hardened-desktop/index.md)으로 컨테이너 기반 개발에 대한 조직의 보안 태세를 강화할 수 있습니다.

Docker Desktop은 90일이 지나거나 30일 동안 활동이 없으면 자동으로 로그아웃합니다.

관리자 접근이 제한된 대규모 기업에서는 관리자가 [로그인을 강제](../enterprise/enforce-sign-in/index.md)할 수 있습니다.

!!! tip "Tip"

    Docker가 제공하는 다른 기능을 알아보려면 [Docker의 핵심 구독](https://www.docker.com/pricing?ref=Docs&refAction=DocsDesktopSignIn)을 살펴보세요.
