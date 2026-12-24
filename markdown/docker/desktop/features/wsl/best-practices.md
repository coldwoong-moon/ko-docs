<!-- 원문: https://docs.docker.com/desktop/features/wsl/best-practices/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Windows용 Docker Desktop의 WSL 2 모범 사례

이 페이지에서는 버전 요구 사항과 파일 시스템 성능을 포함하여, WSL 2를 사용해 Windows에서 Docker Desktop을 실행할 때의 권장 사항을 다룹니다.

## WSL을 최신 상태로 유지하기

항상 최신 버전의 WSL을 사용하세요.

최소한 WSL 버전 2.1.5를 사용해야 하며, 그렇지 않으면 Docker Desktop이 예상대로 작동하지 않을 수 있습니다. 또한 Enhanced Container Isolation을 사용하려면 WSL 버전 2.6 이상을 사용하는지 확인하세요. ECI는 최소 6.3.0 버전의 Linux 커널에 의존하고 WSL 2.6+는 Linux 커널 버전 6.6을 번들로 제공하기 때문에 이 버전이 필요합니다. 테스트, 개발, 문서화는 최신 커널 버전을 기준으로 합니다. 이전 버전의 WSL은 다음과 같은 문제를 일으킬 수 있습니다.

- Docker Desktop이 주기적으로 또는 업그레이드할 때 멈춤
- SCCM을 통한 배포 실패
- `vmmem.exe`가 모든 메모리를 소비함
- 네트워크 필터 정책이 특정 객체가 아니라 전역으로 적용됨
- 컨테이너에서 GPU 오류 발생

## 바인드 마운트로 파일 시스템 성능 최적화하기

파일을 바인드 마운트할 때 파일 시스템 성능을 최대한 활용하려면, Linux 컨테이너에 바인드 마운트되는 소스 코드와 기타 데이터를 Windows 파일 시스템이 아니라 Linux 파일 시스템에 저장하세요. 예를 들어 Linux 파일 시스템에서 `docker run -v <host-path>:<container-path>`를 사용하세요. [Microsoft의 권장 사항](https://learn.microsoft.com/en-us/windows/wsl/compare-versions)도 참고할 수 있습니다.

Linux 컨테이너는 원본 파일이 Linux 파일 시스템에 저장된 경우에만 파일 변경 이벤트인 "inotify 이벤트"를 받습니다. 예를 들어 일부 웹 개발 워크플로는 파일이 변경되었을 때 자동으로 다시 로드하기 위해 inotify 이벤트에 의존합니다.

Windows 호스트 파일 시스템에서 접근할 때보다 Linux 파일 시스템에서 파일을 바인드 마운트할 때 성능이 훨씬 높습니다. 따라서 `/mnt/c`가 Windows에서 마운트된 경우 `docker run -v /mnt/c/users:/users`는 피하세요.

대신 Linux 셸에서 `docker run -v ~/my-project:/sources <my-image>`와 같은 명령을 사용하세요. 여기서 `~`는 Linux 셸에 의해 `$HOME`으로 확장됩니다.

## CPU 및 메모리 사용량 제한하기

CPU나 메모리 사용량이 우려된다면 [WSL 2 유틸리티 VM](https://learn.microsoft.com/en-us/windows/wsl/wsl-config#global-configuration-options-with-wslconfig)에 할당되는 메모리, CPU, 스왑 크기에 대한 제한을 구성하세요.
