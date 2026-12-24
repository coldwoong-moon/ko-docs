<!-- 원문: https://docs.docker.com/dhi/get-started/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Hardened Images 빠른 시작

이 가이드에서는 실제 예시를 사용하여 처음부터 Docker Hardened Image(DHI)를 실행하기까지의 과정을 안내합니다. 마지막에는 DHI를 표준 Docker 이미지와 비교하여 차이점을 더 잘 이해할 수 있습니다. 각 단계에서는 특정 이미지를 예로 들지만, 모든 DHI에 적용할 수 있습니다.

이 빠른 시작에서는 `dhi.io`의 DHI Community 이미지를 사용합니다. Docker 계정으로 로그인하고, 이미지를 풀하여 실행한 다음, Docker Official Image와 비교합니다.

!!! note "Note"

    DHI Select 또는 Enterprise 구독이 있다면 대신 [DHI Select 및 Enterprise 시작하기](how-to/select-enterprise.md)를 참고하세요. Select와 Enterprise는 Docker Hub의 조직 네임스페이스에 미러링된 저장소를 사용하여 사용자 지정, SLA로 보장되는 보안 업데이트, 규정 준수 변형에 대한 접근을 제공합니다.

## 1단계: 사용할 이미지 찾기

1. [Docker Hub](https://hub.docker.com/hardened-images/catalog)의
    Hardened Images 카탈로그로 이동합니다.
2. 검색창이나 필터를 사용하여 이미지(예: `python`, `node`, `golang`)를
    찾습니다. 이 예시에서는 `python`을 검색합니다.
3. Python 저장소를 선택하여 세부 정보를 확인합니다.

다음 단계로 넘어가 이미지를 풀하고 실행하세요. 이미지 검색과 평가를 더 자세히 알아보려면 [Docker Hardened Images 검색 및 평가하기](how-to/search-evaluate.md)를 참고하세요.

## 2단계: 이미지 풀 및 실행하기

DHI는 다른 Docker 이미지와 똑같이 풀하고 실행할 수 있습니다. 다만 Docker Hardened Images는 최소화되고 안전하도록 설계되었으므로, 일반적인 이미지에 있을 것으로 기대하는 도구나 라이브러리가 모두 포함되어 있지는 않을 수 있습니다. 일반적인 차이점은 [DHI 도입 시 고려 사항](how-to/use.md#considerations-when-adopting-dhis)에서 확인할 수 있습니다.

다음 예시는 다른 Docker 이미지와 마찬가지로 Python 이미지를 실행하고 간단한 Python 명령을 실행할 수 있음을 보여줍니다.

1. 터미널을 열고 Docker 계정 자격 증명을 사용하여 Docker Hardened Images
    레지스트리에 로그인합니다.

    ```console
    $ docker login dhi.io
    ```

    !!! tip "Tip"

        Docker 계정이 없다면 [무료 계정을 만들어](https://hub.docker.com/signup) 시작하세요.

2. 이미지를 풀합니다.

    ```console
    $ docker pull dhi.io/python:3.13
    ```

3. 이미지를 실행하여 모든 것이 정상적으로 작동하는지 확인합니다.

    ```console
    $ docker run --rm dhi.io/python:3.13 python -c "print('Hello from DHI')"
    ```

    이렇게 하면 `python:3.13` 이미지에서 컨테이너가 시작되고 `Hello from DHI`를 출력하는 간단한 Python 스크립트가 실행됩니다.

이미지 사용에 대해 더 자세히 알아보려면 다음을 참고하세요.

- 일반적인 사용법: [Docker Hardened Image 사용하기](how-to/use.md)
- Helm으로 배포하기: [Helm 차트 사용하기](how-to/helm.md)

## 3단계: 다른 이미지와 비교하기

DHI를 다른 이미지와 빠르게 비교하여 보안 개선 사항과 차이점을 확인할 수 있습니다. 이러한 비교는 강화된 이미지를 사용하는 가치를 이해하는 데 도움이 됩니다.

다음 명령을 실행하여 Python용 Docker Hardened Image를 Docker Hub의 강화되지 않은 Python용 Docker Official Image와 비교합니다. 출력의 `## Overview` 섹션에서 요약 비교를 확인하세요.

```console
$ docker scout compare dhi.io/python:3.13 \
    --to python:3.13 \
    --platform linux/amd64 \
    --ignore-unchanged
```

출력의 `## Overview` 섹션은 다음과 비슷합니다.

```plaintext
  ## Overview

                      │                    Analyzed Image                     │               Comparison Image
  ────────────────────┼───────────────────────────────────────────────────────┼───────────────────────────────────────────────
    Target            │  dhi.io/python:3.13                                   │  python:3.13
      digest          │  c215e9da9f84                                         │  7f48e892134c
      tag             │  3.13                                                 │  3.13
      platform        │ linux/amd64                                           │ linux/amd64
      provenance      │ https://github.com/docker-hardened-images/definitions │ https://github.com/docker-library/python.git
                      │  77a629b3d0db035700206c2a4e7ed904e5902ea8             │  3f2d7e4c339ab883455b81a873519f1d0f2cd80a
      vulnerabilities │    0C     0H     0M     0L                            │    0C     1H     5M   141L     2?
                      │           -1     -5   -141     -2                     │
      size            │ 35 MB (-377 MB)                                       │ 412 MB
      packages        │ 80 (-530)                                             │ 610
                      │                                                       │
```

!!! note "Note"

    이는 출력 예시입니다. 새로 발견된 CVE와 이미지 업데이트에 따라 결과가 다를 수 있습니다.

Docker는 Docker Hardened Images의 CVE를 거의 0에 가깝게 유지합니다. DHI Select 및 Enterprise 구독의 경우, 새 CVE가 발견되면 업계 최고 수준의 SLA 기간 내에 해당 CVE가 조치됩니다. [SLA로 보장되는 보안 기능](index.md#sla-backed-security)에 대해 자세히 알아보세요.

이 비교는 Docker Hardened Image에 다음과 같은 효과가 있음을 보여줍니다.

- 취약점 제거: 심각도가 high인 CVE 1개, medium 5개, low 141개, 미지정 2개 제거
- 크기 감소: 412MB에서 35MB로 감소(91% 감소)
- 패키지 최소화: 패키지 610개에서 80개로 감소(87% 감소)

이미지 비교에 대해 더 자세히 알아보려면 [Docker Hardened Images 검색 및 평가하기](how-to/search-evaluate.md#compare-and-evaluate-images)를 참고하세요.

## 다음 단계

첫 번째 Docker Hardened Image를 풀하고 실행했습니다. 계속 진행할 수 있는 몇 가지 방법은 다음과 같습니다.

- [기존 애플리케이션을 DHI로 마이그레이션하기](migration/migrate-with-ai.md):
    Gordon을 사용하여 Docker Hardened Images를 기본 이미지로 사용하도록 Dockerfile을
    업데이트합니다.

- [평가판 시작하기](https://hub.docker.com/hardened-images/start-free-trial):
    FIPS 및 STIG 변형, 사용자 지정 이미지, SLA로 보장되는 업데이트 등
    DHI 구독의 이점을 살펴봅니다.

- [DHI Select 및 Enterprise 시작하기](how-to/select-enterprise.md):
    DHI를 구독하거나 평가판을 시작한 후 저장소를 미러링하고, 이미지를 사용자
    지정하고, 규정 준수 변형에 접근하는 방법을 알아봅니다.

- [DHI 검증하기](how-to/verify.md): [Docker Scout](../scout/index.md)나
    Cosign 같은 도구를 사용하여 SBOM과 출처 증명 같은 서명된 증명을 검사하고 검증합니다.

- [DHI 스캔하기](how-to/scan.md): Docker Scout나 다른 스캐너로 이미지를
    분석하여 알려진 CVE를 식별합니다.
