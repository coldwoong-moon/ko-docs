<!-- 원문: https://docs.docker.com/dhi/explore/security-concepts/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 보안 개념

Docker Hardened Images(DHI)는 안전한 소프트웨어 공급망 관행을 토대로 빌드됩니다. 이 섹션에서는 서명된 증명과 변경 불가능한 다이제스트부터 SLSA와 VEX 같은 표준에 이르기까지, 그 토대가 되는 핵심 개념을 설명합니다.

Docker Hardened Images가 규정 준수, 투명성, 보안을 어떻게 지원하는지 이해하려면 여기서 시작하세요.

## 보안 메타데이터와 증명

- [증명](attestations.md): SBOM, VEX, 빌드 출처 증명, 스캔 결과 등 각 Docker Hardened Image에 포함된 서명된 증명 전체를 살펴봅니다.
- [소프트웨어 자재 명세서(SBOM)](sbom.md): SBOM이 무엇이고 왜 중요한지, Docker Hardened Images가 투명성과 규정 준수를 지원하기 위해 서명된 SBOM을 어떻게 포함하는지 알아봅니다.
- [SLSA(Supply-chain Levels for Software Artifacts)](slsa.md): Docker Hardened Images가 SLSA Build Level 3을 어떻게 준수하는지, 안전하고 변조를 방지하는 빌드를 위해 출처 증명을 어떻게 검증하는지 알아봅니다.
- [이미지 출처 증명](provenance.md): 빌드 출처 증명 메타데이터가 Docker Hardened Images의 출처를 추적하고 SLSA 준수를 지원하는 데 어떻게 도움이 되는지 알아봅니다.

## 규정 준수 표준

- [FIPS](fips.md): Docker Hardened Images가 검증된 암호화 모듈을 사용하고 규정 준수 감사를 위한 서명된 증명을 제공하여 FIPS 140을 어떻게 지원하는지 알아봅니다.
- [STIG](stig.md): Docker Hardened Images가 정부 및 엔터프라이즈 규정 준수 요구 사항을 위해 검증 가능한 보안 스캔 증명을 갖춘 STIG 대응 컨테이너 이미지를 어떻게 제공하는지 알아봅니다.
- [CIS 벤치마크](cis.md): Docker Hardened Images가 안전한 컨테이너 구성과 배포를 위한 CIS(Center for Internet Security) Docker 벤치마크 요구 사항을 충족하는 데 어떻게 도움이 되는지 알아봅니다.

## 취약점 및 위험 관리

- [CVE(Common Vulnerabilities and Exposures)](cves.md): CVE가 무엇인지, Docker Hardened Images가 노출을 어떻게 줄이는지, 널리 쓰이는 도구로 이미지의 취약점을 어떻게 스캔하는지 이해합니다.
- [VEX(Vulnerability Exploitability eXchange)](vex.md): VEX가 Docker Hardened Images의 어떤 취약점이 실제로 악용 가능한지 식별하여 실제 위험의 우선순위를 정하는 데 어떻게 도움이 되는지 알아봅니다.
- [소프트웨어 공급망 보안](sscs.md): Docker Hardened Images가 서명된 메타데이터, 출처 증명, 최소한의 공격 표면으로 소프트웨어 공급망의 모든 단계를 보호하는 데 어떻게 도움이 되는지 알아봅니다.
- [안전한 소프트웨어 개발 수명 주기(SSDLC)](ssdlc.md): Docker Hardened Images가 스캔, 서명, 디버깅 도구와 통합되어 안전한 SDLC를 어떻게 지원하는지 확인합니다.

## 이미지 구조와 동작

- [Distroless 이미지](distroless.md): Docker Hardened Images가 distroless 변형을 사용하여 공격 표면을 최소화하고 불필요한 구성 요소를 제거하는 방법을 알아봅니다.
- [Docker Hardened Images의 glibc 및 musl 지원](glibc-musl.md): DHI의 glibc 변형과 musl 변형을 비교하여 애플리케이션의 호환성, 크기, 성능 요구에 맞는 기본 이미지를 선택합니다.
- [이미지 불변성](immutability.md): 이미지 다이제스트, 읽기 전용 컨테이너, 서명된 메타데이터가 어떻게 Docker Hardened Images의 변조를 방지하고 불변성을 보장하는지 이해합니다.
- [이미지 강화](hardening.md): Docker Hardened Images가 최소한의 구성 요소, 루트가 아닌 사용자로 실행, 기본적으로 안전한 구성을 통해 보안을 고려하여 어떻게 설계되었는지 알아봅니다.

## 검증과 추적성

- [다이제스트](digests.md): 변경 불가능한 이미지 다이제스트를 사용하여 일관성을 보장하고, 실행 중인 Docker Hardened Image가 정확히 무엇인지 검증하는 방법을 알아봅니다.
- [코드 서명](signatures.md): 진위성, 무결성, 안전한 출처를 검증하기 위해 Cosign을 사용하여 Docker Hardened Images에 암호화 방식으로 서명하는 방식을 이해합니다.
