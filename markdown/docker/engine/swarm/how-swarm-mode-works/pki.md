<!-- 원문: https://docs.docker.com/engine/swarm/how-swarm-mode-works/pki/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 공개 키 인프라(PKI)로 Swarm 보안 관리하기

Docker에 내장된 Swarm 모드 공개 키 인프라(PKI) 시스템을 사용하면 컨테이너 오케스트레이션 시스템을 간단하고 안전하게 배포할 수 있습니다. Swarm의 노드는 상호 TLS(Transport Layer Security)를 사용해 Swarm의 다른 노드와의 통신을 인증, 인가, 암호화합니다.

`docker swarm init`을 실행해 Swarm을 만들면 Docker는 자신을 매니저 노드로 지정합니다. 기본적으로 매니저 노드는 새 루트 인증 기관(CA)과 키 쌍을 생성하며, 이는 Swarm에 참가하는 다른 노드와의 통신을 보호하는 데 사용됩니다. 원한다면 [docker swarm init](https://docs.docker.com/reference/cli/docker/swarm/init/) 명령의 `--external-ca` 플래그를 사용해 외부에서 생성한 루트 CA를 직접 지정할 수 있습니다.

매니저 노드는 Swarm에 노드를 추가로 참가시킬 때 사용할 토큰 두 개도 생성합니다. 하나는 워커 토큰이고 다른 하나는 매니저 토큰입니다. 각 토큰에는 루트 CA 인증서의 다이제스트와 무작위로 생성된 시크릿이 포함됩니다. 노드가 Swarm에 참가할 때, 참가하는 노드는 다이제스트를 사용해 원격 매니저의 루트 CA 인증서를 검증합니다. 원격 매니저는 시크릿을 사용해 참가하는 노드가 승인된 노드인지 확인합니다.

새 노드가 Swarm에 참가할 때마다 매니저는 노드에 인증서를 발급합니다. 인증서에는 인증서 일반 이름(CN) 아래에서 노드를 식별하는 무작위로 생성된 노드 ID와 조직 단위(OU) 아래의 역할이 들어 있습니다. 노드 ID는 현재 Swarm에서 노드의 수명 동안 암호학적으로 안전한 노드 신원으로 사용됩니다.

아래 다이어그램은 매니저 노드와 워커 노드가 최소 TLS 1.2를 사용해 통신을 암호화하는 방식을 보여 줍니다.

![TLS 다이어그램](../../../../../docker/engine/swarm/images/tls.webp)

아래 예는 워커 노드 인증서의 정보를 보여 줍니다.

```text
Certificate:
    Data:
        Version: 3 (0x2)
        Serial Number:
            3b:1c:06:91:73:fb:16:ff:69:c3:f7:a2:fe:96:c1:73:e2:80:97:3b
        Signature Algorithm: ecdsa-with-SHA256
        Issuer: CN=swarm-ca
        Validity
            Not Before: Aug 30 02:39:00 2016 GMT
            Not After : Nov 28 03:39:00 2016 GMT
        Subject: O=ec2adilxf4ngv7ev8fwsi61i7, OU=swarm-worker, CN=dw02poa4vqvzxi5c10gm4pq2g
...snip...
```

기본적으로 Swarm의 각 노드는 3개월마다 인증서를 갱신합니다. `docker swarm update --cert-expiry <TIME PERIOD>` 명령을 실행해 이 간격을 구성할 수 있습니다. 최소 교체 값은 1시간입니다. 자세한 내용은 [docker swarm update](https://docs.docker.com/reference/cli/docker/swarm/update/) CLI 레퍼런스를 참고하세요.

## CA 인증서 교체하기

!!! note "Note"

    이전에 Docker UCP로 알려졌던 MKE(Mirantis Kubernetes Engine)는 Swarm을 위한 외부 인증서 관리자 서비스를 제공합니다. MKE에서 Swarm을 실행한다면 CA 인증서를 수동으로 교체해서는 안 됩니다. 대신 인증서를 교체해야 하면 Mirantis 지원팀에 문의하세요.

클러스터 CA 키나 매니저 노드가 침해된 경우, 어떤 노드도 이전 루트 CA가 서명한 인증서를 더 이상 신뢰하지 않도록 Swarm 루트 CA를 교체할 수 있습니다.

`docker swarm ca --rotate`를 실행해 새 CA 인증서와 키를 생성합니다. 원한다면 `--ca-cert`와 `--external-ca` 플래그를 전달해 루트 인증서를 지정하고 Swarm 외부의 루트 CA를 사용할 수 있습니다. 또는 `--ca-cert`와 `--ca-key` 플래그를 전달해 Swarm이 사용할 정확한 인증서와 키를 지정할 수 있습니다.

`docker swarm ca --rotate` 명령을 실행하면 다음 작업이 순서대로 일어납니다.

1. Docker가 교차 서명된 인증서를 생성합니다. 즉 새 루트 CA 인증서의 한 버전이 이전 루트 CA 인증서로 서명됩니다. 이 교차 서명된 인증서는 모든 새 노드 인증서의 중간 인증서로 사용됩니다. 이렇게 하면 여전히 이전 루트 CA를 신뢰하는 노드도 새 CA가 서명한 인증서를 검증할 수 있습니다.

2. Docker는 모든 노드에 TLS 인증서를 즉시 갱신하라고 알리기도 합니다. 이 과정은 Swarm의 노드 수에 따라 몇 분이 걸릴 수 있습니다.

3. Swarm의 모든 노드가 새 CA가 서명한 새 TLS 인증서를 갖게 되면, Docker는 이전 CA 인증서와 키 자료를 잊고 모든 노드에 새 CA 인증서만 신뢰하라고 알립니다.

    이에 따라 Swarm의 참가 토큰도 변경됩니다. 이전 참가 토큰은 더 이상 유효하지 않습니다.

이 시점부터 발급되는 모든 새 노드 인증서는 새 루트 CA로 서명되며 중간 인증서를 포함하지 않습니다.

## 더 알아보기

* [노드](nodes.md)의 동작 방식을 읽어 보세요.
* Swarm 모드 [서비스](services.md)의 동작 방식을 알아보세요.
