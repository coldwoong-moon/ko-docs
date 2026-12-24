<!-- 원문: https://docs.docker.com/compose/install/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Compose 설치 개요

이 페이지는 플랫폼과 필요에 따라 Docker Compose를 설치하는 여러 방법을 요약합니다.

## 설치 시나리오

### Docker Desktop(권장)

Docker Compose를 얻는 가장 쉽고 권장되는 방법은 Docker Desktop을 설치하는 것입니다.

Docker Desktop에는 Docker Compose와 함께 Compose의 전제 조건인 Docker Engine과 Docker CLI가 포함되어 있습니다.

Docker Desktop은 다음 플랫폼에서 사용할 수 있습니다.

- [Linux](https://docs.docker.com/desktop/setup/install/linux/)
- [Mac](https://docs.docker.com/desktop/setup/install/mac-install/)
- [Windows](https://docs.docker.com/desktop/setup/install/windows-install/)

!!! tip "Tip"

    이미 Docker Desktop을 설치했다면 Docker 메뉴에서 **About Docker Desktop**을 선택해 Compose 버전을 확인할 수 있습니다.

### 플러그인(Linux 전용)

!!! important "Important"

    이 방법은 Linux에서만 사용할 수 있습니다.

Docker Engine과 Docker CLI가 이미 설치되어 있다면 다음 방법 가운데 하나로 명령줄에서 Docker Compose 플러그인을 설치할 수 있습니다.

- [Docker의 저장소 사용하기](linux.md#install-using-the-repository)
- [수동으로 내려받아 설치하기](linux.md#install-the-plugin-manually)

### 독립 실행형(레거시)

!!! warning "Warning"

    이 설치 시나리오는 권장되지 않으며 하위 호환성을 위해서만 지원됩니다.

Linux나 Windows Server에 [독립 실행형 Docker Compose를 설치](standalone.md)할 수 있습니다.
