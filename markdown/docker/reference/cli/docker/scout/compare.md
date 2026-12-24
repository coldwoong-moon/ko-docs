<!-- 원문: https://docs.docker.com/reference/cli/docker/scout/compare/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker scout compare

| 설명 | 두 이미지를 비교하고 차이점 표시(실험적) |
| - | - |
| **사용법** | `docker scout compare --to IMAGE\|DIRECTORY\|ARCHIVE [IMAGE\|DIRECTORY\|ARCHIVE]` |
| **별칭** | `docker scout diff` |

**실험적**

**이 명령은 실험적입니다.**

실험적 기능은 테스트와 피드백을 위한 것으로, 기능이나 설계가 릴리스 간에 예고 없이 변경되거나 향후 릴리스에서 완전히 제거될 수 있습니다.

## 설명

`docker scout compare` 명령은 두 이미지를 분석하고 비교 결과를 표시합니다.

> 이 명령은 **실험적**이며 향후 동작이 변경될 수 있습니다.

이 명령은 같은 이미지의 두 버전을 비교하는 용도로 만들어졌습니다. 예를 들어 새 이미지를 빌드하고 프로덕션에서 실행 중인 버전과 비교하는 경우입니다.

이미지를 지정하지 않으면 가장 최근에 빌드한 이미지를 비교 대상으로 사용합니다.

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
- `sbom://` SPDX 파일, SPDX predicate가 있는 in-toto 증명 파일 또는 `syft` json SBOM 파일

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-x, --exit-on` |  | 악화되거나 변경된 경우 액션 단계를 실패시킬 조건의 쉼표 구분 목록. 옵션: vulnerability, policy, package |
| `--format` | `text` | 생성되는 취약점 보고서의 출력 형식:<br>- text: 기본 출력. 터미널에 따라 색상이 있거나 없는 일반 텍스트<br>- markdown: Markdown 출력<br>- json: JSON 출력 |
| `--hide-policies` |  | 출력에서 정책 상태 숨기기 |
| `--ignore-base` |  | 베이스 이미지에서 유입된 CVE 제외 |
| `--ignore-suppressed` |  | 지정한 예외 범위에 따라 Scout 예외에 있는 CVE 필터링 |
| `--ignore-unchanged` |  | 변경되지 않은 패키지 제외 |
| `--multi-stage` |  | 멀티 스테이지 Docker 빌드의 패키지 표시 |
| `--only-fixed` |  | 수정 가능한 CVE만 필터링 |
| `--only-package-type` |  | 패키지 유형의 쉼표 구분 목록(예: apk, deb, rpm, npm, pypi, golang 등) |
| `--only-policy` |  | 평가할 정책의 쉼표 구분 목록 |
| `--only-severity` |  | CVE를 필터링할 심각도의 쉼표 구분 목록(critical, high, medium, low, unspecified) |
| `--only-stage` |  | 멀티 스테이지 Docker 빌드 스테이지 이름의 쉼표 구분 목록 |
| `--only-unfixed` |  | 수정되지 않은 CVE만 필터링 |
| `--only-vex-affected` |  | 상태가 not affected인 VEX 문으로 CVE 필터링 |
| `--org` |  | Docker 조직의 네임스페이스 |
| `-o, --output` |  | 보고서를 파일에 쓰기 |
| `--platform` |  | 분석할 이미지의 플랫폼 |
| `--policy-bundle` |  | 평가할 정책 번들의 OCI 참조(반복 가능) |
| `--policy-config` |  | 정책 활성화와 입력을 구성하는 JSON 파일의 경로 또는 http(s) URL |
| `--policy-dir` |  | 로컬 .rego 정책 파일이 있는 디렉터리의 경로(반복 가능) |
| `--policy-file` |  | .rego 정책 파일의 경로 또는 http(s) URL(반복 가능) |
| `--ref` |  | 제공된 tarball에 참조가 여러 개 있을 때 사용할 참조.<br>archive에만 사용할 수 있음 |
| `--to` |  | 비교할 이미지, 디렉터리 또는 아카이브 |
| `--to-env` |  | 비교할 환경의 이름 |
| `--to-latest` |  | 비교할 대상으로 가장 최근에 처리된 이미지 사용 |
| `--to-ref` |  | 제공된 tarball에 참조가 여러 개 있을 때 사용할 참조.<br>archive에만 사용할 수 있음 |
| `--vex-author` | `[<.*@docker.com>]` | 허용할 VEX 문 작성자 목록 |
| `--vex-location` |  | VEX 문이 포함된 디렉터리 또는 파일의 위치 |

## 예제

### 가장 최근에 빌드한 이미지를 latest 태그와 비교하기

```console
$ docker scout compare --to namespace/repo:latest
```

### 로컬 빌드를 레지스트리의 같은 태그와 비교하기

```console
$ docker scout compare local://namespace/repo:latest --to registry://namespace/repo:latest
```

### 베이스 이미지 무시하기

```console
$ docker scout compare --ignore-base --to namespace/repo:latest namespace/repo:v1.2.3-pre
```

### markdown 출력 생성하기

```console
$ docker scout compare --format markdown --to namespace/repo:latest namespace/repo:v1.2.3-pre
```

### maven 패키지만 비교하고 maven 패키지의 심각한(critical) 취약점만 표시하기

```console
$ docker scout compare --only-package-type maven --only-severity critical --to namespace/repo:latest namespace/repo:v1.2.3-pre
```

### 두 이미지의 모든 정책 결과 표시하기

```console
docker scout compare --to namespace/repo:latest namespace/repo:v1.2.3-pre
```
