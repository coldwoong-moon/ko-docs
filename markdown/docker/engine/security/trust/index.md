<!-- 원문: https://docs.docker.com/engine/security/trust/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker의 콘텐츠 신뢰

네트워크로 연결된 시스템 사이에서 데이터를 전송할 때 신뢰는 핵심적인 문제입니다. 특히 인터넷처럼 신뢰할 수 없는 매체로 통신할 때는 시스템이 다루는 모든 데이터의 무결성과 게시자를 보장하는 것이 매우 중요합니다. Docker Engine을 사용해 이미지(데이터)를 공개 또는 비공개 레지스트리로 푸시하고 풀합니다. 콘텐츠 신뢰를 사용하면 어떤 채널을 통해서든 레지스트리에서 받은 모든 데이터의 무결성과 게시자를 모두 검증할 수 있습니다.

## Docker 콘텐츠 신뢰(DCT) 소개

Docker 콘텐츠 신뢰(Docker Content Trust, DCT)는 원격 Docker 레지스트리와 주고받는 데이터에 디지털 서명을 사용하는 기능을 제공합니다. 이 서명을 통해 클라이언트 측이나 런타임에서 특정 이미지 태그의 무결성과 게시자를 검증할 수 있습니다.

DCT를 통해 이미지 게시자는 이미지에 서명할 수 있고, 이미지 소비자는 자신이 풀하는 이미지가 서명되었는지 확인할 수 있습니다. 게시자는 콘텐츠에 수동으로 서명하는 개인이나 조직일 수도 있고, 릴리스 프로세스의 일부로 콘텐츠에 서명하는 자동화된 소프트웨어 공급망일 수도 있습니다.

