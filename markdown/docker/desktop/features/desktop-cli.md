<!-- 원문: https://docs.docker.com/desktop/features/desktop-cli/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Desktop CLI 사용하기

Docker Desktop CLI를 사용하면 명령줄에서 직접 Docker Desktop의 시작, 중지, 다시 시작, 업데이트와 같은 주요 작업을 수행할 수 있습니다.

Docker Desktop CLI는 다음을 제공합니다.

- 로컬 개발을 위한 간소화된 자동화: 스크립트와 테스트에서 Docker Desktop 작업을 더 효율적으로 실행합니다.
- 향상된 개발자 경험: 명령줄에서 Docker Desktop을 다시 시작, 종료, 초기화하여 Docker Desktop Dashboard에 대한 의존도를 줄이고 유연성과 효율성을 높입니다.

## 사용법

```console
docker desktop COMMAND [OPTIONS]
```

## 명령

| 명령              | 설명                              |
|:---------------------|:-----------------------------------------|
| `start`              | Docker Desktop 시작                    |
| `stop`               | Docker Desktop 중지                     |
| `restart`            | Docker Desktop 다시 시작                  |
| `status`             | Docker Desktop이 실행 중인지 중지되었는지 표시       |
| `engine ls`          | 사용 가능한 엔진 목록 표시(Windows 전용)   |
| `engine use`         | Linux 컨테이너와 Windows 컨테이너 간 전환(Windows 전용) |
| `update`             | Docker Desktop 업데이트 관리 |
| `logs`               | 로그 항목 출력                        |
| `disable`            | 기능 비활성화                        |
| `enable`             | 기능 활성화                         |
| `version`            | Docker Desktop CLI 플러그인 버전 정보 표시 |
| `kubernetes`         | Kubernetes 관리    |
| `diagnose`           | Docker Desktop을 진단하고 진단 정보 업로드 |
| `auth status`        | 현재 Docker Hub 인증 상태 표시. 4.95 이상 버전에서 사용할 수 있습니다. |

각 명령에 대한 자세한 내용은 [Docker Desktop CLI 레퍼런스](../../reference/cli/docker/desktop/index.md)를 참고하세요.
