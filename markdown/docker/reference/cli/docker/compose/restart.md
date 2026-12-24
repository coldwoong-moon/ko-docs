<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/restart/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose restart

| 설명 | 서비스 컨테이너 재시작 |
| - | - |
| **사용법** | `docker compose restart [OPTIONS] [SERVICE...]` |

## 설명

중지되었거나 실행 중인 모든 서비스를 재시작하거나, 지정한 서비스만 재시작합니다.

`compose.yml` 구성을 변경해도 이 명령을 실행한 후 변경 사항이 반영되지 않습니다. 예를 들어 환경 변수(컨테이너가 빌드된 후, 컨테이너의 명령이 실행되기 전에 추가됨)의 변경 사항은 재시작 후에도 업데이트되지 않습니다.

서비스의 재시작 정책을 구성하려면 [restart](https://github.com/compose-spec/compose-spec/blob/main/spec.md#restart) 또는 [restart_policy](https://github.com/compose-spec/compose-spec/blob/main/deploy.md#restart_policy)를 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--no-deps` |  | 의존하는 서비스를 재시작하지 않음 |
| `-t, --timeout` |  | 종료 타임아웃을 초 단위로 지정 |
