<!-- 원문: https://docs.docker.com/reference/cli/docker/network/ls/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker network ls

| 설명 | 네트워크 목록 표시 |
| - | - |
| **사용법** | `docker network ls [OPTIONS]` |
| **별칭** | `docker network list` |

## 설명

Engine `daemon`이 알고 있는 모든 네트워크를 나열합니다. 여기에는 클러스터의 여러 호스트에 걸친 네트워크도 포함됩니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-f, --filter`](#filter) |  | 필터 값 제공(예: `driver=bridge`) |
| [`--format`](#format) |  | 사용자 지정 템플릿으로 출력 형식 지정:<br>'table':            열 머리글이 있는 표 형식으로 출력(기본값)<br>'table TEMPLATE':   지정한 Go 템플릿을 사용해 표 형식으로 출력<br>'json':             JSON 형식으로 출력<br>'TEMPLATE':         지정한 Go 템플릿을 사용해 출력<br>템플릿으로 출력 형식을 지정하는 방법은 <https://docs.docker.com/go/formatting/>을 참고하세요 |
| [`--no-trunc`](#no-trunc) |  | 출력을 자르지 않기 |
| `-q, --quiet` |  | 네트워크 ID만 표시 |

## 예제

### 모든 네트워크 나열하기

```console
$ docker network ls
NETWORK ID          NAME                DRIVER          SCOPE
7fca4eb8c647        bridge              bridge          local
9f904ee27bf5        none                null            local
cf03ee007fb4        host                host            local
78b03ee04fc4        multi-host          overlay         swarm
```

### ID 열을 자르지 않고 네트워크 나열하기(--no-trun) {#no-trunc}

전체 네트워크 ID를 표시하려면 `--no-trunc` 옵션을 사용합니다.

```console
$ docker network ls --no-trunc
NETWORK ID                                                         NAME                DRIVER           SCOPE
18a2866682b85619a026c81b98a5e375bd33e1b0936a26cc497c283d27bae9b3   none                null             local
c288470c46f6c8949c5f7e5099b5b7947b07eabe8d9a27d79a9cbf111adcbf47   host                host             local
7b369448dccbf865d397c8d2be0cda7cf7edc6b0945f77d2529912ae917a0185   bridge              bridge           local
95e74588f40db048e86320c6526440c504650a1ff3e9f7d60a497c4d2163e5bd   foo                 bridge           local
63d1ff1f77b07ca51070a8c227e962238358bd310bde1529cf62e6c307ade161   dev                 bridge           local
```

### 필터링(--filter) {#filter}

필터링 플래그(`-f` 또는 `--filter`)의 형식은 `key=value` 쌍입니다. 필터가 둘 이상이면 플래그를 여러 번 전달합니다(예: `--filter "foo=bar" --filter "bif=baz"`). 여러 필터 플래그는 `OR` 필터로 결합됩니다. 예를 들어 `-f type=custom -f type=builtin`은 `custom`과 `builtin` 네트워크를 모두 반환합니다.

현재 지원되는 필터는 다음과 같습니다.

* driver
* id(네트워크의 ID)
* label(`label=<key>` 또는 `label=<key>=<value>`)
* name(네트워크의 이름)
* scope(`swarm|global|local`)
* type(`custom|builtin`)

#### 드라이버

`driver` 필터는 드라이버를 기준으로 네트워크를 매칭합니다.

다음 예제는 `bridge` 드라이버를 사용하는 네트워크와 일치합니다.

```console
$ docker network ls --filter driver=bridge
NETWORK ID          NAME                DRIVER            SCOPE
db9db329f835        test1               bridge            local
f6e212da9dfd        test2               bridge            local
```

#### ID

`id` 필터는 네트워크 ID의 전체 또는 일부와 일치하는 네트워크를 찾습니다.

다음 필터는 ID에 `63d1ff1f77b0...` 문자열이 포함된 모든 네트워크와 일치합니다.

```console
$ docker network ls --filter id=63d1ff1f77b07ca51070a8c227e962238358bd310bde1529cf62e6c307ade161
NETWORK ID          NAME                DRIVER           SCOPE
63d1ff1f77b0        dev                 bridge           local
```

다음과 같이 ID의 부분 문자열로 필터링할 수도 있습니다.

```console
$ docker network ls --filter id=95e74588f40d
NETWORK ID          NAME                DRIVER          SCOPE
95e74588f40d        foo                 bridge          local

