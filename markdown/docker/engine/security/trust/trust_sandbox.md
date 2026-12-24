<!-- 원문: https://docs.docker.com/engine/security/trust/trust_sandbox/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 콘텐츠 신뢰 샌드박스에서 실습하기

이 페이지에서는 신뢰를 실험하기 위한 샌드박스를 설정하고 사용하는 방법을 설명합니다. 샌드박스를 사용하면 프로덕션 이미지에 영향을 주지 않고 로컬에서 신뢰 작업을 구성하고 시험해 볼 수 있습니다.

이 샌드박스를 진행하기 전에 [신뢰 개요](index.md)를 먼저 읽어 보세요.

## 사전 요구 사항

이 안내에서는 Linux나 macOS에서 실행한다고 가정합니다. 이 샌드박스는 로컬 머신이나 가상 머신에서 실행할 수 있습니다. 로컬 머신이나 VM에서 docker 명령을 실행할 권한이 있어야 합니다.

이 샌드박스를 사용하려면 최신 Docker Engine과 Docker Compose가 설치되어 있어야 합니다. Docker Engine을 설치하려면 [지원 플랫폼 목록](../../install/index.md)에서 선택하세요. Docker Compose를 설치하려면 [Compose 설치 안내](../../../compose/install/index.md)를 참고하세요.

## 샌드박스에는 무엇이 있나요?

신뢰를 기본 상태 그대로 사용한다면 Docker Engine 클라이언트와 Docker Hub 접근 권한만 있으면 됩니다. 샌드박스는 프로덕션 신뢰 환경을 모방하며 다음과 같은 추가 구성 요소를 설정합니다.

| 컨테이너 | 설명 |
|-----------------|-----------------|
| trustsandbox | 최신 버전의 Docker Engine과 미리 구성된 인증서가 있는 컨테이너입니다. `docker` 클라이언트를 사용해 신뢰 작업을 테스트할 수 있는 샌드박스입니다. |
| 레지스트리 서버 | 로컬 레지스트리 서비스입니다. |
| Notary 서버 | 신뢰 관리의 힘든 작업을 모두 수행하는 서비스입니다. |

즉, 자체 콘텐츠 신뢰(Notary) 서버와 레지스트리를 실행합니다. Docker Hub만 사용해 작업한다면 이런 구성 요소가 필요하지 않습니다. Docker Hub에 이미 내장되어 있기 때문입니다. 그러나 샌드박스에서는 자체적으로 전체 모의 프로덕션 환경을 구축합니다.

`trustsandbox` 컨테이너 안에서는 Docker Hub가 아니라 로컬 레지스트리와 상호 작용합니다. 따라서 일상적으로 사용하는 이미지 저장소는 사용되지 않습니다. 실습하는 동안 이미지 저장소는 보호됩니다.

샌드박스에서 실습할 때 루트 키와 저장소 키도 만듭니다. 샌드박스는 모든 키와 파일을 `trustsandbox` 컨테이너 안에 저장하도록 구성되어 있습니다. 샌드박스에서 만드는 키는 실습용일 뿐이므로 컨테이너를 제거하면 키도 함께 제거됩니다.

`trustsandbox` 컨테이너에 `docker-in-docker` 이미지를 사용하므로, 푸시하고 풀하는 이미지로 실제 Docker 데몬 캐시를 오염시키지도 않습니다. 이미지는 이 컨테이너에 연결된 익명 볼륨에 저장되며, 컨테이너를 제거한 뒤 함께 제거할 수 있습니다.

## 샌드박스 구축하기

이 절에서는 Docker Compose를 사용해 `trustsandbox` 컨테이너, Notary 서버, 레지스트리 서버를 설정하고 서로 연결하는 방법을 지정합니다.

1. 새 `trustsandbox` 디렉터리를 만들고 그 디렉터리로 이동합니다.

    ```console
    $ mkdir trustsandbox
    $ cd trustsandbox
    ```

