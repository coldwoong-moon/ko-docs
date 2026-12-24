<!-- 원문: https://docs.docker.com/offload/v1/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Offload v1

**구독:** Docker Offload, Docker Teams or Business subscription<br>
**요구 사항:** Docker Desktop

Docker Offload v1은 조직이 구독하고, `docker offload start`나 Docker Desktop Dashboard 헤더의 토글로 시작하는 Docker Offload 버전입니다. 세션이 끝나면 제거되는 임시 클라우드 환경에서 빌드와 컨테이너를 실행합니다.

다음 중 하나라도 해당하면 이 페이지들을 참고하면 됩니다.

- 조직에 Docker Offload v1 구독이 있습니다.
- Docker Desktop Dashboard 헤더에 **Docker Offload** 토글이 보입니다.
- Docker Desktop 설정에 **Enable Docker Offload**가 표시되고 켜져 있습니다.

개인 개발자가 구독하고 `docker offload create`로 시작하는 버전은 [Docker Offload](../index.md)를 참고하세요.

## 주요 기능

Docker Offload v1에는 최신 컨테이너 워크플로를 지원하는 다음 기능이 포함됩니다.

- 임시 클라우드 러너: 컨테이너 세션마다 클라우드 환경을 자동으로 프로비저닝하고 해체합니다.
- 안전한 통신: Docker Desktop과 클라우드 환경 사이에 암호화된 터널을 사용하며, 안전한 시크릿과 이미지 풀을 지원합니다.
- 포트 전달과 바인드 마운트: 클라우드에서 컨테이너를 실행할 때도 로컬 개발 경험을 유지합니다.
- VDI 친화적: 가상 데스크톱 환경이나 중첩 가상화를 지원하지 않는 시스템에서 [Docker Desktop을 사용](../../desktop/setup/vm-vdi.md)합니다.

## 공정 사용

Docker Offload v1은 자원 남용을 방지하기 위해 공정 사용 정책을 적용합니다. 공정 사용은 모든 사용자 세션을 합산하여 지정 사용자당 하루 최대 8 컴퓨팅 시간으로 정의됩니다. 이 기준을 초과하는 사용에는 Docker의 재량에 따라 세션 관리가 적용될 수 있습니다.

- [빠른 시작](quickstart.md): Docker Offload v1을 시작합니다.
- [소개](core-concepts.md): Docker Offload v1과 그 작동 방식을 알아봅니다.
- [구성](configuration.md): 조직과 Docker Desktop에서 Docker Offload v1을 관리합니다.
- [사용량](usage.md): 조직의 Docker Offload v1 세션을 모니터링합니다.
- [문제 해결](troubleshoot.md): Docker Offload v1의 문제를 해결합니다.
