<!-- 원문: https://docs.docker.com/reference/cli/docker/scout/quickview/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker scout quickview

| 설명 | 이미지에 대한 빠른 개요 |
| - | - |
| **사용법** | `docker scout quickview [IMAGE\|DIRECTORY\|ARCHIVE]` |
| **별칭** | `docker scout qv` |

## 설명

`docker scout quickview` 명령은 이미지에 대한 빠른 개요를 표시합니다. 지정한 이미지의 취약점과 베이스 이미지의 취약점을 요약해 표시합니다. 가능한 경우 베이스 이미지의 새로 고침 및 업데이트 권장 사항도 표시합니다.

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
- `sbom://` SPDX 파일, SPDX predicate가 있는 in-toto 증명 파일 또는 `syft` json SBOM 파일. `sbom://` 접두사를 사용할 때 파일을 정의하지 않으면 표준 입력에서 읽으려고 시도합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--env` |  | 환경의 이름 |
| `--ignore-suppressed` |  | 지정한 예외 범위에 따라 Scout 예외에 있는 CVE 필터링 |
| `--latest` |  | 가장 최근에 인덱싱된 이미지 |
| `--only-policy` |  | 평가할 정책의 쉼표 구분 목록 |
| `--only-vex-affected` |  | 상태가 not affected인 VEX 문으로 CVE 필터링 |
| `--org` |  | Docker 조직의 네임스페이스 |
| `-o, --output` |  | 보고서를 파일에 쓰기 |
| `--platform` |  | 분석할 이미지의 플랫폼 |
| `--policy-bundle` |  | 평가할 정책 번들의 OCI 참조(반복 가능) |
| `--policy-config` |  | 정책 활성화와 입력을 구성하는 JSON 파일의 경로 또는 http(s) URL |
| `--policy-dir` |  | 로컬 .rego 정책 파일이 있는 디렉터리의 경로(반복 가능) |
| `--policy-file` |  | .rego 정책 파일의 경로 또는 http(s) URL(반복 가능) |
| `--ref` |  | 제공된 tarball에 참조가 여러 개 있을 때 사용할 참조.<br>archive에만 사용할 수 있음 |
| `--vex-author` | `[<.*@docker.com>]` | 허용할 VEX 문 작성자 목록 |
| `--vex-location` |  | VEX 문이 포함된 디렉터리 또는 파일의 위치 |

## 예제

### 이미지에 대한 빠른 개요

```console
$ docker scout quickview golang:1.19.4
    ...Pulling
    ✓ Pulled
    ✓ SBOM of image already cached, 278 packages indexed

  Your image  golang:1.19.4                          │    5C     3H     6M    63L
  Base image  buildpack-deps:bullseye-scm            │    5C     1H     3M    48L     6?
  Refreshed base image  buildpack-deps:bullseye-scm  │    0C     0H     0M    42L
                                                     │    -5     -1     -3     -6     -6
  Updated base image  buildpack-deps:sid-scm         │    0C     0H     1M    29L
                                                     │    -5     -1     -2    -19     -6
```

### 가장 최근에 빌드한 이미지에 대한 빠른 개요

```console
$ docker scout qv
```

### SPDX 파일의 빠른 개요

```console
$  syft -o spdx-json alpine:3.16.1 | docker scout quickview sbom://
 ✔ Loaded image                                                                                                                              alpine:3.16.1
 ✔ Parsed image                                                                    sha256:3d81c46cd8756ddb6db9ec36fa06a6fb71c287fb265232ba516739dc67a5f07d
 ✔ Cataloged contents                                                                     274a317d88b54f9e67799244a1250cad3fe7080f45249fa9167d1f871218d35f
   ├── ✔ Packages                        [14 packages]
   ├── ✔ File digests                    [75 files]
   ├── ✔ File metadata                   [75 locations]
   └── ✔ Executables                     [16 executables]

  Target   │ <stdin>        │    1C     2H     8M     0L
    digest │  274a317d88b5  │
```
