<!-- 원문: https://docs.docker.com/reference/cli/docker/buildx/history/ls/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker buildx history ls

| 설명 | 빌드 레코드 목록 표시 |
| - | - |
| **사용법** | `docker buildx history ls [OPTIONS]` |

## 설명

활성 빌더가 기록한 완료된 빌드를 나열합니다. 각 항목에는 빌드 ID, 이름, 상태, 타임스탬프, 소요 시간이 포함됩니다.

기본적으로 현재 빌더의 레코드만 표시됩니다. 플래그를 사용하여 결과를 필터링할 수 있습니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`--filter`](#filter) |  | 필터 값 제공(예: `status=error`) |
| [`--format`](#format) | `table` | 출력 형식 지정 |
| [`--local`](#local) |  | 현재 저장소의 레코드만 나열 |
| [`--no-trunc`](#no-trunc) |  | 출력을 자르지 않음 |

## 예제

### 현재 빌더의 모든 빌드 레코드 나열

```console
$ docker buildx history ls
BUILD ID                    NAME           STATUS     CREATED AT        DURATION
qu2gsuo8ejqrwdfii23xkkckt   .dev/2850      Completed  3 days ago        1.4s
qsiifiuf1ad9pa9qvppc0z1l3   .dev/2850      Completed  3 days ago        1.3s
g9808bwrjrlkbhdamxklx660b   .dev/3120      Completed  5 days ago        2.1s
```

### 실패한 빌드 나열(--filter) {#filter}

```console
docker buildx history ls --filter status=error
```

`--filter` 플래그를 사용하여 목록을 필터링할 수 있습니다. 지원되는 필터는 다음과 같습니다.

| 필터 | 지원되는 비교 | 예 |
|:---------------------------------------|:-------------------------------------------------|:---------------------------|
| `ref`, `repository`, `status` | `=` 및 `!=` 비교 지원 | `--filter status!=success` |
| `startedAt`, `completedAt`, `duration` | 시간 값을 사용한 `<` 및 `>` 비교 지원 | `--filter duration>30s` |

`--filter` 플래그를 반복하여 여러 필터를 결합할 수 있습니다.

```console
docker buildx history ls --filter status=error --filter duration>30s
```

### 현재 프로젝트의 빌드 나열(--local) {#local}

```console
docker buildx history ls --local
```

### 자르지 않고 전체 출력 표시(--no-trunc) {#no-trunc}

```console
docker buildx history ls --no-trunc
```

### 출력 형식 지정(--format) {#format}

#### JSON 출력

```console
$ docker buildx history ls --format json
[
  {
    "ID": "qu2gsuo8ejqrwdfii23xkkckt",
    "Name": ".dev/2850",
    "Status": "Completed",
    "CreatedAt": "2025-04-15T12:33:00Z",
    "Duration": "1.4s"
  },
  {
    "ID": "qsiifiuf1ad9pa9qvppc0z1l3",
    "Name": ".dev/2850",
    "Status": "Completed",
    "CreatedAt": "2025-04-15T12:29:00Z",
    "Duration": "1.3s"
  }
]
```

#### Go 템플릿 출력

```console
$ docker buildx history ls --format '{{.Name}} - {{.Duration}}'
.dev/2850 - 1.4s
.dev/2850 - 1.3s
.dev/3120 - 2.1s
```
