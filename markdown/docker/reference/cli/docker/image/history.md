<!-- 원문: https://docs.docker.com/reference/cli/docker/image/history/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker image history

| 설명 | 이미지의 히스토리 표시 |
| - | - |
| **사용법** | `docker image history [OPTIONS] IMAGE` |
| **별칭** | `docker history` |

## 설명

이미지의 히스토리를 표시합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`--format`](#format) |  | 사용자 지정 템플릿으로 출력 형식 지정:<br>'table':            열 머리글이 있는 표 형식으로 출력(기본값)<br>'table TEMPLATE':   지정한 Go 템플릿을 사용해 표 형식으로 출력<br>'json':             JSON 형식으로 출력<br>'TEMPLATE':         지정한 Go 템플릿을 사용해 출력<br>템플릿으로 출력 형식을 지정하는 방법은 <https://docs.docker.com/go/formatting/>을 참고하세요 |
| `-H, --human` | `true` | 크기와 날짜를 사람이 읽기 쉬운 형식으로 출력 |
| `--no-trunc` |  | 출력을 자르지 않기 |
| [`--platform`](#platform) |  | (API 1.48+) 지정한 플랫폼의 히스토리를 표시합니다. 형식은 `os[/arch[/variant]]`입니다(예: `linux/amd64`). |
| `-q, --quiet` |  | 이미지 ID만 표시 |

## 예제

`docker:latest` 이미지가 어떻게 빌드되었는지 보려면 다음과 같이 합니다.

```console
$ docker history docker

IMAGE               CREATED             CREATED BY                                      SIZE                COMMENT
3e23a5875458        8 days ago          /bin/sh -c #(nop) ENV LC_ALL=C.UTF-8            0 B
8578938dd170        8 days ago          /bin/sh -c dpkg-reconfigure locales &&    loc   1.245 MB
be51b77efb42        8 days ago          /bin/sh -c apt-get update && apt-get install    338.3 MB
4b137612be55        6 weeks ago         /bin/sh -c #(nop) ADD jessie.tar.xz in /        121 MB
750d58736b4b        6 weeks ago         /bin/sh -c #(nop) MAINTAINER Tianon Gravi <ad   0 B
511136ea3c5a        9 months ago                                                        0 B                 Imported from -
```

`docker:apache` 이미지가 컨테이너의 베이스 이미지에 어떻게 추가되었는지 보려면 다음과 같이 합니다.

```console
$ docker history docker:scm
IMAGE               CREATED             CREATED BY                                      SIZE                COMMENT
2ac9d1098bf1        3 months ago        /bin/bash                                       241.4 MB            Added Apache to Fedora base image
88b42ffd1f7c        5 months ago        /bin/sh -c #(nop) ADD file:1fd8d7f9f6557cafc7   373.7 MB
c69cab00d6ef        5 months ago        /bin/sh -c #(nop) MAINTAINER Lokesh Mandvekar   0 B
511136ea3c5a        19 months ago                                                       0 B                 Imported from -
```

### 출력 형식 지정(--format) {#format}

형식 지정 옵션(`--format`)은 Go 템플릿을 사용해 히스토리 출력을 보기 좋게 표시합니다.

Go 템플릿에 사용할 수 있는 유효한 자리 표시자는 다음과 같습니다.

| 플레이스홀더     | 설명                                                                                               |
|-----------------|-----------------------------------------------------------------------------------------------------------|
| `.ID`           | 이미지 ID                                                                                                  |
| `.CreatedSince` | `--human=true`이면 이미지가 생성된 후 경과한 시간, 그렇지 않으면 이미지가 생성된 시점의 타임스탬프 |
| `.CreatedAt`    | 이미지가 생성된 시점의 타임스탬프                                                                       |
| `.CreatedBy`    | 이미지를 만드는 데 사용된 명령                                                                 |
| `.Size`         | 이미지 디스크 크기                                                                                           |
| `.Comment`      | 이미지의 주석                                                                                         |

`--format` 옵션을 사용하면 `history` 명령은 템플릿에 선언된 그대로 데이터를 출력하거나, `table` 지시어를 사용한 경우 열 머리글도 함께 포함합니다.

다음 예제는 머리글이 없는 템플릿을 사용해 `busybox` 이미지의 `ID`와 `CreatedSince` 항목을 콜론(`:`)으로 구분해 출력합니다.

```console
$ docker history --format "{{.ID}}: {{.CreatedSince}}" busybox

f6e427c148a7: 4 weeks ago
<missing>: 4 weeks ago
```

### 특정 플랫폼의 히스토리 표시하기(--platform) {#platform}

`--platform` 옵션을 사용하면 여러 플랫폼이 있는 경우 히스토리를 표시할 플랫폼 변형을 지정할 수 있습니다. 기본적으로 `docker history`는 데몬의 네이티브 플랫폼 히스토리를 표시하며, 해당 플랫폼이 없으면 사용 가능한 첫 번째 플랫폼의 히스토리를 표시합니다.

로컬 이미지 저장소에 이미지의 플랫폼 변형이 여러 개 있으면 `--platform` 옵션으로 히스토리를 표시할 변형을 선택합니다. 지정한 플랫폼이 로컬 이미지 캐시에 없으면 오류가 발생합니다.

플랫폼 옵션은 `linux/amd64`나 `linux/arm64/v8`처럼 `os[/arch[/variant]]` 형식을 받습니다. 아키텍처와 변형은 선택 사항이며, 생략하면 데몬의 기본값을 사용합니다.

다음 예제는 `alpine:latest` 이미지의 RISC-V 변형을 풀하고 그 히스토리를 표시합니다.

```console
$ docker image pull --quiet --platform=linux/riscv64 alpine
docker.io/library/alpine:latest

$ docker image history --platform=linux/riscv64 alpine
IMAGE          CREATED       CREATED BY                                      SIZE      COMMENT
beefdbd8a1da   3 weeks ago   /bin/sh -c #(nop)  CMD ["/bin/sh"]              0B
<missing>      3 weeks ago   /bin/sh -c #(nop) ADD file:ba2637314e600db5a…   8.46MB
```

다음 예제는 로컬 이미지 저장소에 없는 `alpine:latest`의 플랫폼 변형에 대한 히스토리를 표시하려고 시도하며, 그 결과 오류가 발생합니다.

```console
$ docker image ls --tree
IMAGE                   ID             DISK USAGE   CONTENT SIZE   IN USE
alpine:latest           beefdbd8a1da       10.6MB         3.37MB
├─ linux/riscv64        80cde017a105       10.6MB         3.37MB
├─ linux/amd64          33735bd63cf8           0B             0B
├─ linux/arm/v6         50f635c8b04d           0B             0B
├─ linux/arm/v7         f2f82d424957           0B             0B
├─ linux/arm64/v8       9cee2b382fe2           0B             0B
├─ linux/386            b3e87f642f5c           0B             0B
├─ linux/ppc64le        c7a6800e3dc5           0B             0B
└─ linux/s390x          2b5b26e09ca2           0B             0B

$ docker image history --platform=linux/s390x alpine
Error response from daemon: image with reference alpine:latest was found but does not match the specified platform: wanted linux/s390x
```
