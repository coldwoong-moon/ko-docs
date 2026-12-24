<!-- 원문: https://docs.docker.com/reference/cli/docker/search/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker search

| 설명 | Docker Hub에서 이미지 검색 |
| - | - |
| **사용법** | `docker search [OPTIONS] TERM` |

## 설명

[Docker Hub](https://hub.docker.com)에서 이미지를 검색합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-f, --filter`](#filter) |  | 제공한 조건에 따라 출력 필터링 |
| [`--format`](#format) |  | Go 템플릿을 사용해 검색 결과를 보기 좋게 출력 |
| [`--limit`](#limit) |  | 최대 검색 결과 수 |
| [`--no-trunc`](#no-trunc) |  | 출력을 자르지 않음 |

## 예제

### 이름으로 이미지 검색하기

이 예시는 이름에 'busybox'가 포함된 이미지를 표시합니다.

```console
$ docker search busybox

NAME                             DESCRIPTION                                     STARS     OFFICIAL
busybox                          Busybox base image.                             316       [OK]
progrium/busybox                                                                 50
radial/busyboxplus               Full-chain, Internet enabled, busybox made...   8
odise/busybox-python                                                             2
azukiapp/busybox                 This image is meant to be used as the base...   2
ofayau/busybox-jvm               Prepare busybox to install a 32 bits JVM.       1
shingonoide/archlinux-busybox    Arch Linux, a lightweight and flexible Lin...   1
odise/busybox-curl                                                               1
ofayau/busybox-libc32            Busybox with 32 bits (and 64 bits) libs         1
peelsky/zulu-openjdk-busybox                                                     1
skomma/busybox-data              Docker image suitable for data volume cont...   1
elektritter/busybox-teamspeak    Lightweight teamspeak3 container based on...    1
socketplane/busybox                                                              1
oveits/docker-nginx-busybox      This is a tiny NginX docker image based on...   0
ggtools/busybox-ubuntu           Busybox ubuntu version with extra goodies       0
nikfoundas/busybox-confd         Minimal busybox based distribution of confd     0
openshift/busybox-http-app                                                       0
jllopis/busybox                                                                  0
swyckoff/busybox                                                                 0
powellquiring/busybox                                                            0
williamyeh/busybox-sh            Docker image for BusyBox's sh                   0
simplexsys/busybox-cli-powered   Docker busybox images, with a few often us...   0
fhisamoto/busybox-java           Busybox java                                    0
scottabernethy/busybox                                                           0
marclop/busybox-solr
```

### 잘리지 않은 설명 표시하기(--no-trunc) {#no-trunc}

이 예시는 이름에 'busybox'가 포함되고 별이 3개 이상인 이미지를 표시하며, 출력에서 설명을 자르지 않습니다.

```console
$ docker search --filter=stars=3 --no-trunc busybox

NAME                 DESCRIPTION                                                                               STARS     OFFICIAL
busybox              Busybox base image.                                                                       325       [OK]
progrium/busybox                                                                                               50
radial/busyboxplus   Full-chain, Internet enabled, busybox made from scratch. Comes in git and cURL flavors.   8
```

### 검색 결과 제한하기(--limit) {#limit}

`--limit` 플래그는 검색이 반환하는 최대 결과 수입니다. 값을 설정하지 않으면 데몬이 기본값을 설정합니다.

### 필터링(--filter) {#filter}

필터링 플래그(`-f` 또는 `--filter`)의 형식은 `key=value` 쌍입니다. 필터가 둘 이상이면 플래그를 여러 개 전달합니다(예: `--filter is-official=true --filter stars=3`).

현재 지원되는 필터는 다음과 같습니다.

- stars(정수 - 이미지가 받은 별의 수)
- is-automated(불리언 - true 또는 false) - 이미지가 자동화되었는지 여부(사용 중단)
- is-official(불리언 - true 또는 false) - 이미지가 공식 이미지인지 여부

#### stars

이 예시는 이름에 'busybox'가 포함되고 별이 3개 이상인 이미지를 표시합니다.

```console
$ docker search --filter stars=3 busybox

NAME                 DESCRIPTION                                     STARS     OFFICIAL
busybox              Busybox base image.                             325       [OK]
progrium/busybox                                                     50
radial/busyboxplus   Full-chain, Internet enabled, busybox made...   8
```

#### is-official

이 예시는 이름에 'busybox'가 포함되고 별이 3개 이상이며 공식 빌드인 이미지를 표시합니다.

```console
$ docker search --filter is-official=true --filter stars=3 busybox

NAME      DESCRIPTION           STARS     OFFICIAL
busybox   Busybox base image.   325       [OK]
```

### 출력 형식 지정(--format) {#format}

서식 옵션(`--format`)은 Go 템플릿을 사용해 검색 출력을 보기 좋게 표시합니다.

Go 템플릿에 유효한 자리표시자는 다음과 같습니다.

| 플레이스홀더   | 설명                                           |
|----------------|------------------------------------------------|
| `.Name`        | 이미지 이름                                    |
| `.Description` | 이미지 설명                                    |
| `.StarCount`   | 이미지가 받은 별의 수                          |
| `.IsOfficial`  | 공식 이미지이면 "OK"                           |

`--format` 옵션을 사용하면 `search` 명령은 템플릿에 선언된 그대로 데이터를 출력합니다. `table` 지시문을 사용하면 열 제목도 포함됩니다.

다음 예시는 제목이 없는 템플릿을 사용하며, 모든 이미지의 `Name`과 `StarCount` 항목을 콜론(`:`)으로 구분해 출력합니다.

```console
$ docker search --format "{{.Name}}: {{.StarCount}}" nginx

nginx: 5441
jwilder/nginx-proxy: 953
richarvey/nginx-php-fpm: 353
million12/nginx-php: 75
webdevops/php-nginx: 70
h3nrik/nginx-ldap: 35
bitnami/nginx: 23
evild/alpine-nginx: 14
million12/nginx: 9
maxexcloo/nginx: 7
```

이 예시는 표 형식으로 출력합니다.

```console
$ docker search --format "table {{.Name}}\t{{.IsOfficial}}" nginx

NAME                                     OFFICIAL
nginx                                    [OK]
jwilder/nginx-proxy
richarvey/nginx-php-fpm
jrcs/letsencrypt-nginx-proxy-companion
million12/nginx-php
webdevops/php-nginx
```
