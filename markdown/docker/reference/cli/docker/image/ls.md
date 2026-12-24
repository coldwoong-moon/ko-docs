<!-- 원문: https://docs.docker.com/reference/cli/docker/image/ls/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker image ls

| 설명 | 이미지 목록 표시 |
| - | - |
| **사용법** | `docker image ls [OPTIONS] [REPOSITORY[:TAG]]` |
| **별칭** | `docker image list` `docker images` |

## 설명

기본 `docker images`는 모든 최상위 이미지와 그 저장소 및 태그, 크기를 표시합니다.

Docker 이미지에는 재사용성을 높이고 디스크 사용량을 줄이며 각 단계를 캐시할 수 있게 해 `docker build` 속도를 높이는 중간 레이어가 있습니다. 이러한 중간 레이어는 기본적으로 표시되지 않습니다.

태그가 없는(댕글링, dangling) 이미지도 기본적으로 숨겨집니다. 중간 레이어와 댕글링 이미지를 표시하려면 `-a`(`--all`) 플래그를 사용합니다.

`SIZE`는 이미지와 모든 부모 이미지가 차지하는 누적 공간입니다. 이는 이미지를 `docker save`할 때 만들어지는 Tar 파일의 내용이 사용하는 디스크 공간이기도 합니다.

이미지에 저장소 이름이나 태그가 여러 개 있으면 두 번 이상 나열됩니다. 이 단일 이미지(일치하는 `IMAGE ID`로 식별 가능)는 나열된 `SIZE`를 한 번만 사용합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-a, --all` |  | 모든 이미지 표시(기본적으로 중간 이미지와 댕글링 이미지는 숨김) |
| [`--digests`](#digests) |  | 다이제스트 표시 |
| [`-f, --filter`](#filter) |  | 제공된 조건에 따라 출력 필터링 |
| [`--format`](#format) |  | 사용자 지정 템플릿으로 출력 형식 지정:<br>'table':            열 머리글이 있는 표 형식으로 출력(기본값)<br>'table TEMPLATE':   지정한 Go 템플릿을 사용해 표 형식으로 출력<br>'json':             JSON 형식으로 출력<br>'TEMPLATE':         지정한 Go 템플릿을 사용해 출력<br>템플릿으로 출력 형식을 지정하는 방법은 <https://docs.docker.com/go/formatting/>을 참고하세요 |
| [`--no-trunc`](#no-trunc) |  | 출력을 자르지 않기 |
| `-q, --quiet` |  | 이미지 ID만 표시 |
| `--tree` |  | (API 1.47+) (실험적(CLI)) 멀티 플랫폼 이미지를 트리로 나열(실험적) |

## 예제

### 가장 최근에 만든 이미지 나열하기

```console
$ docker images

REPOSITORY                TAG                 IMAGE ID            CREATED             SIZE
<none>                    <none>              77af4d6b9913        19 hours ago        1.089 GB
committ                   latest              b6fa739cedf5        19 hours ago        1.089 GB
<none>                    <none>              78a85c484f71        19 hours ago        1.089 GB
docker                    latest              30557a29d5ab        20 hours ago        1.089 GB
<none>                    <none>              5ed6274db6ce        24 hours ago        1.089 GB
postgres                  9                   746b819f315e        4 days ago          213.4 MB
postgres                  9.3                 746b819f315e        4 days ago          213.4 MB
postgres                  9.3.5               746b819f315e        4 days ago          213.4 MB
postgres                  latest              746b819f315e        4 days ago          213.4 MB
```

### 이름과 태그로 이미지 나열하기

`docker images` 명령은 인수와 일치하는 이미지로 목록을 제한하는 선택적 `[REPOSITORY[:TAG]]` 인수를 받습니다. `REPOSITORY`를 지정하고 `TAG`를 지정하지 않으면 `docker images` 명령은 해당 저장소의 모든 이미지를 나열합니다.

예를 들어 `java` 저장소의 모든 이미지를 나열하려면 다음 명령을 실행합니다.

```console
$ docker images java