!!! warning "Warning"

    Docker 콘텐츠 신뢰(DCT)는 폐기되는 중입니다. `notary.docker.io`의 Notary v1 서비스는 2026년 12월 8일에 종료됩니다. 자세한 내용은 [Docker 콘텐츠 신뢰(DCT)](https://docs.docker.com/retired/#docker-content-trust-dct)를 참고하세요.

### 이미지 태그와 DCT

개별 이미지 레코드에는 다음과 같은 식별자가 있습니다.

```text
[REGISTRY_HOST[:REGISTRY_PORT]/]REPOSITORY[:TAG]
```

특정 이미지 `REPOSITORY`는 여러 태그를 가질 수 있습니다. 예를 들어 `latest`와 `3.1.2`는 모두 `mongo` 이미지의 태그입니다. 이미지 게시자는 빌드할 때마다 이미지를 변경하면서 이미지와 태그 조합을 여러 번 빌드할 수 있습니다.

DCT는 이미지의 `TAG` 부분과 연결됩니다. 각 이미지 저장소에는 이미지 게시자가 이미지 태그에 서명하는 데 사용하는 키 집합이 있습니다. 어떤 태그에 서명할지는 이미지 게시자가 재량으로 결정합니다.

이미지 저장소에는 서명된 태그가 있는 이미지와 서명되지 않은 태그가 있는 이미지가 함께 있을 수 있습니다. 예를 들어 [Mongo 이미지 저장소](https://hub.docker.com/_/mongo/tags/)를 생각해 보세요. `latest` 태그는 서명되지 않고 `3.1.6` 태그는 서명되어 있을 수 있습니다. 이미지 태그에 서명할지 여부를 결정하는 것은 이미지 게시자의 책임입니다. 다음 그림에서는 일부 이미지 태그는 서명되어 있고 나머지는 서명되어 있지 않습니다.

![서명된 태그](../../../../../docker/engine/security/trust/images/tag_signing.png.webp)

게시자는 특정 태그에 서명할지 여부를 선택할 수 있습니다. 따라서 이름이 같더라도 서명되지 않은 태그의 콘텐츠와 서명된 태그의 콘텐츠가 일치하지 않을 수 있습니다. 예를 들어 게시자가 태그가 지정된 이미지 `someimage:latest`를 푸시하고 서명할 수 있습니다. 나중에 같은 게시자가 서명되지 않은 `someimage:latest` 이미지를 푸시할 수 있습니다. 이 두 번째 푸시는 마지막으로 서명되지 않은 `latest` 태그를 대체하지만 서명된 `latest` 버전에는 영향을 주지 않습니다. 어떤 태그에 서명할지 선택할 수 있으므로 게시자는 이미지에 공식적으로 서명하기 전에 서명되지 않은 버전을 반복해서 개선할 수 있습니다.

이미지 소비자는 DCT를 활성화해 자신이 사용하는 이미지가 서명되었는지 확인할 수 있습니다. 소비자가 DCT를 활성화하면 신뢰할 수 있는 이미지로만 풀, 실행, 빌드할 수 있습니다. DCT를 활성화하는 것은 레지스트리에 "필터"를 적용하는 것과 비슷합니다. 소비자는 서명된 이미지 태그만 "보며", 덜 바람직한 서명되지 않은 이미지 태그는 소비자에게 "보이지 않습니다".

![신뢰 보기](../../../../../docker/engine/security/trust/images/trust_view.png.webp)

DCT를 활성화하지 않은 소비자의 경우 Docker 이미지로 작업하는 방식에 달라지는 것이 없습니다. 서명 여부와 관계없이 모든 이미지가 보입니다.

### Docker 콘텐츠 신뢰 키

이미지 태그의 신뢰는 서명 키를 사용해 관리됩니다. DCT를 사용하는 작업이 처음 호출될 때 키 집합이 만들어집니다. 키 집합은 다음과 같은 종류의 키로 구성됩니다.

- 이미지 태그에 대한 DCT의 루트인 오프라인 키
- 태그에 서명하는 저장소 키 또는 태깅 키
- 저장소의 최신성에 대한 보안을 보장하는 타임스탬프 키처럼 서버가 관리하는 키

다음 이미지는 다양한 서명 키와 그 관계를 보여 줍니다.

![콘텐츠 신뢰 구성 요소](../../../../../docker/engine/security/trust/images/trust_components.png.webp)

!!! warning "Warning"

    루트 키는 한번 잃어버리면 복구할 수 없습니다. 다른 키를 잃어버린 경우 [Docker Hub 지원팀](mailto:hub-support@docker.com)에 이메일을 보내세요. 키를 잃어버리면 그 이전에 이 저장소의 서명된 태그를 사용한 모든 소비자도 수동으로 조치해야 합니다.

루트 키를 안전한 곳에 백업해야 합니다. 루트 키는 새 저장소를 만들 때만 필요하므로 하드웨어에 오프라인으로 저장하는 것이 좋습니다. 키를 보호하고 백업하는 방법에 대한 자세한 내용은 [DCT 키를 관리](trust_key_mng.md)하는 방법을 반드시 읽어 보세요.

## Docker 콘텐츠 신뢰로 이미지에 서명하기

Docker CLI에서는 `$ docker trust` 명령 구문으로 컨테이너 이미지에 서명하고 푸시할 수 있습니다. 이 기능은 Notary 기능 집합을 기반으로 구축되었습니다. 자세한 내용은 [Notary GitHub 저장소](https://github.com/theupdateframework/notary)를 참고하세요.

이미지에 서명하려면 먼저 Notary 서버가 연결된 Docker 레지스트리(예: Docker Hub)가 있어야 합니다. 방법은 [Notary 배포하기](deploying_notary.md)를 참고하세요.

Docker 이미지에 서명하려면 위임 키 쌍이 필요합니다. 이 키는 `$ docker trust key generate`를 사용해 로컬에서 생성하거나 인증 기관에서 생성할 수 있습니다.

먼저 위임 개인 키를 로컬 Docker 신뢰 저장소에 추가합니다. (기본적으로 `~/.docker/trust/`에 저장됩니다.) `$ docker trust key generate`로 위임 키를 생성하는 경우 개인 키가 로컬 신뢰 저장소에 자동으로 추가됩니다. 별도의 키를 가져오는 경우에는 `$ docker trust key load` 명령을 사용해야 합니다.

```console
$ docker trust key generate jeff
Generating key for jeff...
Enter passphrase for new jeff key with ID 9deed25:
Repeat passphrase for new jeff key with ID 9deed25:
Successfully generated and loaded private key. Corresponding public key available: /home/ubuntu/Documents/mytrustdir/jeff.pub
```

기존 키가 있는 경우에는 다음과 같이 합니다.

```console
$ docker trust key load key.pem --name jeff
Loading key from "key.pem"...
Enter passphrase for new jeff key with ID 8ae710e:
Repeat passphrase for new jeff key with ID 8ae710e:
Successfully imported key from key.pem
```

다음으로 위임 공개 키를 Notary 서버에 추가해야 합니다. 이는 Notary에서 GUN(Global Unique Name)이라고 하는 특정 이미지 저장소에만 적용됩니다. 해당 저장소에 위임을 처음 추가하는 경우 이 명령은 로컬 Notary 표준 루트 키를 사용해 저장소 초기화도 수행합니다. 저장소 초기화와 위임의 역할에 대해 자세히 알아보려면 [콘텐츠 신뢰의 위임](trust_delegation.md)으로 이동하세요.

```console
$ docker trust signer add --key cert.pem jeff registry.example.com/admin/demo
Adding signer "jeff" to registry.example.com/admin/demo...
Enter passphrase for new repository key with ID 10b5e94:
```

마지막으로 위임 개인 키를 사용해 특정 태그에 서명하고 레지스트리에 푸시합니다.

```console
$ docker trust sign registry.example.com/admin/demo:1
Signing and pushing trust data for local image registry.example.com/admin/demo:1, may overwrite remote trust data
The push refers to repository [registry.example.com/admin/demo]
7bff100f35cb: Pushed
1: digest: sha256:3d2e482b82608d153a374df3357c0291589a61cc194ec4a9ca2381073a17f58e size: 528
Signing and pushing trust metadata
Enter passphrase for signer key with ID 8ae710e:
Successfully signed registry.example.com/admin/demo:1
```

또는 키를 가져온 뒤 DCT 환경 변수를 내보내고 `$ docker push` 명령으로 이미지를 푸시할 수 있습니다.

```console
$ export DOCKER_CONTENT_TRUST=1

$ docker push registry.example.com/admin/demo:1
The push refers to repository [registry.example.com/admin/demo:1]
7bff100f35cb: Pushed
1: digest: sha256:3d2e482b82608d153a374df3357c0291589a61cc194ec4a9ca2381073a17f58e size: 528
Signing and pushing trust metadata
Enter passphrase for signer key with ID 8ae710e:
Successfully signed registry.example.com/admin/demo:1
```

태그나 저장소의 원격 신뢰 데이터는 `$ docker trust inspect` 명령으로 볼 수 있습니다.

```console
$ docker trust inspect --pretty registry.example.com/admin/demo:1

Signatures for registry.example.com/admin/demo:1

SIGNED TAG          DIGEST                                                             SIGNERS
1                   3d2e482b82608d153a374df3357c0291589a61cc194ec4a9ca2381073a17f58e   jeff

List of signers and their keys for registry.example.com/admin/demo:1

SIGNER              KEYS
jeff                8ae710e3ba82

Administrative keys for registry.example.com/admin/demo:1

  Repository Key:	10b5e94c916a0977471cc08fa56c1a5679819b2005ba6a257aa78ce76d3a1e27
  Root Key:	84ca6e4416416d78c4597e754f38517bea95ab427e5f95871f90d460573071fc
```

태그의 원격 신뢰 데이터는 `$ docker trust revoke` 명령으로 제거할 수 있습니다.

```console
$ docker trust revoke registry.example.com/admin/demo:1
Enter passphrase for signer key with ID 8ae710e:
Successfully deleted signature for registry.example.com/admin/demo:1
```

## Docker 콘텐츠 신뢰를 사용한 클라이언트 강제 적용

콘텐츠 신뢰는 Docker 클라이언트에서 기본적으로 비활성화되어 있습니다. 활성화하려면 `DOCKER_CONTENT_TRUST` 환경 변수를 `1`로 설정합니다. 그러면 서명이 포함되어 있지 않은 한 사용자가 태그가 지정된 이미지로 작업할 수 없습니다.

Docker 클라이언트에서 DCT가 활성화되면, 태그가 지정된 이미지를 다루는 `docker` CLI 명령에는 콘텐츠 서명이나 명시적인 콘텐츠 해시가 있어야 합니다. DCT와 함께 동작하는 명령은 다음과 같습니다.

* `push`
* `build`
* `create`
* `pull`
* `run`

예를 들어 DCT가 활성화된 상태에서 `docker pull someimage:latest`는 `someimage:latest`가 서명된 경우에만 성공합니다. 그러나 명시적인 콘텐츠 해시를 사용하는 작업은 해시가 존재하기만 하면 항상 성공합니다.

```console
$ docker pull registry.example.com/user/image:1
Error: remote trust data does not exist for registry.example.com/user/image: registry.example.com does not have trust data for registry.example.com/user/image

$ docker pull registry.example.com/user/image@sha256:d149ab53f8718e987c3a3024bb8aa0e2caadf6c0328f1d9d850b2a2a67f2819a
sha256:ee7491c9c31db1ffb7673d91e9fac5d6354a89d0e97408567e09df069a1687c1: Pulling from user/image
ff3a5c916c92: Pull complete
a59a168caba3: Pull complete
Digest: sha256:ee7491c9c31db1ffb7673d91e9fac5d6354a89d0e97408567e09df069a1687c1
Status: Downloaded newer image for registry.example.com/user/image@sha256:ee7491c9c31db1ffb7673d91e9fac5d6354a89d0e97408567e09df069a1687c1
```

## 관련 정보

* [콘텐츠 신뢰의 위임](trust_delegation.md)
* [콘텐츠 신뢰를 사용한 자동화](trust_automation.md)
* [콘텐츠 신뢰 키 관리하기](trust_key_mng.md)
* [콘텐츠 신뢰 샌드박스에서 실습하기](trust_sandbox.md)