2. 선호하는 편집기로 `compose.yaml`이라는 파일을 만듭니다. 예를 들어 vim을 사용하면 다음과 같습니다.

    ```console
    $ touch compose.yaml
    $ vim compose.yaml
    ```

3. 새 파일에 다음 내용을 추가합니다.

    ```yaml
    version: "2"
    services:
      notaryserver:
        image: dockersecurity/notary_autobuilds:server-v0.5.1
        volumes:
          - notarycerts:/var/lib/notary/fixtures
        networks:
          - sandbox
        environment:
          - NOTARY_SERVER_STORAGE_TYPE=memory
          - NOTARY_SERVER_TRUST_SERVICE_TYPE=local
      sandboxregistry:
        image: registry:3
        networks:
          - sandbox
        container_name: sandboxregistry
      trustsandbox:
        image: docker:dind
        networks:
          - sandbox
        volumes:
          - notarycerts:/notarycerts
        privileged: true
        container_name: trustsandbox
        entrypoint: ""
        command: |-
            sh -c '
                cp /notarycerts/root-ca.crt /usr/local/share/ca-certificates/root-ca.crt &&
                update-ca-certificates &&
                dockerd-entrypoint.sh --insecure-registry sandboxregistry:5000'
    volumes:
      notarycerts:
        external: false
    networks:
      sandbox:
        external: false
    ```

4. 파일을 저장하고 닫습니다.

5. 로컬 시스템에서 컨테이너를 실행합니다.

    ```console
    $ docker compose up -d
    ```

    처음 실행하면 `docker-in-docker`, Notary 서버, 레지스트리 이미지를 Docker Hub에서 내려받습니다.

## 샌드박스에서 실습하기

이제 모든 설정이 끝났으므로 `trustsandbox` 컨테이너로 들어가 Docker 콘텐츠 신뢰를 테스트할 수 있습니다. 호스트 머신에서 `trustsandbox` 컨테이너의 셸을 얻습니다.

```console
$ docker container exec -it trustsandbox sh
/ #
```

### 신뢰 작업 테스트하기

이제 `trustsandbox` 컨테이너 안에서 이미지를 풀합니다.

1. 테스트할 `docker` 이미지를 내려받습니다.

    ```console
    / # docker pull docker/trusttest
    docker pull docker/trusttest
    Using default tag: latest
    latest: Pulling from docker/trusttest   
    b3dbab3810fc: Pull complete
    a9539b34a6ab: Pull complete
    Digest: sha256:d149ab53f8718e987c3a3024bb8aa0e2caadf6c0328f1d9d850b2a2a67f2819a
    Status: Downloaded newer image for docker/trusttest:latest
    ```

2. 샌드박스 레지스트리에 푸시할 수 있도록 태그를 지정합니다.

    ```console
    / # docker tag docker/trusttest sandboxregistry:5000/test/trusttest:latest
    ```

3. 콘텐츠 신뢰를 활성화합니다.

    ```console
    / # export DOCKER_CONTENT_TRUST=1
    ```

4. 신뢰 서버를 지정합니다.

    ```console
    / # export DOCKER_CONTENT_TRUST_SERVER=https://notaryserver:4443
    ```

    이 단계는 샌드박스가 자체 서버를 사용하기 때문에 필요합니다. 일반적으로 Docker 공개 Hub를 사용한다면 이 단계는 필요하지 않습니다.

5. 테스트 이미지를 풀합니다.

    ```console
    / # docker pull sandboxregistry:5000/test/trusttest
    Using default tag: latest
    Error: remote trust data does not exist for sandboxregistry:5000/test/trusttest: notaryserver:4443 does not have trust data for      sandboxregistry:5000/test/trusttest
    ```

    이 콘텐츠가 아직 `notaryserver`에 없으므로 오류가 표시됩니다.

