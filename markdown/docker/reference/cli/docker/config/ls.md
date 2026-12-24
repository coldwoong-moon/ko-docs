<!-- 원문: https://docs.docker.com/reference/cli/docker/config/ls/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker config ls

| 설명 | config 목록 표시 |
| - | - |
| **사용법** | `docker config ls [OPTIONS]` |
| **별칭** | `docker config list` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

매니저 노드에서 이 명령을 실행하면 Swarm의 config를 나열합니다.

config 사용에 대한 자세한 내용은 [Docker Configs를 사용하여 구성 데이터 저장](../../../../engine/swarm/configs.md)을 참고하세요.

!!! note "Note"

    이 명령은 클러스터 관리 명령이며 Swarm 매니저 노드에서 실행해야 합니다. 매니저와 워커에 대해 알아보려면 문서의 [Swarm 모드 섹션](../../../../engine/swarm/index.md)을 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-f, --filter`](#filter) |  | 제공된 조건에 따라 출력 필터링 |
| [`--format`](#format) |  | 사용자 지정 템플릿을 사용하여 출력 형식 지정:<br>'table':            열 머리글이 있는 표 형식으로 출력(기본값)<br>'table TEMPLATE':   지정한 Go 템플릿을 사용하여 표 형식으로 출력<br>'json':             JSON 형식으로 출력<br>'TEMPLATE':         지정한 Go 템플릿을 사용하여 출력합니다.<br>템플릿을 사용한 출력 형식 지정에 대한 자세한 내용은 <https://docs.docker.com/go/formatting/>을 참고하세요 |
| `-q, --quiet` |  | ID만 표시 |

## 예제

```console
$ docker config ls

ID                          NAME                        CREATED             UPDATED
6697bflskwj1998km1gnnjr38   q5s5570vtvnimefos1fyeo2u2   6 weeks ago         6 weeks ago
9u9hk4br2ej0wgngkga6rp4hq   my_config                   5 weeks ago         5 weeks ago
mem02h8n73mybpgqjf0kfi1n0   test_config                 3 seconds ago       3 seconds ago
```

### 필터링(-f, --filter) {#filter}

필터링 플래그(`-f` 또는 `--filter`)의 형식은 `key=value` 쌍입니다. 필터가 둘 이상이면 플래그를 여러 번 전달합니다(예: `--filter "foo=bar" --filter "bif=baz"`).

현재 지원되는 필터는 다음과 같습니다.

- [id](#id) (config의 ID)
- [label](#label) (`label=<key>` 또는 `label=<key>=<value>`)
- [name](#name) (config의 이름)

#### id

`id` 필터는 config id의 전체 또는 접두사와 일치하는 항목을 찾습니다.

```console
$ docker config ls -f "id=6697bflskwj1998km1gnnjr38"

ID                          NAME                        CREATED             UPDATED
6697bflskwj1998km1gnnjr38   q5s5570vtvnimefos1fyeo2u2   6 weeks ago         6 weeks ago
```

#### label

`label` 필터는 `label`만의 존재 여부 또는 `label`과 값을 기준으로 config와 일치시킵니다.

다음 필터는 값에 관계없이 `project` 레이블이 있는 모든 config와 일치합니다.

```console
$ docker config ls --filter label=project

ID                          NAME                        CREATED             UPDATED
mem02h8n73mybpgqjf0kfi1n0   test_config                 About an hour ago   About an hour ago
```

다음 필터는 값이 `project-a`인 `project` 레이블이 있는 서비스와만 일치합니다.

```console
$ docker config ls --filter label=project=project-a

ID                          NAME                        CREATED             UPDATED
mem02h8n73mybpgqjf0kfi1n0   test_config                 About an hour ago   About an hour ago
```

#### name

`name` 필터는 config 이름의 전체 또는 접두사와 일치하는 항목을 찾습니다.

다음 필터는 이름에 접두사 `test`가 포함된 config와 일치합니다.

```console
$ docker config ls --filter name=test

ID                          NAME                        CREATED             UPDATED
mem02h8n73mybpgqjf0kfi1n0   test_config                 About an hour ago   About an hour ago
```

### 출력 형식 지정(--format) {#format}

형식 지정 옵션(`--format`)은 Go 템플릿을 사용하여 config 출력을 보기 좋게 표시합니다.

Go 템플릿에 사용할 수 있는 유효한 자리 표시자는 다음과 같습니다.

| 자리 표시자 | 설명 |
|--------------|--------------------------------------------------------------------------------------|
| `.ID` | config ID |
| `.Name` | config 이름 |
| `.CreatedAt` | config가 생성된 시간 |
| `.UpdatedAt` | config가 업데이트된 시간 |
| `.Labels` | config에 할당된 모든 레이블 |
| `.Label` | 이 config의 특정 레이블 값. 예: `{{.Label "my-label"}}` |

`--format` 옵션을 사용하면 `config ls` 명령은 템플릿에 선언된 그대로 데이터를 출력하거나, `table` 지시자를 사용하는 경우 열 머리글도 함께 포함합니다.

다음 예제는 머리글이 없는 템플릿을 사용하여 모든 이미지의 `ID`와 `Name` 항목을 콜론(`:`)으로 구분해 출력합니다.

```console
$ docker config ls --format "{{.ID}}: {{.Name}}"

77af4d6b9913: config-1
b6fa739cedf5: config-2
78a85c484f71: config-3
```

모든 config를 이름 및 생성 날짜와 함께 표 형식으로 나열하려면 다음을 사용할 수 있습니다.

```console
$ docker config ls --format "table {{.ID}}\t{{.Name}}\t{{.CreatedAt}}"

ID                  NAME                      CREATED
77af4d6b9913        config-1                  5 minutes ago
b6fa739cedf5        config-2                  3 hours ago
78a85c484f71        config-3                  10 days ago
```
