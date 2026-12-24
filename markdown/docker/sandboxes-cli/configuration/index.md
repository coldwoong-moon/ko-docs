<!-- 원문: https://docs.docker.com/sandboxes-cli/configuration/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Sandboxes 구성하기

프로젝트, 호스트, 네트워크 환경에 맞게 자격 증명과 Docker Sandboxes의 실행 방식을 구성합니다. 이러한 설정은 샌드박스 생성, 인증, 연결을 제어합니다. 샌드박스 안의 도구와 에이전트 구성을 바꾸려면 [사용자 지정](../../sandboxes/kits/index.md)을 참고하세요.

- [설정](settings.md)에는 호스트 수준 설정, 이에 해당하는 환경 변수, 값을 확인하고 변경하는 명령이 나열되어 있습니다.
- [자격 증명](credentials/index.md)에서는 샌드박스에서 실행되는 에이전트의 API 키, 인증 자격 증명, 레지스트리 접근을 구성합니다.
- [모델](models.md)에서는 샌드박스에서 실행되는 에이전트가 사용할 로컬 모델, 호스팅 제공자, 사용자 지정 추론 엔드포인트를 선택합니다.
- [환경 파일](environment-files.md)은 로컬 또는 클라우드 샌드박스에서 재사용할 수 있는 프로젝트 구성을 `sbxenv.yaml`에 선언합니다.
- [GPU 패스스루](gpu-passthrough.md)에서는 NVIDIA GPU 워크로드를 위해 Linux 호스트와 샌드박스를 구성합니다.
- [레지스트리 미러](registry-mirror.md)는 Docker Hub 템플릿, 키트, 샌드박스 안의 Docker 이미지 풀을 조직의 레지스트리 미러를 통해 라우팅합니다.
- [업스트림 프록시](upstream-proxy.md)는 샌드박스와 데몬 트래픽을 운영 체제나 회사 프록시를 통해 라우팅합니다.
