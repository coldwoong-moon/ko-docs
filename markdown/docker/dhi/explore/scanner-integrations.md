<!-- 원문: https://docs.docker.com/dhi/explore/scanner-integrations/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 스캐너 통합

Docker Hardened Images(DHI)는 다양한 취약점 스캐너와 함께 작동합니다. 이러한 이미지의 실제 보안 태세를 반영하는 정확한 결과를 얻으려면, 스캐너가 DHI 권고 피드를 읽거나 이미지에 포함된 VEX(Vulnerability Exploitability eXchange) 증명을 적용해야 합니다.

## DHI 권고 피드

Docker는 DHI OS 패키지의 취약점 데이터를 [권고 저장소](https://github.com/docker-hardened-images/advisories/tree/main/dhi)에 개방형 [OSV](https://ossf.github.io/osv-schema/) 피드로 게시합니다. 모든 이미지가 이 피드를 사용하는 것은 아닙니다.

이미지가 피드를 사용하는지 확인하려면 [Docker Hardened Images 카탈로그](https://hub.docker.com/hardened-images/catalog)에서 이미지를 찾아 선택한 다음 **Specifications**를 선택합니다. **Dockerfile** 아래의 이미지 정의에서 `os-release` 섹션에 `id: dhi`가 있으면, 해당 이미지는 피드를 사용하며 `/etc/os-release`에서 `ID=dhi`를 보고합니다.

피드를 사용하는 이미지의 경우는 다음과 같습니다.

- 피드를 읽는 스캐너는 OS 패키지 취약점을 보고하기 위해 VEX를 적용할
    필요가 없습니다.
- Docker는 여전히 VEX 문을 게시합니다. 각 취약점에 대한 Docker의 평가를
    확인하려면 이를 적용할 수 있습니다.
- 피드는 Docker Hardened Image에 포함된 OS 패키지만 다룹니다.
    자체 이미지에 추가하는 Alpine 또는 Debian 패키지의 경우, 스캐너는
    업스트림 배포판의 권고를 사용합니다. npm이나 PyPI 같은 생태계의
    패키지의 경우, 스캐너는 생태계 권고를 계속 사용합니다.

## 지원되는 스캐너

DHI 권고 피드를 사용하는 이미지에는 피드를 읽는 스캐너를 사용하세요. 그 밖의 이미지에는 VEX를 지원하는 스캐너를 사용하세요.

### DHI 권고 피드를 읽는 스캐너

DHI 권고 피드를 읽는 스캐너는 다음과 같습니다.

- [Docker Scout](../../scout/index.md)
- [Grype](https://github.com/anchore/grype)
- [Wiz](https://docs.wiz.io/)

!!! note "Note"

    Wiz는 Docker Hardened Image 기본 레이어에서 온 패키지에 대해 피드를 읽습니다. Wiz CLI로 스캔할 때는 Wiz가 어떤 패키지가 여기에 해당하는지 구분할 수 있도록 `--driver=extractWithLayers`를 사용하세요.

### VEX를 지원하는 스캐너

다음 스캐너는 Docker Hardened Images에 포함된 VEX 증명을 읽고 적용할 수 있습니다.

| 스캐너 | VEX 적용 |
|---------|-----------------|
| [Aikido](https://help.aikido.dev/container-image-scanning/standalone-registries/docker-hub-images) | 자동, 구성 불필요 |
| [AWS Inspector](https://docs.aws.amazon.com/inspector/latest/user/supported.html) | 자동, 구성 불필요 |
| [Black Duck](https://documentation.blackduck.com/bundle/bd-hub/page/Reporting/vexReport_global.html) | 자동, 구성 불필요 |
| [Docker Scout](../../scout/index.md) | 자동, 구성 불필요 |
| [Grype](https://github.com/anchore/grype) | 로컬 VEX 파일과 함께 `--vex` 플래그 사용 |
| [Mend.io](https://docs.mend.io/platform/latest/docker-hardened-images) | 자동, 구성 불필요 |
| [Trivy](https://trivy.dev/) | VEX Hub(권장) 또는 로컬 VEX 파일 |
| [Wiz](https://docs.wiz.io/) | 자동, 구성 불필요 |

Docker Scout, Trivy, Grype에 대한 단계별 안내는 [Docker Hardened Images 스캔하기](../how-to/scan.md)를 참고하세요. 다른 스캐너는 해당 스캐너의 문서를 참고하세요.

## 피드나 VEX를 지원하지 않는 스캐너

DHI 권고 피드를 읽지 않는 스캐너는 피드를 사용하는 이미지에 대해 부정확한 결과를 보고할 수 있습니다. 스캐너에 따라 이미지에 해당하지 않는 취약점이 결과에 포함되거나, 해당하는 취약점이 누락될 수 있습니다. 이러한 이미지에는 피드를 읽는 스캐너를 사용하세요.

피드를 사용하지 않는 이미지의 경우, VEX를 지원하지 않는 스캐너는 최종 이미지에 없는 빌드 도구의 문제처럼 Docker Hardened Images에 해당하지 않는 취약점을 보고합니다. 이를 걸러 내려면 이미지의 VEX 문을 검토하고 무시 목록이나 정책 예외 같은 일치하는 제외 항목을 스캐너에 추가하세요. 새 취약점이 발견되면 이러한 제외 항목을 업데이트해야 합니다.

## 다음 단계

[Docker Hardened Images를 스캔](../how-to/scan.md)하는 방법을 알아보세요.
