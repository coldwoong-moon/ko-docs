<!-- 원문: https://docs.docker.com/dhi/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Hardened Images

Docker Hardened Images(DHI)는 Docker가 유지 관리하는, 최소화되고 안전하며 프로덕션에 바로 사용할 수 있는 컨테이너 이미지, Helm 차트, 시스템 패키지를 제공합니다. 취약점을 줄이고 규정 준수를 간소화하도록 설계된 DHI는 도구를 거의 또는 전혀 바꾸지 않고도 기존 Docker 기반 워크플로에 쉽게 통합됩니다.

DHI는 다음 세 가지 구독으로 제공됩니다.

| 기능 | Community | Select | Enterprise |
|---|---|---|---|
| 강화된 최소 이미지 | ✅ | ✅ | ✅ |
| 거의 0에 가까운 CVE | ✅ | ✅ | ✅ |
| 검증 가능한 SBOM 및 SLSA Build L3 출처 증명 | ✅ | ✅ | ✅ |
| 숨김 없는 완전한 CVE 가시성 | ✅ | ✅ | ✅ |
| 워크플로 변경 없이 바로 교체하여 도입 | ✅ | ✅ | ✅ |
| Apache 2.0 라이선스의 오픈 소스 이미지 전체 카탈로그 | ✅ | ✅ | ✅ |
| Docker Hardened System Packages로 빌드 | ✅ | ✅ | ✅ |
| Docker가 출시하는 패치에 업스트림 주기 적용 | ✅ | ✅ | ✅ |
| FIPS/STIG 변형 | ❌ | ✅ | ✅ |
| SLA로 보장되는 지속적 패치로 7일 이내에 critical CVE 수정 | ❌ | ✅ | ✅ |
| 사용자 지정 | ❌ | ✅ 최대 5개 | ✅ 무제한 |
| Hardened System Packages 저장소 접근 | ❌ | ❌ | ✅ |
| 전체 카탈로그 접근 가능 | ❌ | ❌ | ✅ |
| Extended Lifecycle Support 추가 기능 이용 가능 | ❌ | ❌ | ✅ 강화된 업데이트 5년 추가 |

가격과 자세한 내용은 [Docker Hardened Images 구독 비교](https://www.docker.com/products/hardened-images/#compare)를 참고하세요.

## Community 기능

DHI의 핵심 기능은 Apache 2.0에 따라 무료로 사용하고, 공유하고, 이를 기반으로 빌드할 수 있습니다.

- [거의 0에 가까운 CVE](explore/security-concepts/cves.md): 알려진 취약점을 최소로
    유지하기 위해 지속적으로 스캔하고 패치합니다.
- [Distroless 변형](explore/security-concepts/distroless.md): 불필요한 구성 요소를
    제거하여 공격 표면을 최대 95%까지 줄입니다.
- 루트가 아닌 사용자로 실행: 컨테이너가 기본적으로 루트가 아닌 사용자로 실행됩니다.
- [강화된 시스템 패키지](how-to/hardened-packages.md): 소스에서 빌드하고
    암호화 방식으로 서명하며 Docker가 검증한 시스템 패키지입니다.
- 모든 이미지에 [SLSA Build Level 3 출처 증명](explore/security-concepts/slsa.md), [서명된
    SBOM](explore/security-concepts/sbom.md), [VEX 문](explore/security-concepts/vex.md),
    [암호화 서명](explore/security-concepts/signatures.md) 포함
- [glibc 및 musl 변형](explore/security-concepts/glibc-musl.md)으로 Alpine과 Debian을
    기반으로 빌드하며, 개발(dev) 및 런타임 이미지 변형을 제공합니다.
- 도구를 바꿀 필요 없이 기존 Docker 워크플로, CI/CD 파이프라인, 도구와 함께
    작동합니다.
- [Helm 차트](how-to/helm.md): 업스트림 소스에서 빌드하고, DHI와의 호환성을
    테스트했으며, DHI 카탈로그에서 OCI 아티팩트로 제공하는 Docker 제공 차트입니다.
    SLSA Level 3 출처 증명, SBOM, 암호화 서명이 포함됩니다.

## Select 및 Enterprise 기능

엄격한 보안 또는 규정 준수 요구 사항이 있는 조직을 위한 기능은 다음과 같습니다.

- 심각도가 critical 및 high인 CVE 조치에 대한
    [7일 SLA](https://www.docker.com/static/support-service-level-agreement-for-dhi.pdf)
- [FIPS 지원](explore/security-concepts/fips.md) 및
    [STIG 대응](explore/security-concepts/stig.md) 규정 준수 변형
- [사용자 지정](how-to/customize.md): 패키지, 도구, 인증서, 구성을
    추가합니다(Select는 최대 5개, Enterprise는 무제한).
- [Enterprise 패키지 저장소](how-to/hardened-packages.md) 접근 및
    전체 카탈로그 접근(Enterprise)
- Extended Lifecycle Support: EOL 이후 보안 패치, 업데이트된 SBOM,
    출처 증명, 서명(Enterprise 추가 기능)

## 문서 둘러보기

아래 섹션을 살펴보며 Docker Hardened Images를 시작하고, 워크플로에 통합하고, 무엇이 이 이미지를 안전하고 엔터프라이즈에 적합하게 만드는지 알아보세요.

- [빠른 시작](get-started.md): 단계별 가이드를 따라 Docker Hardened Image를 살펴보고 실행합니다.
- [살펴보기](explore/index.md): Docker Hardened Images가 무엇인지, 어떻게 빌드되는지, 일반적인 기본 이미지와 무엇이 다른지 알아봅니다.
- [방법 안내](how-to/index.md): Docker Hardened Images를 사용, 검증, 스캔하고 Docker Hardened Images로 마이그레이션하는 단계별 가이드입니다.
- [보안 개념](explore/security-concepts/index.md): Docker Hardened Images를 프로덕션에 적합하게 만드는 안전한 공급망 원칙을 이해합니다.
- [도구](tools/index.md): Docker Hub, CLI, MCP 서버, Terraform을 사용하여 Docker Hardened Images를 찾아보고 관리합니다.
- [리소스 및 피드백](resources.md): 가이드, GitHub 저장소, 커뮤니티 채널, 피드백을 제공하는 방법입니다.
- [릴리스 노트](https://docs.docker.com/dhi/release-notes/platform/): Docker Hardened Images의 새 기능, 개선 사항, 변경 사항입니다.
- [CLI 레퍼런스](../reference/cli/docker/dhi/index.md): Docker Hardened Images를 찾아보고, 미러링하고, 사용자 지정하는 명령과 옵션을 찾아봅니다.
