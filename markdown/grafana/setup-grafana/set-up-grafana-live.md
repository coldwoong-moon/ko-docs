<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/set-up-grafana-live/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana Live 설정하기

Grafana Live는 이벤트가 발생하는 즉시 이벤트 데이터를 프런트엔드로 푸시하는 데 사용할 수 있는 실시간 메시징 엔진입니다.

예를 들어 대시보드 변경에 대한 알림이나 렌더링된 데이터의 새 프레임 등이 여기에 해당합니다. Live 기능은 여러 곳에서 페이지 새로고침이나 폴링을 없애는 데 도움이 되며, 사물 인터넷(IoT) 센서나 기타 실시간 데이터를 패널로 스트리밍할 수 있습니다.

!!! note

    여기서 `real-time`은 소프트 실시간을 뜻합니다. 네트워크 지연 시간, 가비지 컬렉션 주기 등으로 인해 메시지 전달이 최대 수백 밀리초 이상 지연될 수 있습니다.

## 개념

Grafana Live는 Pub/Sub 모델을 기반으로 지속적인 웹소켓 연결을 통해 클라이언트에 데이터를 전송합니다. Grafana 프런트엔드는 각 채널을 구독하여 해당 채널에 게시된 데이터를 받습니다. 한 페이지의 모든 구독은 단일 웹소켓 연결 안에서 다중화됩니다. Live 채널 이름에는 몇 가지 규칙이 있습니다. [Grafana Live 채널](#grafana-live-channel)을 참고하세요.

웹소켓과 같은 지속 연결을 대규모로 처리하려면 운영 체제와 인프라를 조정해야 할 수 있습니다. 그래서 Grafana Live는 기본적으로 최대 100개의 동시 연결을 지원합니다. 이 제한을 조정하는 방법에 대한 자세한 내용은 [Live 설정 섹션](#configure-grafana-live)을 참고하세요.

## 기능

데이터를 클라이언트에 실시간으로 전송할 수 있으면 데이터와 상호 작용하고 데이터를 시각화하는 새로운 길이 열립니다. 아래에서는 현재 지원되는 Grafana Live 기능을 설명합니다.

### 대시보드 변경 알림

대시보드 레이아웃이 변경되는 즉시 Grafana Live에 연결된 다른 기기에 자동으로 반영됩니다.

### 플러그인의 데이터 스트리밍

Grafana Live를 사용하면 백엔드 데이터 소스 플러그인이 프런트엔드 패널로 업데이트를 스트리밍할 수 있습니다.

데이터 소스 플러그인 채널에 Grafana는 `ds` 범위를 사용합니다. 데이터 소스 채널의 네임스페이스는 데이터 소스를 만들 때 Grafana가 발급하는 데이터 소스 고유 ID(UID)입니다. 경로는 플러그인 작성자가 자유롭게 선택할 수 있는 사용자 지정 문자열입니다(허용되는 기호로만 구성해야 합니다).

예를 들어 데이터 소스 채널은 `ds/<DATASOURCE_UID>/<CUSTOM_PATH>`와 같은 형태입니다.

자세한 내용은 [스트리밍 데이터 소스 백엔드 플러그인 만들기](https://grafana.com/tutorials/build-a-streaming-data-source-plugin/) 튜토리얼을 참고하세요.

Grafana 코어에 포함된 기본 스트리밍 예시는 생성된 데이터가 담긴 프레임을 패널로 스트리밍합니다. 이를 살펴보려면 새 패널을 만들고 `-- Grafana --` 데이터 소스를 가리키게 합니다. 그런 다음 `Live Measurements`를 선택하고 `plugin/testdata/random-20Hz-stream` 채널을 선택합니다.

### Telegraf의 데이터 스트리밍

새 API 엔드포인트 `/api/live/push/:streamId`를 사용하면 Telegraf에서 InfluxDB 라인 프로토콜 형식의 메트릭 데이터를 받을 수 있습니다. 이러한 메트릭은 Grafana 데이터 프레임으로 변환되어 채널에 게시됩니다.

**중요:** Telegraf에서 데이터를 스트리밍할 때 다음을 확인하세요.

- Telegraf 설정에서 데이터 형식이 `influx`로 설정되어 있음
- 타임스탬프가 나노초(Unix epoch 시간) 단위임

자세한 내용은 [Telegraf에서 Grafana로 메트릭 스트리밍하기](https://grafana.com/tutorials/stream-metrics-from-telegraf-to-grafana/) 튜토리얼을 참고하세요.

## Grafana Live 채널

Grafana Live는 PUB/SUB 서버이며, 클라이언트는 채널을 구독하여 해당 채널에 게시된 실시간 업데이트를 받습니다.

### 채널 구조

채널은 문자열 식별자입니다. Grafana에서 채널은 `/`로 구분된 세 부분으로 구성됩니다.

- 범위(scope)
- 네임스페이스(namespace)
- 경로(path)

예를 들어 채널 `grafana/dashboard/xyz`의 범위는 `grafana`, 네임스페이스는 `dashboard`, 경로는 `xyz`입니다.

현재 범위, 네임스페이스, 경로에는 ASCII 영숫자 기호(A-Z, a-z, 0-9), `_`(밑줄), `-`(대시)만 사용할 수 있습니다. 경로 부분에는 `/`, `.`, `=` 기호도 사용할 수 있습니다. 범위, 네임스페이스, 경로의 의미는 컨텍스트에 따라 다릅니다.

채널의 최대 길이는 160개 기호입니다.

범위는 Grafana에서 채널의 용도를 결정합니다. 예를 들어 데이터 소스 플러그인 채널에 Grafana는 `ds` 범위를 사용합니다. 대시보드 편집 알림과 같은 내장 기능에는 `grafana` 범위를 사용합니다.

네임스페이스의 의미는 범위에 따라 다릅니다. 예를 들어 `grafana` 범위의 경우 `dashboard`(즉, 대시보드 이벤트)와 같은 내장 실시간 기능의 이름일 수 있습니다.

채널의 마지막 부분인 경로에는 보통 사용자가 현재 보고 있는 대시보드의 ID와 같은 구체적인 리소스의 식별자가 포함됩니다. 하지만 경로는 무엇이든 될 수 있습니다.

채널은 가볍고 일시적입니다. 사용자가 구독하면 자동으로 만들어지고 마지막 사용자가 채널을 떠나는 즉시 제거됩니다.

### 데이터 형식

Live 채널로 전송되는 데이터는 엔드포인트에 따라 여러 형식을 지원합니다.

#### 웹소켓 채널

프런트엔드 클라이언트로의 실시간 스트리밍을 위해 웹소켓 채널로 전송되는 데이터는 **JSON으로 인코딩**해야 합니다. 이는 다음에 적용됩니다.

- 대시보드 변경 알림
- 데이터 소스 플러그인 스트리밍(`ds` 범위 채널)
- 사용자 지정 애플리케이션 채널

#### HTTP Push API

`/api/live/push/:streamId` 엔드포인트는 **InfluxDB 라인 프로토콜 형식**의 메트릭 데이터를 받습니다. 이는 Telegraf 같은 도구에서 메트릭을 스트리밍할 때 특히 유용합니다.

라인 프로토콜 형식은 다음 구조를 따릅니다.

```
<measurement>[,<tag_key>=<tag_value>[,<tag_key>=<tag_value>]] <field_key>=<field_value>[,<field_key>=<field_value>] [<timestamp>]
```

**중요:** 타임스탬프는 **나노초**(나노초 단위의 Unix epoch 시간)로 인코딩해야 합니다.

**예제:**

```
temperature,location=room1,sensor=A temp_celsius=23.5,humidity=45 1651498849000000000
```

이 예시에서 각 부분은 다음과 같습니다.

- `temperature`는 측정값(measurement) 이름입니다
- `location=room1`과 `sensor=A`는 태그입니다
- `temp_celsius=23.5`와 `humidity=45`는 필드입니다
- `1651498849000000000`은 나노초 단위의 타임스탬프입니다

HTTP Push API를 통해 데이터를 받으면 Grafana 데이터 프레임으로 자동 변환되고 시각화를 위해 적절한 채널에 게시됩니다.

InfluxDB 라인 프로토콜 형식에 대한 자세한 내용은 [InfluxDB 라인 프로토콜 문서](https://docs.influxdata.com/influxdb/v1.8/write_protocols/line_protocol_tutorial/)를 참고하세요.

## Grafana Live 설정하기

Grafana Live는 기본적으로 활성화되어 있습니다. Grafana v8.0에서는 Grafana 서버 인스턴스당 최대 연결 수에 엄격한 기본값이 적용됩니다.

### 최대 연결 수

Grafana Live는 지속 연결(현재는 웹소켓)을 사용하여 클라이언트에 실시간 업데이트를 전달합니다.

웹소켓은 HTTP Upgrade 요청으로 시작하여(Grafana의 나머지 부분과 같은 HTTP 포트 사용) 클라이언트와 서버 사이에서 웹소켓 프레임이 양방향으로 이동할 수 있는 TCP 모드로 전환되는 지속 연결입니다. 로그인한 사용자는 각각 브라우저 탭마다 하나씩 웹소켓 연결을 엽니다.

사용자가 Grafana와 맺을 수 있는 최대 웹소켓 연결 수는 기본적으로 100개로 제한됩니다. [max_connections](configure-grafana/index.md#max_connections) 옵션을 참고하세요.

이 제한을 늘리려면 서버와 인프라가 더 많은 연결을 처리할 수 있는지 확인하세요. 다음 섹션에서는 지속 연결, 특히 웹소켓 연결을 관리할 때 발생할 수 있는 몇 가지 일반적인 문제를 설명합니다.

### 요청 출처 확인

웹소켓 연결 하이재킹을 방지하기 위해 Grafana Live는 클라이언트가 HTTP Upgrade 요청으로 보낸 Origin 요청 헤더를 확인합니다. Origin 헤더가 없는 요청은 출처 확인 없이 통과합니다.

기본적으로 Live는 Origin 헤더가 설정된 [root_url](configure-grafana/index.md#root_url)(공개 Grafana URL)과 일치하는 연결을 허용합니다.

웹소켓 연결을 허용할 추가 출처 패턴 목록을 제공할 수 있습니다. 이렇게 하려면 Grafana Live 설정의 [allowed_origins](configure-grafana/index.md#allowed_origins) 옵션을 사용합니다.

#### 리소스 사용량

지속 연결은 각각 서버의 메모리를 일부 사용합니다. 현재는 일반적으로 연결당 약 50KB입니다. 따라서 RAM이 1GB인 서버는 최대 약 2만 개의 연결을 처리할 것으로 예상됩니다. 클라이언트와 서버는 연결을 유지하기 위해 서로 PING/PONG 프레임을 보내므로 활성 연결은 각각 추가 CPU 리소스를 소비합니다.

스트리밍 기능을 사용하면 CPU 사용량이 추가됩니다. 정확한 CPU 리소스 사용률은 Grafana Live 사용 패턴에 크게 좌우되므로 추정하기 어려울 수 있습니다.

#### 열린 파일 제한

각 웹소켓 연결은 Grafana가 실행되는 서버 머신에서 파일 디스크립터를 하나씩 사용합니다. 대부분의 운영 체제에서는 프로세스가 열 수 있는 최대 디스크립터 수의 기본 제한이 매우 낮습니다.

Unix에서 현재 제한을 보려면 다음을 실행합니다.

```
ulimit -n
```

Linux 시스템에서는 다음 명령으로 실행 중인 프로세스의 현재 제한을 확인할 수도 있습니다.

```
cat /proc/<PROCESS_PID>/limits
```

열린 파일 제한은 현재 서버가 처리할 수 있는 사용자 연결 수를 대략적으로 보여 줍니다.

이 제한을 늘리려면 널리 쓰이는 운영 체제에 대한 [이 안내](https://docs.riak.com/riak/kv/2.2.3/using/performance/open-files-limit.1.html)를 참고하세요.

#### 임시 포트 고갈

임시 포트 고갈 문제는 로드 밸런서(또는 리버스 프록시) 소프트웨어와 Grafana 서버 사이에서 발생할 수 있습니다. 예를 들어 서로 다른 Grafana 인스턴스 간에 요청/연결을 부하 분산하는 경우입니다. 단일 Grafana 서버 인스턴스에 직접 연결한다면 이 문제가 발생하지 않습니다.

이 문제는 각 TCP 연결이 OS에서 다음 네 부분으로 이루어진 튜플로 고유하게 식별되기 때문에 발생합니다.

```
source ip | source port | destination ip | destination port
```

기본적으로 로드 밸런서/서버 경계에서는 가능한 조합이 65535개로 제한됩니다. 하지만 실제로는 일부 OS 제한(예: Unix에서 `ip_local_port_range` sysctl 매개변수로 정의되는 사용 가능한 포트)과 TIME_WAIT 상태의 소켓 때문에 그 수가 더 적습니다.

문제를 없애려면 다음과 같이 할 수 있습니다.

- `ip_local_port_range` 커널 옵션을 조정하여 임시 포트 범위를 늘립니다.
- 부하를 분산할 Grafana 서버 인스턴스를 더 배포합니다.
- 로드 밸런서 인스턴스를 더 배포합니다.
- 가상 네트워크 인터페이스를 사용합니다.

#### 웹소켓과 프록시

모든 프록시가 기본적으로 웹소켓 연결을 투명하게 프록시할 수 있는 것은 아닙니다. 예를 들어 Grafana 앞에 Nginx를 사용한다면 다음과 같이 웹소켓 프록시를 설정해야 합니다.

```
http {
    map $http_upgrade $connection_upgrade {
        default upgrade;
        '' close;
    }

    upstream grafana {
        server 127.0.0.1:3000;
    }

    server {
        listen 8000;

        location / {
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection $connection_upgrade;
            proxy_set_header Host $http_host;
            proxy_pass http://grafana;
        }
    }
}
```

자세한 내용은 [Nginx 웹사이트의 블로그](https://www.nginx.com/blog/websocket-nginx/)를 참고하세요. 또한 웹소켓 연결 처리에 대한 자세한 내용은 로드 밸런서/리버스 프록시 문서를 참고하세요.

일부 기업 프록시는 웹소켓 연결을 제대로 맺는 데 필요한 헤더를 제거할 수 있습니다. 이 경우 필요한 헤더를 제거하지 않도록 중간 프록시를 조정해야 합니다. 하지만 더 나은 방법은 TLS와 함께 Grafana를 사용하는 것입니다. 그러면 웹소켓 연결이 TLS를 상속하므로 프록시가 투명하게 처리해야 합니다.

Nginx나 Envoy 같은 프록시에는 맺을 수 있는 최대 연결 수에 기본 제한이 있습니다. 프록시 설정에서 최대 수신 및 발신 연결 수에 적절한 제한이 설정되어 있는지 확인하세요.

## Grafana Live HA 구성 설정하기

기본적으로 Grafana Live는 인메모리 데이터 구조와 인메모리 PUB/SUB 허브를 사용하여 구독을 처리합니다.

로드 밸런서 뒤에 여러 Grafana 서버 인스턴스가 있는 고가용성 Grafana 구성에서는 다음과 같은 제한 사항이 있을 수 있습니다.

- 대시보드 변경 알림과 같은 내장 기능은 같은 Grafana 서버 프로세스 인스턴스에 연결된 사용자에게만 브로드캐스트됩니다.
- Telegraf 스트리밍은 Telegraf 데이터를 받은 것과 같은 인스턴스에 연결된 클라이언트에만 데이터를 전달하며, 활성 스트림 캐시는 서로 다른 Grafana 인스턴스 간에 공유되지 않습니다.
- 같은 채널에 대해 서로 다른 Grafana 서버에서 Grafana와 백엔드 데이터 소스 사이에 별도의 단방향 스트림이 열릴 수 있습니다.

이러한 제한 사항을 우회하기 위해 Grafana에는 Redis가 있어야 작동하는 Live HA 엔진이 있습니다.

### Redis Live 엔진 설정하기

Redis 엔진을 설정하면 Grafana Live는 상태를 Redis에 유지하고 Redis PUB/SUB 기능을 사용하여 모든 Grafana 서버 노드의 모든 구독자에게 메시지를 전달합니다.

다음은 설정 예시입니다.

```
[live]
ha_engine = redis
ha_engine_address = 127.0.0.1:6379
```

추가 정보는 [ha_engine](configure-grafana/index.md#ha_engine) 및 [ha_engine_address](configure-grafana/index.md#ha_engine_address) 옵션을 참고하세요.

실행하면 다음과 같이 됩니다.

- 대시보드 변경과 같은 모든 내장 실시간 알림이 모든 Grafana 서버 인스턴스에 전달되고 모든 구독자에게 브로드캐스트됩니다.
- Telegraf 스트리밍이 모든 구독자에게 메시지를 전달합니다.
- 서로 다른 Grafana 서버에서 Grafana와 백엔드 데이터 소스 사이에 별도의 단방향 스트림이 열립니다. 채널에 데이터를 게시하면 인스턴스의 구독자에게 메시지가 전달되므로, 서로 다른 머신에 있는 여러 인스턴스의 게시로 인해 패널에 중복 데이터가 생기지 않습니다.

!!! note

    Live는 현재 Redis Sentinel을 지원하지 않습니다. 고가용성을 위해서는 Redis Cluster를 프로비저닝하는 값이 있는 Bitnami Redis 차트와 같은 k8s helm 차트를 통해 Redis Cluster를 사용하는 것이 좋습니다. 그런 다음 Grafana Live가 `redis-headless` 서비스를 가리키게 할 수 있습니다.

    ```
     live:
       ha_engine: redis
       ha_engine_address: redis-headless.grafana.svc.cluster.local:6379
       ha_engine_password: $__file{/your/redis/password/secret/mount}
    ```

TLS를 통해 Redis에 연결하려면 `rediss://` 연결 URL을 엔진 주소로 사용합니다.

```ini
[live]
ha_engine = redis
ha_engine_address = rediss://redis.example.com:6380
```

`redis://` 스킴도 지원됩니다. 두 스킴 모두 URL에 자격 증명과 데이터베이스 번호를 넣을 수 있습니다(예: `redis://username:password@localhost:6379/0`). URL에 설정한 비밀번호(명시적으로 비어 있는 비밀번호 포함)가 우선하며, `ha_engine_password`는 URL에 비밀번호가 설정되지 않은 경우에 적용됩니다. Grafana는 운영 체제의 신뢰할 수 있는 인증 기관을 기준으로 서버 인증서를 검증하며, 이 설정으로는 검증을 비활성화할 수 없습니다.
