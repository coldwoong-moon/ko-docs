<!-- 원문: https://docs.docker.com/dhi/resources/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 리소스 및 피드백

이 페이지에서는 Docker Hardened Images(DHI)에 대한 추가 리소스, 커뮤니티 채널, 피드백을 제공하는 방법의 링크를 제공합니다.

제품 정보와 기능 비교는 [Docker Hardened Images 제품 페이지](https://www.docker.com/products/hardened-images/)를 참고하세요.

## 가이드

컨테이너 이미지 보안에 대한 튜토리얼은 [소프트웨어 공급망 보호하기](https://docs.docker.com/learn/paths/secure-your-software-supply-chain/) 학습 경로를 따라가세요.

## Docker Hub

Docker Hardened Images는 Docker Hub에서 이용할 수 있습니다.

- [Docker Hardened Images 카탈로그](https://dhi.io): 공식 카탈로그에서 Docker Hardened Images를 둘러보고 풀합니다.
- [Docker Hub MCP Server](https://hub.docker.com/mcp/server/dockerhub/overview): 조직에서 사용할 수 있는 Docker Hardened Images(DHI)를 나열하는 MCP 서버

## GitHub 저장소 및 리소스

Docker Hardened Images 저장소는 [docker-hardened-images](https://github.com/docker-hardened-images) GitHub 조직에서 이용할 수 있습니다.

- [Catalog](https://github.com/docker-hardened-images/catalog): DHI 정의 파일과 카탈로그 메타데이터
- [Advisories](https://github.com/docker-hardened-images/advisories): DHI와 함께 배포되는 OSS 패키지의 CVE 권고(OSV)와 VEX 문

    - [스캐너 공급업체 통합 가이드](https://github.com/docker-hardened-images/advisories/tree/main/integration): DHI OSV 및 VEX 지원을 통합하는 스캐너 공급업체를 위한 참고 자료

- [Keyring](https://github.com/docker-hardened-images/keyring): 공개 서명 키와 검증 도구
- [Log](https://github.com/docker-hardened-images/log): Docker Hardened Images의 참조(태그 > 다이제스트) 로그
- [Policies](https://github.com/docker-hardened-images/policies): DHI 보안 및 규정 준수 기준을 강제하는 데 사용하는 Docker Scout 정책의 Rego 소스
- [dhictl](https://github.com/docker-hardened-images/dhictl): Docker Hardened Images를 관리하고 상호 작용하는 명령줄 인터페이스
- [Terraform Provider](https://github.com/docker-hardened-images/terraform-provider-dhi): DHI 리소스를 관리하는 Terraform 프로바이더([Terraform Registry](https://registry.terraform.io/providers/docker-hardened-images/dhi/latest/docs))

## 추가 자료

- [무료 평가판 시작하기](https://hub.docker.com/hardened-images/start-free-trial): FIPS/STIG 변형, 사용자 지정, SLA 기반 지원 등 DHI Select 및 Enterprise 기능을 살펴봅니다.
- [지원 서비스 수준 계약](https://www.docker.com/static/support-service-level-agreement-for-dhi.pdf): DHI Select 및 Enterprise 구독의 SLA 약정을 검토합니다.
- [데모 요청하기](https://www.docker.com/products/hardened-images/#getstarted): 맞춤형 데모와 DHI Select 및 Enterprise 구독에 대한 정보를 받습니다.
- [이미지 요청하기](https://github.com/docker-hardened-images/catalog/issues): 특정 Docker Hardened Image를 요청합니다.
- [Debian 패키지 인덱스](https://dhi.io/deb/debian/main/index.html): Docker 공개 저장소에서 강화된 Debian 패키지를 둘러봅니다.
- [Alpine 패키지 인덱스](https://dhi.io/apk/alpine/v3.24/main/index.html): Docker 공개 저장소에서 강화된 Alpine 패키지를 둘러봅니다.
- <a href="https://www.docker.com/pricing/contact-sales/" id="dkr_docs_cs_dhi_resources" class="link" rel="noopener">영업팀에 문의</a>: 엔터프라이즈 관련 문의는 Docker 영업팀에 연락하세요.
- [Docker 지원](https://www.docker.com/support/): DHI Select 및 Enterprise 고객을 위한 지원 리소스를 이용합니다.

## 피드백 및 커뮤니티

[GitHub Discussions 게시판](https://github.com/orgs/docker-hardened-images/discussions)에서 일반적인 질문, 모범 사례, 보안 팁, 커뮤니티 공지에 대해 DHI 팀과 소통하세요.

버그를 신고하거나, 기능을 요청하거나, 문서 개선을 제안하려면 카탈로그 저장소에 [이슈를 등록하세요](https://github.com/docker-hardened-images/catalog/issues).

## 보안 취약점 공개

조율된 공개와 해결이 이루어지기 전에는 취약점의 세부 정보를 게시하지 마세요. 보안 취약점을 발견하면 Docker의 [보안 취약점 공개 정책](https://www.docker.com/trust/vulnerability-disclosure-policy/)에 따라 책임감 있게 신고하세요.