6. 신뢰할 수 있는 이미지를 푸시하고 서명합니다.

    ```console
    / # docker push sandboxregistry:5000/test/trusttest:latest
    The push refers to a repository [sandboxregistry:5000/test/trusttest]
    5f70bf18a086: Pushed
    c22f7bc058a9: Pushed
    latest: digest: sha256:ebf59c538accdf160ef435f1a19938ab8c0d6bd96aef8d4ddd1b379edf15a926 size: 734
    Signing and pushing trust metadata
    You are about to create a new root signing key passphrase. This passphrase
    will be used to protect the most sensitive key in your signing system. Please
    choose a long, complex passphrase and be careful to keep the password and the
    key file itself secure and backed up. It is highly recommended that you use a
    password manager to generate the passphrase and keep it safe. There will be no
    way to recover this key. You can find the key in your config directory.
    Enter passphrase for new root key with ID 27ec255:
    Repeat passphrase for new root key with ID 27ec255:
    Enter passphrase for new repository key with ID 58233f9 (sandboxregistry:5000/test/trusttest):
    Repeat passphrase for new repository key with ID 58233f9 (sandboxregistry:5000/test/trusttest):
    Finished initializing "sandboxregistry:5000/test/trusttest"
    Successfully signed "sandboxregistry:5000/test/trusttest":latest
    ```

    이 저장소를 처음 푸시하는 것이므로 Docker는 새 루트 키와 저장소 키를 만들고 이를 암호화할 암호 문구를 묻습니다. 이후 다시 푸시하면 키를 복호화해 다시 서명할 수 있도록 저장소 암호 문구만 묻습니다.

7. 방금 푸시한 이미지를 풀해 봅니다.

    ```console
    / # docker pull sandboxregistry:5000/test/trusttest
    Using default tag: latest
    Pull (1 of 1): sandboxregistry:5000/test/trusttest:latest@sha256:ebf59c538accdf160ef435f1a19938ab8c0d6bd96aef8d4ddd1b379edf15a926
    sha256:ebf59c538accdf160ef435f1a19938ab8c0d6bd96aef8d4ddd1b379edf15a926: Pulling from test/trusttest
    Digest: sha256:ebf59c538accdf160ef435f1a19938ab8c0d6bd96aef8d4ddd1b379edf15a926
    Status: Downloaded newer image for sandboxregistry:5000/test/trusttest@sha256:ebf59c538accdf160ef435f1a19938ab8c0d6bd96aef8d4ddd1b379edf15a926
    Tagging sandboxregistry:5000/test/trusttest@sha256:ebf59c538accdf160ef435f1a19938ab8c0d6bd96aef8d4ddd1b379edf15a926 as sandboxregistry:5000   test/trusttest:latest
    ```

### 악성 이미지로 테스트하기

신뢰가 활성화된 상태에서 손상된 데이터를 풀하려고 하면 어떻게 될까요? 이 절에서는 `sandboxregistry`로 들어가 일부 데이터를 변조합니다. 그런 다음 그 데이터를 풀해 봅니다.

1. `trustsandbox` 셸과 컨테이너는 실행 중인 상태로 둡니다.

2. 호스트에서 새 대화형 터미널을 열고 `sandboxregistry` 컨테이너의 셸을 얻습니다.

    ```console
    $ docker container exec -it sandboxregistry bash
    root@65084fc6f047:/#
    ```

3. 푸시한 `test/trusttest` 이미지의 레이어를 나열합니다.

    ```console
    root@65084fc6f047:/# ls -l /var/lib/registry/docker/registry/v2/repositories/test/trusttest/_layers/sha256
    total 12
    drwxr-xr-x 2 root root 4096 Jun 10 17:26 a3ed95caeb02ffe68cdd9fd84406680ae93d633cb16422d00e8a7c22955b46d4
    drwxr-xr-x 2 root root 4096 Jun 10 17:26 aac0c133338db2b18ff054943cee3267fe50c75cdee969aed88b1992539ed042
    drwxr-xr-x 2 root root 4096 Jun 10 17:26 cc7629d1331a7362b5e5126beb5bf15ca0bf67eb41eab994c719a45de53255cd
    ```

