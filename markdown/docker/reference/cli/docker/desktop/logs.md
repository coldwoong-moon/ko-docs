<!-- 원문: https://docs.docker.com/reference/cli/docker/desktop/logs/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker desktop logs

| 설명 | Docker Desktop의 로그 항목 출력 |
| - | - |
| **사용법** | `docker desktop logs [OPTIONS]` |

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-b, --boot` |  | 지정한 부팅의 로그를 표시합니다. 0은 현재 부팅, 1은 마지막에서 두 번째 부팅을 뜻하며, 이후도 같은 방식입니다. |
| `-c, --color` |  | 색상 출력을 활성화합니다. 우선순위 수준이 강조 표시됩니다. |
| `-m, --color-mode` |  | 사용할 색상 모드입니다. `default` 또는 `priority`를 사용할 수 있습니다. |
| `-D, --directory` |  | 로그 항목을 검색할 사용자 지정 디렉터리 지정 |
| `-p, --priority` | `-1` | 로그 우선순위로 출력을 필터링합니다. `-1`은 전체, `0`은 정보 이상, `1`은 경고 이상, `2`는 오류를 필터링합니다. |
| `-S, --since` |  | 지정한 날짜와 시간 이후의 항목부터 표시합니다. systemd.time(7) 형식을 사용합니다. |
| `-u, --unit` |  | 하나 이상의 범주로 필터링(예: `--unit=com.docker.backend.ipc`, `com.docker.backend.apiproxy`) |
| `-U, --until` |  | 지정한 날짜와 시간 이전의 항목을 표시합니다. systemd.time(7) 형식을 사용합니다. |
