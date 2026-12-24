<!-- 원문: https://docs.docker.com/dhi/explore/eu-region/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Hardened Images의 EU 데이터 상주

**구독:** Docker Hardened Images Select or Enterprise<br>
**제공 상태:** 얼리 액세스

Docker는 조직의 Docker Hardened Images(DHI) 구독을 EU 리전에 프로비저닝할 수 있습니다. 구독이 EU 리전에 있으면 Docker는 미러링된 이미지와 사용자 지정 이미지를 EU에 저장합니다.

## 리전이 설정되는 방식

Docker가 DHI 구독의 리전을 설정합니다. Docker는 리전을 자동으로 감지하지 않습니다. 구독을 EU 리전에 프로비저닝하거나 리전을 변경하려면 Docker 계정 담당자나 <a
href="https://www.docker.com/pricing/contact-sales/"
id="dkr_docs_cs_dhi_eu_region" class="link" rel="noopener">Docker
영업팀</a>에 문의하세요.

EU 리전을 사용할 계획이라면 미러링을 시작하기 전에 요청하세요. 구독이 EU 리전으로 이동하기 전에 만든 미러는 원래 리전에 그대로 남습니다.

## 리전 확인하기

1. [Docker Hub](https://hub.docker.com)에 로그인합니다.
1. **My Hub**를 선택합니다.
1. 네임스페이스 드롭다운에서 조직을 선택합니다.
1. **Hardened Images** > **Manage**를 선택합니다.

구독이 EU 리전에 있으면 구독 레이블에 **Your subscription (Region EU)**가 표시됩니다. **Your subscription**만 표시되면 구독은 기본 리전인 US 리전에 있습니다.

## Docker가 EU에 저장하는 항목

구독이 EU 리전에 있으면 Docker는 다음 항목을 EU에 저장합니다.

- [DHI 저장소를 미러링](../how-to/mirror.md)할 때 Docker가 Docker Hub의 조직에
    만드는 저장소와 그 증명
- [사용자 지정 이미지](../how-to/customize.md)와 그 증명

사용자 지정에 사용하는 OCI 아티팩트는 아티팩트를 푸시한 저장소의 리전에 저장됩니다. 아티팩트를 EU에 두려면 EU 리전의 저장소에 푸시하세요.

리전은 [서드파티 레지스트리에 미러링](../how-to/mirror.md#mirror-a-dhi-repository-to-a-third-party-registry)하는 저장소에는 적용되지 않습니다. 해당 콘텐츠가 저장되는 위치는 사용하는 레지스트리에 따라 다릅니다.

## EU 리전의 증명

Docker는 Docker Hub 저장소에 이미지와 함께 증명을 저장합니다. 미러링된 저장소의 경우, Docker는 이미지를 빌드할 때 생성된 증명만 복사합니다. VEX 문과 취약점 보고서처럼 Docker Scout가 생성하는 증명은 EU 리전에서 사용할 수 없습니다. 사용할 수 있는 증명을 확인하려면 [이미지 증명](security-concepts/attestations.md#image-attestations)을 참고하세요.

## EU 리전의 제한 사항

EU 리전의 미러링과 사용자 지정은 다른 리전과 똑같이 작동하지만, 다음과 같은 차이가 있습니다.

- 구성 파일이나 설정 스크립트처럼 사용자 지정에 직접 작성하는
    [파일을 추가](../how-to/customize.md#inject-files-into-the-image)할 수 없습니다.
    OCI 아티팩트에서 가져오는 파일에는 영향을 주지 않습니다. 패키지, OCI 아티팩트,
    심볼릭 링크는 여전히 추가할 수 있습니다.
- Docker는 미러링된 저장소나 사용자 지정 이미지에 대해 VEX 문이나 취약점
    보고서를 제공하지 않습니다.
- Docker는 EU 리전에서 미러링된 저장소나 사용자 지정 이미지에 대해 Docker Scout
    이미지 분석을 켜지 않습니다. EU 리전의 저장소에 대해 Docker Scout 이미지
    분석을 켜면, Docker Scout가 처리하는 데이터는 US에
    저장됩니다.