REPOSITORY          TAG                 IMAGE ID            CREATED             SIZE
java                8                   308e519aac60        6 days ago          824.5 MB
java                7                   493d82594c15        3 months ago        656.3 MB
java                latest              2711b1d6f3aa        5 months ago        603.9 MB
```

`[REPOSITORY[:TAG]]` 값은 정확히 일치해야 합니다. 예를 들어 `docker images jav`는 `java` 이미지와 일치하지 않습니다.

`REPOSITORY`와 `TAG`를 모두 제공하면 해당 저장소 및 태그와 일치하는 이미지만 나열됩니다. `java` 저장소에서 태그가 `8`인 모든 로컬 이미지를 찾으려면 다음을 사용할 수 있습니다.

```console
$ docker images java:8

REPOSITORY          TAG                 IMAGE ID            CREATED             SIZE
java                8                   308e519aac60        6 days ago          824.5 MB
```

`REPOSITORY[:TAG]`와 일치하는 것이 없으면 목록은 비어 있습니다.

```console
$ docker images java:0

REPOSITORY          TAG                 IMAGE ID            CREATED             SIZE
```

### 전체 길이의 이미지 ID 나열하기(--no-trunc) {#no-trunc}

```console
$ docker images --no-trunc

REPOSITORY                    TAG                 IMAGE ID                                                                  CREATED             SIZE
<none>                        <none>              sha256:77af4d6b9913e693e8d0b4b294fa62ade6054e6b2f1ffb617ac955dd63fb0182   19 hours ago        1.089 GB
committest                    latest              sha256:b6fa739cedf5ea12a620a439402b6004d057da800f91c7524b5086a5e4749c9f   19 hours ago        1.089 GB
<none>                        <none>              sha256:78a85c484f71509adeaace20e72e941f6bdd2b25b4c75da8693efd9f61a37921   19 hours ago        1.089 GB
docker                        latest              sha256:30557a29d5abc51e5f1d5b472e79b7e296f595abcf19fe6b9199dbbc809c6ff4   20 hours ago        1.089 GB
<none>                        <none>              sha256:0124422dd9f9cf7ef15c0617cda3931ee68346455441d66ab8bdc5b05e9fdce5   20 hours ago        1.089 GB
<none>                        <none>              sha256:18ad6fad340262ac2a636efd98a6d1f0ea775ae3d45240d3418466495a19a81b   22 hours ago        1.082 GB
<none>                        <none>              sha256:f9f1e26352f0a3ba6a0ff68167559f64f3e21ff7ada60366e2d44a04befd1d3a   23 hours ago        1.089 GB
tryout                        latest              sha256:2629d1fa0b81b222fca63371ca16cbf6a0772d07759ff80e8d1369b926940074   23 hours ago        131.5 MB
<none>                        <none>              sha256:5ed6274db6ceb2397844896966ea239290555e74ef307030ebb01ff91b1914df   24 hours ago        1.089 GB
```

### 이미지 다이제스트 나열하기(--digests) {#digests}

v2 이상 형식을 사용하는 이미지에는 `digest`라는 콘텐츠 주소 지정 가능 식별자가 있습니다. 이미지를 생성하는 데 사용된 입력이 변경되지 않는 한 다이제스트 값은 예측할 수 있습니다. 이미지 다이제스트 값을 나열하려면 `--digests` 플래그를 사용합니다.

```console
$ docker images --digests
REPOSITORY                         TAG                 DIGEST                                                                    IMAGE ID            CREATED             SIZE
localhost:5000/test/busybox        <none>              sha256:cbbf2f9a99b47fc460d422812b6a5adff7dfee951d8fa2e4a98caa0382cfbdbf   4986bf8c1536        9 weeks ago         2.43 MB
```

2.0 레지스트리에 푸시하거나 풀할 때 `push` 또는 `pull` 명령의 출력에는 이미지 다이제스트가 포함됩니다. 다이제스트 값을 사용해 `pull`할 수 있습니다. `create`, `run`, `rmi` 명령과 Dockerfile의 `FROM` 이미지 참조에서도 다이제스트로 참조할 수 있습니다.

### 필터링(--filter) {#filter}

필터링 플래그(`-f` 또는 `--filter`)의 형식은 "key=value"입니다. 필터가 둘 이상이면 플래그를 여러 번 전달합니다(예: `--filter "foo=bar" --filter "bif=baz"`).

현재 지원되는 필터는 다음과 같습니다.

* dangling(불리언 - true 또는 false)
* label(`label=<key>` 또는 `label=<key>=<value>`)
* before(`<image-name>[:<tag>]`,  `<image id>` 또는 `<image@digest>`) - 지정한 ID나 참조보다 먼저 만들어진 이미지 필터링
* since(`<image-name>[:<tag>]`,  `<image id>` 또는 `<image@digest>`) - 지정한 ID나 참조 이후에 만들어진 이미지 필터링
* reference(이미지 참조의 패턴) - 참조가 지정한 패턴과 일치하는 이미지 필터링

#### 태그가 없는(댕글링) 이미지 표시하기

```console
$ docker images --filter "dangling=true"

