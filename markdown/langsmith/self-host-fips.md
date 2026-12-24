<!-- 원문: https://docs.langchain.com/langsmith/self-host-fips | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# FIPS 준수 이미지

FIPS 140을 준수하는 컨테이너 이미지로 셀프 호스팅 LangSmith 설치를 실행합니다

!!! note

    FIPS 및 에어갭 LangSmith 배포는 롤아웃하기 전에 LangChain 계정 담당자와의 협의가 필요합니다. 설치를 변경하기 전에 연락해 라이선스, 지원되는 구성, 업그레이드 경로의 범위를 정하세요.

v15부터 LangChain이 만든 모든 LangSmith 이미지에는 FIPS 140 모드로 실행되는 `-fips` 버전이 있습니다. v18(LangSmith `appVersion` 0.18.0)부터는 SmithDB 이미지에도 `-fips` 버전이 있습니다. 연방 기관, 방위 산업체, 규제 산업처럼 셀프 호스팅 배포가 FIPS를 준수해야 할 때 이 이미지를 사용하세요.

## 이미지 빌드 방식

`-fips` 변형은 [Chainguard FIPS 컨테이너 이미지](https://edu.chainguard.dev/chainguard/fips/fips-images/)를 기반으로 빌드됩니다. 이 이미지에는 NIST가 검증한 암호화 모듈(베이스에 따라 OpenSSL FIPS 제공자, Bouncy Castle FIPS 또는 BoringCrypto)이 들어 있습니다. 모듈과 CMVP 인증서 목록은 [Chainguard의 FIPS 약속](https://edu.chainguard.dev/chainguard/fips/fips-images/)을 참고하세요.

LangChain이 만든 모든 이미지에는 비FIPS 버전과 같은 태그로 게시되는 `-fips` 버전이 있습니다.

| 비FIPS 이미지 | FIPS 이미지 |
| --- | --- |
| `langchain/langsmith-ace-backend` | `langchain/langsmith-ace-backend-fips` |
| `langchain/langsmith-backend` | `langchain/langsmith-backend-fips` |
| `langchain/langsmith-frontend` | `langchain/langsmith-frontend-fips` |
| `langchain/langgraph-operator` | `langchain/langgraph-operator-fips` |
| `langchain/smithdb` | `langchain/smithdb-fips` |

!!! note

    **LangSmith 0.16.21(차트 `0.16.0-rc.17`)부터 이미지 수가 줄었습니다.** 이제 `langsmith-backend` 이미지가 플랫폼 백엔드, 플레이그라운드, 호스트 백엔드, Fleet 도구 서버, Fleet 트리거 서버를 실행합니다.

    차트에는 더 이상 이러한 서비스의 `values.yaml` 키인 `images.platformBackendImage`, `images.playgroundImage`, `images.hostBackendImage`, `images.fleetToolServerImage`, `images.fleetTriggerServerImage`가 없습니다. 이 중 하나라도 설정되어 있으면 차트 렌더링이 실패합니다. 0.16.21 이상으로 업그레이드하기 전에 `values.yaml`에서 제거하세요.

    `langsmith-go-backend-fips`, `langsmith-playground-fips`, `hosted-langserve-backend-fips`, `agent-builder-tool-server-fips`, `agent-builder-trigger-server-fips`는 더 이상 필요하지 않습니다. **이전** 버전에서는 이 다섯 이미지가 비FIPS 이미지와 같은 태그로 게시됩니다. 각 키가 해당 `-fips` 저장소를 가리키게 하세요.

LangChain은 PostgreSQL, Redis, ClickHouse의 FIPS 변형을 게시하지 않습니다. 배포에서 이러한 구성 요소에 FIPS가 필요하면 FIPS 모드 서비스를 직접 준비하고 [외부 Postgres](self-host-external-postgres.md), [외부 Redis](self-host-external-redis.md) 또는 [외부 ClickHouse](self-host-external-clickhouse.md)를 통해 연결하세요.

### ACE 백엔드 FIPS 경계 참고 사항

`langsmith-ace-backend-fips`는 다른 모든 `-fips` 이미지와 같은 Chainguard FIPS 베이스로 빌드됩니다. 하지만 코드 실행 런타임(Deno와 Pyodide/WebAssembly)은 자체 암호화 라이브러리를 번들로 포함하고 시스템의 FIPS 검증 OpenSSL을 동적으로 링크하지 않으므로, 실행 런타임 자체는 기술적으로 FIPS 140 모듈 경계 밖에 있습니다.

LangChain은 이것이 규제 환경에서 허용할 수 있는 수준이라고 봅니다. FIPS는 민감한 데이터에 대한 플랫폼의 암호화 작업을 규율하는데, ACE는 그러한 작업을 수행하지 않습니다. ACE는 사용자 코드에 시크릿을 주입하지 않고, 데이터를 영속화하거나 저장 데이터 암호화를 수행하지 않으며, 실행 하위 프로세스에는 네트워크 접근 권한이 없습니다. ACE는 LangSmith 백엔드가 호출하는 클러스터 내부 HTTP 서비스입니다. FIPS 검증을 받은 메시나 인그레스가 업스트림에서 TLS를 종료하면 ACE는 범위에 해당하는 암호화 작업을 수행하지 않습니다.

### SmithDB FIPS 경계 참고 사항

`langchain/smithdb-fips`의 SmithDB 서비스는 시스템 OpenSSL FIPS 제공자가 아니라 `rustls`의 `aws-lc-rs` 암호화 제공자를 사용해 `aws-lc-fips-sys` 암호화 모듈로 보안에 중요한 암호화와 해싱을 수행합니다. `smithdb` 바이너리에는 표준 `openssl-fips-test` 확인에 더해, 이 제공자가 활성 상태이고 AWS-LC가 FIPS 모드로 실행되는지 확인하는 `check-fips` 하위 명령이 있습니다. [SmithDB 이미지 검증하기](#verify-the-smithdb-image)를 참고하세요.

## FIPS 이미지 사용하기

LangSmith Helm 설치의 `values.yaml`을 업데이트해 각 LangChain 이미지 저장소가 해당 `-fips` 버전을 가리키게 하고, 기존 태그는 유지하세요. `0.18.2026112100`을 배포하려는 [LangSmith 버전](https://docs.langchain.com/langsmith/self-hosted-changelog)으로 바꾸세요.

```yaml
images:
  aceBackendImage:
    repository: "langchain/langsmith-ace-backend-fips"
    pullPolicy: IfNotPresent
    tag: "0.18.2026112100"
  backendImage:
    repository: "langchain/langsmith-backend-fips"
    pullPolicy: IfNotPresent
    tag: "0.18.2026112100"
  frontendImage:
    repository: "langchain/langsmith-frontend-fips"
    pullPolicy: IfNotPresent
    tag: "0.18.2026112100"
  operatorImage: # The operator is versioned separately from LangSmith
    repository: "langchain/langgraph-operator-fips"
    pullPolicy: IfNotPresent
    tag: "0.1.66"
  smithdbImage: # Only when SmithDB is enabled
    repository: "langchain/smithdb-fips"
    pullPolicy: IfNotPresent
    tag: "0.18.2026112100"
```

[LangSmith 업그레이드하기](self-host-upgrades.md) 가이드에 따라 변경 사항을 적용하고 업그레이드하세요.

## FIPS 모드 검증하기

Chainguard는 모든 FIPS 이미지에 `openssl-fips-test` 도구를 포함합니다. 파드에서 실행하면 FIPS 자체 테스트, 활성 FIPS 제공자 버전, 해당 CMVP 인증서 링크가 출력됩니다.

실행 중인 파드를 확인합니다.

```bash
kubectl exec <pod-name> -- openssl-fips-test
```

예상 출력(일부 생략):

```text
Checking OpenSSL lifecycle assurance.
	✓ Self-test KAT_Integrity HMAC ... passed.
	✓ Self-test Module_Integrity HMAC ... passed.
	...
	✓ 29 out of 29 self-tests passed.
	✓ Check FIPS cryptographic module is available... passed.
	✓ Check FIPS approved only mode (EVP_default_properties_is_fips_enabled)... passed.
Public OpenSSL API (libssl.so & libcrypto.so):
	name:      OpenSSL 3.6.0 1 Oct 2025
	version:   3.6.0
FIPS cryptographic module provider details (fips.so):
	name:      OpenSSL FIPS Provider
	version:   3.1.2
Locate applicable CMVP certificate(s) at: CMVP #4985
```

Kubernetes 밖에서도 이미지를 검증할 수 있습니다.

```bash
docker run --rm --entrypoint openssl-fips-test langchain/langsmith-backend-fips:0.18.2026112100
```

출력을 해석하는 방법은 [Chainguard의 FIPS 검증 가이드](https://edu.chainguard.dev/chainguard/fips/verify-fips/)를 참고하세요.

### SmithDB 이미지 검증하기 {#verify-the-smithdb-image}

각 SmithDB FIPS 이미지에는 CycloneDX 형식의 서명된 SBOM(소프트웨어 자재 명세서)이 있습니다. SBOM에는 암호화를 수행하는 크레이트를 포함한 의존성 트리가 나열되므로, FIPS 검증을 받은 크레이트가 빌드되었는지 확인할 수 있습니다.

[`cosign`](https://docs.sigstore.dev/cosign/system_config/installation/)을 설치한 다음 태그를 검증하세요. SBOM 증명은 다중 플랫폼 인덱스와 각 플랫폼 매니페스트에 연결되어 있으므로, 태그를 검증하면 모든 플랫폼을 확인하고 플랫폼마다 증명 하나를 반환합니다.

0.18.2026120500 이후 릴리스는 LangSmith 이미지와 같은 워크플로 ID로 SmithDB FIPS 이미지에 서명합니다. `<tag>`를 이미지 태그로 바꾸세요.

```bash
cosign verify-attestation --type cyclonedx \
    --certificate-identity-regexp '^https://github.com/langchain-ai/langchainplus/.github/workflows/release_self_hosted_on_version_bump.yaml@refs/heads/(main|.+-stable|langsmith/stable-0\.[1-9][0-9]*)$' \
    --certificate-oidc-issuer https://token.actions.githubusercontent.com \
    docker.io/langchain/smithdb-fips:<tag>
```

0.18.2026120500 이하 이미지는 원래의 서명 ID를 유지합니다.

```bash
cosign verify-attestation --type cyclonedx \
    --certificate-identity-regexp '^https://github\.com/langchain-ai/smithdb/\.github/workflows/promote-self-hosted-release\.yml@refs/heads/main$' \
    --certificate-oidc-issuer https://token.actions.githubusercontent.com \
    docker.io/langchain/smithdb-fips:0.18.2026112100
```

두 명령 모두 각 증명의 검증 결과를 출력하고, 이어서 증명 자체를 JSON으로 출력합니다. 예를 들어 `0.18.2026112100`을 검증하면 다음과 같이 출력됩니다.

```text
Verification for docker.io/langchain/smithdb-fips:0.18.2026112100 --
The following checks were performed on each of these signatures:
  - The cosign claims were validated
  - Existence of the claims in the transparency log was verified offline
  - The code-signing certificate was verified using trusted certificate authority certificates
Certificate subject: https://github.com/langchain-ai/smithdb/.github/workflows/promote-self-hosted-release.yml@refs/heads/main
Certificate issuer URL: https://token.actions.githubusercontent.com
GitHub Workflow Trigger: repository_dispatch
GitHub Workflow SHA: ...
GitHub Workflow Name: Promote Self-Hosted Release
GitHub Workflow Repository: langchain-ai/smithdb
GitHub Workflow Ref: refs/heads/main
```

각 증명은 `predicate`에 CycloneDX 문서가 들어 있는 in-toto 문입니다. 한 플랫폼의 SBOM을 독립된 CycloneDX 파일로 저장하려면, 그 플랫폼의 다이제스트를 확인하고 태그 대신 다이제스트를 검증하세요.

```bash
# List the digest of each platform-specific image
docker manifest inspect docker.io/langchain/smithdb-fips:<tag> \
  | jq -r '.manifests[] | select(.platform.os != "unknown") | "\(.platform.os)/\(.platform.architecture) \(.digest)"'

# Verify one platform's attestation and extract its SBOM
cosign verify-attestation --type cyclonedx \
    --certificate-identity-regexp '^https://github.com/langchain-ai/langchainplus/.github/workflows/release_self_hosted_on_version_bump.yaml@refs/heads/(main|.+-stable|langsmith/stable-0\.[1-9][0-9]*)$' \
    --certificate-oidc-issuer https://token.actions.githubusercontent.com \
    docker.io/langchain/smithdb-fips@<platform-digest> \
  | jq '.payload | @base64d | fromjson | .predicate' > sbom.json
```

`<tag>`를 이미지 태그로, `<platform-digest>`를 첫 번째 명령에서 얻은 `sha256:...` 다이제스트로 바꾸세요. 0.18.2026120500 이하에서는 위에 표시된 원래의 서명 ID를 사용하세요. 그러면 `sbom.json`에 해당 플랫폼의 CycloneDX SBOM이 들어 있습니다.

`openssl-fips-test` 외에도 SmithDB FIPS 이미지에는 `smithdb check-fips` 명령이 있습니다. 이 명령은 활성 암호화 제공자를 출력하며, rustls 제공자가 FIPS 승인을 받았고 AWS-LC가 인증된 모듈 버전에서 FIPS 모드로 실행되는 경우가 아니면 0이 아닌 코드로 종료합니다.

```bash
docker run --rm langchain/smithdb-fips:0.18.2026112100 check-fips
```

예상 출력:

```text
FIPS mode: rustls crypto provider aws-lc-rs on AWS-LC FIPS 3.1.0
```

## 에어갭 배포를 위한 미러링

이미지를 비공개 레지스트리로 미러링할 때도 `-fips` 명명 규칙이 동일하게 적용됩니다. [이미지 미러링 가이드](https://docs.langchain.com/langsmith/self-host-mirroring-images)를 따르고 각 저장소를 해당 `-fips` 버전으로 바꾸세요. FIPS 사용 여부와 관계없이 에어갭 롤아웃은 시작하기 전에 LangChain 계정 담당자와 범위를 정해야 합니다.