$ docker network ls --filter id=95e
NETWORK ID          NAME                DRIVER          SCOPE
95e74588f40d        foo                 bridge          local
```

#### 레이블

`label` 필터는 `label`의 존재 여부만으로, 또는 `label`과 값으로 네트워크를 매칭합니다.

다음 필터는 값과 관계없이 `usage` 레이블이 있는 네트워크와 일치합니다.

```console
$ docker network ls -f "label=usage"
NETWORK ID          NAME                DRIVER         SCOPE
db9db329f835        test1               bridge         local
f6e212da9dfd        test2               bridge         local
```

다음 필터는 값이 `prod`인 `usage` 레이블이 있는 네트워크와 일치합니다.

```console
$ docker network ls -f "label=usage=prod"
NETWORK ID          NAME                DRIVER        SCOPE
f6e212da9dfd        test2               bridge        local
```

#### 이름

`name` 필터는 네트워크 이름의 전체 또는 일부와 일치하는 네트워크를 찾습니다.

다음 필터는 이름에 `foobar` 문자열이 포함된 모든 네트워크와 일치합니다.

```console
$ docker network ls --filter name=foobar
NETWORK ID          NAME                DRIVER       SCOPE
06e7eef0a170        foobar              bridge       local
```

다음과 같이 이름의 부분 문자열로 필터링할 수도 있습니다.

```console
$ docker network ls --filter name=foo
NETWORK ID          NAME                DRIVER       SCOPE
95e74588f40d        foo                 bridge       local
06e7eef0a170        foobar              bridge       local
```

#### 범위

`scope` 필터는 범위를 기준으로 네트워크를 매칭합니다.

다음 예제는 범위가 `swarm`인 네트워크와 일치합니다.

```console
$ docker network ls --filter scope=swarm
NETWORK ID          NAME                DRIVER              SCOPE
xbtm0v4f1lfh        ingress             overlay             swarm
ic6r88twuu92        swarmnet            overlay             swarm
```

다음 예제는 범위가 `local`인 네트워크와 일치합니다.

```console
$ docker network ls --filter scope=local
NETWORK ID          NAME                DRIVER              SCOPE
e85227439ac7        bridge              bridge              local
0ca0e19443ed        host                host                local
ca13cc149a36        localnet            bridge              local
f9e115d2de35        none                null                local
```

#### 유형

`type` 필터는 두 가지 값을 지원합니다. `builtin`은 미리 정의된 네트워크(`bridge`, `none`, `host`)를 표시하고, `custom`은 사용자가 정의한 네트워크를 표시합니다.

다음 필터는 사용자가 정의한 모든 네트워크와 일치합니다.

```console
$ docker network ls --filter type=custom
NETWORK ID          NAME                DRIVER       SCOPE
95e74588f40d        foo                 bridge       local
63d1ff1f77b0        dev                 bridge       local
```

이 플래그를 사용하면 일괄 정리가 가능합니다. 예를 들어 이 필터를 사용해 사용자가 정의한 모든 네트워크를 삭제합니다.

```console
$ docker network rm `docker network ls --filter type=custom -q`
```

컨테이너가 연결된 네트워크를 제거하려고 하면 경고가 표시됩니다.

### 출력 형식 지정(--format) {#format}

형식 지정 옵션(`--format`)은 Go 템플릿을 사용해 네트워크 출력을 보기 좋게 표시합니다.

Go 템플릿에 사용할 수 있는 유효한 자리 표시자는 다음과 같습니다.

| 플레이스홀더  | 설명                                                                            |
|--------------|----------------------------------------------------------------------------------------|
| `.ID`        | 네트워크 ID                                                                             |
| `.Name`      | 네트워크 이름                                                                           |
| `.Driver`    | 네트워크 드라이버                                                                         |
| `.Scope`     | 네트워크 범위(local, global)                                                          |
| `.IPv6`      | 네트워크에서 IPv6가 활성화되어 있는지 여부입니다.                                         |
| `.Internal`  | 네트워크가 내부 네트워크인지 여부입니다.                                                |
| `.Labels`    | 네트워크에 할당된 모든 레이블입니다.                                                    |
| `.Label`     | 이 네트워크의 특정 레이블 값입니다. 예: `{{.Label "project.version"}}` |
| `.CreatedAt` | 네트워크가 생성된 시간                                                      |

`--format` 옵션을 사용하면 `network ls` 명령은 템플릿에 선언된 그대로 데이터를 출력하거나, `table` 지시어를 사용한 경우 열 머리글도 함께 포함합니다.

다음 예제는 머리글이 없는 템플릿을 사용해 모든 네트워크의 `ID`와 `Driver` 항목을 콜론(`:`)으로 구분해 출력합니다.

```console
$ docker network ls --format "{{.ID}}: {{.Driver}}"
afaaab448eb2: bridge
d1584f8dc718: host
391df270dc66: null
```

모든 네트워크를 JSON 형식으로 나열하려면 `json` 지시어를 사용합니다.

```console
$ docker network ls --format json
{"CreatedAt":"2021-03-09 21:41:29.798999529 +0000 UTC","Driver":"bridge","ID":"f33ba176dd8e","IPv6":"false","Internal":"false","Labels":"","Name":"bridge","Scope":"local"}
{"CreatedAt":"2021-03-09 21:41:29.772806592 +0000 UTC","Driver":"host","ID":"caf47bb3ac70","IPv6":"false","Internal":"false","Labels":"","Name":"host","Scope":"local"}
{"CreatedAt":"2021-03-09 21:41:29.752212603 +0000 UTC","Driver":"null","ID":"9d096c122066","IPv6":"false","Internal":"false","Labels":"","Name":"none","Scope":"local"}
```
