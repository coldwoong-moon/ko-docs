<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/set-up-nats-for-high-availability/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 고가용성을 위한 NATS 설정하기

!!! note

    내장 NATS는 현재 [공개 미리 보기](https://grafana.com/docs/release-life-cycle/) 상태입니다.

# 고가용성을 위한 NATS 설정하기

고가용성(HA) 구성에서 모든 Grafana 인스턴스는 다른 인스턴스가 공유 데이터베이스에 기록하는 변경 사항을 알아내야 합니다.
기본적으로 각 인스턴스는 이러한 변경 사항을 확인하기 위해 초당 여러 번 데이터베이스를 폴링하며, 변경 사항을 감시하는 Grafana의 각 부분은 자체 폴러를 실행합니다.
대규모 클러스터에서는 이 폴링이 데이터베이스 부하의 상당 부분을 차지하게 됩니다.

대신 Grafana는 각 Grafana 프로세스 안에서 내장 NATS 메시지 버스를 실행할 수 있습니다.
인스턴스는 서로 연결되고 모든 인스턴스가 자신의 쓰기를 버스에 알리므로, 다른 인스턴스는 쓰기를 찾기 위해 더 이상 데이터베이스를 폴링하지 않습니다.

내장 NATS는 단일 인스턴스에서도 작동하며, 같은 `[nats] enabled = true`로 켭니다.
그러면 인스턴스는 데이터베이스를 폴링하는 대신 프로세스 내 버스에서 감시(watch)를 제공합니다.
SQLite에서는 클러스터 포트를 열지 않으므로 이 페이지의 TLS 및 네트워크 섹션이 적용되지 않습니다.
MySQL 또는 PostgreSQL에서는 피어가 없어도 클러스터 포트를 열어 인스턴스가 추가될 때를 대비하므로, 클러스터와 마찬가지로 네트워크 섹션을 따르세요.

이 페이지에서는 HA 클러스터에서 내장 NATS를 켜는 방법, 인스턴스 간 트래픽을 보호하는 방법, 열어야 할 네트워크 포트, Grafana에서 달라지는 점을 설명합니다.

!!! note

    내장 NATS는 Grafana 13.4 이상에서 이 페이지의 `[nats]` 설정을 통해 사용할 수 있습니다.
    기본적으로 꺼져 있습니다.
    프로덕션에서 켜기 전에 비프로덕션 클러스터에서 테스트하고, [GitHub 이슈](https://github.com/grafana/grafana/issues/new/choose)로 의견을 공유해 주세요.

## 시작하기 전에

내장 NATS를 켜기 전에 다음을 갖추었는지 확인합니다.

- **HA 클러스터:** [고가용성을 위한 Grafana 설정하기](set-up-for-high-availability.md)에 설명된 대로 MySQL 또는 PostgreSQL 데이터베이스를 공유하는 둘 이상의 Grafana 인스턴스.
- **모든 곳에서 같은 Grafana 버전:** 모든 인스턴스가 Grafana 13.4 이상을 실행해야 합니다.
    내장 NATS를 실행하지 않는 인스턴스는 자신의 쓰기를 버스에 알리지 않습니다.
- **인스턴스 간 네트워크 접근:** 모든 인스턴스가 TCP 포트 `6222`로 다른 모든 인스턴스에 도달할 수 있어야 합니다.
    [인스턴스 간 클러스터 포트 열기](#open-the-cluster-port-between-instances)를 참고하세요.

## 내장 NATS의 작동 방식

내장 NATS를 켜면 클러스터의 인스턴스들이 서로 NATS 클러스터를 구성합니다.
별도의 NATS 서버를 실행하거나 업그레이드하지 않아도 됩니다.

- **자동 검색:** 인스턴스는 공유 데이터베이스를 통해 서로를 찾으므로 피어 목록이나 시드 주소를 설정하지 않아도 됩니다.
- **인스턴스 간 라우트:** 각 인스턴스는 클러스터 포트(기본값 `6222`)로 모든 피어에 연결합니다.
    SQLite를 사용하는 단일 인스턴스는 클러스터 포트를 열지 않습니다.
- **공유되고 암호화된 라우트 자격 증명:** Grafana는 무작위 라우트 자격 증명을 만들고, 다른 Grafana 비밀과 마찬가지로 Secrets Manager로 암호화하여 저장합니다.
    클러스터 포트는 이 자격 증명이 없는 라우트를 거부하므로, 모든 인스턴스가 같은 `[secrets_manager]` 암호화 공급자와 키를 사용해야 합니다.
- **프로세스 내 클라이언트 전용:** Grafana는 프로세스 안에서 자체 내장 서버에 연결하므로 클라이언트 포트 `4222`는 닫힌 상태로 유지됩니다.
- **알림:** 커밋된 쓰기마다, 쓰기를 수행한 인스턴스가 리소스 키와 버전 등 다른 인스턴스에 필요한 메타데이터를 담은 알림을 게시합니다.

## NATS를 켜면 달라지는 점

대시보드와 폴더 같은 리소스의 변경 사항을 감시하는 Grafana의 각 부분은 데이터베이스를 폴링하는 대신 버스에서 변경 사항을 알아냅니다.
여기에는 watch API 클라이언트와 Git Sync 같은 기타 소비자가 포함됩니다.

- **감시를 위한 데이터베이스 폴링 없음:** 각 소비자는 버스를 구독하고 알림이 가리키는 행만 읽습니다.
    `enabled = false` 또는 `notifier = false`이면 감시는 이전과 같이 데이터베이스를 폴링합니다.
- **이벤트 누락 대신 감시 만료:** NATS는 각 알림을 최대 한 번 전달합니다.
    Grafana가 누락 구간을 감지하거나 클라이언트가 버스에서 처리할 수 없는 지점부터 감시를 재개하면, Grafana는 `Expired` 오류(HTTP 상태 `410`)로 감시를 종료하고 클라이언트는 목록을 다시 조회합니다.

## 내장 NATS 켜기

모든 인스턴스의 설정 파일에 다음 설정을 추가하거나 `GF_NATS_ENABLED=true` 환경 변수를 설정합니다.

```ini
[nats]
enabled = true
```

이 설정만으로 각 인스턴스는 데이터베이스를 공유하는 다른 인스턴스와 합류하고, 데이터베이스를 폴링하는 대신 버스에서 통합 저장소 감시를 제공합니다.
클러스터 포트는 모든 인터페이스에서 수신 대기하며, 각 인스턴스는 [피어가 연결할 주소 선택하기](#choose-the-address-that-peers-connect-to)에 설명된 대로 Grafana가 감지한 주소를 알립니다.

[인스턴스 간 클러스터 포트 열기](#open-the-cluster-port-between-instances)에 설명된 대로 인스턴스 간에 클러스터 포트를 엽니다.

클러스터 TLS가 없으면 라우트 자격 증명이 네트워크에서 평문으로 전송되며, 트래픽을 관찰할 수 있는 사람은 누구나 이를 재사용할 수 있습니다.
이 경우 Grafana는 시작할 때 경고를 로그에 남깁니다.
[클러스터 TLS](#encrypt-traffic-between-instances)를 켜거나 클러스터 포트를 Grafana 인스턴스로 제한하세요.

이미 실행 중인 클러스터에 내장 NATS를 추가한다면 [실행 중인 클러스터에서 NATS 켜기](#turn-on-nats-in-a-running-cluster)를 참고하세요.

모든 설정에 대한 설명은 설정 레퍼런스의 [`[nats]`](configure-grafana/index.md#nats)를 참고하세요.

## 실행 중인 클러스터에서 NATS 켜기

롤링 재시작 한 번으로 내장 NATS를 켤 수 있습니다.
재시작하는 동안 이미 버스에서 감시를 제공하는 인스턴스는 아직 버스에 게시하지 않는 인스턴스의 쓰기를 보지 못합니다.
해당 인스턴스의 감시 클라이언트는 목록을 다시 조회할 때, 늦어도 `notifier_watch_max_age`(기본값 `1h`)가 지나면 놓친 쓰기를 보게 됩니다.

이러한 공백을 피하려면 두 차례의 재시작으로 내장 NATS를 켭니다.

1. 모든 인스턴스에서 `enabled = true`를 `notifier = false`와 함께 설정합니다.
    인스턴스를 한 번에 하나씩 다시 시작합니다.
    인스턴스는 자신의 쓰기를 게시하고 NATS 클러스터를 구성하지만, 감시는 여전히 데이터베이스를 폴링합니다.
1. [NATS 클러스터 확인하기](#check-the-nats-cluster)에 설명된 대로 모든 인스턴스에서 `grafana_nats_embedded_server_routes`가 인스턴스 수에서 1을 뺀 값인지 확인합니다.
1. 모든 인스턴스에서 `notifier = false`를 제거합니다.
    인스턴스를 한 번에 하나씩 다시 시작합니다.

클러스터 TLS를 사용하는 인스턴스와 사용하지 않는 인스턴스는 서로 연결할 수 없습니다.
이미 버스에서 감시를 제공하는 클러스터에서 클러스터 TLS를 켜려면, 한 번에 한 인스턴스씩 세 차례 재시작합니다.

1. 모든 인스턴스에서 TLS 설정은 변경하지 않고 `notifier = false`를 설정하여 감시가 데이터베이스를 폴링하게 합니다.
1. 모든 인스턴스에서 [인스턴스 간 트래픽 암호화하기](#encrypt-traffic-between-instances)에 설명된 대로 클러스터 TLS를 설정합니다.
1. 모든 인스턴스에서 `grafana_nats_embedded_server_routes`가 인스턴스 수에서 1을 뺀 값인지 확인한 다음, 모든 인스턴스에서 `notifier = false`를 제거합니다.

데이터베이스 폴링으로 되돌리려면 `notifier = false`를 설정하고 인스턴스를 다시 시작합니다.

## 피어가 연결할 주소 선택하기

각 인스턴스는 피어가 자신의 클러스터 포트에 도달하기 위해 접속할 호스트를 알립니다.
Grafana는 다음 순서로 호스트를 고릅니다.

1. **`advertise_address`:** 설정하면 Grafana는 이 호스트 이름 또는 IP 주소를 알립니다.
    Grafana는 항상 `cluster_port`를 알리므로 포트를 포함하지 마세요.
1. **구체적인 `listen_address`:** `listen_address`가 `10.0.1.11`과 같은 구체적인 주소이면 Grafana는 그 주소를 알립니다.
1. **감지된 주소:** 클러스터 포트가 기본값 `0.0.0.0`과 같은 와일드카드 주소에서 수신 대기하면, Grafana는 작동 중이며 루프백 인터페이스가 아닌 네트워크 인터페이스의 첫 번째 IPv4 주소를 알립니다.
    Grafana는 시작할 때 감지된 주소를 로그에 남깁니다.

기본값을 사용하면 모든 인스턴스가 같은 설정 파일을 사용할 수 있습니다.
컨테이너나 Kubernetes Pod에서 감지된 주소는 컨테이너의 네트워크 인터페이스 주소입니다.

감지된 주소가 잘못된 경우 각 인스턴스에 `advertise_address`를 설정합니다. 예를 들어 호스트에 네트워크 인터페이스가 여러 개 있거나, 인스턴스가 네트워크 주소 변환을 통해 서로 도달하거나, 인스턴스가 IPv6를 사용하는 경우입니다.

## 인스턴스 간 트래픽 암호화하기

기본적으로 클러스터 포트의 인스턴스 간 연결은 라우트 자격 증명으로 인증되지만 암호화되지는 않습니다.
연결을 암호화하려면 상호 TLS를 설정합니다. 모든 인스턴스가 인증 기관(CA)이 서명한 인증서를 제시하고, 같은 CA를 기준으로 각 피어의 인증서를 검증합니다.

```ini
[nats]
cluster_tls_cert_path = /etc/grafana/nats/tls.crt
cluster_tls_key_path = /etc/grafana/nats/tls.key
cluster_tls_ca_path = /etc/grafana/nats/ca.crt
```

각 설정의 역할은 다음과 같습니다.

- **`cluster_tls_cert_path`:** 이 인스턴스가 피어에 제시하는 PEM 인코딩 인증서입니다.
- **`cluster_tls_key_path`:** 인증서의 PEM 인코딩 개인 키이며, 암호가 없어야 합니다.
- **`cluster_tls_ca_path`:** 피어 인증서에 서명해야 하는 PEM 인코딩 CA 인증서입니다.
    이 파일에는 여러 CA 인증서가 들어 있을 수 있습니다.

세 설정을 모두 함께 지정합니다.
일부만 설정하거나 Grafana가 파일을 읽거나 로드할 수 없으면 Grafana가 오류와 함께 시작에 실패합니다.
클러스터 TLS가 켜져 있으면 각 인스턴스는 피어에 `tls://` 라우트를 알리며, 라우트 자격 증명은 TLS 안에서만 네트워크로 전송됩니다.

클러스터의 모든 인스턴스는 같은 모드를 사용해야 합니다.
클러스터 TLS를 사용하는 인스턴스와 사용하지 않는 인스턴스는 서로 연결할 수 없습니다.
이미 버스에서 감시를 제공하는 클러스터에서 클러스터 TLS를 켜려면 [실행 중인 클러스터에서 NATS 켜기](#turn-on-nats-in-a-running-cluster)를 따르세요.

### 인증서 요구 사항

각 인스턴스의 인증서는 다음 요구 사항을 충족해야 합니다.

- **CA의 서명:** 모든 인스턴스의 `cluster_tls_ca_path`에 있는 CA로 인증서를 검증할 수 있어야 합니다.
- **서버 및 클라이언트 용도:** 인증서는 `serverAuth`와 `clientAuth` 확장 키 용도를 포함하여 서버 인증과 클라이언트 인증을 모두 허용해야 합니다.
    각 인스턴스는 피어의 연결을 수락하고 피어에 접속하기도 합니다.
- **일치하는 이름:** 인증서의 주체 대체 이름(SAN)은 이 인스턴스가 피어에 알리는 호스트와 일치해야 합니다.
    호스트 이름에는 DNS SAN을, Grafana가 감지한 주소를 포함한 IP 주소에는 IP SAN을 사용합니다.
- **TLS 1.2 이상:** Grafana는 클러스터 포트에서 이전 TLS 버전을 허용하지 않습니다.

컨테이너가 다시 시작되거나 스케일 세트 또는 자동 확장 그룹의 가상 머신이 교체될 때처럼 인스턴스 IP 주소가 변경된다면, 각 인스턴스로 확인되는 DNS 이름을 `advertise_address`로 설정하고 그 이름으로 인증서를 발급합니다.

모든 인스턴스에 자체 인증서를 제공하거나, `*.grafana.example.internal`과 같은 와일드카드 DNS SAN처럼 SAN이 모든 인스턴스의 이름을 포함하는 인증서 하나를 공유할 수 있습니다.
가상 머신에서는 비밀 저장소나 인증서 서비스의 에이전트가 각 머신에 인증서 파일을 쓰고 교체할 때 바꿔 줄 수 있으며, Grafana는 재시작하지 않고 새 파일을 로드합니다.

다음 명령은 OpenSSL로 CA와 한 인스턴스의 인증서를 만드는 한 가지 방법을 보여 줍니다.
프로덕션 인증서에는 조직의 인증서 도구를 사용하세요.

```sh
openssl req -x509 -newkey rsa:4096 -nodes -days 3650 \
  -subj "/CN=Grafana NATS CA" -keyout ca.key -out ca.crt

openssl req -newkey rsa:2048 -nodes \
  -subj "/CN=<INSTANCE_NAME>" -keyout tls.key -out tls.csr

cat > tls.ext <<EOF
subjectAltName = DNS:<INSTANCE_DNS_NAME>, IP:<INSTANCE_IP>
extendedKeyUsage = serverAuth, clientAuth
EOF

openssl x509 -req -in tls.csr -CA ca.crt -CAkey ca.key -CAcreateserial \
  -days 365 -extfile tls.ext -out tls.crt
```

다음 자리 표시자를 바꿉니다.

- _`<INSTANCE_NAME>`_: 인스턴스의 이름(예: `grafana-1`).
- _`<INSTANCE_DNS_NAME>`_: 인스턴스가 알리는 호스트 이름(예: `grafana-1.example.internal`).
    인스턴스가 IP 주소를 알린다면 `DNS:` 항목을 제거합니다.
- _`<INSTANCE_IP>`_: 인스턴스가 알리는 IP 주소(예: `10.0.1.11`).
    인스턴스가 호스트 이름을 알린다면 `IP:` 항목을 제거합니다.

`ca.crt`, `tls.crt`, `tls.key`를 인스턴스에 복사합니다.
`ca.key`는 Grafana 호스트에 두지 마세요.

### 인증서 교체하기

Grafana는 15초마다 세 인증서 파일을 확인하고 변경되면 다시 로드하므로 Grafana를 다시 시작할 필요가 없습니다.
인스턴스 간의 새 연결은 새 인증서를 사용하고, 이미 맺어진 연결은 TLS 세션을 유지합니다.
Grafana는 다시 로드할 때마다 `reloaded nats cluster tls certificates`를 로그에 남깁니다.

새 파일을 읽을 수 없거나 새 파일이 유효한 인증서, 키, CA를 이루지 않으면 Grafana는 오류를 로그에 남기고 현재 인증서를 유지합니다.
예를 들어 지금까지 인증서와 키 중 하나만 교체되어 서로 일치하지 않을 때 이런 일이 발생합니다.
Grafana는 파일이 변경된 후 다시 시도합니다.

연결을 끊지 않고 CA를 교체하려면 세 단계로 진행합니다.

1. 모든 인스턴스의 `cluster_tls_ca_path`에 새 CA 인증서를 추가하여 파일에 두 CA 인증서가 모두 들어 있게 합니다.
1. 모든 인스턴스의 인증서와 키를 새 CA가 서명한 것으로 교체합니다.
1. 모든 인스턴스의 `cluster_tls_ca_path`에서 이전 CA 인증서를 제거합니다.

다음 단계를 시작하기 전에 모든 인스턴스가 파일을 다시 로드할 때까지 기다립니다.

## 라우트 자격 증명 교체하기

라우트 자격 증명을 교체하려면 데이터베이스에서 해당 행을 삭제하고 모든 인스턴스를 다시 시작합니다.

```sql
DELETE FROM secret_encrypted_value WHERE namespace = 'default' AND name = 'nats:grafana.route-credential';
```

가장 먼저 시작하는 인스턴스가 새 자격 증명을 만들고, 다른 인스턴스는 시작할 때 이를 읽습니다.
이전 자격 증명을 사용하는 인스턴스와 새 자격 증명을 사용하는 인스턴스는 서로 연결할 수 없으므로, 인스턴스를 연달아 빠르게 다시 시작하세요.

Secrets Manager 암호화 키를 교체할 때는 자격 증명을 교체할 필요가 없습니다. Secrets Manager가 다른 비밀과 함께 자격 증명을 다시 암호화하기 때문입니다.

## 인스턴스 간 클러스터 포트 열기

인스턴스는 `cluster_port`(기본값 TCP 포트 `6222`)로 서로 연결합니다.
다른 Grafana 인스턴스에서 이 포트로 들어오는 인바운드 TCP 트래픽만 허용하세요.
로드 밸런서를 통하거나 인터넷에 이 포트를 노출하지 마세요.
클러스터 TLS가 없을 때는 포트를 제한하는 것이 라우트 자격 증명을 다른 호스트로부터 보호하는 수단입니다.

Grafana는 프로세스 안에서 내장 서버에 연결하므로 클라이언트 포트 `4222`는 열 필요가 없습니다.

포트를 여는 방법은 인스턴스가 실행되는 위치에 따라 다릅니다.

- **AWS:** Grafana 인스턴스의 보안 그룹에 같은 보안 그룹에서 오는 TCP 포트 `6222`를 허용하는 인바운드 규칙을 추가합니다.
- **Azure:** Grafana 인스턴스의 네트워크 보안 그룹(NSG)에 Grafana 인스턴스의 서브넷 또는 애플리케이션 보안 그룹에서 오는 TCP 포트 `6222`를 허용하는 인바운드 보안 규칙을 추가합니다.
- **Kubernetes:** 네트워크 정책을 사용한다면 Grafana Pod 간에 TCP 포트 `6222`를 허용합니다.
    Grafana Helm 차트에서 `networkPolicy.enabled`가 `true`일 때 릴리스의 Grafana Pod 간에 클러스터 포트를 열려면 `networkPolicy.natsCluster.enabled: true`를 설정합니다.
    이 규칙은 `networkPolicy.natsCluster.port`(기본값 `6222`)를 사용합니다. `[nats] cluster_port`를 변경한다면 같은 포트로 설정하세요.
- **호스트 방화벽:** 다른 Grafana 인스턴스의 주소에서 오는 인바운드 TCP 포트 `6222`를 허용합니다.

인스턴스가 기본적으로 포트 `9094`를 사용하는 Alerting 고가용성을 위해 이미 서로 연결되어 있다면, 같은 종류의 규칙으로 `6222`를 엽니다.

## NATS 클러스터 확인하기

클러스터가 완전히 연결되었는지 확인하려면 모든 인스턴스에서 다음 메트릭을 살펴봅니다.

- **`grafana_nats_embedded_server_up`:** 내장 서버가 실행되는 동안 `1`입니다.
- **`grafana_nats_embedded_server_routes`:** 내장 서버가 연결된 다른 인스턴스의 수입니다.
    완전히 연결된 클러스터에서는 인스턴스 수에서 1을 뺀 값입니다.
- **`grafana_nats_publisher_connection_status` 및 `grafana_nats_subscriber_connection_status`:** Grafana가 버스에 연결되어 있는 동안 `1`입니다.

다음 메트릭은 감시에 도달하지 못한 알림을 집계하며 `0`으로 유지되어야 합니다.

- **`grafana_nats_publisher_publish_errors_total`:** Grafana가 게시하지 못한 알림입니다.
- **`grafana_storage_server_nats_notifier_dropped_events_total`:** 전달되기 전에 삭제된 알림이며, `reason`별로 집계됩니다.
- **`grafana_storage_server_sql_watch_missing_events_total`:** SQL 백엔드가 감시에 전달하지 못한 쓰기이며, `reason`별로 집계됩니다.
    발생할 때마다 열려 있는 감시가 만료됩니다.

## 내장 NATS 문제 해결하기

다음 섹션에서는 일반적인 문제와 이를 가리키는 로그 메시지를 설명합니다.
내장 NATS 서버는 TLS 핸드셰이크 실패나 거부된 라우트 같은 자체 경고와 오류를 `infra.nats.server` 로거로 보고합니다.

### 인스턴스가 피어에 연결되지 않음

`grafana_nats_embedded_server_routes`가 인스턴스 수에서 1을 뺀 값보다 작으면 다음을 확인하세요.

- **클러스터 포트:** `Error trying to connect to route`와 같은 오류는 피어의 클러스터 포트에 도달할 수 없다는 뜻입니다.
    [인스턴스 간 클러스터 포트 열기](#open-the-cluster-port-between-instances)를 참고하세요.
- **알리는 주소:** `embedded nats advertising a loopback route url`은 다른 호스트의 인스턴스가 이 인스턴스에 도달할 수 없다는 뜻입니다.
    [피어가 연결할 주소 선택하기](#choose-the-address-that-peers-connect-to)에 설명된 대로 `listen_address` 또는 `advertise_address`를 설정합니다.
- **클러스터 TLS:** TLS 핸드셰이크 오류는 인증서가 [인증서 요구 사항](#certificate-requirements)을 충족하지 않거나 일부 인스턴스만 클러스터 TLS를 사용한다는 뜻입니다.
- **데이터베이스:** `started embedded nats server without clustering`은 인스턴스가 SQLite를 사용하거나 검색이 꺼져 있어 클러스터 포트를 열지 않는다는 뜻입니다.
    고가용성을 위해서는 MySQL 또는 PostgreSQL을 사용하세요.

### 클러스터링이 라우트 자격 증명을 기다림

- **`nats cluster routes wait for the route credential, but the stored credential cannot be decrypted`:** 이 인스턴스가 자격 증명을 만든 인스턴스와 다른 `[secrets_manager]` 암호화 공급자나 키를 사용합니다.
    모든 인스턴스에 같은 암호화 공급자와 키를 설정합니다.
    [라우트 자격 증명 교체하기](#rotate-the-route-credential)에 설명된 대로 자격 증명을 삭제하는 것은 Secrets Manager가 모든 인스턴스에서 새 비밀을 암호화할 수 있게 된 후에만 하세요. 그렇지 않으면 Grafana가 새 자격 증명도 만들 수 없습니다.
- **`nats cluster routes wait for the route credential`:** 데이터베이스에 도달할 수 없는 등의 이유로 Grafana가 시작할 때 라우트 자격 증명을 읽거나 만들지 못했습니다.
    Grafana는 백그라운드에서 다시 시도하고, 성공하면 `nats clustering enabled: the route credential is loaded`를 로그에 남깁니다.

### 설정이 적용되지 않음

- **`Watch setting has no effect`:** `notifier` 또는 `notifier_watch_max_age`를 설정했지만, `enabled = false`인 경우 등으로 실행 중인 스토리지 백엔드가 이를 무시합니다.
    메시지에 설정 이름과 이유가 표시됩니다.
- **`tls_*` 설정 무시됨:** 내장 모드에서 `tls_*` 설정은 외부 NATS 서버에만 적용되므로, Grafana는 이 설정이 무시된다는 경고를 로그에 남깁니다.
    인스턴스 간 트래픽을 암호화하려면 `cluster_tls_*` 설정을 사용하세요.

### 라우트 자격 증명이 네트워크에서 평문으로 전송됨

`nats cluster port listens beyond loopback without cluster TLS`는 클러스터 TLS 없이 다른 호스트에서 클러스터 포트에 도달할 수 있다는 뜻입니다.
[클러스터 TLS](#encrypt-traffic-between-instances)를 켜거나 클러스터 포트를 Grafana 인스턴스로 제한하세요.

### 내장 서버 살펴보기

`nats` 명령줄 도구로 내장 서버를 살펴보려면 `client_listen = true`를 설정합니다.
이 설정은 TLS나 인증 없이 `client_listen_address`(`127.0.0.1`)에서 `client_port`(`4222`)를 열므로, 루프백으로 유지하고 사용한 후에는 끄세요.

## 자체 NATS 서버 사용하기

이미 NATS 서버를 실행하고 있다면 내장 서버를 실행하는 대신 Grafana를 해당 서버에 연결할 수 있습니다.
`mode = external`을 설정하고 `client_urls`에 서버 URL을 나열합니다.
이 모드에서는 `cluster_*`, `listen_address`, `advertise_address` 설정이 적용되지 않습니다.

`auth_mode` 설정을 사용하여 Grafana가 NATS 서버에 인증하는 방법을 선택합니다.

- **`token`:** Grafana가 `token`의 값을 제시합니다.
- **`credentials`:** Grafana가 사용자 JWT와 그 시드가 담긴 NATS 자격 증명 파일(`.creds`)을 제시합니다.
    `credentials_file`을 설정하거나, 게시와 구독에 서로 다른 ID를 부여하려면 `publisher_credentials_file`과 `subscriber_credentials_file`을 설정합니다.

`tls_*` 설정을 사용하여 NATS 서버에 대한 연결을 암호화하고 검증합니다.
다음 예시는 토큰을 사용하여 TLS를 통해 외부 NATS 클러스터에 연결합니다.

```ini
[nats]
enabled = true
mode = external
client_urls = tls://<NATS_HOST_1>:4222,tls://<NATS_HOST_2>:4222
auth_mode = token
token = $__file{/etc/grafana/nats/token}
tls_enabled = true
tls_ca_cert_path = /etc/grafana/nats/ca.crt
```

_`<NATS_HOST_1>`_ 및 _`<NATS_HOST_2>`_ 자리에 NATS 서버의 호스트 이름을 넣습니다.
`$__file{}` 구문은 파일에서 토큰을 읽으므로 토큰이 설정 파일에 나타나지 않습니다.
자세한 내용은 [변수 확장](configure-grafana/index.md#variable-expansion)을 참고하세요.

## 다음 단계

클러스터에서 Grafana를 실행하는 방법에 대해 자세히 알아보려면 다음 리소스를 참고하세요.

- [고가용성을 위한 Grafana 설정하기](set-up-for-high-availability.md)
- [`[nats]` 설정 레퍼런스](configure-grafana/index.md#nats)
- [Grafana 구성하기](configure-grafana/index.md)