REPOSITORY          TAG                 IMAGE ID            CREATED             SIZE
<none>              <none>              8abc22fbb042        4 weeks ago         0 B
<none>              <none>              48e5f45168b9        4 weeks ago         2.489 MB
<none>              <none>              bf747efa0e2f        4 weeks ago         0 B
<none>              <none>              980fe10e5736        12 weeks ago        101.4 MB
<none>              <none>              dea752e4e117        12 weeks ago        101.4 MB
<none>              <none>              511136ea3c5a        8 months ago        0 B
```

이미지 트리의 리프에 해당하는(중간 레이어가 아닌) 태그 없는 이미지를 표시합니다. 이런 이미지는 이미지를 새로 빌드하면서 `repo:tag`가 기존 이미지 ID에서 떨어져 나가 `<none>:<none>`, 즉 태그가 없는 상태로 남을 때 생깁니다. 컨테이너가 현재 사용 중인 이미지를 제거하려고 하면 경고가 표시됩니다. 이 플래그를 사용하면 일괄 정리가 가능합니다.

이를 `docker rmi`와 함께 사용할 수 있습니다.

```console
$ docker rmi $(docker images -f "dangling=true" -q)

8abc22fbb042
48e5f45168b9
bf747efa0e2f
980fe10e5736
dea752e4e117
511136ea3c5a
```

이러한 태그 없는 이미지를 사용하는 컨테이너가 있으면 Docker가 경고를 표시합니다.

#### 지정한 레이블이 있는 이미지 표시하기

`label` 필터는 `label`의 존재 여부만으로, 또는 `label`과 값으로 이미지를 매칭합니다.

다음 필터는 값과 관계없이 `com.example.version` 레이블이 있는 이미지와 일치합니다.

```console
$ docker images --filter "label=com.example.version"

REPOSITORY          TAG                 IMAGE ID            CREATED              SIZE
match-me-1          latest              eeae25ada2aa        About a minute ago   188.3 MB
match-me-2          latest              dea752e4e117        About a minute ago   188.3 MB
```

다음 필터는 값이 `1.0`인 `com.example.version` 레이블이 있는 이미지와 일치합니다.

```console
$ docker images --filter "label=com.example.version=1.0"

REPOSITORY          TAG                 IMAGE ID            CREATED              SIZE
match-me            latest              511136ea3c5a        About a minute ago   188.3 MB
```

이 예제에서 `0.1` 값을 사용하면 일치하는 항목이 없으므로 빈 집합을 반환합니다.

```console
$ docker images --filter "label=com.example.version=0.1"
REPOSITORY          TAG                 IMAGE ID            CREATED              SIZE
```

#### 시간으로 이미지 필터링하기

`before` 필터는 지정한 ID나 참조의 이미지보다 먼저 만들어진 이미지만 표시합니다. 예를 들어 다음과 같은 이미지가 있다고 가정합니다.

```console
$ docker images

REPOSITORY          TAG                 IMAGE ID            CREATED              SIZE
image1              latest              eeae25ada2aa        4 minutes ago        188.3 MB
image2              latest              dea752e4e117        9 minutes ago        188.3 MB
image3              latest              511136ea3c5a        25 minutes ago       188.3 MB
```

`before`로 필터링하면 다음과 같은 결과가 나옵니다.

```console
$ docker images --filter "before=image1"

REPOSITORY          TAG                 IMAGE ID            CREATED              SIZE
image2              latest              dea752e4e117        9 minutes ago        188.3 MB
image3              latest              511136ea3c5a        25 minutes ago       188.3 MB
```

`since`로 필터링한 결과는 다음과 같습니다.

```console
$ docker images --filter "since=image3"
REPOSITORY          TAG                 IMAGE ID            CREATED              SIZE
image1              latest              eeae25ada2aa        4 minutes ago        188.3 MB
image2              latest              dea752e4e117        9 minutes ago        188.3 MB
```

#### 참조로 이미지 필터링하기

`reference` 필터는 참조가 지정한 패턴과 일치하는 이미지만 표시합니다.

```console
$ docker images

