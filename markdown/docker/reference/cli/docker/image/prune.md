<!-- 원문: https://docs.docker.com/reference/cli/docker/image/prune/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker image prune

| 설명 | 사용하지 않는 이미지 제거 |
| - | - |
| **사용법** | `docker image prune [OPTIONS]` |

## 설명

모든 댕글링 이미지를 제거합니다. `-a`를 지정하면 어떤 컨테이너에서도 참조하지 않는 모든 이미지도 함께 제거합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-a, --all` |  | 댕글링 이미지뿐 아니라 사용하지 않는 모든 이미지 제거 |
| [`--filter`](#filter) |  | 필터 값 제공(예: `until=<timestamp>`) |
| `-f, --force` |  | 확인 프롬프트를 표시하지 않기 |

## 예제

출력 예는 다음과 같습니다.

```console
$ docker image prune -a

WARNING! This will remove all images without at least one container associated to them.
Are you sure you want to continue? [y/N] y
Deleted Images:
untagged: alpine:latest
untagged: alpine@sha256:3dcdb92d7432d56604d4545cbd324b14e647b313626d99b889d0626de158f73a
deleted: sha256:4e38e38c8ce0b8d9041a9c4fefe786631d1416225e13b0bfe8cfa2321aec4bba
deleted: sha256:4fe15f8d0ae69e169824f25f1d4da3015a48feeeeebb265cd2e328e15c6a869f
untagged: alpine:3.3
untagged: alpine@sha256:4fa633f4feff6a8f02acfc7424efd5cb3e76686ed3218abf4ca0fa4a2a358423
untagged: my-jq:latest
deleted: sha256:ae67841be6d008a374eff7c2a974cde3934ffe9536a7dc7ce589585eddd83aff
deleted: sha256:34f6f1261650bc341eb122313372adc4512b4fceddc2a7ecbb84f0958ce5ad65
deleted: sha256:cf4194e8d8db1cb2d117df33f2c75c0369c3a26d96725efb978cc69e046b87e7
untagged: my-curl:latest
deleted: sha256:b2789dd875bf427de7f9f6ae001940073b3201409b14aba7e5db71f408b8569e
deleted: sha256:96daac0cb203226438989926fc34dd024f365a9a8616b93e168d303cfe4cb5e9
deleted: sha256:5cbd97a14241c9cd83250d6b6fc0649833c4a3e84099b968dd4ba403e609945e
deleted: sha256:a0971c4015c1e898c60bf95781c6730a05b5d8a2ae6827f53837e6c9d38efdec
deleted: sha256:d8359ca3b681cc5396a4e790088441673ed3ce90ebc04de388bfcd31a0716b06
deleted: sha256:83fc9ba8fb70e1da31dfcc3c88d093831dbd4be38b34af998df37e8ac538260c
deleted: sha256:ae7041a4cc625a9c8e6955452f7afe602b401f662671cea3613f08f3d9343b35
deleted: sha256:35e0f43a37755b832f0bbea91a2360b025ee351d7309dae0d9737bc96b6d0809
deleted: sha256:0af941dd29f00e4510195dd00b19671bc591e29d1495630e7e0f7c44c1e6a8c0
deleted: sha256:9fc896fc2013da84f84e45b3096053eb084417b42e6b35ea0cce5a3529705eac
deleted: sha256:47cf20d8c26c46fff71be614d9f54997edacfe8d46d51769706e5aba94b16f2b
deleted: sha256:2c675ee9ed53425e31a13e3390bf3f539bf8637000e4bcfbb85ee03ef4d910a1

