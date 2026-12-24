<!-- 원문: https://docs.docker.com/docker-hub/repos/manage/hub-images/push/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 저장소에 이미지 푸시하기

Docker Hub의 저장소에 콘텐츠를 추가하려면 Docker 이미지에 태그를 지정한 다음 저장소에 푸시해야 합니다. 이 과정을 통해 이미지를 다른 사람과 공유하거나 여러 환경에서 사용할 수 있습니다.

1. Docker 이미지에 태그를 지정합니다.

    `docker tag` 명령은 Docker 이미지에 Docker Hub 네임스페이스와 저장소 이름이 포함된 태그를 할당합니다. 일반적인 문법은 다음과 같습니다.

    ```console
    $ docker tag [SOURCE_IMAGE[:TAG]] [NAMESPACE/REPOSITORY[:TAG]]
    ```

    예를 들면 다음과 같습니다.

    로컬 이미지의 이름이 `my-app`이고 `my-namespace/my-repo` 저장소용으로 `v1.0` 태그를 지정하려면 다음을 실행합니다.

    ```console
    $ docker tag my-app my-namespace/my-repo:v1.0
    ```

2. Docker Hub에 이미지를 푸시합니다.

    `docker push` 명령을 사용해 태그를 지정한 이미지를 Docker Hub의 지정한 저장소에 업로드합니다.

    예를 들면 다음과 같습니다.

    ```console
    $ docker push my-namespace/my-repo:v1.0
    ```

    이 명령은 `v1.0` 태그가 지정된 이미지를 `my-namespace/my-repo` 저장소에 푸시합니다.

3. Docker Hub에서 이미지를 확인합니다.

    [Docker Hub](https://hub.docker.com)에 로그인하고 저장소(이 예에서는 `my-namespace/my-repo`)로 이동합니다. **Tags** 탭을 선택해 태그(이 예에서는 `v1.0`)가 목록에 나타나는지 확인합니다.

## 보안 메타데이터 첨부하기

이미지를 빌드할 때 SBOM과 출처 증명을 이미지에 첨부할 수 있습니다. 이미지를 빌드하고, 증명을 첨부하고, 푸시하는 일을 한 번에 하려면 `--sbom`, `--provenance`, `--push` 플래그를 사용합니다.

```console
$ docker buildx build --sbom=true --provenance=mode=max \
  --tag my-namespace/my-repo:v1.0 --push .
```

Docker Hub는 태그를 보는 모든 사람에게 증명을 보여 줍니다. 자세한 내용은 [보안 메타데이터](../../../image-library/security-metadata.md)와 [빌드 증명](../../../../build/metadata/attestations/index.md)을 참고하세요.
