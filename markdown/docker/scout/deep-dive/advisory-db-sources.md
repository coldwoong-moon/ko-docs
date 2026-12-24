<!-- 원문: https://docs.docker.com/scout/deep-dive/advisory-db-sources/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 권고 데이터베이스 출처와 매칭 서비스

신뢰할 수 있는 정보 출처는 Docker Scout가 소프트웨어 아티팩트에 대해 관련성 있고 정확한 평가를 제공하는 데 핵심입니다. 업계의 출처와 방법론이 다양하기 때문에 취약점 평가 결과에 차이가 생길 수 있고 실제로도 생깁니다. 이 페이지에서는 Docker Scout 권고 데이터베이스와 CVE를 패키지에 매칭하는 방식이 이러한 차이를 어떻게 다루는지 설명합니다.

## 권고 데이터베이스 출처

Docker Scout는 여러 출처의 취약점 데이터를 집계합니다. 데이터는 지속적으로 업데이트되므로 사용 가능한 최신 정보를 바탕으로 보안 태세가 실시간으로 표시됩니다.

Docker Scout는 다음 패키지 저장소와 보안 트래커를 사용합니다.

- [AlmaLinux Security Advisory](https://errata.almalinux.org/)
- [Alpine secdb](https://secdb.alpinelinux.org/)
- [Amazon Linux Security Center](https://alas.aws.amazon.com/)
- [Bitnami Vulnerability Database](https://github.com/bitnami/vulndb)
- [CISA Known Exploited Vulnerability Catalog](https://www.cisa.gov/known-exploited-vulnerabilities-catalog)
- [CISA Vulnrichment](https://github.com/cisagov/vulnrichment)
- [Chainguard Security Feed](https://packages.cgr.dev/chainguard/osv/all.json)
- [Debian Security Bug Tracker](https://security-tracker.debian.org/tracker/)
- [Exploit Prediction Scoring System (EPSS)](https://api.first.org/epss/)
- [GitHub Advisory Database](https://github.com/advisories/)
- [GitLab Advisory Database](https://gitlab.com/gitlab-org/advisories-community/)
- [Golang VulnDB](https://github.com/golang/vulndb)
- [National Vulnerability Database](https://nvd.nist.gov/)
- [Oracle Linux Security](https://linux.oracle.com/security/)
- [Photon OS 3.0 Security Advisories](https://github.com/vmware/photon/wiki/Security-Updates-3)
- [Python Packaging Advisory Database](https://github.com/pypa/advisory-database)
- [RedHat Security Data](https://www.redhat.com/security/data/metrics/)
- [Rocky Linux Security Advisory](https://errata.rockylinux.org/)
- [RustSec Advisory Database](https://github.com/rustsec/advisory-db)
- [SUSE Security CVRF](http://ftp.suse.com/pub/projects/security/cvrf/)
- [Ubuntu CVE Tracker](https://people.canonical.com/~ubuntu-security/cve/)
- [Wolfi Security Feed](https://packages.wolfi.dev/os/security.json)
- [inTheWild, 커뮤니티가 주도하는 취약점 악용 공개 데이터베이스](https://github.com/gmatuz/inthewilddb)

Docker 조직에 Docker Scout를 활성화하면 Docker Scout 플랫폼에 새 데이터베이스 인스턴스가 프로비저닝됩니다. 이 데이터베이스에는 이미지의 소프트웨어 자재 명세서(SBOM)와 기타 메타데이터가 저장됩니다. 보안 권고에 취약점에 대한 새 정보가 나오면, SBOM을 CVE 정보와 상호 참조하여 어떤 영향을 받는지 감지합니다.

이미지 분석의 작동 방식에 대한 자세한 내용은 [이미지 분석 페이지](../explore/analysis.md)를 참고하세요.

## 심각도와 점수의 우선순위

Docker Scout는 CVE의 심각도와 점수를 결정할 때 두 가지 주요 원칙을 사용합니다.

- 출처 우선순위
- CVSS 버전 선호도

출처 우선순위의 경우 Docker Scout는 다음 순서를 따릅니다.

1. 공급업체 권고: Scout는 항상 패키지 및 버전과 일치하는 출처의 심각도와 점수 데이터를 사용합니다. 예를 들어 Debian 패키지에는 Debian 데이터를 사용합니다.

2. NIST 점수 데이터: 공급업체가 CVE의 점수 데이터를 제공하지 않으면 Scout는 대신 NIST 점수 데이터를 사용합니다.

CVSS 버전 선호도의 경우, Scout는 출처를 선택한 후 v4와 v3을 모두 사용할 수 있으면 CVSS v4를 우선합니다. v4가 더 현대적이고 정밀한 점수 모델이기 때문입니다.

## 취약점 매칭

기존 도구는 흔히 광범위한 [CPE(Common Product Enumeration)](https://en.wikipedia.org/wiki/Common_Platform_Enumeration) 매칭에 의존하며, 이로 인해 오탐이 많이 발생할 수 있습니다.

Docker Scout는 [패키지 URL(PURL)](https://github.com/package-url/purl-spec)을 사용하여 패키지를 CVE와 매칭하므로 취약점을 더 정밀하게 식별합니다. PURL은 실제로 영향을 받는 패키지에만 초점을 맞춰 오탐 가능성을 크게 줄입니다.

## 지원되는 패키지 생태계

Docker Scout는 다음 패키지 생태계를 지원합니다.

- .NET
- GitHub 패키지
- Go
- Java
- JavaScript
- PHP
- Python
- RPM
- Ruby
- `alpm` (Arch Linux)
- `apk` (Alpine Linux)
- `deb` (Debian Linux 및 파생 배포판)
