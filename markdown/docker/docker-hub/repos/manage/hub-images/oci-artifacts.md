<!-- 원문: https://docs.docker.com/docker-hub/repos/manage/hub-images/oci-artifacts/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Hub의 소프트웨어 아티팩트

Docker Hub를 사용해 컨테이너 이미지뿐만 아니라 모든 종류의 소프트웨어 아티팩트를 저장할 수 있습니다. 소프트웨어 아티팩트는 소프트웨어 개발 과정에서 만들어져 소프트웨어의 생성, 유지 관리, 이해에 기여하는 모든 항목입니다. Docker Hub는 이미지 매니페스트의 config 속성을 활용해 OCI 아티팩트를 지원합니다.

## OCI 아티팩트란 무엇인가요?

OCI 아티팩트는 소프트웨어 애플리케이션과 관련된 임의의 파일입니다. 예를 들면 다음과 같습니다.

- Helm 차트
- 소프트웨어 자재 명세서(SBOM)
- 디지털 서명
- 출처 데이터
- 증명
- 취약점 보고서

Docker Hub가 OCI 아티팩트를 지원하므로 하나의 저장소를 사용해 컨테이너 이미지뿐만 아니라 다른 자산도 저장하고 배포할 수 있습니다.

OCI 아티팩트의 일반적인 사용 사례는 [Helm 차트](https://helm.sh/docs/topics/charts/)입니다. Helm 차트는 애플리케이션의 Kubernetes 배포를 정의하는 패키징 형식입니다. Kubernetes는 널리 사용되는 컨테이너 런타임이므로, 애플리케이션 이미지와 배포 템플릿을 모두 한곳에 호스팅하는 것이 합리적입니다.

## Docker Hub에서 OCI 아티팩트 사용하기

Docker Hub에서는 컨테이너 이미지와 비슷한 방식으로 OCI 아티팩트를 관리합니다.

레지스트리로 OCI 아티팩트를 푸시하고 레지스트리에서 풀하는 작업은 레지스트리 클라이언트를 사용해 수행합니다. [ORAS CLI](https://oras.land/docs/installation)는 레지스트리에서 OCI 아티팩트를 관리하는 기능을 제공하는 명령줄 도구입니다. Helm 차트를 사용한다면 [Helm CLI](https://helm.sh/docs/intro/install/)가 레지스트리로 차트를 푸시하고 레지스트리에서 풀하는 기능을 기본으로 제공합니다.

레지스트리 클라이언트는 Docker Hub 레지스트리 API에 HTTP 요청을 보냅니다. 레지스트리 API는 [OCI 배포 사양](https://github.com/opencontainers/distribution-spec)에 정의된 표준 프로토콜을 따릅니다.

## 예제

이 절에서는 Docker Hub에서 OCI 아티팩트를 사용하는 몇 가지 예를 보여 줍니다.

### Helm 차트 푸시하기

다음 절차에서는 Helm 차트를 OCI 아티팩트로 Docker Hub에 푸시하는 방법을 보여 줍니다.

전제 조건은 다음과 같습니다.

- Helm 버전 3.0.0 이상

단계는 다음과 같습니다.

1. 새 Helm 차트를 만듭니다.

    ```console
    $ helm create demo
    ```

    이 명령은 상용구 템플릿 차트를 생성합니다.

2. Helm 차트를 tarball로 패키징합니다.

    ```console
    $ helm package demo
    Successfully packaged chart and saved it to: demo-0.1.0.tgz
    ```

3. Docker 자격 증명을 사용해 Helm으로 Docker Hub에 로그인합니다.

    ```console
    $ helm registry login registry-1.docker.io -u <YOUR_DOCKER_USERNAME>
    ```

4. 차트를 Docker Hub 저장소에 푸시합니다.

    ```console
    $ helm push demo-0.1.0.tgz oci://registry-1.docker.io/<YOUR_DOCKER_USERNAME>
    ```

    이렇게 하면 Helm 차트 tarball이 `<YOUR_DOCKER_USERNAME>` 네임스페이스의 `demo` 저장소에 업로드됩니다. 이 명령을 실행하면 `<YOUR_DOCKER_USERNAME>/demo` 저장소가 아직 없는 경우 만들어집니다.

5. Docker Hub의 저장소 페이지로 이동합니다. 페이지의 **Tags** 섹션에 Helm 차트 태그가 표시됩니다.

6. 태그 이름을 선택해 해당 태그의 페이지로 이동합니다.

    페이지에는 Helm 차트로 작업하는 데 유용한 명령이 몇 가지 나열되어 있습니다.

### 볼륨 푸시하기

다음 절차에서는 컨테이너 볼륨을 OCI 아티팩트로 Docker Hub에 푸시하는 방법을 보여 줍니다.

전제 조건은 다음과 같습니다.

- ORAS CLI 버전 0.15 이상

단계는 다음과 같습니다.

1. 볼륨 콘텐츠로 사용할 더미 파일을 만듭니다.

    ```console
    $ touch myvolume.txt
    ```

2. ORAS CLI를 사용해 Docker Hub에 로그인합니다.

    ```console
    $ oras login -u <YOUR_DOCKER_USERNAME> registry-1.docker.io
    ```

3. 파일을 Docker Hub에 푸시합니다.

    ```console
    $ oras push registry-1.docker.io/<YOUR_DOCKER_USERNAME>/demo:0.0.1 \
      --artifact-type=application/vnd.docker.volume.v1+tar.gz \
      myvolume.txt:text/plain
    ```

    이렇게 하면 볼륨이 `<YOUR_DOCKER_USERNAME>` 네임스페이스의 `demo` 저장소에 업로드됩니다. `--artifact-type` 플래그는 Docker Hub가 아티팩트를 컨테이너 볼륨으로 인식하게 하는 특수 미디어 유형을 지정합니다.

4. Docker Hub의 저장소 페이지로 이동합니다. 해당 페이지의 **Tags** 섹션에 볼륨 태그가 표시됩니다.

### 일반 아티팩트 파일 푸시하기

다음 절차에서는 일반 OCI 아티팩트를 Docker Hub에 푸시하는 방법을 보여 줍니다.

전제 조건은 다음과 같습니다.

- ORAS CLI 버전 0.15 이상

단계는 다음과 같습니다.

1. 아티팩트 파일을 만듭니다.

    ```console
    $ touch myartifact.txt
    ```

2. ORAS CLI를 사용해 Docker Hub에 로그인합니다.

    ```console
    $ oras login -u <YOUR_DOCKER_USERNAME> registry-1.docker.io
    ```

3. 파일을 Docker Hub에 푸시합니다.

    ```console
    $ oras push registry-1.docker.io/<YOUR_DOCKER_USERNAME>/demo:0.0.1 myartifact.txt:text/plain
    ```

4. Docker Hub의 저장소 페이지로 이동합니다. 해당 페이지의 **Tags** 섹션에 아티팩트 태그가 표시됩니다.
