<!-- 원문: https://docs.docker.com/compose/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Compose

Docker Compose는 다중 컨테이너 애플리케이션을 정의하고 실행하기 위한 도구입니다. 간결하고 효율적인 개발과 배포 경험을 여는 열쇠입니다.

Compose는 전체 애플리케이션 스택의 제어를 단순화해, 하나의 YAML 구성 파일에서 서비스, 네트워크, 볼륨을 쉽게 관리할 수 있게 합니다. 그런 다음 명령 하나로 구성 파일의 모든 서비스를 만들고 시작합니다.

Compose는 프로덕션, 스테이징, 개발, 테스트, CI 워크플로 등 모든 환경에서 동작합니다. 애플리케이션의 전체 수명 주기를 관리하는 명령도 제공합니다.

- 서비스 시작, 중지, 다시 빌드하기
- 실행 중인 서비스의 상태 보기
- 실행 중인 서비스의 로그 출력 스트리밍하기
- 서비스에서 일회성 명령 실행하기

## 문서 둘러보기

- [왜 Compose를 사용하는가?](intro/features-uses.md): Docker Compose의 주요 이점을 이해합니다.
- [Compose의 동작 방식](intro/compose-application-model.md): Compose가 어떻게 동작하는지 이해합니다.
- [Compose 설치](install/index.md): 안내에 따라 Docker Compose를 설치합니다.
- [빠른 시작](gettingstarted.md): 간단한 Python 웹 애플리케이션을 빌드하면서 Docker Compose의 핵심 개념을 배웁니다.
- [릴리스 노트 보기](https://github.com/docker/compose/releases): 최신 개선 사항과 버그 수정을 확인합니다.
- [Compose 파일 레퍼런스 살펴보기](../reference/compose-file/index.md): Docker 애플리케이션의 서비스, 네트워크, 볼륨 정의에 대한 정보를 찾아봅니다.
- [Compose Bridge 사용하기](bridge/index.md): Compose 구성 파일을 Kubernetes 같은 다른 플랫폼의 구성 파일로 변환합니다.
- [자주 묻는 질문 둘러보기](support-and-feedback/faq.md): 일반적인 FAQ를 살펴보고 피드백을 보내는 방법을 알아봅니다.
- [CLI 레퍼런스](https://docs.docker.com/reference/cli/docker/compose/): 다중 컨테이너 애플리케이션을 관리하기 위한 Compose 명령과 옵션을 찾아봅니다.
