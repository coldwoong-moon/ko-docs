<!-- 원문: https://docs.docker.com/reference/cli/docker/service/inspect/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker service inspect

| 설명 | 하나 이상의 서비스에 대한 자세한 정보 표시 |
| - | - |
| **사용법** | `docker service inspect [OPTIONS] SERVICE [SERVICE...]` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

지정한 서비스를 검사합니다.

기본적으로 모든 결과를 JSON 배열로 렌더링합니다. 형식을 지정하면 각 결과에 대해 지정한 템플릿이 실행됩니다.

형식에 대한 모든 세부 사항은 Go의 [text/template](https://pkg.go.dev/text/template) 패키지에 설명되어 있습니다.

!!! note "Note"

    이 명령은 클러스터 관리 명령이며 swarm 매니저 노드에서 실행해야 합니다. 매니저와 워커에 대해 알아보려면 문서의 [Swarm 모드 섹션](../../../../engine/swarm/index.md)을 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-f, --format`](#format) |  | 사용자 지정 템플릿으로 출력 형식 지정:<br>'json':             JSON 형식으로 출력<br>'TEMPLATE':         지정한 Go 템플릿으로 출력<br>템플릿으로 출력 형식을 지정하는 방법은 <https://docs.docker.com/go/formatting/> 참고 |
| [`--pretty`](#pretty) |  | 정보를 사람이 읽기 쉬운 형식으로 출력 |

## 예제

### 이름 또는 ID로 서비스 검사하기

*이름*이나 *ID*로 서비스를 검사할 수 있습니다.

예를 들어 다음과 같은 서비스가 있다고 가정합니다.

```console
$ docker service ls
ID            NAME   MODE        REPLICAS  IMAGE
dmu1ept4cxcf  redis  replicated  3/3       redis:7.4.1
```

`docker service inspect redis`와 `docker service inspect dmu1ept4cxcf`는 모두 같은 결과를 생성합니다.

```console
$ docker service inspect redis
```

출력은 JSON 형식입니다. 예를 들면 다음과 같습니다.

```json
[
  {
    "ID": "dmu1ept4cxcfe8k8lhtux3ro3",
    "Version": {
      "Index": 12
    },
    "CreatedAt": "2016-06-17T18:44:02.558012087Z",
    "UpdatedAt": "2016-06-17T18:44:02.558012087Z",
    "Spec": {
      "Name": "redis",
      "TaskTemplate": {
        "ContainerSpec": {
          "Image": "redis:7.4.1"
        },
        "Resources": {
          "Limits": {},
          "Reservations": {}
        },
        "RestartPolicy": {
          "Condition": "any",
          "MaxAttempts": 0
        },
        "Placement": {}
      },
      "Mode": {
        "Replicated": {
          "Replicas": 1
        }
      },
      "UpdateConfig": {},
      "EndpointSpec": {
        "Mode": "vip"
      }
    },
    "Endpoint": {
      "Spec": {}
    }
  }
]
```

```console
$ docker service inspect dmu1ept4cxcf

[
  {
    "ID": "dmu1ept4cxcfe8k8lhtux3ro3",
    "Version": {
      "Index": 12
    },
    ...
  }
]
```

### 서식 지정(--pretty) {#pretty}

`--pretty` 옵션을 사용하면 inspect 출력을 기본 JSON 출력 대신 사람이 읽을 수 있는 형식으로 출력할 수 있습니다.

```console
$ docker service inspect --pretty frontend

ID:     c8wgl7q4ndfd52ni6qftkvnnp
Name:   frontend
Labels:
 - org.example.projectname=demo-app
Service Mode:   REPLICATED
 Replicas:      5
Placement:
UpdateConfig:
 Parallelism:   0
 On failure:    pause
 Max failure ratio: 0
ContainerSpec:
 Image:     nginx:alpine
Resources:
Networks:   net1
Endpoint Mode:  vip
Ports:
 PublishedPort = 4443
  Protocol = tcp
  TargetPort = 443
  PublishMode = ingress
```

`--format pretty`를 사용해도 같은 효과를 얻을 수 있습니다.

### 출력 형식 지정(--format) {#format}

--format 옵션을 사용하면 서비스에 대한 특정 정보를 얻을 수 있습니다. `--format` 옵션은 서비스에 대한 특정 정보를 얻는 데 사용할 수 있습니다. 예를 들어 다음 명령은 "redis" 서비스의 레플리카 수를 출력합니다.

```console
$ docker service inspect --format='{{.Spec.Mode.Replicated.Replicas}}' redis

10
```
