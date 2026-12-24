<!-- 원문: https://docs.docker.com/reference/cli/docker/node/ls/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker node ls

| 설명 | swarm의 노드 목록 표시 |
| - | - |
| **사용법** | `docker node ls [OPTIONS]` |
| **별칭** | `docker node list` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

Docker Swarm 매니저가 알고 있는 모든 노드를 나열합니다. `-f` 또는 `--filter` 플래그를 사용해 필터링할 수 있습니다. 사용 가능한 필터 옵션에 대한 자세한 내용은 [필터링](#filter) 절을 참고하세요.

!!! note "Note"

    이 명령은 클러스터 관리 명령이며 swarm 매니저 노드에서 실행해야 합니다. 매니저와 워커에 대해 알아보려면 문서의 [Swarm 모드 섹션](../../../../engine/swarm/index.md)을 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-f, --filter`](#filter) |  | 제공된 조건에 따라 출력 필터링 |
| [`--format`](#format) |  | 사용자 지정 템플릿을 사용하여 출력 형식 지정:<br>'table':            열 머리글이 있는 표 형식으로 출력(기본값)<br>'table TEMPLATE':   지정한 Go 템플릿을 사용하여 표 형식으로 출력<br>'json':             JSON 형식으로 출력<br>'TEMPLATE':         지정한 Go 템플릿을 사용하여 출력합니다.<br>템플릿을 사용한 출력 형식 지정에 대한 자세한 내용은 <https://docs.docker.com/go/formatting/>을 참고하세요 |
| `-q, --quiet` |  | ID만 표시 |

## 예제

```console
$ docker node ls

ID                           HOSTNAME        STATUS  AVAILABILITY  MANAGER STATUS
1bcef6utixb0l0ca7gxuivsj0    swarm-worker2   Ready   Active
38ciaotwjuritcdtn9npbnkuz    swarm-worker1   Ready   Active
e216jshn25ckzbvmwlnh5jr3g *  swarm-manager1  Ready   Active        Leader
```

!!! note "Note"

    위 예제 출력에는 노드가 현재 docker 데몬과 같은 노드인지 나타내는 숨겨진 `.Self` 열이 있습니다. `*`(예: `e216jshn25ckzbvmwlnh5jr3g *`)는 이 노드가 현재 docker 데몬임을 의미합니다.

### 필터링(--filter) {#filter}

필터링 플래그(`-f` 또는 `--filter`)의 형식은 "key=value"입니다. 필터가 둘 이상이면 플래그를 여러 번 전달합니다(예: `--filter "foo=bar" --filter "bif=baz"`).

현재 지원되는 필터는 다음과 같습니다.

* [id](#id)
* [label](#label)
* [node.label](#nodelabel)
* [membership](#membership)
* [name](#name)
* [role](#role)

#### id

`id` 필터는 노드 ID의 전체 또는 일부와 일치하는 노드를 찾습니다.

```console
$ docker node ls -f id=1

ID                         HOSTNAME       STATUS  AVAILABILITY  MANAGER STATUS
1bcef6utixb0l0ca7gxuivsj0  swarm-worker2  Ready   Active
```

#### label

`label` 필터는 엔진 레이블을 기준으로, `label`의 존재 여부만으로 또는 `label`과 값으로 노드를 매칭합니다. 엔진 레이블은 [데몬 구성](../../dockerd.md#daemon-configuration-file)에서 구성합니다. Swarm `node` 레이블로 필터링하려면 [대신 `node.label`을 사용](#nodelabel)합니다.

다음 필터는 값과 관계없이 `foo` 레이블이 있는 노드와 일치합니다.

```console
$ docker node ls -f "label=foo"

ID                         HOSTNAME       STATUS  AVAILABILITY  MANAGER STATUS
1bcef6utixb0l0ca7gxuivsj0  swarm-worker2  Ready   Active
```

#### node.label

`node.label` 필터는 노드 레이블을 기준으로, `node.label`의 존재 여부만으로 또는 `node.label`과 값으로 노드를 매칭합니다.

다음 필터는 노드에 `region` 노드 레이블이 있도록 업데이트합니다.

```console
$ docker node update --label-add region=region-a swarm-test-01
$ docker node update --label-add region=region-a swarm-test-02
$ docker node update --label-add region=region-b swarm-test-03
$ docker node update --label-add region=region-b swarm-test-04
```

`region` 노드 레이블이 설정된 모든 노드를 표시합니다.

```console
$ docker node ls --filter node.label=region

ID                            HOSTNAME        STATUS    AVAILABILITY   MANAGER STATUS   ENGINE VERSION
yg550ettvsjn6g6t840iaiwgb *   swarm-test-01   Ready     Active         Leader           23.0.3
2lm9w9kbepgvkzkkeyku40e65     swarm-test-02   Ready     Active         Reachable        23.0.3
hc0pu7ntc7s4uvj4pv7z7pz15     swarm-test-03   Ready     Active         Reachable        23.0.3
n41b2cijmhifxxvz56vwrs12q     swarm-test-04   Ready     Active                          23.0.3
```

값이 `region-a`인 `region` 노드 레이블이 있는 모든 노드를 표시합니다.

```console
$ docker node ls --filter node.label=region=region-a

ID                            HOSTNAME        STATUS    AVAILABILITY   MANAGER STATUS   ENGINE VERSION
yg550ettvsjn6g6t840iaiwgb *   swarm-test-01   Ready     Active         Leader           23.0.3
2lm9w9kbepgvkzkkeyku40e65     swarm-test-02   Ready     Active         Reachable        23.0.3
```

#### membership

`membership` 필터는 `membership`의 존재 여부와 `accepted` 또는 `pending` 값을 기준으로 노드를 매칭합니다.

다음 필터는 `membership`이 `accepted`인 노드와 일치합니다.

```console
$ docker node ls -f "membership=accepted"

ID                           HOSTNAME        STATUS  AVAILABILITY  MANAGER STATUS
1bcef6utixb0l0ca7gxuivsj0    swarm-worker2   Ready   Active
38ciaotwjuritcdtn9npbnkuz    swarm-worker1   Ready   Active
```

#### name

`name` 필터는 노드 호스트 이름의 전체 또는 일부와 일치하는 노드를 찾습니다.

다음 필터는 이름이 `swarm-master` 문자열과 같은 노드와 일치합니다.

```console
$ docker node ls -f name=swarm-manager1

ID                           HOSTNAME        STATUS  AVAILABILITY  MANAGER STATUS
e216jshn25ckzbvmwlnh5jr3g *  swarm-manager1  Ready   Active        Leader
```

#### role

`role` 필터는 `role`의 존재 여부와 `worker` 또는 `manager` 값을 기준으로 노드를 매칭합니다.

다음 필터는 `manager` 역할의 노드와 일치합니다.

```console
$ docker node ls -f "role=manager"

ID                           HOSTNAME        STATUS  AVAILABILITY  MANAGER STATUS
e216jshn25ckzbvmwlnh5jr3g *  swarm-manager1  Ready   Active        Leader
```

### 출력 형식 지정(--format) {#format}

형식 지정 옵션(`--format`)은 Go 템플릿을 사용해 노드 출력을 보기 좋게 표시합니다.

Go 템플릿에 사용할 수 있는 유효한 자리 표시자는 다음과 같습니다.

| 플레이스홀더      | 설명                                                                                           |
|------------------|-------------------------------------------------------------------------------------------------------|
| `.ID`            | 노드 ID                                                                                               |
| `.Self`          | 데몬의 노드(`true/false`, `true`는 해당 노드가 현재 docker 데몬과 같음을 나타냄) |
| `.Hostname`      | 노드 호스트 이름                                                                                         |
| `.Status`        | 노드 상태                                                                                           |
| `.Availability`  | 노드 가용성("active", "pause" 또는 "drain")                                                     |
| `.ManagerStatus` | 노드의 매니저 상태                                                                            |
| `.TLSStatus`     | 노드의 TLS 상태("Ready" 또는 "Needs Rotation". "Needs Rotation"은 이전 CA가 서명한 TLS 인증서가 있음을 의미)         |
| `.EngineVersion` | 엔진 버전                                                                                        |

`--format` 옵션을 사용하면 `node ls` 명령은 템플릿에 선언된 그대로 데이터를 출력하거나, `table` 지시어를 사용한 경우 열 머리글도 함께 포함합니다.

다음 예제는 머리글이 없는 템플릿을 사용해 모든 노드의 `ID`, `Hostname`, `TLS Status` 항목을 콜론(`:`)으로 구분해 출력합니다.

```console
$ docker node ls --format "{{.ID}}: {{.Hostname}} {{.TLSStatus}}"

e216jshn25ckzbvmwlnh5jr3g: swarm-manager1 Ready
35o6tiywb700jesrt3dmllaza: swarm-worker1 Needs Rotation
```

모든 노드를 JSON 형식으로 나열하려면 `json` 지시어를 사용합니다.

```console
$ docker node ls --format json
{"Availability":"Active","EngineVersion":"23.0.3","Hostname":"docker-desktop","ID":"k8f4w7qtzpj5sqzclcqafw35g","ManagerStatus":"Leader","Self":true,"Status":"Ready","TLSStatus":"Ready"}
```