Total reclaimed space: 16.43 MB
```

### 필터링(--filter) {#filter}

필터링 플래그(`--filter`)의 형식은 "key=value"입니다. 필터가 둘 이상이면 플래그를 여러 번 전달합니다(예: `--filter "foo=bar" --filter "bif=baz"`).

여러 필터를 제공하면 다음과 같이 결합됩니다.

- **서로 다른 키**를 사용하는 여러 필터는 AND 논리로 결합됩니다.
    이미지가 정리되려면 모든 필터 조건을 충족해야 합니다.
- **같은 키**를 사용하는 여러 필터는 OR 논리로 결합됩니다.
    이미지가 해당 키의 값 중 하나라도 일치하면 정리됩니다.

예를 들어 `--filter "label=foo" --filter "until=24h"`는 `foo` 레이블이 **있고** 만들어진 지 24시간이 넘은 이미지를 정리합니다. 반대로 `--filter "label=foo" --filter "label=bar"`는 `foo` **또는** `bar` 레이블 중 **하나라도** 있는 이미지를 정리합니다.

현재 지원되는 필터는 다음과 같습니다.

* until(`<timestamp>`) - 지정한 타임스탬프 이전에 만들어진 이미지만 제거합니다.
* label(`label=<key>`, `label=<key>=<value>`, `label!=<key>` 또는 `label!=<key>=<value>`) - 지정한 레이블이 있는(`label!=...`을 사용한 경우에는 없는) 이미지만 제거합니다.

`until` 필터에는 Unix 타임스탬프, 날짜 형식의 타임스탬프, 또는 [ParseDuration](https://pkg.go.dev/time#ParseDuration)이 지원하는 Go 기간 문자열(예: `10m`, `1h30m`)을 사용할 수 있으며, 기간은 데몬 머신의 시간을 기준으로 계산됩니다. 날짜 형식의 타임스탬프로 지원되는 형식은 RFC3339Nano, RFC3339, `2006-01-02T15:04:05`, `2006-01-02T15:04:05.999999999`, `2006-01-02T07:00`, `2006-01-02`입니다. 타임스탬프 끝에 `Z`나 `+-00:00` 시간대 오프셋을 제공하지 않으면 데몬의 로컬 시간대가 사용됩니다. Unix 타임스탬프를 제공할 때는 seconds[.nanoseconds]를 입력합니다. 여기서 seconds는 1970년 1월 1일(UTC/GMT 자정) 이후 경과한 초 수(윤초 제외, Unix epoch 또는 Unix 시간이라고도 함)이고, 선택적인 .nanoseconds 필드는 아홉 자리를 넘지 않는 초의 소수 부분입니다.

`label` 필터는 두 가지 형식을 받습니다. 하나는 `label=...`(`label=<key>` 또는 `label=<key>=<value>`)로, 지정한 레이블이 있는 이미지를 제거합니다. 다른 하나는 `label!=...`(`label!=<key>` 또는 `label!=<key>=<value>`)로, 지정한 레이블이 없는 이미지를 제거합니다.

!!! note "Note"

    **제거될 대상 예측하기**

    긍정 필터링(레이블이 존재하는지 또는 레이블이 특정 값을 갖는지 검사)을 사용하는 경우, 같은 필터링 구문으로 `docker image ls`를 사용해 어떤 이미지가 필터와 일치하는지 확인할 수 있습니다.

    그러나 부정 필터링(레이블이 없는지 또는 레이블이 특정 값을 갖지 않는지 검사)을 사용하는 경우, 이 유형의 필터는 `docker image ls`에서 동작하지 않으므로 어떤 이미지가 제거될지 쉽게 예측할 수 없습니다. 또한 `docker image prune`의 확인 프롬프트는 `--filter`를 사용하더라도 항상 모든 댕글링 이미지가 제거된다고 경고합니다.

다음은 `2017-01-04T00:00:00` 이전에 만들어진 이미지를 제거합니다.

```console
$ docker images --format 'table {{.Repository}}\t{{.Tag}}\t{{.ID}}\t{{.CreatedAt}}\t{{.Size}}'
REPOSITORY          TAG                 IMAGE ID            CREATED AT                      SIZE
foo                 latest              2f287ac753da        2017-01-04 13:42:23 -0800 PST   3.98 MB
alpine              latest              88e169ea8f46        2016-12-27 10:17:25 -0800 PST   3.98 MB
busybox             latest              e02e811dd08f        2016-10-07 14:03:58 -0700 PDT   1.09 MB

$ docker image prune -a --force --filter "until=2017-01-04T00:00:00"

Deleted Images:
untagged: alpine:latest
untagged: alpine@sha256:dfbd4a3a8ebca874ebd2474f044a0b33600d4523d03b0df76e5c5986cb02d7e8
untagged: busybox:latest
untagged: busybox@sha256:29f5d56d12684887bdfa50dcd29fc31eea4aaf4ad3bec43daf19026a7ce69912
deleted: sha256:e02e811dd08fd49e7f6032625495118e63f597eb150403d02e3238af1df240ba
deleted: sha256:e88b3f82283bc59d5e0df427c824e9f95557e661fcb0ea15fb0fb6f97760f9d9

