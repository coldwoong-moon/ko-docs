<!-- 원문: https://docs.docker.com/engine/security/trust/trust_automation/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 콘텐츠 신뢰를 사용한 자동화

Docker 콘텐츠 신뢰를 기존 자동화 시스템에 통합하는 것은 매우 일반적입니다. 도구가 Docker를 래핑해 신뢰할 수 있는 콘텐츠를 푸시할 수 있도록, 클라이언트에 전달할 수 있는 환경 변수가 있습니다.

이 안내는 [Docker 콘텐츠 신뢰로 이미지에 서명하기](index.md#signing-images-with-docker-content-trust)에 설명된 단계를 따릅니다. 전제 조건을 이해하고 따랐는지 확인하세요.

Notary 클라이언트로 직접 작업할 때 Notary 클라이언트는 [자체 환경 변수 집합](https://github.com/theupdateframework/notary/blob/master/docs/reference/client-config.md#environment-variables-optional)을 사용합니다.

## 위임 개인 키 추가하기

위임 개인 키를 로컬 Docker 신뢰 저장소로 가져오는 작업을 자동화하려면 새 키의 암호 문구를 전달해야 합니다. 이 암호 문구는 해당 위임이 태그에 서명할 때마다 필요합니다.

```console
$ export DOCKER_CONTENT_TRUST_REPOSITORY_PASSPHRASE="mypassphrase123"

$ docker trust key load delegation.key --name jeff
Loading key from "delegation.key"...
Successfully imported key from delegation.key
```

## 위임 공개 키 추가하기

위임 공개 키를 추가하면서 동시에 저장소를 초기화하는 경우, 저장소의 신뢰 데이터를 만들려면 로컬 Notary 표준 루트 키의 암호 문구를 사용해야 합니다. 저장소가 이미 초기화되어 있다면 저장소의 암호 문구만 필요합니다.

```console
# Export the Local Root Key Passphrase if required.
$ export DOCKER_CONTENT_TRUST_ROOT_PASSPHRASE="rootpassphrase123"

# Export the Repository Passphrase
$ export DOCKER_CONTENT_TRUST_REPOSITORY_PASSPHRASE="repopassphrase123"

# Initialize Repo and Push Delegation
$ docker trust signer add --key delegation.crt jeff registry.example.com/admin/demo
Adding signer "jeff" to registry.example.com/admin/demo...
Initializing signed repository for registry.example.com/admin/demo...
Successfully initialized "registry.example.com/admin/demo"
Successfully added signer: registry.example.com/admin/demo
```

## 이미지에 서명하기

마지막으로 이미지에 서명할 때는 서명 키의 암호 문구를 내보내야 합니다. 이 암호 문구는 `$ docker trust key load`로 키를 로컬 Docker 신뢰 저장소에 로드할 때 만들어졌습니다.

```console
$ export DOCKER_CONTENT_TRUST_REPOSITORY_PASSPHRASE="mypassphrase123"

$ docker trust sign registry.example.com/admin/demo:1
Signing and pushing trust data for local image registry.example.com/admin/demo:1, may overwrite remote trust data
The push refers to repository [registry.example.com/admin/demo]
428c97da766c: Layer already exists
2: digest: sha256:1a6fd470b9ce10849be79e99529a88371dff60c60aab424c077007f6979b4812 size: 524
Signing and pushing trust metadata
Successfully signed registry.example.com/admin/demo:1
```

## 콘텐츠 신뢰로 빌드하기

콘텐츠 신뢰로 빌드할 수도 있습니다. `docker build` 명령을 실행하기 전에 수동으로 또는 스크립트를 통해 환경 변수 `DOCKER_CONTENT_TRUST`를 설정해야 합니다. 아래의 간단한 Dockerfile을 생각해 보세요.

```dockerfile
# syntax=docker/dockerfile:1
FROM docker/trusttest:latest
RUN echo
```

`FROM` 태그는 서명된 이미지를 풀합니다. 로컬에 있지도 않고 서명되지도 않은 `FROM`이 있는 이미지는 빌드할 수 없습니다. `latest` 태그에 대한 콘텐츠 신뢰 데이터가 있으므로 다음 빌드는 성공해야 합니다.

```console
$  docker build -t docker/trusttest:testing .
Using default tag: latest
latest: Pulling from docker/trusttest

b3dbab3810fc: Pull complete
a9539b34a6ab: Pull complete
Digest: sha256:d149ab53f871
```

콘텐츠 신뢰가 활성화된 경우, 신뢰 데이터가 없는 태그에 의존하는 Dockerfile로 빌드하면 빌드 명령이 실패합니다.

```console
$  docker build -t docker/trusttest:testing .
unable to process Dockerfile: No trust data for notrust
```

## 관련 정보

* [콘텐츠 신뢰의 위임](trust_delegation.md)
* [Docker의 콘텐츠 신뢰](index.md)
* [콘텐츠 신뢰 키 관리하기](trust_key_mng.md)
* [콘텐츠 신뢰 샌드박스에서 실습하기](trust_sandbox.md)
