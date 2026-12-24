<!-- 원문: https://docs.docker.com/reference/cli/docker/secret/create/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker secret create

| 설명 | 파일 또는 STDIN의 내용으로 시크릿 생성 |
| - | - |
| **사용법** | `docker secret create [OPTIONS] SECRET [file\|-]` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

표준 입력이나 파일을 시크릿 내용으로 사용해 시크릿을 생성합니다.

시크릿 사용에 대한 자세한 내용은 [Docker 시크릿으로 민감한 데이터 관리하기](../../../../engine/swarm/secrets.md)를 참고하세요.

!!! note "Note"

    이 명령은 클러스터 관리 명령이며 swarm 매니저 노드에서 실행해야 합니다. 매니저와 워커에 대해 알아보려면 문서의 [Swarm 모드 섹션](../../../../engine/swarm/index.md)을 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-d, --driver` |  | (API 1.31+) 시크릿 드라이버 |
| [`-l, --label`](#label) |  | 시크릿 레이블 |
| `--template-driver` |  | (API 1.37+) 템플릿 드라이버 |

## 예제

### 시크릿 생성하기

```console
$ printf "my super secret password" | docker secret create my_secret -

onakdyv307se2tl7nl20anokv

$ docker secret ls

ID                          NAME                CREATED             UPDATED
onakdyv307se2tl7nl20anokv   my_secret           6 seconds ago       6 seconds ago
```

### 파일로 시크릿 생성하기

```console
$ docker secret create my_secret ./secret.json

dg426haahpi5ezmkkj5kyl3sn

$ docker secret ls

ID                          NAME                CREATED             UPDATED
dg426haahpi5ezmkkj5kyl3sn   my_secret           7 seconds ago       7 seconds ago
```

### 레이블이 있는 시크릿 생성하기(--label) {#label}

```console
$ docker secret create \
  --label env=dev \
  --label rev=20170324 \
  my_secret ./secret.json

eo7jnzguqgtpdah3cm5srfb97
```

```console
$ docker secret inspect my_secret

[
    {
        "ID": "eo7jnzguqgtpdah3cm5srfb97",
        "Version": {
            "Index": 17
        },
        "CreatedAt": "2017-03-24T08:15:09.735271783Z",
        "UpdatedAt": "2017-03-24T08:15:09.735271783Z",
        "Spec": {
            "Name": "my_secret",
            "Labels": {
                "env": "dev",
                "rev": "20170324"
            }
        }
    }
]
```
