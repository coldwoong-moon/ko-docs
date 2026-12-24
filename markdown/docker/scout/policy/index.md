<!-- 원문: https://docs.docker.com/scout/policy/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 정책 평가

Docker Scout의 정책 평가를 사용하면 아티팩트에 대한 공급망 규칙을 정의하고 `docker scout policy` 명령으로 준수 여부를 평가할 수 있습니다. 로컬에서, CI 파이프라인에서, 사용자 지정 Rego 정책으로, 또는 OCI 번들을 사용하여 평가를 실행할 수 있습니다. [정책 평가하기](local.md)를 참고하세요.

## 정책 평가의 작동 방식

`docker scout policy`를 실행하면 CLI가 이미지를 SBOM으로 인덱싱하고 CVE 및 VEX 데이터로 보강합니다. 그런 다음 구성된 각 정책을 이 데이터에 대해 프로세스 내에서 평가합니다. Scout 서비스로 전송되는 데이터는 없으며, 대부분의 사용 사례에서 조직이 필요하지 않습니다.

정책은 아티팩트가 충족해야 하는 이미지 품질 기준을 정의합니다. 예를 들어 **No copyleft licenses** 정책은 카피레프트 라이선스로 배포되는 패키지가 포함된 이미지를 표시합니다. 이미지에 그러한 패키지가 포함되어 있으면 해당 정책을 준수하지 않는 것입니다.

## 정책 유형

Docker Scout에는 다음과 같은 기본 제공 정책 유형이 포함되어 있습니다.

- [Severity-Based Vulnerability](#severity-based-vulnerability)
- [No copyleft licenses](#no-copyleft-licenses)
- [No outdated base images](#no-outdated-base-images)
- [High-Profile Vulnerabilities](#high-profile-vulnerabilities)
- [Supply Chain Attestations](#supply-chain-attestations)
- [Default Non-Root User](#default-non-root-user)
- [Approved Base Images](#approved-base-images)

각 정책 유형의 구성 옵션은 [정책 평가하기](local.md#configure-built-in-policies)를 참고하세요.

### Severity-Based Vulnerability

**Severity-Based Vulnerability** 정책 유형은 아티팩트가 알려진 취약점에 노출되어 있는지 검사합니다. 기본적으로 수정된 버전이 있는 심각(critical) 및 높음(high) 심각도 취약점을 표시합니다.

구성 가능한 매개변수에는 심각도 수준, 새로 공개된 CVE에 대한 유예 기간, 수정 가능한 항목만 필터링, 패키지 유형 필터링이 있습니다.

### No copyleft licenses

**No copyleft licenses** 정책 유형은 이미지에 부적절한 라이선스로 배포되는 패키지가 포함되어 있는지 검사합니다. 표시할 라이선스 목록을 구성하고 패키지 수준의 예외를 추가할 수 있습니다.

### No outdated base images

**No outdated base images** 정책 유형은 사용하는 기본 이미지가 최신인지 검사합니다. 빌드에 사용한 태그가 현재 사용 중인 것과 다른 다이제스트를 가리키면 이미지는 미준수 상태입니다.

이 정책이 제대로 평가되려면 이미지에 출처 증명이 필요합니다. 자세한 내용은 [기본 이미지 데이터 없음](#no-base-image-data)을 참고하세요.

### High-Profile Vulnerabilities

**High-Profile Vulnerabilities** 정책 유형은 Log4Shell, Spring4Shell, XZ 백도어를 포함하여 [널리 알려진 영향력이 큰 CVE를 선별한 목록](local.md#default-high-profile-cves)의 취약점이 이미지에 포함되어 있는지 검사합니다. 이 목록은 새로운 주요 취약점이 공개되면 업데이트됩니다.

어떤 CVE를 주요 취약점으로 간주할지 구성하고, CISA의 알려진 악용 취약점(Known Exploited Vulnerabilities) 카탈로그 추적을 활성화할 수 있습니다.

### Supply Chain Attestations

**Supply Chain Attestations** 정책 유형은 이미지에 [SBOM](../../build/metadata/attestations/sbom.md) 증명과 [출처](../../build/metadata/attestations/slsa-provenance.md) 증명이 있는지 검사합니다. 둘 중 하나라도 없으면 이미지는 미준수 상태입니다.

준수 상태를 보장하려면 증명을 포함하여 빌드하세요.

```console
$ docker buildx build --provenance=true --sbom=true -t <IMAGE> --push .
```

### Default Non-Root User

**Default Non-Root User** 정책 유형은 `root` 사용자로 실행되도록 구성된 이미지를 감지합니다. Dockerfile의 [`USER`](../../reference/dockerfile.md#user) 명령을 사용하여 런타임 스테이지에 root가 아닌 기본 사용자를 설정하세요.

### Approved Base Images

**Approved Base Images** 정책 유형은 사용하는 기본 이미지가 구성 가능한 glob 패턴 허용 목록과 일치하는지 확인합니다. 기본 이미지 참조가 허용된 패턴 중 어느 것과도 일치하지 않으면 이미지는 미준수 상태입니다.

이 정책이 제대로 평가되려면 이미지에 출처 증명이 필요합니다. 자세한 내용은 [기본 이미지 데이터 없음](#no-base-image-data)을 참고하세요.

## 기본 이미지 데이터 없음

**No outdated base images** 정책과 **Approved Base Images** 정책이 빌드에 사용된 기본 이미지를 판단하려면 출처 증명이 필요합니다. 출처 증명이 없으면 이 정책들은 **No data**를 보고합니다.

Docker Scout가 항상 기본 이미지 정보를 확보할 수 있게 하려면 빌드 시점에 출처 증명을 첨부하세요.

```console
$ docker buildx build --provenance=true -t <IMAGE> --push .
```
