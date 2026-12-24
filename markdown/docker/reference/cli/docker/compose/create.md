<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/create/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose create

| 설명 | 서비스의 컨테이너 생성 |
| - | - |
| **사용법** | `docker compose create [OPTIONS] [SERVICE...]` |

## 설명

서비스의 컨테이너를 생성합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--build` |  | 컨테이너를 시작하기 전에 이미지 빌드 |
| `--force-recreate` |  | 구성과 이미지가 변경되지 않았더라도 컨테이너를 다시 생성 |
| `--no-build` |  | 정책에 해당하더라도 이미지를 빌드하지 않음 |
| `--no-recreate` |  | 컨테이너가 이미 있으면 다시 생성하지 않습니다. --force-recreate와 함께 사용할 수 없습니다. |
| `--pull` | `policy` | 실행하기 전에 이미지 풀("always"\|"missing"\|"never"\|"build") |
| `--quiet-pull` |  | 진행 상황 정보를 출력하지 않고 풀 |
| `--remove-orphans` |  | Compose 파일에 정의되지 않은 서비스의 컨테이너 제거 |
| `--scale` |  | SERVICE를 NUM개의 인스턴스로 스케일링합니다. Compose 파일에 `scale` 설정이 있으면 이를 재정의합니다. |
| `-y, --yes` |  | 모든 확인 메시지에 "yes"로 응답한 것으로 간주하고 비대화형으로 실행 |