Total reclaimed space: 1.093 MB

$ docker images --format 'table {{.Repository}}\t{{.Tag}}\t{{.ID}}\t{{.CreatedAt}}\t{{.Size}}'

REPOSITORY          TAG                 IMAGE ID            CREATED AT                      SIZE
foo                 latest              2f287ac753da        2017-01-04 13:42:23 -0800 PST   3.98 MB
```

다음은 만들어진 지 10일(`240h`)이 넘은 이미지를 제거합니다.

```console
$ docker images

REPOSITORY          TAG                 IMAGE ID            CREATED             SIZE
foo                 latest              2f287ac753da        14 seconds ago      3.98 MB
alpine              latest              88e169ea8f46        8 days ago          3.98 MB
debian              jessie              7b0a06c805e8        2 months ago        123 MB
busybox             latest              e02e811dd08f        2 months ago        1.09 MB
golang              1.7.0               138c2e655421        4 months ago        670 MB

$ docker image prune -a --force --filter "until=240h"

Deleted Images:
untagged: golang:1.7.0
untagged: golang@sha256:6765038c2b8f407fd6e3ecea043b44580c229ccfa2a13f6d85866cf2b4a9628e
deleted: sha256:138c2e6554219de65614d88c15521bfb2da674cbb0bf840de161f89ff4264b96
deleted: sha256:ec353c2e1a673f456c4b78906d0d77f9d9456cfb5229b78c6a960bfb7496b76a
deleted: sha256:fe22765feaf3907526b4921c73ea6643ff9e334497c9b7e177972cf22f68ee93
deleted: sha256:ff845959c80148421a5c3ae11cc0e6c115f950c89bc949646be55ed18d6a2912
deleted: sha256:a4320831346648c03db64149eafc83092e2b34ab50ca6e8c13112388f25899a7
deleted: sha256:4c76020202ee1d9709e703b7c6de367b325139e74eebd6b55b30a63c196abaf3
deleted: sha256:d7afd92fb07236c8a2045715a86b7d5f0066cef025018cd3ca9a45498c51d1d6
deleted: sha256:9e63c5bce4585dd7038d830a1f1f4e44cb1a1515b00e620ac718e934b484c938
untagged: debian:jessie
untagged: debian@sha256:c1af755d300d0c65bb1194d24bce561d70c98a54fb5ce5b1693beb4f7988272f
deleted: sha256:7b0a06c805e8f23807fb8856621c60851727e85c7bcb751012c813f122734c8d
deleted: sha256:f96222d75c5563900bc4dd852179b720a0885de8f7a0619ba0ac76e92542bbc8

Total reclaimed space: 792.6 MB

$ docker images

REPOSITORY          TAG                 IMAGE ID            CREATED              SIZE
foo                 latest              2f287ac753da        About a minute ago   3.98 MB
alpine              latest              88e169ea8f46        8 days ago           3.98 MB
busybox             latest              e02e811dd08f        2 months ago         1.09 MB
```

다음 예제는 `deprecated` 레이블이 있는 이미지를 제거합니다.

```console
$ docker image prune --filter="label=deprecated"
```

다음 예제는 `maintainer` 레이블이 `john`으로 설정된 이미지를 제거합니다.

```console
$ docker image prune --filter="label=maintainer=john"
```

이 예제는 `maintainer` 레이블이 없는 이미지를 제거합니다.

```console
$ docker image prune --filter="label!=maintainer"
```

이 예제는 maintainer 레이블이 `john`으로 설정되지 않은 이미지를 제거합니다.

```console
$ docker image prune --filter="label!=maintainer=john"
```

!!! note "Note"

    `prune`이 무언가를 제거하기 전에 확인 프롬프트가 표시되지만, 제거될 수 있는 대상의 목록은 표시되지 않습니다. 또한 `docker image ls`는 부정 필터링을 지원하지 않으므로 실제로 어떤 이미지가 제거될지 예측하기 어렵습니다.
