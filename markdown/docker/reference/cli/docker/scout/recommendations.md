<!-- 원문: https://docs.docker.com/reference/cli/docker/scout/recommendations/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker scout recommendations

| 설명 | 사용 가능한 베이스 이미지 업데이트와 해결 권장 사항 표시 |
| - | - |
| **사용법** | `docker scout recommendations [IMAGE\|DIRECTORY\|ARCHIVE]` |

## 설명

`docker scout recommendations` 명령은 베이스 이미지 업데이트에 대한 권장 사항을 표시합니다. 이미지를 분석하고 베이스 이미지를 새로 고치거나 업데이트하기 위한 권장 사항을 표시합니다. 각 권장 사항에는 더 적은 취약점이나 더 작은 이미지 크기 같은 이점의 목록이 표시됩니다.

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
| `--only-refresh` |  | 베이스 이미지 새로 고침 권장 사항만 표시 |
| `--only-update` |  | 베이스 이미지 업데이트 권장 사항만 표시 |
| `--org` |  | Docker 조직의 네임스페이스 |
| `-o, --output` |  | 보고서를 파일에 쓰기 |
| `--platform` |  | 분석할 이미지의 플랫폼 |
| `--ref` |  | 제공된 tarball에 참조가 여러 개 있을 때 사용할 참조.<br>archive에만 사용할 수 있음 |
| `--tag` |  | 태그 지정 |

## 예제

### 베이스 이미지 업데이트 권장 사항 표시하기

```console
$ docker scout recommendations golang:1.19.4
```

### 베이스 이미지 새로 고침 권장 사항만 표시하기

```console
$ docker scout recommendations --only-refresh golang:1.19.4
```

### 베이스 이미지 업데이트 권장 사항만 표시하기

```console
$ docker scout recommendations --only-update golang:1.19.4
```
