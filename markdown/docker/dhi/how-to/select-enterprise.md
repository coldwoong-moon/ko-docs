<!-- 원문: https://docs.docker.com/dhi/how-to/select-enterprise/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# DHI Select 및 Enterprise 시작하기

**구독:** Docker Hardened Images Select or Enterprise

이 가이드에서는 DHI Select 및 Enterprise 구독을 시작하는 방법을 보여 줍니다. DHI Community와 달리 이 워크플로에서는 저장소를 Docker Hub의 조직 네임스페이스로 미러링하고, 규정 준수 변형(FIPS)을 이용하고, 이미지를 사용자 지정하고, SLA가 보장되는 업데이트를 받을 수 있습니다.

## 사전 요구 사항

이 워크플로를 사용하려면 다음이 필요합니다.

- Docker Hub 네임스페이스의 조직 소유자 권한.
- 다음 중 하나:

    - DHI Select 또는 Enterprise 구독. DHI Enterprise를 구매하려면 [Docker 영업팀에 문의](https://www.docker.com/products/hardened-images/#compare)하거나 [DHI 요금제에 대해 자세히 알아보세요](../../subscription-billing/plans/dhi.md).
    - 활성 상태인 DHI 평가판. [무료 DHI 평가판을 시작하세요](https://hub.docker.com/hardened-images/start-free-trial).

- `docker dhi` CLI를 사용하려면 [Docker Desktop](https://docs.docker.com/desktop/release-notes/) 4.65 이상.

각 단계에는 해당하는 경우 Docker Hub와 명령줄 사용 방법이 함께 나와 있습니다. 어느 인터페이스를 사용해도 됩니다.

## 1단계: 사용할 이미지 찾기

=== "Docker Hub"

    1. [Docker Hub](https://hub.docker.com/)로 이동해 로그인합니다.
    2. 왼쪽 사이드바에서 조직을 선택합니다.
    3. **Hardened Images** > **Catalog**로 이동합니다.
    4. 검색창이나 필터를 사용해 이미지(예: `python`, `node`, `golang`)를 찾습니다. 이 예제에서는 `python`을 검색합니다.

        규정 준수 변형(FIPS 또는 STIG)이 있는 이미지를 검색하려면 **Compliance**를 선택하고 해당하는 규정 준수 옵션을 선택합니다.

    5. Python 저장소를 선택해 세부 정보를 봅니다.

    6. **Images**를 선택해 사용할 수 있는 이미지 변형을 봅니다.

=== "Command line"

    1. 사용할 수 있는 이미지 저장소를 나열합니다.

        ```console
        $ docker dhi catalog list --type image
        ```

    2. 이름과 FIPS 준수 여부로 필터링하려면 `--filter` 및 `--fips` 플래그를 사용합니다.

        ```console
        $ docker dhi catalog list --filter python --fips
        ```

    3. 저장소의 이미지 세부 정보를 가져옵니다.

        ```console
        $ docker dhi catalog get python
        ```

다음 단계로 넘어가 이미지를 미러링합니다. 이미지 탐색에 대해 더 자세히 알아보려면 [Docker Hardened Images 검색 및 평가하기](search-evaluate.md)를 참고하세요.

## 2단계: 저장소 미러링하기

미러링은 DHI 저장소를 Docker Hub의 조직 네임스페이스로 복사합니다. 이를 통해 이미지에 대해 SLA가 보장되는 Docker 보안 패치를 받고, 사용자 지정과 규정 준수 변형을 사용할 수 있습니다. 조직 소유자만 저장소를 미러링할 수 있습니다.

=== "Docker Hub"

    1. 이전 단계에서 찾은 이미지 저장소 세부 정보 페이지에서 **Use this image** > **Mirror repository**를 선택합니다. 이 작업을 하려면 Docker Hub에 로그인되어 있어야 합니다.
    2. **Mirror**를 선택합니다.
    3. 이미지 미러링이 끝날 때까지 기다립니다. 몇 분 걸릴 수 있습니다.
    4. 미러링된 저장소가 `dhi-` 접두사가 붙은 이름(예: `dhi-python`)으로 조직 네임스페이스에 나타나는지 확인합니다.

=== "Command line"

    다음 명령을 사용하려면 Docker 토큰으로 인증하거나 DHI CLI 인증을 구성해야 합니다. 자세한 내용은 [DHI CLI 사용하기](../tools/cli.md#configuration)를 참고하세요.

    1. 조직 네임스페이스로 저장소 미러링을 시작합니다. `<your-org>`를 조직 이름으로 바꾸세요.

        ```console
        $ docker dhi mirror start --org <your-org> dhi/python,<your-org>/dhi-python
        ```

    2. 이미지 미러링이 끝날 때까지 기다립니다. 몇 분 걸릴 수 있습니다.

    3. 미러링된 저장소를 확인합니다. `<your-org>`를 조직 이름으로 바꾸세요.

        ```console
        $ docker dhi mirror list --org <your-org>
        ```

다음 단계로 넘어가 이미지를 사용자 지정합니다. 이미지 미러링에 대해 더 자세히 알아보려면 [저장소 미러링하기](mirror.md)를 참고하세요.

## 3단계: 이미지 사용자 지정하기

DHI Select 및 Enterprise의 주요 이점 중 하나는 미러링한 이미지를 사용자 지정할 수 있다는 점입니다. 조직의 구체적인 요구 사항에 맞게 시스템 패키지를 추가하거나, 설정을 구성하거나, 다른 수정을 할 수 있습니다.

이 예제에서는 미러링한 Python 이미지에 `curl` 시스템 패키지를 추가하는 방법을 보여 줍니다.

=== "Docker Hub"

    1. Docker Hub에서 조직 네임스페이스로 이동합니다.
    2. 미러링된 저장소(예: `dhi-python`)로 이동합니다.
    3. **Customizations**를 선택합니다.
    4. **Create customization**을 선택합니다.
    5. `3-alpine3.23`을 검색하고 이미지 중 하나를 선택합니다.
    6. **Add packages**에서 **curl**을 선택합니다.
    7. **Next: Configure**를 선택합니다.
    8. **Customization name**에 `python with curl`을 입력합니다.
    9. **Next: Review customization**을 선택합니다.
    10. **Create customization**을 선택해 빌드를 시작합니다.

    사용자 지정 빌드에는 몇 분 걸릴 수 있습니다. 미러링된 저장소의 **Customizations** 탭으로 이동해 **Last build** 열에서 빌드 상태를 확인하세요.

=== "Command line"

    다음 명령을 사용하려면 Docker 토큰으로 인증하거나 DHI CLI 인증을 구성해야 합니다. 자세한 내용은 [DHI CLI 사용하기](../tools/cli.md#configuration)를 참고하세요.

    1. 사용자 지정을 만듭니다. `<your-org>`를 조직 이름으로 바꾸세요. 그러면 사용자 지정 세부 정보가 담긴 `my-customization.yaml` 파일이 만들어집니다.

        ```console
        $ docker dhi customization prepare --org <your-org> python 3-alpine3.23 \
            --destination <your-org>/dhi-python \
            --name "python with curl" \
            > my-customization.yaml
        ```

    2. 사용자 지정에 `curl` 패키지를 추가합니다. 아무 텍스트 편집기나 코드 편집기로 파일을 편집할 수 있습니다. 다음 명령은 `echo`를 사용해 YAML 파일에 필요한 줄을 추가합니다.

        ```console
        $ echo "contents:" >> my-customization.yaml
        $ echo "  packages:" >> my-customization.yaml
        $ echo "    - curl" >> my-customization.yaml
        ```

    3. 사용자 지정을 적용합니다.

        ```console
        $ docker dhi customization create --org <your-org> my-customization.yaml
        ```

    4. 사용자 지정이 만들어졌는지 확인합니다.

        ```console
        $ docker dhi customization list --org <your-org>
        ```

    사용자 지정 빌드에는 몇 분 걸릴 수 있습니다. 빌드 상태를 확인하려면 다음과 같이 합니다.

    1. Docker Hub에서 조직 네임스페이스로 이동합니다.
    2. 미러링된 저장소(예: `dhi-python`)로 이동합니다.
    3. **Customizations**를 선택합니다.
    4. **Last build** 열에서 빌드 상태를 확인합니다.

사용자 지정에 대해 더 자세히 알아보려면 [Docker Hardened Image 사용자 지정하기](customize.md)를 참고하세요.

## 4단계: 사용자 지정한 이미지 풀 및 실행하기

사용자 지정 빌드가 완료되면 Docker Hub의 조직 네임스페이스에서 사용자 지정한 이미지를 풀해 실행할 수 있습니다.

1. Docker Hub에 로그인합니다.

    ```console
    $ docker login
    ```

2. 조직에서 사용자 지정한 이미지를 풀합니다. `<your-org>`를 조직 이름으로 바꾸세요. 사용자 지정된 태그에는 사용자 지정 이름에 따른 접미사가 포함됩니다.

    ```console
    $ docker pull <your-org>/dhi-python:3-alpine3.23_python-with-curl
    ```

3. 이미지를 실행하고 `curl`이 설치되어 있는지 테스트합니다.

    ```console
    $ docker run --rm <your-org>/dhi-python:3-alpine3.23_python-with-curl curl --version
    ```

    이로써 `curl` 패키지가 이미지에 성공적으로 추가되었음을 확인할 수 있습니다.

이미지 사용에 대해 더 자세히 알아보려면 다음을 참고하세요.

- 일반적인 사용법은 [Docker Hardened Image 사용하기](use.md)
- Helm으로 배포하는 방법은 [Helm 차트 사용하기](helm.md)

## 5단계: 사용자 지정 제거 및 미러링 중지하기

사용자 지정을 제거하고 저장소 미러링을 중지하려면 다음과 같이 합니다.

1. Docker Hub에서 조직 네임스페이스로 이동합니다.
2. 미러링된 저장소(예: `dhi-python`)로 이동합니다.
3. **Customizations**를 선택합니다.
4. 삭제할 사용자 지정(예: `python with curl`)을 찾습니다.
5. 휴지통 아이콘을 선택합니다.
6. **Delete customization**을 선택해 삭제를 확인합니다.
7. 미러링을 중지하려면 조직의 저장소 목록으로 돌아갑니다.
8. 미러링된 저장소(예: `dhi-python`)를 찾습니다.
9. **Settings**를 선택합니다.
10. **Stop mirroring**을 선택합니다.
11. **Stop mirroring**을 선택해 확인합니다.

## 다음 단계

Docker Hardened Image를 미러링하고, 사용자 지정하고, 실행해 보았습니다. 다음과 같은 방법으로 계속 진행할 수 있습니다.

- [기존 애플리케이션을 DHI로 마이그레이션하기](../migration/migrate-with-ai.md): Gordon을 사용해 Docker Hardened Images를 기본 이미지로 사용하도록 Dockerfile을 업데이트합니다.

- [DHI 검증하기](verify.md): [Docker Scout](../../scout/index.md)나 Cosign 같은 도구로 SBOM과 출처 증명 같은 서명된 증명을 검사하고 검증합니다.

- [DHI 스캔하기](scan.md): Docker Scout나 다른 스캐너로 이미지를 분석해 알려진 CVE를 찾습니다.
