<!-- 원문: https://docs.docker.com/desktop/features/wsl/custom-kernels/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# WSL의 사용자 지정 커널

!!! warning "Warning"

    WSL 2의 Docker Desktop에서 사용자 지정 커널을 사용하는 것은 공식적으로 지원되지 않으며 Docker Desktop의 시작이나 작동에 문제를 일으킬 수 있습니다.

Docker Desktop은 Microsoft가 배포하는 기본 WSL 2 Linux 커널에 내장된 여러 커널 기능에 의존합니다.

하지만 경우에 따라 사용자 지정 커널을 실행해야 할 수도 있습니다. Docker Desktop은 사용자 지정 커널의 사용을 차단하지 않으며, 일부 사용자는 이를 성공적으로 사용했다고 보고했습니다.

## 사용자 지정 커널을 꼭 사용해야 하는 경우의 권장 사항

사용자 지정 커널을 사용하기로 했다면, Microsoft가 [공식 저장소](https://github.com/microsoft/WSL2-Linux-Kernel)에서 배포하는 커널 트리에서 시작한 다음 그 위에 필요한 기능을 추가하세요.

또한 다음 사항을 지키세요.

- 최신 WSL2 릴리스가 배포하는 것과 같은 커널 버전을 사용하세요. 터미널에서
    `wsl.exe --system uname -r`을 실행하면 버전을 확인할 수
    있습니다.
- 커널 빌드 환경에 `pahole`이 포함되어 있고 그 버전이 해당 커널 구성
    (`CONFIG_PAHOLE_VERSION`)에 올바르게 반영되어 있는지
    확인하세요.
