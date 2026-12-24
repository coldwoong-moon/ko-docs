<!-- 원문: https://docs.docker.com/engine/network/drivers/none/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# None 네트워크 드라이버

컨테이너의 네트워킹 스택을 완전히 격리하려면 컨테이너를 시작할 때 `--network none` 플래그를 사용합니다. 컨테이너 안에는 루프백 장치만 만들어집니다.

다음 예는 `none` 네트워크 드라이버를 사용하는 `alpine` 컨테이너에서 `ip link show`의 출력을 보여 줍니다.

```console
$ docker run --rm --network none alpine:latest ip link show
1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN qlen 1000
    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00
```

`none` 드라이버를 사용하는 컨테이너에는 IPv6 루프백 주소가 구성되지 않습니다.

```console
$ docker run --rm --network none --name no-net-alpine alpine:latest ip addr show
1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN qlen 1000
    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00
    inet 127.0.0.1/8 scope host lo
       valid_lft forever preferred_lft forever
```

## 다음 단계

- [컨테이너의 관점에서 본 네트워킹](../index.md)에 대해 알아보세요.
- [호스트 네트워킹](host.md)에 대해 알아보세요.
- [브리지 네트워크](bridge.md)에 대해 알아보세요.
- [오버레이 네트워크](overlay.md)에 대해 알아보세요.
- [Macvlan 네트워크](macvlan.md)에 대해 알아보세요.
