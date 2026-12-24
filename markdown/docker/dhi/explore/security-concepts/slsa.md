<!-- 원문: https://docs.docker.com/dhi/explore/security-concepts/slsa/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 소프트웨어 아티팩트 공급망 수준(SLSA)

## SLSA란 무엇인가요?

SLSA(Supply-chain Levels for Software Artifacts)는 소프트웨어 공급망의 무결성과 보안을 강화하도록 설계된 보안 프레임워크입니다. Google이 개발하고 Open Source Security Foundation(OpenSSF)이 유지 관리하는 SLSA는 소프트웨어 프로젝트에서 변조를 방지하고, 무결성을 개선하고, 패키지와 인프라를 보호하기 위한 지침과 모범 사례를 제공합니다.

SLSA는 빌드 출처 증명, 소스 무결성, 빌드 환경 보안 같은 영역에 중점을 두고, 보안 엄격성이 점차 높아지는 [네 가지 빌드 수준(0~3)](https://slsa.dev/spec/latest/build-track-basics)을 정의합니다. 각 수준은 이전 수준을 기반으로 하여, 더 높은 수준의 소프트웨어 공급망 보안을 달성하기 위한 체계적인 접근 방식을 제공합니다.

## SLSA는 왜 중요한가요?

소프트웨어 공급망이 점점 복잡해지고 서로 연결됨에 따라 SLSA는 현대 소프트웨어 개발에 매우 중요합니다. SolarWinds 침해 사고 같은 공급망 공격은 소프트웨어 개발 프로세스의 취약점을 부각했습니다. SLSA를 구현하면 조직은 다음을 할 수 있습니다.

- 아티팩트 무결성 보장: 소프트웨어 아티팩트가 빌드 및 배포 프로세스 중에
    변조되지 않았는지 검증합니다.

- 빌드 출처 증명 강화: 소프트웨어 아티팩트가 언제 어떻게 생성되었는지에 대한
    검증 가능한 기록을 유지하여 투명성과 책임성을 제공합니다.

- 빌드 환경 보호: 무단 접근과 수정으로부터 빌드 시스템을 보호하는 제어를
    구현합니다.

- 공급망 위험 완화: 소프트웨어 공급망에 취약점이나 악성 코드가 유입될 위험을
    줄입니다.

## SLSA Build Level 3이란 무엇인가요?

강화된 빌드(Hardened Builds)인 SLSA Build Level 3은 SLSA 프레임워크의 단계적인 네 가지 수준 중 가장 높은 수준입니다. 소프트웨어 아티팩트가 안전하고 추적 가능하게 빌드되도록 보장하기 위한 엄격한 요구 사항을 도입합니다. Level 3을 충족하려면 빌드가 다음과 같아야 합니다.

- 수동 변조를 방지하기 위해 완전히 자동화되고 스크립트로 작성되어야 합니다.
- 소스와 빌더 인증을 강제하는 신뢰할 수 있는 빌드 서비스를 사용해야 합니다.
- 아티팩트가 어떻게 빌드되었는지 설명하는, 서명되고 변조가 방지된 출처 증명 기록을 생성해야 합니다.
- 빌드 환경, 소스 저장소, 빌드 단계에 대한 메타데이터를 기록해야 합니다.

이 수준은 통제되고 감사 가능한 환경에서 예상된 소스로부터 소프트웨어가 빌드되었음을 강력하게 보장하며, 이는 공급망 공격의 위험을 크게 줄입니다.

## Docker Hardened Images와 SLSA

Docker Hardened Images(DHI)는 현대적인 프로덕션 환경을 위해 특별히 빌드된, 기본적으로 안전한 컨테이너 이미지입니다. 각 DHI는 암호화 방식으로 서명되고 [SLSA Build Level 3 표준](https://slsa.dev/spec/latest/build-track-basics#build-l3)을 준수하여 검증 가능한 빌드 출처 증명과 무결성을 보장합니다.

SLSA를 준수하는 DHI를 개발 및 배포 프로세스에 통합하면 다음과 같은 이점을 얻을 수 있습니다.

- 더 높은 보안 수준 달성: 엄격한 보안 표준을 충족하는 이미지를 활용하여
    취약점과 공격의 위험을 줄입니다.

- 규정 준수 간소화: 서명된 소프트웨어 자재 명세서(SBOM)와 취약점 예외(VEX) 문
    같은 기본 제공 기능을 활용하여 FedRAMP 같은 규정의 준수를
    용이하게 합니다.

- 투명성 향상: 각 이미지의 구성 요소와 빌드 프로세스에 대한 자세한 정보에
    접근하여 투명성과 신뢰를 높입니다.

- 감사 간소화: 검증 가능한 빌드 기록과 서명을 활용하여 보안 감사와 평가를
    간소화합니다.

## Docker Hardened Images의 SLSA 출처 증명 가져오기 및 검증하기

각 Docker Hardened Image(DHI)는 암호화 방식으로 서명되며 증명을 포함합니다. 이러한 증명은 검증 가능한 빌드 출처 증명을 제공하고 SLSA Build Level 3 표준을 준수함을 입증합니다.

DHI의 SLSA 출처 증명을 가져와 검증하려면 Docker Scout를 사용할 수 있습니다.

```console
$ docker scout attest get dhi.io/<image>:<tag> \
  --predicate-type https://slsa.dev/provenance/v0.2 \
  --verify
```

예를 들면 다음과 같습니다.

```console
$ docker scout attest get dhi.io/node:20.19-debian12 \
  --predicate-type https://slsa.dev/provenance/v0.2 \
  --verify
```

## 자료

SLSA 정의와 Docker Build에 대한 자세한 내용은 [SLSA 정의](../../../build/metadata/attestations/slsa-definitions.md)를 참고하세요.
