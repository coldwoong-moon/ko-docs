<!-- 원문: https://docs.docker.com/reference/cli/docker/volume/ls/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker volume ls

| 설명 | 볼륨 목록 표시 |
| - | - |
| **사용법** | `docker volume ls [OPTIONS]` |
| **별칭** | `docker volume list` |

## 설명

Docker가 알고 있는 모든 볼륨을 나열합니다. `-f` 또는 `--filter` 플래그로 필터링할 수 있습니다. 사용 가능한 필터 옵션에 대한 자세한 내용은 [필터링](#filter) 섹션을 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--cluster` |  | (API 1.42+) (Swarm) 클러스터 볼륨만 표시하고 클러스터 볼륨 목록 서식 사용 |
| [`-f, --filter`](#filter) |  | 필터 값 제공(예: `dangling=true`) |
| [`--format`](#format) |  | 사용자 지정 템플릿으로 출력 형식 지정:<br>'table':            열 제목이 있는 표 형식으로 출력(기본값)<br>'table TEMPLATE':   지정한 Go 템플릿을 사용해 표 형식으로 출력<br>'json':             JSON 형식으로 출력<br>'TEMPLATE':         지정한 Go 템플릿으로 출력<br>템플릿으로 출력 형식을 지정하는 방법은 <https://docs.docker.com/go/formatting/> 참고 |
| `-q, --quiet` |  | 볼륨 이름만 표시 |

## 예제

### 볼륨 생성하기

```console
$ docker volume create rosemary

rosemary

$ docker volume create tyler

tyler

$ docker volume ls

DRIVER              VOLUME NAME
local               rosemary
local               tyler
```

### 필터링(--filter) {#filter}

필터링 플래그(`-f` 또는 `--filter`)의 형식은 "key=value"입니다. 필터가 둘 이상이면 플래그를 여러 번 전달합니다(예: `--filter "foo=bar" --filter "bif=baz"`).

현재 지원되는 필터는 다음과 같습니다.

- dangling(불리언 - true 또는 false, 0 또는 1)
- driver(볼륨 드라이버의 이름)
- label(`label=<key>` 또는 `label=<key>=<value>`)
- name(볼륨의 이름)

#### dangling

`dangling` 필터는 어떤 컨테이너도 참조하지 않는 모든 볼륨과 일치합니다.

```console
$ docker run -d  -v tyler:/tmpwork  busybox

f86a7dd02898067079c99ceacd810149060a70528eff3754d0b0f1a93bd0af18
$ docker volume ls -f dangling=true
DRIVER              VOLUME NAME
local               rosemary
```

#### driver

`driver` 필터는 드라이버를 기준으로 볼륨을 일치시킵니다.

다음 예시는 `local` 드라이버로 생성된 볼륨과 일치합니다.

```console
$ docker volume ls -f driver=local

DRIVER              VOLUME NAME
local               rosemary
local               tyler
```

#### label

`label` 필터는 `label`의 존재 여부만으로, 또는 `label`과 값으로 볼륨을 일치시킵니다.

먼저 이를 설명하기 위해 볼륨을 몇 개 생성합니다.

```console
$ docker volume create the-doctor --label is-timelord=yes

the-doctor
$ docker volume create daleks --label is-timelord=no

daleks
```

다음 예시 필터는 값과 관계없이 `is-timelord` 레이블이 있는 볼륨과 일치합니다.

```console
$ docker volume ls --filter label=is-timelord

DRIVER              VOLUME NAME
local               daleks
local               the-doctor
```

위 예시에서 볼 수 있듯이 `is-timelord=yes`인 볼륨과 `is-timelord=no`인 볼륨이 모두 반환됩니다.

레이블의 `key`*와* `value`를 모두 필터링하면 예상한 결과가 나옵니다.

```console
$ docker volume ls --filter label=is-timelord=yes

DRIVER              VOLUME NAME
local               the-doctor
```

레이블 필터를 여러 개 지정하면 "and" 검색이 되며, 모든 조건을 충족해야 합니다.

```console
$ docker volume ls --filter label=is-timelord=yes --filter label=is-timelord=no

DRIVER              VOLUME NAME
```

#### name

`name` 필터는 볼륨 이름의 전체 또는 일부와 일치합니다.

다음 필터는 이름에 `rose` 문자열이 포함된 모든 볼륨과 일치합니다.

```console
$ docker volume ls -f name=rose

DRIVER              VOLUME NAME
local               rosemary
```

### 출력 형식 지정(--format) {#format}

서식 옵션(`--format`)은 Go 템플릿을 사용해 볼륨 출력을 보기 좋게 표시합니다.

Go 템플릿에 사용할 수 있는 유효한 자리 표시자는 다음과 같습니다.

| 플레이스홀더  | 설명                                                                                  |
|---------------|---------------------------------------------------------------------------------------|
| `.Name`       | 볼륨 이름                                                                             |
| `.Driver`     | 볼륨 드라이버                                                                         |
| `.Scope`      | 볼륨 범위(local, global)                                                              |
| `.Mountpoint` | 호스트에서 볼륨의 마운트 지점                                                         |
| `.Labels`     | 볼륨에 할당된 모든 레이블                                                             |
| `.Label`      | 이 볼륨의 특정 레이블 값. 예: `{{.Label "project.version"}}`                          |

`--format` 옵션을 사용하면 `volume ls` 명령은 템플릿에 선언된 그대로 데이터를 출력하거나, `table` 지시문을 사용하는 경우 열 제목도 함께 포함합니다.

다음 예시는 제목이 없는 템플릿을 사용하며, 모든 볼륨의 `Name`과 `Driver` 항목을 콜론(`:`)으로 구분해 출력합니다.

```console
$ docker volume ls --format "{{.Name}}: {{.Driver}}"

vol1: local
vol2: local
vol3: local
```

모든 볼륨을 JSON 형식으로 나열하려면 `json` 지시문을 사용합니다.

```console
$ docker volume ls --format json
{"Driver":"local","Labels":"","Links":"N/A","Mountpoint":"/var/lib/docker/volumes/docker-cli-dev-cache/_data","Name":"docker-cli-dev-cache","Scope":"local","Size":"N/A"}
```
