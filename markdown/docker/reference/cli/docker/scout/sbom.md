<!-- 원문: https://docs.docker.com/reference/cli/docker/scout/sbom/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker scout sbom

| 설명 | 이미지의 SBOM 생성 또는 표시 |
| - | - |
| **사용법** | `docker scout sbom [IMAGE\|DIRECTORY\|ARCHIVE]` |

## 설명

`docker scout sbom` 명령은 소프트웨어 아티팩트를 분석해 소프트웨어 자재 명세서(Software Bill Of Materials, SBOM)를 생성합니다.

SBOM에는 이미지에 있는 모든 패키지의 목록이 들어 있습니다. `--format` 플래그를 사용하면 명령의 출력을 필터링해 특정 유형의 패키지만 표시할 수 있습니다.

이미지를 지정하지 않으면 가장 최근에 빌드한 이미지를 사용합니다.

지원되는 아티팩트 유형은 다음과 같습니다.

- 이미지
- OCI 레이아웃 디렉터리
- `docker save`로 생성한 tarball 아카이브
- 로컬 디렉터리 또는 파일

기본적으로 이 도구는 다음과 같은 이미지 참조를 기대합니다.

- `redis`
- `curlimages/curl:7.87.0`
- `mcr.microsoft.com/dotnet/runtime:7.0`

분석하려는 아티팩트가 OCI 디렉터리, tarball 아카이브, 로컬 파일이나 디렉터리이거나, 이미지를 어디에서 해석할지 제어하려면 참조 앞에 다음 중 하나를 붙여야 합니다.

- `image://`(기본값) 로컬 이미지를 사용하거나, 없으면 레지스트리 조회로 대체합니다.
- `local://` 로컬 이미지 저장소의 이미지를 사용합니다(레지스트리 조회를 하지 않음).
- `registry://` 레지스트리의 이미지를 사용합니다(로컬 이미지를 사용하지 않음).
- `oci-dir://` OCI 레이아웃 디렉터리를 사용합니다.
- `archive://` `docker save`로 생성한 tarball 아카이브를 사용합니다.
- `fs://` 로컬 디렉터리 또는 파일을 사용합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--format` | `json` | 출력 형식:<br>- list: 이미지의 패키지 목록<br>- json: SBOM의 json 표현<br>- spdx: SBOM의 spdx 표현<br>- cyclonedx: SBOM의 cyclone dx 표현 |
| `--only-package-type` |  | 패키지 유형의 쉼표 구분 목록(예: apk, deb, rpm, npm, pypi, golang 등)<br>--format list에만 사용할 수 있음 |
| `-o, --output` |  | 보고서를 파일에 쓰기 |
| `--platform` |  | 분석할 이미지의 플랫폼 |
| `--ref` |  | 제공된 tarball에 참조가 여러 개 있을 때 사용할 참조.<br>archive에만 사용할 수 있음 |

## 예제

### 패키지 목록 표시하기

```console
$ docker scout sbom --format list alpine
```

### 특정 유형의 패키지만 표시하기

```console
 $ docker scout sbom --format list --only-package-type apk alpine
```

### 전체 SBOM을 JSON 형식으로 표시하기

```console
$ docker scout sbom alpine
```

### 가장 최근에 빌드한 이미지의 전체 SBOM 표시하기

```console
$ docker scout sbom
```

### SBOM을 파일에 쓰기

```console
$ docker scout sbom --output alpine.sbom alpine
```
