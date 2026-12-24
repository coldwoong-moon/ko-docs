<!-- 원문: https://docs.docker.com/dhi/how-to/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사용 방법

이 섹션은 Docker Hardened Images(DHI)로 작업하기 위한 실용적인 작업 중심 지침을 제공합니다. DHI를 처음 평가하든 프로덕션 CI/CD 파이프라인에 통합하든, 이 주제들은 발견, 도입, 검증, 거버넌스로 이어지는 도입 여정 전반의 핵심 작업을 다룹니다.

주제는 DHI로 작업하는 일반적인 수명 주기에 따라 구성되어 있지만, 자신의 워크플로에 맞춰 필요한 대로 활용할 수 있습니다.

아래 주제 중 현재 필요에 맞는 것을 살펴보세요.

## 발견

DHI 카탈로그에서 사용 가능한 이미지와 메타데이터를 살펴봅니다.

- [Docker Hardened Images 검색 및 평가하기](search-evaluate.md): DHI 카탈로그에서 이미지 저장소, 변형, 메타데이터를 찾고 비교하는 방법을 알아봅니다.

## 도입

신뢰할 수 있는 이미지를 미러링하고, 필요에 따라 사용자 지정하고, 워크플로에 통합합니다.

- [DHI Select 및 Enterprise 시작하기](select-enterprise.md): DHI Select 및 Enterprise 구독으로 저장소를 미러링하고, 이미지를 사용자 지정하고, 규정 준수 변형에 접근하는 방법을 알아봅니다.
- [Docker Hardened Image 저장소 미러링하기](mirror.md): 이미지를 조직의 네임스페이스로 미러링하고, 선택적으로 다른 비공개 레지스트리에 푸시하는 방법을 알아봅니다.
- [Docker Hardened Image 또는 차트 사용자 지정하기](customize.md): Docker Hardened Images와 차트를 사용자 지정하는 방법을 알아봅니다.
- [강화된 시스템 패키지 사용하기](hardened-packages.md): 이미지에서 Docker의 강화된 시스템 패키지를 사용하는 방법을 알아봅니다.
- [Docker Hardened Image 사용하기](use.md): Dockerfile, CI 파이프라인, 표준 개발 워크플로에서 Docker Hardened Images를 풀하고 실행하고 참조하는 방법을 알아봅니다.
- [Docker Hardened Image 차트 사용하기](helm.md): Docker Hardened Image 차트를 사용하는 방법을 알아봅니다.

## 검증

서명, SBOM, 출처 증명을 확인하고 취약점을 스캔합니다.

- [Docker Hardened Image 또는 차트 검증하기](verify.md): Docker Scout나 cosign을 사용하여 Docker Hardened Images와 차트의 SBOM, 출처 증명, 취약점 데이터 같은 서명된 증명을 검증합니다.
- [Docker Hardened Images 스캔하기](scan.md): Docker Scout, Grype, Trivy를 사용하여 Docker Hardened Images에 알려진 취약점이 있는지 스캔하는 방법을 알아봅니다.
- [Docker Hardened Image의 VEX 쿼리하기](vex-api.md): DHI GraphQL API를 사용하여 다이제스트를 기준으로 Docker Hardened Image의 VEX 문과 억제된 CVE를 대규모로 가져옵니다.

## 거버넌스

보안과 규정 준수를 유지하도록 정책을 적용합니다.

- [이미지에 Docker Hardened Image 정책 적용하기](policies.md): Docker Scout CLI를 사용하여 자체 이미지에 Docker Hardened Image의 보안 및 규정 준수 표준을 적용하는 방법을 알아봅니다.

## 문제 해결

- [문제 해결](troubleshoot.md): 루트가 아닌 사용자로 실행되는 동작, 셸 부재, 포트 접근 등 Docker Hardened Images를 빌드, 실행, 디버깅할 때 흔히 발생하는 문제를 해결합니다.
