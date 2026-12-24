<!-- 원문: https://docs.docker.com/dhi/explore/test/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Hardened Images를 테스트하는 방식

Docker Hardened Images(DHI)는 안전하고, 최소화되고, 프로덕션에 바로 사용할 수 있도록 설계되었습니다. 신뢰성과 보안을 보장하기 위해 Docker는 포괄적인 테스트 전략을 사용하며, 이는 서명된 증명과 공개 도구를 사용하여 독립적으로 검증할 수 있습니다.

모든 이미지는 표준 준수, 기능, 보안에 대해 테스트됩니다. 이 테스트의 결과는 서명된 증명으로 포함되며, Docker Scout CLI를 사용하여 프로그래밍 방식으로 [검사하고 검증](#view-and-verify-the-test-attestation)할 수 있습니다.

## 테스트 전략 개요

DHI의 테스트 프로세스는 두 가지 주요 영역에 중점을 둡니다.

- 이미지 표준 준수: 각 이미지가 엄격한 크기, 보안, 호환성 표준을
    준수하는지 확인합니다.
- 애플리케이션 기능: 이미지 안의 애플리케이션이 올바르게 작동하는지
    검증합니다.

## 이미지 표준 준수

각 DHI는 다음 표준을 충족하기 위해 엄격한 검사를 거칩니다.

- 최소한의 공격 표면: 이미지는 가능한 한 작게 빌드되며, 불필요한 구성 요소를
    제거하여 잠재적인 취약점을 줄입니다.
- 거의 0에 가까운 알려진 CVE: 알려진 CVE(Common Vulnerabilities and Exposures)가
    없는지 확인하기 위해 Docker Scout 같은 도구로 이미지를 스캔합니다.
- 멀티 아키텍처 지원: 폭넓은 호환성을 보장하기 위해 DHI를 여러 아키텍처
    (`linux/amd64` 및 `linux/arm64`)용으로 빌드합니다.
- Kubernetes 호환성: 이미지가 Kubernetes 클러스터에서 원활하게 실행되는지
    테스트하여 컨테이너 오케스트레이션 환경의 요구 사항을 충족하도록
    합니다.

## 애플리케이션 기능 테스트

Docker는 일반적인 사용 시나리오에서 Docker Hardened Images가 예상대로 동작하는지 테스트합니다. 여기에는 다음을 검증하는 작업이 포함됩니다.

- 컨테이너화된 환경에서 애플리케이션이 성공적으로 시작되고 실행됩니다.
- 런타임 동작이 업스트림에서 기대하는 바와 일치합니다.
- 빌드 변형(`-dev` 이미지 등)이 일반적인 개발 및 빌드 작업을 지원합니다.

목표는 강화되고 최소화된 설계를 유지하면서, 가장 일반적인 사용 사례에서 DHI가 별도 설정 없이 바로 작동하도록 하는 것입니다.

## 자동화된 테스트와 CI/CD 통합

Docker는 지속적 통합/지속적 배포(CI/CD) 파이프라인에 자동화된 테스트를 통합합니다.

- 자동 스캔: 각 이미지 빌드는 취약점 자동 스캔과 규정 준수 검사를
    트리거합니다.
- 재현 가능한 빌드: 빌드 프로세스는 재현 가능하도록 설계되어 서로 다른
    환경에서도 일관성을 보장합니다.
- 지속적인 모니터링: Docker는 새로운 취약점을 지속적으로 모니터링하고
    보안 표준을 유지하기 위해 그에 따라 이미지를 업데이트합니다.

## 테스트 증명

Docker는 각 DHI가 거친 테스트 및 검증 프로세스를 자세히 설명하는 테스트 증명을 제공합니다.

### 테스트 증명 보기 및 검증하기

Docker Scout CLI를 사용하여 이 증명을 보고 검증할 수 있습니다.

1. 테스트 predicate 유형과 함께 `docker scout attest get` 명령을 사용합니다.

    ```console
    $ docker scout attest get \
      --predicate-type https://scout.docker.com/tests/v0.1 \
      --predicate \
      dhi.io/<image>:<tag>
    ```

    !!! note "Note"

        이미지가 기기의 로컬에 있으면 이미지 이름 앞에 `registry://`를 붙여야 합니다. 예를 들어 `dhi.io/python` 대신 `registry://dhi.io/python`을 사용합니다.

    예를 들면 다음과 같습니다.

    ```console
    $ docker scout attest get \
      --predicate-type https://scout.docker.com/tests/v0.1 \
      --predicate \
      dhi.io/python:3.13
    ```

    여기에는 테스트 목록과 그 결과가 들어 있습니다.

    출력 예는 다음과 같습니다.

    ```console
        v SBOM obtained from attestation, 101 packages found
        v Provenance obtained from attestation
        {
          "reportFormat": "CTRF",
          "results": {
            "summary": {
              "failed": 0,
              "passed": 1,
              "skipped": 0,
              "start": 1749216533,
              "stop": 1749216574,
              "tests": 1
            },
            "tests": [
              {
                ...
    ```

2. 테스트 증명 서명을 검증합니다. 증명이 진본이고 Docker가 서명했는지
    확인하려면 다음을 실행합니다.

    ```console
    docker scout attest get \
      --predicate-type https://scout.docker.com/tests/v0.1 \
      --verify \
      dhi.io/<image>:<tag> --platform <platform>
    ```

    출력 예는 다음과 같습니다.

    ```console
     v SBOM obtained from attestation, 101 packages found
     v Provenance obtained from attestation
     v cosign verify registry.scout.docker.com/docker/dhi-python@sha256:70c8299c4d3cb4d5432734773c45ae58d8acc2f2f07803435c65515f662136d5 \
         --key https://registry.scout.docker.com/keyring/dhi/latest.pub --experimental-oci11

       Verification for registry.scout.docker.com/docker/dhi-python@sha256:70c8299c4d3cb4d5432734773c45ae58d8acc2f2f07803435c65515f662136d5 --
       The following checks were performed on each of these signatures:
         - The cosign claims were validated
         - Existence of the claims in the transparency log was verified offline
         - The signatures were verified against the specified public key

     i Signature payload
     ...
    ```

증명이 유효하면 Docker Scout가 서명을 확인하고 일치하는 `cosign verify` 명령을 표시합니다.

SBOM이나 취약점 보고서 같은 다른 증명을 보려면 [이미지 검증하기](../how-to/verify.md)를 참고하세요.