4. 이 레이어 중 하나의 레지스트리 스토리지로 이동합니다(다른 디렉터리에 있습니다).

    ```console
    root@65084fc6f047:/# cd /var/lib/registry/docker/registry/v2/blobs/sha256/aa/aac0c133338db2b18ff054943cee3267fe50c75cdee969aed88b1992539ed042
    ```

5. `trusttest` 레이어 중 하나에 악성 데이터를 추가합니다.

    ```console
    root@65084fc6f047:/# echo "Malicious data" > data
    ```

6. `trustsandbox` 터미널로 돌아갑니다.

7. `trusttest` 이미지를 나열합니다.

    ```console
    / # docker image ls | grep trusttest
    REPOSITORY                            TAG                 IMAGE ID            CREATED             SIZE
    docker/trusttest                      latest              cc7629d1331a        11 months ago       5.025 MB
    sandboxregistry:5000/test/trusttest   latest              cc7629d1331a        11 months ago       5.025 MB
    sandboxregistry:5000/test/trusttest   <none>              cc7629d1331a        11 months ago       5.025 MB
    ```

8. 로컬 캐시에서 `trusttest:latest` 이미지를 제거합니다.

    ```console
    / # docker image rm -f cc7629d1331a
    Untagged: docker/trusttest:latest
    Untagged: sandboxregistry:5000/test/trusttest:latest
    Untagged: sandboxregistry:5000/test/trusttest@sha256:ebf59c538accdf160ef435f1a19938ab8c0d6bd96aef8d4ddd1b379edf15a926
    Deleted: sha256:cc7629d1331a7362b5e5126beb5bf15ca0bf67eb41eab994c719a45de53255cd
    Deleted: sha256:2a1f6535dc6816ffadcdbe20590045e6cbf048d63fd4cc753a684c9bc01abeea
    Deleted: sha256:c22f7bc058a9a8ffeb32989b5d3338787e73855bf224af7aa162823da015d44c
    ```

    Docker는 이미 캐시된 이미지를 다시 내려받지 않지만, 여기서는 Docker가 레지스트리에서 변조된 이미지를 내려받으려고 시도하고 유효하지 않으므로 거부하게 하려는 것입니다.

9. 이미지를 다시 풀합니다. 캐시에 없으므로 레지스트리에서 이미지를 내려받습니다.

    ```console
    / # docker pull sandboxregistry:5000/test/trusttest
    Using default tag: latest
    Pull (1 of 1): sandboxregistry:5000/test/trusttest:latest@sha256:35d5bc26fd358da8320c137784fe590d8fcf9417263ef261653e8e1c7f15672e
    sha256:35d5bc26fd358da8320c137784fe590d8fcf9417263ef261653e8e1c7f15672e: Pulling from test/trusttest

    aac0c133338d: Retrying in 5 seconds
    a3ed95caeb02: Download complete
    error pulling image configuration: unexpected EOF
    ```

    신뢰 시스템이 이미지를 검증할 수 없었으므로 풀이 완료되지 않았습니다.

## 샌드박스에서 더 실습하기

이제 로컬 시스템에 완전한 Docker 콘텐츠 신뢰 샌드박스가 있으므로, 자유롭게 실습하면서 어떻게 동작하는지 확인해 보세요. Docker에서 보안 문제를 발견하면 <security@docker.com>으로 언제든지 이메일을 보내 주세요.

## 샌드박스 정리하기

실습을 마치고 시작한 모든 서비스와 만들어진 익명 볼륨을 정리하려면, Docker Compose 파일을 만든 디렉터리에서 다음 명령을 실행하면 됩니다.

```console
$ docker compose down -v
```
