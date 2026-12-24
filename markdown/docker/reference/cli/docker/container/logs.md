<!-- 원문: https://docs.docker.com/reference/cli/docker/container/logs/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker container logs

| 설명 | 컨테이너의 로그 가져오기 |
| - | - |
| **사용법** | `docker container logs [OPTIONS] CONTAINER` |
| **별칭** | `docker logs` |

## 설명

`docker logs` 명령은 실행 시점에 존재하는 로그를 일괄적으로 가져옵니다.

로깅 드라이버의 선택 및 구성에 대한 자세한 내용은 [로깅 드라이버 구성](../../../../engine/logging/configure.md)을 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`--details`](#details) |  | 로그에 제공된 추가 세부 정보 표시 |
| [`-f, --follow`](#follow) |  | 로그 출력 따라가기 |
| [`--since`](#since) |  | 타임스탬프(예: `2013-01-02T13:23:37Z`) 또는 상대 시간(예: 42분은 `42m`) 이후의 로그 표시 |
| [`-n, --tail`](#tail) | `all` | 로그 끝에서부터 표시할 줄 수 |
| [`-t, --timestamps`](#timestamps) |  | 타임스탬프 표시 |
| [`--until`](#until) |  | (API 1.35+) 타임스탬프(예: `2013-01-02T13:23:37Z`) 또는 상대 시간(예: 42분은 `42m`) 이전의 로그 표시 |

## 예제

### 로그 출력 스트리밍(-f, --follow) {#follow}

`docker logs --follow` 명령은 컨테이너의 `STDOUT`과 `STDERR`에서 나오는 새 출력을 계속 스트리밍합니다.

### 마지막 로그 가져오기(-n, --tail) {#tail}

`--tail`에 음수나 정수가 아닌 값을 전달하는 것은 유효하지 않으며, 이 경우 값은 `all`로 설정됩니다.

### 타임스탬프와 함께 로그 가져오기(-t, --timestamps) {#timestamps}

`docker logs --timestamps` 명령은 각 로그 항목에 [RFC3339Nano 타임스탬프](https://pkg.go.dev/time#RFC3339Nano)(예: `2014-09-16T06:17:46.000000000Z`)를 추가합니다. 타임스탬프가 정렬되도록 필요한 경우 타임스탬프의 나노초 부분을 0으로 채웁니다.

### 추가 속성과 함께 로그 가져오기(--details) {#details}

`docker logs --details` 명령은 컨테이너를 생성할 때 `--log-opt`에 제공된 환경 변수 및 레이블과 같은 추가 속성을 덧붙입니다.

### 특정 시점 이후에 생성된 로그 가져오기(--since) {#since}

`--since` 옵션은 지정한 날짜 이후에 생성된 컨테이너 로그만 표시합니다. 날짜는 RFC 3339 날짜, UNIX 타임스탬프 또는 Go 기간 문자열(예: `1m30s`, `3h`)로 지정할 수 있습니다. RFC3339 날짜 형식 외에도 RFC3339Nano, `2006-01-02T15:04:05`, `2006-01-02T15:04:05.999999999`, `2006-01-02T07:00`, `2006-01-02`를 사용할 수 있습니다. 타임스탬프 끝에 `Z`나 `+-00:00` 시간대 오프셋을 제공하지 않으면 클라이언트의 로컬 시간대가 사용됩니다. Unix 타임스탬프를 제공할 때는 seconds[.nanoseconds] 형식으로 입력합니다. 여기서 seconds는 윤초를 제외하고 1970년 1월 1일(UTC/GMT 자정) 이후 경과한 초 수(Unix epoch 또는 Unix 시간이라고도 함)이고, 선택적인 .nanoseconds 필드는 아홉 자리를 넘지 않는 초의 소수 부분입니다. `--since` 옵션은 `--follow` 옵션과 `--tail` 옵션 중 하나 또는 둘 다와 함께 사용할 수 있습니다.

### 특정 시점까지의 로그 가져오기(--until) {#until}

특정 시점 이전의 로그를 가져오려면 다음을 실행합니다.

```console
$ docker run --name test -d busybox sh -c "while true; do $(echo date); sleep 1; done"
$ date
Tue 14 Nov 2017 16:40:00 CET
$ docker logs -f --until=2s test
Tue 14 Nov 2017 16:40:00 CET
Tue 14 Nov 2017 16:40:01 CET
Tue 14 Nov 2017 16:40:02 CET
```
