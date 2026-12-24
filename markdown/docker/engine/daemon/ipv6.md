<!-- 원문: https://docs.docker.com/engine/daemon/ipv6/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# IPv6 네트워킹 사용하기

IPv6는 Linux 호스트에서 실행되는 Docker 데몬에서만 지원됩니다.

## IPv6 네트워크 만들기

- `docker network create`를 사용하는 방법:

    ```console
    $ docker network create --ipv6 ip6net
    ```

- IPv6 서브넷을 지정해 `docker network create`를 사용하는 방법:

    ```console
    $ docker network create --ipv6 --subnet 2001:db8::/64 ip6net
    ```

- Docker Compose 파일을 사용하는 방법:

    ```yaml
     networks:
       ip6net:
         enable_ipv6: true
         ipam:
           config:
             - subnet: 2001:db8::/64
    ```

!!! note "Note"

    이 예의 주소 `2001:db8::/64`는 [문서용으로 예약][wikipedia-ipv6-reserved]되어 있습니다. 유효한 IPv6 네트워크로 바꾸세요. 예를 들면 `fd00::/8`의 [고유 로컬 주소(ULA)][wikipedia-ipv6-ula] 서브넷을 사용할 수 있습니다.

이제 `ip6net` 네트워크에 연결되는 컨테이너를 실행할 수 있습니다.

```console
$ docker run --rm --network ip6net -p 80:80 traefik/whoami
```

IPv6와 IPv4 모두에서 80 포트를 게시합니다. curl을 실행해 IPv6 루프백 주소의 80 포트에 연결하면 IPv6 연결을 확인할 수 있습니다.

```console
$ curl http://[::1]:80
Hostname: ea1cfde18196
IP: 127.0.0.1
IP: ::1
IP: 172.17.0.2
IP: 2001:db8::2
IP: fe80::42:acff:fe11:2
RemoteAddr: [2001:db8::1]:37574
GET / HTTP/1.1
Host: [::1]
User-Agent: curl/8.1.2
Accept: */*
```

## 기본 브리지 네트워크에 IPv6 사용하기

다음 단계는 기본 브리지 네트워크에서 IPv6를 사용하는 방법을 보여 줍니다.

1. `/etc/docker/daemon.json`에 있는 Docker 데몬 구성 파일을 편집합니다. 다음 매개변수를 구성합니다.

    ```json
    {
      "ipv6": true,
      "fixed-cidr-v6": "2001:db8:1::/64"
    }
    ```

    !!! note "Note"

        이 예의 주소 `2001:db8:1::/64`는 [문서용으로 예약][wikipedia-ipv6-reserved]되어 있습니다. 유효한 IPv6 네트워크로 바꾸세요. 예를 들면 `fd00::/8`의 [고유 로컬 주소(ULA)][wikipedia-ipv6-ula] 서브넷을 사용할 수 있습니다.

    - `ipv6`는 기본 네트워크에서 IPv6 네트워킹을 활성화합니다.
    - `fixed-cidr-v6`는 기본 브리지 네트워크에 서브넷을 할당해 동적 IPv6 주소 할당을 활성화합니다.
    - `ip6tables`는 추가 IPv6 패킷 필터 규칙을 활성화해 네트워크 격리와 포트 매핑을 제공합니다. 기본적으로 활성화되어 있지만 비활성화할 수 있습니다.

2. 구성 파일을 저장합니다.
3. 변경 사항을 적용하려면 Docker 데몬을 다시 시작합니다.

    ```console
    $ sudo systemctl restart docker
    ```

이제 기본 브리지 네트워크에서 컨테이너를 실행할 수 있습니다.

```console
$ docker run --rm -p 80:80 traefik/whoami
```

IPv6와 IPv4 모두에서 80 포트를 게시합니다. IPv6 루프백 주소의 80 포트에 요청을 보내면 IPv6 연결을 확인할 수 있습니다.

