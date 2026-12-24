<!-- 원문: https://docs.docker.com/reference/cli/docker/system/prune/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker system prune

| 설명 | 사용하지 않는 데이터 제거 |
| - | - |
| **사용법** | `docker system prune [OPTIONS]` |

## 설명

사용하지 않는 모든 컨테이너, 네트워크, 이미지(댕글링 이미지와 사용하지 않는 이미지 모두), 사용하지 않는 [빌드 캐시](../../../../build/cache/index.md), 그리고 선택적으로 볼륨을 제거합니다.

이 명령을 사용하면 빌드 캐시는 항상 정리 대상이 됩니다(`RUN --mount=type=cache`로 생성된 BuildKit 캐시 마운트 포함). 컨테이너, 네트워크, 이미지를 제거하지 않고 빌드 캐시만 회수하려면 [`docker builder prune`](../builder/prune.md)을 사용하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-a, --all` |  | 댕글링 이미지뿐 아니라 사용하지 않는 모든 이미지 제거 |
| [`--filter`](#filter) |  | (API 1.28+) 필터 값 제공(예: `label=<key>=<value>`) |
| `-f, --force` |  | 확인 메시지를 표시하지 않음 |
| `--volumes` |  | 익명 볼륨 정리 |

## 예제

```console
$ docker system prune

WARNING! This will remove:
        - all stopped containers
        - all networks not used by at least one container
        - all dangling images
        - unused build cache
Are you sure you want to continue? [y/N] y

Deleted Containers:
f44f9b81948b3919590d5f79a680d8378f1139b41952e219830a33027c80c867
792776e68ac9d75bce4092bc1b5cc17b779bc926ab04f4185aec9bf1c0d4641f

Deleted Networks:
network1
network2

Deleted Images:
untagged: hello-world@sha256:f3b3b28a45160805bb16542c9531888519430e9e6d6ffc09d72261b0d26ff74f
deleted: sha256:1815c82652c03bfd8644afda26fb184f2ed891d921b20a0703b46768f9755c57
deleted: sha256:45761469c965421a92a69cc50e92c01e0cfa94fe026cdd1233445ea00e96289a

Total reclaimed space: 1.84kB
```

기본적으로 현재 볼륨을 사용하는 컨테이너가 없을 때 중요한 데이터가 삭제되는 것을 방지하기 위해 볼륨은 제거되지 않습니다. 익명 볼륨도 정리하려면 명령을 실행할 때 `--volumes` 플래그를 사용합니다.

```console
$ docker system prune -a --volumes

WARNING! This will remove:
        - all stopped containers
        - all networks not used by at least one container
        - all anonymous volumes not used by at least one container
        - all images without at least one container associated to them
        - all build cache
Are you sure you want to continue? [y/N] y

Deleted Containers:
0998aa37185a1a7036b0e12cf1ac1b6442dcfa30a5c9650a42ed5010046f195b
73958bfb884fa81fa4cc6baf61055667e940ea2357b4036acbbe25a60f442a4d

Deleted Networks:
my-network-a
my-network-b

Deleted Volumes:
1e31bcd425e913d9f65ec0c3841e9c4ebb543aead2a1cfe0d95a7c5e88bb5026
6a6ab3d6b8d740a1c1d4dbe36a9c5f043dd4bac5f78abfa7d1f2ae5789fe60b0