REPOSITORY          TAG                 IMAGE ID            CREATED             SIZE
busybox             latest              e02e811dd08f        5 weeks ago         1.09 MB
busybox             uclibc              e02e811dd08f        5 weeks ago         1.09 MB
busybox             musl                733eb3059dce        5 weeks ago         1.21 MB
busybox             glibc               21c16b6787c6        5 weeks ago         4.19 MB
```

`reference`로 필터링한 결과는 다음과 같습니다.

```console
$ docker images --filter=reference='busy*:*libc'

REPOSITORY          TAG                 IMAGE ID            CREATED             SIZE
busybox             uclibc              e02e811dd08f        5 weeks ago         1.09 MB
busybox             glibc               21c16b6787c6        5 weeks ago         4.19 MB
```

여러 `reference`로 필터링하면 A 또는 B 중 하나와 일치하는 결과가 나옵니다.

```console
$ docker images --filter=reference='busy*:uclibc' --filter=reference='busy*:glibc'

REPOSITORY          TAG                 IMAGE ID            CREATED             SIZE
busybox             uclibc              e02e811dd08f        5 weeks ago         1.09 MB
busybox             glibc               21c16b6787c6        5 weeks ago         4.19 MB
```

### 출력 형식 지정(--format) {#format}

형식 지정 옵션(`--format`)은 Go 템플릿을 사용해 컨테이너 출력을 보기 좋게 표시합니다.

Go 템플릿에 사용할 수 있는 유효한 자리 표시자는 다음과 같습니다.

| 플레이스홀더     | 설명                              |
|-----------------|------------------------------------------|
| `.ID`           | 이미지 ID                                 |
| `.Repository`   | 이미지 저장소                         |
| `.Tag`          | 이미지 태그                                |
| `.Digest`       | 이미지 다이제스트                             |
| `.CreatedSince` | 이미지가 생성된 후 경과한 시간 |
| `.CreatedAt`    | 이미지가 생성된 시간          |
| `.Size`         | 이미지 디스크 크기                          |

`--format` 옵션을 사용하면 `image` 명령은 템플릿에 선언된 그대로 데이터를 출력하거나, `table` 지시어를 사용한 경우 열 머리글도 함께 포함합니다.

다음 예제는 머리글이 없는 템플릿을 사용해 모든 이미지의 `ID`와 `Repository` 항목을 콜론(`:`)으로 구분해 출력합니다.

```console
$ docker images --format "{{.ID}}: {{.Repository}}"

77af4d6b9913: <none>
b6fa739cedf5: committ
78a85c484f71: <none>
30557a29d5ab: docker
5ed6274db6ce: <none>
746b819f315e: postgres
746b819f315e: postgres
746b819f315e: postgres
746b819f315e: postgres
```

모든 이미지를 저장소 및 태그와 함께 표 형식으로 나열하려면 다음을 사용할 수 있습니다.

```console
$ docker images --format "table {{.ID}}\t{{.Repository}}\t{{.Tag}}"

IMAGE ID            REPOSITORY                TAG
77af4d6b9913        <none>                    <none>
b6fa739cedf5        committ                   latest
78a85c484f71        <none>                    <none>
30557a29d5ab        docker                    latest
5ed6274db6ce        <none>                    <none>
746b819f315e        postgres                  9
746b819f315e        postgres                  9.3
746b819f315e        postgres                  9.3.5
746b819f315e        postgres                  latest
```

모든 이미지를 JSON 형식으로 나열하려면 `json` 지시어를 사용합니다.

```console
$ docker images --format json
{"Containers":"N/A","CreatedAt":"2021-03-04 03:24:42 +0100 CET","CreatedSince":"5 days ago","Digest":"\u003cnone\u003e","ID":"4dd97cefde62","Repository":"ubuntu","SharedSize":"N/A","Size":"72.9MB","Tag":"latest","UniqueSize":"N/A"}
{"Containers":"N/A","CreatedAt":"2021-02-17 22:19:54 +0100 CET","CreatedSince":"2 weeks ago","Digest":"\u003cnone\u003e","ID":"28f6e2705743","Repository":"alpine","SharedSize":"N/A","Size":"5.61MB","Tag":"latest","UniqueSize":"N/A"}
```
