<!-- 원문: https://docs.docker.com/reference/cli/docker/plugin/ls/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker plugin ls

| 설명 | 플러그인 목록 표시 |
| - | - |
| **사용법** | `docker plugin ls [OPTIONS]` |
| **별칭** | `docker plugin list` |

## 설명

현재 설치된 모든 플러그인을 나열합니다. [`docker plugin install`](install.md) 명령으로 플러그인을 설치할 수 있습니다. `-f` 또는 `--filter` 플래그로 필터링할 수도 있습니다. 사용 가능한 필터 옵션에 대한 자세한 내용은 [필터링](#filter) 섹션을 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-f, --filter`](#filter) |  | 필터 값 제공(예: `enabled=true`) |
| [`--format`](#format) |  | 사용자 지정 템플릿으로 출력 형식 지정:<br>'table':            열 제목이 있는 표 형식으로 출력(기본값)<br>'table TEMPLATE':   지정한 Go 템플릿을 사용해 표 형식으로 출력<br>'json':             JSON 형식으로 출력<br>'TEMPLATE':         지정한 Go 템플릿으로 출력<br>템플릿으로 출력 형식을 지정하는 방법은 <https://docs.docker.com/go/formatting/> 참고 |
| `--no-trunc` |  | 출력을 자르지 않음 |
| `-q, --quiet` |  | 플러그인 ID만 표시 |

## 예제

```console
$ docker plugin ls

ID            NAME                                    DESCRIPTION                ENABLED
69553ca1d123  tiborvass/sample-volume-plugin:latest   A test plugin for Docker   true
```

### 필터링(--filter) {#filter}

필터링 플래그(`-f` 또는 `--filter`)의 형식은 "key=value"입니다. 필터가 둘 이상이면 플래그를 여러 번 전달합니다(예: `--filter "foo=bar" --filter "bif=baz"`).

현재 지원되는 필터는 다음과 같습니다.

* enabled(불리언 - true 또는 false, 0 또는 1)
* capability(문자열 - 현재 `volumedriver`, `networkdriver`, `ipamdriver`, `logdriver`, `metricscollector`, `authz`)

#### enabled

`enabled` 필터는 활성화되거나 비활성화된 플러그인과 일치합니다.

#### capability

`capability` 필터는 플러그인 기능과 일치합니다. 한 플러그인에 여러 기능이 있을 수 있습니다. 현재 `volumedriver`, `networkdriver`, `ipamdriver`, `logdriver`, `metricscollector`, `authz` 기능이 지원됩니다.

```console
$ docker plugin install --disable vieux/sshfs

Installed plugin vieux/sshfs

$ docker plugin ls --filter enabled=true

ID                  NAME                DESCRIPTION         ENABLED
```

### 출력 형식 지정(--format) {#format}

서식 옵션(`--format`)은 Go 템플릿을 사용해 플러그인 출력을 보기 좋게 표시합니다.

Go 템플릿에 사용할 수 있는 유효한 자리 표시자는 다음과 같습니다.

| 플레이스홀더       | 설명                                            |
|--------------------|-------------------------------------------------|
| `.ID`              | 플러그인 ID                                     |
| `.Name`            | 플러그인 이름과 태그                            |
| `.Description`     | 플러그인 설명                                   |
| `.Enabled`         | 플러그인 활성화 여부                            |
| `.PluginReference` | 레지스트리에 푸시/풀할 때 사용하는 참조         |

`--format` 옵션을 사용하면 `plugin ls` 명령은 템플릿에 선언된 그대로 데이터를 출력하거나, `table` 지시문을 사용하는 경우 열 제목도 함께 포함합니다.

다음 예시는 제목이 없는 템플릿을 사용하며, 모든 플러그인의 `ID`와 `Name` 항목을 콜론(`:`)으로 구분해 출력합니다.

```console
$ docker plugin ls --format "{{.ID}}: {{.Name}}"

4be01827a72e: vieux/sshfs:latest
```

모든 플러그인을 JSON 형식으로 나열하려면 `json` 지시문을 사용합니다.

```console
$ docker plugin ls --format json
{"Description":"sshFS plugin for Docker","Enabled":false,"ID":"856d89febb1c","Name":"vieux/sshfs:latest","PluginReference":"docker.io/vieux/sshfs:latest"}
```
