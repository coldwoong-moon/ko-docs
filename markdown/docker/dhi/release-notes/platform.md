<!-- 원문: https://docs.docker.com/dhi/release-notes/platform/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Hardened Images 릴리스 노트

이 페이지에서는 Docker Hardened Images(DHI) 플랫폼의 새 기능, 개선 사항, 변경 사항을 설명합니다. 릴리스 노트는 분기별로 모아 정리하며 주목할 만한 제품 변경 사항만 포함합니다.

## Q4 2026

2026년 4분기에 릴리스된 새 기능과 개선 사항입니다.

- AWS의 Docker Hardened Images: Docker Hardened Images를 [Amazon ECR Public Gallery](https://gallery.ecr.aws/docker)에서 프리미엄 콘텐츠로 사용할 수 있습니다. AWS 계정으로 이미지를 구매하고 Amazon ECR에서 직접 풀할 수 있습니다. Helm 차트, ELS 이미지, Docker Hub의 사용자 지정은 Amazon ECR에서 사용할 수 없습니다.
- DHI 권고 피드: Docker가 DHI OS 패키지의 취약점 데이터를 OSV 피드로 게시합니다. Docker는 이미지를 단계적으로 피드로 옮기며, 피드를 사용하는 이미지는 `/etc/os-release`에서 `ID=dhi`를 보고합니다. Docker Scout와 Grype처럼 피드를 읽는 스캐너는 OS 패키지 취약점을 보고할 때 VEX를 적용할 필요가 없습니다. `ID=dhi`를 보고하지 않는 이미지는 계속 VEX를 사용합니다. 자세한 내용은 [DHI 권고 피드](../explore/scanner-integrations.md#dhi-advisory-feed)를 참고하세요.
- EU 데이터 상주(얼리 액세스): Docker가 DHI 구독을 EU 리전에 프로비저닝할 수 있습니다. 구독이 EU 리전에 있으면 Docker는 미러링한 이미지와 사용자 지정한 이미지를 EU에 저장합니다. 자세한 내용은 [EU 데이터 상주](../explore/eu-region.md)를 참고하세요.

## Q3 2026

2026년 3분기에 릴리스된 새 기능과 개선 사항입니다.

- DHI MCP 서버: 이제 `https://dhi.io/mcp`의 원격 MCP 서버로 DHI 카탈로그에 접근할 수 있습니다. MCP를 지원하는 AI 어시스턴트를 연결하여 일상적인 언어로 저장소를 검색하고, 이미지 메타데이터를 살펴보고, SBOM을 가져오고, CVE를 확인하고, 미러를 관리할 수 있습니다. 자세한 내용은 [DHI MCP 서버 사용하기](../tools/mcp.md)를 참고하세요.
- DHI API: 이제 DHI GraphQL API에서 다이제스트로 Docker Hardened Image의 VEX 문과 억제된 CVE를 조회할 수 있습니다. 자세한 내용은 [DHI API 사용하기](../tools/api.md)를 참고하세요.
- DHI 웹훅 페이로드: 이제 미러링한 Docker Hardened Image 저장소의 웹훅에 빌드 사이의 취약점 수정, 패키지 변경, 구성 변경을 설명하는 `dhi_metadata` 객체가 포함됩니다. 자세한 내용은 [웹훅으로 동기화 자동화하기](../how-to/mirror.md#automate-syncing-with-webhooks)를 참고하세요.

## Q2 2026

2026년 2분기에 릴리스된 새 기능과 개선 사항입니다.

- Debian Hardened System Packages: Debian HSP 저장소에 인증하는 새 CLI 워크플로를 포함하여 Debian 기반 Docker Hardened System Packages(HSP) 지원을 추가했습니다.
- Mend.io 스캐너 통합: 이제 Mend.io가 DHI VEX 데이터를 사용하는 스캐너로 지원됩니다.
- Black Duck 스캐너 통합: 이제 Black Duck이 DHI VEX 데이터를 사용하는 스캐너로 지원됩니다.
- DHI Select 셀프서비스 구매: 이제 Docker 웹사이트에서 DHI Select를 직접 구매할 수 있습니다.
- 일괄 사용자 지정: Docker Hub UI와 CLI에서 한 번의 작업으로 여러 이미지에 사용자 지정을 적용합니다.
- Terraform 프로바이더: 공식 Terraform 프로바이더로 사용자 지정과 미러를 포함한 DHI 리소스를 관리합니다.

## Q1 2026

2026년 1분기에 릴리스된 새 기능과 개선 사항입니다.

- Docker Hardened System Packages(HSP): 자체 기본 이미지에 사용할 수 있도록 개별적으로 강화된 패키지를 제공하는 새 제품 Docker Hardened System Packages를 발표했습니다. 자세한 내용은 [발표 블로그 글](https://www.docker.com/blog/announcing-docker-hardened-system-packages/)을 참고하세요.
- Wiz 스캐너 통합: 이제 Wiz가 DHI VEX 데이터를 사용하는 스캐너로 지원됩니다.

## Q4 2025

2025년 4분기에 릴리스된 새 기능과 개선 사항입니다.

- Docker Hardened Images Community(무료): 이제 모든 개발자가 Community 구독 등급으로 Docker Hardened Images를 사용할 수 있습니다. 구독 등급은 이제 Community, Select, Enterprise입니다. 자세한 내용은 [발표 블로그 글](https://www.docker.com/blog/docker-hardened-images-for-every-developer/)을 참고하세요.
- SRLabs의 독립 보안 검증: SRLabs가 Docker Hardened Images에 대한 독립 보안 검증 결과를 발표했습니다. [검증 발표](https://www.docker.com/blog/docker-hardened-images-security-independently-validated-by-srlabs/)를 참고하세요.
- DHI에 대한 Docker Scout 점수: 이제 Docker Scout 이미지 점수에 DHI가 제공하는 보안 개선이 반영됩니다.
- Trivy VEX 저장소: DHI의 VEX 데이터를 Trivy 호환 OCI VEX 저장소에 게시하여 Trivy와 다른 스캐너가 더 쉽게 사용할 수 있습니다.
- Docker Scout DHI 정책: 이미지가 Docker Hardened Images를 사용하는지 평가하는 새 Docker Scout 정책입니다.
- 강화된 Helm 차트(베타): Docker Hardened Helm Charts의 베타 릴리스입니다. 자세한 내용은 [발표 블로그 글](https://www.docker.com/blog/docker-hardened-images-helm-charts-beta/)을 참고하세요.
- 미러링 UX: 새로워진 UI와 더 명확한 흐름으로 Docker Hub의 미러링 경험을 업데이트했습니다.

## Q3 2025

2025년 3분기에 릴리스된 새 기능과 개선 사항입니다.

- 다음 단계로의 발전 릴리스: 사용자 지정, FedRAMP 지원 이미지, AI Migration Agent, 더 깊은 스캐너 통합을 도입한 주요 릴리스입니다. [발표 블로그 글](https://www.docker.com/blog/the-next-evolution-of-docker-hardened-images/)과 [FedRAMP 규정 준수 블로그 글](https://www.docker.com/blog/fedramp-compliance-with-hardened-images/)을 참고하세요.
- DHI 사용자 지정: Docker Hub UI에서 직접 DHI 이미지를 사용자 지정합니다. 강화된 기본 이미지 위에 패키지, 파일, 구성을 추가하는 옵션이 있습니다.
- AI Migration Agent: 기존 Dockerfile이 Docker Hardened Images를 사용하도록 변환하는 것을 돕는 AI 지원 Dockerfile 마이그레이션입니다.
- CIS 규정 준수 증명: 이제 DHI 이미지에 CIS 벤치마크 규정 준수 증명이 포함됩니다.
- STIG 변형: 미국 국방부 규정 준수 사용 사례를 위한 STIG 강화 이미지 변형입니다.

## Q2 2025

2025년 2분기에 릴리스된 새 기능과 개선 사항입니다.

- Docker Hardened Images 출시: Docker가 직접 유지 관리하는 안전하고 최소화된 프로덕션용 컨테이너 이미지의 새 제품군인 Docker Hardened Images를 발표했습니다. 자세한 내용은 [출시 블로그 글](https://www.docker.com/blog/introducing-docker-hardened-images/)을 참고하세요.
- FIPS 변형: Docker Hardened Images의 FIPS 검증 이미지 변형입니다.
