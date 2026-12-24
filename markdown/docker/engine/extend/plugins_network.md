<!-- 원문: https://docs.docker.com/engine/extend/plugins_network/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 네트워크 드라이버 플러그인

이 문서는 Docker Engine에서 일반적으로 사용할 수 있는 Docker Engine 네트워크 드라이버 플러그인을 설명합니다. Docker Engine이 관리하는 플러그인에 대한 정보를 보려면 [Docker Engine 플러그인 시스템](index.md)을 참고하세요.

Docker Engine 네트워크 플러그인을 사용하면 VXLAN, IPVLAN, MACVLAN이나 완전히 다른 기술처럼 다양한 네트워킹 기술을 지원하도록 Engine 배포를 확장할 수 있습니다. 네트워크 드라이버 플러그인은 LibNetwork 프로젝트를 통해 지원됩니다. 각 플러그인은 Engine과 플러그인 인프라를 공유하는 LibNetwork의 "원격 드라이버"로 구현됩니다. 사실상 네트워크 드라이버 플러그인은 다른 플러그인과 같은 방식으로 활성화되고 같은 종류의 프로토콜을 사용합니다.

## 네트워크 플러그인과 Swarm 모드

[레거시 플러그인](https://docs.docker.com/engine/extend/legacy_plugins/)은 Swarm 모드에서 동작하지 않습니다. 그러나 [v2 플러그인 시스템](index.md)을 사용해 작성한 플러그인은 각 Swarm 워커 노드에 설치되어 있으면 Swarm 모드에서 동작합니다.

## 네트워크 드라이버 플러그인 사용하기

네트워크 드라이버 플러그인을 설치하고 실행하는 방법은 플러그인마다 다릅니다. 따라서 플러그인 개발자가 제공한 안내에 따라 플러그인을 설치하세요.

그러나 일단 실행되면 네트워크 드라이버 플러그인은 내장 네트워크 드라이버와 똑같이, 네트워크 관련 Docker 명령에서 드라이버로 지정해 사용합니다. 예를 들면 다음과 같습니다.

```console
$ docker network create --driver weave mynet
```

일부 네트워크 드라이버 플러그인은 [플러그인](https://docs.docker.com/engine/extend/legacy_plugins/)에 나열되어 있습니다.

이제 `mynet` 네트워크는 `weave`가 소유하므로, 해당 네트워크를 참조하는 이후 명령은 플러그인으로 전송됩니다.

```console
$ docker run --network=mynet busybox top
```

## 네트워크 플러그인 찾기

네트워크 플러그인은 서드 파티가 작성하며, 해당 서드 파티가 [Docker Hub](https://hub.docker.com/search?q=&type=plugin)나 자신의 사이트에 게시합니다.

## 네트워크 플러그인 작성하기

네트워크 플러그인은 [Docker 플러그인 API](plugin_api.md)와 네트워크 플러그인 프로토콜을 구현합니다.

## 네트워크 플러그인 프로토콜

네트워크 드라이버 프로토콜은 플러그인 활성화 호출과 함께 libnetwork의 일부로 문서화되어 있습니다. [https://github.com/moby/moby/blob/master/daemon/libnetwork/docs/remote.md](https://github.com/moby/moby/blob/master/daemon/libnetwork/docs/remote.md)를 참고하세요.