```console
$ curl http://[::1]:80
Hostname: ea1cfde18196
IP: 127.0.0.1
IP: ::1
IP: 172.17.0.2
IP: 2001:db8:1::242:ac12:2
IP: fe80::42:acff:fe12:2
RemoteAddr: [2001:db8:1::1]:35558
GET / HTTP/1.1
Host: [::1]
User-Agent: curl/8.1.2
Accept: */*
```

## 동적 IPv6 서브넷 할당

`docker network create --subnet=<your-subnet>`을 사용해 사용자 정의 네트워크의 서브넷을 명시적으로 구성하지 않으면, 그 네트워크는 데몬의 기본 주소 풀을 대체 수단으로 사용합니다. `enable_ipv6`를 `true`로 설정해 Docker Compose 파일에서 만든 네트워크에도 적용됩니다.

Docker Engine의 `default-address-pools`에 IPv6 풀이 없고 `--subnet` 옵션도 지정하지 않은 상태에서 IPv6를 활성화하면 [고유 로컬 주소(ULA)][wikipedia-ipv6-ula]가 사용됩니다. 이 `/64` 서브넷에는 고유할 확률을 높이기 위해 Docker Engine이 임의로 생성한 ID를 기반으로 하는 40비트 전역 ID가 포함됩니다.

내장된 기본 주소 풀 구성은 [서브넷 할당](../network/index.md#subnet-allocation)에 나와 있습니다. IPv6 풀은 포함되어 있지 않습니다.

동적 주소 할당에 다른 IPv6 서브넷 풀을 사용하려면 다음을 포함하도록 데몬의 주소 풀을 수동으로 구성해야 합니다.

- 기본 IPv4 주소 풀
- 하나 이상의 자체 IPv6 풀

다음 예는 IPv4와 IPv6 풀이 있는 유효한 구성을 보여 주며, 두 풀 모두 256개의 서브넷을 제공합니다. 접두사 길이가 `/24`인 IPv4 서브넷은 `/16` 풀에서 할당됩니다. 접두사 길이가 `/64`인 IPv6 서브넷은 `/56` 풀에서 할당됩니다.

```json
{
  "default-address-pools": [
    { "base": "172.17.0.0/16", "size": 24 },
    { "base": "2001:db8::/56", "size": 64 }
  ]
}
```

!!! note "Note"

    이 예의 주소 `2001:db8::`은 [문서용으로 예약][wikipedia-ipv6-reserved]되어 있습니다. 유효한 IPv6 네트워크로 바꾸세요.

    기본 IPv4 풀은 기본 IPv6 [ULA][wikipedia-ipv6-ula] 네트워크와 비슷하게 사설 주소 범위에 속합니다.

`default-address-pools`에 대한 자세한 내용은 [서브넷 할당](../network/index.md#subnet-allocation)을 참고하세요.

[wikipedia-ipv6-reserved]: <https://en.wikipedia.org/wiki/Reserved_IP_addresses#IPv6>
[wikipedia-ipv6-ula]: <https://en.wikipedia.org/wiki/Unique_local_address>

## Docker 안의 Docker

`nftables` 대신 `xtables`(레거시 `iptables`)를 사용하는 호스트에서는 IPv6 Docker 네트워크를 만들기 전에 커널 모듈 `ip6_tables`를 로드해야 합니다. 일반적으로 Docker가 시작될 때 자동으로 로드됩니다.

하지만 최신 버전의 [공식 `docker` 이미지](https://hub.docker.com/_/docker)를 기반으로 하지 않는 Docker 안의 Docker를 실행한다면 호스트에서 `modprobe ip6_tables`를 실행해야 할 수 있습니다. 또는 데몬 옵션 `--ip6tables=false`를 사용해 컨테이너화된 Docker Engine의 `ip6tables`를 비활성화합니다.

## 다음 단계

- [네트워킹 개요](../network/index.md)
