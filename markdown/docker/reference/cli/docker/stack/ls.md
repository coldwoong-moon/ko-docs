<!-- 원문: https://docs.docker.com/reference/cli/docker/stack/ls/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker stack ls

| 설명 | 스택 목록 표시 |
| - | - |
| **사용법** | `docker stack ls [OPTIONS]` |
| **별칭** | `docker stack list` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

스택을 나열합니다.

!!! note "Note"

    이 명령은 클러스터 관리 명령이며 swarm 매니저 노드에서 실행해야 합니다. 매니저와 워커에 대해 알아보려면 문서의 [Swarm 모드 섹션](../../../../engine/swarm/index.md)을 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`--format`](#format) |  | 사용자 지정 템플릿으로 출력 형식 지정:<br>'table':            열 제목이 있는 표 형식으로 출력(기본값)<br>'table TEMPLATE':   지정한 Go 템플릿을 사용해 표 형식으로 출력<br>'json':             JSON 형식으로 출력<br>'TEMPLATE':         지정한 Go 템플릿으로 출력<br>템플릿으로 출력 형식을 지정하는 방법은 <https://docs.docker.com/go/formatting/> 참고 |

## 예제

다음 명령은 모든 스택과 몇 가지 추가 정보를 표시합니다.

```console
$ docker stack ls

ID                 SERVICES            ORCHESTRATOR
myapp              2                   Kubernetes
vossibility-stack  6                   Swarm
```

### 출력 형식 지정(--format) {#format}

서식 옵션(`--format`)은 Go 템플릿을 사용해 스택을 보기 좋게 표시합니다.

Go 템플릿에 사용할 수 있는 유효한 자리 표시자는 다음과 같습니다.

| 플레이스홀더    | 설명               |
|-----------------|--------------------|
| `.Name`         | 스택 이름          |
| `.Services`     | 서비스 수          |
| `.Orchestrator` | 오케스트레이터 이름 |
| `.Namespace`    | 네임스페이스       |

`--format` 옵션을 사용하면 `stack ls` 명령은 템플릿에 선언된 그대로 데이터를 출력하거나, `table` 지시문을 사용하는 경우 열 제목도 함께 포함합니다.

다음 예시는 제목이 없는 템플릿을 사용하며, 모든 스택의 `Name`과 `Services` 항목을 콜론(`:`)으로 구분해 출력합니다.

```console
$ docker stack ls --format "{{.Name}}: {{.Services}}"
web-server: 1
web-cache: 4
```

모든 스택을 JSON 형식으로 나열하려면 `json` 지시문을 사용합니다.

```console
$ docker stack ls --format json
{"Name":"myapp","Namespace":"","Orchestrator":"Swarm","Services":"3"}
```
