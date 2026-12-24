<!-- 원문: https://docs.docker.com/scout/policy/local/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 정책 평가하기

**제공 상태:** 실험적

`docker scout policy`를 사용하면 CLI에서 구성 가능한 정책 집합을 기준으로 이미지를 평가할 수 있습니다. 기본 제공 정책을 그대로 사용하거나, 요구 사항에 맞게 임계값을 조정하거나, [Rego](https://www.openpolicyagent.org/docs/latest/policy-language/)로 사용자 지정 정책을 작성할 수 있습니다.

## 동작 방식

`docker scout policy`를 실행하면 CLI가 이미지를 SBOM으로 인덱싱하고, CVE 및 VEX 데이터로 보강한 다음, 구성된 각 정책을 프로세스 내에서 평가합니다. Scout 서비스로 전송되는 데이터는 없으며, 대부분의 사용 사례에서 조직이 필요하지 않습니다.

정책은 세 가지 출처에서 가져오며, 이들을 조합할 수 있습니다.

- 기본 제공 정책: CLI에 내장된 선별된 집합으로, 다른 출처가 지정되지 않으면 사용됩니다.
- OCI 정책 번들: OCI 아티팩트로 패키징된 Rego로, `--policy-bundle`을 사용하여 레지스트리에서 풀합니다.
- 로컬 `.rego` 파일: `--policy-file` 또는 `--policy-dir`을 사용하여 사용자 지정 정책을 작성하고 반복적으로 개선할 때 사용합니다.

## CI에서 사용하기

워크플로의 일부로 정책을 평가하려면 [Docker Scout GitHub Action](https://github.com/marketplace/actions/docker-scout)을 사용하세요.

```yaml
- name: Evaluate policies
  uses: docker/scout-action@v1
  with:
    command: policy
    image: ${{ env.IMAGE_NAME }}
    organization: <ORG>
```

다른 CI 플랫폼에서는 러너에 [Docker Scout CLI 플러그인](../install.md)을 설치하고 `docker scout policy <image> --exit-code`를 실행하세요.

환경과 비교한 정책 준수 여부에 따라 빌드를 통과시키거나 차단하려면 정책 구성과 함께 `compare` 명령을 사용하세요.

```yaml
- uses: docker/scout-action@v1
  with:
    command: compare
    image: ${{ env.IMAGE_NAME }}
    to-env: production
    exit-on: policy
    policy-config: policies.json
    organization: <ORG>
```

`policy-config` 파일 형식은 [기본 제공 정책 구성하기](#configure-built-in-policies)를 참고하세요.

## 예제

기본 제공 정책 집합을 기준으로 이미지를 평가합니다.

```console
$ docker scout policy myorg/app:latest
```

충족하지 못한 정책이 하나라도 있을 때 파이프라인을 실패시키려면 `--exit-code`를 사용하세요.

```console
$ docker scout policy myorg/app:latest --exit-code
```

실행할 정책과 임계값을 사용자 지정하려면 policy-config 파일을 전달하세요.

```console
$ docker scout policy myorg/app:latest --policy-config policies.json
```

정책 결과는 `docker scout quickview`와 `docker scout compare`에서도 표시되며, 이 명령들은 동일한 `--policy-file`, `--policy-dir`, `--policy-bundle`, `--policy-config` 플래그를 받습니다.

기타 유용한 플래그는 다음과 같습니다.

```console
# Evaluate a specific platform for a multi-platform image
$ docker scout policy myorg/app:latest --platform linux/arm64

# Show results for a specific policy only
$ docker scout policy myorg/app:latest --only-policy "No copyleft licenses"

# Write the report to a file
$ docker scout policy myorg/app:latest --output report.txt
```

## 상태 점수

`docker scout policy`, `docker scout quickview`, `docker scout compare`는 정책 결과와 함께 상태 점수(health score)도 보고합니다. 상태 점수는 숫자 백분율과 A~F 문자 등급으로 구성되며, 전적으로 로컬 정책 평가로 계산됩니다. 이를 계산하기 위해 Scout 서비스로 전송되는 데이터는 없습니다.

```console
$ docker scout policy myorg/app:latest
...
Health score  B (83%)
```

`docker scout compare`는 두 이미지의 점수를 모두 표시합니다.

```console
Health score  Analyzed B (83%)  Comparison C (65%)
```

### 점수 계산 방식

점수는 가중 통과 비율입니다.

- 각 정책은 `custom.weight` 메타데이터 어노테이션([메타데이터 어노테이션](#metadata-annotations) 참고) 또는 policy-config 파일의 `weight` 재정의에서 가져온 가중치를 총점에 더합니다. 가중치가 선언되지 않은 정책의 기본값은 `10`입니다.
- 통과한 정책(위반이 0건으로 보고된 정책)은 가중치 전체를 획득 점수에 더합니다.
- 실패한 정책도 가중치가 총점에 포함되지만 획득 점수에는 아무것도 더하지 않으므로 점수가 낮아집니다.
- 평가할 데이터가 없는 정책(알 수 없음)도 획득 점수에 더해지지 않고 총점에 포함됩니다.
- 가중치가 `0`인 정책은 점수에서 완전히 제외됩니다.

백분율은 `scored / total * 100`이며, 엄격한 초과 기준의 임계값을 사용하여 문자 등급으로 변환됩니다.

| 점수 | 등급 |
| --- | --- |
| > 90% | A |
| > 70% | B |
| > 50% | C |
| > 30% | D |
| > 10% | E |
| <= 10% | F |

임계값에는 하한이 포함되지 않으므로 정확히 경계값인 점수는 아래 등급이 됩니다. 정확히 90%인 점수는 A가 아니라 B이고, 정확히 70%는 C가 되는 식입니다.

모든 정책이 점수에서 제외되면(예: 모든 정책이 `weight: 0`으로 구성된 경우) 상태 점수가 전혀 표시되지 않습니다.

정책이 점수에 기여하는 정도를 변경하려면 정책의 Rego 메타데이터에서 `custom.weight`를 설정하거나 policy-config 파일에서 정책별로 재정의하세요.

```json
{
  "policies": [
    {
      "name": "copyleft-license",
      "weight": 0
    }
  ]
}
```

## 기본 제공 정책

기본적으로 다음 정책을 사용할 수 있습니다.

| 정책 | 검사 내용 |
| --- | --- |
| No fixable critical or high vulnerabilities | 수정 사항이 있는 심각/높음 CVE |
| No high-profile vulnerabilities | 잘 알려진 CVE를 선별한 목록(Log4Shell, XZ 백도어 등) |
| No copyleft licenses | AGPL, GPL, LGPL, MPL 및 이와 유사한 라이선스의 패키지 |
| No outdated base images | 기본 이미지가 해당 태그의 최신 다이제스트보다 뒤처져 있는지 여부 |
| Supply chain attestations | 출처 증명과 SBOM 증명이 첨부되어 있는지 여부 |
| Default non-root user | 이미지가 root가 아닌 사용자로 실행되도록 구성되어 있는지 여부 |
| No unapproved base images | 기본 이미지가 구성 가능한 허용 목록과 일치하는지 여부 |

## 기본 제공 정책 구성하기

JSON policy-config 파일은 실행할 정책과 임계값을 제어합니다. `--policy-config`로 전달하세요.

```json
{
  "policies": [
    {
      "name": "fixable-vulnerabilities",
      "config": {
        "severities": ["CRITICAL"],
        "grace_period_days": 14
      }
    },
    {
      "name": "no-stale-base-images",
      "enabled": false
    }
  ]
}
```

- `policies[].name`: 정책의 고정 ID입니다(다음 표 참고).
- `policies[].enabled`: 정책을 건너뛰려면 `false`로 설정합니다. 나열되지 않은 정책은 기본적으로 활성화됩니다.
- `policies[].weight`: [상태 점수](#health-score)에 기여하는 정도를 결정하는 정책의 `custom.weight` 메타데이터 어노테이션을 재정의합니다. 가중치가 `0`이면 정책이 점수에서 제외됩니다. 생략하면 정책 자체의 어노테이션을 사용하고, 어노테이션이 없으면 `10`을 사용합니다.
- `policies[].config`: 정책에 `data.config`로 전달되는 객체입니다.

### 구성 레퍼런스

다음 표에는 각 기본 제공 정책에서 구성할 수 있는 키가 나열되어 있습니다.

| 정책(고정 ID) | 구성 키 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `fixable-vulnerabilities` | `severities` | `["CRITICAL","HIGH"]` | 위반으로 간주되는 심각도 수준 |
| `fixable-vulnerabilities` | `fixable_only` | `true` | `true`이면 수정 방법이 알려진 취약점만 집계 |
| `fixable-vulnerabilities` | `package_types` | `[]` | 고려할 PURL 패키지 유형의 허용 목록. 비어 있으면 모두 고려 |
| `fixable-vulnerabilities` | `grace_period_days` | `0` | 새로 공개된 CVE가 면제되는 일수 |
| `high-profile-vulnerabilities` | `cves` | [기본 주요 CVE](#default-high-profile-cves) | 주요 취약점으로 간주되는 CVE ID |
| `high-profile-vulnerabilities` | `ignored_cves` | `[]` | 실패를 일으키지 않도록 제외되는 CVE ID |
| `high-profile-vulnerabilities` | `include_cisa_kev` | `true` | CISA KEV 카탈로그의 취약점도 표시 |
| `copyleft-license` | `licenses` | AGPL/GPL/LGPL/MPL/… | 카피레프트로 취급되는 SPDX 라이선스 ID |
| `copyleft-license` | `ignored_packages` | `[]` | 검사에서 면제되는 패키지 URL |
| `approved-base-images` | `allowed_base_images` | `["*"]` | 허용되는 기본 이미지 참조의 glob 패턴 |
| `approved-base-images` | `allowed_distros_only` | `true` | 활성화하면 기본 이미지가 허용된 OS 배포판을 사용해야 함 |
| `approved-base-images` | `allowed_distros` | 선별된 목록 | 허용되는 것으로 간주되는 OS 배포판 |
| `supply-chain-attestations` | `required_attestations` | 출처 증명 및 SBOM predicate 유형 | 반드시 있어야 하는 증명 predicate 유형 |

#### 기본 주요 CVE

기본 제공 `cves` 목록에는 다음 CVE가 포함됩니다. Docker는 새로운 주요 취약점이 공개되면 이 목록을 업데이트합니다.

| CVE ID | 일반 명칭 |
| --- | --- |
| CVE-2014-0160 | Heartbleed |
| CVE-2014-6271 | Shellshock |
| CVE-2021-44228 | Log4Shell |
| CVE-2021-45046 | Log4j 후속 취약점 |
| CVE-2022-22965 | Spring4Shell |
| CVE-2023-38545 | curl SOCKS5 힙 오버플로 |
| CVE-2023-44487 | HTTP/2 Rapid Reset |
| CVE-2024-3094 | XZ Utils 백도어 |

이 목록을 재정의하려면 policy-config 파일에서 `cves`를 설정하세요.

```json
{
  "policies": [
    {
      "name": "high-profile-vulnerabilities",
      "config": {
        "cves": ["CVE-2021-44228", "CVE-2024-3094"]
      }
    }
  ]
}
```

## 사용자 지정 정책 작성하기

정책은 `docker.scout` 패키지의 Rego 모듈입니다. 정책은 불리언 `pass` 규칙과 `violation` 집합을 선언합니다. 단일 파일에는 `--policy-file`을, 디렉터리를 재귀적으로 로드하려면 `--policy-dir`을 사용하세요.

```rego
# METADATA
# title: No packages from internal registry
# description: Flags packages sourced from registry.internal.example.com.
# custom:
#   name: no-internal-registry
#   result_type: generic
#   weight: 5
#   not_compliant_title: Packages from internal registry found
#   details_order:
#   - purl
#   - reason
package docker.scout

import rego.v1

default pass := false

pass if {
    count(violation) == 0
}

violation contains v if {
    att := oci.referrer("https://scout.docker.com/sbom/v0.1")
    some pkg in att.statement.predicate.artifacts
    contains(pkg.purl, "registry.internal.example.com")
    v := {
        "message": sprintf("Package %s sourced from internal registry", [pkg.purl]),
        "detail": {
            "purl": pkg.purl,
            "reason": "matches registry.internal.example.com",
        },
    }
}
```

```console
# Single file
$ docker scout policy myorg/app:latest --policy-file ./no-internal-registry.rego

# Directory of policies
$ docker scout policy myorg/app:latest --policy-dir ./rego

# Custom policies combined with a config file
$ docker scout policy myorg/app:latest \
  --policy-dir ./rego \
  --policy-config ./policies.json
```

`--policy-file`과 `--policy-dir`은 모두 반복해서 사용할 수 있습니다. 둘 중 하나라도 제공하면 기본 제공 정책이 자동으로 로드되지 않습니다. 기본 제공 정책과 사용자 지정 정책을 함께 실행하려면 `docker scout policy publish`로 기본 제공 집합을 레지스트리에 게시한 다음, `--policy-bundle`을 사용하여 두 번들을 모두 전달하세요.

```console
$ docker scout policy myorg/app:latest \
  --policy-bundle registry.example.com/default-policies:latest \
  --policy-bundle registry.example.com/dhi-policies:latest \
  --policy-file ./custom.rego
```

`--policy-bundle`은 반복해서 사용할 수 있으므로, 로컬 정책 파일과 함께 필요한 만큼 많은 번들을 조합할 수 있습니다.

### 메타데이터 어노테이션

CLI는 [OPA 메타데이터 어노테이션](https://www.openpolicyagent.org/docs/latest/annotations/)을 읽어 결과를 렌더링합니다. 어노테이션은 `package` 선언 바로 위의 `# METADATA` 블록에 넣으세요.

| 어노테이션 | 용도 |
| --- | --- |
| `title` | 보고서에 표시되는, 사람이 읽을 수 있는 정책 이름 |
| `description` | 더 긴 설명 |
| `custom.name` | `--policy-config` 항목을 매칭하는 데 사용되는 고정 ID. 생략하면 패키지 경로가 기본값 |
| `custom.result_type` | 위반을 렌더링하는 방식: `vulnerability`, `license`, `boolean` 또는 `generic` (기본값) |
| `custom.weight` | 점수 가중치와 표시 정렬 순서. 가중치가 높을수록 보고서에서 먼저 정렬되고 [상태 점수](#health-score)에 더 많이 기여함. 생략하면 기본값은 `10`이고, 가중치가 `0`이면 정책이 점수에서 제외됨 |
| `custom.not_compliant_title` | 정책이 실패할 때 표시되는 상태 레이블 |
| `custom.details_order` | 열로 표시할 `detail` 키의 순서 있는 목록 |

### 출력 규약

- `pass`: 정책이 충족되면 `true`입니다. 표준 형식은 `pass if { count(violation) == 0 }`입니다.
- `violation`: 객체의 집합입니다. 각 객체에는 `message` 문자열과, 키가 `custom.details_order`와 일치하는 `detail` 객체가 있어야 합니다. 선택적 `remediation` 문자열은 조치 안내로 표시됩니다.

### 입력과 내장 함수

평가 입력은 보강된 SBOM입니다. 주요 진입점은 다음과 같습니다.

- `input.source.image`: `input.source.image.config.config.User`, `input.source.image.name`, `input.source.image.digest`를 포함한 이미지 메타데이터입니다.
- `data.config`: policy-config 파일의 정책별 `config` 객체입니다.

정책 Rego에서 다음 내장 함수를 사용할 수 있습니다.

| 함수 | 설명 |
| --- | --- |
| `oci.referrer(predicateType)` | predicate 유형으로 증명 가져오기 |
| `oci.canonical_name(ref)` | 이미지 참조 정규화. 예를 들어 `"node:25"`를 `"docker.io/library/node"`로 변환 |
| `oci.image_digest(ref)` | 레지스트리에서 태그의 현재 다이제스트 확인 |
| `oci.index(ref, digest)` | 이미지의 OCI 이미지 인덱스 가져오기 |
| `oci.referrer_index(ref, digest)` | 이미지의 OCI referrer 인덱스 가져오기 |
| `oci.referrer_by_digest(ref, digest)` | 다이제스트로 이미지의 referrer 가져오기 |
| `scout.parse_purl(purl)` | PURL을 구성 요소로 파싱 |
| `scout.package_provenance(purl)` | SBOM에 있는 패키지의 출처 |
| `scout.vulnerabilities(purls)` | 지정한 PURL의 취약점 |
| `scout.package_recommendation(purl)` | 패키지의 권장(수정된) 버전 |
| `scout.base_image()` | SBOM에 기록된 기본 이미지 일치 항목 |
| `cosign.verify_dsse(envelope, opts)` | in-toto DSSE 봉투의 cosign 서명 검증 |
| `cosign.verify_image(ref, opts)` | 이미지의 cosign 서명 검증 |
| `gpg.verify_commit(...)` | 분리된 커밋 서명 검증 |

`oci.referrer`에 자주 사용되는 predicate 유형은 다음과 같습니다.

| predicate 유형 | 내용 |
| --- | --- |
| `https://scout.docker.com/vulnerabilities/v0.1` | 패키지별 CVE |
| `https://scout.docker.com/sbom/v0.1` | `purl`과 `licenses`가 포함된 SBOM 아티팩트 |
| `https://scout.docker.com/provenance/v0.1` | `base_image`를 포함한 빌드 출처 증명 |
| `https://openvex.dev/ns/v0.2.0` | VEX 구문 |

## 정책 디버깅하기

Rego에 `print()` 문을 추가하고 policy-config 파일에서 `"debug": true`를 설정하여 디버그 출력을 활성화하세요.

```rego
violation contains v if {
    att := oci.referrer("https://scout.docker.com/sbom/v0.1")
    some pkg in att.statement.predicate.artifacts
    print("checking", pkg.purl)
    contains(pkg.purl, blocked)
    # ...
}
```

```json
{
  "debug": true,
  "policies": [
    { "name": "no-internal-registry" }
  ]
}
```

출력 앞에는 정책 이름과 소스 행이 붙습니다.

```text
no-internal-registry#28: checking pkg:deb/debian/curl@7.88.1
```

!!! note "Note"

    policy-config의 `debug` 필드는 Rego의 `print()` 출력을 제어합니다. 전역 `--debug` 플래그는 이와 별개로, 번들 로드, 레지스트리 확인 및 이와 유사한 내부 동작에 대한 CLI 수준의 디버그 로깅을 활성화합니다.

### 원시 평가 결과 살펴보기

모든 정책의 전체 평가 결과를 JSON 파일로 기록하려면 `--result-file`을 사용하세요. 사용자 지정 정책을 반복해서 개선하면서 중간 값을 살펴볼 때 유용합니다.

```console
$ docker scout policy myorg/app:latest \
  --policy-file ./no-internal-registry.rego \
  --result-file result.json
```

출력의 각 항목에는 다음이 포함됩니다.

- `pass`: 정책의 불리언 결과입니다.
- `violations`: 보고된 각 위반의 `detail` 객체입니다.
- `bindings`: 중간 값을 살펴보기 위한 원시 `data.docker.scout` 문서로, `violation` 집합과 기타 완전 규칙(complete rule)을 포함합니다.
- `metrics`: OPA 평가 지표(타이머와 카운터)입니다.

```json
{
  "no-internal-registry": {
    "pass": false,
    "violations": [
      { "purl": "pkg:deb/debian/curl@7.88.1", "reason": "matches \"registry.internal.example.com\"" }
    ],
    "bindings": {
      "blocked": "registry.internal.example.com",
      "violation": [
        {
          "message": "Package pkg:deb/debian/curl@7.88.1 sourced from internal registry",
          "detail": {
            "purl": "pkg:deb/debian/curl@7.88.1",
            "reason": "matches \"registry.internal.example.com\""
          }
        }
      ]
    },
    "metrics": {
      "timer_rego_query_eval_ns": 1234567
    }
  }
}
```

## 정책을 OCI 번들로 공유하기

`.rego` 파일을 OCI 아티팩트로 패키징하여 모든 레지스트리를 통해 배포할 수 있습니다.

### 번들 게시하기

```console
# Publish a directory of policies
$ docker scout policy publish \
  --policy-dir ./rego \
  registry.example.com/my-policies:latest

# Publish specific files
$ docker scout policy publish \
  --policy-file fixable.rego \
  --policy-file licenses.rego \
  registry.example.com/my-policies:latest

# Publish the built-in default set
$ docker scout policy publish registry.example.com/my-policies:latest
```

게시하기 전에 각 모듈의 메타데이터에 대한 유효성 검사가 수행됩니다. 이 명령은 결과 다이제스트와 번들에 포함된 정책 목록을 출력합니다.

### 번들 사용하기

```console
$ docker scout policy myorg/app:latest \
  --policy-bundle registry.example.com/my-policies:latest

# Combine a bundle with local files and a config
$ docker scout policy myorg/app:latest \
  --policy-bundle registry.example.com/my-policies:latest \
  --policy-file ./extra.rego \
  --policy-config ./policies.json
```

`--policy-bundle`은 반복해서 사용할 수 있습니다. 인증에는 기존 Docker 레지스트리 자격 증명을 사용합니다. 번들은 다이제스트별로 캐시되므로 같은 번들로 다시 실행해도 다시 다운로드하지 않습니다. 새 다이제스트(예: `:latest`를 다시 게시한 후)는 자동으로 가져옵니다.
