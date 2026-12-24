<!-- 원문: https://docs.docker.com/dhi/how-to/helm/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Hardened Image 차트 사용하기

Docker Hardened Image(DHI) 차트는 업스트림 소스에서 빌드하여 Docker가 제공하는 Helm 차트로, Docker Hardened Images와 호환되도록 설계되었습니다. 이러한 차트는 [Docker Hub의 DHI 카탈로그](https://hub.docker.com/hardened-images/catalog?types=helmChart)에서 사용할 수 있습니다.

DHI 차트에는 업스트림 차트에 없는 여러 계층의 공급망 보안이 통합되어 있습니다.

- SLSA Level 3 준수: 각 차트는 자세한 빌드 출처 증명을 포함하여 SLSA Build Level 3 표준에 따라 빌드됩니다
- 소프트웨어 자재 명세서(SBOM): 포괄적인 SBOM이 차트에서 참조하는 모든 구성 요소를 상세히 기술합니다
- 암호화 서명: 관련된 모든 메타데이터는 무결성과 진본성을 위해 Docker가 암호화 방식으로 서명합니다
- 강화된 구성: 차트는 안전한 배포를 위해 Docker Hardened Images를 자동으로 참조합니다
- 테스트된 호환성: 차트는 Docker Hardened Images와 바로 작동하도록 철저히 테스트됩니다

DHI 차트는 OCI 레지스트리에 저장된 다른 Helm 차트와 똑같이 사용할 수 있습니다. Docker Hardened Images 구독이 있으면 사용자 지정 이미지와 미러링된 저장소를 참조하도록 DHI 차트를 사용자 지정할 수도 있습니다. 사용자 지정 차트 빌드 파이프라인은 사용자 지정이 안전하게 빌드되고, 최신 기본 차트를 사용하고, 증명을 포함하도록 보장합니다.

## Helm 차트 및 이미지를 서드파티 레지스트리로 미러링하기

자체 서드파티 레지스트리로 미러링하려면 차트, 이미지 또는 둘 다에 대해 [Docker Hardened Image 저장소 미러링하기](mirror.md)의 안내를 따르면 됩니다.

Helm 차트는 OCI 아티팩트이므로, 컨테이너 이미지를 미러링하는 데 사용하는 것과 같은 `regctl` 도구를 Helm 차트를 미러링하는 데에도 사용할 수 있습니다.

예를 들면 다음과 같습니다.

```console
regctl image copy \
    "${SRC_CHART_REPO}:${TAG}" \
    "${DEST_REG}/${DEST_CHART_REPO}:${TAG}" \
    --referrers \
    --referrers-src "${SRC_ATT_REPO}" \
    --referrers-tgt "${DEST_REG}/${DEST_CHART_REPO}" \
    --force-recursive
```

## 이미지 풀용 Kubernetes 시크릿 만들기

`dhi.io`, Docker Hub 또는 자체 레지스트리에서 이미지를 풀하려면 Kubernetes 시크릿을 만들어야 합니다. Docker Hardened Image 저장소에는 인증이 필요하기 때문입니다. 이미지를 자체 레지스트리로 미러링하더라도 해당 레지스트리에 인증이 필요하면 이 시크릿을 만들어야 합니다.

1. `dhi.io`나 Docker Hub의 경우 Docker 계정을 사용하여 [개인용 액세스 토큰(PAT)](../../security/access-tokens/personal-access-tokens.md)을 만들거나 [조직 액세스 토큰(OAT)](../../security/access-tokens/organization-access-tokens.md)을 만듭니다. 토큰에 Docker Hardened Image 저장소에 대한 읽기 전용 이상의 접근 권한이 있는지 확인하세요.
2. 다음 명령을 사용하여 Kubernetes에 시크릿을 만듭니다. `<your-secret-name>`, `<your-username>`, `<your-personal-access-token>`, `<your-email>`을 자신의 값으로 바꾸세요.

    !!! note "Note"

        DHI를 사용하는 각 Kubernetes 네임스페이스에 이 시크릿을 만들어야 합니다. DHI를 다른 레지스트리로 미러링했다면 `dhi.io`를 해당 레지스트리의 호스트 이름으로 바꾸세요. `<your-username>`, `<your-access-token>`, `<your-email>`을 자신의 값으로 바꾸세요. `<your-username>`은 PAT를 사용하는 경우 Docker ID이고, OAT를 사용하는 경우 조직 이름입니다. `<your-secret-name>`은 시크릿에 붙일 이름으로 직접 정합니다.

    ```console
    $ kubectl create secret docker-registry <your-secret-name> \
        --docker-server=dhi.io \
        --docker-username=<your-username> \
        --docker-password=<your-access-token> \
        --docker-email=<your-email>
    ```

    예를 들면 다음과 같습니다.

    ```console
    $ kubectl create secret docker-registry dhi-pull-secret \
        --docker-server=dhi.io \
        --docker-username=docs \
        --docker-password=dckr_pat_12345 \
        --docker-email=moby@example.com
    ```

## Helm 차트 설치하기

Docker Hardened Images에서 Helm 차트를 설치하려면 다음과 같이 합니다.

1. Helm을 사용하여 레지스트리에 로그인합니다.

    ```console
    $ echo $ACCESS_TOKEN | helm registry login dhi.io --username <your-username> --password-stdin
    ```

    `<your-username>`을 바꾸고 `$ACCESS_TOKEN`을 설정하세요.

2. `helm install`을 사용하여 차트를 설치합니다. 선택적으로 `--dry-run` 플래그를 사용하여 실제로 아무것도 설치하지 않고 설치를 테스트할 수도 있습니다.

    ```console
    $ helm install <release-name> oci://dhi.io/<helm-chart-repository> --version <chart-version> \
      --set "imagePullSecrets[0].name=<your-secret-name>"
    ```

    `<helm-chart-repository>`와 `<chart-version>`을 알맞게 바꾸세요. 차트가 자체 레지스트리나 다른 저장소에 있으면 `dhi.io/<helm-chart-repository>`를 해당 위치로 바꾸세요. `<your-secret-name>`을 [이미지 풀용 Kubernetes 시크릿 만들기](#create-a-kubernetes-secret-for-pulling-images)에서 만든 이미지 풀 시크릿의 이름으로 바꾸세요.

## Helm 차트 사용자 지정하기

사용자 지정 이미지와 미러링된 저장소를 참조하도록 Docker Hardened Image Helm 차트를 사용자 지정할 수 있습니다. 자세한 내용은 [Docker Hardened Images 및 차트 사용자 지정하기](customize.md)를 참고하세요.

## Helm 차트 검증 및 증명 보기

Helm 차트를 검증할 수 있습니다. 자세한 내용은 [Helm 차트 증명 검증하기](verify.md#verify-helm-chart-attestations-with-docker-scout)를 참고하세요.