Deleted Images:
untagged: my-curl:latest
deleted: sha256:7d88582121f2a29031d92017754d62a0d1a215c97e8f0106c586546e7404447d
deleted: sha256:dd14a93d83593d4024152f85d7c63f76aaa4e73e228377ba1d130ef5149f4d8b
untagged: alpine:3.3
deleted: sha256:695f3d04125db3266d4ab7bbb3c6b23aa4293923e762aa2562c54f49a28f009f
untagged: alpine:latest
deleted: sha256:ee4603260daafe1a8c2f3b78fd760922918ab2441cbb2853ed5c439e59c52f96
deleted: sha256:9007f5987db353ec398a223bc5a135c5a9601798ba20a1abba537ea2f8ac765f
deleted: sha256:71fa90c8f04769c9721459d5aa0936db640b92c8c91c9b589b54abd412d120ab
deleted: sha256:bb1c3357b3c30ece26e6604aea7d2ec0ace4166ff34c3616701279c22444c0f3
untagged: my-jq:latest
deleted: sha256:6e66d724542af9bc4c4abf4a909791d7260b6d0110d8e220708b09e4ee1322e1
deleted: sha256:07b3fa89d4b17009eb3988dfc592c7d30ab3ba52d2007832dffcf6d40e3eda7f
deleted: sha256:3a88a5c81eb5c283e72db2dbc6d65cbfd8e80b6c89bb6e714cfaaa0eed99c548

Total reclaimed space: 13.5 MB
```

### 필터링(--filter) {#filter}

필터링 플래그(`--filter`)의 형식은 "key=value"입니다. 필터가 둘 이상이면 플래그를 여러 번 전달합니다(예: `--filter "foo=bar" --filter "bif=baz"`).

여러 필터를 제공하면 다음과 같이 결합됩니다.

- **키가 다른** 여러 필터는 AND 논리로 결합됩니다. 항목이 모든 필터 조건을 만족해야 정리됩니다.
- **키가 같은** 여러 필터는 OR 논리로 결합됩니다. 항목이 해당 키의 값 중 하나라도 일치하면 정리됩니다.

예를 들어 `--filter "label=foo" --filter "until=24h"`는 `foo` 레이블이 있고 **동시에** 24시간보다 더 전에 생성된 항목을 정리합니다. 반대로 `--filter "label=foo" --filter "label=bar"`는 `foo` **또는** `bar` 레이블 중 **하나라도** 있는 항목을 정리합니다.

현재 지원되는 필터는 다음과 같습니다.

* until(`<timestamp>`) - 지정한 타임스탬프 이전에 생성된 컨테이너, 이미지, 네트워크만 제거합니다.
* label(`label=<key>`, `label=<key>=<value>`, `label!=<key>` 또는 `label!=<key>=<value>`) - 지정한 레이블이 있는(`label!=...`을 사용한 경우에는 없는) 컨테이너, 이미지, 네트워크, 볼륨만 제거합니다.

`until` 필터는 Unix 타임스탬프, 날짜 형식의 타임스탬프 또는 [ParseDuration](https://pkg.go.dev/time#ParseDuration)이 지원하는 Go 기간 문자열(예: `10m`, `1h30m`)일 수 있으며, 데몬 머신의 시간을 기준으로 계산됩니다. 날짜 형식의 타임스탬프에 지원되는 형식에는 RFC3339Nano, RFC3339, `2006-01-02T15:04:05`, `2006-01-02T15:04:05.999999999`, `2006-01-02T07:00`, `2006-01-02`가 있습니다. 타임스탬프 끝에 `Z`나 `+-00:00` 시간대 오프셋을 제공하지 않으면 데몬의 로컬 시간대가 사용됩니다. Unix 타임스탬프를 제공할 때는 seconds[.nanoseconds] 형식으로 입력합니다. 여기서 seconds는 윤초를 제외하고 1970년 1월 1일(UTC/GMT 자정) 이후 경과한 초 수(Unix epoch 또는 Unix 시간이라고도 함)이고, 선택적인 .nanoseconds 필드는 아홉 자리를 넘지 않는 초의 소수 부분입니다.

`label` 필터는 두 가지 형식을 받습니다. 하나는 `label=...`(`label=<key>` 또는 `label=<key>=<value>`)으로, 지정한 레이블이 있는 컨테이너, 이미지, 네트워크, 볼륨을 제거합니다. 다른 하나는 `label!=...`(`label!=<key>` 또는 `label!=<key>=<value>`)으로, 지정한 레이블이 없는 컨테이너, 이미지, 네트워크, 볼륨을 제거합니다.
