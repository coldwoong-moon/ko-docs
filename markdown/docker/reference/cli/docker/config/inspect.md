<!-- 원문: https://docs.docker.com/reference/cli/docker/config/inspect/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker config inspect

| 설명 | 하나 이상의 config에 대한 상세 정보 표시 |
| - | - |
| **사용법** | `docker config inspect [OPTIONS] CONFIG [CONFIG...]` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

지정한 config를 검사합니다.

기본적으로 모든 결과를 JSON 배열로 렌더링합니다. 형식을 지정하면 각 결과에 대해 지정한 템플릿이 실행됩니다.

형식에 대한 모든 세부 사항은 Go의 [text/template](https://pkg.go.dev/text/template) 패키지에 설명되어 있습니다.

config 사용에 대한 자세한 내용은 [Docker Configs를 사용하여 구성 데이터 저장](../../../../engine/swarm/configs.md)을 참고하세요.

!!! note "Note"

    이 명령은 클러스터 관리 명령이며 Swarm 매니저 노드에서 실행해야 합니다. 매니저와 워커에 대해 알아보려면 문서의 [Swarm 모드 섹션](../../../../engine/swarm/index.md)을 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-f, --format`](#format) |  | 사용자 지정 템플릿을 사용하여 출력 형식 지정:<br>'json':             JSON 형식으로 출력<br>'TEMPLATE':         지정한 Go 템플릿을 사용하여 출력합니다.<br>템플릿을 사용한 출력 형식 지정에 대한 자세한 내용은 <https://docs.docker.com/go/formatting/>을 참고하세요 |
| `--pretty` |  | 사람이 읽기 쉬운 형식으로 정보 출력 |

## 예제

### 이름 또는 ID로 config 검사

*이름* 또는 *ID*로 config를 검사할 수 있습니다.

예를 들어 다음과 같은 config가 있다고 가정합니다.

```console
$ docker config ls

ID                          NAME                CREATED             UPDATED
eo7jnzguqgtpdah3cm5srfb97   my_config           3 minutes ago       3 minutes ago
```

```console
$ docker config inspect config.json
```

출력은 JSON 형식입니다. 예를 들면 다음과 같습니다.

```json
[
  {
    "ID": "eo7jnzguqgtpdah3cm5srfb97",
    "Version": {
      "Index": 17
    },
    "CreatedAt": "2017-03-24T08:15:09.735271783Z",
    "UpdatedAt": "2017-03-24T08:15:09.735271783Z",
    "Spec": {
      "Name": "my_config",
      "Labels": {
        "env": "dev",
        "rev": "20170324"
      },
      "Data": "aGVsbG8K"
    }
  }
]
```

### 출력 형식 지정(--format) {#format}

--format 옵션을 사용하여 config에 대한 특정 정보를 얻을 수 있습니다. 다음 예제 명령은 config의 생성 시간을 출력합니다.

```console
$ docker config inspect --format='{{.CreatedAt}}' eo7jnzguqgtpdah3cm5srfb97

2017-03-24 08:15:09.735271783 +0000 UTC
```
