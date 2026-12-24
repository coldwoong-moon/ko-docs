<!-- 원문: https://docs.docker.com/dhi/explore/security-concepts/sbom/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 소프트웨어 자재 명세서(SBOM)

## SBOM이란 무엇인가요?

SBOM(Software Bill of Materials)은 소프트웨어 애플리케이션을 빌드하는 데 사용된 모든 구성 요소, 라이브러리, 의존성을 나열하는 상세한 목록입니다. 각 구성 요소의 버전, 출처, 다른 구성 요소와의 관계를 문서화하여 소프트웨어 공급망에 투명성을 제공합니다. 모든 재료와 재료가 어떻게 어우러지는지를 자세히 설명하는 소프트웨어의 "레시피"라고 생각하면 됩니다.

소프트웨어 아티팩트를 설명하기 위해 SBOM에 포함되는 메타데이터에는 다음이 포함될 수 있습니다.

- 아티팩트 이름
- 버전
- 라이선스 유형
- 작성자
- 고유한 패키지 식별자

## SBOM은 왜 중요한가요?

오늘날의 소프트웨어 환경에서 애플리케이션은 오픈 소스 라이브러리, 서드파티 서비스, 독점 코드 등 다양한 출처의 수많은 구성 요소로 이루어지는 경우가 많습니다. 이러한 복잡성은 잠재적인 취약점에 대한 가시성을 떨어뜨리고 규정 준수 노력을 어렵게 만들 수 있습니다. SBOM은 애플리케이션 안의 모든 구성 요소에 대한 상세한 목록을 제공하여 이러한 과제를 해결합니다.

SBOM의 중요성은 다음과 같은 몇 가지 핵심 요인에서 드러납니다.

- 투명성 향상: SBOM은 애플리케이션을 구성하는 모든 구성 요소를 포괄적으로
    보여주어, 조직이 서드파티 라이브러리 및 의존성과 관련된 위험을 식별하고
    평가할 수 있게 합니다.

- 선제적 취약점 관리: 최신 SBOM을 유지하면 조직이 소프트웨어 구성 요소의
    취약점을 신속하게 식별하고 해결하여, 잠재적인 익스플로잇에 노출되는 기간을
    줄일 수 있습니다.

- 규제 준수: 이제 많은 규정과 업계 표준이 조직에 사용하는 소프트웨어 구성
    요소를 통제하도록 요구합니다. SBOM은 명확하고 접근하기 쉬운 기록을 제공하여
    규정 준수를 용이하게 합니다.

- 사고 대응 개선: 보안 침해가 발생했을 때 SBOM을 사용하면 조직이 영향받는
    구성 요소를 빠르게 식별하고 적절한 조치를 취하여 잠재적인 피해를 최소화할
    수 있습니다.

## Docker Hardened Image SBOM

Docker Hardened Images에는 SBOM이 있어, 이미지의 모든 구성 요소가 문서화되고 검증 가능하도록 보장합니다. 이러한 SBOM은 암호화 방식으로 서명되어, 이미지 내용에 대해 변조 여부가 드러나는 기록을 제공합니다. 이러한 통합은 감사를 간소화하고 소프트웨어 공급망에 대한 신뢰를 높입니다.

## Docker Hardened Images의 SBOM 보기

Docker Hardened Image의 SBOM을 보려면 `docker scout sbom` 명령을 사용합니다. `<image-name>:<tag>`를 이미지 이름과 태그로 바꾸세요.

```console
$ docker scout sbom dhi.io/<image-name>:<tag>
```

## Docker Hardened Image의 SBOM 검증하기

Docker Hardened Images에는 서명된 SBOM이 함께 제공되므로, Docker Scout를 사용하여 이미지에 첨부된 SBOM의 진위성과 무결성을 검증할 수 있습니다. 이를 통해 SBOM이 변조되지 않았고 이미지의 내용을 신뢰할 수 있음을 보장합니다.

Docker Scout를 사용하여 Docker Hardened Image의 SBOM을 검증하려면 다음 명령을 사용합니다.

```console
$ docker scout attest get dhi.io/<image-name>:<tag> \
   --predicate-type https://scout.docker.com/sbom/v0.1 --verify --platform <platform>
```

예를 들어 `node:20.19-debian12` 이미지의 SBOM 증명을 검증하려면 다음과 같이 합니다.

```console
$ docker scout attest get dhi.io/node:20.19-debian12 \
   --predicate-type https://scout.docker.com/sbom/v0.1 --verify --platform linux/amd64
```

## 자료

SBOM 증명과 Docker Build에 대한 자세한 내용은 [SBOM 증명](../../../build/metadata/attestations/sbom.md)을 참고하세요.

Docker Scout와 SBOM 작업에 대해 자세히 알아보려면 [Docker Scout SBOM](../../../scout/how-tos/view-create-sboms.md)을 참고하세요.
