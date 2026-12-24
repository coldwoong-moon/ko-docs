<!-- 원문: https://docs.docker.com/reference/cli/docker/service/logs/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker service logs

| 설명 | 서비스 또는 태스크의 로그 가져오기 |
| - | - |
| **사용법** | `docker service logs [OPTIONS] SERVICE\|TASK` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

`docker service logs` 명령은 실행 시점에 존재하는 로그를 일괄로 가져옵니다.

!!! note "Note"

    이 명령은 클러스터 관리 명령이며 swarm 매니저 노드에서 실행해야 합니다. 매니저와 워커에 대해 알아보려면 문서의 [Swarm 모드 섹션](../../../../engine/swarm/index.md)을 참고하세요.

`docker service logs` 명령은 서비스의 이름이나 ID 또는 태스크의 ID와 함께 사용할 수 있습니다. 서비스를 전달하면 해당 서비스에 속한 모든 컨테이너의 로그를 표시합니다. 태스크를 전달하면 해당 태스크의 로그만 표시합니다.

!!! note "Note"

    이 명령은 `json-file` 또는 `journald` 로깅 드라이버로 시작된 서비스에서만 작동합니다.

로깅 드라이버의 선택 및 구성에 대한 자세한 내용은 [로깅 드라이버 구성](../../../../engine/logging/configure.md)을 참고하세요.

`docker service logs --follow` 명령은 서비스의 `STDOUT`과 `STDERR`에서 나오는 새 출력을 계속 스트리밍합니다.

`--tail`에 음수나 정수가 아닌 값을 전달하는 것은 유효하지 않으며, 이 경우 값은 `all`로 설정됩니다.

`docker service logs --timestamps` 명령은 각 로그 항목에 [RFC3339Nano 타임스탬프](https://pkg.go.dev/time#RFC3339Nano)(예: `2014-09-16T06:17:46.000000000Z`)를 추가합니다. 타임스탬프가 정렬되도록 필요한 경우 타임스탬프의 나노초 부분을 0으로 채웁니다.

`docker service logs --details` 명령은 서비스를 생성할 때 `--log-opt`에 제공한 환경 변수와 레이블 같은 추가 속성을 덧붙입니다.

`--since` 옵션은 지정한 날짜 이후에 생성된 서비스 로그만 표시합니다. 날짜는 RFC 3339 날짜, UNIX 타임스탬프 또는 Go 기간 문자열(예: `1m30s`, `3h`)로 지정할 수 있습니다. RFC3339 날짜 형식 외에도 RFC3339Nano, `2006-01-02T15:04:05`, `2006-01-02T15:04:05.999999999`, `2006-01-02T07:00`, `2006-01-02`를 사용할 수 있습니다. 타임스탬프 끝에 `Z`나 `+-00:00` 시간대 오프셋을 제공하지 않으면 클라이언트의 로컬 시간대가 사용됩니다. Unix 타임스탬프를 제공할 때는 seconds[.nanoseconds] 형식으로 입력합니다. 여기서 seconds는 윤초를 제외하고 1970년 1월 1일(자정 UTC/GMT) 이후 경과한 초 수(Unix epoch 또는 Unix time이라고도 함)이고, 선택적 .nanoseconds 필드는 아홉 자리 이하의 소수 초입니다. `--since` 옵션은 `--follow`나 `--tail` 옵션 중 하나 또는 둘 다와 함께 사용할 수 있습니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--details` |  | (API 1.30+) 로그에 제공된 추가 세부 정보 표시 |
| `-f, --follow` |  | 로그 출력 따라가기 |
| `--no-resolve` |  | 출력에서 ID를 이름으로 매핑하지 않음 |
| `--no-task-ids` |  | 출력에 태스크 ID를 포함하지 않음 |
| `--no-trunc` |  | 출력을 자르지 않음 |
| `--raw` |  | (API 1.30+) 로그를 보기 좋게 정리하지 않음 |
| `--since` |  | 타임스탬프(예: `2013-01-02T13:23:37Z`) 또는 상대 시간(예: 42분은 `42m`) 이후의 로그 표시 |
| `-n, --tail` | `all` | 로그의 끝에서부터 표시할 줄 수 |
| `-t, --timestamps` |  | 타임스탬프 표시 |
