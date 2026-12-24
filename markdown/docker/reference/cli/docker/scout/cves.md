<!-- 원문: https://docs.docker.com/reference/cli/docker/scout/cves/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker scout cves

| 설명 | 소프트웨어 아티팩트에서 식별된 CVE 표시 |
| - | - |
| **사용법** | `docker scout cves [OPTIONS] [IMAGE\|DIRECTORY\|ARCHIVE]` |

## 설명

`docker scout cves` 명령은 소프트웨어 아티팩트의 취약점을 분석합니다.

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
| `--details` |  | 기본 텍스트 출력에 세부 정보 출력 |
| `--env` |  | 환경의 이름 |
| [`--epss`](#epss) |  | EPSS 점수를 표시하고 패키지의 CVE를 EPSS 점수에 따라 정리 |
| `--epss-percentile` |  | EPSS 점수가 지정한 백분위수(0~1)보다 낮은 CVE 제외 |
| `--epss-score` |  | EPSS 점수가 지정한 값(0~1)보다 낮은 CVE 제외 |
| `-e, --exit-code` |  | 취약점이 감지되면 종료 코드 '2' 반환 |
| `--format` | `packages` | 생성되는 취약점 보고서의 출력 형식:<br>- packages: 기본 출력. 취약점을 패키지별로 묶은 일반 텍스트<br>- sarif: json Sarif 출력<br>- spdx: json SPDX 출력<br>- gitlab: json GitLab 출력<br>- markdown: markdown 출력(접을 수 있는 섹션 같은 일부 html 태그 포함)<br>- sbom: json SBOM 출력 |
| `--ignore-base` |  | 베이스 이미지에서 유입된 CVE 제외 |
| `--ignore-suppressed` |  | 지정한 예외 범위에 따라 Scout 예외에 있는 CVE 필터링 |
| `--locations` |  | 파일 경로와 레이어 diff_id를 포함한 패키지 위치 출력 |
| `--multi-stage` |  | 멀티 스테이지 Docker 빌드의 패키지 표시 |
| `--only-base` |  | 베이스 이미지에서 유입된 CVE만 표시 |
| `--only-cisa-kev` |  | CISA KEV 카탈로그에 등재된 CVE만 필터링 |
| `--only-cve-id` |  | 검색할 CVE id의 쉼표 구분 목록(예: CVE-2021-45105) |
| `--only-fixed` |  | 수정 가능한 CVE만 필터링 |
| `--only-metric` |  | CVE를 필터링할 CVSS 메트릭의 쉼표 구분 목록(예: AV:N 또는 PR:L) |
| `--only-package` |  | 패키지를 필터링할 정규 표현식의 쉼표 구분 목록 |
| `--only-package-type` |  | 패키지 유형의 쉼표 구분 목록(예: apk, deb, rpm, npm, pypi, golang 등) |
| `--only-severity` |  | CVE를 필터링할 심각도의 쉼표 구분 목록(critical, high, medium, low, unspecified) |
| `--only-stage` |  | 멀티 스테이지 Docker 빌드 스테이지 이름의 쉼표 구분 목록 |
| `--only-unfixed` |  | 수정되지 않은 CVE만 필터링 |
| `--only-vex-affected` |  | 상태가 not affected인 VEX 문으로 CVE 필터링 |
| `--only-vuln-packages` |  | --format=only-packages와 함께 사용하면 취약점이 없는 패키지 무시 |
| `--org` |  | Docker 조직의 네임스페이스 |
| `-o, --output` |  | 보고서를 파일에 쓰기 |
| `--platform` |  | 분석할 이미지의 플랫폼 |
| `--ref` |  | 제공된 tarball에 참조가 여러 개 있을 때 사용할 참조.<br>archive에만 사용할 수 있음 |
| `--vex-author` | `[<.*@docker.com>]` | 허용할 VEX 문 작성자 목록 |
| `--vex-location` |  | VEX 문이 포함된 디렉터리 또는 파일의 위치 |

## 예제

### 패키지별로 묶은 취약점 표시하기

```console
$ docker scout cves alpine
Analyzing image alpine
✓ Image stored for indexing
✓ Indexed 18 packages
✓ No vulnerable package detected
```

### `docker save` tarball의 취약점 표시하기

```console
$ docker save alpine > alpine.tar

$ docker scout cves archive://alpine.tar
Analyzing archive alpine.tar
✓ Archive read
✓ SBOM of image already cached, 18 packages indexed
✓ No vulnerable package detected
```

### OCI 디렉터리의 취약점 표시하기

```console
$ skopeo copy --override-os linux docker://alpine oci:alpine

$ docker scout cves oci-dir://alpine
Analyzing OCI directory alpine
✓ OCI directory read
✓ Image stored for indexing
✓ Indexed 19 packages
✓ No vulnerable package detected
```

### 현재 디렉터리의 취약점 표시하기

```console
$ docker scout cves fs://.
```

### 취약점을 SARIF JSON 파일로 내보내기

```console
$ docker scout cves --format sarif --output alpine.sarif.json alpine
Analyzing image alpine
✓ SBOM of image already cached, 18 packages indexed
✓ No vulnerable package detected
✓ Report written to alpine.sarif.json
```

### markdown 출력 표시하기

다음 예시는 취약점 보고서를 markdown으로 생성하는 방법을 보여 줍니다.

```console
$ docker scout cves --format markdown alpine
✓ Pulled
✓ SBOM of image already cached, 19 packages indexed
✗ Detected 1 vulnerable package with 3 vulnerabilities
<h2>:mag: Vulnerabilities of <code>alpine</code></h2>

<details open="true"><summary>:package: Image Reference</strong> <code>alpine</code></summary>
<table>
<tr><td>digest</td><td><code>sha256:e3bd82196e98898cae9fe7fbfd6e2436530485974dc4fb3b7ddb69134eda2407</code></td><tr><tr><td>vulnerabilities</td><td><img alt="critical: 0" src="https://img.shields.io/badge/critical-0-lightgrey"/> <img alt="high: 0" src="https://img.shields.io/badge/high-0-lightgrey"/> <img alt="medium: 2" src="https://img.shields.io/badge/medium-2-fbb552"/> <img alt="low: 0" src="https://img.shields.io/badge/low-0-lightgrey"/> <img alt="unspecified: 1" src="https://img.shields.io/badge/unspecified-1-lightgrey"/></td></tr>
<tr><td>platform</td><td>linux/arm64</td></tr>
<tr><td>size</td><td>3.3 MB</td></tr>
<tr><td>packages</td><td>19</td></tr>
</table>
</details></table>
</details>
...
```

### 특정 유형의 취약한 패키지 모두 나열하기

다음 예시는 지정한 유형의 패키지만 포함하고 취약한 패키지만 표시하는 패키지 목록을 생성하는 방법을 보여 줍니다.

```console
$ docker scout cves --format only-packages --only-package-type golang --only-vuln-packages golang:1.18.0
✓ Pulled
✓ SBOM of image already cached, 296 packages indexed
✗ Detected 1 vulnerable package with 40 vulnerabilities

Name   Version   Type         Vulnerabilities
───────────────────────────────────────────────────────────
stdlib  1.18     golang     2C    29H     8M     1L
```

### EPSS 점수 표시하기(--epss) {#epss}

`--epss` 플래그는 `docker scout cves` 출력에 [Exploit Prediction Scoring System(EPSS)](https://www.first.org/epss/) 점수를 추가합니다. EPSS 점수는 소프트웨어 취약점이 향후 30일 이내에 실제 환경에서 악용될 가능성(확률)의 추정치입니다. 점수가 높을수록 취약점이 악용될 확률이 큽니다.

```console hl_lines="13 14"
$ docker scout cves --epss nginx
 ✓ Provenance obtained from attestation
 ✓ SBOM obtained from attestation, 232 packages indexed
 ✓ Pulled
 ✗ Detected 23 vulnerable packages with a total of 39 vulnerabilities

...

 ✗ HIGH CVE-2023-52425
   https://scout.docker.com/v/CVE-2023-52425
   Affected range  : >=2.5.0-1
   Fixed version   : not fixed
   EPSS Score      : 0.000510
   EPSS Percentile : 0.173680
```

- `EPSS Score`는 향후 30일(점수 발표 이후) 이내에 실제 환경에서 악용될 확률을 나타내는 0과 1 사이의 부동 소수점 숫자입니다.
- `EPSS Percentile`은 현재 점수의 백분위수로, 점수가 매겨진 모든 취약점 중 EPSS 점수가 같거나 더 낮은 취약점의 비율입니다.

`--epss-score`와 `--epss-percentile` 플래그를 사용하면 이러한 점수를 기준으로 `docker scout cves`의 출력을 필터링할 수 있습니다. 예를 들어 EPSS 점수가 0.5보다 높은 취약점만 표시하려면 다음과 같이 합니다.

```console
$ docker scout cves --epss --epss-score 0.5 nginx
 ✓ SBOM of image already cached, 232 packages indexed
 ✓ EPSS scores for 2024-03-01 already cached
 ✗ Detected 1 vulnerable package with 1 vulnerability

...

 ✗ LOW CVE-2023-44487
   https://scout.docker.com/v/CVE-2023-44487
   Affected range  : >=1.22.1-9
   Fixed version   : not fixed
   EPSS Score      : 0.705850
   EPSS Percentile : 0.979410
```

EPSS 점수는 매일 업데이트됩니다. 기본적으로 사용 가능한 최신 점수가 표시됩니다. `--epss-date` 플래그를 사용하면 EPSS 점수를 가져올 날짜를 `yyyy-mm-dd` 형식으로 직접 지정할 수 있습니다.

```console
$ docker scout cves --epss --epss-date 2024-01-02 nginx
```

### SPDX 파일의 취약점 나열하기

다음 예시는 `syft`를 사용해 SPDX 파일에서 취약점 목록을 생성하는 방법을 보여 줍니다.

```console
$ syft -o spdx-json alpine:3.16.1 | docker scout cves sbom://
 ✔ Pulled image
 ✔ Loaded image                                                                                                                              alpine:3.16.1
 ✔ Parsed image                                                                    sha256:3d81c46cd8756ddb6db9ec36fa06a6fb71c287fb265232ba516739dc67a5f07d
 ✔ Cataloged contents                                                                     274a317d88b54f9e67799244a1250cad3fe7080f45249fa9167d1f871218d35f
   ├── ✔ Packages                        [14 packages]
   ├── ✔ File digests                    [75 files]
   ├── ✔ File metadata                   [75 locations]
   └── ✔ Executables                     [16 executables]
    ✗ Detected 2 vulnerable packages with a total of 11 vulnerabilities

```
