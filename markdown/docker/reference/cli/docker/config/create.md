<!-- 원문: https://docs.docker.com/reference/cli/docker/config/create/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker config create

| 설명 | 파일 또는 STDIN에서 config 생성 |
| - | - |
| **사용법** | `docker config create [OPTIONS] CONFIG file\|-` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

표준 입력 또는 파일에서 읽은 config 내용으로 config를 생성합니다.

config 사용에 대한 자세한 내용은 [Docker Configs를 사용하여 구성 데이터 저장](../../../../engine/swarm/configs.md)을 참고하세요.

!!! note "Note"

    이 명령은 클러스터 관리 명령이며 Swarm 매니저 노드에서 실행해야 합니다. 매니저와 워커에 대해 알아보려면 문서의 [Swarm 모드 섹션](../../../../engine/swarm/index.md)을 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-l, --label`](#label) |  | config 레이블 |
| `--template-driver` |  | (API 1.37+) 템플릿 드라이버 |

## 예제

### config 생성

```console
$ printf <config> | docker config create my_config -

onakdyv307se2tl7nl20anokv

$ docker config ls

ID                          NAME                CREATED             UPDATED
onakdyv307se2tl7nl20anokv   my_config           6 seconds ago       6 seconds ago
```

### 파일로 config 생성

```console
$ docker config create my_config ./config.json

dg426haahpi5ezmkkj5kyl3sn

$ docker config ls

ID                          NAME                CREATED             UPDATED
dg426haahpi5ezmkkj5kyl3sn   my_config           7 seconds ago       7 seconds ago
```

### 레이블이 있는 config 생성(-l, --label) {#label}

```console
$ docker config create \
    --label env=dev \
    --label rev=20170324 \
    my_config ./config.json

eo7jnzguqgtpdah3cm5srfb97
```

```console
$ docker config inspect my_config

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
